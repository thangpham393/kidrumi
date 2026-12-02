// Khối Rubik — trang học dài kiểu "từng tầng" (cubeguide-style): lối vào · thông tin
// · mục lục dính · 9 chặng nối tiếp (trình phát 3D đủ nút, Lỗi hay gặp, Mốc kiểm tra)
// · bấm giờ · hỏi đáp. Nội dung tĩnh render ở server (SEO); phần có trạng thái là
// client component (StageSection, LearnParts).

import Link from "next/link";
import Emoji from "@/components/Emoji";
import { RUBIK_STEPS } from "@/lib/rubik/steps";
import StageSection from "./StageSection";
import { Overview, TimerBlock, Toc } from "./LearnParts";

const FAQ: { q: string; a: string; href?: string; link?: string }[] = [
  {
    q: "Bé mấy tuổi thì học giải được?",
    a: "Khoảng 5 tuổi trở lên, có bố mẹ ngồi cùng. Mỗi ngày chỉ cần 1 chặng, 10–15 phút. Bé nhớ được điệu nhảy “Phải lên – Trên trái – Phải xuống – Trên về” là đã đi được nửa đường.",
  },
  {
    q: "Giải cả khối mất bao nhiêu nước?",
    a: "Cách giải từng tầng này cần khoảng 100–150 nước. Dài nhưng dễ nhớ, vì chỉ dùng vài công thức ngắn lặp đi lặp lại.",
  },
  {
    q: "R, U, F, R' và U2 nghĩa là gì?",
    a: "Mỗi chữ là một mặt: R Phải, L Trái, U Trên, D Dưới, F Trước, B Sau. Chữ không thì xoay theo chiều kim đồng hồ (nhìn thẳng vào mặt đó), thêm dấu ' là ngược chiều, thêm 2 là xoay hai lần.",
    href: "/rubik/ky-hieu",
    link: "Xem trang Ký hiệu →",
  },
  {
    q: "Khối của bé đang bị xáo lung tung, làm sao bắt đầu?",
    a: "Cứ bắt đầu từ chặng Bông hoa — cách giải này đi được từ mọi khối bị xáo. Nếu muốn khôi phục ngay, dùng Trình giải: tô màu theo khối thật, máy chỉ từng nước.",
    href: "/rubik/giai",
    link: "Mở Trình giải →",
  },
  {
    q: "Đang làm thì khối bị rối hết, có sao không?",
    a: "Ở chặng cuối (Xoay góc vàng), giữa chừng tầng dưới bị xáo là bình thường — làm tiếp đến khi góc vàng ngửa lên thì khối tự lành. Ở các chặng khác, xem mục “Lỗi hay gặp” ngay dưới mỗi chặng.",
  },
];

