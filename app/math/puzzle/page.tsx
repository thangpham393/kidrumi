"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import type { CSSProperties } from "react";
import { useChild } from "@/components/ChildContext";
import { useToast } from "@/components/useToast";
import { useRecordActivity } from "@/lib/missions";
import { confettiBurst, playSuccess, playWrong } from "@/components/celebrate";
import { speak, stopSpeaking } from "@/components/speak";
import { LEVELS, PICTURES, PRAISES, type PuzzlePic } from "./data";

// "Ghép hình" — bé chọn tranh có sẵn (hoặc tải ảnh từ máy) và số mảnh; tranh được
// cắt thành mảnh ghép có tai/khuyết thật (SVG clipPath). Các mảnh nằm trong khay bên
// ngoài khung tranh; bé kéo mảnh vào đúng chỗ (hoặc chạm mảnh rồi chạm ô trong khung).
// Đúng chỗ → mảnh dính vào khung + khen; sai → rung nhẹ, mảnh về khay (không trừ điểm).
// Ghép xong cả bức → thưởng sao theo độ khó + màn mừng.

const DRAG_THRESHOLD = 8; // px: quá ngưỡng mới coi là kéo (nhỏ hơn = chạm)
const BOARD_W = 1000; // hệ toạ độ "đơn vị" của khung tranh (chiều cao theo tỉ lệ)

type Piece = { id: number; r: number; c: number; d: string; rot: number };
type Game = {
  pic: PuzzlePic;
  cols: number;
  rows: number;
  W: number;
  H: number;
  cw: number;
  ch: number;
  pad: number;
  stars: number;
  pieces: Piece[];
  order: number[]; // thứ tự mảnh trong khay (đã trộn)
};

const pick = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Chọn lưới cột × hàng cho n mảnh sao cho mỗi ô gần vuông nhất với tỉ lệ khung.
function gridFor(n: number, aspect: number): [number, number] {
  let best: [number, number] = [n, 1];
  let score = Infinity;
  for (let c = 1; c <= n; c++) {
    if (n % c) continue;
    const r = n / c;
    const s = Math.abs(Math.log(aspect / c / (1 / r)));
    if (s < score) {
      score = s;
      best = [c, r];
    }
  }
  return best;
}

// Hình tai mảnh ghép quanh tâm cạnh, toạ độ theo k (cạnh ngắn của ô):
// [dọc cạnh, vuông góc ra ngoài]. Chuỗi điểm cho 4 đoạn bezier bậc 3.
const TAB: [number, number][] = [
  [-0.1, 0], [-0.08, 0.055], [-0.12, 0.1], // cổ trái
  [-0.18, 0.165], [-0.1, 0.23], [0, 0.23], // đầu trái
  [0.1, 0.23], [0.18, 0.165], [0.12, 0.1], // đầu phải
  [0.08, 0.055], [0.1, 0], [0.16, 0], // cổ phải
];

// Một cạnh từ A→B (đi theo chiều kim đồng hồ quanh mảnh). s: 1 = tai lồi ra,
// -1 = khuyết vào, 0 = cạnh thẳng (viền tranh).
function edge(ax: number, ay: number, bx: number, by: number, s: number, k: number): string {
  if (!s) return ` L${bx.toFixed(1)},${by.toFixed(1)}`;
  const L = Math.hypot(bx - ax, by - ay);
  const ux = (bx - ax) / L;
  const uy = (by - ay) / L;
  const nx = uy; // pháp tuyến hướng ra ngoài (y hướng xuống)
  const ny = -ux;
  const P = ([dx, dy]: [number, number]) => {
    const along = L / 2 + dx * k;
    const out = dy * k * s;
    return `${(ax + ux * along + nx * out).toFixed(1)},${(ay + uy * along + ny * out).toFixed(1)}`;
  };
  let d = ` L${P([-0.16, 0])}`;
  for (let i = 0; i < TAB.length; i += 3) {
    d += ` C${P(TAB[i])} ${P(TAB[i + 1])} ${P(TAB[i + 2])}`;
  }
  return d + ` L${bx.toFixed(1)},${by.toFixed(1)}`;
}

