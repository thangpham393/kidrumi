"use client";

// Trình giải Khối Rubik: tô màu giống khối thật → kiểm tra → máy tìm lời giải
// (bộ giải 2 pha có sẵn trong cubing.js, ~20 nước) → phát 3D từng nước.
//
// Tô màu theo từng mặt (ô to, dễ chạm cho bé): chọn mặt ở thanh trên hoặc lưới
// trải phẳng nhỏ; mỗi mặt có câu dặn cách cầm khối để nhìn đúng chiều.

import { useMemo, useState } from "react";
import Emoji from "@/components/Emoji";
import { useToast } from "@/components/useToast";
import { confettiBurst, playSuccess, playWrong } from "@/components/celebrate";
import CubePlayer from "@/components/rubik/CubePlayer";
import SpeakBtn, { sayVi } from "@/components/rubik/SpeakBtn";
import {
  COLOR_INFO,
  FACE_ORDER,
  emptyFacelets,
  errorText,
  faceletsToPattern,
  patternToFacelets,
  solvedFacelets,
  type Color,
  type Face,
  type Facelets,
  type PatternData,
} from "@/lib/rubik/facelets";
import { splitAlg } from "@/lib/rubik/moves";

// Thứ tự tô: 4 mặt bên (xoay cả khối sang trái từng nấc) rồi Trên, Dưới.
const PAINT_ORDER: Face[] = ["F", "R", "B", "L", "U", "D"];
const HOLD: Record<Face, string> = {
  F: "Cầm bình thường: vàng ở trên, mặt xanh lá nhìn về con.",
  R: "Xoay cả khối sang trái 1 nấc: mặt cam nhìn về con, vàng vẫn ở trên.",
  B: "Xoay tiếp sang trái 1 nấc: mặt xanh dương nhìn về con, vàng vẫn ở trên.",
  L: "Xoay tiếp sang trái 1 nấc: mặt đỏ nhìn về con, vàng vẫn ở trên.",
  U: "Cầm bình thường rồi lật khối về phía con: mặt vàng nhìn về con, mặt xanh lá ở phía DƯỚI.",
  D: "Cầm bình thường rồi lật khối ra xa: mặt trắng nhìn về con, mặt xanh lá ở phía TRÊN.",
};

type Bad = { face: Face; index: number } | null;

function cloneFl(f: Facelets): Facelets {
  const o = {} as Facelets;
  for (const k of FACE_ORDER) o[k] = [...f[k]];
  return o;
}

async function loadCubing() {
  const [{ cube3x3x3 }, { KPattern }] = await Promise.all([import("cubing/puzzles"), import("cubing/kpuzzle")]);
  const kpuzzle = await cube3x3x3.kpuzzle();
  return { kpuzzle, KPattern };
}

// Bộ giải (cubing/search) nạp từ file tĩnh public/rubik-solver/ lúc chạy, KHÔNG qua
// bundler: Turbopack treo khi đóng gói worker của nó. Tạo lại bằng
// scripts/rubik-solver/build.sh khi nâng cấp gói "cubing".
type SolverModule = { solve: (patternData: PatternData) => Promise<string> };
const SOLVER_URL = "/rubik-solver/solver.js";
let solverPromise: Promise<SolverModule> | null = null;
function loadSolver(): Promise<SolverModule> {
  solverPromise ??= (import(/* webpackIgnore: true */ /* turbopackIgnore: true */ SOLVER_URL) as Promise<SolverModule>).catch(
    (e) => {
      solverPromise = null; // lỗi mạng → lần bấm sau thử lại
      throw e;
    },
  );
  return solverPromise;
}

/** Lời giải → các nhịp 4 nước (cho dải mũi tên). */
function chunk4(alg: string) {
  const ms = splitAlg(alg);
  const out: string[] = [];
  for (let i = 0; i < ms.length; i += 4) out.push(ms.slice(i, i + 4).join(" "));
  return out;
}

