import type { Syllable, Tone } from "./spell";

// Nội dung "Tập đánh vần" — chương 1 (nguyên âm & 6 thanh) và chương 2 (phụ âm quen
// thuộc). Mỗi bài đi qua 4 bước, mỗi bước 1 ⭐ (xem STEPS bên dưới).
//
// Dữ liệu chỉ khai báo 3 mảnh {âm đầu, vần, thanh} — chữ viết và nhịp đọc đánh vần do
// `spell.ts` tự suy ra, nên không bao giờ lệch giữa chữ hiển thị và tiếng đọc.

/** Tiếng: gõ tắt cho `{ onset, rime, tone }`. */
const S = (onset: string, rime: string, tone: Tone = "ngang"): Syllable => ({
  onset,
  rime,
  tone,
});

// --- 4 bước của một bài ------------------------------------------------------

export const STEPS = ["lam-quen", "bang", "ghep", "nghe"] as const;
export type SpellStep = (typeof STEPS)[number];

export const STEP_LABEL: Record<SpellStep, string> = {
  "lam-quen": "Làm quen",
  bang: "Bảng đánh vần",
  ghep: "Ghép tiếng",
  nghe: "Nghe & chọn",
};

export const STEP_ICON: Record<SpellStep, string> = {
  "lam-quen": "🔤",
  bang: "🎵",
  ghep: "🧩",
  nghe: "👂",
};

// --- Kiểu dữ liệu bài học ----------------------------------------------------

/** Từ minh hoạ ở bước Làm quen (từ có nghĩa + emoji, có thể gồm 2 tiếng). */
export type IntroWord = { text: string; emoji: string };

/** Một hàng của bảng đánh vần: âm đầu + vần, trải qua 6 thanh thành 6 ô. */
export type SpellRow = { onset: string; rime: string; skip?: Tone[] };

/** Một câu "Nghe & chọn": nghe tiếng đúng rồi chọn giữa các cách viết. */
export type PickItem = { answer: Syllable; others: string[] };

export type Lesson = {
  id: string;
  chapterId: string;
  title: string; // "Âm b"
  glyph: string; // chữ trọng tâm hiện to trên bản đồ
  glyphSay?: string; // lời đọc cho thẻ chữ lớn (mặc định: tên âm đầu / chính chữ đó)
  sub: string; // câu dẫn ngắn cho bé
  intro: IntroWord[];
  rows: SpellRow[];
  build: Syllable[]; // bước Ghép tiếng
  pick: PickItem[]; // bước Nghe & chọn
};

export type Chapter = {
  id: string;
  title: string;
  emoji: string;
  lessonIds: string[];
};

// --- Chương 1: nguyên âm & 6 thanh ------------------------------------------

