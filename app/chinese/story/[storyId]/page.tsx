"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useParams } from "next/navigation";
import { useChild } from "@/components/ChildContext";
import { useToast } from "@/components/useToast";
import { confettiBurst, playPageFlip, playSuccess } from "@/components/celebrate";
import { useRecordActivity } from "@/lib/missions";
import {
  fmtDur,
  hasBook,
  nextStory,
  zhStoryById,
  type PageVariant,
  type ZhStory,
} from "../data";
import { markStoryRead } from "../progress";

// Màn ĐỌC một truyện tranh tiếng Trung. Gói trọn 1 màn hình:
//  - Thanh đầu: về tủ truyện · tên truyện · nút bật/tắt pinyin (khi có cả 2 bản).
//  - Giữa: trang sách (vuốt / bấm mũi tên / phím ← →) — hoặc video với truyện dạng video.
//  - Đáy: trình nghe kể chuyện (cả truyện một bài) + số trang.
// Xong truyện (lật hết trang, nghe hết bài hoặc xem hết video) → lần đầu được 1 ⭐.
//
// Lật trang như sách thật: trang cũ cong lên quanh gáy trái (3D rotateY) kèm tiếng giấy.
// "Tự lật": khi đang nghe kể, sách tự sang trang đúng lúc giọng đọc chuyển trang — mốc
// lấy từ stories.cues.json (OCR chữ trên trang + Whisper). Bé lật tay thì bài kể cũng
// nhảy tới đầu trang đó để luôn khớp nhau.

type Page = { src: string; w: number; h: number };
type Flip = { key: number; kind: "out" | "in"; top: Page; under?: Page };

const PY_PREF = "kidrumi_zh_story_pinyin";
const AUTO_PREF = "kidrumi_zh_story_auto";
const FLIP_MS = 720;
const SPEEDS = [1, 0.85, 0.7];
const SWIPE_PX = 48;

export default function ZhStoryReaderPage() {
  const { storyId } = useParams<{ storyId: string }>();
  const story = zhStoryById(storyId);
  if (!story) {
    return (
      <main className="wrap zs-read">
        <div className="panel zs-missing">
          <p>Không tìm thấy truyện này rồi 😅</p>
          <Link href="/chinese/story" className="btn">
            Về tủ truyện
          </Link>
        </div>
      </main>
    );
  }
  return <Reader key={story.id} story={story} />;
}

