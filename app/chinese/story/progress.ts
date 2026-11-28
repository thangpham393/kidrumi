"use client";

// Tiến độ "Truyện tiếng Trung cho con": tập truyện bé đã đọc/nghe xong.
// Tủ truyện KHÔNG khoá — bé chọn truyện nào cũng được; tiến độ chỉ để hiện dấu ✓,
// đếm "đã đọc x/y" và cộng sao lần đầu xong mỗi truyện.
//  - Đã đăng nhập: đọc thêm từ `activity_log` (kind="zh_story") để đồng bộ nhiều máy.
//  - Luôn lưu localStorage để cập nhật ngay (lạc quan) và cho khách.

import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { ZH_STORIES } from "./data";

const KIND = "zh_story";

const keyOf = (childId: string | null | undefined) =>
  `kidrumi_zh_story_done_${childId || "local"}`;

export function getReadStories(childId: string | null | undefined): string[] {
  if (typeof localStorage === "undefined") return [];
  try {
    const arr = JSON.parse(localStorage.getItem(keyOf(childId)) || "[]");
    return Array.isArray(arr) ? arr.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}

/** Đánh dấu đã đọc. Trả về true nếu đây là LẦN ĐẦU (để cộng sao). */
export function markStoryRead(
  childId: string | null | undefined,
  storyId: string,
): boolean {
  const cur = getReadStories(childId);
  if (cur.includes(storyId)) return false;
  cur.push(storyId);
  try {
    localStorage.setItem(keyOf(childId), JSON.stringify(cur));
  } catch {}
  return true;
}

async function fetchReadStories(childId: string): Promise<string[]> {
  const { data } = await createClient()
    .from("activity_log")
    .select("unit")
    .eq("child_id", childId)
    .eq("kind", KIND);
  const valid = new Set(ZH_STORIES.map((s) => s.id));
  return [...new Set((data ?? []).map((r) => r.unit as string))].filter((u) =>
    valid.has(u),
  );
}

// read = null ở render đầu (khớp SSR, tránh lệch hydration) rồi nạp thật.
export function useReadStories(
  childId: string | null,
  canSync: boolean,
): string[] | null {
  const [read, setRead] = useState<string[] | null>(null);

  const reload = useCallback(() => {
    const local = getReadStories(childId);
    if (!canSync || !childId) {
      setRead(local);
      return;
    }
    fetchReadStories(childId)
      .then((remote) => setRead([...new Set([...local, ...remote])]))
      .catch(() => setRead(local));
  }, [childId, canSync]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    reload();
  }, [reload]);

  return read;
}