function buildGame(pic: PuzzlePic, n: number, stars: number): Game {
  const aspect = Math.min(1.7, Math.max(0.7, pic.w / pic.h));
  const [cols, rows] = gridFor(n, aspect);
  const W = BOARD_W;
  const H = Math.round(W / aspect);
  const cw = W / cols;
  const ch = H / rows;
  const k = Math.min(cw, ch);
  // hz[r][c]: cạnh ngang dưới hàng r; vt[r][c]: cạnh dọc bên phải cột c. ±1 ngẫu nhiên.
  const rnd = () => (Math.random() < 0.5 ? 1 : -1);
  const hz = Array.from({ length: rows - 1 }, () => Array.from({ length: cols }, rnd));
  const vt = Array.from({ length: rows }, () => Array.from({ length: cols - 1 }, rnd));
  const pieces: Piece[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x0 = c * cw;
      const y0 = r * ch;
      const x1 = x0 + cw;
      const y1 = y0 + ch;
      const top = r === 0 ? 0 : -hz[r - 1][c];
      const right = c === cols - 1 ? 0 : vt[r][c];
      const bottom = r === rows - 1 ? 0 : hz[r][c];
      const left = c === 0 ? 0 : -vt[r][c - 1];
      const d =
        `M${x0.toFixed(1)},${y0.toFixed(1)}` +
        edge(x0, y0, x1, y0, top, k) +
        edge(x1, y0, x1, y1, right, k) +
        edge(x1, y1, x0, y1, bottom, k) +
        edge(x0, y1, x0, y0, left, k) +
        " Z";
      pieces.push({ id: r * cols + c, r, c, d, rot: Math.round((Math.random() * 2 - 1) * 9) });
    }
  }
  return {
    pic, cols, rows, W, H, cw, ch, stars,
    pad: k * 0.26,
    pieces,
    order: shuffle(pieces.map((p) => p.id)),
  };
}

// Thu nhỏ ảnh tải lên (≤1400px) thành dataURL — nhẹ bộ nhớ, giữ đúng chiều xoay.
async function loadUpload(file: File): Promise<PuzzlePic> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((res, rej) => {
      const el = new window.Image();
      el.onload = () => res(el);
      el.onerror = rej;
      el.src = url;
    });
    const scale = Math.min(1, 1400 / Math.max(img.naturalWidth, img.naturalHeight));
    const w = Math.max(1, Math.round(img.naturalWidth * scale));
    const h = Math.max(1, Math.round(img.naturalHeight * scale));
    const cv = document.createElement("canvas");
    cv.width = w;
    cv.height = h;
    cv.getContext("2d")!.drawImage(img, 0, 0, w, h);
    return {
      key: `up-${Date.now()}`,
      title: "Ảnh của bé",
      src: cv.toDataURL("image/jpeg", 0.88),
      w,
      h,
      bg: "#ffffff",
    };
  } finally {
    URL.revokeObjectURL(url);
  }
}

