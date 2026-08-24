"use client";

import Link from "next/link";
import { Fragment, useMemo } from "react";
import { saySpell } from "@/components/spell/say";
import { TONE_COLS } from "@/components/spell/StepTable";
import { LESSONS } from "../data";
import { TONE_MARK, TONE_NAME, TONE_TOKEN, applyTone } from "../spell";

// "Bảng đánh vần" — tấm poster tra cứu tự do: gom mọi hàng ghép của các bài đã có,
// bấm ô nào đọc ô đó. Không tính điểm, không khoá — ba mẹ và bé đọc chơi cùng nhau.

export default function SpellTablePage() {
  const rows = useMemo(() => {
    const seen = new Set<string>();
    const out: { onset: string; rime: string }[] = [];
    for (const l of LESSONS) {
      for (const r of l.rows) {
        const key = `${r.onset}-${r.rime}`;
        if (seen.has(key)) continue;
        seen.add(key);
        out.push({ onset: r.onset, rime: r.rime });
      }
    }
    return out;
  }, []);

  return (
    <main className="wrap lt-wrap dv-lesson">
      <header className="lt-top">
        <Link href="/vietnamese/danh-van" className="pill" aria-label="Quay lại">
          ← Bản đồ
        </Link>
        <h1 className="lt-title">Bảng đánh vần 📋</h1>
        <span aria-hidden />
      </header>

      <p className="dv-hint">Bấm vào ô bất kỳ để nghe đánh vần nhé!</p>

      <div className="dv-table-scroll">
        <div className="dv-table with-onset" role="table" aria-label="Bảng đánh vần">
          <div className="dv-th dv-th-lbl" role="columnheader" aria-hidden />
          <div className="dv-th dv-th-lbl" role="columnheader" aria-hidden />
          {TONE_COLS.map((t) => (
            <div
              key={t}
              className={`dv-th tone-${TONE_TOKEN[t]}`}
              role="columnheader"
              title={TONE_NAME[t]}
            >
              <span className="dv-th-mark">{TONE_MARK[t] || "—"}</span>
              <span className="dv-th-name">{TONE_NAME[t]}</span>
            </div>
          ))}

          {rows.map((row) => (
            <Fragment key={`${row.onset}-${row.rime}`}>
              <div className="dv-td dv-key" role="cell">
                {row.onset || "—"}
              </div>
              <div className="dv-td dv-key" role="cell">
                {row.rime}
              </div>
              {TONE_COLS.map((t) => {
                const text = applyTone(row.onset + row.rime, t);
                return (
                  <button
                    key={t}
                    className={`dv-td dv-cell tone-${TONE_TOKEN[t]}`}
                    onClick={() => void saySpell({ onset: row.onset, rime: row.rime, tone: t })}
                    aria-label={`Nghe đánh vần tiếng ${text}`}
                  >
                    {text}
                  </button>
                );
              })}
            </Fragment>
          ))}
        </div>
      </div>
    </main>
  );
}
