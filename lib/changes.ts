import { buildCv } from "./cv";
import { covers, type VersionData } from "./record";
import { stack } from "./content";
import { inAd, isKnown, matchAsks } from "./match";
import { buildSite } from "./site";

/* What a version changes, compared with the main portfolio and CV. Worked out from the saved data every time, so it is never out of date. */
export type ListChange = { name: string; before: string[]; after: string[]; hits: string[] };
export type TextChange = { name: string; before: string; after: string };

export function changesOf(d: VersionData) {
  const [cv0, cv1, site0, site1] = [buildCv(), buildCv(d), buildSite(), buildSite(d)];
  const hits = (list: string[]) => list.filter((t) => (d.asks ?? []).some((a) => isKnown(a) && (covers([a], t) || covers([t], a))));
  const list = (name: string, before: string[], after: string[]): ListChange => ({ name, before, after, hits: hits(after) });
  const jobs0 = [...cv0.jobs, ...cv0.projects], jobs1 = [...cv1.jobs, ...cv1.projects];
  const core = (cv: typeof cv0) => cv.skills.find(([n]) => n === "Core")?.[1] ?? [];
  const texts: TextChange[] = [];
  for (const key of ["work", "projects"] as const) site1[key].forEach((w, i) => {
    const o = site0[key][i];
    if (o.summary !== w.summary) texts.push({ name: `${w.company ?? w.name}: summary`, before: o.summary, after: w.summary });
    const [a, b] = [o, w].map((x) => (x.story.sections?.[0]?.items ?? []).join("\n"));
    if (a !== b) texts.push({ name: `${w.company ?? w.name}: what I built`, before: a, after: b });
  });
  site1.education.forEach((e, i) => { if (e.text !== site0.education[i].text) texts.push({ name: `${e.school}: summary`, before: site0.education[i].text, after: e.text }); });
  return {
    match: d.asks?.length ? matchAsks(d.asks) : null,
    skills: stack.map(([name, items]) => ({ name, skills: items.map(([s]) => s), hits: items.map(([s]) => s).filter((s) => inAd(s, [...(d.asks ?? []), ...(d.soft ?? [])])) })),
    tech: [list("Core skills, top of the CV skills", core(cv0), core(cv1)), ...jobs1.map((j, i) => list(["growmark", "vornify"].includes(j.key) ? j.title : j.where, jobs0[i].tech, j.tech))],
    texts, next: { before: site0.next, after: site1.next },
  };
}
