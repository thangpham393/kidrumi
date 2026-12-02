// Khối Rubik — Trình giải: tô màu giống khối thật, máy tìm lời giải, phát 3D từng nước.

import type { Metadata } from "next";
import Link from "next/link";
import Emoji from "@/components/Emoji";
import Solver from "./Solver";

const title = "Trình giải Khối Rubik 3×3 — tô màu và xem lời giải 3D";
const description =
  "Tô màu giống khối Rubik thật đang bị xáo, máy tìm lời giải khoảng 20 nước và chỉ từng nước bằng khối 3D, mũi tên và bàn tay.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/rubik/giai" },
  openGraph: { title: `${title} — KATKID`, description, url: "/rubik/giai" },
};

export default function RubikSolverPage() {
  return (
    <main className="wrap rk-learn rk-solver-wrap">
      <header className="rk-hero rk-hero-sm">
        <p className="page-eyebrow">TRÌNH GIẢI</p>
        <h1 className="page-title">
          <Emoji emoji="🧩" className="rk-title-ic" alt="" /> Giải khối bị xáo
        </h1>
        <p className="page-sub">
          Chọn màu rồi chạm vào từng ô cho giống khối thật. Tô đủ 6 mặt, bấm <b>Giải ngay!</b> và làm theo từng nước.{" "}
          <Link href="/rubik">← Về trang học</Link>
        </p>
      </header>
      <Solver />
    </main>
  );
}
