"use client";

// Một chặng trên trang học dài (kiểu cubeguide):
//   tiêu đề · mục tiêu 🔊 · [trình phát 3D đủ nút | TRƯỚC ➜ SAU, cách làm, câu vần]
//   · "Lỗi hay gặp" (luôn hiện) · "Mốc kiểm tra" + nút "Con làm được rồi!".

import { useState } from "react";
import Emoji from "@/components/Emoji";
import { useChild } from "@/components/ChildContext";
import { useToast } from "@/components/useToast";
import { confettiBurst, playSuccess } from "@/components/celebrate";
import TwistyCube from "@/components/rubik/TwistyCube";
import CubePlayer from "@/components/rubik/CubePlayer";
import SpeakBtn, { sayVi } from "@/components/rubik/SpeakBtn";
import { FACES } from "@/lib/rubik/moves";
import { STEP_COUNT, type RubikStep } from "@/lib/rubik/steps";
import { markStepDone, useDoneSteps } from "./progress";

export const stageAnchor = (s: RubikStep) => s.slug;

export default function StageSection({ step, nextAnchor }: { step: RubikStep; nextAnchor: string }) {
  const { child, addStars } = useChild();
  const { showToast, toastEl } = useToast();
  const done = useDoneSteps(child?.id ?? null);
  const isDone = done?.includes(step.id) ?? false;
  const isLast = step.id === STEP_COUNT - 1;

  const [variantIdx, setVariantIdx] = useState(0);
  const v = step.variants?.[variantIdx];
  const setup = v?.setup ?? step.setup;
  const alg = v?.alg ?? step.alg;
  const chunks = v?.chunks ?? step.chunks;
  const rhyme = v?.rhyme ?? step.rhyme;

  const finish = () => {
    const first = markStepDone(child?.id ?? null, step.id);
    if (first) addStars(1);
    playSuccess();
    confettiBurst();
    const msg = isLast ? "Con giải xong cả khối rồi! Tuyệt vời!" : "Giỏi quá! Sang chặng tiếp theo nào!";
    showToast(first ? `${msg} +1 ⭐` : msg);
    sayVi(msg);
    setTimeout(() => {
      document.getElementById(nextAnchor)?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 1600);
  };

  return (
    <section id={stageAnchor(step)} className="rk-sec panel" aria-labelledby={`${step.slug}-h`}>
      <header className="rk-sec-head">
        <span className="rk-sec-num">Chặng {step.id + 1}</span>
        <h2 id={`${step.slug}-h`} className="rk-sec-title">
          <Emoji emoji={step.emoji} className="rk-sec-ic" alt="" />
          {step.title}
          {isDone && <Emoji emoji="⭐" className="rk-sec-star" alt="Đã xong" />}
        </h2>
      </header>
      <p className="rk-sec-goal">
        <span>{step.goal}</span>
        <SpeakBtn text={step.goal} />
      </p>

      <div className="rk-sec-body">
        <CubePlayer
          setup={setup}
          alg={alg}
          mask={step.mask}
          chunks={step.id === 0 ? undefined : chunks}
          label={`Khối Rubik minh hoạ chặng ${step.id + 1}: ${step.title}`}
          autoPlay
          loop
        />

        <div className="rk-sec-info">
          {step.id === 0 ? (
            <div className="rk-faces">
              {FACES.map((f) => (
                <button
                  key={f.code}
                  type="button"
                  className="rk-face"
                  style={{ ["--fc" as string]: f.color }}
                  onClick={() => sayVi(`Mặt ${f.name}, màu ${f.colorName}`)}
                >
                  <i aria-hidden />
                  <span>{f.name}</span>
                  <code>{f.code}</code>
                </button>
              ))}
            </div>
          ) : (
            <div className="rk-ba">
              <figure className="rk-ba-box">
                <div className="rk-ba-cube">
                  <TwistyCube setup={setup} alg={alg} mask={step.mask} still="start" label="Trước khi làm" />
                </div>
                <figcaption>Trước</figcaption>
              </figure>
              <span className="rk-ba-arrow" aria-hidden>
                ➜
              </span>
              <figure className="rk-ba-box after">
                <div className="rk-ba-cube">
                  <TwistyCube setup={setup} alg={alg} mask={step.mask} still="end" label="Sau khi làm" />
                </div>
                <figcaption>Sau</figcaption>
              </figure>
            </div>
          )}

          {step.variants && (
            <div className="rk-variants" role="group" aria-label="Chọn trường hợp">
              {step.variants.map((x, i) => (
                <button
                  key={x.label}
                  type="button"
                  className={`chip ${i === variantIdx ? "on" : ""}`}
                  aria-pressed={i === variantIdx}
                  onClick={() => {
                    setVariantIdx(i);
                    sayVi(x.label);
                  }}
                >
                  {x.label}
                </button>
              ))}
            </div>
          )}

          <div className="rk-how">
            <b className="rk-box-h">
              <Emoji emoji="💡" className="rk-box-ic" alt="" /> Cách làm
            </b>
            <p>{step.tip}</p>
            <SpeakBtn text={step.tip} />
          </div>

          <div className="rk-rhyme">
            <span className="rk-rhyme-t">🎵 {rhyme}</span>
            <SpeakBtn text={rhyme} label="Nghe câu vần" />
          </div>
          {step.id > 0 && <code className="rk-alg">{alg}</code>}

          <details className="rk-pnote">
            <summary>Ghi chú cho bố mẹ</summary>
            <p>{step.parentNote}</p>
          </details>
        </div>
      </div>

      <div className="rk-sec-foot">
        <div className="rk-mistakes">
          <b className="rk-box-h">
            <Emoji emoji="🆘" className="rk-box-ic" alt="" /> Lỗi hay gặp
          </b>
          <ul>
            {step.stuckCases.map((c) => (
              <li key={c.title}>
                <div className="rk-stuck-q">
                  <b>{c.title}</b>
                  <SpeakBtn text={`${c.title}. ${c.fix}`} />
                </div>
                <p>{c.fix}</p>
                {c.alg && <code>{c.alg}</code>}
              </li>
            ))}
          </ul>
        </div>

        <div className={`rk-check ${isDone ? "done" : ""}`}>
          <b className="rk-box-h">
            <Emoji emoji="✅" className="rk-box-ic" alt="" /> Mốc kiểm tra
          </b>
          <div className="rk-check-row">
            <p>{step.checkpoint}</p>
            <SpeakBtn text={step.checkpoint} />
          </div>
          <button type="button" className="btn btn-block rk-done" onClick={finish}>
            <Emoji emoji={isDone ? "⭐" : "😊"} className="rk-done-ic" alt="" />
            {isDone ? "Đã xong — làm lại" : "Con làm được rồi!"}
          </button>
        </div>
      </div>
      {toastEl}
    </section>
  );
}
