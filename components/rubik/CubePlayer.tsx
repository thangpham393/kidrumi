"use client";

// Trình phát công thức dùng chung (trang học + trình giải):
//   khối 3D · ⏮ Đầu · ◀ Lùi · ▶ Phát/⏸ Dừng · Tiến ▶ · ⏭ Cuối · 🐢/🐇 · "Nước 3/8"
//   + dải mũi tên/bàn tay (bấm 1 ô = xoay lại đúng nước đó và đọc tên).

import { useCallback, useEffect, useRef, useState } from "react";
import TwistyCube, { type CubeApi, type CubeState } from "./TwistyCube";
import MoveStrip from "./MoveStrip";
import { sayVi } from "./SpeakBtn";
import { splitAlg } from "@/lib/rubik/moves";

const TEMPO = { slow: 0.55, fast: 1.2 }; // 1 = ~1 giây/nước

export default function CubePlayer({
  setup,
  alg,
  anchor = "end",
  mask,
  chunks,
  label,
  autoPlay = false,
  loop = true,
  stripCode = true,
  className = "",
}: {
  setup: string;
  alg: string;
  anchor?: "start" | "end";
  mask?: string;
  chunks?: string[];
  label: string;
  autoPlay?: boolean;
  loop?: boolean;
  stripCode?: boolean;
  className?: string;
}) {
  const api = useRef<CubeApi | null>(null);
  const [slow, setSlow] = useState(true);
  const [st, setSt] = useState<CubeState>({ index: -1, playing: false, atStart: true, atEnd: false });
  const total = splitAlg(alg).length;

  // Đổi công thức → về trạng thái đầu.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSt({ index: -1, playing: false, atStart: true, atEnd: false });
  }, [setup, alg]);

  const onState = useCallback((s: CubeState) => setSt(s), []);
  const shown = st.atEnd && !st.playing ? total : Math.max(0, st.index + 1);

  return (
    <div className={`rk-player ${className}`}>
      <div className="rk-player-stage">
        <TwistyCube
          setup={setup}
          alg={alg}
          anchor={anchor}
          mask={mask}
          tempo={slow ? TEMPO.slow : TEMPO.fast}
          loop={loop}
          autoPlay={autoPlay}
          onState={onState}
          apiRef={api}
          label={label}
        />
        <span className="rk-player-count" aria-live="polite">
          Nước {shown}/{total}
        </span>
        <button
          type="button"
          className="rk-player-speed"
          onClick={() => setSlow((x) => !x)}
          aria-pressed={!slow}
          aria-label={slow ? "Đang chậm — bấm để nhanh hơn" : "Đang nhanh — bấm để chậm lại"}
        >
          {slow ? "🐢 Chậm" : "🐇 Nhanh"}
        </button>
      </div>

      <div className="rk-pbar" role="group" aria-label="Điều khiển khối">
        <PBtn ic="⏮" t="Đầu" off={st.atStart && !st.playing} onClick={() => api.current?.toStart()} />
        <PBtn ic="‹" t="Lùi" off={st.atStart && !st.playing} onClick={() => api.current?.prev()} />
        <PBtn
          ic={st.playing ? "⏸" : "▶"}
          t={st.playing ? "Dừng" : "Phát"}
          main
          onClick={() => (st.playing ? api.current?.pause() : api.current?.play())}
        />
        <PBtn ic="›" t="Tiến" off={st.atEnd && !st.playing} onClick={() => api.current?.next()} />
        <PBtn ic="⏭" t="Cuối" off={st.atEnd && !st.playing} onClick={() => api.current?.toEnd()} />
      </div>

      {chunks && total > 0 && (
        <MoveStrip
          chunks={chunks}
          active={st.atEnd && !st.playing ? total : st.index}
          showCode={stripCode}
          onPick={(i, say) => {
            api.current?.playMove(i);
            sayVi(say);
          }}
        />
      )}
    </div>
  );
}

function PBtn({ ic, t, off = false, main = false, onClick }: { ic: string; t: string; off?: boolean; main?: boolean; onClick: () => void }) {
  return (
    <button type="button" className={`rk-pbtn ${main ? "main" : ""}`} onClick={onClick} disabled={off}>
      <span className="rk-pbtn-ic" aria-hidden>
        {ic}
      </span>
      <span className="rk-pbtn-t">{t}</span>
    </button>
  );
}
