import { education, experience } from "./content";
import { PLACES, techIn, type Edit, type Place, type VersionData } from "./record";

/* The CV and the cover letter. The CV reads the same edits as the portfolio, so the two always match. */
export const SITE = "https://elias-luzwehimana.vercel.app";

/* The general bullet points. A version can replace them, within the record. */
const BULLETS: Record<Place, string[]> = {
  symetri: [
    "Owned the internal user-information system and its codebase, with the Head of Technology and the CISO.",
    "Built its Web APIs and backend services in C# and .NET, with security and access as part of the design.",
    "Part of Common Services, a team of 12 across product, DevOps and engineering.",
  ],
  telia: [
    "Led engineering on customer-facing portals in Broadband Data Mediation, on systems handling 1B+ records.",
    "Trusted with highly sensitive data for government customers.",
    "Moved the applications to scalable, containerised deployments with Kafka, Elasticsearch and Kubernetes.",
  ],
  coredination: [
    "Built the cloud platform that runs field work for transport and rental companies, from work order to invoice.",
    "Delivered backend integrations for Scania over five months, in Python, Django and PostgreSQL.",
    "Worked across the whole product: serverless AWS, GraphQL APIs and React.",
  ],
  growmark: ["A sales assistant with AI research agents that find matching companies and show their sources. I design, build and run it."],
  vornify: ["An AI app builder, in the same family as Lovable: describe an idea and get a working web app."],
  kth: ["Studied alongside engineering work."],
  fhs: ["Foundational training from Försvarshögskolan and MSB, to work with highly sensitive data at Telia."],
};
const SKILLS = ["Python", "TypeScript", "JavaScript", "C#", "Java", "React", "Next.js", "Node.js", "Django", "FastAPI", ".NET", "GraphQL", "REST APIs", "AI agents", "LLMs", "PostgreSQL", "MongoDB", "Kafka", "Elasticsearch", "AWS", "Docker", "Kubernetes", "Terraform", "CI/CD"];

export type CvItem = { key: string; title: string; where: string; period: string; place?: string; bullets: string[]; tech: string[]; href?: string };
export type Cv = { headline: string; summary: string; jobs: CvItem[]; projects: CvItem[]; studies: CvItem[]; skills: string[]; learning: string[]; link: string };

export function buildCv(d: VersionData = {}, slug = ""): Cv {
  const e = (k: Place): Edit => d.places?.[k] ?? {};
  const base = (k: Place) => ({ key: k, bullets: e(k).bullets ?? BULLETS[k], tech: e(k).tech ?? [...PLACES[k].tech].slice(0, 9) });
  const order = d.projectOrder?.length ? d.projectOrder : ["growmark", "vornify"];
  const projects: CvItem[] = [
    { ...base("growmark"), title: "Growmark", where: "My own product", period: "Live", href: "https://growmark.se" },
    { ...base("vornify"), title: "Vornify", where: "My own product", period: "Live", href: "https://vornify.se" },
  ];
  const study = (k: "kth" | "fhs") => education.find((s) => s.key === k)!;
  // The version's own skills first, then the rest of the general list.
  const first = d.skills ?? [], seen = new Set(first.flatMap((s) => [s, ...techIn(s)]).map((s) => s.toLowerCase()));
  return {
    headline: d.headline ?? "Senior & Product Engineer · AI",
    summary: d.summary ?? "I build products end to end and own the outcome. 5+ years shipping production software in telecom, construction tech and B2B SaaS.",
    jobs: experience.map((r) => ({ ...base(r.key as Place), title: r.title, where: r.company, period: r.period, place: r.place.split(" · ").slice(1).join(" · ") })),
    projects: projects.sort((a, b) => order.indexOf(a.key) - order.indexOf(b.key)),
    studies: [
      { ...base("kth"), title: study("kth").school, where: "Computer Science, AI & ML focus", period: study("kth").period, tech: [] },
      { ...base("fhs"), title: study("fhs").school, where: "Security protection training", period: "Jun 2025", tech: [] },
    ],
    skills: [...first, ...SKILLS.filter((s) => !seen.has(s.toLowerCase()))].slice(0, 24),
    learning: d.learning ?? [],
    link: slug ? `${SITE}/${slug}` : SITE,
  };
}

/* One letter for everyone. It is about the person; only the link changes. */
export const LETTER = {
  title: "Why I build",
  lead: "I like the moment when something that was only an idea starts working for a real person. That moment is why I became an engineer, and it is still why I do it.",
  body: [
    "Curiosity drives me. I ask a lot of questions, because the hard part is usually understanding the problem, not solving it.",
    "That is also why I like rooms full of people who make things. I once joined 40 builders at a Scrapathon in Stockholm, 24 hours from idea to pitch, and I still go to the tech events I find interesting.",
    "I am at my best in a team that solves problems together, where what I say matters and I listen just as closely to everyone else.",
    "Outside work I run around Djurgården with my running club, and I get on the bike when the weather is clear. If you run too, that is a good place to start a conversation.",
  ],
};