// Vẽ một mảnh: ảnh cả bức, cắt theo đường mảnh; viền trắng mảnh cho nổi khối.
function PieceSvg({ g, p, uid }: { g: Game; p: Piece; uid: string }) {
  const x = p.c * g.cw - g.pad;
  const y = p.r * g.ch - g.pad;
  const clip = `pz-${uid}-${p.id}`;
  const k = Math.min(g.cw, g.ch);
  return (
    <svg
      viewBox={`${x} ${y} ${g.cw + 2 * g.pad} ${g.ch + 2 * g.pad}`}
      width="100%"
      height="100%"
      className="pz-svg"
      aria-hidden
    >
      <defs>
        <clipPath id={clip}>
          <path d={p.d} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clip})`}>
        {g.pic.bg && <rect x={0} y={0} width={g.W} height={g.H} fill={g.pic.bg} />}
        <image href={g.pic.src} x={0} y={0} width={g.W} height={g.H} preserveAspectRatio="xMidYMid slice" />
      </g>
      <path d={p.d} className="pz-hit" fill="transparent" stroke="rgba(255,255,255,.95)" strokeWidth={k * 0.022} />
    </svg>
  );
}

type Drag = { id: number; x: number; y: number; fx: number; fy: number };

export default function PuzzlePage() {
  const { addStars } = useChild();
  const record = useRecordActivity();
  const { showToast, toastEl } = useToast();
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");

  // Màn chọn tranh
  const [uploads, setUploads] = useState<PuzzlePic[]>([]);
  const [picKey, setPicKey] = useState(PICTURES[0].key);
  const [levelN, setLevelN] = useState(6);
  const [loading, setLoading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  // Màn chơi
  const [game, setGame] = useState<Game | null>(null);
  const [placed, setPlaced] = useState<Set<number>>(new Set());
  const [selected, setSelected] = useState<number | null>(null);
  const [drag, setDrag] = useState<Drag | null>(null);
  const [wrongId, setWrongId] = useState<number | null>(null);
  const [wrongCell, setWrongCell] = useState<number | null>(null);
  const [justPlaced, setJustPlaced] = useState<number | null>(null);
  const [hint, setHint] = useState(true);
  const [done, setDone] = useState(false);
  const [scale, setScale] = useState(0); // px trên 1 đơn vị khung tranh
  const [trayScale, setTrayScale] = useState(0.7);

  const boardRef = useRef<HTMLDivElement>(null);
  const trayRef = useRef<HTMLDivElement>(null);
  const gameRef = useRef<Game | null>(null);
  const placedRef = useRef<Set<number>>(new Set());
  const press = useRef<{ id: number; x0: number; y0: number; fx: number; fy: number; moved: boolean } | null>(null);

  const allPics = [...uploads, ...PICTURES];
  const pic = allPics.find((p) => p.key === picKey) ?? PICTURES[0];
  const level = LEVELS.find((l) => l.n === levelN) ?? LEVELS[1];

  const unlisten = useRef<(() => void) | null>(null);
  useEffect(
    () => () => {
      stopSpeaking();
      unlisten.current?.();
    },
    [],
  );

  useEffect(() => {
    if (done) record("math", "puzzle");
  }, [done, record]);

  // Đo khung tranh + khay → tỉ lệ vẽ mảnh; mảnh trong khay co lại cho vừa khay.
  useEffect(() => {
    const board = boardRef.current;
    const tray = trayRef.current;
    if (!game || !board || !tray) return;
    const measure = () => {
      const s = board.clientWidth / game.W;
      setScale(s);
      const remaining = game.pieces.length - placedRef.current.size;
      const tw = tray.clientWidth;
      const wide = window.innerWidth > 900;
      const th = wide
        ? board.clientHeight
        : Math.max(200, window.innerHeight - board.getBoundingClientRect().height - 150);
      const unit = (game.cw + game.pad) * (game.ch + game.pad) * s * s;
      const fit = Math.sqrt((tw * th * 0.72) / (Math.max(remaining, 1) * unit));
      setTrayScale(Math.max(0.42, Math.min(1, fit)));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(board);
    ro.observe(tray);
    return () => ro.disconnect();
  }, [game, placed.size]);

  function startGame() {
    const g = buildGame(pic, level.n, level.stars);
    gameRef.current = g;
    placedRef.current = new Set();
    setGame(g);
    setPlaced(new Set());
    setSelected(null);
    setDrag(null);
    setDone(false);
    setHint(true);
    void speak("Bé kéo từng mảnh ghép vào đúng chỗ trong khung tranh nhé!", "vi");
  }

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    setLoading(true);
    try {
      const p = await loadUpload(f);
      setUploads((u) => [p, ...u].slice(0, 6));
      setPicKey(p.key);
      showToast("Đã thêm ảnh của bé 📷");
    } catch {
      showToast("Ảnh này chưa mở được, bé thử ảnh khác nhé (JPG/PNG)");
    } finally {
      setLoading(false);
    }
  }

  // Đặt thử mảnh `id` vào ô `cell` (cell = null: thả ngoài khung).
  const tryPlace = useCallback(
    (id: number, ok: boolean, onBoard: boolean, cx: number, cy: number) => {
      const g = gameRef.current;
      if (!g || placedRef.current.has(id)) return;
      if (ok) {
        const next = new Set(placedRef.current).add(id);
        placedRef.current = next;
        setPlaced(next);
        setSelected(null);
        setJustPlaced(id);
        setTimeout(() => setJustPlaced((j) => (j === id ? null : j)), 500);
        playSuccess();
        confettiBurst(cx, cy);
        if (next.size >= g.pieces.length) {
          setTimeout(() => {
            addStars(g.stars);
            confettiBurst();
            playSuccess();
            setDone(true);
            void speak("Hoàn thành rồi! Bé ghép hình giỏi quá!", "vi");
          }, 650);
        } else if (next.size % 3 === 0) {
          showToast(pick(PRAISES));
        }
      } else if (onBoard) {
        playWrong();
        setWrongId(id);
        setTimeout(() => setWrongId((w) => (w === id ? null : w)), 450);
      }
    },
    [addStars, showToast],
  );

  // ---- Kéo bằng con trỏ (chuột + cảm ứng) ----
  function onPointerDown(e: React.PointerEvent<HTMLDivElement>, id: number) {
    if (done || placedRef.current.has(id)) return;
    e.preventDefault();
    // Theo dõi ở window (không dùng setPointerCapture: Chrome nhả capture trên phần
    // tử SVG ngay lập tức) → kéo ra ngoài mảnh / qua khung tranh vẫn nhận được.
    unlisten.current?.();
    const pid = e.pointerId;
    const move = (ev: PointerEvent) => ev.pointerId === pid && onPointerMove(ev);
    const up = (ev: PointerEvent) => {
      if (ev.pointerId !== pid) return;
      unlisten.current?.();
      onPointerUp(ev);
    };
    const cancel = (ev: PointerEvent) => {
      if (ev.pointerId !== pid) return;
      unlisten.current?.();
      press.current = null;
      setDrag(null);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", cancel);
    unlisten.current = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", cancel);
      unlisten.current = null;
    };
    const box = e.currentTarget.getBoundingClientRect();
    press.current = {
      id,
      x0: e.clientX,
      y0: e.clientY,
      fx: (e.clientX - box.left) / box.width,
      fy: (e.clientY - box.top) / box.height,
      moved: false,
    };
  }

  function onPointerMove(e: PointerEvent) {
    const p = press.current;
    if (!p) return;
    if (!p.moved && Math.hypot(e.clientX - p.x0, e.clientY - p.y0) > DRAG_THRESHOLD) {
      p.moved = true;
      setSelected(null);
    }
    if (p.moved) setDrag({ id: p.id, x: e.clientX, y: e.clientY, fx: p.fx, fy: p.fy });
  }

  function onPointerUp(e: PointerEvent) {
    const p = press.current;
    press.current = null;
    const g = gameRef.current;
    if (!p || !g) return;
    if (!p.moved) {
      setSelected((cur) => (cur === p.id ? null : p.id));
      return;
    }
    setDrag(null);
    const board = boardRef.current?.getBoundingClientRect();
    if (!board) return;
    const s = board.width / g.W;
    const piece = g.pieces[p.id];
    const fullW = (g.cw + 2 * g.pad) * s;
    const fullH = (g.ch + 2 * g.pad) * s;
    // Tâm phần "thân" mảnh đang bay → so với tâm ô đúng trong khung.
    const cx = e.clientX - p.fx * fullW + (g.pad + g.cw / 2) * s;
    const cy = e.clientY - p.fy * fullH + (g.pad + g.ch / 2) * s;
    const tx = board.left + (piece.c + 0.5) * g.cw * s;
    const ty = board.top + (piece.r + 0.5) * g.ch * s;
    const ok = Math.abs(cx - tx) < g.cw * s * 0.55 && Math.abs(cy - ty) < g.ch * s * 0.55;
    const onBoard = cx >= board.left && cx <= board.right && cy >= board.top && cy <= board.bottom;
    tryPlace(p.id, ok, onBoard, tx, ty);
  }

  function onPieceKey(e: React.KeyboardEvent, id: number) {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      setSelected((cur) => (cur === id ? null : id));
    }
  }

  // Chạm ô trong khung khi đã chọn sẵn một mảnh (chạm 2 bước / bàn phím).
  function tapCell(cell: number, e: React.MouseEvent<HTMLButtonElement>) {
    if (selected === null) return;
    const box = e.currentTarget.getBoundingClientRect();
    const ok = selected === cell;
    if (!ok) {
      setWrongCell(cell);
      setTimeout(() => setWrongCell((w) => (w === cell ? null : w)), 450);
    }
    tryPlace(selected, ok, true, box.left + box.width / 2, box.top + box.height / 2);
  }

  function backToSetup() {
    stopSpeaking();
    gameRef.current = null;
    setGame(null);
    setDone(false);
  }

  // ===================== Màn chọn tranh =====================
  if (!game) {
    return (
      <main className="wrap pz-wrap">
        <div className="lt-top">
          <Link href="/math" className="pill">
            ← Trò chơi
          </Link>
          <h1 className="lt-title">
            <span aria-hidden>🧩</span> Ghép hình
          </h1>
          <span />
        </div>

        <section className="panel pz-setup">
          <h2 className="pz-h">1. Chọn bức tranh</h2>
          <div className="pz-pics">
            <button
              type="button"
              className="pz-pic pz-upload"
              onClick={() => fileRef.current?.click()}
              disabled={loading}
            >
              <span className="pz-upload-ic" aria-hidden>
                {loading ? "⏳" : "📷"}
              </span>
              <span className="pz-pic-t">{loading ? "Đang mở ảnh…" : "Tải ảnh từ máy"}</span>
            </button>
            <input ref={fileRef} type="file" accept="image/*" hidden onChange={onFile} />
            {allPics.map((p) => (
              <button
                key={p.key}
                type="button"
                className={"pz-pic" + (p.key === picKey ? " on" : "")}
                onClick={() => setPicKey(p.key)}
                aria-pressed={p.key === picKey}
              >
                <span className="pz-pic-img" style={{ background: p.bg ?? "var(--brand-soft)" }}>
                  {p.src.startsWith("data:") ? (
                    // Ảnh bé tải lên là dataURL — không đi qua next/image.
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={p.src} alt={p.title} />
                  ) : (
                    <Image src={p.src} alt={p.title} fill sizes="(max-width: 720px) 45vw, 200px" />
                  )}
                </span>
                <span className="pz-pic-t">{p.title}</span>
              </button>
            ))}
          </div>

          <h2 className="pz-h">2. Số mảnh ghép</h2>
          <div className="pz-levels">
            {LEVELS.map((l) => (
              <button
                key={l.n}
                type="button"
                className={"chip pz-level" + (l.n === levelN ? " on" : "")}
                onClick={() => setLevelN(l.n)}
                aria-pressed={l.n === levelN}
              >
                <span aria-hidden>{l.icon}</span> {l.label}
                <span className="pz-level-stars" aria-label={`${l.stars} sao`}>
                  {"⭐".repeat(l.stars)}
                </span>
              </button>
            ))}
          </div>

          <button type="button" className="btn pz-go" onClick={startGame}>
            Bắt đầu ghép 🧩
          </button>
        </section>
        {toastEl}
      </main>
    );
  }

  // ===================== Màn chơi =====================
  const g = game;
  const pieceW = (g.cw + 2 * g.pad) * scale;
  const pieceH = (g.ch + 2 * g.pad) * scale;
  const tw = pieceW * trayScale;
  const th = pieceH * trayScale;
  const overlap = g.pad * scale * trayScale * 0.75;
  const tray = g.order.filter((id) => !placed.has(id));
  const pct = (v: number, total: number) => `${(v / total) * 100}%`;

  return (
    <main className="wrap pz-wrap pz-playing">
      <div className="lt-top">
        <button type="button" className="pill" onClick={backToSetup}>
          ← Chọn tranh
        </button>
        <h1 className="lt-title">
          <span aria-hidden>🧩</span> Ghép hình
        </h1>
        <button
          type="button"
          className={"lt-replay pz-eye" + (hint ? " on" : "")}
          onClick={() => setHint((h) => !h)}
          aria-pressed={hint}
          aria-label={hint ? "Ẩn hình mờ gợi ý" : "Hiện hình mờ gợi ý"}
          title="Hình mờ gợi ý"
        >
          {hint ? "👀" : "🙈"}
        </button>
      </div>
      <p className="pz-progress">
        Đã ghép <b>{placed.size}</b> / {g.pieces.length} mảnh
      </p>

      <div className="pz-stage">
        <div
          ref={boardRef}
          className={"pz-board" + (selected !== null ? " armed" : "")}
          style={
            {
              aspectRatio: `${g.W} / ${g.H}`,
              background: g.pic.bg ?? "#fff",
              ["--ar" as string]: (g.W / g.H).toFixed(3),
            } as CSSProperties
          }
        >
          {hint && (
            <svg className="pz-ghost" viewBox={`0 0 ${g.W} ${g.H}`} aria-hidden>
              <image href={g.pic.src} width={g.W} height={g.H} preserveAspectRatio="xMidYMid slice" />
            </svg>
          )}
          <svg className="pz-lines" viewBox={`0 0 ${g.W} ${g.H}`} aria-hidden>
            {g.pieces.map((p) => (
              <path key={p.id} d={p.d} strokeWidth={Math.min(g.cw, g.ch) * 0.012} />
            ))}
          </svg>
          <div
            className="pz-cells"
            style={{ gridTemplateColumns: `repeat(${g.cols}, 1fr)`, gridTemplateRows: `repeat(${g.rows}, 1fr)` }}
          >
            {g.pieces.map((p) => (
              <button
                key={p.id}
                type="button"
                className={"pz-cell" + (wrongCell === p.id ? " wrong" : "")}
                onClick={(e) => tapCell(p.id, e)}
                disabled={placed.has(p.id) || selected === null}
                aria-label={`Ô hàng ${p.r + 1}, cột ${p.c + 1}`}
              />
            ))}
          </div>
          {g.pieces
            .filter((p) => placed.has(p.id))
            .map((p) => (
              <div
                key={p.id}
                className={"pz-placed" + (justPlaced === p.id ? " pop" : "")}
                style={{
                  left: pct(p.c * g.cw - g.pad, g.W),
                  top: pct(p.r * g.ch - g.pad, g.H),
                  width: pct(g.cw + 2 * g.pad, g.W),
                  height: pct(g.ch + 2 * g.pad, g.H),
                }}
              >
                <PieceSvg g={g} p={p} uid={`${uid}b`} />
              </div>
            ))}
        </div>

        <div ref={trayRef} className="pz-tray" aria-label="Khay mảnh ghép">
          {scale > 0 &&
            tray.map((id) => {
              const p = g.pieces[id];
              const style = {
                width: tw,
                height: th,
                margin: -overlap / 2,
                ["--rot" as string]: `${p.rot}deg`,
              } as CSSProperties;
              return (
                <div
                  key={id}
                  role="button"
                  tabIndex={0}
                  aria-label={`Mảnh ghép ${id + 1}`}
                  aria-pressed={selected === id}
                  className={
                    "pz-piece" +
                    (selected === id ? " sel" : "") +
                    (drag?.id === id ? " dragging" : "") +
                    (wrongId === id ? " wrong" : "")
                  }
                  style={style}
                  onPointerDown={(e) => onPointerDown(e, id)}
                  onKeyDown={(e) => onPieceKey(e, id)}
                >
                  <PieceSvg g={g} p={p} uid={`${uid}t`} />
                </div>
              );
            })}
          {tray.length === 0 && <span className="pz-tray-empty">Xong rồi! 🎉</span>}
        </div>
      </div>

      {selected !== null && (
        <p className="pz-tip" role="status">
          Bé chạm vào chỗ đúng trong khung tranh nhé 👆
        </p>
      )}

      {drag && (
        <div
          className="pz-float"
          style={{
            left: drag.x - drag.fx * pieceW,
            top: drag.y - drag.fy * pieceH,
            width: pieceW,
            height: pieceH,
          }}
          aria-hidden
        >
          <PieceSvg g={g} p={g.pieces[drag.id]} uid={`${uid}f`} />
        </div>
      )}

      {done && (
        <div className="modal-back" role="dialog" aria-modal="true">
          <div className="modal result-modal lt-result pz-result">
            <div className="pz-result-img" style={{ aspectRatio: `${g.W} / ${g.H}`, background: g.pic.bg ?? "#fff" }}>
              <svg viewBox={`0 0 ${g.W} ${g.H}`} aria-hidden>
                <image href={g.pic.src} width={g.W} height={g.H} preserveAspectRatio="xMidYMid slice" />
              </svg>
            </div>
            <h2>Hoàn thành rồi! 🎉</h2>
            <p>
              Bé ghép xong {g.pieces.length} mảnh. Giỏi quá đi! Được {g.stars} ngôi sao{" "}
              {"⭐".repeat(g.stars)}
            </p>
            <div className="lt-result-actions">
              <button type="button" className="btn" onClick={startGame}>
                Ghép lại tranh này →
              </button>
              <button type="button" className="btn-ghost" onClick={backToSetup}>
                Chọn tranh khác
              </button>
            </div>
          </div>
        </div>
      )}

      {toastEl}
    </main>
  );
}
