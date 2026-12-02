// ---------------------------------------------------------------------------
// Lưới 54 ô màu ⇄ trạng thái khối (KPattern của cubing.js) cho Trình giải.
//
// Khung nhìn: bé cầm khối VÀNG TRÊN, TRẮNG DƯỚI, XANH LÁ TRƯỚC (cam phải, đỏ trái,
// xanh dương sau). Ta coi chính khung này là khung của kpuzzle (U = mặt trên…),
// nên lời giải R/U/F… dùng thẳng cho khối bé đang cầm. Khi hiển thị bằng
// twisty-player (bảng màu chuẩn trắng-trên) thì thêm "z2" ở đầu setup.
//
// Ô của mỗi mặt đánh số 0–8 theo hàng, nhìn thẳng vào mặt đó trên lưới trải phẳng:
//   U: nhìn từ trên, cạnh Sau ở phía trên · D: nhìn từ dưới, cạnh Trước ở phía trên
//   L F R B: nhìn quanh từ ngoài, mặt Trên ở phía trên.
// Thứ tự viên + hướng (orientation) theo cubing.js: ô thứ i của khe hiển thị nhãn
// thứ (i + ori) % n của viên nằm trong khe.
// ---------------------------------------------------------------------------

export type Face = "U" | "L" | "F" | "R" | "B" | "D";
export const FACE_ORDER: Face[] = ["U", "L", "F", "R", "B", "D"];

/** Màu = mặt có tâm cùng màu (U = vàng…). null = ô chưa tô. */
export type Color = Face;
export type Facelets = Record<Face, (Color | null)[]>;

export const COLOR_INFO: Record<Color, { name: string; hex: string; face: string }> = {
  U: { name: "Vàng", hex: "#ffd23f", face: "Trên" },
  L: { name: "Đỏ", hex: "#f0544f", face: "Trái" },
  F: { name: "Xanh lá", hex: "#4cc36b", face: "Trước" },
  R: { name: "Cam", hex: "#ff9a3c", face: "Phải" },
  B: { name: "Xanh dương", hex: "#3d8bfd", face: "Sau" },
  D: { name: "Trắng", hex: "#ffffff", face: "Dưới" },
};

type Spot = [Face, number];
const s = (f: Face, i: number): Spot => [f, i];

// Khe góc theo cubing.js: UFR URB UBL ULF DRF DFL DLB DBR
export const CORNER_SPOTS: Spot[][] = [
  [s("U", 8), s("F", 2), s("R", 0)],
  [s("U", 2), s("R", 2), s("B", 0)],
  [s("U", 0), s("B", 2), s("L", 0)],
  [s("U", 6), s("L", 2), s("F", 0)],
  [s("D", 2), s("R", 6), s("F", 8)],
  [s("D", 0), s("F", 6), s("L", 8)],
  [s("D", 6), s("L", 6), s("B", 8)],
  [s("D", 8), s("B", 6), s("R", 8)],
];
// Khe cạnh: UF UR UB UL DF DR DB DL FR FL BR BL
export const EDGE_SPOTS: Spot[][] = [
  [s("U", 7), s("F", 1)],
  [s("U", 5), s("R", 1)],
  [s("U", 1), s("B", 1)],
  [s("U", 3), s("L", 1)],
  [s("D", 1), s("F", 7)],
  [s("D", 5), s("R", 7)],
  [s("D", 7), s("B", 7)],
  [s("D", 3), s("L", 7)],
  [s("F", 5), s("R", 3)],
  [s("F", 3), s("L", 5)],
  [s("B", 3), s("R", 5)],
  [s("B", 5), s("L", 3)],
];

/** Màu các nhãn của viên số p khi khối đã giải (= mặt của khe p). */
const pieceColors = (spots: Spot[][], p: number): Color[] => spots[p].map(([f]) => f);

type OrbitData = { pieces: number[]; orientation: number[] };
export type PatternData = { EDGES: OrbitData; CORNERS: OrbitData; CENTERS?: OrbitData & { orientationMod?: number[] } };

export function emptyFacelets(): Facelets {
  const out = {} as Facelets;
  for (const f of FACE_ORDER) out[f] = Array.from({ length: 9 }, (_, i) => (i === 4 ? f : null));
  return out;
}

export function solvedFacelets(): Facelets {
  const out = {} as Facelets;
  for (const f of FACE_ORDER) out[f] = Array(9).fill(f);
  return out;
}

/** Trạng thái khối → lưới màu. */
export function patternToFacelets(d: PatternData): Facelets {
  const out = solvedFacelets();
  const fill = (spots: Spot[][], orb: OrbitData) => {
    const n = spots[0].length;
    spots.forEach((slot, si) => {
      const cols = pieceColors(spots, orb.pieces[si]);
      const o = orb.orientation[si];
      slot.forEach(([f, idx], i) => {
        out[f][idx] = cols[(i + o) % n];
      });
    });
  };
  fill(CORNER_SPOTS, d.CORNERS);
  fill(EDGE_SPOTS, d.EDGES);
  return out;
}

