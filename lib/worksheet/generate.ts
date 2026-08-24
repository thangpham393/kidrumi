// Sinh nội dung phiếu bài tập từ (loại phiếu + cài đặt + seed).
// Hàm thuần: cùng seed → cùng đề, chạy được cả trên server lẫn client.

import { makeRng, type Rng } from "./rng";
import type { Config, KindId } from "./kinds";
import {
  parseCustomWords,
  pairSetById,
  topicById,
  type WordItem,
} from "./words";

export type MathItem = { a: number; b: number; ans: number };
export type CrosswordCell = { r: number; c: number; ch: string; num?: number };
export type CrosswordClue = { num: number; clue: string; w: string };

export type Sheet =
  | {
      kind: "math";
      op: "+" | "−" | "×" | "÷";
      layout: "doc" | "ngang";
      showIndex: boolean;
      items: MathItem[];
    }
  | {
      kind: "facts";
      mode: "cong-tru" | "nhan-chia";
      showIndex: boolean;
      items: { a: number; b: number; c: number }[];
    }
  | { kind: "chan-le"; showIndex: boolean; items: number[] }
  | {
      kind: "tim-tu";
      size: number;
      grid: string[][];
      words: string[];
      solution: { w: string; cells: [number, number][] }[];
    }
  | {
      kind: "o-chu";
      rows: number;
      cols: number;
      cells: CrosswordCell[];
      across: CrosswordClue[];
      down: CrosswordClue[];
      missed: string[];
    }
  | {
      kind: "xao-chu";
      showIndex: boolean;
      items: { w: string; mixed: string; clue: string }[];
    }
  | {
      kind: "noi-tu";
      left: string[];
      right: string[];
      /** answer[i] = vị trí (index) của cột phải khớp với left[i]. */
      answer: number[];
    }
  | { kind: "chinh-ta"; words: string[] };

// ---------------------------------------------------------------- Toán

function numOfDigits(rng: Rng, d: number) {
  if (d <= 1) return rng.int(1, 9);
  const min = 10 ** (d - 1);
  return rng.int(min, min * 10 - 1);
}

