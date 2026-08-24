"use client";

// Bước 4 — NGHE & CHỌN: nghe một tiếng rồi chọn đúng cách viết trong 2–3 ô chữ.
// Các phương án nhiễu cố tình là những chữ dễ nhầm (cỏ / cố, bà / bá…) — đúng kiểu
// bài "chọn từ viết đúng" bé hay gặp.

import { useCallback, useEffect, useState } from "react";
import { confettiBurst, playSuccess, playWrong } from "@/components/celebrate";
import { saySpell, sayWord, stopSay } from "@/components/spell/say";
import { textOf } from "@/app/vietnamese/danh-van/spell";
import type { Lesson } from "@/app/vietnamese/danh-van/data";

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export default function StepPick({
  lesson,
  done,
  onDone,
}: {
  lesson: Lesson;
  done: boolean;
  onDone: () => void;
}) {
  const [idx, setIdx] = useState(0);
  const [options, setOptions] = useState<string[] | null>(null);
  const [right, setRight] = useState<string | null>(null);
  const [wrong, setWrong] = useState<string | null>(null);

  const item = lesson.pick[idx];
  const total = lesson.pick.length;
  const answer = item ? textOf(item.answer) : "";

  // Trộn phương án SAU khi mount (Math.random → tránh lệch hydration) và đọc đề.
  useEffect(() => {
    if (!item) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setOptions(shuffle([textOf(item.answer), ...item.others]));
    void sayWord(textOf(item.answer));
    return stopSay;
  }, [item]);

  const pick = useCallback(
    (choice: string, e: React.MouseEvent) => {
      if (!item || right) return;
      if (choice === answer) {
        setRight(choice);
        playSuccess();
        confettiBurst(e.clientX, e.clientY);
        void saySpell(item.answer);
        setTimeout(() => {
          if (idx + 1 >= total) {
            onDone();
          } else {
            setIdx((i) => i + 1);
            setRight(null);
            setWrong(null);
          }
        }, 2200);
      } else {
        setWrong(choice);
        playWrong();
        setTimeout(() => setWrong(null), 500);
      }
    },
    [item, right, answer, idx, total, onDone],
  );

  if (!item) return null;

  return (
    <div className="dv-pick">
      <div className="dv-dots" aria-label={`Câu ${idx + 1} trên ${total}`}>
        {Array.from({ length: total }).map((_, i) => (
          <span
            key={i}
            className={`dv-dot ${i < idx ? "done" : ""} ${i === idx ? "now" : ""}`}
          />
        ))}
      </div>

      <button
        className="dv-listen"
        onClick={() => void sayWord(answer)}
        aria-label="Nghe lại"
      >
        <span className="dv-listen-ic" aria-hidden>
          🔊
        </span>
        <span className="dv-listen-hint">Bấm để nghe lại</span>
      </button>

      <p className="dv-hint">Bé nghe rồi chọn chữ viết đúng nhé! 👂</p>

      <div className="dv-opts">
        {(options ?? []).map((o) => (
          <button
            key={o}
            className={`dv-opt ${right === o ? "right" : ""} ${wrong === o ? "wrong" : ""}`}
            onClick={(e) => pick(o, e)}
            disabled={!!right}
          >
            {o}
          </button>
        ))}
      </div>

      {done && (
        <button className="btn-ghost dv-skip" onClick={onDone}>
          Bỏ qua bước này →
        </button>
      )}
    </div>
  );
}