export default function RubikLearnPage() {
  return (
    <main className="wrap rk-learn">
      {/* ---- Đầu trang ---- */}
      <header className="rk-hero">
        <p className="page-eyebrow">XOAY KHỐI THẦN KỲ</p>
        <h1 className="page-title">
          <Emoji emoji="🧊" className="rk-title-ic" alt="" /> Khối Rubik cho bé
        </h1>
        <p className="page-sub">
          Giải Khối Rubik 3×3 theo từng tầng trong 9 chặng. Cầm khối thật, nhìn khối 3D xoay chậm, làm theo mũi
          tên và bàn tay. Không cần biết công thức trước.
        </p>
        <div className="rk-hero-cta">
          <a href="#bat-dau" className="btn rk-cta">
            ▶ Học từng bước
          </a>
          <Link href="/rubik/giai" className="btn btn-ghost rk-cta">
            🧩 Giải khối bị xáo
          </Link>
        </div>
      </header>

      {/* ---- 3 lối vào ---- */}
      <section className="rk-paths" aria-label="Chọn lối vào">
        <Link href="/rubik/giai" className="rk-path-card t-blue">
          <Emoji emoji="🧩" className="rk-path-ic" alt="" />
          <b>Khối đang bị xáo?</b>
          <span>Tô màu giống khối thật, máy chỉ từng nước để khôi phục.</span>
          <i>Mở Trình giải →</i>
        </Link>
        <a href="#bat-dau" className="rk-path-card t-green">
          <Emoji emoji="🐣" className="rk-path-ic" alt="" />
          <b>Chưa giải lần nào?</b>
          <span>9 chặng từng tầng, mỗi chặng một công thức ngắn.</span>
          <i>Bắt đầu học →</i>
        </a>
        <Link href="/rubik/ky-hieu" className="rk-path-card t-pink">
          <Emoji emoji="🔤" className="rk-path-ic" alt="" />
          <b>Chưa rõ R, U, F?</b>
          <span>Tên 6 mặt, các loại viên và từng nước xoay có hình 3D.</span>
          <i>Xem Ký hiệu →</i>
        </Link>
      </section>

      <div className="rk-layout">
        <aside className="rk-aside">
          <Toc />
        </aside>

        <div className="rk-content">
          {/* ---- Trước khi bắt đầu ---- */}
          <section id="bat-dau" className="rk-sec panel">
            <h2 className="rk-h2">
              <Emoji emoji="🧭" className="rk-h2-ic" alt="" /> Trước khi bắt đầu</h2>
            <div className="rk-meta">
              <div>
                <small>Trình độ</small>
                <b>Mới bắt đầu, từ 5 tuổi</b>
              </div>
              <div>
                <small>Cần chuẩn bị</small>
                <b>Một khối 3×3 thật + bố mẹ ngồi cùng</b>
              </div>
              <div>
                <small>Mục tiêu</small>
                <b>Tự giải cả khối, và biết gỡ khi bị rối</b>
              </div>
            </div>
            <div className="hintbox rk-hold">
              <Emoji emoji="✋" className="rk-box-ic" alt="" />
              <span>
                Cầm khối: <b>VÀNG ở TRÊN</b>, <b>TRẮNG ở DƯỚI</b>, <b>XANH LÁ nhìn về con</b>. Từ chặng 2 trở đi
                luôn cầm như vậy.
              </span>
            </div>
            <ul className="rk-gloss">
              <li>
                <b>Viên tâm</b> — viên chính giữa mỗi mặt, 1 màu, không bao giờ đổi chỗ.
              </li>
              <li>
                <b>Viên cạnh</b> — có 2 màu, nằm giữa hai góc.
              </li>
              <li>
                <b>Viên góc</b> — có 3 màu, nằm ở góc.
              </li>
              <li>
                <b>Điệu nhảy</b> — R U R&apos; U&apos;: “Phải lên – Trên trái – Phải xuống – Trên về”.
              </li>
            </ul>
            <p className="rk-callout">
              Chưa quen tên các nước xoay? <Link href="/rubik/ky-hieu">Xem trang Ký hiệu</Link> trước nhé.
            </p>
            <h3 className="rk-h3">9 chặng</h3>
            <Overview />
          </section>

          {RUBIK_STEPS.map((s, i) => (
            <StageSection key={s.id} step={s} nextAnchor={RUBIK_STEPS[i + 1]?.slug ?? "bam-gio"} />
          ))}

          {/* ---- Bấm giờ ---- */}
          <section id="bam-gio" className="rk-sec panel">
            <h2 className="rk-h2">
              <Emoji emoji="⏱️" className="rk-h2-ic" alt="" /> Bấm giờ giải cả khối</h2>
            <p className="rk-p">
              Giải được rồi? Bố mẹ xáo khối, bấm giờ và xem bé giải hết bao lâu. Kỷ lục được lưu riêng cho từng bé.
            </p>
            <div className="rk-timer-box">
              <TimerBlock />
            </div>
          </section>

          {/* ---- Hỏi đáp ---- */}
          <section id="hoi-dap" className="rk-sec panel">
            <h2 className="rk-h2">
              <Emoji emoji="💬" className="rk-h2-ic" alt="" /> Bố mẹ hay hỏi</h2>
            <div className="rk-faq">
              {FAQ.map((f) => (
                <details key={f.q}>
                  <summary>{f.q}</summary>
                  <p>
                    {f.a}{" "}
                    {f.href && (
                      <Link href={f.href} className="rk-faq-link">
                        {f.link}
                      </Link>
                    )}
                  </p>
                </details>
              ))}
            </div>
          </section>

          <section className="rk-paths rk-next" aria-label="Học tiếp">
            <Link href="/rubik/giai" className="rk-path-card t-blue">
              <Emoji emoji="🧩" className="rk-path-ic" alt="" />
              <b>Trình giải</b>
              <span>Tô màu khối đang rối, xem lời giải 3D.</span>
              <i>Mở →</i>
            </Link>
            <Link href="/rubik/ky-hieu" className="rk-path-card t-pink">
              <Emoji emoji="🔤" className="rk-path-ic" alt="" />
              <b>Ký hiệu</b>
              <span>R, U, F, &apos; và 2 có hình 3D minh hoạ.</span>
              <i>Xem →</i>
            </Link>
          </section>
        </div>
      </div>
    </main>
  );
}