export default function Solver() {
  const { showToast, toastEl } = useToast();
  const [fl, setFl] = useState<Facelets>(emptyFacelets);
  const [face, setFace] = useState<Face>("F");
  const [brush, setBrush] = useState<Color>("F");
  const [back, setBack] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [bad, setBad] = useState<Bad>(null);
  const [busy, setBusy] = useState(false);
  const [solution, setSolution] = useState<string | null>(null);

  const counts = useMemo(() => {
    const c: Record<Color, number> = { U: 0, L: 0, F: 0, R: 0, B: 0, D: 0 };
    for (const f of FACE_ORDER) for (const x of fl[f]) if (x) c[x]++;
    return c;
  }, [fl]);

  const paint = (f: Face, i: number) => {
    if (i === 4) return; // tâm cố định
    setFl((cur) => {
      const n = cloneFl(cur);
      n[f][i] = brush;
      return n;
    });
    setErr(null);
    setBad(null);
  };

  const pickFace = (f: Face) => {
    setFace(f);
    setBack(f === "B" || f === "L" || f === "D");
  };

  const scramble = async () => {
    const { kpuzzle } = await loadCubing();
    const faces = ["R", "L", "U", "D", "F", "B"];
    const moves: string[] = [];
    let last = "";
    while (moves.length < 22) {
      const f = faces[Math.floor(Math.random() * 6)];
      if (f === last) continue;
      last = f;
      moves.push(f + ["", "'", "2"][Math.floor(Math.random() * 3)]);
    }
    const p = kpuzzle.defaultPattern().applyAlg(moves.join(" "));
    setFl(patternToFacelets(p.patternData as unknown as PatternData));
    setErr(null);
    setBad(null);
    showToast("Đã xáo khối thử! Bấm “Giải” xem nào 🧩");
  };

  const solve = async () => {
    const r = faceletsToPattern(fl);
    if (!r.ok) {
      const text = errorText(r.error);
      setErr(text);
      playWrong();
      sayVi(text);
      if (r.error.kind === "piece" || r.error.kind === "dup") {
        setBad({ face: r.error.face, index: r.error.index });
        pickFace(r.error.face);
      } else if (r.error.kind === "blank") {
        const f = PAINT_ORDER.find((x) => fl[x].some((c) => c === null));
        if (f) pickFace(f);
      }
      return;
    }
    setBusy(true);
    try {
      const { kpuzzle, KPattern } = await loadCubing();
      const pattern = new KPattern(kpuzzle, r.data as never);
      if (pattern.experimentalIsSolved({ ignorePuzzleOrientation: false, ignoreCenterOrientation: true })) {
        showToast("Khối đã giải sẵn rồi! Giỏi quá 🎉");
        sayVi("Khối đã giải sẵn rồi!");
        return;
      }
      const raw = await loadSolver().then((s) => s.solve(r.data));
      const text = raw.replace(/2'/g, "2").trim();
      setSolution(text);
      playSuccess();
      const msg = `Tìm ra rồi! ${splitAlg(text).length} nước. Cầm khối vàng trên, xanh lá nhìn về con, rồi làm theo từng nước nhé.`;
      sayVi(msg);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setErr("Máy chưa giải được khối này. Con kiểm tra lại màu rồi thử lại nhé.");
    } finally {
      setBusy(false);
    }
  };

  if (solution) {
    const n = splitAlg(solution).length;
    return (
      <div className="rk-solve">
        <div className="rk-solve-head panel">
          <div className="rk-solve-msg">
            <Emoji emoji="🎉" className="rk-box-ic" alt="" />
            <p>
              Tìm ra rồi: <b>{n} nước</b>. Cầm khối <b>vàng trên, xanh lá nhìn về con</b>, bấm <b>Tiến ›</b> và làm
              theo từng nước.
            </p>
            <SpeakBtn text={`Cầm khối vàng trên, xanh lá nhìn về con. Bấm Tiến và làm theo từng nước.`} />
          </div>
          <code className="rk-alg">{solution}</code>
        </div>
        <div className="rk-solve-body">
          <CubePlayer setup="z2" alg={solution} chunks={chunk4(solution)} label="Lời giải khối của con" loop={false} />
          <div className="rk-solve-side">
            <button
              type="button"
              className="btn btn-block rk-done"
              onClick={() => {
                playSuccess();
                confettiBurst();
                showToast("Con giải xong khối rồi! Tuyệt vời! 🏆");
                sayVi("Con giải xong khối rồi! Tuyệt vời!");
              }}
            >
              <Emoji emoji="🏆" className="rk-done-ic" alt="" /> Khối của con xong rồi!
            </button>
            <button type="button" className="btn btn-ghost btn-block rk-solve-edit" onClick={() => setSolution(null)}>
              ✏️ Sửa lại màu
            </button>
            <div className="hintbox rk-solve-tip">
              Lời giải này là đường ngắn nhất máy tìm được, không theo từng tầng. Muốn tự giải, hãy học{" "}
              <a href="/rubik#bat-dau">9 chặng từng tầng</a> nhé.
            </div>
          </div>
        </div>
        {toastEl}
      </div>
    );
  }

  return (
    <div className="rk-solver">
      <div className="rk-paint panel">
        {/* ---- Chọn mặt ---- */}
        <div className="rk-ftabs" role="tablist" aria-label="Chọn mặt để tô">
          {PAINT_ORDER.map((f) => {
            const full = fl[f].every(Boolean);
            return (
              <button
                key={f}
                type="button"
                role="tab"
                aria-selected={face === f}
                className={`rk-ftab ${face === f ? "on" : ""}`}
                style={{ ["--fc" as string]: COLOR_INFO[f].hex }}
                onClick={() => pickFace(f)}
              >
                <i aria-hidden />
                <span>{COLOR_INFO[f].face}</span>
                {full && <b aria-label="đã tô đủ">✓</b>}
              </button>
            );
          })}
        </div>

        <p className="rk-holdhint">
          <span>{HOLD[face]}</span>
          <SpeakBtn text={HOLD[face]} />
        </p>

        {/* ---- Mặt đang tô (ô to) ---- */}
        <div className="rk-bigface" aria-label={`Mặt ${COLOR_INFO[face].face}`}>
          {fl[face].map((c, i) => (
            <button
              key={i}
              type="button"
              className={`rk-st ${c ? "" : "empty"} ${i === 4 ? "center" : ""} ${bad && bad.face === face && bad.index === i ? "bad" : ""}`}
              style={{ ["--sc" as string]: c ? COLOR_INFO[c].hex : undefined }}
              onClick={() => paint(face, i)}
              disabled={i === 4}
              aria-label={i === 4 ? `Tâm ${COLOR_INFO[face].name}` : `Ô ${i + 1}: ${c ? COLOR_INFO[c].name : "chưa tô"}`}
            >
              {i === 4 && <span className="rk-st-lbl">{COLOR_INFO[face].face}</span>}
            </button>
          ))}
        </div>

        {/* ---- Bảng màu ---- */}
        <div className="rk-palette" role="radiogroup" aria-label="Chọn màu">
          {FACE_ORDER.map((c) => (
            <button
              key={c}
              type="button"
              role="radio"
              aria-checked={brush === c}
              className={`rk-pal ${brush === c ? "on" : ""} ${counts[c] > 9 ? "over" : ""}`}
              style={{ ["--sc" as string]: COLOR_INFO[c].hex }}
              onClick={() => {
                setBrush(c);
                sayVi(COLOR_INFO[c].name);
              }}
            >
              <i aria-hidden />
              <span>{COLOR_INFO[c].name}</span>
              <small>{counts[c]}/9</small>
            </button>
          ))}
        </div>
      </div>

      <div className="rk-solver-side">
        {/* ---- Xem trước 3D + lưới trải phẳng ---- */}
        <div className="rk-preview panel">
          <Cube3D fl={fl} back={back} />
          <button type="button" className="pill rk-flip" onClick={() => setBack((b) => !b)}>
            🔄 {back ? "Xem phía trước" : "Xem phía sau"}
          </button>
          <Net fl={fl} face={face} onPick={pickFace} />
        </div>

        {err && (
          <div className="rk-err" role="alert">
            <span>⚠️ {err}</span>
            <SpeakBtn text={err} />
          </div>
        )}

        <button type="button" className="btn btn-block rk-solve-btn" onClick={solve} disabled={busy}>
          <Emoji emoji="🧩" className="rk-done-ic" alt="" /> {busy ? "Đang tìm lời giải…" : "Giải ngay!"}
        </button>
        <div className="rk-solver-tools">
          <button type="button" className="btn btn-ghost" onClick={scramble}>
            <Emoji emoji="🎲" className="rk-tool-ic" alt="" /> Xáo thử
          </button>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => {
              setFl(solvedFacelets());
              setErr(null);
              setBad(null);
            }}
          >
            <Emoji emoji="✨" className="rk-tool-ic" alt="" /> Tô sẵn
          </button>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => {
              setFl(emptyFacelets());
              setErr(null);
              setBad(null);
            }}
          >
            <Emoji emoji="🧽" className="rk-tool-ic" alt="" /> Xoá màu
          </button>
        </div>
      </div>
      {toastEl}
    </div>
  );
}