const C1: Lesson[] = [
  {
    id: "c1-a",
    chapterId: "c1",
    title: "Âm a",
    glyph: "a",
    sub: "Làm quen chữ a và 6 dấu thanh",
    intro: [
      { text: "bà", emoji: "👵" },
      { text: "cá", emoji: "🐟" },
      { text: "gà", emoji: "🐔" },
    ],
    rows: [{ onset: "", rime: "a" }],
    build: [
      S("", "a", "sac"),
      S("", "a", "huyen"),
      S("", "a", "hoi"),
      S("", "a", "nga"),
      S("", "a", "nang"),
      S("", "a"),
    ],
    pick: [
      { answer: S("", "a", "sac"), others: ["à"] },
      { answer: S("", "a", "huyen"), others: ["ả"] },
      { answer: S("", "a", "nang"), others: ["ã"] },
      { answer: S("", "a", "hoi"), others: ["ã", "ạ"] },
      { answer: S("", "a", "nga"), others: ["ả", "á"] },
      { answer: S("", "a"), others: ["à", "á"] },
    ],
  },
  {
    id: "c1-o",
    chapterId: "c1",
    title: "Âm o, ô, ơ",
    glyph: "o",
    sub: "Ba chị em o – ô – ơ",
    intro: [
      { text: "bò", emoji: "🐄" },
      { text: "ô", emoji: "☂️" },
      { text: "cờ", emoji: "🚩" },
    ],
    rows: [
      { onset: "", rime: "o" },
      { onset: "", rime: "ô" },
      { onset: "", rime: "ơ" },
    ],
    build: [
      S("", "o", "huyen"),
      S("", "ô", "sac"),
      S("", "ơ", "hoi"),
      S("", "o", "nang"),
      S("", "ô", "nga"),
      S("", "ơ", "huyen"),
    ],
    pick: [
      { answer: S("", "ô"), others: ["o", "ơ"] },
      { answer: S("", "ơ", "huyen"), others: ["ò", "ồ"] },
      { answer: S("", "o", "sac"), others: ["ố", "ớ"] },
      { answer: S("", "ô", "hoi"), others: ["ỏ", "ở"] },
      { answer: S("", "ơ", "nang"), others: ["ọ", "ộ"] },
      { answer: S("", "o", "nga"), others: ["ỗ", "ỡ"] },
    ],
  },
  {
    id: "c1-e",
    chapterId: "c1",
    title: "Âm e, ê, i",
    glyph: "e",
    sub: "Nhận mặt chữ e, ê và i",
    intro: [
      { text: "xe", emoji: "🚗" },
      { text: "dê", emoji: "🐐" },
      { text: "bé", emoji: "👧" },
    ],
    rows: [
      { onset: "", rime: "e" },
      { onset: "", rime: "ê" },
      { onset: "", rime: "i" },
    ],
    build: [
      S("", "e", "hoi"),
      S("", "ê", "huyen"),
      S("", "i", "sac"),
      S("", "e", "nang"),
      S("", "ê", "nga"),
      S("", "i", "huyen"),
    ],
    pick: [
      { answer: S("", "ê"), others: ["e", "i"] },
      { answer: S("", "i", "huyen"), others: ["è", "ề"] },
      { answer: S("", "e", "hoi"), others: ["ể", "ỉ"] },
      { answer: S("", "ê", "sac"), others: ["é", "í"] },
      { answer: S("", "i", "nang"), others: ["ẹ", "ệ"] },
      { answer: S("", "e", "nga"), others: ["ễ", "ĩ"] },
    ],
  },
  {
    id: "c1-u",
    chapterId: "c1",
    title: "Âm u, ư",
    glyph: "u",
    sub: "Hai bạn u và ư",
    intro: [
      { text: "cú", emoji: "🦉" },
      { text: "tủ", emoji: "🗄️" },
      { text: "dừa", emoji: "🥥" },
    ],
    rows: [
      { onset: "", rime: "u" },
      { onset: "", rime: "ư" },
    ],
    build: [
      S("", "u", "sac"),
      S("", "ư", "huyen"),
      S("", "u", "hoi"),
      S("", "ư", "nang"),
      S("", "u", "nga"),
      S("", "ư", "sac"),
    ],
    pick: [
      { answer: S("", "ư"), others: ["u"] },
      { answer: S("", "u", "huyen"), others: ["ừ"] },
      { answer: S("", "ư", "hoi"), others: ["ủ", "ữ"] },
      { answer: S("", "u", "sac"), others: ["ứ", "ù"] },
      { answer: S("", "ư", "nang"), others: ["ụ", "ữ"] },
      { answer: S("", "u", "nga"), others: ["ữ", "ủ"] },
    ],
  },
  {
    id: "c1-thanh",
    chapterId: "c1",
    title: "Sáu dấu thanh",
    glyph: "á",
    glyphSay: "Dấu sắc, dấu huyền, dấu hỏi, dấu ngã, dấu nặng",
    sub: "Ngang · sắc · huyền · hỏi · ngã · nặng",
    intro: [
      { text: "cá", emoji: "🐟" },
      { text: "cà", emoji: "🍆" },
      { text: "cỏ", emoji: "🌿" },
    ],
    rows: [
      { onset: "", rime: "a" },
      { onset: "", rime: "o" },
      { onset: "", rime: "e" },
      { onset: "", rime: "u" },
    ],
    build: [
      S("", "a", "nga"),
      S("", "o", "hoi"),
      S("", "e", "nang"),
      S("", "u", "huyen"),
      S("", "a", "sac"),
      S("", "o", "nga"),
    ],
    pick: [
      { answer: S("", "a", "hoi"), others: ["ã", "á"] },
      { answer: S("", "o", "nga"), others: ["ỏ", "ọ"] },
      { answer: S("", "e", "huyen"), others: ["é", "ẻ"] },
      { answer: S("", "u", "nang"), others: ["ủ", "ũ"] },
      { answer: S("", "a", "nga"), others: ["ả", "ạ"] },
      { answer: S("", "o", "sac"), others: ["ò", "ỏ"] },
    ],
  },
];

