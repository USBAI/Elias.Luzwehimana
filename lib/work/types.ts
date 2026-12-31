import { checkVersion } from "@/lib/record";

/* Collections: roles to apply for, people contacted, collected emails for cold outreach, the platforms used to find roles,
   interview prep (one per role), calendar events, and one stats snapshot per day (the trendlines). */
export const COLLECTIONS = ["jobs", "contacts", "emails", "platforms", "prep", "events", "stats", "signals", "market", "versions"] as const;
export type Col = (typeof COLLECTIONS)[number];
export const isCol = (v: string): v is Col => (COLLECTIONS as readonly string[]).includes(v);

type Base = { id: string; createdAt: string; updatedAt: string };

export const STATUSES = ["saved", "ready", "human", "applied", "interview", "offer", "rejected"] as const;
export type Status = (typeof STATUSES)[number];
export const STATUS_LABEL: Record<Status, string> = { saved: "To apply", ready: "Ready to send", human: "Needs you", applied: "Applied", interview: "Interview", offer: "Offer", rejected: "Closed" };
/* Priority: 1 founding engineer, 2 product or platform engineer, 3 everything else. Empty means "decide from the title". */
export const TIERS = ["1", "2", "3"] as const;
export type Tier = (typeof TIERS)[number];
export const TIER_LABEL: Record<Tier, string> = { "1": "Founding", "2": "Product / Platform", "3": "Other roles" };
export const tierOf = (job: Record<string, string | undefined>): Tier =>
  (TIERS as readonly string[]).includes(job.tier ?? "") ? (job.tier as Tier)
    : /founding|first engineer|founder/i.test(job.role ?? "") ? "1"
    : /product|platform/i.test(job.role ?? "") ? "2" : "3";
export type JobInput = { company: string; role: string; url: string; location: string; source: string; salary: string; tier: string; status: Status; postedAt: string; appliedAt: string; nextStep: string; nextDate: string; notes: string; steps: string };
export type Job = Base & JobInput;

export const CONTACT_STATUSES = ["todo", "sent", "replied", "call", "closed"] as const;
export type ContactStatus = (typeof CONTACT_STATUSES)[number];
export const CONTACT_LABEL: Record<ContactStatus, string> = { todo: "To contact", sent: "Sent", replied: "Replied", call: "Call booked", closed: "Closed" };
export const CHANNELS = ["LinkedIn", "Email", "Other"] as const;
export type ContactInput = { name: string; company: string; title: string; channel: string; handle: string; about: string; status: ContactStatus; sentAt: string; nextStep: string; nextDate: string; notes: string };
export type Contact = Base & ContactInput;

/* Collected emails for cold outreach: founders, CTOs and hiring managers found outside a job ad. Same steps as People. */
export type EmailInput = { email: string; name: string; company: string; title: string; source: string; about: string; status: ContactStatus; sentAt: string; nextStep: string; nextDate: string; notes: string };
export type EmailLead = Base & EmailInput;

export const PLATFORM_STATUSES = ["todo", "account", "ready", "active"] as const;
export type PlatformStatus = (typeof PLATFORM_STATUSES)[number];
export const PLATFORM_LABEL: Record<PlatformStatus, string> = { todo: "No account yet", account: "Account created", ready: "Profile complete", active: "Checking weekly" };
export type PlatformInput = { name: string; url: string; focus: string; why: string; status: PlatformStatus; notes: string };
export type Platform = Base & PlatformInput;

/* Interview prep: one document per role, linked by jobId. Each section is free text. */
export const PREP_SECTIONS = [
  { key: "application", label: "Your application", hint: "Every question on the form and what you answered. Read it again before the interview." },
  { key: "company", label: "The company", hint: "What they build, who pays for it, funding, recent news, tech stack." },
  { key: "role", label: "The role", hint: "What the ad asks for, and where your experience matches it." },
  { key: "people", label: "Who you meet", hint: "Names, titles, background, what they care about." },
  { key: "pitch", label: "Your pitch", hint: "Two minutes: who you are, why this company, why now." },
  { key: "questions", label: "Likely questions", hint: "Write “Q: the question”, then your answer as bullets." },
  { key: "ask", label: "Questions to ask them", hint: "Five good ones. Team, product, how success is measured." },
  { key: "logistics", label: "Logistics", hint: "Meeting link, address, who to call, what to have open." },
  { key: "after", label: "After the interview", hint: "What was said, what went well, the follow-up." },
] as const;
export type PrepKey = (typeof PREP_SECTIONS)[number]["key"];
export type PrepInput = { jobId: string; when: string; format: string; checklist: string } & Record<PrepKey, string>;
export type Prep = Base & PrepInput;

