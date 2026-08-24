// Bộ máy đánh vần tiếng Việt — thuần hàm, không React.
//
// Mỗi tiếng được mô tả bằng 3 mảnh: ÂM ĐẦU + VẦN + THANH ĐIỆU.
// Từ 3 mảnh đó suy ra được cả chữ viết (`textOf`) lẫn nhịp đọc đánh vần (`spellOf`)
// theo cách dạy lớp 1 (chương trình 2018):
//   ca  → cờ – a – ca
//   cá  → cờ – a – ca – sắc – cá
//   bàn → a – nờ – an ‖ bờ – an – ban – huyền – bàn
// Nhờ vậy dữ liệu bài học chỉ cần khai báo {onset, rime, tone}, không phải gõ tay
// từng chuỗi đọc.

export type Tone = "ngang" | "sac" | "huyen" | "hoi" | "nga" | "nang";

export const TONES: Tone[] = ["ngang", "sac", "huyen", "hoi", "nga", "nang"];

/** Tên thanh khi đánh vần ("cá" = ... – **sắc** – cá). Thanh ngang không đọc tên. */
export const TONE_NAME: Record<Tone, string> = {
  ngang: "ngang",
  sac: "sắc",
  huyen: "huyền",
  hoi: "hỏi",
  nga: "ngã",
  nang: "nặng",
};

/** Dấu hiển thị trên đầu cột bảng đánh vần (giống tấm poster treo lớp). */
export const TONE_MARK: Record<Tone, string> = {
  ngang: "",
  sac: "´",
  huyen: "`",
  hoi: "?",
  nga: "~",
  nang: ".",
};

/** Màu ngữ nghĩa của từng thanh — trỏ tới token trong globals.css (mục 4 DESIGN.md). */
export const TONE_TOKEN: Record<Tone, string> = {
  ngang: "ink",
  sac: "green",
  huyen: "blue",
  hoi: "red",
  nga: "brand",
  nang: "pink",
};

export type Syllable = {
  onset: string; // âm đầu, "" nếu tiếng mở đầu bằng nguyên âm
  rime: string; // vần (không mang dấu)
  tone: Tone;
};

// --- Dấu thanh (ký tự tổ hợp Unicode) ---------------------------------------

const MARK: Record<Tone, string> = {
  ngang: "",
  sac: "\u0301",
  huyen: "\u0300",
  hoi: "\u0309",
  nga: "\u0303",
  nang: "\u0323",
};

const VOWELS = "aăâeêioôơuưy";
// Nguyên âm "ưu tiên" mang dấu khi vần có nhiều nguyên âm (chuyện, buồn, được…).
const PRIORITY = "êơôăâư";

/** Bỏ mọi dấu thanh, giữ nguyên ă/â/ê/ô/ơ/ư/đ. */
export function stripTone(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[\u0300\u0301\u0303\u0309\u0323]/g, "")
    .normalize("NFC");
}

/**
 * Đặt dấu thanh vào đúng chữ cái theo quy tắc chính tả SGK:
 *  - vần 1 nguyên âm → đặt ngay trên nguyên âm đó;
 *  - có ê/ơ/ô/ă/â/ư → ưu tiên đặt lên chữ đó;
 *  - còn lại: có âm cuối → nguyên âm CUỐI của nhóm (hoàn, tuấn);
 *             không âm cuối → nguyên âm ĐẦU của nhóm (hòa, túi, cái).
 * "qu"/"gi" đứng trước nguyên âm khác thì u/i thuộc âm đầu, không nhận dấu (quà, già).
 */
export function applyTone(base: string, tone: Tone): string {
  const s = stripTone(base);
  if (tone === "ngang") return s;
  const low = s.toLowerCase();

  let i = 0;
  while (i < low.length && !VOWELS.includes(low[i])) i++;
  if (i === 1 && (low.startsWith("qu") || low.startsWith("gi"))) {
    if (low[2] && VOWELS.includes(low[2])) i = 2;
  }
  let j = i;
  while (j < low.length && VOWELS.includes(low[j])) j++;
  if (j === i) return s; // không có nguyên âm → chịu

  const group = low.slice(i, j);
  const prio = [...group].findIndex((c) => PRIORITY.includes(c));
  let k: number;
  if (group.length === 1) k = i;
  else if (prio >= 0) k = i + prio;
  else if (j < s.length) k = j - 1; // còn âm cuối phía sau
  else k = i;

  return (s.slice(0, k + 1) + MARK[tone] + s.slice(k + 1)).normalize("NFC");
}

// --- Tên âm khi đánh vần -----------------------------------------------------

const ONSET_NAME: Record<string, string> = {
  b: "bờ", c: "cờ", ch: "chờ", d: "dờ", đ: "đờ", g: "gờ", gh: "gờ", gi: "dờ",
  h: "hờ", k: "cờ", kh: "khờ", l: "lờ", m: "mờ", n: "nờ", ng: "ngờ", ngh: "ngờ",
  nh: "nhờ", p: "pờ", ph: "phờ", qu: "quờ", r: "rờ", s: "sờ", t: "tờ", th: "thờ",
  tr: "trờ", v: "vờ", x: "xờ",
};

const CODA_NAME: Record<string, string> = {
  c: "cờ", ch: "chờ", m: "mờ", n: "nờ", ng: "ngờ", nh: "nhờ", p: "pờ", t: "tờ",
  i: "i", y: "y", o: "o", u: "u",
};

// Âm cuối dài đứng trước để "ng"/"nh"/"ch" không bị cắt nhầm thành "n"/"c".
const CODAS = ["ng", "nh", "ch", "c", "m", "n", "p", "t", "i", "y", "o", "u"];

/** Tách vần thành [âm chính, âm cuối]; vần mở (a, ê, ia…) trả âm cuối rỗng. */
export function splitRime(rime: string): [string, string] {
  for (const coda of CODAS) {
    if (rime.length > coda.length && rime.endsWith(coda)) {
      return [rime.slice(0, rime.length - coda.length), coda];
    }
  }
  return [rime, ""];
}

/** Tên đọc của một âm đầu ("ngh" → "ngờ"). Dùng cho thẻ ghép tiếng. */
export function onsetName(onset: string): string {
  return ONSET_NAME[onset] ?? onset;
}

/** Chữ viết của tiếng: âm đầu + vần + dấu thanh. */
export function textOf(s: Syllable): string {
  return applyTone(s.onset + s.rime, s.tone);
}

/**
 * Nhịp đọc đánh vần — mảng các mảnh, đọc lần lượt có khoảng nghỉ giữa mảnh.
 * Vần có âm cuối được đánh vần riêng trước (a – nờ – an) rồi mới ghép âm đầu.
 */
export function spellOf(s: Syllable): string[] {
  const parts: string[] = [];
  const [nucleus, coda] = splitRime(s.rime);
  const rimeSpelled = coda !== "";
  if (rimeSpelled) parts.push(nucleus, CODA_NAME[coda] ?? coda, s.rime);

  const base = s.onset + s.rime;
  if (s.onset) parts.push(onsetName(s.onset), s.rime, base);
  else if (!rimeSpelled) parts.push(s.rime);

  if (s.tone !== "ngang") parts.push(TONE_NAME[s.tone], textOf(s));
  return parts;
}
