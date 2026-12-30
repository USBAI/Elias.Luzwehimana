import { geoDistance, geoGraticule10, geoInterpolate, geoOrthographic, geoPath } from "d3-geo";
import { feature, merge, mesh } from "topojson-client";
import type { GeometryCollection, MultiPolygon, Polygon, Topology } from "topojson-specification";

/* A globe drawn on a canvas. It flies from place to place, draws the way between them,
   and can be turned by hand. The borders in public/data/world.json are Natural Earth's,
   public domain, taken from world-atlas 2 and simplified. */
export type GlobePlace = { country: string; at: [number, number]; name: string; note: string; gap?: number };
type World = Topology<{ countries: GeometryCollection }>;
type Point = [number, number];

const RAD = Math.PI / 180;
/* All three countries in view, far enough to the side that the long way is seen as an arch. */
const HOME: Point = [44, 13];
const LAND = "#56634a", LIME = "#d6ed72";
const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2);
const part = (t: number, from: number, to: number) => Math.min(1, Math.max(0, (t - from) / (to - from)));

/* Seconds into the journey: when each place lights up, and when the globe flies on. */
const LIT = [0.4, 2.7, 5.6];
const FLY = [[1.2, 2.7], [3.3, 5.6]];
const SETTLE = [6.2, 7.8];