/* Calendar: your own entries. Next steps, applications and messages from the other lists show up next to them automatically. */
export const EVENT_KINDS = ["interview", "call", "deadline", "task", "personal"] as const;
export type EventKind = (typeof EVENT_KINDS)[number];
export const EVENT_LABEL: Record<EventKind, string> = { interview: "Interview", call: "Call", deadline: "Deadline", task: "Task", personal: "Personal" };
/* Booked: the time is agreed. Pending: proposed or waiting for an answer, not confirmed yet. */
export const EVENT_STATES = ["booked", "pending"] as const;
export type EventState = (typeof EVENT_STATES)[number];
export const EVENT_STATE_LABEL: Record<EventState, string> = { booked: "Booked", pending: "Not confirmed" };
export type EventInput = { title: string; date: string; start: string; end: string; kind: EventKind; state: EventState; link: string; jobId: string; notes: string };
export type CalEvent = Base & EventInput;

/* Interview roadmap: up to five steps per role, stored on the role as JSON in "steps". */
export const STEP_STATES = ["done", "next", "todo", "missed"] as const;
export type StepState = (typeof STEP_STATES)[number];
/* rating: your own prediction of how the step went, 1 (poor) to 5 (great); 0 = not rated yet. note: what you think went well or not. */
export type Step = { name: string; state: StepState; date: string; rating: number; note: string };
export const RATING_LABEL = ["Not rated", "Poor", "Weak", "OK", "Good", "Great"];
export const DEFAULT_STEPS = ["Screening", "Interview", "Technical", "Final", "Offer"];
export const parseSteps = (raw?: string): Step[] => {
  try { const a = JSON.parse(raw || "[]"); if (Array.isArray(a) && a.length) return a.slice(0, 5).map((x) => ({ name: String(x.name || "Step"), state: (STEP_STATES as readonly string[]).includes(x.state) ? x.state : "todo", date: String(x.date || ""), rating: Math.max(0, Math.min(5, Math.round(Number(x.rating) || 0))), note: String(x.note || "").slice(0, 300) })); } catch {}
  return DEFAULT_STEPS.map((name, i) => ({ name, state: i === 0 ? "next" : "todo", date: "", rating: 0, note: "" }));
};

/* Clarge research: demand signals from LinkedIn. Each one is a Scandinavian business asking for work that can be done
   from a laptop as a paid service (contract, freelance, project), not a hire. Grouped by service to see what sells. */
