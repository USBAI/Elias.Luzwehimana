import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ClarityTag } from "@/components/clarity";
import { ContentProvider, Forget } from "@/components/content-provider";
import { Journey } from "@/components/journey";
import { StoryProvider } from "@/components/story";
import { openVersion } from "@/lib/work/versions";

/* /<id>: the portfolio prepared for one company. */
export const dynamic = "force-dynamic";
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function VersionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const v = await openVersion(id);
  if (v.state === "invalid") notFound();
  if (v.state === "gone") return <Forget slug={id} />;
  // Database unreachable: show the main portfolio rather than an error, and keep the visitor's id.
  const open = v.state === "open";
  return (
    <ContentProvider data={open ? v.data : undefined} slug={open ? id : undefined} remember={open && v.remember}>
      <StoryProvider>
        <main>
          <Journey />
          {open && v.remember && <ClarityTag version={id} />}
        </main>
      </StoryProvider>
    </ContentProvider>
  );
}
