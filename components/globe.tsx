"use client";
import { useEffect, useRef, useState } from "react";
import type { createGlobe, GlobePlace } from "@/lib/globe";

/* The globe's code and map load when a nearby page is read, not with the first page. */
export function Globe({ places, active, near }: { places: GlobePlace[]; active: boolean; near: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const [globe, setGlobe] = useState<ReturnType<typeof createGlobe>>(null);
  const [load, setLoad] = useState(false);
  useEffect(() => { if (near) setLoad(true); }, [near]);

  useEffect(() => {
    if (!load) return;
    let gone = false, made: ReturnType<typeof createGlobe> = null;
    /* Without the map file the globe still shows the places and the way between them. */
    const world = fetch("/data/world.json").then((r) => (r.ok ? r.json() : null)).catch(() => null);
    import("@/lib/globe").then(async (m) => {
      if (gone || !canvas.current || !list.current) return;
      const still = matchMedia("(prefers-reduced-motion:reduce)").matches;
      made = m.createGlobe(canvas.current, [...list.current.children] as HTMLElement[], places, still);
      const map = await world;
      if (gone) return;
      if (map) made?.setWorld(map);
      setGlobe(made);
    }).catch(() => {});
    return () => { gone = true; made?.destroy(); setGlobe(null); };
  }, [load, places]);

  useEffect(() => {
    if (!globe || !active) return;
    globe.play();
    return () => globe.stop();
  }, [globe, active]);

  return (
    <div className="globe" data-ready={globe !== null}>
      <canvas ref={canvas} aria-hidden />
      <ul ref={list} aria-label="The way here">
        {places.map((p) => <li key={p.name}><b>{p.name}</b><span>{p.note}</span></li>)}
      </ul>
    </div>
  );
}
