import type { Metadata } from "next";

const title = "Khối Rubik cho bé — Cách giải từng tầng";
const description =
  "Bé 5 tuổi cùng bố mẹ học giải Khối Rubik 3×3 theo từng tầng: 9 chặng, khối 3D xoay chậm có nút từng nước, mũi tên chỉ tay, lỗi hay gặp, mốc kiểm tra và trình giải tô màu.";

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "khối rubik cho bé",
    "cách giải rubik 3x3",
    "giải rubik tầng theo tầng",
    "rubik cho trẻ em",
    "học xoay rubik",
    "trình giải rubik",
    "ký hiệu rubik",
  ],
  alternates: { canonical: "/rubik" },
  openGraph: { title: `${title} — KATKID`, description, url: "/rubik" },
};

// Cả 3 trang (học · trình giải · ký hiệu) mở tự do, không cần đăng nhập — giống
// cubeguide, tốt cho SEO. Tiến độ + sao vẫn lưu theo bé nếu đã đăng nhập.
export default function RubikLayout({ children }: { children: React.ReactNode }) {
  return children;
}