export const SERVICES = [
  { key: "ai", label: "AI & automation", hint: "Chatbots, AI agents, workflow automation (Make, Zapier, n8n, Power Automate)", price: "3 000–5 000 kr" },
  { key: "web", label: "Websites & webshops", hint: "WordPress, Shopify, Webflow, Wix: build, fix, speed, updates", price: "2 000–5 000 kr" },
  { key: "integration", label: "Integrations & APIs", hint: "Connect systems: ERP, webshop, accounting, CRM, payments", price: "3 000–5 000 kr" },
  { key: "data", label: "Data & reporting", hint: "Excel, Power BI, Looker, dashboards, data cleanup", price: "2 000–4 000 kr" },
  { key: "crm", label: "CRM & sales tools", hint: "HubSpot, Pipedrive, Salesforce, Lime: setup, cleanup, automation", price: "2 000–4 000 kr" },
  { key: "it", label: "Microsoft 365 & IT setup", hint: "M365, Google Workspace, SharePoint, Teams, email, devices", price: "1 000–3 000 kr" },
  { key: "marketing", label: "Tracking, SEO & ads tech", hint: "GA4, Tag Manager, SEO audits, Google/Meta ads setup", price: "1 500–4 000 kr" },
  { key: "cloud", label: "Cloud & hosting", hint: "AWS, Azure, domains, hosting moves, backups, DevOps", price: "3 000–5 000 kr" },
  { key: "security", label: "Security & GDPR", hint: "Access reviews, MFA, GDPR checks, policies", price: "2 000–5 000 kr" },
  { key: "apps", label: "Apps & internal tools", hint: "Small internal tools, prototypes, no-code apps", price: "3 000–5 000 kr" },
  { key: "other", label: "Other", hint: "Anything else that can be done from a laptop", price: "" },
] as const;
export type ServiceKey = (typeof SERVICES)[number]["key"];
export const SERVICE_KEYS = SERVICES.map((s) => s.key) as unknown as readonly ServiceKey[];
export const COUNTRIES = ["SE", "NO", "DK", "FI"] as const;
export const COUNTRY_LABEL: Record<(typeof COUNTRIES)[number], string> = { SE: "Sweden", NO: "Norway", DK: "Denmark", FI: "Finland" };
export const SIGNAL_KINDS = ["pain", "request", "post", "job"] as const;
/* What a business says is hard. Each problem points at a service that fixes it. */
export const PAINS = [
  { key: "admin", label: "Manual admin & double entry", service: "integration", idea: "Sync between the tools you already use, so nothing is typed twice", price: "990–2 490 kr/mån" },
  { key: "invoicing", label: "Invoicing, bookkeeping & cash flow", service: "integration", idea: "Invoice and payment-reminder autopilot on Fortnox or Visma", price: "490–1 490 kr/mån" },
  { key: "customers", label: "Getting new customers", service: "marketing", idea: "Local lead engine: Google profile, reviews and follow-up on autopilot", price: "990–2 990 kr/mån" },
  { key: "website", label: "Website not bringing business", service: "web", idea: "Website as a subscription, with leads tracked and reported", price: "490–1 990 kr/mån" },
  { key: "service", label: "Customer service & missed calls", service: "ai", idea: "AI receptionist that answers calls, mail and chat", price: "990–2 990 kr/mån" },
  { key: "booking", label: "Booking, scheduling & no-shows", service: "web", idea: "Booking with SMS reminders and deposits", price: "390–990 kr/mån" },
  { key: "overview", label: "No overview of numbers", service: "data", idea: "Live dashboard of the numbers that matter, from Fortnox and the bank", price: "690–1 990 kr/mån" },
  { key: "systems", label: "Systems that don't talk", service: "integration", idea: "Integration hub for small-business tools", price: "990–2 990 kr/mån" },
  { key: "followup", label: "Sales follow-up & quotes", service: "crm", idea: "Quotes and follow-ups that never get forgotten", price: "490–1 490 kr/mån" },
  { key: "ai", label: "Unsure how to use AI", service: "ai", idea: "AI assistant set up on the company's own documents", price: "990–2 990 kr/mån" },
  { key: "it", label: "IT problems & Microsoft 365", service: "it", idea: "Managed Microsoft 365 for small teams", price: "149–299 kr/user/mån" },
  { key: "security", label: "Security, phishing & GDPR", service: "security", idea: "Security baseline and phishing training for small teams", price: "99–249 kr/user/mån" },
  { key: "time", label: "No time, owner does everything", service: "ai", idea: "AI back-office assistant for owners who do everything", price: "990–2 490 kr/mån" },
  { key: "other", label: "Other", service: "other", idea: "", price: "" },
] as const;
export const PAIN_KEYS = PAINS.map((p) => p.key);
export const CONTRACTS = ["freelance", "contract", "part-time", "project", "unknown"] as const;
/* Lead status: what you have done with the business behind the signal. */
export const LEAD_STATUSES = ["new", "contacted", "replied", "customer", "skip"] as const;
export type LeadStatus = (typeof LEAD_STATUSES)[number];
export const LEAD_LABEL: Record<LeadStatus, string> = { new: "New", contacted: "Contacted", replied: "Replied", customer: "Customer", skip: "Skip" };
export const REMOTE = ["yes", "no", "unknown"] as const;
export type SignalInput = { title: string; company: string; country: string; city: string; service: ServiceKey; kind: string; contract: string; source: string; url: string; budget: string; remote: string; pain: string; postedAt: string; contact: string; contactUrl: string; size: string; status: LeadStatus; notes: string };
export type Signal = Base & SignalInput;
/* Market snapshot: how many open assignments a platform shows for a skill on a given day. One row per skill per day. */
export type MarketInput = { date: string; source: string; keyword: string; area: string; count: string; remote: string };
export type Market = Base & MarketInput;

/* Versions: the portfolio, CV and cover letter prepared for one company. "data" holds the edits as JSON (see lib/record.ts),
   "gaps" what the ad asks for that the record does not cover, one per line. "slug" is the public id and is set by the server. */