export type ParseError =
  | { kind: "blank"; count: number }
  | { kind: "count"; color: Color; have: number }
  | { kind: "piece"; face: Face; index: number }
  | { kind: "dup"; face: Face; index: number }
  | { kind: "twist" }
  | { kind: "flip" }
  | { kind: "parity" };

/** Lưới màu → trạng thái khối, hoặc lỗi dễ hiểu (khối tô sai / không thể có). */
export function faceletsToPattern(fl: Facelets): { ok: true; data: PatternData } | { ok: false; error: ParseError } {
  let blank = 0;
  const count: Record<Color, number> = { U: 0, L: 0, F: 0, R: 0, B: 0, D: 0 };
  for (const f of FACE_ORDER)
    fl[f].forEach((c) => {
      if (c === null) blank++;
      else count[c]++;
    });
  if (blank) return { ok: false, error: { kind: "blank", count: blank } };
  for (const c of FACE_ORDER) if (count[c] !== 9) return { ok: false, error: { kind: "count", color: c, have: count[c] } };

  const read = (spots: Spot[][]) => {
    const n = spots[0].length;
    const pieces: number[] = [];
    const orientation: number[] = [];
    for (const slot of spots) {
      const seen = slot.map(([f, i]) => fl[f][i] as Color);
      let found = false;
      for (let p = 0; p < spots.length && !found; p++) {
        const cols = pieceColors(spots, p);
        for (let o = 0; o < n; o++) {
          if (seen.every((c, i) => c === cols[(i + o) % n])) {
            pieces.push(p);
            orientation.push(o);
            found = true;
            break;
          }
        }
      }
      if (!found) return { err: { kind: "piece", face: slot[0][0], index: slot[0][1] } as ParseError };
      const dupAt = pieces.indexOf(pieces[pieces.length - 1]);
      if (dupAt !== pieces.length - 1) return { err: { kind: "dup", face: slot[0][0], index: slot[0][1] } as ParseError };
    }
    return { orb: { pieces, orientation } };
  };

  const c = read(CORNER_SPOTS);
  if ("err" in c) return { ok: false, error: c.err! };
  const e = read(EDGE_SPOTS);
  if ("err" in e) return { ok: false, error: e.err! };
  const corners = c.orb!;
  const edges = e.orb!;
  if (corners.orientation.reduce((a, b) => a + b, 0) % 3) return { ok: false, error: { kind: "twist" } };
  if (edges.orientation.reduce((a, b) => a + b, 0) % 2) return { ok: false, error: { kind: "flip" } };
  if (parity(corners.pieces) !== parity(edges.pieces)) return { ok: false, error: { kind: "parity" } };
  return {
    ok: true,
    data: {
      CORNERS: corners,
      EDGES: edges,
      CENTERS: { pieces: [0, 1, 2, 3, 4, 5], orientation: [0, 0, 0, 0, 0, 0], orientationMod: [1, 1, 1, 1, 1, 1] },
    },
  };
}

function parity(perm: number[]): number {
  let p = 0;
  const seen = new Array(perm.length).fill(false);
  for (let i = 0; i < perm.length; i++) {
    if (seen[i]) continue;
    let len = 0;
    for (let j = i; !seen[j]; j = perm[j]) {
      seen[j] = true;
      len++;
    }
    p += len - 1;
  }
  return p % 2;
}

export function errorText(err: ParseError): string {
  const spot = (f: Face, i: number) => `mặt ${COLOR_INFO[f].face} (ô số ${i + 1})`;
  switch (err.kind) {
    case "blank":
      return `Còn ${err.count} ô chưa tô màu. Con tô nốt nhé!`;
    case "count":
      return err.have > 9
        ? `Màu ${COLOR_INFO[err.color].name} bị thừa: có ${err.have} ô, mà mỗi màu chỉ có 9 ô thôi.`
        : `Màu ${COLOR_INFO[err.color].name} bị thiếu: mới có ${err.have} ô, cần đủ 9 ô.`;
    case "piece":
      return `Có viên không có thật ở ${spot(err.face, err.index)}. Con nhìn lại khối thật rồi tô lại nhé.`;
    case "dup":
      return `Có một viên bị tô 2 lần (gần ${spot(err.face, err.index)}). Con kiểm tra lại nhé.`;
    case "twist":
      return "Có một viên góc bị xoay lệch — khối thật không thể như vậy. Con kiểm tra lại màu các góc nhé.";
    case "flip":
      return "Có một viên cạnh bị lật ngược — khối thật không thể như vậy. Con kiểm tra lại màu các cạnh nhé.";
    case "parity":
      return "Có hai viên bị đổi chỗ cho nhau — khối thật không thể như vậy. Con kiểm tra lại nhé.";
  }
}
