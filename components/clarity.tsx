"use client";
import { useEffect } from "react";

/* Microsoft Clarity, on the public portfolio pages only. Never import this under app/work: recordings would show applications.
   Consent is always "denied", so Clarity sets no cookies and follows nobody between visits. That is why there is no banner.
   Granting it would need a real consent choice from the visitor first. */
const PROJECT = "zpwqnmhi96";
export const NO_TRACK = "portfolio-no-track"; // set when you open /work, so your own visits are not recorded
type Clarity = ((...args: unknown[]) => void) & { q?: unknown[][] };
type W = Window & { clarity?: Clarity };

export const track = (event: string) => { try { (window as W).clarity?.("event", event); } catch {} };

export function ClarityTag({ version }: { version: string }) {
  useEffect(() => {
    const w = window as W;
    if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname) || w.clarity) return;
    try { if (localStorage.getItem(NO_TRACK)) return; } catch {}
    const queue: Clarity = (...args) => { (queue.q ??= []).push(args); };
    w.clarity = queue;
    queue("consentv2", { ad_Storage: "denied", analytics_Storage: "denied" });
    queue("set", "version", version);
    const s = document.createElement("script");
    s.async = true; s.src = `https://www.clarity.ms/tag/${PROJECT}`;
    document.head.appendChild(s);
  }, [version]);
  return null;
}