export const VERSION_STATUSES = ["draft", "ready", "withdrawn"] as const;
export type VersionStatus = (typeof VERSION_STATUSES)[number];
export const VERSION_LABEL: Record<VersionStatus, string> = { draft: "Draft", ready: "Ready to send", withdrawn: "Withdrawn" };
export const GROUPS = ["software", "fullstack", "ai"] as const;
export const GROUP_LABEL: Record<(typeof GROUPS)[number], string> = { software: "Software, product, platform", fullstack: "Fullstack", ai: "AI, agentic, ML" };
export type VersionInput = { company: string; role: string; group: (typeof GROUPS)[number]; jobId: string; adUrl: string; ad: string; data: string; gaps: string; status: VersionStatus };
export type Version = Base & VersionInput & { slug: string };

/* Stats: one document per day with the count of every list by status, stored as JSON. */
export type Snapshot = { date: string; counts: string };
export type Counts = Record<"jobs" | "contacts" | "emails", Record<string, number>>;

const text = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const date = (v: unknown) => (typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : "");
const link = (v: unknown) => { const u = text(v, 600); return !u || /^https?:\/\//i.test(u) || u.includes("@") ? u : `https://${u}`; };
const time = (v: unknown) => (typeof v === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(v) ? v : "");
const oneOf = <T extends string>(list: readonly T[], v: unknown, fallback: T) => (list.includes(v as T) ? (v as T) : fallback);

type Field = (v: unknown) => string;
const SHAPES: Record<Col, { fields: Record<string, Field>; required: string[] }> = {
  jobs: {
    required: ["company", "role"],
    fields: {
      company: (v) => text(v, 120), role: (v) => text(v, 160), url: link, location: (v) => text(v, 120), source: (v) => text(v, 80), salary: (v) => text(v, 80), tier: (v) => oneOf(["", ...TIERS], v, ""),
      status: (v) => oneOf(STATUSES, v, "saved"), postedAt: date, appliedAt: date, nextStep: (v) => text(v, 200), nextDate: date, notes: (v) => text(v, 6000), steps: (v) => text(v, 2000),
    },
  },
  contacts: {
    required: ["name"],
    fields: {
      name: (v) => text(v, 120), company: (v) => text(v, 120), title: (v) => text(v, 160), channel: (v) => oneOf(CHANNELS, v, "LinkedIn"), handle: link, about: (v) => text(v, 200),
      status: (v) => oneOf(CONTACT_STATUSES, v, "todo"), sentAt: date, nextStep: (v) => text(v, 200), nextDate: date, notes: (v) => text(v, 6000),
    },
  },
  emails: {
    required: ["email"],
    fields: {
      email: (v) => text(v, 200).toLowerCase(), name: (v) => text(v, 120), company: (v) => text(v, 120), title: (v) => text(v, 160), source: link, about: (v) => text(v, 200),
      status: (v) => oneOf(CONTACT_STATUSES, v, "todo"), sentAt: date, nextStep: (v) => text(v, 200), nextDate: date, notes: (v) => text(v, 6000),
    },
  },
  platforms: {
    required: ["name"],
    fields: {
      name: (v) => text(v, 120), url: link, focus: (v) => text(v, 120), why: (v) => text(v, 400), status: (v) => oneOf(PLATFORM_STATUSES, v, "todo"), notes: (v) => text(v, 3000),
    },
  },
  prep: {
    required: ["jobId"],
    fields: {
      jobId: (v) => text(v, 40), when: (v) => text(v, 120), format: (v) => text(v, 160), checklist: (v) => text(v, 4000),
      ...Object.fromEntries(PREP_SECTIONS.map((s) => [s.key, (v: unknown) => text(v, 20000)])),
    },
  },
  events: {
    required: ["title", "date"],
    fields: {
      title: (v) => text(v, 160), date, start: time, end: time, kind: (v) => oneOf(EVENT_KINDS, v, "task"), state: (v) => oneOf(EVENT_STATES, v, "booked"), link, jobId: (v) => text(v, 40), notes: (v) => text(v, 3000),
    },
  },
  stats: {
    required: ["date"],
    fields: { date, counts: (v) => text(v, 4000) },
  },
  versions: {
    required: ["company", "role"],
    fields: {
      company: (v) => text(v, 120), role: (v) => text(v, 160), group: (v) => oneOf(GROUPS, v, "software"), jobId: (v) => text(v, 40), adUrl: link, ad: (v) => text(v, 20000),
      data: (v) => (typeof v === "string" ? v : JSON.stringify(v ?? {})), gaps: (v) => text(v, 4000), status: (v) => oneOf(VERSION_STATUSES, v, "draft"),
    },
  },
  market: {
    required: ["keyword"],
    fields: {
      date: date, source: (v) => text(v, 60), keyword: (v) => text(v, 80), area: (v) => oneOf(SERVICE_KEYS, v, "other"),
      count: (v) => text(v, 10), remote: (v) => text(v, 10),
    },
  },
  signals: {
    required: ["title"],
    fields: {
      title: (v) => text(v, 200), company: (v) => text(v, 120), country: (v) => oneOf(["", ...COUNTRIES], v, ""), city: (v) => text(v, 80),
      service: (v) => oneOf(SERVICE_KEYS, v, "other"), kind: (v) => oneOf(SIGNAL_KINDS, v, "request"), contract: (v) => oneOf(CONTRACTS, v, "unknown"),
      source: (v) => text(v, 60), url: link, budget: (v) => text(v, 40), remote: (v) => oneOf(REMOTE, v, "unknown"), pain: (v) => oneOf(["", ...PAIN_KEYS], v, ""), postedAt: date, contact: (v) => text(v, 120), contactUrl: link, size: (v) => text(v, 40),
      status: (v) => oneOf(LEAD_STATUSES, v, "new"), notes: (v) => text(v, 3000),
    },
  },
};

/* Only known fields, trimmed and length-limited, ever reach the database. */
export function clean(col: Col, body: unknown, partial = false): { data: Record<string, string>; error?: string } {
  const src = body && typeof body === "object" ? (body as Record<string, unknown>) : {};
  const { fields, required } = SHAPES[col];
  const data: Record<string, string> = {};
  for (const [key, fn] of Object.entries(fields)) if (!partial || key in src) data[key] = fn(src[key]);
  // A version may only say what the master record says.
  if (col === "versions" && "data" in data) {
    let parsed: unknown;
    try { parsed = JSON.parse(data.data); } catch { return { data, error: "\"data\" must be JSON." }; }
    const errors = checkVersion(parsed);
    if (errors.length) return { data, error: errors.join(" ") };
  }
  const missing = required.find((k) => (!partial || k in data) && !data[k]);
  return missing ? { data, error: `"${missing}" is required.` } : { data };
}

/* The starting list of places to look for roles. Added once, when the list is empty. */
export const DEFAULT_PLATFORMS: PlatformInput[] = [
  { name: "LinkedIn Jobs", url: "https://www.linkedin.com/jobs/", focus: "Everything · recruiters", why: "Where recruiters search and message. Set job alerts for Founding, Lead and Senior Engineer in Stockholm and remote, and turn on Open to work.", status: "ready", notes: "" },
  { name: "The Hub", url: "https://thehub.io/jobs/location/sweden/stockholm", focus: "Nordic startups", why: "The Nordic startup board. Stockholm AI companies post here, including founding and product engineer roles.", status: "todo", notes: "" },
  { name: "Wellfound", url: "https://wellfound.com/location/sweden", focus: "Startups · equity shown", why: "The largest startup job board, with salary and equity listed. Use it for Sweden and for remote roles.", status: "todo", notes: "" },
  { name: "Y Combinator · Work at a Startup", url: "https://www.workatastartup.com/", focus: "YC startups · remote", why: "One profile reaches every YC company that is hiring. Many founding engineer roles, a good share of them remote.", status: "todo", notes: "" },
  { name: "Demando", url: "https://demando.se/", focus: "Sweden · companies apply to you", why: "Swedish tech marketplace where companies contact you with the salary up front. Low effort once the profile is done.", status: "todo", notes: "" },
  { name: "ai-jobs.net", url: "https://ai-jobs.net/", focus: "AI roles only", why: "A board only for AI and ML roles. Good for finding AI companies you have not heard of.", status: "todo", notes: "" },
  { name: "Company career pages", url: "", focus: "Direct · Stockholm AI", why: "Apply straight on the career page of the companies you want most, and message someone on the team the same day. Track each one under Roles and People.", status: "todo", notes: "Start list: Lovable, Tandem Health, evroc, Tendium." },
  { name: "Hacker News · Who is hiring", url: "https://news.ycombinator.com/jobs", focus: "Monthly thread · founders", why: "Founders post directly in the monthly thread, so replies go to a decision maker. Check it at the start of each month.", status: "todo", notes: "" },
  { name: "Arbetsförmedlingen · Platsbanken", url: "https://arbetsformedlingen.se/platsbanken", focus: "Required from 19 Dec", why: "You have to be registered here for a-kassa and report the roles you apply for each month. This tracker is your record.", status: "todo", notes: "Register on 19 December, the first unemployed day." },
];
