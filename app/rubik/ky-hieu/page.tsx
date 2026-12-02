// Khối Rubik — trang Ký hiệu & từ điển: cách cầm khối, tên 6 mặt, các loại viên
// (khối 3D tô sáng đúng loại), từng nước xoay có khối 3D nhỏ tự xoay + cách nói cho bé.

import type { Metadata } from "next";
import Link from "next/link";
import Emoji from "@/components/Emoji";
import TwistyCube from "@/components/rubik/TwistyCube";
import CubePlayer from "@/components/rubik/CubePlayer";
import MoveIcon from "@/components/rubik/MoveIcon";
import SpeakBtn from "@/components/rubik/SpeakBtn";
import { FACES, moveInfo } from "@/lib/rubik/moves";

const title = "Ký hiệu Khối Rubik: R, U, F, R' và U2 nghĩa là gì?";
const description =
  "Giải thích dễ hiểu cho bé và bố mẹ: tên 6 mặt, viên tâm – cạnh – góc, và từng nước xoay R L U D F B có khối 3D minh hoạ.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/rubik/ky-hieu" },
  openGraph: { title: `${title} — KATKID`, description, url: "/rubik/ky-hieu" },
};

const PIECES = [
  {
    name: "Viên tâm",
    count: "6 viên",
    text: "Nằm chính giữa mỗi mặt, chỉ có 1 màu. Viên tâm không bao giờ đổi chỗ, nên nó cho biết mặt đó màu gì.",
    mask: "EDGES:IIIIIIIIIIII,CORNERS:IIIIIIII,CENTERS:------",
  },
  {
    name: "Viên cạnh",
    count: "12 viên",
    text: "Có 2 màu, nằm giữa hai viên góc. Bông hoa và dấu cộng được làm từ viên cạnh.",
    mask: "EDGES:------------,CORNERS:IIIIIIII,CENTERS:IIIIII",
  },
  {
    name: "Viên góc",
    count: "8 viên",
    text: "Có 3 màu, nằm ở góc. Góc đúng nhà khi 3 màu của nó giống 3 tâm quanh nó.",
    mask: "EDGES:IIIIIIIIIIII,CORNERS:--------,CENTERS:IIIIII",
  },
];

const FACE_NAME: Record<string, string> = { R: "Phải", L: "Trái", U: "Trên", D: "Dưới", F: "Trước", B: "Sau" };

const MOVES = ["R", "R'", "L", "L'", "U", "U'", "D", "D'", "F", "F'", "B", "B'", "R2", "U2"];

function explain(code: string) {
  const f = FACE_NAME[code[0]];
  if (code.endsWith("2")) return `Xoay mặt ${f} 2 lần (nửa vòng). Chiều nào cũng được.`;
  if (code.endsWith("'")) return `Xoay mặt ${f} 1 nấc NGƯỢC chiều kim đồng hồ (nhìn thẳng vào mặt ${f}).`;
  return `Xoay mặt ${f} 1 nấc THEO chiều kim đồng hồ (nhìn thẳng vào mặt ${f}).`;
}

export default function RubikNotationPage() {
  return (
    <main className="wrap rk-learn rk-notation">
      <header className="rk-hero">
        <p className="page-eyebrow">KÝ HIỆU & TỪ ĐIỂN</p>
        <h1 className="page-title">
          <Emoji emoji="🔤" className="rk-title-ic" alt="" /> Ký hiệu Khối Rubik
        </h1>
        <p className="page-sub">
          Mỗi chữ cái là một mặt. Chữ không = xoay theo chiều kim đồng hồ, thêm <code>&apos;</code> = ngược chiều,
          thêm <code>2</code> = xoay hai lần.
        </p>
        <div className="rk-hero-cta">
          <Link href="/rubik#bat-dau" className="btn rk-cta">
            ▶ Vào học từng bước
          </Link>
          <Link href="/rubik/giai" className="btn btn-ghost rk-cta">
            🧩 Trình giải
          </Link>
        </div>
      </header>

      <section className="rk-sec panel" id="cach-cam">
        <h2 className="rk-h2">
          <Emoji emoji="✋" className="rk-h2-ic" alt="" /> Cầm khối và tên 6 mặt
        </h2>
        <p className="rk-p">
          Luôn cầm khối <b>vàng ở trên</b>, <b>trắng ở dưới</b>, <b>xanh lá nhìn về mình</b>. Khi đó bên trái là
          đỏ, bên phải là cam, phía sau là xanh dương.
        </p>
        <div className="rk-faces rk-faces-wide">
          {FACES.map((f) => (
            <div key={f.code} className="rk-face" style={{ ["--fc" as string]: f.color }}>
              <i aria-hidden />
              <span>
                {f.name} <small>· {f.colorName}</small>
              </span>
              <code>{f.code}</code>
            </div>
          ))}
        </div>
      </section>

      <section className="rk-sec panel" id="cac-loai-vien">
        <h2 className="rk-h2">
          <Emoji emoji="🧊" className="rk-h2-ic" alt="" /> Các loại viên
        </h2>
        <div className="rk-pieces">
          {PIECES.map((p) => (
            <figure key={p.name} className="rk-piece">
              <div className="rk-piece-cube">
                <TwistyCube setup="z2" alg="" mask={p.mask} still="end" label={`Khối tô sáng ${p.name}`} />
              </div>
              <figcaption>
                <b>
                  {p.name} <small>{p.count}</small>
                </b>
                <span>{p.text}</span>
                <SpeakBtn text={`${p.name}. ${p.text}`} />
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className="rk-sec panel" id="cac-nuoc-xoay">
        <h2 className="rk-h2">
          <Emoji emoji="🔄" className="rk-h2-ic" alt="" /> Các nước xoay
        </h2>
        <p className="rk-p">
          Mũi tên vẽ như khi nhìn thẳng vào mặt <b>xanh lá</b>. Bàn tay cho biết tay nào làm. Bấm 🔊 để nghe.
        </p>
        <div className="rk-moves">
          {MOVES.map((code) => {
            const m = moveInfo(code);
            return (
              <article key={code} className="rk-mcard">
                <div className="rk-mcard-cube">
                  <TwistyCube setup="z2" alg={code} anchor="start" autoPlay loop tempo={0.6} label={`Nước ${code}`} />
                </div>
                <div className="rk-mcard-top">
                  <code className="rk-mcard-code">{code}</code>
                  <MoveIcon code={code} className="rk-mi" />
                  <SpeakBtn text={`${m.say}. ${explain(code)}`} />
                </div>
                <b className="rk-mcard-say">{m.say}</b>
                <p>{explain(code)}</p>
              </article>
            );
          })}
        </div>
      </section>

      <section className="rk-sec panel" id="doc-cong-thuc">
        <h2 className="rk-h2">
          <Emoji emoji="💃" className="rk-h2-ic" alt="" /> Đọc một công thức: “điệu nhảy”
        </h2>
        <p className="rk-p">
          <code>R U R&apos; U&apos;</code> đọc từ trái sang phải: Phải lên – Trên trái – Phải xuống – Trên về. Bấm
          từng nước để xem khối xoay chậm.
        </p>
        <div className="rk-demo">
          <CubePlayer
            setup="z2"
            alg="R U R' U'"
            anchor="start"
            chunks={["R U R' U'"]}
            label="Khối minh hoạ điệu nhảy R U R' U'"
          />
        </div>
      </section>
    </main>
  );
}
