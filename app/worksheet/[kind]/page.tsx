import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Builder from "@/components/worksheet/Builder";
import { kindById, kinds } from "@/lib/worksheet/kinds";

type Props = { params: Promise<{ kind: string }> };

export function generateStaticParams() {
  return kinds.map((k) => ({ kind: k.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const k = kindById((await params).kind);
  if (!k) return {};
  const title = `Tạo phiếu ${k.label.toLowerCase()} để in`;
  const description = `${k.desc} Chọn cài đặt, xem trước ngay rồi in hoặc lưu PDF miễn phí trên KATKID.`;
  return {
    title,
    description,
    alternates: { canonical: `/worksheet/${k.id}` },
    openGraph: { title: `${title} — KATKID`, description, url: `/worksheet/${k.id}` },
  };
}

export default async function WorksheetKindPage({ params }: Props) {
  const k = kindById((await params).kind);
  if (!k) notFound();
  return <Builder kind={k} />;
}
