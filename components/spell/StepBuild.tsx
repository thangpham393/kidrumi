"use client";

// Bước 3 — GHÉP TIẾNG: nghe tiếng cần ghép rồi chọn ÂM ĐẦU + VẦN + DẤU THANH.
// Bài chương 1 chưa có âm đầu → chỉ hiện hai hàng thẻ (vần + dấu).
// Ghép đủ mảnh là tự kiểm: đúng thì đọc lại theo nhịp đánh vần, sai thì rung và làm lại.

import { useCallback, useEffect, useMemo, useState } from "react";
import { confettiBurst, playSuccess, playWrong } from "@/components/celebrate";
import { sayThenSpell, sayWord, stopSay } from "@/components/spell/say";
import {
  TONE_NAME,
  TONE_TOKEN,
  applyTone,
  onsetName,
  textOf,
  type Tone,
} from "@/app/vietnamese/danh-van/spell";
import { TONE_COLS } from "@/components/spell/StepTable";
import type { Lesson } from "@/app/vietnamese/danh-van/data";

const uniq = (xs: string[]) => [...new Set(xs)];

export default function StepBuild({
  lesson,
  done,
  onDone,
}: {
  lesson: Lesson;
  done: boolean;
  onDone: () => void;
}) {
  const onsets = useMemo(
    () => uniq(lesson.rows.map((r) => r.onset)).filter((o) => o !== ""),
    [lesson],
  );
  const rimes = useMemo(() => uniq(lesson.rows.map((r) => r.rime)), [lesson]);
  const needOnset = onsets.length > 0;

  const [idx, setIdx] = useState(0);
  const [onset, setOnset] = useState<string | null>(null);
  const [rime, setRime] = useState<string | null>(null);
  const [tone, setTone] = useState<Tone | null>(null);
  const [state, setState] = useState<"play" | "right" | "wrong">("play");

  const target = lesson.build[idx];
  const total = lesson.build.length;

  // Đọc tiếng cần ghép mỗi khi sang câu mới; rời màn thì tắt tiếng.
  useEffect(() => {
    if (target) void sayWord(textOf(target));
    return stopSay;
  }, [target]);

  const reset = useCallback(() => {
    setOnset(null);
    setRime(null);
    setTone(null);
  }, []);

  // Chọn xong đủ mảnh (âm đầu nếu có + vần + dấu) thì chấm ngay.
  const check = useCallback(
    (o: string | null, r: string | null, t: Tone | null) => {
      if (!target || (needOnset && o === null) || r === null || t === null) return;

      const ok =
        r === target.rime && t === target.tone && (!needOnset || o === target.onset);

      if (ok) {
        setState("right");
        playSuccess();
        confettiBurst();
        void sayThenSpell(target);
        setTimeout(() => {
          if (idx + 1 >= total) {
            onDone();
          } else {
            setIdx((i) => i + 1);
            reset();
            setState("play");
          }
        }, 2600);
        return;
      }

      setState("wrong");
      playWrong();
      setTimeout(() => {
        reset();
        setState("play");
      }, 700);
    },
    [target, needOnset, idx, total, onDone, reset],
  );

  if (!target) return null;

  // Chữ đang ghép dở để bé nhìn thấy tiến trình.
  const preview = rime
    ? applyTone((needOnset ? (onset ?? "") : "") + rime, tone ?? "ngang")
    : "";

  return (
    <div className="dv-build">
      <div className="dv-dots" aria-label={`Tiếng ${idx + 1} trên ${total}`}>
        {Array.from({ length: total }).map((_, i) => (
          <span
            key={i}
            className={`dv-dot ${i < idx ? "done" : ""} ${i === idx ? "now" : ""}`}
          />
        ))}
      </div>

      <button
        className="dv-target"
        onClick={() => void sayWord(textOf(target))}
        aria-label={`Nghe lại tiếng ${textOf(target)}`}
      >
        <span className="dv-target-lbl">GHÉP TIẾNG</span>
        <span className="dv-target-text">{textOf(target)}</span>
        <span className="dv-target-speak" aria-hidden>
          🔊
        </span>
      </button>

      <div className={`dv-slot ${state}`} aria-live="polite">
        {preview || "…"}
      </div>

      {needOnset && (
        <ChipRow label="Âm đầu">
          {onsets.map((o) => (
            <button
              key={o}
              className={`dv-chip ${onset === o ? "on" : ""}`}
              onClick={() => {
                setOnset(o);
                void sayWord(onsetName(o));
                check(o, rime, tone);
              }}
              disabled={state !== "play"}
            >
              {o}
            </button>
          ))}
        </ChipRow>
      )}

      <ChipRow label="Vần">
        {rimes.map((r) => (
          <button
            key={r}
            className={`dv-chip ${rime === r ? "on" : ""}`}
            onClick={() => {
              setRime(r);
              void sayWord(r);
              check(onset, r, tone);
            }}
            disabled={state !== "play"}
          >
            {r}
          </button>
        ))}
      </ChipRow>

      <ChipRow label="Dấu thanh">
        {TONE_COLS.map((t) => (
          <button
            key={t}
            className={`dv-chip dv-chip-tone tone-${TONE_TOKEN[t]} ${tone === t ? "on" : ""}`}
            onClick={() => {
              setTone(t);
              void sayWord(t === "ngang" ? "không dấu" : `dấu ${TONE_NAME[t]}`);
              check(onset, rime, t);
            }}
            disabled={state !== "play"}
            aria-label={t === "ngang" ? "Không dấu" : `Dấu ${TONE_NAME[t]}`}
          >
            {/* Hiện luôn vần đang chọn kèm dấu (a · á · à…) — dễ nhìn hơn dấu trơ trọi */}
            <span className="dv-chip-big">{applyTone(rime ?? rimes[0], t)}</span>
            <span className="dv-chip-lbl">{TONE_NAME[t]}</span>
          </button>
        ))}
      </ChipRow>

      {done && (
        <button className="btn-ghost dv-skip" onClick={onDone}>
          Bỏ qua bước này →
        </button>
      )}
    </div>
  );
}

function ChipRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="dv-chiprow">
      <span className="dv-chiprow-lbl">{label}</span>
      <div className="dv-chips">{children}</div>
    </div>
  );
}
