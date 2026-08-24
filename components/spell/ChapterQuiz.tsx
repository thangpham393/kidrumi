"use client";

// Luyện tập tổng hợp cuối chương — 10 câu trộn từ mọi bài trong chương, 2 dạng:
//   • word  — nghe TIẾNG rồi chọn chữ viết đúng (cỏ / cố / cộ)
//   • spell — nghe ĐÁNH VẦN "cờ – o – co – hỏi – cỏ" rồi chọn tiếng đúng
// Chọn sai thì rung và cho thử lại; điểm = số câu đúng ngay lần đầu.

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useChild } from "@/components/ChildContext";
import { confettiBurst, playSuccess, playWrong } from "@/components/celebrate";
import { useRecordActivity } from "@/lib/missions";
import { saySpell, sayWord, stopSay } from "@/components/spell/say";
import { textOf, type Syllable } from "@/app/vietnamese/danh-van/spell";
import { findLesson, type Chapter } from "@/app/vietnamese/danh-van/data";
import { useSpellQuiz } from "@/app/vietnamese/danh-van/progress";

type QType = "word" | "spell";
type Question = { answer: Syllable; text: string; type: QType; options: string[] };

const TOTAL = 10;

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function buildQuestions(chapter: Chapter): Question[] {
  const pool = chapter.lessonIds
    .flatMap((id) => findLesson(id)?.pick ?? [])
    .map((p) => ({ answer: p.answer, others: p.others }));

  return shuffle(pool)
    .slice(0, TOTAL)
    .map((p, i) => {
      const text = textOf(p.answer);
      return {
        answer: p.answer,
        text,
        type: (i % 2 === 0 ? "word" : "spell") as QType,
        options: shuffle([text, ...p.others]),
      };
    });
}

export default function ChapterQuiz({ chapter }: { chapter: Chapter }) {
  const { child, addStars } = useChild();
  const record = useRecordActivity();
  const { save } = useSpellQuiz(child?.id ?? null);

  const [questions, setQuestions] = useState<Question[] | null>(null);
  const [idx, setIdx] = useState(0);
  const [correct, setCorrect] = useState(0);
  const scoreRef = useRef(0); // chốt điểm câu cuối không bị trễ state
  const [firstTry, setFirstTry] = useState(true);
  const [picked, setPicked] = useState<string | null>(null);
  const [wrong, setWrong] = useState<string | null>(null);
  const [finished, setFinished] = useState(false);

  const start = useCallback(() => {
    setQuestions(buildQuestions(chapter));
    setIdx(0);
    setCorrect(0);
    scoreRef.current = 0;
    setFirstTry(true);
    setPicked(null);
    setWrong(null);
    setFinished(false);
  }, [chapter]);

  // Tạo câu hỏi sau khi mount (Math.random → tránh lệch hydration).
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    start();
  }, [start]);

  const q = questions?.[idx] ?? null;

  const ask = useCallback((question: Question) => {
    if (question.type === "spell") void saySpell(question.answer);
    else void sayWord(question.text);
  }, []);

  // Đọc đề mỗi khi sang câu mới; rời màn thì tắt tiếng.
  useEffect(() => {
    if (q && !finished) ask(q);
    return stopSay;
  }, [q, finished, ask]);

  const finish = useCallback(
    (finalCorrect: number) => {
      setFinished(true);
      playSuccess();
      setTimeout(() => confettiBurst(), 150);
      const firstTime = save(chapter.id, finalCorrect, TOTAL);
      record("vi_spell", `on-tap-${chapter.id}`);
      if (firstTime) addStars(3); // thưởng cả lượt, chỉ lần đầu để không farm sao
    },
    [save, chapter.id, record, addStars],
  );

  const next = useCallback(() => {
    const total = questions?.length ?? 0;
    if (idx + 1 >= total) {
      finish(scoreRef.current);
      return;
    }
    setIdx((i) => i + 1);
    setFirstTry(true);
    setPicked(null);
    setWrong(null);
  }, [idx, questions, finish]);

  const pick = useCallback(
    (choice: string, e: React.MouseEvent) => {
      if (!q || picked) return;
      if (choice === q.text) {
        setPicked(choice);
        playSuccess();
        confettiBurst(e.clientX, e.clientY);
        if (firstTry) {
          scoreRef.current += 1;
          setCorrect((c) => c + 1);
        }
        setTimeout(next, 850);
      } else {
        setWrong(choice);
        setFirstTry(false);
        playWrong();
        setTimeout(() => setWrong(null), 500);
      }
    },
    [q, picked, firstTry, next],
  );

  if (finished) {
    const totalQ = questions?.length ?? TOTAL;
    const stars = correct >= totalQ ? 3 : correct >= Math.ceil(totalQ * 0.6) ? 2 : 1;
    const perfect = correct >= totalQ;
    return (
      <div className="hzq-result lt-result">
        <div className="hzq-result-stars" aria-label={`${stars} trên 3 sao`}>
          {[0, 1, 2].map((s) => (
            <span key={s} className={`hzq-rstar ${s < stars ? "on" : ""}`}>
              ★
            </span>
          ))}
        </div>
        <div className="lt-result-emoji" aria-hidden>
          {perfect ? "🏆" : "🎉"}
        </div>
        <h2>{perfect ? "Xuất sắc!" : "Giỏi quá!"}</h2>
        <p>
          Bé trả lời đúng{" "}
          <b>
            {correct}/{totalQ}
          </b>{" "}
          câu. {perfect ? "Đánh vần cừ lắm! 🌟" : "Chơi lại để nhớ kỹ hơn nhé!"}
        </p>
        <div className="lt-result-actions">
          <button className="btn btn-block" onClick={start}>
            Chơi lại 🔁
          </button>
          <Link href="/vietnamese/danh-van" className="btn-ghost">
            ← Về bản đồ đánh vần
          </Link>
        </div>
      </div>
    );
  }

  if (!q) return <div className="hzq-loading" aria-hidden />;

  const totalQ = questions?.length ?? TOTAL;

  return (
    <>
      <div className="dv-dots" aria-label={`Câu ${idx + 1} trên ${totalQ}`}>
        {Array.from({ length: totalQ }).map((_, i) => (
          <span
            key={i}
            className={`dv-dot ${i < idx ? "done" : ""} ${i === idx ? "now" : ""}`}
          />
        ))}
      </div>

      <button className="dv-listen" onClick={() => ask(q)} aria-label="Nghe lại">
        <span className="dv-listen-ic" aria-hidden>
          {q.type === "spell" ? "🎵" : "🔊"}
        </span>
        <span className="dv-listen-hint">Bấm để nghe lại</span>
      </button>

      <p className="dv-hint">
        {q.type === "spell"
          ? "Nghe đánh vần rồi chọn tiếng đúng nhé! 🎵"
          : "Nghe rồi chọn chữ viết đúng nhé! 👂"}
      </p>

      <div className="dv-opts">
        {q.options.map((o) => (
          <button
            key={o}
            className={`dv-opt ${picked === o ? "right" : ""} ${wrong === o ? "wrong" : ""}`}
            onClick={(e) => pick(o, e)}
            disabled={!!picked}
          >
            {o}
          </button>
        ))}
      </div>
    </>
  );
}
