"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useState } from "react";
import { useChild } from "@/components/ChildContext";
import { useToast } from "@/components/useToast";
import { confettiBurst, playSuccess } from "@/components/celebrate";
import { useRecordActivity } from "@/lib/missions";
import StepIntro from "@/components/spell/StepIntro";
import StepTable from "@/components/spell/StepTable";
import StepBuild from "@/components/spell/StepBuild";
import StepPick from "@/components/spell/StepPick";
import { useSpellProgress } from "../progress";
import {
  LESSON_ORDER,
  STEPS,
  STEP_ICON,
  STEP_LABEL,
  findLesson,
  type Lesson,
  type SpellStep,
} from "../data";

// Một bài đánh vần = 4 bước (làm quen · bảng đánh vần · ghép tiếng · nghe & chọn),
// mỗi bước 1 ⭐. Cách tổ chức giống màn học chữ Hán để bé quen tay.

export default function SpellLessonPage() {
  const params = useParams<{ lessonId: string }>();
  const lesson = findLesson(params.lessonId);

  if (!lesson) {
    return (
      <main className="wrap lt-wrap">
        <p className="page-sub">Không tìm thấy bài này.</p>
        <p style={{ textAlign: "center" }}>
          <Link href="/vietnamese/danh-van" className="btn btn-ghost">
            ← Về bản đồ đánh vần
          </Link>
        </p>
      </main>
    );
  }

  // key theo bài → đổi bài là làm mới toàn bộ các bước.
  return <LessonStage key={lesson.id} lesson={lesson} />;
}

function LessonStage({ lesson }: { lesson: Lesson }) {
  const router = useRouter();
  const { child, addStars } = useChild();
  const { showToast, toastEl } = useToast();
  const { ready, isStepDone, stepsDone, markStep } = useSpellProgress(child?.id ?? null);
  const record = useRecordActivity();
  const [tab, setTab] = useState<SpellStep>("lam-quen");

  const idx = LESSON_ORDER.indexOf(lesson.id);
  const prevId = idx > 0 ? LESSON_ORDER[idx - 1] : null;
  const nextId = idx < LESSON_ORDER.length - 1 ? LESSON_ORDER[idx + 1] : null;

  const advance = useCallback((step: SpellStep) => {
    const next = STEPS[STEPS.indexOf(step) + 1];
    if (next) setTimeout(() => setTab(next), 650);
  }, []);

  const handleStepDone = useCallback(
    (step: SpellStep) => {
      const completesLesson = STEPS.every(
        (s) => s === step || stepsDone(lesson.id).includes(s),
      );
      const fresh = markStep(lesson.id, step);

      if (!fresh) {
        advance(step);
        return;
      }
      addStars(1);
      playSuccess();
      confettiBurst();
      if (completesLesson) {
        record("vi_spell", lesson.id); // xong đủ 4 bước → ghi nhận nhiệm vụ
        showToast("Bé đánh vần giỏi quá! 🎉");
        setTimeout(() => confettiBurst(), 220);
      } else {
        showToast("Tuyệt vời! ⭐");
        advance(step);
      }
    },
    [advance, addStars, lesson.id, markStep, showToast, stepsDone, record],
  );

  const stars = ready ? stepsDone(lesson.id).length : 0;

  return (
    <main className="wrap lt-wrap dv-lesson">
      <header className="lt-top">
        <Link href="/vietnamese/danh-van" className="pill" aria-label="Quay lại bản đồ">
          ← Bản đồ
        </Link>
        <h1 className="lt-title">{lesson.title}</h1>
        <span aria-hidden />
      </header>

      <div className="lt-stars" aria-label={`Đã xong ${stars} trên 4 bước`}>
        {STEPS.map((s) => (
          <span key={s} className={`lt-star ${ready && isStepDone(lesson.id, s) ? "on" : ""}`}>
            {ready && isStepDone(lesson.id, s) ? "⭐" : "☆"}
          </span>
        ))}
      </div>

      <div className="dv-tabs" role="tablist">
        {STEPS.map((s) => (
          <button
            key={s}
            role="tab"
            aria-selected={s === tab}
            className={`dv-tab ${s === tab ? "on" : ""} ${ready && isStepDone(lesson.id, s) ? "done" : ""}`}
            onClick={() => setTab(s)}
          >
            <span className="dv-tab-ic" aria-hidden>
              {STEP_ICON[s]}
            </span>
            <span className="dv-tab-vi">{STEP_LABEL[s]}</span>
          </button>
        ))}
      </div>

      <section className="dv-stage">
        {tab === "lam-quen" && (
          <StepIntro
            lesson={lesson}
            done={ready && isStepDone(lesson.id, "lam-quen")}
            onDone={() => handleStepDone("lam-quen")}
          />
        )}
        {tab === "bang" && (
          <StepTable
            lesson={lesson}
            done={ready && isStepDone(lesson.id, "bang")}
            onDone={() => handleStepDone("bang")}
          />
        )}
        {tab === "ghep" && (
          <StepBuild
            lesson={lesson}
            done={ready && isStepDone(lesson.id, "ghep")}
            onDone={() => handleStepDone("ghep")}
          />
        )}
        {tab === "nghe" && (
          <StepPick
            lesson={lesson}
            done={ready && isStepDone(lesson.id, "nghe")}
            onDone={() => handleStepDone("nghe")}
          />
        )}
      </section>

      <nav className="dv-nav">
        <button
          className="dv-arrow"
          onClick={() => prevId && router.push(`/vietnamese/danh-van/${prevId}`)}
          disabled={!prevId}
          aria-label="Bài trước"
        >
          ‹
        </button>
        <span className="dv-nav-count">
          {idx + 1} / {LESSON_ORDER.length}
        </span>
        <button
          className="dv-arrow"
          onClick={() => nextId && router.push(`/vietnamese/danh-van/${nextId}`)}
          disabled={!nextId}
          aria-label="Bài tiếp theo"
        >
          ›
        </button>
      </nav>

      {toastEl}
    </main>
  );
}
