// Trang phiếu bài tập (khổ A4) — thành phần thuần, không dùng hook nên chạy
// được cả trên server (trang giới thiệu) lẫn client (trang tạo phiếu).
// Mọi cỡ chữ tính theo `cqi` của khung `.ws-sheet` → thu nhỏ ở bản xem trước
// và tự phóng to đúng tỉ lệ khi in.

import type { Sheet as SheetData } from "@/lib/worksheet/generate";

type Props = {
  sheet: SheetData;
  title: string;
  showAnswer?: boolean;
  /** Bản xem trước thu nhỏ trong lưới chọn phiếu (bỏ phần đầu/chân trang). */
  mini?: boolean;
};

export default function Sheet({ sheet, title, showAnswer, mini }: Props) {
  return (
    <div className={`ws-sheet ${mini ? "mini" : ""}`}>
      <div className={`ws-paper ${showAnswer ? "has-ans" : ""}`}>
        <div className="ws-head">
          <span className="ws-brand">
            KAT<b>KID</b>
          </span>
          <span className="ws-sheet-title">{title}</span>
        </div>
        {!mini && (
          <div className="ws-meta">
            <span>Tên: ______________________________</span>
            <span>Ngày: ______________</span>
          </div>
        )}
        {showAnswer && <div className="ws-ans-tag">ĐÁP ÁN</div>}

        <div className="ws-body">
          <Body sheet={sheet} showAnswer={!!showAnswer} />
        </div>

        {!mini && (
          <div className="ws-foot">
            Tạo phiếu miễn phí tại katkid.com — Tạo Worksheet
          </div>
        )}
      </div>
    </div>
  );
}

