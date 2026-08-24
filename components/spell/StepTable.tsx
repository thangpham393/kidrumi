"use client";

// Bước 2 — BẢNG ĐÁNH VẦN: đúng kiểu tấm poster "Tập đánh vần" treo trong lớp.
// Mỗi hàng là một cặp (âm đầu + vần), sáu cột là sáu thanh. Bấm một ô → nghe đọc
// theo nhịp đánh vần "cờ – a – ca – sắc – cá", ô sáng lên.
// Xong bước khi bé nghe hết MỘT hàng (đủ 6 thanh).

import { useMemo, useState } from "react";
import { saySpell } from "@/components/spell/say";
import {
  TONE_MARK,
  TONE_NAME,
  TONE_TOKEN,
  applyTone,
  type Tone,
} from "@/app/vietnamese/danh-van/spell";
import type { Lesson } from "@/app/vietnamese/danh-van/data";

// Thứ tự cột giống tấm poster: tiếng gốc rồi sắc – huyền – hỏi – nặng – ngã.
export const TONE_COLS: Tone[] = ["ngang", "sac", "huyen", "hoi", "nang", "nga"];

export default function StepTable({
  lesson,
  done,
  onDone,
}: {
  lesson: Lesson;
  done: boolean;
  onDone: () => void;
}) {
  const [heard, setHeard] = useState<string[]>([]);
  const hasOnset = useMemo(() => lesson.rows.some((r) => r.onset !== ""), [lesson]);

  // Hàng nào đã nghe đủ các ô (bỏ qua ô trống)?
  const rowFull = (ri: number) => {
    const row = lesson.rows[ri];
    const skip = row.skip ?? [];
    return TONE_COLS.filter((t) => !skip.includes(t)).every((t) =>
      heard.includes(`${ri}-${t}`),
    );
  };
  const anyRowFull = lesson.rows.some((_, ri) => rowFull(ri));

  const tap = (ri: number, tone: Tone) => {
    const row = lesson.rows[ri];
    setHeard((h) => (h.includes(`${ri}-${tone}`) ? h : [...h, `${ri}-${tone}`]));
    void saySpell({ onset: row.onset, rime: row.rime, tone });
  };

  return (
    <div className="dv-table-step">
      <p className="dv-hint">
        {anyRowFull
          ? "Tuyệt! Bé đã nghe đủ một hàng rồi 🎵"
          : "Bấm từng ô để nghe đánh vần — nghe hết một hàng nhé!"}
      </p>

      <div className="dv-table-scroll">
        <div
          className={`dv-table ${hasOnset ? "with-onset" : ""}`}
          role="table"
          aria-label="Bảng đánh vần"
        >
          {/* Hàng tiêu đề: dấu thanh */}
          <div className="dv-th dv-th-lbl" role="columnheader" aria-hidden />
          {hasOnset && <div className="dv-th dv-th-lbl" role="columnheader" aria-hidden />}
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

          {/* Các hàng ghép */}
          {lesson.rows.map((row, ri) => (
            <Row
              key={`${row.onset}-${row.rime}`}
              onset={hasOnset ? row.onset : null}
              rime={row.rime}
              skip={row.skip ?? []}
              full={rowFull(ri)}
              heard={heard}
              ri={ri}
              onTap={tap}
            />
          ))}
        </div>
      </div>

      <button className="btn dv-next" onClick={onDone} disabled={!anyRowFull && !done}>
        {done ? "Nghe lại xong rồi →" : "Bé đọc được rồi! →"}
      </button>
    </div>
  );
}

function Row({
  onset,
  rime,
  skip,
  full,
  heard,
  ri,
  onTap,
}: {
  onset: string | null;
  rime: string;
  skip: Tone[];
  full: boolean;
  heard: string[];
  ri: number;
  onTap: (ri: number, tone: Tone) => void;
}) {
  return (
    <>
      {onset !== null && (
        <div className={`dv-td dv-key ${full ? "full" : ""}`} role="cell">
          {onset || "—"}
        </div>
      )}
      <div className={`dv-td dv-key ${full ? "full" : ""}`} role="cell">
        {rime}
      </div>
      {TONE_COLS.map((t) => {
        if (skip.includes(t)) {
          return <div key={t} className="dv-td dv-blank" role="cell" aria-hidden />;
        }
        const text = applyTone(onset ? onset + rime : rime, t);
        const on = heard.includes(`${ri}-${t}`);
        return (
          <button
            key={t}
            className={`dv-td dv-cell tone-${TONE_TOKEN[t]} ${on ? "on" : ""}`}
            onClick={() => onTap(ri, t)}
            aria-label={`Nghe đánh vần tiếng ${text}`}
          >
            {text}
          </button>
        );
      })}
    </>
  );
}
