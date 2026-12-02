// ---------------------------------------------------------------------------
// Bảng "nước đi" của Khối Rubik cho bé: mã chuẩn (R, U', F2…) → cách nói dễ hiểu,
// tay nào làm, và cách vẽ mũi tên trên mặt trước 3×3 (xem components/rubik/MoveIcon).
//
// Hướng nhìn: bé cầm khối, mặt XANH LÁ hướng về mình, VÀNG ở trên, TRẮNG ở dưới.
// Mọi mũi tên vẽ như bé đang nhìn thẳng vào mặt trước.
// ---------------------------------------------------------------------------

export type Hand = "right" | "left" | "both";

/** Vùng được tô trên lưới 3×3 của mặt trước. */
export type Zone = "col-r" | "col-l" | "row-t" | "row-b" | "face" | "back" | "cube";

/** Hướng mũi tên. "cw"/"ccw" = vòng tròn như vô lăng (thuận / ngược kim đồng hồ). */
export type Dir = "up" | "down" | "left" | "right" | "cw" | "ccw";

export type MoveInfo = {
  code: string; // mã chuẩn, vd "R'"
  say: string; // câu ngắn cho bé, vd "Phải lên"
  hand: Hand;
  zone: Zone;
  dir: Dir;
  twice?: boolean; // xoay 2 lần (…2)
};

// Mỗi mặt: [chiều thuận, chiều ngược] — ngược = thêm dấu ' .
const BASE: Record<
  string,
  { say: [string, string]; hand: [Hand, Hand]; zone: Zone; dir: [Dir, Dir]; twiceSay: string }
> = {
  R: { say: ["Phải lên", "Phải xuống"], hand: ["right", "right"], zone: "col-r", dir: ["up", "down"], twiceSay: "Phải 2 lần" },
  L: { say: ["Trái xuống", "Trái lên"], hand: ["left", "left"], zone: "col-l", dir: ["down", "up"], twiceSay: "Trái 2 lần" },
  U: { say: ["Trên sang trái", "Trên sang phải"], hand: ["right", "left"], zone: "row-t", dir: ["left", "right"], twiceSay: "Trên 2 lần" },
  D: { say: ["Dưới sang phải", "Dưới sang trái"], hand: ["left", "right"], zone: "row-b", dir: ["right", "left"], twiceSay: "Dưới 2 lần" },
  F: { say: ["Trước xoay phải", "Trước xoay trái"], hand: ["both", "both"], zone: "face", dir: ["cw", "ccw"], twiceSay: "Trước 2 lần" },
  B: { say: ["Sau xoay trái", "Sau xoay phải"], hand: ["both", "both"], zone: "back", dir: ["ccw", "cw"], twiceSay: "Sau 2 lần" },
  y: { say: ["Xoay cả khối", "Xoay cả khối"], hand: ["both", "both"], zone: "cube", dir: ["left", "right"], twiceSay: "Xoay cả khối 2 lần" },
};

/** Tách chuỗi công thức thành từng nước: "R U R' U'" → ["R","U","R'","U'"]. */
export function splitAlg(alg: string): string[] {
  return alg.trim().split(/\s+/).filter(Boolean);
}

/** Đảo ngược công thức (đi lùi): "R U" → "U' R'". */
export function invertAlg(alg: string): string {
  return splitAlg(alg)
    .reverse()
    .map((m) => (m.endsWith("2") ? m : m.endsWith("'") ? m.slice(0, -1) : `${m}'`))
    .join(" ");
}

/** Thông tin hiển thị cho 1 nước đi. */
export function moveInfo(code: string): MoveInfo {
  const face = code[0];
  const prime = code.includes("'");
  const twice = code.includes("2");
  const b = BASE[face];
  if (!b) return { code, say: code, hand: "both", zone: "cube", dir: "left" };
  const i = prime ? 1 : 0;
  return {
    code,
    say: twice ? b.twiceSay : b.say[i],
    hand: b.hand[i],
    zone: b.zone,
    dir: b.dir[i],
    twice,
  };
}

/** Tên 6 mặt cho bé (dùng ở bước Làm quen). */
export const FACES: { code: string; name: string; color: string; colorName: string }[] = [
  { code: "U", name: "Trên", color: "#ffd84a", colorName: "vàng" },
  { code: "D", name: "Dưới", color: "#ffffff", colorName: "trắng" },
  { code: "F", name: "Trước", color: "#4cc26a", colorName: "xanh lá" },
  { code: "B", name: "Sau", color: "#4a8fe7", colorName: "xanh dương" },
  // Vàng trên + xanh lá trước (z2 từ bảng màu chuẩn) → Trái đỏ, Phải cam.
  { code: "L", name: "Trái", color: "#ef5a5a", colorName: "đỏ" },
  { code: "R", name: "Phải", color: "#ff9a3c", colorName: "cam" },
];
