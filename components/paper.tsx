import { person } from "@/lib/content";
import { LETTER, type Cv, type CvItem } from "@/lib/cv";

const bare = (u: string) => u.replace(/^https?:\/\//, "");
function Head({ headline, link }: { headline: string; link: string }) {
  return (
    <header>
      <h1>Elias Luzwehimana</h1>
      <p className="p-line">{headline}</p>
      <p>Stockholm, Sweden | <a href={`mailto:${person.email}`}>{person.email}</a> | <a href={person.phoneHref}>{person.phone}</a></p>
      <p><a href={person.linkedin}>LinkedIn</a> | <a href={link}>Portfolio</a> | <a href={person.github}>GitHub</a></p>
    </header>
  );
}
const Foot = ({ link }: { link: string }) => <footer><em>The full story:</em> <a href={link}>{bare(link)}</a></footer>;

/* Everything stays in normal flow, with no positioned elements: PDF text then comes out in reading order. */
function Item({ x }: { x: CvItem }) {
  return (
    <section className="p-item">
      <h3><span><b>{x.title}</b> | {x.href ? <a href={x.href}>{x.where}, {bare(x.href)}</a> : x.where}</span> <span className="p-when">{x.place ? `${x.place} · ` : ""}{x.period}</span></h3>
      {x.bullets.map((b) => <p key={b} className="p-bullet">• {b}</p>)}
      {x.tech.length > 0 && <p className="p-tech">Technologies: {x.tech.join(", ")}</p>}
    </section>
  );
}
export function Resume({ cv }: { cv: Cv }) {
  return (
    <article className="paper">
      <Head headline={cv.headline} link={cv.link} />
      <h2>Summary</h2><p className="p-summary">{cv.summary}</p>
      <h2>Experience</h2>{cv.jobs.map((x) => <Item key={x.key} x={x} />)}
      <h2>Projects</h2>{cv.projects.map((x) => <Item key={x.key} x={x} />)}
      <h2>Education</h2>{cv.studies.map((x) => <Item key={x.key} x={x} />)}
      <h2>Skills</h2>
      <p>{cv.skills.join(", ")}</p>
      {cv.learning.length > 0 && <p>Learning now: {cv.learning.join(", ")}</p>}
      <p>Languages: English and Swedish</p>
      <Foot link={cv.link} />
    </article>
  );
}
export function Cover({ link }: { link: string }) {
  return (
    <article className="paper paper-letter">
      <Head headline="Senior & Product Engineer · AI" link={link} />
      <div className="p-letter">
        <h2>{LETTER.title}</h2>
        <p className="p-lead">{LETTER.lead}</p>
        {LETTER.body.map((p) => <p key={p}>{p}</p>)}
        <p className="p-sign">Elias</p>
      </div>
      <Foot link={link} />
    </article>
  );
}
