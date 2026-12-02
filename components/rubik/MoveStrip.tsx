"use client";

// Dải nước đi: mỗi ô = mũi tên + bàn tay + câu ngắn ("Phải lên"). Các ô nhóm theo
// nhịp (chunks, thường 4 nước). Ô đang chạy sáng lên, ô đã chạy mờ đi có dấu ✓.
// showCode: hiện thêm ký hiệu chuẩn (R, U'…) dưới mỗi ô.

import { useEffect, useRef } from "react";
import Emoji from "@/components/Emoji";
import MoveIcon from "./MoveIcon";
import { moveInfo, splitAlg, type Hand } from "@/lib/rubik/moves";

const HAND_EMOJI: Record<Hand, { e: string; label: string }> = {
  right: { e: "🫱", label: "Tay phải" },
  left: { e: "🫲", label: "Tay trái" },
  both: { e: "🙌", label: "Hai tay" },
};

export default function MoveStrip({
  chunks,
  active,
  showCode,
  onPick,
}: {
  chunks: string[];
  active: number; // chỉ số nước đang chạy (-1 = chưa)
  showCode: boolean;
  onPick?: (index: number, text: string) => void; // bấm 1 ô → xoay lại nước đó + đọc tên
}) {
  const scroller = useRef<HTMLDivElement>(null);

  // Giữ ô đang chạy trong tầm nhìn (chỉ cuộn ngang trong dải, không cuộn cả trang).
  useEffect(() => {
    const box = scroller.current;
    if (!box || active < 0) return;
    const el = box.querySelector<HTMLElement>(`[data-i="${active}"]`);
    if (!el) return;
    const left = el.offsetLeft - box.clientWidth / 2 + el.clientWidth / 2;
    box.scrollTo({ left, behavior: "smooth" });
  }, [active]);

  let i = 0;
  return (
    <div className="rk-strip" ref={scroller}>
      {chunks.map((chunk, ci) => (
        <div className="rk-chunk" key={ci}>
          {splitAlg(chunk).map((code) => {
            const idx = i++;
            const m = moveInfo(code);
            const h = HAND_EMOJI[m.hand];
            const state = idx === active ? "now" : idx < active ? "done" : "";
            return (
              <button
                type="button"
                key={idx}
                data-i={idx}
                className={`rk-move ${state}`}
                onClick={() => onPick?.(idx, m.say)}
                aria-label={`${m.say} — ${h.label}`}
              >
                <MoveIcon code={code} className="rk-mi" />
                <span className="rk-move-hand" title={h.label}>
                  <Emoji emoji={h.e} className="rk-hand-img" alt={h.label} />
                </span>
                <span className="rk-move-say">{m.say}</span>
                {showCode && <code className="rk-move-code">{code}</code>}
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}
