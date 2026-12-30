"use client";
import { memo, useEffect, useRef, useState } from "react";
import { moments, type Moment } from "@/lib/moments";

/* How far a photo grows when it is picked up, so that every photo ends up about as large. */
const grown = (m: Moment, width: number, wide: number, tall: number) => (m.ratio > 1.2 ? wide : tall * Math.min(1, m.ratio / 0.75)) / width;

/* Photos dealt onto a table. Nothing to do and nothing to wait for: they land in about a second,
   lean towards the pointer, and one that is tapped comes up close. */
/* eslint-disable @next/next/no-img-element */
export const Album = memo(function Album({ active, near, style }: { active: boolean; near: boolean; style?: React.CSSProperties }) {
  const [up, setUp] = useState<string | null>(null);
  const table = useRef<HTMLDivElement>(null);

  /* The photos load when a nearby page is read, not with the first page. */
  const [load, setLoad] = useState(false);
  useEffect(() => { if (near) setLoad(true); }, [near]);
  useEffect(() => { if (!active) setUp(null); }, [active]);
  useEffect(() => {
    if (!active || !up) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setUp(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, up]);
  useEffect(() => {
    const el = table.current;
    if (!active || !el || !matchMedia("(hover:hover) and (prefers-reduced-motion:no-preference)").matches) return;
    let frame = 0;
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        el.style.setProperty("--px", (e.clientX / innerWidth - 0.5).toFixed(3));
        el.style.setProperty("--py", (e.clientY / innerHeight - 0.5).toFixed(3));
      });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => { cancelAnimationFrame(frame); window.removeEventListener("pointermove", onMove); };
  }, [active]);

  return (
    <article className="item item-page item-album" aria-label="Photos" style={style} aria-hidden={!active} inert={!active} data-up={up !== null}>
      <div className="table" ref={table}>
        {moments.map((m, i) => (
          <button
            key={m.id} className="print" data-id={m.id} data-up={up === m.id} aria-pressed={up === m.id} aria-label={m.alt}
            onClick={() => setUp((u) => (u === m.id ? null : m.id))}
            style={{
              "--wx": m.wide[0], "--wy": m.wide[1], "--ww": m.wide[2], "--wr": `${m.wide[3]}deg`, "--ws": grown(m, m.wide[2], 88, 58).toFixed(3),
              "--tx": m.tall[0], "--ty": m.tall[1], "--tw": m.tall[2], "--tr": `${m.tall[3]}deg`, "--ts": grown(m, m.tall[2], 92, 80).toFixed(3),
              "--deep": m.z, "--ratio": m.ratio, "--i": i, zIndex: up === m.id ? 30 : m.z,
            } as React.CSSProperties}
          >
            {load && <img src={`/images/gallery/${m.id}.webp`} alt="" draggable={false} decoding="async" />}
          </button>
        ))}
        <div className="scrim" aria-hidden />
      </div>
    </article>
  );
});
