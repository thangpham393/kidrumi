"use client";

// Vỏ nạp khối 3D chỉ ở trình duyệt: cubing.js cần window nên tắt SSR. Trong lúc
// chờ tải hiện một khối "đất nặn" tĩnh bằng CSS để không giật layout.
//
// Trang học dài có hàng chục khối 3D, mà trình duyệt chỉ cho chạy ~16 khung WebGL
// cùng lúc → chỉ dựng khối khi nó ở gần màn hình, cuộn xa thì gỡ đi (lazy).

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import type { TwistyCubeProps } from "./TwistyCubeInner";

const Placeholder = () => (
  <div className="rk-cube-loading" aria-hidden>
    <span>🧊</span>
  </div>
);

const Inner = dynamic(() => import("./TwistyCubeInner"), { ssr: false, loading: Placeholder });

export type { CubeApi, CubeState } from "./TwistyCubeInner";

export default function TwistyCube({ lazy = true, ...props }: TwistyCubeProps & { lazy?: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(!lazy);

  useEffect(() => {
    if (!lazy) return;
    const el = box.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setNear(true);
      return;
    }
    const io = new IntersectionObserver(([e]) => setNear(e.isIntersecting), { rootMargin: "300px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, [lazy]);

  return (
    <div ref={box} className="rk-cube-lazy">
      {near ? <Inner {...props} /> : <Placeholder />}
    </div>
  );
}
