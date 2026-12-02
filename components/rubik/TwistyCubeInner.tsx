"use client";

// Khối Rubik 3D dựng bằng <twisty-player> của cubing.js. File này CHỈ được nạp ở
// trình duyệt (qua next/dynamic ssr:false trong TwistyCube.tsx) vì cubing.js cần window.
//
//  - Động (mặc định): có API điều khiển kiểu trình phát — ⏮ Đầu · ◀ Lùi 1 nước ·
//    ▶ Phát/⏸ · Tiến 1 nước ▶ · ⏭ Cuối · nhảy tới nước i. `loop` = phát xong nghỉ 1
//    nhịp rồi tự phát lại (chỉ khi đang ở chế độ "Phát", không phải khi bấm từng nước).
//  - still="start" | "end": ảnh tĩnh trạng thái TRƯỚC / SAU (không điều khiển).
// onState báo nước đang chạy (index, -1 = chưa nước nào) + đang phát hay không,
// để dải mũi tên và nút ▶/⏸ hiển thị đúng.

import { useEffect, useRef } from "react";
import { TwistyPlayer } from "cubing/twisty";

export type CubeState = { index: number; playing: boolean; atStart: boolean; atEnd: boolean };

export type CubeApi = {
  play: () => void; // phát từ chỗ đang đứng (ở cuối thì về đầu rồi phát)
  pause: () => void;
  next: () => void; // tiến 1 nước
  prev: () => void; // lùi 1 nước
  toStart: () => void;
  toEnd: () => void;
  playMove: (i: number) => void; // về trước nước i rồi xoay đúng nước đó
};

export type TwistyCubeProps = {
  setup: string; // trạng thái (xem anchor)
  alg: string;
  anchor?: "start" | "end"; // setup là trạng thái TRƯỚC hay SAU công thức (mặc định SAU)
  mask?: string;
  still?: "start" | "end";
  tempo?: number; // 1 = ~1 giây/nước
  loop?: boolean;
  autoPlay?: boolean;
  onState?: (s: CubeState) => void;
  apiRef?: { current: CubeApi | null };
  label?: string;
};

const LOOP_PAUSE_MS = 1400;
const FWD = 1 as never;
const BACK = -1 as never;
const MOVE = "move" as never;

export default function TwistyCubeInner({
  setup,
  alg,
  anchor = "end",
  mask,
  still,
  tempo = 0.6,
  loop = false,
  autoPlay = false,
  onState,
  apiRef,
  label,
}: TwistyCubeProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<TwistyPlayer | null>(null);
  const cb = useRef({ onState });
  useEffect(() => {
    cb.current = { onState };
  }, [onState]);
  const loopRef = useRef(loop);
  // "Đang phát cả bài" (để biết có tự lặp không) — bấm từng nước thì tắt.
  const playingAll = useRef(false);

  useEffect(() => {
    loopRef.current = loop;
  }, [loop]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const player = new TwistyPlayer({
      puzzle: "3x3x3",
      experimentalSetupAlg: setup,
      experimentalSetupAnchor: anchor,
      alg: still && anchor === "end" && still === "end" ? "" : alg,
      background: "none",
      controlPanel: "none",
      hintFacelets: "none",
      viewerLink: "none",
      tempoScale: tempo,
      ...(mask ? { experimentalStickeringMaskOrbits: mask } : {}),
    });
    if (still === "start") player.timestamp = "start";
    if (still === "end" && anchor === "start") player.timestamp = "end";
    player.style.width = "100%";
    player.style.height = "100%";
    host.appendChild(player);
    playerRef.current = player;

    let disposed = false;
    let loopTimer: ReturnType<typeof setTimeout> | undefined;
    const model = player.experimentalModel;
    let idx = -1;
    let tl = { playing: false, atStart: true, atEnd: false };
    const emit = () => cb.current.onState?.({ index: idx, ...tl });

    if (!still) {
      model.currentMoveInfo.addFreshListener((info) => {
        if (disposed) return;
        // Đang xoay hoặc vừa xoay xong → nước patternIndex; đứng ở mốc đầu nước kế
        // (chưa xoay) → nước trước đó (-1 = chưa nước nào).
        const busy = info.currentMoves.length > 0 || info.movesFinishing.length > 0;
        idx = busy ? info.patternIndex : info.patternIndex - 1;
        emit();
      });
      model.coarseTimelineInfo.addFreshListener((t) => {
        if (disposed) return;
        tl = { playing: t.playing, atStart: t.atStart, atEnd: t.atEnd };
        if (t.atStart && !t.playing) idx = -1;
        emit();
        if (t.atEnd && !t.playing && playingAll.current) {
          if (loopRef.current) {
            clearTimeout(loopTimer);
            loopTimer = setTimeout(() => {
              if (disposed || !playingAll.current) return;
              player.jumpToStart({ flash: false });
              player.play();
            }, LOOP_PAUSE_MS);
          } else {
            playingAll.current = false;
          }
        }
      });
      if (autoPlay) {
        playingAll.current = true;
        // Chờ một nhịp để bé nhìn trạng thái đầu rồi mới chạy.
        loopTimer = setTimeout(() => !disposed && playingAll.current && player.play(), 700);
      }
    }

    const ctl = player.controller.animationController;
    const stopAll = () => {
      playingAll.current = false;
      clearTimeout(loopTimer);
    };
    const stepDir = (dir: never) =>
      void ctl.play({ direction: dir, untilBoundary: MOVE, autoSkipToOtherEndIfStartingAtBoundary: false });

    if (apiRef && !still) {
      apiRef.current = {
        play: () => {
          stopAll();
          playingAll.current = true;
          if (tl.atEnd) player.jumpToStart({ flash: false });
          player.play();
        },
        pause: () => {
          stopAll();
          player.pause();
        },
        next: () => {
          stopAll();
          if (tl.playing) player.pause();
          if (!tl.atEnd) stepDir(FWD);
        },
        prev: () => {
          stopAll();
          if (tl.playing) player.pause();
          if (!tl.atStart) stepDir(BACK);
        },
        toStart: () => {
          stopAll();
          player.pause();
          // Đợi khung hình đang chạy dừng hẳn rồi mới về đầu, kẻo khối kẹt giữa nước.
          setTimeout(() => {
            player.pause();
            player.jumpToStart({ flash: false });
          }, 60);
        },
        toEnd: () => {
          stopAll();
          player.pause();
          setTimeout(() => {
            player.pause();
            player.jumpToEnd({ flash: false });
          }, 60);
        },
        playMove: (i) => {
          stopAll();
          player.pause();
          void (async () => {
            const indexer = await model.indexer.get();
            if (disposed) return;
            player.timestamp = indexer.indexToMoveStartTimestamp(i);
            setTimeout(() => !disposed && stepDir(FWD), 60);
          })();
        },
      };
    }

    return () => {
      disposed = true;
      clearTimeout(loopTimer);
      if (apiRef) apiRef.current = null;
      player.remove();
      playerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [setup, alg, anchor, mask, still]);

  // Đổi tốc độ không cần dựng lại.
  useEffect(() => {
    if (playerRef.current) playerRef.current.tempoScale = tempo;
  }, [tempo]);

  return <div ref={hostRef} className="rk-cube-host" role="img" aria-label={label ?? "Khối Rubik"} />;
}
