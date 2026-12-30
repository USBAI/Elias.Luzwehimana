"use client";
import { useEffect, useState } from "react";
import { next as main } from "@/lib/content";
import { NEXT_MAX, nextNotes, type NextEdit, type VersionData } from "@/lib/record";
import type { Version } from "@/lib/work/types";

const read = (v: Version): VersionData => { try { return JSON.parse(v.data || "{}"); } catch { return {}; } };

/* "What I’m looking for next" for one job. The main portfolio's words show in grey: what is left empty keeps them. */
export function NextForm({ version, onSave, onClose }: { version: Version; onSave: (data: VersionData) => Promise<string>; onClose: () => void }) {
  const saved = read(version).next ?? {};
  const [title, setTitle] = useState(saved.title ?? "");
  const [why, setWhy] = useState(saved.why ?? "");
  const [label, setLabel] = useState(saved.label ?? "");
  const [points, setPoints] = useState<[string, string][]>(() => main.points.map((_, i) => saved.points?.[i] ?? ["", ""]));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  const set = (i: number, part: 0 | 1, value: string) => setPoints((all) => all.map((p, n) => (n !== i ? p : part ? [p[0], value] : [value, p[1]])));
  const edit = (): NextEdit => {
    const own = points.map(([t, v]): [string, string] => [t.trim(), v.trim()]).filter(([t, v]) => t || v);
    return { ...(title.trim() && { title: title.trim() }), ...(why.trim() && { why: why.trim() }), ...(label.trim() && { label: label.trim() }), ...(own.length && { points: own }) };
  };
  const notes = nextNotes(edit());
  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const own = edit();
    if (own.points?.some(([t, v]) => !t || !v)) { setError("Each point needs both a heading and a text."); return; }
    setBusy(true); setError("");
    const { next: _, ...rest } = read(version);
    const wrong = await onSave(Object.keys(own).length ? { ...rest, next: own } : rest);
    if (wrong) { setError(wrong); setBusy(false); } else onClose();
  };

  return (
    <div className="w-sheet" role="dialog" aria-modal="true" aria-label={`What I’m looking for next, for ${version.company}`}>
      <button className="w-scrim" aria-label="Close" onClick={onClose} />
      <form className="w-form" onSubmit={save}>
        <header><h2>Looking for next</h2><button type="button" className="w-x" onClick={onClose} aria-label="Close">×</button></header>
        <p className="w-next-for">{version.company} · {version.role}<br />Write about their team and how they work. What you leave empty keeps the main text.</p>
        <div className="w-fields">
          <label className="w-wide">Title<input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={NEXT_MAX.title} placeholder={main.title} autoFocus /></label>
          <label className="w-wide">Why<textarea rows={4} value={why} onChange={(e) => setWhy(e.target.value)} maxLength={NEXT_MAX.why} placeholder={main.why} /></label>
          <label className="w-wide">Heading above the points<input value={label} onChange={(e) => setLabel(e.target.value)} maxLength={NEXT_MAX.label} placeholder={main.label} /></label>
          {points.map(([t, v], i) => (
            <fieldset key={i} className="w-wide w-next-point">
              <legend>Point {i + 1}</legend>
              <input aria-label={`Point ${i + 1}, heading`} value={t} onChange={(e) => set(i, 0, e.target.value)} maxLength={NEXT_MAX.name} placeholder={main.points[i][0]} />
              <textarea aria-label={`Point ${i + 1}, text`} rows={2} value={v} onChange={(e) => set(i, 1, e.target.value)} maxLength={NEXT_MAX.text} placeholder={main.points[i][1]} />
            </fieldset>
          ))}
          {notes.length > 0 && <p className="w-wide w-next-note" role="status">Not in your record: {notes.join(", ")}. Write it as something you look forward to, not something you have done.</p>}
        </div>
        {error && <p className="w-error" role="alert">{error}</p>}
        <footer><span /><button type="button" className="w-btn w-btn-ghost" onClick={onClose}>Cancel</button><button className="w-btn w-btn-dark" disabled={busy}>{busy ? "Saving…" : "Save"}</button></footer>
      </form>
    </div>
  );
}
