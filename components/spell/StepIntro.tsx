"use client";

// Bước 1 — LÀM QUEN: nhìn mặt chữ, nghe đọc, rồi nghe 3 từ minh hoạ.
// Bé phải bấm chữ lớn và cả 3 từ (mỗi lần bấm là một lần nghe) mới xong bước.

import { useState } from "react";
import Emoji from "@/components/Emoji";
import { sayWord } from "@/components/spell/say";
import { onsetName } from "@/app/vietnamese/danh-van/spell";
import type { Lesson } from "@/app/vietnamese/danh-van/data";

export default function StepIntro({
  lesson,
  done,
  onDone,
}: {
  lesson: Lesson;
  done: boolean;
  onDone: () => void;
}) {
  const [heardGlyph, setHeardGlyph] = useState(false);
  const [heard, setHeard] = useState<string[]>([]);

  const allHeard = heardGlyph && heard.length === lesson.intro.length;

  const tapGlyph = () => {
    setHeardGlyph(true);
    // Đọc tên âm cho bé nghe: nguyên âm đọc chính nó (a, o), phụ âm đọc "bờ", "cờ"…
    const onset = lesson.rows[0]?.onset ?? "";
    void sayWord(lesson.glyphSay ?? (onset ? onsetName(onset) : lesson.glyph));
  };

  const tapWord = (text: string) => {
    setHeard((h) => (h.includes(text) ? h : [...h, text]));
    void sayWord(text);
  };

  return (
    <div className="dv-intro">
      <button
        className={`dv-bigcard ${heardGlyph ? "heard" : ""}`}
        onClick={tapGlyph}
        aria-label={`Nghe đọc chữ ${lesson.glyph}`}
      >
        <span className="dv-bigchar">{lesson.glyph}</span>
        <span className="dv-bigspeak" aria-hidden>
          🔊
        </span>
      </button>

      <p className="dv-hint">
        {allHeard
          ? "Bé đã nghe hết rồi, giỏi quá! 🌟"
          : "Bấm vào chữ và từng bức tranh để nghe nhé!"}
      </p>

      <div className="dv-words">
        {lesson.intro.map((w) => (
          <button
            key={w.text}
            className={`dv-word ${heard.includes(w.text) ? "heard" : ""}`}
            onClick={() => tapWord(w.text)}
            aria-label={`Nghe từ ${w.text}`}
          >
            <Emoji emoji={w.emoji} className="dv-word-emoji" alt="" />
            <span className="dv-word-text">{w.text}</span>
          </button>
        ))}
      </div>

      <button className="btn dv-next" onClick={onDone} disabled={!allHeard && !done}>
        {done ? "Học lại xong rồi →" : "Bé nghe xong rồi! →"}
      </button>
    </div>
  );
}
