"use client";

// Đọc tiếng Việt cho mục "Tập đánh vần".
// Giọng: `speak(text, "vi")` — server đã cấu hình vi-VN-Wavenet-A trong /api/tts,
// máy không có khoá thì tự rớt về giọng vi-VN của trình duyệt.
//
// Điểm riêng ở đây là ĐỌC THEO NHỊP: từng mảnh đánh vần đọc xong mới sang mảnh sau,
// có khoảng nghỉ ở giữa để bé nghe rõ "cờ – a – ca – sắc – cá".

import { speak, stopSpeaking } from "@/components/speak";
import { spellOf, textOf, type Syllable } from "@/app/vietnamese/danh-van/spell";

// Mỗi lượt đọc mang một số thứ tự; lượt mới làm lượt cũ dừng giữa chừng.
let turn = 0;

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/** Dừng mọi thứ đang đọc (gọi khi rời màn / đổi câu). */
export function stopSay() {
  turn++;
  stopSpeaking();
}

/** Đọc lần lượt các mảnh, nghỉ `gap` ms giữa hai mảnh. */
export async function sayParts(parts: string[], gap = 240) {
  const mine = ++turn;
  for (let i = 0; i < parts.length; i++) {
    if (mine !== turn) return;
    await speak(parts[i], "vi", { awaitEnd: true });
    if (i < parts.length - 1) await wait(gap);
  }
}

/** Đọc trọn một từ/tiếng, không tách nhịp. */
export async function sayWord(text: string) {
  const mine = ++turn;
  await speak(text, "vi", { awaitEnd: true });
  return mine === turn;
}

/** Đọc theo nhịp đánh vần: cờ – a – ca – sắc – cá. */
export function saySpell(s: Syllable) {
  return sayParts(spellOf(s));
}

/** Đọc tiếng rồi đánh vần lại — dùng khi bé vừa ghép đúng. */
export async function sayThenSpell(s: Syllable) {
  await sayWord(textOf(s));
  await wait(260);
  await saySpell(s);
}
