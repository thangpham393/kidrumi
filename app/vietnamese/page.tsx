import PickGrid, { type PickItem } from "@/components/PickGrid";

const items: PickItem[] = [
  {
    href: "/vietnamese/story",
    img: "/illustrations/vi-story.png",
    glyph: "🐰",
    title: "Nghe hiểu câu chuyện",
    sub: "Nghe chuyện rồi xếp tranh đúng thứ tự",
    desc: "Bé nghe một câu chuyện ngắn rồi xếp ba bức tranh theo đúng thứ tự trước sau.",
    tone: "#c76b2f",
    grad: ["var(--amber-soft)", "#ffe6c2"],
  },
  {
    href: "/vietnamese/danh-van",
    glyph: "🔤",
    title: "Tập đánh vần",
    sub: "Ghép âm, ghép vần, thêm dấu thanh",
    desc: "Bé học đánh vần như trên lớp: cờ – a – ca – sắc – cá, rồi tự ghép tiếng.",
    tone: "#6355d8",
    grad: ["var(--brand-soft)", "#ded8ff"],
  },
];

export default function VietnamesePage() {
  return (
    <main className="wrap">
      <p className="page-eyebrow">GÓC TIẾNG VIỆT</p>
      <h1 className="page-title">Hôm nay mình chơi gì nào?</h1>
      <p className="page-sub">Chọn một trò để bắt đầu nhé!</p>
      <PickGrid items={items} />
    </main>
  );
}
