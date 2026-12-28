import { experience } from "./content";
import { type Place, type VersionData } from "./record";

/* The CV and the cover letter, in Elias's own words. The wording is his signature: do not rewrite it.
   A company version changes only the technologies: the line under each job and project, and the Core skills. */
export const SITE = "https://elias-luzwehimana.vercel.app";

const BULLETS = {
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
  growmark: [
    "A sales assistant where AI agents find companies that match, research each one and show their sources.",
    "Built the engine: an agent API, a written research method, and checks that send back any claim without a source.",
  ],
  vornify: [
    "An AI app builder: describe an idea in plain words and get a working web app.",
    "Its foundation is a backend platform I built from zero, used by 50+ customers.",
  ],
} satisfies Partial<Record<Place, string[]>>;
type Shown = keyof typeof BULLETS;

/* The main CV's technologies. */
const TECH: Record<Shown, string[]> = {
  symetri: ["C#", ".NET", "ASP.NET Core", "Entity Framework", "REST APIs"],
  telia: ["React", "Node.js", "Kafka", "Elasticsearch", "Kubernetes"],
  coredination: ["AWS", "React", "GraphQL", "Python", "PostgreSQL"],
  growmark: ["AI agents", "Claude Code", "Next.js", "TypeScript", "MongoDB"],
  vornify: ["Claude API", "Groq", "React", "Node.js", "MongoDB"],
};
const CORE = ["Artificial Intelligence", "Python", "Software Architecture", "Technical Leadership", "AWS"];

export type CvItem = { key: string; title: string; where: string; place?: string; period: string; bullets: string[]; tech: string[]; href?: string };
export type Cv = { jobs: CvItem[]; projects: CvItem[]; skills: [string, string[]][]; link: string };

export function buildCv(d: VersionData = {}, slug = ""): Cv {
  const base = (k: Shown) => ({ key: k, bullets: BULLETS[k], tech: d.places?.[k]?.tech ?? TECH[k] });
  return {
    jobs: experience.map((r) => ({ ...base(r.key as Shown), title: r.title, where: r.company, period: r.period, place: r.place.split(" · ").slice(1).join(" · ") })),
    projects: [
      { ...base("growmark"), title: "Growmark", where: "My own product", period: "Live", href: "https://growmark.se" },
      { ...base("vornify"), title: "Vornify", where: "My own product", period: "Live", href: "https://vornify.se" },
    ],
    skills: [
      ["Core", d.skills?.length ? d.skills : CORE],
      ["AI", ["AI agents", "Claude Code", "Claude API", "OpenAI API", "Machine Learning"]],
      ["Programming", ["Python", "JavaScript / TypeScript", "Java", "C#"]],
      ["Product", ["React", "Next.js", "Node.js", "Django", "FastAPI", ".NET", "GraphQL", "REST APIs"]],
      ["Data & cloud", ["PostgreSQL", "MongoDB", "Kafka", "Elasticsearch", "Docker", "Kubernetes", "CI/CD"]],
      ...(d.learning?.length ? [["Learning now", d.learning] as [string, string[]]] : []),
      ["Languages", ["English and Swedish"]],
      ["Outside work", ["Kanketsu Run Club around Djurgården", "cycling", "Stockholm tech events"]],
    ],
    link: slug ? `${SITE}/${slug}` : SITE,
  };
}

/* One letter for everyone, exactly as Elias wrote it. Only the link changes. */
export const LETTER = {
  title: "Why I build",
  lead: "I like the moment when something that was only an idea starts working for a real person. That moment is why I became an engineer, and it is still why I do it.",
  body: [
    "Curiosity drives me. I ask a lot of questions before I write code, because the hard part is usually understanding the problem, not solving it.",
    "I have built at scale and from zero. At Telia I led engineering on systems handling more than a billion data records, trusted with sensitive data for government customers. With Vornify I built a platform from nothing that more than 50 customers used. Both taught me the same thing: I do my best work when I own the outcome, not only the task.",
    "I am at my best in a small team that solves problems together, where what I say matters and I listen just as closely to everyone else. I want to build something people need, with people who care how it is built.",
    "Outside work I run around Djurgården with my running club, and cycle when the weather is clear.",
  ],
};
