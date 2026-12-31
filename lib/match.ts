import { skillRows, softRow, type SkillRow } from "./content";
import { covers, KNOWN, PLACES, techIn, type Place } from "./record";

/* For the private overview: the technologies one job ad asks for, sorted by what is true for each of them:
   used (and where), in testing in the new agent engines, or new to me (and the closest thing I do know). */
export type Used = { name: string; places: string[]; note: string };
export type Match = { used: Used[]; testing: string[]; fresh: { name: string; near: string }[] };

const TESTING = ["LangGraph", "LangChain"];
const ORDER: Place[] = ["telia", "symetri", "coredination", "growmark", "vornify", "kth"];
const SHORT: Partial<Record<Place, string>> = { symetri: "Symetri" };
/* SQL is what PostgreSQL is used with. */
const SAME: Record<string, string> = { SQL: "PostgreSQL" };
const middling = ["Java", "Spring Boot", "Kafka", "Elasticsearch", "AWS", "Terraform"];
const everything: string[] = [...Object.values(PLACES).flatMap((p) => [...p.tech] as string[]), ...KNOWN];

/* For something new: the nearest thing in the record. Only names that are in the record may stand on the right. */
const NEAR: Record<string, string> = {
  Azure: "AWS", "Google Cloud": "AWS", "Azure AI Foundry": "Claude API", "AWS Bedrock": "AWS", Bicep: "Terraform", OpenTofu: "Terraform", "Argo CD": "Kubernetes", Helm: "Kubernetes", Ceph: "", Prometheus: "Grafana", OpenTelemetry: "Grafana", Backstage: "CI/CD", "GitHub Actions": "CI/CD", "Azure DevOps": "CI/CD",
  Go: "Python", "C++": "C#", Kotlin: "Java", PHP: "Django", Laravel: "Django", Yii2: "Django", Angular: "React", Vue: "React", "React Native": "React", HTMX: "React", Cypress: "Playwright", OpenAPI: "REST APIs", Microservices: "Kubernetes",
  "SQL Server": "PostgreSQL", BigQuery: "PostgreSQL", Snowflake: "PostgreSQL", Databricks: "PostgreSQL", "Microsoft Fabric": "PostgreSQL", Supabase: "PostgreSQL", dbt: "PostgreSQL", ClickHouse: "Elasticsearch", Trino: "Elasticsearch", "Vector databases": "Elasticsearch", Redis: "MongoDB", "Graph databases": "MongoDB",
  RabbitMQ: "Kafka", Redpanda: "Kafka", "Event-driven architecture": "Kafka", Spark: "Kafka", Airflow: "Python", "Apache Iceberg": "Amazon S3", pandas: "Python", "scikit-learn": "Python", Cloudflare: "AWS Lambda",
  RAG: "AI agents", MCP: "Claude Code", LlamaIndex: "AI agents", "Semantic Kernel": "AI agents", "Google ADK": "AI agents", "Claude Agent SDK": "Claude Code", n8n: "AI agents", Temporal: "AI agents", vLLM: "Groq", PyTorch: "TensorFlow", "Fine-tuning": "Machine learning", "Hugging Face": "Machine learning",
};

export const placesOf = (tech: string) => ORDER.filter((k) => covers(PLACES[k].tech, SAME[tech] ?? tech));
/* A name on the NEAR list is its own product: "AWS Bedrock" is not covered by knowing AWS. */
export const isKnown = (tech: string) => !Object.hasOwn(NEAR, tech) && covers(everything, SAME[tech] ?? tech);
export function matchAsks(asks: string[] = []): Match {
  const show = (name: string): Used => {
    const places = placesOf(name).map((k) => SHORT[k] ?? PLACES[k].name);
    return { name, places, note: techIn(name).some((t) => middling.includes(t)) && !places.length ? "Working knowledge" : "In my toolkit" };
  };
  const rest = asks.filter((a) => !isKnown(a));
  return {
    used: asks.filter(isKnown).map(show), testing: rest.filter((a) => TESTING.includes(a)),
    fresh: rest.filter((a) => !TESTING.includes(a)).map((name) => ({ name, near: NEAR[name] && isKnown(NEAR[name]) ? NEAR[name] : "" })),
  };
}

/* The Skills page: what the ad asks for comes first in its group, then the CV's core skills for that job, and the groups it asks most of come first. Only skills I have.
   A skill the ad names that I do not have is left out here and shown in the private overview instead. */
const MOST = 6;
export function skillsFor(asks: string[] = [], soft: string[] = [], core: string[] = []): SkillRow[] {
  if (!asks.length && !soft.length) return [...skillRows, softRow];
  const known = asks.filter((a) => isKnown(a) || TESTING.includes(a));
  const rows = skillRows.map((r) => {
    const own = r.name === "AI" ? [...r.skills, ...TESTING] : r.skills;
    const asked = known.filter((a) => own.includes(a)), first = [...new Set([...asked, ...core.filter((s) => own.includes(s))])];
    return { ...r, asked: asked.length, skills: [...first, ...r.skills.filter((s) => !first.includes(s))].slice(0, Math.max(MOST, asked.length)) };
  });
  return [...rows.sort((a, b) => b.asked - a.asked).map(({ asked: _, ...r }) => r), { ...softRow, skills: soft.length ? soft : softRow.skills }];
}
/* Names in an ad that would have no row on the Skills page. Must stay empty. */
export const homeless = (asks: string[]) => asks.filter((a) => isKnown(a) && !skillRows.some((r) => r.skills.includes(a)));