function mathItems(kind: KindId, cfg: Config, rng: Rng): MathItem[] {
  const out: MathItem[] = [];
  const seen = new Set<string>();
  let guard = 0;
  while (out.length < cfg.count && guard < cfg.count * 60) {
    guard++;
    let a = 0;
    let b = 0;
    let ans = 0;
    if (kind === "cong") {
      a = numOfDigits(rng, cfg.digits);
      b = numOfDigits(rng, cfg.digits);
      ans = a + b;
    } else if (kind === "tru") {
      a = numOfDigits(rng, cfg.digits);
      b = numOfDigits(rng, cfg.digits);
      if (b > a) [a, b] = [b, a]; // không cho ra kết quả âm
      ans = a - b;
    } else if (kind === "nhan") {
      a = numOfDigits(rng, cfg.digits);
      // Thừa số thứ hai giữ nhỏ để bé còn nhân được bằng tay.
      b = cfg.digits >= 3 ? rng.int(2, 9) : numOfDigits(rng, Math.min(cfg.digits, 2));
      ans = a * b;
    } else {
      b = rng.int(2, 9);
      ans = numOfDigits(rng, Math.max(1, cfg.digits - 1));
      a = b * ans;
    }
    const key = `${a}|${b}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ a, b, ans });
  }
  // Phạm vi quá hẹp thì cho phép lặp lại để đủ số câu.
  while (out.length < cfg.count) out.push(out[out.length % Math.max(1, out.length)]);
  return out;
}

function factItems(mode: "cong-tru" | "nhan-chia", cfg: Config, rng: Rng) {
  const out: { a: number; b: number; c: number }[] = [];
  for (let i = 0; i < cfg.count; i++) {
    if (mode === "cong-tru") {
      const a = numOfDigits(rng, cfg.digits);
      const b = numOfDigits(rng, cfg.digits);
      out.push({ a, b, c: a + b });
    } else {
      const a = rng.int(2, 12);
      const b = rng.int(2, 9);
      out.push({ a, b, c: a * b });
    }
  }
  return out;
}

// ---------------------------------------------------------------- Chữ

/** Danh sách từ dùng cho phiếu chữ: ưu tiên từ ba mẹ tự nhập. */
function wordPool(cfg: Config, rng: Rng, count: number): WordItem[] {
  const custom = parseCustomWords(cfg.custom);
  const pool = custom.length ? custom : topicById(cfg.topic).words;
  return rng.shuffle(pool).slice(0, Math.min(count, pool.length));
}

const FILLER = "ABCDĐEGHIKLMNOPQRSTUVXY".split("");

function buildWordSearch(cfg: Config, rng: Rng): Extract<Sheet, { kind: "tim-tu" }> {
  const size = cfg.grid;
  const items = wordPool(cfg, rng, cfg.count)
    .map((it) => it.w.replace(/\s+/g, ""))
    .filter((w) => w.length >= 2 && w.length <= size);
  const grid: (string | null)[][] = Array.from({ length: size }, () =>
    Array<string | null>(size).fill(null)
  );
  const dirs: [number, number][] = [
    [0, 1], // ngang
    [1, 0], // dọc
    [1, 1], // chéo xuống
  ];
  const solution: { w: string; cells: [number, number][] }[] = [];
  const placed: string[] = [];

  for (const w of items) {
    let done = false;
    for (let t = 0; t < 200 && !done; t++) {
      const [dr, dc] = rng.pick(dirs);
      const r0 = rng.int(0, size - 1 - dr * (w.length - 1));
      const c0 = rng.int(0, size - 1 - dc * (w.length - 1));
      let ok = true;
      for (let i = 0; i < w.length; i++) {
        const cur = grid[r0 + dr * i][c0 + dc * i];
        if (cur !== null && cur !== w[i]) {
          ok = false;
          break;
        }
      }
      if (!ok) continue;
      const cells: [number, number][] = [];
      for (let i = 0; i < w.length; i++) {
        grid[r0 + dr * i][c0 + dc * i] = w[i];
        cells.push([r0 + dr * i, c0 + dc * i]);
      }
      solution.push({ w, cells });
      placed.push(w);
      done = true;
    }
  }

  // Lấp ô trống bằng chữ cái có trong đề (đỡ lạc quẻ với chữ tiếng Việt).
  const letters = Array.from(new Set(placed.join("").split("")));
  // Trộn chữ cái không dấu vào cho đỡ rối mắt (chữ có dấu chiếm phần nhỏ).
  const bag = [...FILLER, ...letters];
  const full = grid.map((row) => row.map((ch) => ch ?? rng.pick(bag)));
  return { kind: "tim-tu", size, grid: full, words: placed, solution };
}

function buildCrossword(cfg: Config, rng: Rng): Extract<Sheet, { kind: "o-chu" }> {
  const items = wordPool(cfg, rng, cfg.count)
    .map((it) => ({ ...it, w: it.w.replace(/\s+/g, "") }))
    .filter((it) => it.w.length >= 2)
    .sort((a, b) => b.w.length - a.w.length);

  type P = { w: string; clue: string; r: number; c: number; dir: "across" | "down" };
  const cellAt = new Map<string, string>();
  const key = (r: number, c: number) => `${r},${c}`;
  const placed: P[] = [];
  const missed: string[] = [];

  // Đặt được không? Trả về số ô giao nhau (-1 = không đặt được).
  const score = (w: string, r: number, c: number, dir: "across" | "down") => {
    const [dr, dc] = dir === "across" ? [0, 1] : [1, 0];
    let cross = 0;
    for (let i = 0; i < w.length; i++) {
      const rr = r + dr * i;
      const cc = c + dc * i;
      const cur = cellAt.get(key(rr, cc));
      if (cur) {
        if (cur !== w[i]) return -1;
        cross++;
      } else {
        // Ô mới thì hai bên hông phải trống, tránh dính thành từ lạ.
        const [sr, sc] = dir === "across" ? [1, 0] : [0, 1];
        if (cellAt.get(key(rr + sr, cc + sc)) || cellAt.get(key(rr - sr, cc - sc)))
          return -1;
      }
    }
    // Đầu và cuối từ cũng phải trống.
    if (cellAt.get(key(r - dr, c - dc))) return -1;
    if (cellAt.get(key(r + dr * w.length, c + dc * w.length))) return -1;
    return cross;
  };

  const put = (p: P) => {
    const [dr, dc] = p.dir === "across" ? [0, 1] : [1, 0];
    for (let i = 0; i < p.w.length; i++)
      cellAt.set(key(p.r + dr * i, p.c + dc * i), p.w[i]);
    placed.push(p);
  };

  items.forEach((it, idx) => {
    if (idx === 0) {
      put({ ...it, r: 0, c: 0, dir: "across" });
      return;
    }
    let best: { p: P; cross: number } | null = null;
    for (const anchor of placed) {
      const [adr, adc] = anchor.dir === "across" ? [0, 1] : [1, 0];
      for (let ai = 0; ai < anchor.w.length; ai++) {
        for (let wi = 0; wi < it.w.length; wi++) {
          if (anchor.w[ai] !== it.w[wi]) continue;
          const dir: "across" | "down" =
            anchor.dir === "across" ? "down" : "across";
          const [dr, dc] = dir === "across" ? [0, 1] : [1, 0];
          const r = anchor.r + adr * ai - dr * wi;
          const c = anchor.c + adc * ai - dc * wi;
          const cross = score(it.w, r, c, dir);
          if (cross > 0 && (!best || cross > best.cross))
            best = { p: { ...it, r, c, dir }, cross };
        }
      }
    }
    if (best) {
      put(best.p);
      return;
    }
    // Không giao được với từ nào (chữ tiếng Việt có dấu nên hay bị vậy) →
    // đặt rời ra một chỗ trống gần đó, miễn là không dính vào từ khác.
    const rs0 = placed.map((p) => p.r);
    const cs0 = placed.map((p) => p.c);
    const rMax = Math.max(...placed.map((p) => p.r + (p.dir === "down" ? p.w.length : 1)));
    const cMax = Math.max(...placed.map((p) => p.c + (p.dir === "across" ? p.w.length : 1)));
    let done = false;
    for (let r = Math.min(...rs0) - 2; r <= rMax + 1 && !done; r++) {
      for (let c = Math.min(...cs0) - 2; c <= cMax + 1 && !done; c++) {
        for (const dir of ["across", "down"] as const) {
          if (score(it.w, r, c, dir) === 0) {
            put({ ...it, r, c, dir });
            done = true;
            break;
          }
        }
      }
    }
    if (!done) missed.push(it.w);
  });

  // Dời về gốc (0,0) rồi đánh số ô bắt đầu theo thứ tự trên → dưới, trái → phải.
  const rs = placed.map((p) => p.r);
  const cs = placed.map((p) => p.c);
  const rEnd = placed.map((p) => p.r + (p.dir === "down" ? p.w.length - 1 : 0));
  const cEnd = placed.map((p) => p.c + (p.dir === "across" ? p.w.length - 1 : 0));
  const minR = Math.min(...rs, 0);
  const minC = Math.min(...cs, 0);
  const rows = Math.max(...rEnd, 0) - minR + 1;
  const cols = Math.max(...cEnd, 0) - minC + 1;

  const norm = placed.map((p) => ({ ...p, r: p.r - minR, c: p.c - minC }));
  const starts = [...norm].sort((a, b) => a.r - b.r || a.c - b.c);
  const numOf = new Map<string, number>();
  let n = 0;
  for (const p of starts) {
    const k = key(p.r, p.c);
    if (!numOf.has(k)) numOf.set(k, ++n);
  }

  const cells: CrosswordCell[] = [];
  for (const p of norm) {
    const [dr, dc] = p.dir === "across" ? [0, 1] : [1, 0];
    for (let i = 0; i < p.w.length; i++) {
      const r = p.r + dr * i;
      const c = p.c + dc * i;
      if (cells.some((x) => x.r === r && x.c === c)) continue;
      cells.push({ r, c, ch: p.w[i], num: i === 0 ? numOf.get(key(r, c)) : undefined });
    }
  }
  // Ô giao nhau vẫn phải mang số nếu nó là ô bắt đầu của từ khác.
  for (const cell of cells) {
    const num = numOf.get(key(cell.r, cell.c));
    if (num && norm.some((p) => p.r === cell.r && p.c === cell.c)) cell.num = num;
  }

  const clueOf = (dir: "across" | "down"): CrosswordClue[] =>
    norm
      .filter((p) => p.dir === dir)
      .map((p) => ({ num: numOf.get(key(p.r, p.c))!, clue: p.clue, w: p.w }))
      .sort((a, b) => a.num - b.num);

  return {
    kind: "o-chu",
    rows,
    cols,
    cells,
    across: clueOf("across"),
    down: clueOf("down"),
    missed,
  };
}

function scramble(w: string, rng: Rng) {
  const letters = w.split("");
  for (let t = 0; t < 12; t++) {
    const mixed = rng.shuffle(letters).join("");
    if (mixed !== w) return mixed;
  }
  return letters.reverse().join("");
}

// ---------------------------------------------------------------- Tổng

export function generate(kind: KindId, cfg: Config, seed: number): Sheet {
  const rng = makeRng(seed);
  switch (kind) {
    case "cong":
      return { kind: "math", op: "+", layout: cfg.layout, showIndex: cfg.showIndex, items: mathItems(kind, cfg, rng) };
    case "tru":
      return { kind: "math", op: "−", layout: cfg.layout, showIndex: cfg.showIndex, items: mathItems(kind, cfg, rng) };
    case "nhan":
      return { kind: "math", op: "×", layout: cfg.layout, showIndex: cfg.showIndex, items: mathItems(kind, cfg, rng) };
    case "chia":
      return { kind: "math", op: "÷", layout: cfg.layout, showIndex: cfg.showIndex, items: mathItems(kind, cfg, rng) };
    case "bo-so-cong-tru":
      return { kind: "facts", mode: "cong-tru", showIndex: cfg.showIndex, items: factItems("cong-tru", cfg, rng) };
    case "bo-so-nhan-chia":
      return { kind: "facts", mode: "nhan-chia", showIndex: cfg.showIndex, items: factItems("nhan-chia", cfg, rng) };
    case "chan-le": {
      const items: number[] = [];
      const seen = new Set<number>();
      let guard = 0;
      while (items.length < cfg.count && guard < cfg.count * 40) {
        guard++;
        const n = numOfDigits(rng, cfg.digits);
        if (seen.has(n)) continue;
        seen.add(n);
        items.push(n);
      }
      while (items.length < cfg.count) items.push(numOfDigits(rng, cfg.digits));
      return { kind: "chan-le", showIndex: cfg.showIndex, items };
    }
    case "tim-tu":
      return buildWordSearch(cfg, rng);
    case "o-chu":
      return buildCrossword(cfg, rng);
    case "xao-chu": {
      const items = wordPool(cfg, rng, cfg.count).map((it) => ({
        w: it.w,
        mixed: scramble(it.w.replace(/\s+/g, ""), rng),
        clue: it.clue,
      }));
      return { kind: "xao-chu", showIndex: cfg.showIndex, items };
    }
    case "noi-tu": {
      const set = pairSetById(cfg.topic);
      const pairs = rng.shuffle(set.pairs).slice(0, cfg.count);
      const left = pairs.map((p) => p[0]);
      const rightPairs = rng.shuffle(pairs.map((p, i) => ({ v: p[1], i })));
      return {
        kind: "noi-tu",
        left,
        right: rightPairs.map((r) => r.v),
        answer: left.map((_, i) => rightPairs.findIndex((r) => r.i === i)),
      };
    }
    case "chinh-ta": {
      const pool = wordPool(cfg, rng, cfg.count);
      const words: string[] = [];
      while (words.length < cfg.count && pool.length)
        words.push(pool[words.length % pool.length].w);
      return { kind: "chinh-ta", words };
    }
  }
}
