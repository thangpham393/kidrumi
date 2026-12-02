// Mũi tên cho 1 nước đi, vẽ trên lưới 3×3 của mặt TRƯỚC (như bé đang nhìn thẳng).
// Hàng/cột cần xoay được tô màu, mũi tên chỉ hướng xoay; xoay 2 lần thì có "×2".

import { moveInfo, type Dir, type Zone } from "@/lib/rubik/moves";

const CELL = 18;
const GAP = 3;
const PAD = 6;
const SIZE = PAD * 2 + CELL * 3 + GAP * 2; // 72

function inZone(zone: Zone, r: number, c: number) {
  switch (zone) {
    case "col-r": return c === 2;
    case "col-l": return c === 0;
    case "row-t": return r === 0;
    case "row-b": return r === 2;
    case "face":
    case "cube": return true;
    case "back": return false;
  }
}

/** Đường mũi tên thẳng (x1,y1 → x2,y2) theo vùng + hướng. */
function straight(zone: Zone, dir: Dir): [number, number, number, number] {
  const mid = SIZE / 2;
  const lo = PAD + 4;
  const hi = SIZE - PAD - 4;
  const colX = zone === "col-r" ? SIZE - PAD - CELL / 2 : zone === "col-l" ? PAD + CELL / 2 : mid;
  const rowY = zone === "row-t" ? PAD + CELL / 2 : zone === "row-b" ? SIZE - PAD - CELL / 2 : mid;
  switch (dir) {
    case "up": return [colX, hi, colX, lo];
    case "down": return [colX, lo, colX, hi];
    case "left": return [hi, rowY, lo, rowY];
    case "right": return [lo, rowY, hi, rowY];
    default: return [lo, mid, hi, mid];
  }
}

export default function MoveIcon({ code, className }: { code: string; className?: string }) {
  const m = moveInfo(code);
  const round = m.dir === "cw" || m.dir === "ccw";
  const mid = SIZE / 2;
  const rad = 22;
  // Cung tròn gần trọn vòng, đầu mũi tên ở cuối cung.
  const arc =
    m.dir === "cw"
      ? `M ${mid - rad} ${mid} A ${rad} ${rad} 0 1 1 ${mid} ${mid + rad}`
      : `M ${mid + rad} ${mid} A ${rad} ${rad} 0 1 0 ${mid} ${mid + rad}`;
  const [x1, y1, x2, y2] = straight(m.zone, m.dir);
  const markerId = `rk-ah-${code.replace(/'/g, "p")}`;

  return (
    <svg
      viewBox={`0 0 ${SIZE} ${SIZE}`}
      className={className}
      aria-hidden
      data-zone={m.zone}
    >
      <defs>
        <marker id={markerId} viewBox="0 0 10 10" refX="5" refY="5" markerWidth="3.2" markerHeight="3.2" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 z" fill="currentColor" />
        </marker>
      </defs>
      <rect x="1" y="1" width={SIZE - 2} height={SIZE - 2} rx="14" className="rk-mi-bg" />
      {[0, 1, 2].map((r) =>
        [0, 1, 2].map((c) => (
          <rect
            key={`${r}${c}`}
            x={PAD + c * (CELL + GAP)}
            y={PAD + r * (CELL + GAP)}
            width={CELL}
            height={CELL}
            rx="5"
            className={inZone(m.zone, r, c) ? "rk-mi-on" : "rk-mi-off"}
          />
        )),
      )}
      {round ? (
        <path d={arc} className="rk-mi-arrow" markerEnd={`url(#${markerId})`} />
      ) : (
        <line x1={x1} y1={y1} x2={x2} y2={y2} className="rk-mi-arrow" markerEnd={`url(#${markerId})`} />
      )}
      {m.twice && (
        <text x={SIZE - 8} y={SIZE - 8} textAnchor="end" className="rk-mi-x2">×2</text>
      )}
    </svg>
  );
}