// --- Chương 2: phụ âm quen thuộc --------------------------------------------

const C2: Lesson[] = [
  {
    id: "c2-b",
    chapterId: "c2",
    title: "Âm b",
    glyph: "b",
    sub: "bờ – a – ba",
    intro: [
      { text: "bà", emoji: "👵" },
      { text: "bé", emoji: "👧" },
      { text: "bò", emoji: "🐄" },
    ],
    rows: [
      { onset: "b", rime: "a" },
      { onset: "b", rime: "e" },
      { onset: "b", rime: "o" },
      { onset: "b", rime: "ô" },
    ],
    build: [
      S("b", "a"),
      S("b", "a", "huyen"),
      S("b", "e", "sac"),
      S("b", "o", "huyen"),
      S("b", "ô", "hoi"),
      S("b", "e", "nang"),
    ],
    pick: [
      { answer: S("b", "a", "huyen"), others: ["bá"] },
      { answer: S("b", "e", "sac"), others: ["bẻ", "bẹ"] },
      { answer: S("b", "o", "hoi"), others: ["bó", "bõ"] },
      { answer: S("b", "ô", "sac"), others: ["bồ", "bổ"] },
      { answer: S("b", "ô", "huyen"), others: ["bố", "bộ"] },
      { answer: S("b", "o", "nang"), others: ["bó", "bỏ"] },
    ],
  },
  {
    id: "c2-ck",
    chapterId: "c2",
    title: "Âm c, k",
    glyph: "c",
    sub: "c đi với a, o, ô — k đi với e, ê, i",
    intro: [
      { text: "cá", emoji: "🐟" },
      { text: "cò", emoji: "🐦" },
      { text: "kẹo", emoji: "🍬" },
    ],
    rows: [
      { onset: "c", rime: "a" },
      { onset: "c", rime: "o" },
      { onset: "c", rime: "ô" },
      { onset: "k", rime: "e" },
      { onset: "k", rime: "ê" },
    ],
    build: [
      S("c", "a", "sac"),
      S("c", "o", "huyen"),
      S("c", "o", "hoi"),
      S("c", "ô", "nang"),
      S("k", "e", "hoi"),
      S("k", "ê", "sac"),
    ],
    pick: [
      { answer: S("c", "a", "sac"), others: ["cà", "cả"] },
      { answer: S("c", "o", "hoi"), others: ["cố", "cộ"] },
      { answer: S("c", "o", "huyen"), others: ["có", "cọ"] },
      { answer: S("c", "ô", "nang"), others: ["cổ", "cố"] },
      { answer: S("k", "e", "hoi"), others: ["kẽ", "kẹ"] },
      { answer: S("k", "ê", "sac"), others: ["kề", "kể"] },
    ],
  },
  {
    id: "c2-dd",
    chapterId: "c2",
    title: "Âm d, đ",
    glyph: "đ",
    sub: "dờ – ê – dê ‖ đờ – o – đo",
    intro: [
      { text: "dê", emoji: "🐐" },
      { text: "đò", emoji: "🛶" },
      { text: "đá", emoji: "🪨" },
    ],
    rows: [
      { onset: "d", rime: "a" },
      { onset: "d", rime: "ê" },
      { onset: "đ", rime: "a" },
      { onset: "đ", rime: "o" },
    ],
    build: [
      S("d", "ê"),
      S("d", "a", "hoi"),
      S("đ", "a", "sac"),
      S("đ", "o", "huyen"),
      S("đ", "o", "nga"),
      S("d", "ê", "nang"),
    ],
    pick: [
      { answer: S("đ", "a", "sac"), others: ["dá", "đà"] },
      { answer: S("d", "a", "hoi"), others: ["đả", "dã"] },
      { answer: S("đ", "o", "huyen"), others: ["đó", "dò"] },
      { answer: S("d", "ê"), others: ["đê"] },
      { answer: S("đ", "o", "nga"), others: ["đỏ", "đọ"] },
      { answer: S("d", "ê", "huyen"), others: ["đề", "dể"] },
    ],
  },
  {
    id: "c2-gh",
    chapterId: "c2",
    title: "Âm g, h",
    glyph: "g",
    sub: "gờ – a – ga ‖ hờ – o – ho",
    intro: [
      { text: "gà", emoji: "🐔" },
      { text: "gỗ", emoji: "🪵" },
      { text: "hổ", emoji: "🐯" },
    ],
    rows: [
      { onset: "g", rime: "a" },
      { onset: "g", rime: "ô" },
      { onset: "h", rime: "a" },
      { onset: "h", rime: "o" },
    ],
    build: [
      S("g", "a", "huyen"),
      S("g", "ô", "nga"),
      S("h", "o", "hoi"),
      S("h", "a", "sac"),
      S("h", "o", "nang"),
      S("g", "a", "hoi"),
    ],
    pick: [
      { answer: S("g", "a", "huyen"), others: ["gá", "hà"] },
      { answer: S("h", "o", "hoi"), others: ["hò", "hó"] },
      { answer: S("g", "ô", "nga"), others: ["gổ", "gộ"] },
      { answer: S("h", "a", "sac"), others: ["hà", "gá"] },
      { answer: S("h", "o", "nang"), others: ["hò", "hỏ"] },
      { answer: S("g", "a", "hoi"), others: ["gã", "gạ"] },
    ],
  },
  {
    id: "c2-lm",
    chapterId: "c2",
    title: "Âm l, m",
    glyph: "l",
    sub: "lờ – a – la ‖ mờ – e – me",
    intro: [
      { text: "lá", emoji: "🍃" },
      { text: "lê", emoji: "🍐" },
      { text: "mẹ", emoji: "👩" },
    ],
    rows: [
      { onset: "l", rime: "a" },
      { onset: "l", rime: "e" },
      { onset: "m", rime: "a" },
      { onset: "m", rime: "e" },
    ],
    build: [
      S("l", "a", "sac"),
      S("l", "e"),
      S("m", "e", "nang"),
      S("m", "a"),
      S("l", "a", "huyen"),
      S("m", "e", "huyen"),
    ],
    pick: [
      { answer: S("l", "a", "sac"), others: ["là", "lả"] },
      { answer: S("m", "e", "nang"), others: ["mẻ", "mẽ"] },
      { answer: S("l", "e", "nga"), others: ["lẻ", "lẹ"] },
      { answer: S("m", "a", "huyen"), others: ["má", "mả"] },
      { answer: S("l", "a", "nang"), others: ["lã", "lả"] },
      { answer: S("m", "e", "huyen"), others: ["mé", "me"] },
    ],
  },
  {
    id: "c2-nv",
    chapterId: "c2",
    title: "Âm n, v",
    glyph: "v",
    sub: "nờ – o – no ‖ vờ – e – ve",
    intro: [
      { text: "nơ", emoji: "🎀" },
      { text: "vẽ", emoji: "🎨" },
      { text: "voi", emoji: "🐘" },
    ],
    rows: [
      { onset: "n", rime: "a" },
      { onset: "n", rime: "o" },
      { onset: "v", rime: "e" },
      { onset: "v", rime: "o" },
    ],
    build: [
      S("n", "o"),
      S("n", "a", "huyen"),
      S("v", "e", "nga"),
      S("v", "o", "huyen"),
      S("n", "o", "nga"),
      S("v", "e", "sac"),
    ],
    pick: [
      { answer: S("n", "a", "huyen"), others: ["ná", "nả"] },
      { answer: S("v", "e", "nga"), others: ["vẻ", "vẹ"] },
      { answer: S("n", "o", "nga"), others: ["nó", "nọ"] },
      { answer: S("v", "o", "huyen"), others: ["vó", "vỏ"] },
      { answer: S("v", "o", "hoi"), others: ["võ", "vọ"] },
      { answer: S("n", "o", "sac"), others: ["nò", "nỏ"] },
    ],
  },
];

// --- Gom lại -----------------------------------------------------------------

export const LESSONS: Lesson[] = [...C1, ...C2];

export const CHAPTERS: Chapter[] = [
  {
    id: "c1",
    title: "Nguyên âm & 6 thanh",
    emoji: "🍎",
    lessonIds: C1.map((l) => l.id),
  },
  {
    id: "c2",
    title: "Phụ âm quen thuộc",
    emoji: "🐝",
    lessonIds: C2.map((l) => l.id),
  },
];

/** Thứ tự học tuyến tính — dùng để mở khoá dần trên bản đồ. */
export const LESSON_ORDER: string[] = LESSONS.map((l) => l.id);

export function findLesson(id: string): Lesson | undefined {
  return LESSONS.find((l) => l.id === id);
}

export function findChapter(id: string): Chapter | undefined {
  return CHAPTERS.find((c) => c.id === id);
}