function Body({ sheet, showAnswer }: { sheet: SheetData; showAnswer: boolean }) {
  switch (sheet.kind) {
    // ------------------------------------------------------ Bốn phép tính
    case "math": {
      if (sheet.layout === "ngang")
        return (
          <div className="ws-grid c2">
            {sheet.items.map((it, i) => (
              <div className="ws-hp" key={i}>
                {sheet.showIndex && <span className="ws-num">{i + 1})</span>}
                <span className="ws-hp-expr">
                  {it.a} {sheet.op} {it.b} =
                </span>
                <span className={`ws-blank ${showAnswer ? "filled" : ""}`}>
                  {showAnswer ? it.ans : ""}
                </span>
              </div>
            ))}
          </div>
        );
      return (
        <div className="ws-grid c4">
          {sheet.items.map((it, i) => (
            <div className="ws-vp" key={i}>
              {sheet.showIndex && <span className="ws-num">{i + 1})</span>}
              <div className="ws-vp-box">
                <div className="ws-vp-row">{it.a}</div>
                <div className="ws-vp-row">
                  <span className="ws-op">{sheet.op}</span> {it.b}
                </div>
                <div className="ws-vp-line" />
                <div className={`ws-vp-row ans ${showAnswer ? "on" : ""}`}>
                  {showAnswer ? it.ans : " "}
                </div>
              </div>
            </div>
          ))}
        </div>
      );
    }

    // ------------------------------------------------------ Bộ số (tam giác)
    case "facts": {
      const [o1, o2] = sheet.mode === "cong-tru" ? ["+", "−"] : ["×", "÷"];
      return (
        <div className="ws-grid c3">
          {sheet.items.map((it, i) => (
            <div className="ws-fact" key={i}>
              {sheet.showIndex && <span className="ws-num">{i + 1})</span>}
              <svg className="ws-tri" viewBox="0 0 100 88" aria-hidden>
                <polygon
                  points="50,4 96,84 4,84"
                  fill="none"
                  stroke="#3b3a5a"
                  strokeWidth="2.5"
                  strokeLinejoin="round"
                />
                <text x="50" y="38" textAnchor="middle">
                  {it.c}
                </text>
                <text x="28" y="77" textAnchor="middle">
                  {it.a}
                </text>
                <text x="72" y="77" textAnchor="middle">
                  {it.b}
                </text>
              </svg>
              <div className="ws-fact-lines">
                {[
                  [it.a, o1, it.b, it.c],
                  [it.b, o1, it.a, it.c],
                  [it.c, o2, it.a, it.b],
                  [it.c, o2, it.b, it.a],
                ].map(([x, op, y, z], k) => (
                  <div className="ws-fact-eq" key={k}>
                    {showAnswer ? (
                      <>
                        {x} {op} {y} = {z}
                      </>
                    ) : (
                      <>
                        <i /> {op} <i /> = <i />
                      </>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      );
    }

    // ------------------------------------------------------ Chẵn / lẻ
    case "chan-le":
      return (
        <div className="ws-grid c2">
          {sheet.items.map((n, i) => (
            <div className="ws-hp" key={i}>
              {sheet.showIndex && <span className="ws-num">{i + 1})</span>}
              <span className="ws-hp-expr big">{n} =</span>
              <span className={`ws-blank ${showAnswer ? "filled" : ""}`}>
                {showAnswer ? (n % 2 === 0 ? "chẵn" : "lẻ") : ""}
              </span>
            </div>
          ))}
        </div>
      );

    // ------------------------------------------------------ Tìm từ ẩn
    case "tim-tu": {
      const marked = new Set(
        showAnswer
          ? sheet.solution.flatMap((s) => s.cells.map(([r, c]) => `${r},${c}`))
          : []
      );
      return (
        <>
          <div
            className="ws-ws-grid"
            style={{ gridTemplateColumns: `repeat(${sheet.size}, 1fr)` }}
          >
            {sheet.grid.map((row, r) =>
              row.map((ch, c) => (
                <span
                  key={`${r}-${c}`}
                  className={`ws-ws-cell ${marked.has(`${r},${c}`) ? "on" : ""}`}
                >
                  {ch}
                </span>
              ))
            )}
          </div>
          <p className="ws-hint">Tìm và khoanh tròn các từ sau:</p>
          <div className="ws-wordbank">
            {sheet.words.map((w) => (
              <span key={w}>{w}</span>
            ))}
          </div>
        </>
      );
    }

    // ------------------------------------------------------ Ô chữ
    case "o-chu": {
      const at = new Map(sheet.cells.map((x) => [`${x.r},${x.c}`, x]));
      return (
        <>
          <div
            className="ws-cw"
            style={{ gridTemplateColumns: `repeat(${sheet.cols}, 1fr)` }}
          >
            {Array.from({ length: sheet.rows * sheet.cols }, (_, i) => {
              const r = Math.floor(i / sheet.cols);
              const c = i % sheet.cols;
              const cell = at.get(`${r},${c}`);
              if (!cell) return <span key={i} className="ws-cw-cell off" />;
              return (
                <span key={i} className="ws-cw-cell">
                  {cell.num && <i className="ws-cw-num">{cell.num}</i>}
                  {showAnswer ? cell.ch : ""}
                </span>
              );
            })}
          </div>
          <div className="ws-clues">
            <div>
              <p className="ws-clue-h">Hàng ngang</p>
              {sheet.across.map((cl) => (
                <p key={`a${cl.num}`}>
                  <b>{cl.num}.</b> {cl.clue} ({cl.w.length} chữ cái)
                </p>
              ))}
            </div>
            <div>
              <p className="ws-clue-h">Hàng dọc</p>
              {sheet.down.map((cl) => (
                <p key={`d${cl.num}`}>
                  <b>{cl.num}.</b> {cl.clue} ({cl.w.length} chữ cái)
                </p>
              ))}
            </div>
          </div>
        </>
      );
    }

    // ------------------------------------------------------ Xáo chữ cái
    case "xao-chu":
      return (
        <div className="ws-grid c2">
          {sheet.items.map((it, i) => (
            <div className="ws-hp" key={i}>
              {sheet.showIndex && <span className="ws-num">{i + 1})</span>}
              <span className="ws-hp-expr big">{it.mixed}</span>
              <span className={`ws-blank ${showAnswer ? "filled" : ""}`}>
                {showAnswer ? it.w : ""}
              </span>
            </div>
          ))}
        </div>
      );

    // ------------------------------------------------------ Nối từ
    case "noi-tu": {
      const n = sheet.left.length;
      return (
        <>
          <p className="ws-hint">Nối mỗi từ ở cột trái với từ đúng ở cột phải:</p>
          <div className="ws-match">
            <div className="ws-match-col left">
              {sheet.left.map((w, i) => (
                <div key={i}>
                  <span>{w}</span>
                  <i className="ws-dot" />
                </div>
              ))}
            </div>
            <div className="ws-match-mid">
              <svg
                viewBox={`0 0 100 ${n * 10}`}
                preserveAspectRatio="none"
                aria-hidden
              >
                {showAnswer &&
                  sheet.answer.map((to, i) => (
                    <line
                      key={i}
                      x1="0"
                      y1={i * 10 + 5}
                      x2="100"
                      y2={to * 10 + 5}
                      stroke="#f2795f"
                      strokeWidth="1.5"
                      vectorEffect="non-scaling-stroke"
                    />
                  ))}
              </svg>
            </div>
            <div className="ws-match-col right">
              {sheet.right.map((w, i) => (
                <div key={i}>
                  <i className="ws-dot" />
                  <span>{w}</span>
                </div>
              ))}
            </div>
          </div>
        </>
      );
    }

    // ------------------------------------------------------ Chính tả
    case "chinh-ta":
      return (
        <>
          <p className="ws-hint">
            Ba mẹ đọc từng từ, bé viết vào dòng kẻ bên dưới.
          </p>
          <div className="ws-grid c2 spell">
            {sheet.words.map((w, i) => (
              <div className="ws-spell" key={i}>
                <span className="ws-num">{i + 1}.</span>
                <span className={`ws-blank wide ${showAnswer ? "filled" : ""}`}>
                  {showAnswer ? w : ""}
                </span>
              </div>
            ))}
          </div>
        </>
      );
  }
}