function Reader({ story }: { story: ZhStory }) {
  const { child, addStars } = useChild();
  const record = useRecordActivity();
  const { showToast, toastEl } = useToast();

  // ---- Âm thanh kể chuyện ----
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [speedI, setSpeedI] = useState(0);
  const dur = story.audio?.dur ?? 0;

  const book = hasBook(story);
  const [mode, setMode] = useState<"book" | "video">(book ? "book" : "video");
  const both = !!(story.pages.plain && story.pages.py);
  // Mặc định bản có pinyin (nếu có) — bé tập đọc dễ hơn; nhớ lựa chọn của ba mẹ.
  const [variant, setVariant] = useState<PageVariant>(story.pages.py ? "py" : "plain");
  const [idx, setIdx] = useState(0);
  const [flip, setFlip] = useState<Flip | null>(null);
  const [auto, setAuto] = useState(true);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    try {
      const v = localStorage.getItem(PY_PREF);
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (both && (v === "plain" || v === "py")) setVariant(v);
      if (localStorage.getItem(AUTO_PREF) === "off") setAuto(false);
    } catch {}
  }, [both]);

  const pages = useMemo(
    () => story.pages[variant] ?? story.pages.plain ?? story.pages.py ?? [],
    [story.pages, variant],
  );
  const total = pages.length;
  const page = pages[Math.min(idx, total - 1)];
  const isLast = idx >= total - 1;

  // Mốc bắt đầu từng trang theo giọng kể. Thiếu mốc (hoặc lệch số trang) → chia đều.
  const cues = useMemo(() => {
    const c = story.cues[variant];
    if (c && c.length === total) return c;
    return Array.from({ length: total }, (_, i) => (dur * i) / Math.max(1, total));
  }, [story.cues, variant, total, dur]);

  const idxRef = useRef(idx);
  useEffect(() => {
    idxRef.current = idx;
  }, [idx]);

  // Đổi bản (thường ↔ pinyin) có thể lệch số trang 1–2 trang → kẹp chỉ số.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (total && idx > total - 1) setIdx(total - 1);
  }, [total, idx]);

  // Tải trước trang kế để lật không bị chờ.
  const nextSrc = pages[idx + 1]?.src;
  useEffect(() => {
    if (nextSrc) new window.Image().src = nextSrc;
  }, [nextSrc]);

  const finish = useCallback(
    (withModal: boolean) => {
      const first = markStoryRead(child?.id, story.id);
      record("zh_story", story.id);
      if (first) {
        addStars(1);
        playSuccess();
        confettiBurst();
        showToast("Giỏi quá! Bé đọc xong truyện rồi ⭐");
      } else if (!withModal) {
        showToast("Hay quá! Bé nghe hết truyện rồi 🎉");
      }
      if (withModal) setFinished(true);
    },
    [child?.id, story.id, record, addStars, showToast],
  );

  // Lật tới trang n kèm hiệu ứng + tiếng giấy. `fromAudio` = do bài kể tự lật.
  const turnTo = useCallback(
    (n: number, fromAudio = false) => {
      const cur = idxRef.current;
      if (n === cur || n < 0 || n >= total) return;
      const reduce =
        typeof window !== "undefined" &&
        window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
      if (!reduce) {
        setFlip(
          n > cur
            ? { key: Date.now(), kind: "out", top: pages[cur] }
            : { key: Date.now(), kind: "in", top: pages[n], under: pages[cur] },
        );
      }
      playPageFlip();
      idxRef.current = n;
      setIdx(n);
      // Lật tay khi bật "Tự lật" → đưa bài kể về đầu trang mới cho khớp.
      const a = audioRef.current;
      if (!fromAudio && auto && a && story.audio) {
        a.currentTime = cues[n] + 0.05;
        setTime(a.currentTime);
      }
    },
    [total, pages, auto, cues, story.audio],
  );

  const go = useCallback(
    (d: 1 | -1) => {
      if (d === 1 && isLast) {
        audioRef.current?.pause();
        finish(true);
        return;
      }
      turnTo(idxRef.current + d);
    },
    [isLast, finish, turnTo],
  );

  // Đang nghe + "Tự lật" → theo dõi thời gian bài kể để sang đúng trang.
  const onAudioTime = (t: number) => {
    setTime(t);
    if (!auto || !total) return;
    let p = 0;
    while (p + 1 < total && cues[p + 1] <= t) p++;
    if (p !== idxRef.current) turnTo(p, true);
  };

  const toggleAuto = () => {
    const v = !auto;
    setAuto(v);
    try {
      localStorage.setItem(AUTO_PREF, v ? "on" : "off");
    } catch {}
    const a = audioRef.current;
    // Bật lại khi đang nghe → nhảy bài kể về đầu trang đang xem.
    if (v && a && !a.paused) a.currentTime = cues[idxRef.current] + 0.05;
  };

  const restart = () => {
    setFinished(false);
    setFlip(null);
    idxRef.current = 0;
    setIdx(0);
    const a = audioRef.current;
    if (a) {
      a.currentTime = 0;
      setTime(0);
    }
  };

  const toggleAudio = useCallback(() => {
    const a = audioRef.current;
    if (!a) return;
    if (a.paused) void a.play().catch(() => {});
    else a.pause();
  }, []);

  const cycleSpeed = () => {
    const n = (speedI + 1) % SPEEDS.length;
    setSpeedI(n);
    if (audioRef.current) audioRef.current.playbackRate = SPEEDS[n];
  };

  // Phím tắt: ← → lật trang, Space phát/dừng.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "VIDEO")) return;
      if (finished) return;
      if (mode === "book" && e.key === "ArrowRight") go(1);
      else if (mode === "book" && e.key === "ArrowLeft") go(-1);
      else if (e.key === " " && story.audio && mode === "book") {
        e.preventDefault();
        toggleAudio();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, toggleAudio, finished, mode, story.audio]);

  // Vuốt trái/phải để lật (để nguyên chụm 2 ngón phóng to của trình duyệt).
  const swipe = useRef<{ x: number; y: number; id: number } | null>(null);
  const onPointerDown = (e: React.PointerEvent) => {
    if (e.pointerType === "mouse") return;
    swipe.current = { x: e.clientX, y: e.clientY, id: e.pointerId };
  };
  const onPointerUp = (e: React.PointerEvent) => {
    const s = swipe.current;
    swipe.current = null;
    if (!s || s.id !== e.pointerId) return;
    const dx = e.clientX - s.x;
    const dy = e.clientY - s.y;
    if (Math.abs(dx) > SWIPE_PX && Math.abs(dx) > Math.abs(dy) * 1.4) go(dx < 0 ? 1 : -1);
  };

  const setPinyin = (v: PageVariant) => {
    setVariant(v);
    try {
      localStorage.setItem(PY_PREF, v);
    } catch {}
  };

  const nx = nextStory(story.id);

  return (
    <main className="wrap zs-read">
      <div className="zs-read-top">
        <Link href="/chinese/story" className="pill" aria-label="Về tủ truyện">
          ← <span className="zs-hide-s">Tủ truyện</span>
        </Link>
        <h1 className="zs-read-title">
          <span className="zs-zh" lang="zh-CN">
            {story.zh}
          </span>
          <span className="zs-read-vi">{story.vi}</span>
        </h1>
        {mode === "book" && both ? (
          <button
            type="button"
            className={`pill zs-py-toggle ${variant === "py" ? "on" : ""}`}
            aria-pressed={variant === "py"}
            onClick={() => setPinyin(variant === "py" ? "plain" : "py")}
          >
            <span className="zs-py-ab" aria-hidden>
              pīn
            </span>
            <span className="zs-hide-s">Pinyin</span> {variant === "py" ? "bật" : "tắt"}
          </button>
        ) : (
          <span />
        )}
      </div>

      {book && story.video && (
        <div className="zs-modes" role="tablist" aria-label="Chọn cách xem">
          <button
            type="button"
            role="tab"
            aria-selected={mode === "book"}
            className={`pill sm ${mode === "book" ? "on" : ""}`}
            onClick={() => setMode("book")}
          >
            📖 Đọc sách
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "video"}
            className={`pill sm ${mode === "video" ? "on" : ""}`}
            onClick={() => setMode("video")}
          >
            🎬 Xem video
          </button>
        </div>
      )}

      {mode === "video" && story.video ? (
        <div className="zs-stage video">
          <video
            className="zs-video"
            src={story.video.src}
            poster={story.video.poster}
            controls
            playsInline
            preload="metadata"
            onEnded={() => finish(true)}
          />
        </div>
      ) : (
        page && (
          <div
            className="zs-stage"
            onPointerDown={onPointerDown}
            onPointerUp={onPointerUp}
            onPointerCancel={() => (swipe.current = null)}
          >
            <button
              type="button"
              className="zs-arrow prev"
              onClick={() => go(-1)}
              disabled={idx === 0}
              aria-label="Trang trước"
            >
              ‹
            </button>
            <div className="zs-page-box">
              <Sheet
                page={flip?.kind === "in" && flip.under ? flip.under : page}
                alt={`${story.zh} — trang ${idx + 1}`}
                className={flip ? `shade-${flip.kind}` : ""}
                key={flip ? `under-${flip.key}` : "base"}
              />
              {flip && (
                <Sheet
                  key={flip.key}
                  page={flip.top}
                  alt=""
                  className={`flip ${flip.kind}`}
                  onDone={() => setFlip((f) => (f?.key === flip.key ? null : f))}
                />
              )}
            </div>
            <button
              type="button"
              className={`zs-arrow next ${isLast ? "end" : ""}`}
              onClick={() => go(1)}
              aria-label={isLast ? "Xong truyện" : "Trang sau"}
            >
              {isLast ? "⭐" : "›"}
            </button>
          </div>
        )
      )}

      {mode === "book" && (
        <div className="zs-bar">
          {story.audio && (
            <div className="zs-audio">
              <audio
                ref={audioRef}
                src={story.audio.src}
                preload="none"
                onPlay={() => setPlaying(true)}
                onPause={() => setPlaying(false)}
                onTimeUpdate={(e) => onAudioTime(e.currentTarget.currentTime)}
                onEnded={() => {
                  setPlaying(false);
                  finish(auto);
                }}
              />
              <button
                type="button"
                className={`zs-play-btn ${playing ? "on" : ""}`}
                onClick={toggleAudio}
                aria-label={playing ? "Tạm dừng" : "Nghe kể chuyện"}
              >
                {playing ? "❚❚" : "▶"}
              </button>
              <div className="zs-audio-mid">
                <span className="zs-audio-lbl">
                  🎧{" "}
                  {playing
                    ? "Đang kể chuyện…"
                    : auto
                      ? "Bấm nghe — sách sẽ tự lật trang"
                      : "Nghe kể chuyện"}
                </span>
                <input
                  type="range"
                  className="zs-seek"
                  min={0}
                  max={dur}
                  step={0.5}
                  value={Math.min(time, dur)}
                  aria-label="Tua bài kể chuyện"
                  onChange={(e) => {
                    const a = audioRef.current;
                    const v = Number(e.target.value);
                    setTime(v);
                    if (a) a.currentTime = v;
                  }}
                  style={{ ["--p" as string]: `${dur ? (Math.min(time, dur) / dur) * 100 : 0}%` }}
                />
              </div>
              <span className="zs-time">
                {fmtDur(time)} / {fmtDur(dur)}
              </span>
              <button
                type="button"
                className={`pill sm zs-auto ${auto ? "on" : ""}`}
                onClick={toggleAuto}
                aria-pressed={auto}
                aria-label={`Tự lật trang theo giọng kể: ${auto ? "bật" : "tắt"}`}
              >
                <span aria-hidden>📖</span>
                <span className="zs-hide-s">Tự lật</span>
              </button>
              <button
                type="button"
                className="pill sm zs-speed"
                onClick={cycleSpeed}
                aria-label={`Tốc độ đọc ${SPEEDS[speedI]}×`}
              >
                {SPEEDS[speedI] === 1 ? "🐇 1×" : `🐢 ${SPEEDS[speedI]}×`}
              </button>
            </div>
          )}
          <div className="zs-pager" aria-live="polite">
            <span className="zs-pnum">
              Trang <b>{idx + 1}</b>/{total}
            </span>
            <span className="zs-ptrack" aria-hidden>
              <span
                className="zs-pfill"
                style={{ width: `${((idx + 1) / Math.max(1, total)) * 100}%` }}
              />
            </span>
          </div>
        </div>
      )}

      {finished && (
        <div className="modal-back" role="dialog" aria-modal="true" aria-label="Xong truyện">
          <div className="modal result-modal lt-result zs-result">
            <div className="lt-result-emoji" aria-hidden>
              🎉
            </div>
            <h2>Bé đọc xong truyện rồi!</h2>
            <p className="zs-result-zh zs-zh" lang="zh-CN">
              {story.zh}
            </p>
            <p>Giỏi quá! Mình đọc thêm một truyện nữa nhé?</p>
            <div className="lt-result-actions">
              <Link href={`/chinese/story/${nx.id}`} className="btn btn-block zs-next-btn">
                Truyện tiếp theo →
                <small lang="zh-CN">{nx.zh}</small>
              </Link>
              <button type="button" className="btn-ghost" onClick={restart}>
                ↺ Đọc lại từ đầu
              </button>
              <Link href="/chinese/story" className="btn-ghost">
                📚 Về tủ truyện
              </Link>
            </div>
          </div>
        </div>
      )}
      {toastEl}
    </main>
  );
}

