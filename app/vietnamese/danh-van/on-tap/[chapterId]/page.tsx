"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { findChapter } from "../../data";
import ChapterQuiz from "@/components/spell/ChapterQuiz";

export default function ChapterQuizPage() {
  const params = useParams<{ chapterId: string }>();
  const chapter = findChapter(params.chapterId);

  if (!chapter) {
    return (
      <main className="wrap lt-wrap">
        <p className="page-sub">Không tìm thấy chương này.</p>
        <p style={{ textAlign: "center" }}>
          <Link href="/vietnamese/danh-van" className="btn btn-ghost">
            ← Về bản đồ đánh vần
          </Link>
        </p>
      </main>
    );
  }

  return (
    <main className="wrap lt-wrap dv-lesson">
      <header className="lt-top">
        <Link href="/vietnamese/danh-van" className="pill" aria-label="Quay lại">
          ← Bản đồ
        </Link>
        <h1 className="lt-title">Luyện tập 🎯</h1>
        <span aria-hidden />
      </header>

      <ChapterQuiz key={chapter.id} chapter={chapter} />
    </main>
  );
}
