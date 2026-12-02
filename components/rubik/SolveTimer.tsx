"use client";

// Đồng hồ bấm giờ giải cả khối; lưu kỷ lục theo từng bé (localStorage).

import { useEffect, useState } from "react";
import Emoji from "@/components/Emoji";
import { confettiBurst, playSuccess } from "@/components/celebrate";
import { fmtTime, useBestTime } from "@/app/rubik/progress";

/** Đồng hồ bấm giờ giải cả khối; lưu kỷ lục theo từng bé. */
export function SolveTimer({ childId }: { childId: string | null }) {
  const { best, submit } = useBestTime(childId);
  const [startAt, setStartAt] = useState<number | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [last, setLast] = useState<{ ms: number; record: boolean } | null>(null);

  useEffect(() => {
    if (startAt === null) return;
    const id = setInterval(() => setElapsed(performance.now() - startAt), 100);
    return () => clearInterval(id);
  }, [startAt]);

  const toggle = () => {
    if (startAt === null) {
      setLast(null);
      setElapsed(0);
      setStartAt(performance.now());
      return;
    }
    const ms = performance.now() - startAt;
    setStartAt(null);
    setElapsed(ms);
    const record = submit(ms);
    setLast({ ms, record });
    if (record) {
      playSuccess();
      confettiBurst();
    }
  };

  const running = startAt !== null;
  return (
    <div className="rk-timer">
      <div className="rk-timer-head">
        <Emoji emoji="⏱️" className="rk-timer-ic" alt="" />
        <b>Bấm giờ giải cả khối</b>
      </div>
      <div className={`rk-timer-num ${running ? "run" : ""}`} aria-live="polite">
        {fmtTime(elapsed)}
      </div>
      <button type="button" className={`btn rk-timer-btn ${running ? "stop" : ""}`} onClick={toggle}>
        {running ? "⏹ Dừng" : "▶ Bắt đầu"}
      </button>
      <p className="rk-timer-best">
        {last?.record
          ? "🏆 Kỷ lục mới! Giỏi quá!"
          : best !== null
            ? `Kỷ lục: ${fmtTime(best)}`
            : "Chưa có kỷ lục — thử ngay nhé!"}
      </p>
    </div>
  );
}
