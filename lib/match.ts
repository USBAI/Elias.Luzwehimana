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
const middling = ["Java", "Spring Boot", "Kafka", "Elasticsearch", "AWS", "Azure", "Terraform"];
const everything: string[] = [...Object.values(PLACES).flatMap((p) => [...p.tech] as string[]), ...KNOWN];

/* For something new: the nearest thing in the record. Only names that are in the record may stand on the right. */
const NEAR: Record<string, string> = {
  "Google Cloud": "AWS", "Azure AI Foundry": "Claude API", "AWS Bedrock": "AWS", Bicep: "Terraform", OpenTofu: "Terraform", "Argo CD": "Kubernetes", Helm: "Kubernetes", Ceph: "", Prometheus: "Grafana", OpenTelemetry: "Grafana", Backstage: "CI/CD", "GitHub Actions": "CI/CD", "Azure DevOps": "CI/CD",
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

/* The Skills page joins names on one line ("Java / Spring Boot"). For the private overview: which words in an ad each line answers. */
const LINES: Record<string, string[]> = {
  "AI/ML integration": ["LLMs", "AI agents", "Machine learning", "Claude API"], "TensorFlow / OpenAI APIs": ["TensorFlow", "OpenAI"], "Team leadership": ["Leadership"], "Agile / Scrum": ["Agile"], "System architecture": ["System architecture"], "Client relations": ["Client relations"],
  "React.js & Next.js": ["React", "Next.js"], "TypeScript / JavaScript": ["TypeScript", "JavaScript"], "Tailwind CSS": ["Tailwind CSS"], "HTML5 & CSS3": ["HTML", "CSS"], "Figma (UI/UX)": ["Figma"],
  "Node.js / Express.js": ["Node.js", "Express.js"], "Python / Django / FastAPI": ["Python", "Django", "FastAPI"], GraphQL: ["GraphQL"], "REST API design": ["REST APIs"], "C# / .NET": ["C#", ".NET", "ASP.NET Core"], "Java / Spring Boot": ["Java", "Spring Boot"], "Apache Kafka": ["Kafka"],
  "AWS (Lambda, S3, RDS, EC2)": ["AWS", "AWS Lambda", "Amazon S3"], "Microsoft Azure": ["Azure"], "PostgreSQL / MongoDB": ["PostgreSQL", "MongoDB", "SQL"], "Elasticsearch / OpenSearch": ["Elasticsearch", "OpenSearch"], Firebase: ["Firebase"], Grafana: ["Grafana"],
  "Docker & Kubernetes": ["Docker", "Kubernetes"], "CI/CD pipelines": ["CI/CD", "DevOps"], "Git & GitHub": ["Git"], Terraform: ["Terraform"], "AWS CloudFormation": ["AWS CloudFormation"],
};
export const inAd = (line: string, wanted: string[]) => (LINES[line] ?? []).some((w) => wanted.includes(w));
