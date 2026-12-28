import { cache } from "react";
import { parseVersion, SLUG, type VersionData } from "@/lib/record";
import { isSignedIn } from "./auth";
import { findBy } from "./store";

/* What a public page may know about a version. Company, notes and gaps never leave the server.
   "ready" is open to anyone with the link; a draft opens only for the signed-in owner. */
export type Opened = { state: "open"; data: VersionData; remember: boolean } | { state: "gone" } | { state: "unavailable" } | { state: "invalid" };
export const openVersion = cache(async (slug: string): Promise<Opened> => {
  if (!SLUG.test(slug)) return { state: "invalid" };
  try {
    const v = await findBy("versions", "slug", slug), owner = await isSignedIn();
    if (!v || v.status === "withdrawn" || (v.status !== "ready" && !owner)) return { state: "gone" };
    return { state: "open", data: parseVersion(v.data), remember: v.status === "ready" && !owner };
  } catch (e) { console.error(e); return { state: "unavailable" }; }
});
