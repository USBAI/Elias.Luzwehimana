/* The master record: which technologies were really used in each job, project and study.
   Company versions may choose, order and word these facts. They may not add to them: checkVersion() refuses
   a technology or a number that is not listed here for that place. Add to this file only when something is true. */
export const PLACES = {
  symetri: { name: "Symetri Europe", tech: ["C#", ".NET", "ASP.NET Core", "Entity Framework", "REST APIs", "Web APIs"], numbers: ["12"] },
  telia: { name: "Telia", tech: ["JavaScript", "React", "Node.js", "Kafka", "Elasticsearch", "OpenSearch", "Docker", "Kubernetes", "Grafana"], numbers: ["1"] },
  coredination: { name: "Coredination", tech: ["AWS", "AWS Lambda", "DynamoDB", "Amazon S3", "AWS RDS", "Serverless", "React", "TypeScript", "GraphQL", "Node.js", "Python", "Django", "PostgreSQL", "REST APIs", "Docker", "DevOps"], numbers: [] },
  growmark: { name: "Growmark", tech: ["Next.js", "React", "TypeScript", "Tailwind CSS", "MongoDB", "AI agents", "Claude Code", "REST APIs"], numbers: ["5", "3"] },
  vornify: { name: "Vornify", tech: ["Claude API", "Groq", "LLMs", "React", "Node.js", "Express.js", "MongoDB", "Tailwind CSS"], numbers: [] },
  kth: { name: "KTH", tech: ["Machine learning"], numbers: ["3"] },
  fhs: { name: "Swedish Defence University", tech: [], numbers: ["20", "2025"] },
} as const satisfies Record<string, { name: string; tech: readonly string[]; numbers: readonly string[] }>;
export type Place = keyof typeof PLACES;
export const JOBS = ["symetri", "telia", "coredination"] as const;
export const PROJECTS = ["growmark", "vornify"] as const;
export const STUDIES = ["kth", "fhs"] as const;

/* Known, but not tied to one job: may be listed under skills, never under an employer. From the Skills page of the portfolio. */
export const KNOWN = ["HTML", "CSS", "Figma", "Express.js", "FastAPI", "Java", "Spring Boot", "Amazon EC2", "Azure", "Firebase", "TensorFlow", "OpenAI", "Claude API", "Playwright", "CI/CD", "Git", "JFrog", "PowerShell", "Terraform", "AWS CloudFormation"] as const;

/* Soft skills with a basis in my story, my CV or how I work. */
export const SOFT = ["Ownership", "Teamwork", "Communication", "Leadership", "Client relations", "Problem solving", "Curiosity", "Product thinking", "Agile", "System architecture", "Quality", "Security awareness", "Swedish and English"] as const;

