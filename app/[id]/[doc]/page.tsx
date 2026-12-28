import type { Metadata } from "next";
import { Lora } from "next/font/google";
import { notFound } from "next/navigation";
import { Forget } from "@/components/content-provider";
import { Cover, Resume } from "@/components/paper";
import { buildCv } from "@/lib/cv";
import { openVersion } from "@/lib/work/versions";
import "./paper.css";

/* /<id>/cv and /<id>/cover-letter, plus /general/cv and /general/cover-letter for the main ones.
   Plain A4 pages: scripts/pdf.mjs saves them as PDF. */
const lora = Lora({ subsets: ["latin"], style: ["normal", "italic"], variable: "--lora" });
export const dynamic = "force-dynamic";
type Props = { params: Promise<{ id: string; doc: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: `Elias Luzwehimana – ${(await params).doc === "cv" ? "CV" : "Cover letter"}`, robots: { index: false, follow: false } };
}

export default async function PaperPage({ params }: Props) {
  const { id, doc } = await params;
  if (doc !== "cv" && doc !== "cover-letter") notFound();
  const v = id === "general" ? null : await openVersion(id);
  if (v?.state === "invalid") notFound();
  if (v?.state === "gone") return <Forget slug={id} />;
  const open = v?.state === "open", cv = buildCv(open ? v.data : {}, open ? id : "");
  return <div className={lora.variable}>{doc === "cv" ? <Resume cv={cv} /> : <Cover link={cv.link} />}</div>;
}
