import { education, experience, next, person, projects, work, type Education, type Next, type Role, type Work } from "./content";
import { buildEntries, type Entry } from "./entries";
import { matchAsks, type Match } from "./match";
import type { Edit, Place, VersionData } from "./record";

/* The portfolio with one company's edits applied. Without edits it is the main portfolio, unchanged. */
export type Site = { next: Next; work: Work[]; projects: Work[]; education: Education[]; experience: Role[]; entries: Entry[]; cv: string; coverLetter: string; match?: Match };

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
  const lists = {
    work: work.map((w) => editWork(w, editOf(d, w.key))),
    projects: projects.map((w) => editWork(w, editOf(d, w.key))),
    education: education.map((s) => editStudy(s, editOf(d, s.key))),
  };
  return {
    ...(d.asks?.length && { match: matchAsks(d.asks, d.skills) }),
    // An empty field keeps the main text
    next: { title: d.next?.title || next.title, why: d.next?.why || next.why, label: d.next?.label || next.label, points: d.next?.points?.length ? d.next.points : next.points },
    ...lists, entries: buildEntries(lists),
    experience: experience.map((r) => ({ ...r, text: editOf(d, r.key)?.summary ?? r.text })),
    cv: slug ? `/${slug}/cv` : person.cv, coverLetter: slug ? `/${slug}/cover-letter` : person.coverLetter,
  };
}
