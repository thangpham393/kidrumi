// Dữ liệu trò "Ghép hình" — tranh có sẵn (ảnh clay trong public/illustrations, không
// chữ) + các mức số mảnh. `bg` là nền tô sau ảnh (cho ảnh nền trong suốt).

export type PuzzlePic = {
  key: string;
  title: string;
  src: string;
  w: number; // kích thước gốc để tính tỉ lệ khung
  h: number;
  bg?: string;
};

export const PICTURES: PuzzlePic[] = [
  { key: "elephant", title: "Voi và chuột", src: "/illustrations/math-compare.png", w: 1448, h: 1086 },
  { key: "bears", title: "Nhà gấu bông", src: "/illustrations/math-house10.png", w: 1448, h: 1086 },
  { key: "shapes", title: "Bạn hình học", src: "/illustrations/math-shapes.png", w: 1448, h: 1086 },
  { key: "fruits", title: "Giỏ trái cây", src: "/illustrations/math-sort-basket.png", w: 1448, h: 1086 },
  { key: "bunny-plant", title: "Thỏ trồng cây", src: "/illustrations/vi-story.png", w: 1586, h: 992 },
  { key: "toys", title: "Đồ chơi", src: "/illustrations/en-listen.png", w: 1586, h: 992 },
  { key: "bunny-pattern", title: "Thỏ và quả", src: "/illustrations/math-pattern.png", w: 1448, h: 1086 },
  { key: "shelf", title: "Kệ đồ chơi", src: "/illustrations/math-gone.png", w: 1448, h: 1086 },
  { key: "bunny-book", title: "Thỏ đọc sách", src: "/illustrations/vietnamese.png", w: 740, h: 740, bg: "#fdeaf3" },
  { key: "dino", title: "Khủng long", src: "/illustrations/home-hero.png", w: 850, h: 1133, bg: "#e6f6ec" },
];

// Số mảnh: lưới cột × hàng sẽ được chọn theo tỉ lệ ảnh (ảnh ngang → nhiều cột hơn).
export type Level = { n: number; label: string; icon: string; stars: number };

export const LEVELS: Level[] = [
  { n: 4, label: "4 mảnh", icon: "🐣", stars: 1 },
  { n: 6, label: "6 mảnh", icon: "🐥", stars: 1 },
  { n: 9, label: "9 mảnh", icon: "🐤", stars: 2 },
  { n: 12, label: "12 mảnh", icon: "🦊", stars: 2 },
  { n: 16, label: "16 mảnh", icon: "🦁", stars: 3 },
  { n: 24, label: "24 mảnh", icon: "🐉", stars: 3 },
];

export const PRAISES = ["Giỏi quá!", "Đúng rồi!", "Khớp luôn!", "Tuyệt vời!", "Hay lắm!", "Chuẩn rồi!"];