/* Every technology the check can recognise in a sentence, with the ways it is written. */
const V: [string, RegExp][] = [
  ["C#", /C#/], [".NET", /\.NET\b|\bdotnet\b/i], ["ASP.NET Core", /ASP\.NET/i], ["Entity Framework", /entity framework/i], ["Web APIs", /\bweb APIs?\b/i], ["REST APIs", /\bREST(ful)?\b/],
  ["JavaScript", /\bjavascript\b/i], ["TypeScript", /\btypescript\b/i], ["React", /\breact(\.?js)?\b/i], ["Next.js", /\bnext\.?js\b/i], ["Node.js", /\bnode(\.?js)?\b/i], ["Express.js", /\bexpress\.?js\b/i], ["Tailwind CSS", /\btailwind\b/i], ["HTML", /\bhtml5?\b/i], ["CSS", /(?<!tailwind )\bcss3?\b/i], ["Figma", /\bfigma\b/i],
  ["Kafka", /\bkafka\b/i], ["Elasticsearch", /\belastic ?search\b/i], ["OpenSearch", /\bopen ?search\b/i], ["Docker", /\bdocker\b/i], ["Kubernetes", /\bkubernetes\b|\bk8s\b/i], ["Grafana", /\bgrafana\b/i],
  ["AWS", /\bAWS\b(?! (Lambda|RDS|CloudFormation|ECS))|amazon web services/i], ["AWS Lambda", /\blambda\b/i], ["DynamoDB", /\bdynamo ?db\b/i], ["Amazon S3", /\bS3\b/], ["AWS RDS", /\bRDS\b/], ["Amazon EC2", /\bEC2\b/], ["Amazon ECS", /\bECS\b/], ["Serverless", /\bserverless\b/i], ["AWS CloudFormation", /\bcloudformation\b/i], ["Terraform", /\bterraform\b/i],
  ["GraphQL", /\bgraphql\b/i], ["Python", /\bpython\b/i], ["Django", /\bdjango\b/i], ["FastAPI", /\bfastapi\b/i], ["PostgreSQL", /\bpostgres(ql)?\b/i], ["MongoDB", /\bmongo ?db\b/i], ["Firebase", /\bfirebase\b/i], ["DevOps", /\bdevops\b/i], ["CI/CD", /\bCI\/CD\b/i], ["Git", /\bgit(hub)?\b/i], ["JFrog", /\bjfrog\b/i], ["PowerShell", /\bpowershell\b/i],
  ["Java", /\bjava\b/i], ["Spring Boot", /\bspring( boot)?\b/i], ["AI agents", /\bagents?\b|\bagentic\b/i], ["LLMs", /\bLLMs?\b|large language model/i], ["OpenAI", /\bopenai\b/i], ["TensorFlow", /\btensorflow\b/i], ["Machine learning", /\bmachine learning\b|\bML\b/],
  // Not in the record today. Listed so the check notices them.
  ["Go", /\b[Gg]olang\b|\bGo\b/], ["Azure", /\bazure\b(?! (DevOps|AI))/i], ["Google Cloud", /\bGCP\b|google cloud/i], ["Rust", /\brust\b/i], ["Kotlin", /\bkotlin\b/i], ["Swift", /\bSwift(UI)?\b/], ["C++", /C\+\+/], ["PHP", /\bphp\b/i], ["Laravel", /\blaravel\b/i], ["Ruby", /\bruby\b/i], ["Scala", /\bscala\b/i], ["Elixir", /\belixir\b/i], ["Angular", /\bangular\b/i], ["Vue", /\bvue(\.?js)?\b/i], ["Svelte", /\bsvelte\b/i], ["React Native", /\breact native\b/i], ["Flutter", /\bflutter\b/i],
  ["SQL Server", /\bsql server\b|\bmssql\b/i], ["MySQL", /\bmysql\b/i], ["Oracle", /\boracle\b/i], ["Redis", /\bredis\b/i], ["Cassandra", /\bcassandra\b/i], ["Snowflake", /\bsnowflake\b/i], ["Databricks", /\bdatabricks\b/i], ["Spark", /\bspark\b/i], ["Airflow", /\bairflow\b/i], ["dbt", /\bdbt\b/], ["BigQuery", /\bbigquery\b/i],
  ["RabbitMQ", /\brabbit ?mq\b/i], ["gRPC", /\bgrpc\b/i], ["SignalR", /\bsignalr\b/i], ["Event Sourcing", /\bevent[- ]sourc/i], ["CQRS", /\bCQR?S\b/], ["Microservices", /\bmicro-?services?\b/i], ["Event-driven architecture", /\bevent[- ]driven\b/i],
  ["RAG", /\bRAG\b|retrieval[- ]augmented/i], ["LangChain", /\blangchain\b/i], ["LangGraph", /\blanggraph\b/i], ["LangSmith", /\blangsmith\b/i], ["MCP", /\bMCP\b/], ["PyTorch", /\bpytorch\b/i], ["Hugging Face", /\bhugging ?face\b/i], ["Vector databases", /\bvector (db|database|store)|\bpgvector\b|\bpinecone\b/i], ["Fine-tuning", /\bfine-?tun/i], ["Claude Code", /\bclaude code\b/i], ["Claude API", /\bclaude\b(?! code)|\banthropic\b/i], ["Groq", /\bgroq\b/i], ["Gemini", /\bgemini\b/i],
  ["Helm", /\bhelm\b/i], ["Argo CD", /\bargo ?cd\b/i], ["Ansible", /\bansible\b/i], ["Jenkins", /\bjenkins\b/i], ["Prometheus", /\bprometheus\b/i], ["Datadog", /\bdatadog\b/i], ["OpenTelemetry", /\bopentelemetry\b/i], ["Playwright", /\bplaywright\b/i], ["Cypress", /\bcypress\b/i], ["Salesforce", /\bsalesforce\b/i], ["SAP", /\bSAP\b/],
];
export const techIn = (text: string) => V.filter(([, re]) => re.test(text)).map(([name]) => name);
/* The same technology can be written several ways: compare by the recognised names, or by the plain words when nothing is recognised. */
export const covers = (allowed: readonly string[], item: string) => {
  const low = allowed.map((a) => a.toLowerCase());
  if (low.includes(item.trim().toLowerCase())) return true;
  const found = techIn(item);
  return found.length > 0 && found.every((t) => low.includes(t.toLowerCase()));
};

export type Edit = { summary?: string; bullets?: string[]; tech?: string[] };
/* "What I’m looking for next", written for one job. It is about their team, so it may name what they work with.
   It is a wish, never a claim: nextNotes() points out technologies that are not in the record. */
export type NextEdit = { title?: string; why?: string; label?: string; points?: [string, string][] };
export const NEXT_MAX = { title: 60, why: 320, label: 40, points: 3, name: 40, text: 150 } as const;
export type VersionData = {
  next?: NextEdit;
  /* Summaries and bullets change the company page only. The CV takes just "tech" from here. */
  places?: Partial<Record<Place, Edit>>;
  /* The Core skills on the CV, most relevant first. At most eight: a long list reads as a warning sign.
     "learning" is shown under its own label and never mixed with the rest. */
  skills?: string[]; learning?: string[];
  /* The technologies the ad asks for, most important first. About the ad, not about me: lib/match.ts sorts them
     into used, in testing and new, so naming one here never becomes a claim. */
  asks?: string[];
  /* The soft skills the ad asks for, most important first. Only from SOFT. */
  soft?: string[];
};

const isText = (v: unknown, max: number) => v === undefined || (typeof v === "string" && v.length <= max);
const isList = (v: unknown, n: number, max: number) => v === undefined || (Array.isArray(v) && v.length <= n && v.every((x) => typeof x === "string" && !!x.trim() && x.length <= max));
const KEYS = ["next", "places", "skills", "learning", "asks", "soft"];
const isNext = (v: unknown) => {
  if (v === undefined) return true;
  if (!v || typeof v !== "object" || Array.isArray(v)) return false;
  const n = v as Record<string, unknown>;
  return Object.keys(n).every((k) => ["title", "why", "label", "points"].includes(k)) && isText(n.title, NEXT_MAX.title) && isText(n.why, NEXT_MAX.why) && isText(n.label, NEXT_MAX.label)
    && (n.points === undefined || (Array.isArray(n.points) && n.points.length <= NEXT_MAX.points && n.points.every((p) => isList(p, 2, NEXT_MAX.text) && p?.length === 2 && p[0].length <= NEXT_MAX.name)));
};
/* Technologies this page names that are not in the record. Allowed, but they must read as something to look forward to. */
export const nextNotes = (n: NextEdit = {}) => {
  const real: string[] = [...Object.values(PLACES).flatMap((p) => [...p.tech] as string[]), ...KNOWN];
  return techIn([n.title, n.why, ...(n.points ?? []).flat()].filter(Boolean).join("\n")).filter((t) => !real.includes(t));
};

/* Everything wrong with a version, in plain words. An empty list means it may be saved. */
export function checkVersion(data: unknown): string[] {
  if (!data || typeof data !== "object" || Array.isArray(data)) return ["The version must be an object."];
  const d = data as VersionData, errors: string[] = [];
  for (const k of Object.keys(d)) if (!KEYS.includes(k)) errors.push(`"${k}" cannot be changed in a version.`);
  if (!isNext(d.next)) errors.push("What I’m looking for next: a text is too long, or a point is missing its heading or text.");
  if (!isList(d.skills, 8, 40) || !isList(d.learning, 8, 40) || !isList(d.asks, 24, 40) || !isList(d.soft, 7, 40)) return [...errors, "A field has the wrong shape or is too long."];
  if (d.places !== undefined && (!d.places || typeof d.places !== "object" || Array.isArray(d.places))) return [...errors, "\"places\" must be an object."];

  const real: string[] = [...new Set([...Object.values(PLACES).flatMap((p) => [...p.tech] as string[]), ...KNOWN])];
  for (const [key, edit] of Object.entries(d.places ?? {})) {
    if (!Object.hasOwn(PLACES, key)) { errors.push(`"${key}" is not a job, project or study in the record.`); continue; }
    const place = PLACES[key as Place], allowed: readonly string[] = place.tech, numbers: readonly string[] = place.numbers;
    if (!edit || typeof edit !== "object" || !isText(edit.summary, 320) || !isList(edit.bullets, 5, 240) || !isList(edit.tech, 6, 40)) { errors.push(`${place.name}: wrong shape or too long.`); continue; }
    for (const k of Object.keys(edit)) if (!["summary", "bullets", "tech"].includes(k)) errors.push(`${place.name}: "${k}" cannot be changed.`);
    for (const t of edit.tech ?? []) if (!covers(allowed, t)) errors.push(`${place.name}: ${t} is not in the record.`);
    const text = [edit.summary ?? "", ...(edit.bullets ?? [])].join("\n");
    for (const t of techIn(text)) if (!allowed.some((a) => a.toLowerCase() === t.toLowerCase())) errors.push(`${place.name}: the text mentions ${t}, which is not in the record.`);
    // Digits inside a name (S3, EC2) are not claims.
    for (const n of text.match(/(?<![A-Za-z\d])\d[\d.,]*/g) ?? []) if (!numbers.includes(n.replace(/[.,]+$/, ""))) errors.push(`${place.name}: the number ${n} is not in the record.`);
  }
  for (const s of d.skills ?? []) if (!covers(real, s)) errors.push(`Skills: ${s} is not in the record. If you are studying it, list it under learning.`);
  for (const s of d.soft ?? []) if (!(SOFT as readonly string[]).includes(s)) errors.push(`Soft skills: ${s} is not in the record.`);
  return [...new Set(errors)];
}
/* Straight apostrophes become typographic ones, as everywhere else on the site. */
const curly = (d: VersionData): VersionData => JSON.parse(JSON.stringify(d).replace(/(?<=\p{L})'(?=\p{L}|\s)/gu, "’"));
export const parseVersion = (raw?: string): VersionData => { try { const d = JSON.parse(raw || "{}"); return checkVersion(d).length ? {} : curly(d); } catch { return {}; } };

/* Public ids: eight random characters, no look-alikes, and nothing about the company. */
export const SLUG = /^[a-hjkmnp-z2-9]{8}$/;
export const STORE_KEY = "portfolio-version";