/** Khối CSS 3D xem trước (không cần WebGL) — thấy Trên/Trước/Phải hoặc Dưới/Sau/Trái. */
function Cube3D({ fl, back }: { fl: Facelets; back: boolean }) {
  return (
    <div className="rk-c3d" aria-hidden>
      <div className={`rk-c3d-cube ${back ? "back" : ""}`}>
        {FACE_ORDER.map((f) => (
          <div key={f} className={`rk-c3d-face f-${f}`}>
            {fl[f].map((c, i) => (
              <span key={i} className={c ? "" : "empty"} style={{ ["--sc" as string]: c ? COLOR_INFO[c].hex : undefined }} />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

/** Lưới trải phẳng nhỏ: chạm 1 mặt để chọn tô mặt đó. */
function Net({ fl, face, onPick }: { fl: Facelets; face: Face; onPick: (f: Face) => void }) {
  return (
    <div className="rk-net">
      {FACE_ORDER.map((f) => (
        <button
          key={f}
          type="button"
          className={`rk-net-face n-${f} ${face === f ? "on" : ""}`}
          onClick={() => onPick(f)}
          aria-label={`Tô mặt ${COLOR_INFO[f].face}`}
        >
          {fl[f].map((c, i) => (
            <span key={i} className={c ? "" : "empty"} style={{ ["--sc" as string]: c ? COLOR_INFO[c].hex : undefined }} />
          ))}
        </button>
      ))}
    </div>
  );
}
