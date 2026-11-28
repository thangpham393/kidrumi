"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useChild } from "@/components/ChildContext";
import { useAuth } from "@/components/AuthContext";
import { GROUPS, ZH_STORIES, fmtDur, pageCount, type GroupId } from "./data";
import { useReadStories } from "./progress";

// "Truyện tiếng Trung cho con" — TỦ TRUYỆN. Lưới bìa sách tranh, lọc theo chủ đề.
// Không khoá truyện: bé (hoặc ba mẹ) chọn truyện nào cũng được. Truyện đã đọc xong
// có dấu ✓. Bấm bìa → màn đọc /chinese/story/<id>.

type Filter = "all" | GroupId;

export default function ZhStoryLibrary() {
  const { child } = useChild();
  const { user } = useAuth();
  const canSync = !!user && !!child && child.id !== "local";
  const read = useReadStories(child?.id ?? null, canSync);
  const readSet = new Set(read ?? []);
  const [filter, setFilter] = useState<Filter>("all");

  const list =
    filter === "all" ? ZH_STORIES : ZH_STORIES.filter((s) => s.group === filter);
  const readCount = ZH_STORIES.filter((s) => readSet.has(s.id)).length;

  return (
    <main className="wrap zs-lib">
      <div className="zs-lib-top">
        <Link href="/chinese" className="pill">
          ← Góc Tiếng Trung
        </Link>
        <span className="pill stat" aria-label={`Đã đọc ${readCount} trên ${ZH_STORIES.length} truyện`}>
          ⭐ {readCount}/{ZH_STORIES.length} <i>đã đọc</i>
        </span>
      </div>

      <p className="page-eyebrow">TRUYỆN TIẾNG TRUNG CHO CON</p>
      <h1 className="page-title">Tủ truyện tranh của bé 📚</h1>
      <p className="page-sub">
        Chọn một cuốn, lật từng trang và nghe kể chuyện bằng tiếng Trung nhé!
      </p>

      <div className="zs-filters" role="tablist" aria-label="Lọc theo chủ đề">
        <button
          type="button"
          role="tab"
          aria-selected={filter === "all"}
          className={`pill ${filter === "all" ? "on" : ""}`}
          onClick={() => setFilter("all")}
        >
          📚 Tất cả <span className="zs-count">{ZH_STORIES.length}</span>
        </button>
        {GROUPS.map((g) => (
          <button
            key={g.id}
            type="button"
            role="tab"
            aria-selected={filter === g.id}
            className={`pill ${filter === g.id ? "on" : ""}`}
            onClick={() => setFilter(g.id)}
          >
            {g.icon} {g.label}{" "}
            <span className="zs-count">
              {ZH_STORIES.filter((s) => s.group === g.id).length}
            </span>
          </button>
        ))}
      </div>

      <ul className="zs-grid">
        {list.map((s, i) => {
          const done = readSet.has(s.id);
          const n = pageCount(s);
          return (
            <li key={s.id}>
              <Link
                href={`/chinese/story/${s.id}`}
                className={`zs-book g-${s.group}`}
                aria-label={`${s.zh} — ${s.vi}${done ? " (đã đọc)" : ""}`}
              >
                <span className="zs-cover">
                  <Image
                    src={s.cover}
                    alt=""
                    fill
                    sizes="(max-width: 720px) 46vw, (max-width: 1100px) 30vw, 240px"
                    className="zs-cover-img"
                    unoptimized
                    loading={i < 5 ? "eager" : undefined}
                  />
                  {done && (
                    <span className="zs-done" aria-hidden>
                      ✓
                    </span>
                  )}
                  {s.video && !n && (
                    <span className="zs-play" aria-hidden>
                      ▶
                    </span>
                  )}
                </span>
                <span className="zs-meta">
                  <span className="zs-zh" lang="zh-CN">
                    {s.zh}
                  </span>
                  <span className="zs-vi">{s.vi}</span>
                  <span className="zs-badges">
                    {n > 0 && <span>📖 {n} trang</span>}
                    {s.pages.py && <span className="py">Pinyin</span>}
                    {s.audio && <span className="au">🎧 {fmtDur(s.audio.dur)}</span>}
                    {s.video && <span className="vd">🎬 Video</span>}
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </main>
  );
}
