import { education, experience, person, projects, work, type Education, type Role, type Work } from "./content";
import { buildEntries, type Entry } from "./entries";
import type { Edit, Place, VersionData } from "./record";

/* The portfolio with one company's edits applied. Without edits it is the main portfolio, unchanged. */
export type Site = { work: Work[]; projects: Work[]; education: Education[]; experience: Role[]; entries: Entry[]; cv: string; coverLetter: string };

const editOf = (d: VersionData, key: string): Edit | undefined => d.places?.[key as Place];
const editWork = (w: Work, e?: Edit): Work => {
  if (!e) return w;
  const [first, ...rest] = w.story.sections ?? [];
  return {
    ...w, summary: e.summary ?? w.summary, facts: e.tech?.length ? e.tech.slice(0, 4) : w.facts, stack: e.tech ?? w.stack,
    story: {
      ...w.story,
      tags: e.tech ?? w.story.tags,
      sections: e.bullets?.length ? [{ title: first?.title ?? "What I built", items: e.bullets }, ...rest] : w.story.sections,
    },
  };
};
const editStudy = (s: Education, e?: Edit): Education => (e ? { ...s, text: e.summary ?? s.text, story: { ...s.story, tags: e.tech ?? s.story.tags, sections: e.bullets?.length ? [{ title: s.story.sections?.[0]?.title ?? "Focus", items: e.bullets }, ...(s.story.sections ?? []).slice(1)] : s.story.sections } } : s);

export function buildSite(d: VersionData = {}, slug = ""): Site {
  const order = d.projectOrder ?? [], at = (k: string) => (order.includes(k) ? order.indexOf(k) : order.length);
  const lists = {
    work: work.map((w) => editWork(w, editOf(d, w.key))),
    projects: projects.map((w) => editWork(w, editOf(d, w.key))).sort((a, b) => at(a.key) - at(b.key)),
    education: education.map((s) => editStudy(s, editOf(d, s.key))),
  };
  return {
    ...lists, entries: buildEntries(lists),
    experience: experience.map((r) => ({ ...r, text: editOf(d, r.key)?.summary ?? r.text })),
    cv: slug ? `/${slug}/cv` : person.cv, coverLetter: slug ? `/${slug}/cover-letter` : person.coverLetter,
  };
}
