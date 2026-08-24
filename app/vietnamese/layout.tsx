import type { Metadata } from "next";
import PlayGate from "@/components/LoginGate";

const title = "Tiếng Việt cho bé — Tập đánh vần & Nghe hiểu câu chuyện";
const description =
  "Góc Tiếng Việt của KATKID: bé tập đánh vần, ghép vần theo bảng như trên lớp, và nghe câu chuyện ngắn rồi xếp tranh đúng thứ tự.";

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "tiếng Việt cho bé",
    "tập đánh vần lớp 1",
    "ghép vần tiếng Việt",
    "bảng đánh vần",
    "nghe hiểu câu chuyện",
    "luyện nghe tiếng Việt trẻ em",
    "học tiếng Việt mầm non",
  ],
  alternates: { canonical: "/vietnamese" },
  openGraph: { title: `${title} — KATKID`, description, url: "/vietnamese" },
};

export default function VietnameseLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Trang chọn trò + hai bản đồ + bảng đánh vần tra cứu: xem tự do.
  // Vào chơi từng truyện / từng bài đánh vần thì cần đăng nhập.
  return (
    <PlayGate
      openPaths={[
        "/vietnamese",
        "/vietnamese/story",
        "/vietnamese/danh-van",
        "/vietnamese/danh-van/bang",
      ]}
    >
      {children}
    </PlayGate>
  );
}
