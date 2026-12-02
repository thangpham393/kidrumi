"use client";

// Các mảnh có trạng thái của trang học dài: mục lục (sáng mục đang đọc + ⭐ chặng
// đã xong), bảng tổng quan 9 chặng, đồng hồ bấm giờ.

import { useEffect, useState } from "react";
import Emoji from "@/components/Emoji";
import { useChild } from "@/components/ChildContext";
import { SolveTimer } from "@/components/rubik/SolveTimer";
import { RUBIK_STEPS, STEP_COUNT } from "@/lib/rubik/steps";
import { useDoneSteps } from "./progress";

export const TOC: { id: string; label: string; emoji: string; stepId?: number }[] = [
  { id: "bat-dau", label: "Trước khi bắt đầu", emoji: "🧭" },
  ...RUBIK_STEPS.map((s) => ({ id: s.slug, label: `${s.id + 1}. ${s.title}`, emoji: s.emoji, stepId: s.id })),
  { id: "bam-gio", label: "Bấm giờ", emoji: "⏱️" },
  { id: "hoi-dap", label: "Hỏi đáp", emoji: "💬" },
];

export function Toc() {
  const { child } = useChild();
  const done = useDoneSteps(child?.id ?? null);
  const [active, setActive] = useState(TOC[0].id);

  // Mục đang đọc = mục cuối cùng có đầu đã cuộn qua ~nửa màn hình.
  useEffect(() => {
    const onScroll = () => {
      const line = window.innerHeight * 0.45;
      let cur = TOC[0].id;
      for (const t of TOC) {
        const el = document.getElementById(t.id);
        if (el && el.getBoundingClientRect().top <= line) cur = t.id;
      }
      setActive(cur);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Thanh ngang (mobile): giữ mục đang đọc trong tầm nhìn.
  useEffect(() => {
    const a = document.querySelector<HTMLElement>(`.rk-toc a[data-id="${active}"]`);
    const bar = a?.parentElement?.parentElement;
    if (!a || !bar || bar.scrollWidth <= bar.clientWidth) return;
    bar.scrollTo({ left: a.offsetLeft - bar.clientWidth / 2 + a.clientWidth / 2, behavior: "smooth" });
  }, [active]);

  return (
    <nav className="rk-toc" aria-label="Trong trang này">
      <p className="rk-toc-h">Trong trang này</p>
      <ol>
        {TOC.map((t) => {
          const isDone = t.stepId !== undefined && (done?.includes(t.stepId) ?? false);
          return (
            <li key={t.id}>
              <a href={`#${t.id}`} data-id={t.id} className={active === t.id ? "on" : ""} aria-current={active === t.id ? "location" : undefined}>
                <Emoji emoji={t.emoji} className="rk-toc-ic" alt="" />
                <span>{t.label}</span>
                {isDone && <Emoji emoji="⭐" className="rk-toc-star" alt="đã xong" />}
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export function Overview() {
  const { child } = useChild();
  const done = useDoneSteps(child?.id ?? null);
  const count = done?.length ?? 0;
  return (
    <>
      <p className="rk-over-stat">
        ⭐ Con đã xong <b>{count}</b>/{STEP_COUNT} chặng
      </p>
      <ol className="rk-over">
        {RUBIK_STEPS.map((s) => {
          const isDone = done?.includes(s.id) ?? false;
          return (
            <li key={s.id}>
              <a href={`#${s.slug}`} className={isDone ? "done" : ""}>
                <span className="rk-over-num">{s.id + 1}</span>
                <Emoji emoji={s.emoji} className="rk-over-ic" alt="" />
                <span className="rk-over-t">
                  <b>{s.title}</b>
                  <small>{s.checkpoint}</small>
                </span>
                {isDone && <Emoji emoji="⭐" className="rk-over-star" alt="đã xong" />}
              </a>
            </li>
          );
        })}
      </ol>
    </>
  );
}

export function TimerBlock() {
  const { child } = useChild();
  return <SolveTimer childId={child?.id ?? null} />;
}
