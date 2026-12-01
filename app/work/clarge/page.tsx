import type { Metadata } from "next";
import { isSignedIn } from "@/lib/work/auth";
import { list } from "@/lib/work/store";
import type { Market, Signal } from "@/lib/work/types";
import { Login } from "@/components/work/login";
import { Clarge } from "@/components/work/clarge";
import "../work.css";

export const metadata: Metadata = { title: "Clarge research — Elias", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function ClargePage() {
  if (!(await isSignedIn())) return <div className="work"><Login /></div>;
  let signals: Signal[] = [], market: Market[] = [], error = "";
  try { [signals, market] = (await Promise.all([list("signals"), list("market")])) as unknown as [Signal[], Market[]]; }
  catch (e) { console.error(e); error = "Could not reach the database."; }
  return (
    <div className="work"><main className="w-app">
      <header className="w-top">
        <div>
          <a className="w-kicker" href="/work">← Work</a>
          <h1>Clarge</h1>
          <p className="w-sub">What Swedish small and medium businesses find hard, and the software Clarge should build for it</p>
        </div>
      </header>
      {error ? <p className="r-note">{error}</p> : <Clarge signals={signals} market={market} />}
    </main></div>
  );
}