export function createGlobe(canvas: HTMLCanvasElement, labels: HTMLElement[], places: GlobePlace[], still: boolean) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  const projection = geoOrthographic().clipAngle(90).precision(0.4);
  const path = geoPath(projection, ctx);
  const grid = geoGraticule10();
  const ways = places.slice(1).map((p, i) => {
    const from = places[i].at, far = geoDistance(from, p.at);
    return { point: geoInterpolate(from, p.at), lift: far * 0.16 };
  });
  const cameras = [...places.map((p) => p.at), HOME];
  const flights = cameras.slice(1).map((to, i) => geoInterpolate(cameras[i], to));

  let land: ReturnType<typeof merge> | null = null, borders: ReturnType<typeof mesh> | null = null;
  let countries: ReturnType<typeof feature>[] = [];
  let width = 0, height = 0, radius = 0;
  let view: Point = still ? HOME : places[0].at;
  let time = still ? 99 : 0, frame = 0, last = 0, playing = false;
  let mode: "journey" | "hand" | "back" | "rest" = still ? "rest" : "journey";
  let held = false, spin: Point = [0, 0], since = 0, back: ((t: number) => Point) | null = null;

  /* Where a point lands on the canvas, how high it is above the ground, and if the globe hides it. */
  const place = ([lon, lat]: Point, up = 0) => {
    const l = (lon - view[0]) * RAD, p = lat * RAD, c = view[1] * RAD, r = 1 + up;
    const x = Math.cos(p) * Math.sin(l) * r;
    const y = (Math.cos(c) * Math.sin(p) - Math.sin(c) * Math.cos(p) * Math.cos(l)) * r;
    const z = (Math.sin(c) * Math.sin(p) + Math.cos(c) * Math.cos(p) * Math.cos(l)) * r;
    return { x: width / 2 + x * radius, y: height / 2 - y * radius, z, hidden: z < 0 && x * x + y * y < 1 };
  };

  const draw = () => {
    if (!radius) return;
    const x = width / 2, y = height / 2;
    ctx.clearRect(0, 0, width, height);
    projection.translate([x, y]).scale(radius).rotate([-view[0], -view[1]]);

    const air = ctx.createRadialGradient(x, y, radius * 0.96, x, y, radius * 1.17);
    air.addColorStop(0, "#cfe88a66"); air.addColorStop(0.25, "#b9d98a2b"); air.addColorStop(1, "#b9d98a00");
    ctx.fillStyle = air; ctx.beginPath(); ctx.arc(x, y, radius * 1.17, 0, 7); ctx.fill();

    const sea = ctx.createRadialGradient(x - radius * 0.4, y - radius * 0.45, radius * 0.1, x, y, radius);
    sea.addColorStop(0, "#33463f"); sea.addColorStop(0.6, "#1d2a26"); sea.addColorStop(1, "#0e1513");
    ctx.fillStyle = sea; ctx.beginPath(); ctx.arc(x, y, radius, 0, 7); ctx.fill();

    ctx.lineWidth = 0.6; ctx.strokeStyle = "#ffffff12"; ctx.beginPath(); path(grid); ctx.stroke();
    if (land) { ctx.fillStyle = LAND; ctx.beginPath(); path(land); ctx.fill(); }
    if (borders) { ctx.strokeStyle = "#1a211a8c"; ctx.beginPath(); path(borders); ctx.stroke(); }
    countries.forEach((c, i) => {
      const lit = part(time, LIT[i], LIT[i] + 0.7);
      if (!lit) return;
      ctx.globalAlpha = lit; ctx.fillStyle = LIME; ctx.beginPath(); path(c); ctx.fill(); ctx.globalAlpha = 1;
    });

    /* Light from the upper left, dusk at the lower right. */
    const dusk = ctx.createRadialGradient(x - radius * 0.45, y - radius * 0.5, radius * 0.25, x - radius * 0.12, y - radius * 0.14, radius * 1.2);
    dusk.addColorStop(0, "#ffffff1f"); dusk.addColorStop(0.35, "#ffffff00"); dusk.addColorStop(0.7, "#060a0838"); dusk.addColorStop(1, "#060a08c7");
    ctx.fillStyle = dusk; ctx.beginPath(); ctx.arc(x, y, radius, 0, 7); ctx.fill();

    ctx.lineCap = "round"; ctx.lineJoin = "round";
    ways.forEach((way, i) => {
      const done = ease(part(time, FLY[i][0], FLY[i][1]));
      if (!done) return;
      const line = (up: number) => {
        let on = false;
        ctx.beginPath();
        for (let s = 0; s <= 72; s++) {
          const t = (s / 72) * done, p = place(way.point(t), up * Math.sin(Math.PI * t));
          if (p.hidden) on = false;
          else if (on) ctx.lineTo(p.x, p.y);
          else { ctx.moveTo(p.x, p.y); on = true; }
        }
        ctx.stroke();
      };
      ctx.strokeStyle = "#060a0866"; ctx.lineWidth = 3; line(0.002);
      ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; line(way.lift);
    });

    places.forEach((p, i) => {
      const lit = ease(part(time, LIT[i], LIT[i] + 0.7)), s = place(p.at), seen = lit * part(s.z, 0.05, 0.25);
      const label = labels[i];
      if (label) { label.style.opacity = (lit * part(s.z, 0.35, 0.55)).toFixed(2); label.style.transform = `translate(${(s.x + radius * (p.gap ?? 0)).toFixed(1)}px,${s.y.toFixed(1)}px)`; }
      if (!seen) return;
      ctx.globalAlpha = seen;
      ctx.fillStyle = "#14171259"; ctx.beginPath(); ctx.arc(s.x, s.y, 9, 0, 7); ctx.fill();
      ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(s.x, s.y, 4.5, 0, 7); ctx.fill();
      ctx.globalAlpha = 1;
    });
  };

  const move = (now: number, dt: number) => {
    time += dt;
    if (mode === "journey") {
      const legs = [...FLY, SETTLE], i = legs.findIndex(([, end]) => time < end);
      if (i < 0) { mode = "rest"; since = now; view = HOME; }
      else view = flights[i](ease(part(time, legs[i][0], legs[i][1]))) as Point;
    } else if (mode === "hand") {
      if (held) { since = now; return; }
      turn(spin[0] * dt, spin[1] * dt);
      const slow = Math.exp(-dt * 2.6); spin = [spin[0] * slow, spin[1] * slow];
      if (now - since > 4500) { mode = "back"; since = now; back = geoInterpolate(view, HOME) as (t: number) => Point; }
    } else if (mode === "back" && back) {
      const t = part(now - since, 0, 1800);
      view = back(ease(t));
      if (t === 1) { mode = "rest"; since = now; }
    } else if (mode === "rest") {
      const t = (now - since) / 1000;
      view = [HOME[0] + Math.sin(t * 0.35) * 7, HOME[1] + Math.sin(t * 0.22) * 2];
    }
  };
  const turn = (lon: number, lat: number) => { view = [view[0] + lon, Math.max(-70, Math.min(70, view[1] + lat))]; };

  const tick = (now: number) => {
    frame = requestAnimationFrame(tick);
    /* The slow sway at rest does not need every frame. */
    if (mode === "rest" && now - last < 30) return;
    move(now, last ? Math.min(0.05, (now - last) / 1000) : 0);
    last = now;
    draw();
  };

  let at: Point = [0, 0], moved = 0;
  const degrees = () => 1 / (radius * RAD);
  const onDown = (e: PointerEvent) => {
    if (e.button) return;
    canvas.setPointerCapture(e.pointerId);
    held = true; mode = "hand"; time = 99; spin = [0, 0]; at = [e.clientX, e.clientY]; moved = e.timeStamp;
    canvas.dataset.held = "true";
  };
  const onMove = (e: PointerEvent) => {
    if (!held) return;
    const lon = -(e.clientX - at[0]) * degrees(), lat = (e.clientY - at[1]) * degrees(), dt = Math.max(8, e.timeStamp - moved) / 1000;
    turn(lon, lat);
    spin = still ? [0, 0] : [lon / dt, lat / dt];
    at = [e.clientX, e.clientY]; moved = e.timeStamp;
    if (!playing) draw();
  };
  const onUp = (e: PointerEvent) => {
    if (!held) return;
    held = false; since = performance.now(); delete canvas.dataset.held;
    if (e.timeStamp - moved > 80 || e.type === "pointercancel") spin = [0, 0];
  };
  canvas.addEventListener("pointerdown", onDown);
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerup", onUp);
  canvas.addEventListener("pointercancel", onUp);

  const size = new ResizeObserver(() => {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    width = canvas.clientWidth; height = canvas.clientHeight; radius = Math.min(width, height) / 2 / 1.18;
    canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw();
  });
  size.observe(canvas);

  return {
    setWorld(world: World) {
      const all = world.objects.countries, shapes = all.geometries as (Polygon | MultiPolygon)[];
      land = merge(world, shapes);
      borders = mesh(world, all, (a, b) => a !== b);
      countries = places.map((p) => feature(world, { type: "GeometryCollection", geometries: all.geometries.filter((g) => g.id === p.country) }));
      draw();
    },
    /* The journey starts again each time the page is opened. */
    play() {
      if (still || playing) return;
      playing = true; mode = "journey"; time = 0; last = 0; view = places[0].at;
      frame = requestAnimationFrame(tick);
    },
    stop() { playing = false; held = false; cancelAnimationFrame(frame); },
    destroy() {
      cancelAnimationFrame(frame); size.disconnect();
      canvas.removeEventListener("pointerdown", onDown); canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp); canvas.removeEventListener("pointercancel", onUp);
    },
  };
}
