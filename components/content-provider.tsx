"use client";
import { createContext, useContext, useEffect, useMemo } from "react";
import { STORE_KEY, type VersionData } from "@/lib/record";
import { buildSite, type Site } from "@/lib/site";

const Ctx = createContext<Site>(buildSite());
export const useContent = () => useContext(Ctx);

/* remember: keep this version's id in the visitor's browser, so the main address brings them back to it. */
export function ContentProvider({ data, slug, remember, children }: { data?: VersionData; slug?: string; remember?: boolean; children: React.ReactNode }) {
  const site = useMemo(() => buildSite(data, slug), [data, slug]);
  useEffect(() => { if (remember && slug) try { localStorage.setItem(STORE_KEY, slug); } catch {} }, [remember, slug]);
  return <Ctx.Provider value={site}>{children}</Ctx.Provider>;
}

/* A withdrawn or unknown id: forget it and open the main portfolio, so nobody gets stuck. */
export function Forget({ slug }: { slug: string }) {
  useEffect(() => {
    try { if (localStorage.getItem(STORE_KEY) === slug) localStorage.removeItem(STORE_KEY); } catch {}
    location.replace("/");
  }, [slug]);
  return null;
}
