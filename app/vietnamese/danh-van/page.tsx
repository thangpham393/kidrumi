"use client";

import Link from "next/link";
import { useChild } from "@/components/ChildContext";
import { CHAPTERS, LESSON_ORDER, STEPS, findLesson } from "./data";
import { useSpellProgress, useSpellQuiz } from "./progress";

// "Tập đánh vần" — BẢN ĐỒ HỌC. Mỗi chương là một chặng, mỗi bài là một ô chữ trên
// đường đi; bài đã xong có ✓, bài kế tiếp được tô nổi, bài xa hơn tạm khoá 🔒.
// Cuối mỗi chương có thẻ "Luyện tập tổng hợp" mở khi bé xong hết bài trong chương.

type NodeState = "done" | "current" | "locked";

export default function SpellMapPage() {
  const { child } = useChild();
  const { ready, lessonDone, starsOf, nextIndex } = useSpellProgress(child?.id ?? null);
  const { recOf } = useSpellQuiz(child?.id ?? null);

  const total = LESSON_ORDER.length;
  const nIdx = ready ? nextIndex() : 0;
  const doneCount = ready ? LESSON_ORDER.filter((id) => lessonDone(id)).length : 0;
  const pct = Math.round((doneCount / total) * 100);
  const nextLesson = nIdx < total ? findLesson(LESSON_ORDER[nIdx]) : null;

  const stateOf = (id: string): NodeState => {
    if (ready && lessonDone(id)) return "done";
    return LESSON_ORDER.indexOf(id) === nIdx ? "current" : "locked";
  };

  return (
    <main className="wrap smap-wrap dv-map">
      <div className="smap-top">
        <Link href="/vietnamese" className="pill">
          ← Góc Tiếng Việt
        </Link>

        <div
          className="smap-progress"
          aria-label={`Tiến độ ${doneCount} trên ${total} bài`}
        >
          <div className="smap-prog-head">
            <span className="smap-prog-lbl">Tiến độ</span>
            <span className="smap-prog-count">
              <span aria-hidden>⭐</span> {doneCount}/{total}
            </span>
          </div>
          <div className="smap-bar">
            <span className="smap-bar-fill" style={{ width: `${pct}%` }} />
          </div>
          <div className="smap-next">
            {nextLesson ? (
              <>
                <span className="smap-next-lbl">BÀI TIẾP THEO</span>
                <strong className="smap-next-title">{nextLesson.title}</strong>
              </>
            ) : (
              <strong className="smap-next-title">Bé đã xong hết! 🌟</strong>
            )}
          </div>
        </div>
      </div>

      <p className="page-eyebrow smap-eyebrow">TẬP ĐÁNH VẦN</p>
      <h1 className="page-title smap-title">Bé tập đánh vần 🔤</h1>
      <p className="page-sub smap-sub">
        Ghép âm đầu với vần rồi thêm dấu thanh — cờ · a · ca · sắc · cá!
      </p>

      <p className="dv-map-tools">
        <Link href="/vietnamese/danh-van/bang" className="btn-ghost dv-tool-btn">
          📋 Bảng đánh vần
        </Link>
      </p>

      {CHAPTERS.map((ch, ci) => {
        const chDone = ready && ch.lessonIds.every((id) => lessonDone(id));
        const chHave = ready ? ch.lessonIds.filter((id) => lessonDone(id)).length : 0;
        const rec = recOf(ch.id);
        return (
          <section className="smap-chapter" key={ch.id}>
            <div className="smap-banner">
              <span className="smap-banner-tag">CHƯƠNG {ci + 1}</span>
              <span className="smap-banner-title">
                {ch.emoji} {ch.title}
              </span>
            </div>

            <ol className="smap-path">
              {ch.lessonIds.map((id) => {
                const l = findLesson(id);
                if (!l) return null;
                const st = stateOf(id);
                const stars = ready ? starsOf(id) : 0;
                const inner = (
                  <>
                    <span className="smap-node dv-node">
                      <span className="dv-node-char" aria-hidden>
                        {l.glyph}
                      </span>
                      {st === "done" && (
                        <span className="smap-badge done" aria-hidden>
                          ✓
                        </span>
                      )}
                      {st === "locked" && (
                        <span className="smap-lock" aria-hidden>
                          🔒
                        </span>
                      )}
                    </span>
                    <span className="smap-label">{l.title}</span>
                    {st !== "locked" && (
                      <span className="dv-node-stars" aria-label={`${stars} trên 4 sao`}>
                        {STEPS.map((_, i) => (
                          <span key={i} className={`dv-mini-star ${i < stars ? "on" : ""}`}>
                            ★
                          </span>
                        ))}
                      </span>
                    )}
                  </>
                );
                return (
                  <li key={id} className={`smap-item ${st}`}>
                    {st === "locked" ? (
                      <div
                        className="smap-cell"
                        aria-disabled="true"
                        aria-label={`${l.title} — chưa mở`}
                      >
                        {inner}
                      </div>
                    ) : (
                      <Link
                        href={`/vietnamese/danh-van/${id}`}
                        className="smap-cell"
                        aria-label={`Học bài ${l.title}${st === "done" ? " (đã xong)" : ""}`}
                      >
                        {inner}
                      </Link>
                    )}
                  </li>
                );
              })}
            </ol>

            <div className="hz-quiz-banner dv-quiz-banner">
              {chDone ? (
                <Link
                  href={`/vietnamese/danh-van/on-tap/${ch.id}`}
                  className="hz-quiz-card on"
                >
                  <span className="hz-quiz-ic" aria-hidden>
                    🎯
                  </span>
                  <span className="hz-quiz-body">
                    <b>Luyện tập tổng hợp</b>
                    <em>Ôn lại cả chương {ci + 1} nào!</em>
                  </span>
                  {rec ? (
                    <span
                      className="hz-quiz-best"
                      aria-label={`Điểm cao nhất ${rec.best} trên ${rec.total}`}
                    >
                      🏆 {rec.best}/{rec.total}
                    </span>
                  ) : (
                    <span className="hz-quiz-go" aria-hidden>
                      Bắt đầu ›
                    </span>
                  )}
                </Link>
              ) : (
                <div className="hz-quiz-card locked" aria-label="Chưa mở khoá luyện tập">
                  <span className="hz-quiz-ic" aria-hidden>
                    🔒
                  </span>
                  <span className="hz-quiz-body">
                    <b>Luyện tập tổng hợp</b>
                    <em>Học xong cả {ch.lessonIds.length} bài để mở khoá nhé!</em>
                  </span>
                  <span className="hz-quiz-best" aria-hidden>
                    {chHave}/{ch.lessonIds.length}
                  </span>
                </div>
              )}
            </div>
          </section>
        );
      })}

      <span className="smap-mascot" aria-hidden>
        🐣
      </span>
    </main>
  );
}
