import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isSignedIn } from "@/lib/work/auth";
import { find } from "@/lib/work/store";
import { DECKS } from "@/lib/work/decks";
import { Login } from "@/components/work/login";
import { Deck } from "@/components/work/deck";
import "../../../work.css";
import "./deck.css";

export const metadata: Metadata = { title: "Study slides — Elias", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function SlidesPage({ params }: { params: Promise<{ id: string }> }) {
  if (!(await isSignedIn())) return <div className="work"><Login /></div>;
  const { id } = await params;
  const deck = DECKS[id];
  if (!deck || !(await find("jobs", id))) notFound();
  return <div className="work"><Deck deck={deck} backHref={`/work/interview/${id}`} /></div>;
}
