import type { Metadata } from "next";
import { isSignedIn } from "@/lib/work/auth";
import { list, snapshot } from "@/lib/work/store";
import type { CalEvent, Contact, EmailLead, Job, Platform, Snapshot, Version } from "@/lib/work/types";
import { Login } from "@/components/work/login";
import { Tracker } from "@/components/work/tracker";
import "./work.css";

export const metadata: Metadata = { title: "Work — Elias", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function WorkPage() {
  if (!(await isSignedIn())) return <div className="work"><Login /></div>;
  let jobs: Job[] = [], contacts: Contact[] = [], emails: EmailLead[] = [], platforms: Platform[] = [], events: CalEvent[] = [], stats: Snapshot[] = [], versions: Version[] = [], error = "";
  try {
    [jobs, contacts, emails, platforms, events, versions] = (await Promise.all([list("jobs"), list("contacts"), list("emails"), list("platforms"), list("events"), list("versions")])) as unknown as [Job[], Contact[], EmailLead[], Platform[], CalEvent[], Version[]];
    // Every visit records today's counts, so the trendlines grow by one point per day.
    await snapshot({ jobs, contacts, emails }).catch((e) => console.error(e));
    stats = (await list("stats")) as unknown as Snapshot[];
  } catch (e) { console.error(e); error = "Could not reach the database. Check MONGODB_URI and Atlas network access."; }
  return <div className="work"><Tracker jobs={jobs} contacts={contacts} emails={emails} platforms={platforms} events={events} stats={stats} versions={versions} loadError={error} /></div>;
}