// Một tờ sách: khung trắng bo góc theo tỉ lệ trang. `flip out` = tờ cũ cong lên lật đi,
// `flip in` = tờ trước lật ngược về; `onDone` khi hiệu ứng xong.
function Sheet({
  page,
  alt,
  className = "",
  onDone,
}: {
  page: Page;
  alt: string;
  className?: string;
  onDone?: () => void;
}) {
  const doneRef = useRef(onDone);
  useEffect(() => {
    doneRef.current = onDone;
  });
  const hasDone = !!onDone;
  useEffect(() => {
    if (!hasDone) return;
    // Phòng khi animationend không bắn (tab ẩn, giảm chuyển động…).
    const t = setTimeout(() => doneRef.current?.(), FLIP_MS + 80);
    return () => clearTimeout(t);
  }, [hasDone]);
  return (
    <span
      className={`zs-sheet ${className}`}
      style={{ ["--ar" as string]: page.w / page.h }}
      onAnimationEnd={(e) => {
        if (e.target === e.currentTarget) doneRef.current?.();
      }}
      aria-hidden={alt ? undefined : true}
    >
      <Image
        src={page.src}
        alt={alt}
        width={page.w}
        height={page.h}
        sizes="(max-width: 720px) 96vw, 620px"
        className="zs-page"
        unoptimized // ảnh đã nén sẵn, phục vụ thẳng từ Supabase Storage
        loading="eager"
        draggable={false}
      />
    </span>
  );
}
