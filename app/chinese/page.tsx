import PickGrid, { type PickItem } from "@/components/PickGrid";

const items: PickItem[] = [
  {
    href: "/chinese/hanzi",
    img: "/illustrations/zh-hanzi.png",
    glyph: "🀄",
    title: "Bé học chữ Hán",
    sub: "Nhận mặt chữ và nghe pinyin",
    desc: "Bé xem chữ Hán, nghe cách đọc (pinyin) và học nghĩa cùng từ ghép quen thuộc — bắt đầu từ số đếm và các chữ đầu tiên.",
    tone: "var(--amber)",
    grad: ["var(--amber-soft)", "#ffe6b8"],
  },
  {
    href: "/shadowing?lang=zh",
    img: "/illustrations/zh-shadowing.png",
    glyph: "🎧",
    title: "Shadowing",
    sub: "Xem video, nói theo từng câu",
    desc: "Bé xem video tiếng Trung rồi nghe và nói lại theo từng câu để luyện phát âm.",
    tone: "var(--red)",
    grad: ["var(--red-soft)", "#ffd9cf"],
  },
  {
    href: "/chinese/listen",
    img: "/illustrations/zh-listen.png",
    glyph: "🔊",
    title: "Nghe & chọn",
    sub: "Nghe từ tiếng Trung, chạm đúng hình",
    desc: "Bé nghe một từ hoặc câu lệnh tiếng Trung ngắn rồi chạm vào đúng hình — không cần biết đọc.",
    tone: "var(--brand)",
    grad: ["var(--brand-soft)", "#e0dcff"],
  },
  {
    href: "/chinese/story",
    img: "/illustrations/zh-story.png",
    glyph: "📚",
    title: "Truyện tiếng Trung cho con",
    sub: "Đọc truyện tranh, nghe kể chuyện",
    desc: "Tủ truyện tranh tiếng Trung có pinyin: bé lật từng trang, nghe giọng kể và học thói quen tốt qua những câu chuyện nhỏ.",
    tone: "var(--pink)",
    grad: ["var(--pink-soft)", "#ffd6e8"],
  },
];

export default function ChinesePage() {
  return (
    <main className="wrap">
      <p className="page-eyebrow">GÓC TIẾNG TRUNG</p>
      <h1 className="page-title">Hôm nay mình luyện gì nào?</h1>
      <p className="page-sub">Chọn một trò để bắt đầu nhé!</p>
      <PickGrid items={items} />
    </main>
  );
}
