"use client";

// Nút 🔊 nhỏ đặt cạnh mỗi đoạn chữ — bé chưa biết đọc nên đoạn nào cũng nghe được.

import Emoji from "@/components/Emoji";
import { speak } from "@/components/speak";

export function sayVi(text: string) {
  // Bỏ ký hiệu trang trí (– ·) để giọng đọc ngắt nghỉ tự nhiên.
  void speak(text.replace(/[–·]/g, ",").replace(/➡️|⬅️/gu, ""), "vi");
}

export default function SpeakBtn({
  text,
  label = "Nghe",
  className = "",
}: {
  text: string;
  label?: string;
  className?: string;
}) {
  return (
    <button
      type="button"
      className={`rk-say ${className}`}
      onClick={(e) => {
        e.stopPropagation();
        e.preventDefault();
        sayVi(text);
      }}
      aria-label={`${label}: ${text}`}
      title={label}
    >
      <Emoji emoji="🔊" className="rk-say-img" alt="" />
    </button>
  );
}
