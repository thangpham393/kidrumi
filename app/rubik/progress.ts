"use client";

// Tiến độ "Khối Rubik" theo TỪNG BÉ (localStorage, key theo child.id — "local" khi
// là khách). Lưu: các chặng đã xong + kỷ lục bấm giờ giải cả khối.
// done = null ở render đầu (khớp SSR, tránh lệch hydration) rồi mới nạp thật.

import { useCallback, useEffect, useState } from "react";
import { STEP_COUNT } from "@/lib/rubik/steps";

const doneKey = (childId: string | null | undefined) => `kidrumi_rubik_done_${childId || "local"}`;
const bestKey = (childId: string | null | undefined) => `kidrumi_rubik_best_${childId || "local"}`;

// Trang học dài có nhiều khối cùng đọc tiến độ → báo nhau qua sự kiện.
const DONE_EVT = "kidrumi-rubik-done";

export function getDoneSteps(childId: string | null | undefined): number[] {
  if (typeof localStorage === "undefined") return [];
  try {
    const arr = JSON.parse(localStorage.getItem(doneKey(childId)) || "[]");
    return Array.isArray(arr)
      ? arr.filter((x): x is number => Number.isInteger(x) && x >= 0 && x < STEP_COUNT)
      : [];
  } catch {
    return [];
  }
}

/** Đánh dấu xong 1 chặng. Trả về true nếu là LẦN ĐẦU (để cộng sao). */
export function markStepDone(childId: string | null | undefined, stepId: number): boolean {
  const cur = getDoneSteps(childId);
  if (cur.includes(stepId)) return false;
  cur.push(stepId);
  try {
    localStorage.setItem(doneKey(childId), JSON.stringify(cur));
  } catch {}
  window.dispatchEvent(new Event(DONE_EVT));
  return true;
}

export function useDoneSteps(childId: string | null): number[] | null {
  const [done, setDone] = useState<number[] | null>(null);
  useEffect(() => {
    const read = () => setDone(getDoneSteps(childId));
    read();
    window.addEventListener(DONE_EVT, read);
    return () => window.removeEventListener(DONE_EVT, read);
  }, [childId]);
  return done;
}

/** Chặng nên làm tiếp: chặng nhỏ nhất chưa xong (hết rồi thì null). */
export function nextStepId(done: number[]): number | null {
  for (let i = 0; i < STEP_COUNT; i++) if (!done.includes(i)) return i;
  return null;
}

// ---- Kỷ lục bấm giờ (ms) ----
export function useBestTime(childId: string | null) {
  const [best, setBest] = useState<number | null>(null);
  useEffect(() => {
    try {
      const v = Number(localStorage.getItem(bestKey(childId)));
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setBest(Number.isFinite(v) && v > 0 ? v : null);
    } catch {
      setBest(null);
    }
  }, [childId]);

  /** Ghi thời gian mới; trả về true nếu là kỷ lục. */
  const submit = useCallback(
    (ms: number) => {
      if (best !== null && ms >= best) return false;
      setBest(ms);
      try {
        localStorage.setItem(bestKey(childId), String(ms));
      } catch {}
      return true;
    },
    [best, childId],
  );

  return { best, submit };
}

export function fmtTime(ms: number): string {
  const s = ms / 1000;
  const m = Math.floor(s / 60);
  const r = (s % 60).toFixed(1).padStart(4, "0");
  return m > 0 ? `${m}:${r}` : `${(s % 60).toFixed(1)}s`;
}
