import type { Engine as EngineData } from "@/lib/content";

/* How an agent engine works, from top to bottom. The line is the run itself: it splits where agents
   work side by side, turns back where work is returned, and stops where a person decides. */
export function Engine({ data }: { data: EngineData }) {
  return (
    <section className="engine">
      <header>
        <p className="engine-status">{data.status}</p>
        <h3>{data.title}</h3>
        <p className="engine-lead">{data.lead}</p>
      </header>
      <ol className="engine-run">
        {data.steps.map((s, i) => (
          <li key={s.title} data-who={s.who} data-shape={s.shape}>
            <svg className="engine-line" viewBox="0 0 64 100" preserveAspectRatio="none" aria-hidden>
              {s.shape === "split"
                ? <><path d="M32 0C32 14 8 10 8 26V74C8 90 32 86 32 100" /><path d="M32 0V100" /><path d="M32 0C32 14 56 10 56 26V74C56 90 32 86 32 100" /></>
                : <path d="M32 0V100" />}
              {/* Work returned from the next step to this one */}
              {data.steps[i + 1]?.shape === "back" && <path className="engine-back" d="M32 100C86 96 86 4 32 0" />}
            </svg>
            <span className="engine-dot" aria-hidden />
            <div>
              <p className="engine-who">{s.who}{s.note && <em>{s.note}</em>}</p>
              <h4>{s.title}</h4>
              <p>{s.text}</p>
            </div>
          </li>
        ))}
      </ol>
      <div className="engine-why">
        <h4>{data.why.title}</h4>
        <dl>{data.why.items.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      </div>
    </section>
  );
}
