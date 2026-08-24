"use client";

// Tiến độ "Tập đánh vần". Mỗi bài giữ danh sách bước đã xong, vd { "c2-b": ["lam-quen","bang"] }.
//
// - Đã đăng nhập (hồ sơ bé thật): lưu Supabase bảng `spell_progress` (một dòng mỗi bé,
//   cột `steps` là JSON map bài → mảng bước) → đồng bộ mọi thiết bị. Vẫn ghi kèm
//   localStorage làm cache để tải tức thì / chạy offline.
// - Chưa đăng nhập, hoặc bảng chưa được tạo: dùng localStorage như bình thường.
// Cách làm giống hệt `components/hanzi/progress.ts` để hai mục hành xử như nhau.

import { useCallback, useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "@/components/AuthContext";
import { LESSON_ORDER, STEPS, type SpellStep } from "./data";

type Store = Record<string, SpellStep[]>;

const LKEY = (childId: string | null) => `kidrumi_spell_progress_${childId ?? "guest"}`;

function readLocal(childId: string | null): Store {
  try {
    const raw = localStorage.getItem(LKEY(childId));
    return raw ? (JSON.parse(raw) as Store) : {};
  } catch {
    return {};
  }
}

function writeLocal(childId: string | null, store: Store) {
  try {
    localStorage.setItem(LKEY(childId), JSON.stringify(store));
  } catch {}
}

// Hợp nhất 2 map, giữ đúng thứ tự 4 bước.
function merge(a: Store, b: Store): Store {
  const out: Store = {};
  for (const id of new Set([...Object.keys(a), ...Object.keys(b)])) {
    const set = new Set<SpellStep>([...(a[id] ?? []), ...(b[id] ?? [])]);
    out[id] = STEPS.filter((s) => set.has(s));
  }
  return out;
}

function hasExtra(local: Store, cloud: Store): boolean {
  return Object.entries(local).some(([id, steps]) =>
    steps.some((s) => !(cloud[id] ?? []).includes(s)),
  );
}

export function useSpellProgress(childId: string | null) {
  const { user } = useAuth();
  const supabase = useMemo(() => createClient(), []);
  const cloud = !!user && !!childId && childId !== "local";

  const [store, setStore] = useState<Store>({});
  const [ready, setReady] = useState(false);

  const push = useCallback(
    (next: Store) => {
      if (!cloud) return;
      supabase
        .from("spell_progress")
        .upsert(
          {
            child_id: childId,
            user_id: user!.id,
            steps: next,
            updated_at: new Date().toISOString(),
          },
          { onConflict: "child_id" },
        )
        .then(({ error }) => {
          if (error) console.error("Lưu tiến độ đánh vần thất bại:", error.message);
        });
    },
    [cloud, childId, user, supabase],
  );

  const reload = useCallback(() => {
    const local = readLocal(childId);
    if (!cloud) {
      setStore(local);
      setReady(true);
      return;
    }
    setReady(false);
    (async () => {
      const { data, error } = await supabase
        .from("spell_progress")
        .select("steps")
        .eq("child_id", childId)
        .maybeSingle();

      if (error) {
        // Bảng chưa tạo / lỗi mạng → dùng localStorage, không chặn bé chơi.
        setStore(local);
        setReady(true);
        return;
      }

      const cloudStore = (data?.steps as Store) ?? {};
      const merged = merge(cloudStore, local);
      setStore(merged);
      writeLocal(childId, merged);
      setReady(true);
      if (hasExtra(local, cloudStore)) push(merged);
    })();
  }, [cloud, childId, supabase, push]);

  useEffect(() => {
    // Nạp sau khi mount → tránh lệch hydration.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    reload();
    const onFocus = () => reload();
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [reload]);

  const stepsDone = useCallback(
    (lessonId: string): SpellStep[] => store[lessonId] ?? [],
    [store],
  );

  const isStepDone = useCallback(
    (lessonId: string, step: SpellStep) => (store[lessonId] ?? []).includes(step),
    [store],
  );

  const lessonDone = useCallback(
    (lessonId: string) => STEPS.every((s) => (store[lessonId] ?? []).includes(s)),
    [store],
  );

  const starsOf = useCallback(
    (lessonId: string) => (store[lessonId] ?? []).length,
    [store],
  );

  /** Đánh dấu 1 bước xong. Trả về true nếu đây là lần ĐẦU (để cộng sao + khen). */
  const markStep = useCallback(
    (lessonId: string, step: SpellStep): boolean => {
      let fresh = false;
      setStore((prev) => {
        const cur = prev[lessonId] ?? [];
        if (cur.includes(step)) return prev;
        fresh = true;
        const next = {
          ...prev,
          [lessonId]: STEPS.filter((s) => s === step || cur.includes(s)),
        };
        writeLocal(childId, next);
        push(next);
        return next;
      });
      return fresh;
    },
    [childId, push],
  );

  /** Bài đầu tiên chưa xong đủ 4 bước — chính là "bài tiếp theo" trên bản đồ. */
  const nextIndex = useCallback(() => {
    const i = LESSON_ORDER.findIndex(
      (id) => !STEPS.every((s) => (store[id] ?? []).includes(s)),
    );
    return i === -1 ? LESSON_ORDER.length : i;
  }, [store]);

  /** Bài đã mở khoá khi nó đã xong HOẶC là bài kế tiếp cần học. */
  const isUnlocked = useCallback(
    (lessonId: string) => {
      const idx = LESSON_ORDER.indexOf(lessonId);
      return idx >= 0 && idx <= nextIndex();
    },
    [nextIndex],
  );

  return {
    ready,
    stepsDone,
    isStepDone,
    lessonDone,
    starsOf,
    markStep,
    nextIndex,
    isUnlocked,
  };
}

// --- Luyện tập tổng hợp cuối chương (chỉ localStorage, giống hanzi) ----------

export type QuizRec = { best: number; total: number; awarded: boolean };
type QuizStore = Record<string, QuizRec>;

const QKEY = (childId: string | null) => `kidrumi_spell_quiz_${childId ?? "guest"}`;

export function useSpellQuiz(childId: string | null) {
  const [store, setStore] = useState<QuizStore>({});
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let next: QuizStore = {};
    try {
      const raw = localStorage.getItem(QKEY(childId));
      next = raw ? (JSON.parse(raw) as QuizStore) : {};
    } catch {}
    // Nạp sau khi mount → tránh lệch hydration.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setStore(next);
    setReady(true);
  }, [childId]);

  const recOf = useCallback(
    (chapterId: string): QuizRec | undefined => store[chapterId],
    [store],
  );

  /** Ghi kết quả 1 lượt. Trả true nếu là lần ĐẦU hoàn thành (để cộng sao thưởng). */
  const save = useCallback(
    (chapterId: string, score: number, total: number): boolean => {
      const cur = store[chapterId];
      const firstTime = !cur?.awarded;
      const next: QuizStore = {
        ...store,
        [chapterId]: { best: Math.max(cur?.best ?? 0, score), total, awarded: true },
      };
      setStore(next);
      try {
        localStorage.setItem(QKEY(childId), JSON.stringify(next));
      } catch {}
      return firstTime;
    },
    [store, childId],
  );

  return { ready, recOf, save };
}
