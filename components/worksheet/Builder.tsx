"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import Sheet from "./Sheet";
import { generate } from "@/lib/worksheet/generate";
import { defaultConfig, type Config, type KindDef } from "@/lib/worksheet/kinds";
import { pairSets, topics } from "@/lib/worksheet/words";
import { useToast } from "@/components/useToast";

export default function Builder({ kind }: { kind: KindDef }) {
  const { showToast, toastEl } = useToast();
  const [cfg, setCfg] = useState<Config>(() => defaultConfig(kind));
  // Seed cố định ở lần render đầu để server và client ra cùng một đề.
  const [seed, setSeed] = useState(20260101);
  const [showAnswer, setShowAnswer] = useState(false);

  const sheet = useMemo(() => generate(kind.id, cfg, seed), [kind.id, cfg, seed]);
  const set = <K extends keyof Config>(k: K, v: Config[K]) =>
    setCfg((c) => ({ ...c, [k]: v }));
  const has = (f: string) => kind.fields.includes(f as never);

  const regenerate = () => {
    setSeed(Math.floor(Math.random() * 1e9) + 1);
    showToast("Đề mới đây! 🎲");
  };

  const print = () => {
    if (typeof window !== "undefined") window.print();
  };

  return (
    <main className="wrap ws-page">
      <div className="ws-top">
        <Link href="/worksheet" className="pill">
          ← Tất cả phiếu
        </Link>
      </div>
      <h1 className="page-title">
        {kind.emoji} Tạo phiếu {kind.label.toLowerCase()}
      </h1>
      <p className="page-sub">{kind.desc}</p>

      <div className="ws-layout">
        {/* ------------------------------------------- Bản xem trước */}
        <section className="panel ws-preview">
          <Sheet sheet={sheet} title={cfg.title || kind.label} showAnswer={showAnswer} />
          <div className="ws-actions">
            <button className="btn btn-ghost" onClick={regenerate}>
              🔀 Tạo đề khác
            </button>
            <button
              className={`btn btn-ghost ${showAnswer ? "on" : ""}`}
              onClick={() => setShowAnswer((v) => !v)}
            >
              {showAnswer ? "🙈 Ẩn đáp án" : "👀 Hiện đáp án"}
            </button>
            <button className="btn" onClick={print}>
              🖨️ In / Lưu PDF
            </button>
          </div>
          <p className="hintbox ws-tip">
            💡 Bấm <b>In / Lưu PDF</b> rồi chọn máy in là <b>“Lưu thành PDF”</b>
            (Save as PDF) để tải phiếu về máy nhé.
          </p>
        </section>

        {/* ------------------------------------------- Cài đặt */}
        <section className="panel ws-config">
          <h2 className="ws-config-h">Cài đặt phiếu</h2>

          <label className="ws-label" htmlFor="ws-title">
            Tiêu đề phiếu
          </label>
          <input
            id="ws-title"
            className="field"
            value={cfg.title}
            maxLength={40}
            onChange={(e) => set("title", e.target.value)}
          />

          {has("digits") && (
            <>
              <p className="ws-label">Số chữ số</p>
              <div className="opt-row">
                {[1, 2, 3].map((d) => (
                  <button
                    key={d}
                    className={`chip ${cfg.digits === d ? "on" : ""}`}
                    onClick={() => set("digits", d)}
                  >
                    {d} chữ số
                  </button>
                ))}
              </div>
            </>
          )}

          {has("layout") && (
            <>
              <p className="ws-label">Cách trình bày</p>
              <div className="opt-row">
                {(
                  [
                    ["doc", "Đặt tính dọc"],
                    ["ngang", "Viết ngang"],
                  ] as const
                ).map(([v, label]) => (
                  <button
                    key={v}
                    className={`chip ${cfg.layout === v ? "on" : ""}`}
                    onClick={() => set("layout", v)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </>
          )}

          {has("topic") && (
            <>
              <label className="ws-label" htmlFor="ws-topic">
                Chủ đề từ vựng
              </label>
              <select
                id="ws-topic"
                className="field"
                value={cfg.topic}
                onChange={(e) => set("topic", e.target.value)}
              >
                {topics.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.label}
                  </option>
                ))}
              </select>
            </>
          )}

          {has("pairs") && (
            <>
              <label className="ws-label" htmlFor="ws-pairs">
                Bộ cặp từ
              </label>
              <select
                id="ws-pairs"
                className="field"
                value={cfg.topic}
                onChange={(e) => set("topic", e.target.value)}
              >
                {pairSets.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.label}
                  </option>
                ))}
              </select>
            </>
          )}

          {has("grid") && (
            <>
              <p className="ws-label">Cỡ bảng chữ</p>
              <div className="opt-row">
                {[10, 12, 14].map((g) => (
                  <button
                    key={g}
                    className={`chip ${cfg.grid === g ? "on" : ""}`}
                    onClick={() => set("grid", g)}
                  >
                    {g}×{g}
                  </button>
                ))}
              </div>
            </>
          )}

          {has("count") && (
            <>
              <p className="ws-label">Số lượng câu</p>
              <div className="opt-row">
                {kind.counts.map((c) => (
                  <button
                    key={c}
                    className={`chip ${cfg.count === c ? "on" : ""}`}
                    onClick={() => set("count", c)}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </>
          )}

          {has("custom") && (
            <>
              <label className="ws-label" htmlFor="ws-custom">
                Tự nhập từ (không bắt buộc)
              </label>
              <textarea
                id="ws-custom"
                className="field ws-textarea"
                rows={4}
                placeholder={"Mỗi dòng một từ, ví dụ:\nCON MÈO = Kêu meo meo\nQUẢ TÁO"}
                value={cfg.custom}
                onChange={(e) => set("custom", e.target.value)}
              />
              <p className="ws-note">
                Có từ tự nhập thì phiếu sẽ dùng danh sách này thay cho chủ đề.
              </p>
            </>
          )}

          {has("showIndex") && (
            <label className="ws-check">
              <input
                type="checkbox"
                checked={cfg.showIndex}
                onChange={(e) => set("showIndex", e.target.checked)}
              />
              <span>Đánh số thứ tự câu</span>
            </label>
          )}

          <button className="btn btn-block" onClick={regenerate}>
            Tạo phiếu mới 🎲
          </button>
        </section>
      </div>
      {toastEl}
    </main>
  );
}
