import { person } from "@/lib/content";
import { LETTER, type Cv, type CvItem } from "@/lib/cv";

const bare = (u: string) => u.replace(/^https?:\/\//, "");
const Bar = () => <span className="p-bar"> | </span>;
function Head({ link }: { link: string }) {
  return (
    <header>
      <h1>Elias Luzwehimana</h1>
      <p className="p-line">Senior &amp; Product Engineer · AI</p>
      <p>Stockholm, Sweden<Bar />{person.email}<Bar />{person.phone}</p>
      <p><a href={person.linkedin}>LinkedIn</a><Bar /><a href={link}>Portfolio</a><Bar /><a href={person.github}>GitHub</a></p>
    </header>
  );
}
const Foot = ({ link }: { link: string }) => <footer><em>The full story:</em> <a href={link}>{bare(link)}</a></footer>;

/* Everything stays in normal flow, with no positioned elements: PDF text then comes out in reading order. */
function Item({ x }: { x: CvItem }) {
  return (
    <section className="p-item">
      <h3><span><b>{x.title}</b><Bar />{x.href ? <a href={x.href}>{bare(x.href)}</a> : x.where}</span> <span className="p-when"><em>{x.place ?? x.where}</em> {x.period}</span></h3>
      {x.bullets.map((b) => <p key={b} className="p-bullet"><i>•</i> <span>{b}</span></p>)}
      <p className="p-tech"><b>Technologies:</b> {x.tech.join(", ")}</p>
    </section>
  );
}
const STATS = [["1B+", "data records on systems", "I led at Telia"], ["50+", "customers on Vornify,", "built from zero"], ["5+", "years shipping", "production software"]];
export function Resume({ cv }: { cv: Cv }) {
  return (
    <article className="paper">
      <Head link={cv.link} />
      <h2>Summary</h2>
      <p className="p-summary">I build products end to end and own the outcome.</p>
      <div className="p-stats">{STATS.map(([n, a, b]) => <p key={n}><b>{n}</b> <span>{a}<br />{b}</span></p>)}</div>
      <h2>Experience</h2>{cv.jobs.map((x) => <Item key={x.key} x={x} />)}
      <h2>Projects</h2>{cv.projects.map((x) => <Item key={x.key} x={x} />)}
      <h2>Education</h2>
      <section className="p-item"><h3><span><b>KTH Royal Institute of Technology</b><Bar />Computer Science, AI &amp; Machine Learning focus</span> <span className="p-when">2023 – 2025</span></h3><p>Studied alongside full-time engineering work.</p></section>
      <section className="p-item"><h3><span><b>Swedish Defence University</b><Bar />Security Protection Training, Certificate</span> <span className="p-when">Jun 2025</span></h3><p>Foundational training from Försvarshögskolan and MSB, to work with highly sensitive data at Telia.</p></section>
      <h2>Skills</h2>
      {cv.skills.map(([name, list]) => <p key={name} className="p-skill"><b>{name}</b> <span>{list.join(", ")}</span></p>)}
      <Foot link={cv.link} />
    </article>
  );
}
export function Cover({ link }: { link: string }) {
  return (
    <article className="paper paper-letter">
      <Head link={link} />
      <div className="p-letter">
        <h2>{LETTER.title}</h2>
        <p className="p-lead">{LETTER.lead}</p>
        {LETTER.body.map((p) => <p key={p}>{p}</p>)}
        <p className="p-sign">Elias</p>
        <p className="p-name">Elias Luzwehimana · Stockholm</p>
      </div>
      <Foot link={link} />
    </article>
  );
}
