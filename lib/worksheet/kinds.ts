// Danh mục các loại phiếu bài tập (worksheet) và cấu hình mặc định của từng loại.

export type KindId =
  | "cong"
  | "tru"
  | "nhan"
  | "chia"
  | "bo-so-cong-tru"
  | "bo-so-nhan-chia"
  | "chan-le"
  | "o-chu"
  | "tim-tu"
  | "xao-chu"
  | "noi-tu"
  | "chinh-ta";

/** Các ô cài đặt có thể bật cho từng loại phiếu. */
export type FieldId =
  | "digits"
  | "layout"
  | "count"
  | "showIndex"
  | "topic"
  | "pairs"
  | "grid"
  | "custom";

export type Config = {
  title: string;
  count: number;
  digits: number;
  layout: "doc" | "ngang";
  showIndex: boolean;
  topic: string;
  grid: number;
  custom: string;
};

export type KindDef = {
  id: KindId;
  label: string;
  emoji: string;
  group: "toan" | "chu";
  tone: string;
  desc: string;
  fields: FieldId[];
  counts: number[];
  defaults: Partial<Config>;
};

export const kinds: KindDef[] = [
  {
    id: "cong",
    label: "Phép cộng",
    emoji: "➕",
    group: "toan",
    tone: "var(--green)",
    desc: "Bài tập cộng, đặt tính dọc hoặc viết ngang.",
    fields: ["digits", "layout", "count", "showIndex"],
    counts: [10, 16, 20, 25, 30],
    defaults: { title: "Phép cộng", digits: 2, count: 20 },
  },
  {
    id: "tru",
    label: "Phép trừ",
    emoji: "➖",
    group: "toan",
    tone: "var(--red)",
    desc: "Bài tập trừ không âm, hợp với bé lớp 1–2.",
    fields: ["digits", "layout", "count", "showIndex"],
    counts: [10, 16, 20, 25, 30],
    defaults: { title: "Phép trừ", digits: 2, count: 20 },
  },
  {
    id: "nhan",
    label: "Phép nhân",
    emoji: "✖️",
    group: "toan",
    tone: "var(--brand)",
    desc: "Luyện bảng nhân với số 1–3 chữ số.",
    fields: ["digits", "layout", "count", "showIndex"],
    counts: [10, 16, 20, 25, 30],
    defaults: { title: "Phép nhân", digits: 2, count: 20 },
  },
  {
    id: "chia",
    label: "Phép chia",
    emoji: "➗",
    group: "toan",
    tone: "var(--blue)",
    desc: "Phép chia hết, kết quả luôn là số nguyên.",
    fields: ["digits", "layout", "count", "showIndex"],
    counts: [10, 16, 20, 25, 30],
    defaults: { title: "Phép chia", digits: 2, count: 20 },
  },
  {
    id: "bo-so-cong-tru",
    label: "Bộ số cộng & trừ",
    emoji: "🔺",
    group: "toan",
    tone: "var(--amber)",
    desc: "Tam giác 3 số — viết 4 phép cộng, trừ tương ứng.",
    fields: ["digits", "count", "showIndex"],
    counts: [6, 9, 12],
    defaults: { title: "Bộ số cộng & trừ", digits: 2, count: 6 },
  },
  {
    id: "bo-so-nhan-chia",
    label: "Bộ số nhân & chia",
    emoji: "🔻",
    group: "toan",
    tone: "var(--pink)",
    desc: "Tam giác 3 số — viết 4 phép nhân, chia tương ứng.",
    fields: ["count", "showIndex"],
    counts: [6, 9, 12],
    defaults: { title: "Bộ số nhân & chia", count: 6 },
  },
  {
    id: "chan-le",
    label: "Số chẵn hay lẻ",
    emoji: "🧮",
    group: "toan",
    tone: "var(--green)",
    desc: "Nhìn số rồi viết chẵn hay lẻ.",
    fields: ["digits", "count", "showIndex"],
    counts: [12, 16, 20, 24],
    defaults: { title: "Số chẵn hay lẻ", digits: 2, count: 16 },
  },
  {
    id: "o-chu",
    label: "Ô chữ",
    emoji: "🧩",
    group: "chu",
    tone: "var(--brand)",
    desc: "Ô chữ có gợi ý hàng ngang, hàng dọc.",
    fields: ["topic", "count", "custom"],
    counts: [6, 8, 10],
    defaults: { title: "Ô chữ", count: 8, topic: "dong-vat" },
  },
  {
    id: "tim-tu",
    label: "Tìm từ ẩn",
    emoji: "🔎",
    group: "chu",
    tone: "var(--blue)",
    desc: "Khoanh tròn các từ trốn trong bảng chữ cái.",
    fields: ["topic", "count", "grid", "custom"],
    counts: [6, 8, 10],
    defaults: { title: "Tìm từ ẩn", count: 8, topic: "dong-vat", grid: 12 },
  },
  {
    id: "xao-chu",
    label: "Xáo chữ cái",
    emoji: "🔀",
    group: "chu",
    tone: "var(--amber)",
    desc: "Các chữ cái bị xáo trộn, bé xếp lại thành từ.",
    fields: ["topic", "count", "showIndex", "custom"],
    counts: [6, 8, 10, 12],
    defaults: { title: "Xáo chữ cái", count: 8, topic: "trai-cay" },
  },
  {
    id: "noi-tu",
    label: "Nối từ",
    emoji: "🔗",
    group: "chu",
    tone: "var(--pink)",
    desc: "Nối hai cột cho đúng cặp: trái nghĩa, Việt – Anh…",
    fields: ["pairs", "count"],
    counts: [6, 8, 10],
    defaults: { title: "Nối từ", count: 8, topic: "trai-nghia" },
  },
  {
    id: "chinh-ta",
    label: "Kiểm tra chính tả",
    emoji: "✍️",
    group: "chu",
    tone: "var(--red)",
    desc: "Phiếu dòng kẻ trống, ba mẹ đọc cho bé viết.",
    fields: ["topic", "count", "custom"],
    counts: [10, 12, 16, 20],
    defaults: { title: "Kiểm tra chính tả", count: 12, topic: "dong-vat" },
  },
];

export const kindById = (id: string) => kinds.find((k) => k.id === id);

export const defaultConfig = (k: KindDef): Config => ({
  title: k.label,
  count: k.counts[Math.min(1, k.counts.length - 1)],
  digits: 2,
  layout: "doc",
  showIndex: true,
  topic: "dong-vat",
  grid: 12,
  custom: "",
  ...k.defaults,
});
