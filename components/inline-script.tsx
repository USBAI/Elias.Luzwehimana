"use client";
/* Runs while the page is being parsed, before the first paint. The type switch keeps React quiet on the client. */
export function InlineScript({ html }: { html: string }) {
  return <script type={typeof window === "undefined" ? "text/javascript" : "text/plain"} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: html }} />;
}
