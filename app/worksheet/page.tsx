import type { Metadata } from "next";
import Link from "next/link";
import Sheet from "@/components/worksheet/Sheet";
import { generate } from "@/lib/worksheet/generate";
import { defaultConfig, kinds, type KindDef } from "@/lib/worksheet/kinds";

const title = "Tạo Worksheet — Phiếu bài tập in cho bé";
const description =
  "Tự tạo phiếu bài tập in cho bé chỉ trong 1 phút: cộng, trừ, nhân, chia, số chẵn lẻ, " +
  "ô chữ, tìm từ ẩn, xáo chữ cái, nối từ và kiểm tra chính tả. Xem trước, đổi đề, in hoặc lưu PDF miễn phí.";

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "tạo worksheet",
    "phiếu bài tập cho bé",
    "worksheet tiếng Việt",
    "bài tập toán in cho bé",
    "ô chữ cho bé",
    "tìm từ ẩn",
  ],
  alternates: { canonical: "/worksheet" },
  openGraph: { title: `${title} — KATKID`, description, url: "/worksheet" },
};

// Số câu cho ảnh xem trước nhỏ — vừa đủ để nhìn ra kiểu phiếu.
const previewCount: Record<string, number> = {
  cong: 12,
  tru: 12,
  nhan: 12,
  chia: 12,
  "bo-so-cong-tru": 3,
  "bo-so-nhan-chia": 3,
  "chan-le": 8,
  "o-chu": 6,
  "tim-tu": 6,
  "xao-chu": 5,
  "noi-tu": 5,
  "chinh-ta": 8,
};

function Card({ k }: { k: KindDef }) {
  const cfg = {
    ...defaultConfig(k),
    count: previewCount[k.id] ?? 8,
    grid: k.id === "tim-tu" ? 8 : defaultConfig(k).grid,
  };
  // Seed cố định → ảnh xem trước luôn giống nhau, không lệch hydration.
  const sheet = generate(k.id, cfg, 20260101);
  return (
    <Link
      href={`/worksheet/${k.id}`}
      className="ws-card"
      style={{ ["--tone" as string]: k.tone }}
    >
      <span className="ws-thumb">
        <Sheet sheet={sheet} title={cfg.title} mini />
      </span>
      <span className="ws-card-title">
        {k.emoji} {k.label}
      </span>
      <span className="ws-card-desc">{k.desc}</span>
    </Link>
  );
}

export default function WorksheetHub() {
  const groups = [
    { id: "toan", label: "Phiếu Toán", icon: "🔢" },
    { id: "chu", label: "Phiếu Chữ & Từ vựng", icon: "🔤" },
  ] as const;

  return (
    <main className="wrap">
      <p className="page-eyebrow">DÀNH CHO BA MẸ &amp; THẦY CÔ</p>
      <h1 className="page-title">🖨️ Tạo Worksheet</h1>
      <p className="page-sub">
        Chọn loại phiếu, chỉnh vài lựa chọn là có ngay phiếu bài tập để in cho bé —
        hoàn toàn miễn phí.
      </p>

      {groups.map((g) => (
        <section key={g.id} className="ws-group">
          <p className="section-label">
            {g.icon} {g.label}
          </p>
          <div className="ws-cards">
            {kinds
              .filter((k) => k.group === g.id)
              .map((k) => (
                <Card key={k.id} k={k} />
              ))}
          </div>
        </section>
      ))}
    </main>
  );
}
