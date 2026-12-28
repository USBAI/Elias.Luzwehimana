"use client";
import { useState } from "react";
import { GROUPS, GROUP_LABEL, VERSION_LABEL, VERSION_STATUSES, type Version, type VersionStatus } from "@/lib/work/types";

/* Every company version: open it, check what the ad asks for that is not in the record, and mark it ready.
   A draft opens only while you are signed in. "Ready to send" opens the link for the company. */
export function Versions({ initial }: { initial: Version[] }) {
  const [items, setItems] = useState(initial);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState("");
  const setStatus = async (v: Version, status: VersionStatus) => {
    setError("");
    const res = await fetch(`/api/work/versions/${v.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }) }).catch(() => null);
    const body = await res?.json().catch(() => null);
    if (!res?.ok || !body?.item) { setError(body?.error ?? "Could not save. Try again."); return; }
    setItems((all) => all.map((x) => (x.id === v.id ? body.item : x)));
  };
  const copy = async (v: Version) => { try { await navigator.clipboard.writeText(`${location.origin}/${v.slug}`); setCopied(v.id); setTimeout(() => setCopied(""), 1800); } catch { setError("Could not copy the link."); } };

  if (!items.length) return <p className="w-empty">No versions yet. Give Claude a job ad, and the matched portfolio, CV and cover letter land here as a draft.</p>;
  return (
    <>
      {error && <p className="w-error" role="alert">{error}</p>}
      {GROUPS.filter((g) => items.some((v) => v.group === g)).map((g) => (
        <section key={g} className="w-versions">
          <h2>{GROUP_LABEL[g]}</h2>
          <div className="w-grid">
            {items.filter((v) => v.group === g).map((v) => (
              <article key={v.id} className="w-plat" data-status={v.status}>
                <div className="w-card-main">
                  <span className="w-company">{v.company}</span>
                  <span className="w-role">{v.role}</span>
                  <span className="w-version-links">
                    <a href={`/${v.slug}`} target="_blank" rel="noreferrer">Portfolio ↗</a>
                    <a href={`/${v.slug}/cv`} target="_blank" rel="noreferrer">CV ↗</a>
                    <a href={`/${v.slug}/cover-letter`} target="_blank" rel="noreferrer">Cover letter ↗</a>
                    {v.adUrl && <a href={v.adUrl} target="_blank" rel="noreferrer">Job ad ↗</a>}
                  </span>
                  {v.gaps && <span className="w-gaps"><b>The ad asks for, not in your record</b>{v.gaps.split("\n").filter(Boolean).map((x) => <span key={x}>{x}</span>)}</span>}
                </div>
                <div className="w-card-foot">
                  <button className="w-mini" onClick={() => copy(v)}>{copied === v.id ? "Copied" : `Copy /${v.slug}`}</button>
                  <select aria-label={`Status for ${v.company}`} value={v.status} onChange={(e) => setStatus(v, e.target.value as VersionStatus)}>{VERSION_STATUSES.map((s) => <option key={s} value={s}>{VERSION_LABEL[s]}</option>)}</select>
                </div>
              </article>
            ))}
          </div>
        </section>
      ))}
    </>
  );
}
