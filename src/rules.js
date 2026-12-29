// What a move asks of the game besides its poses: when it strikes, where it hits, how far it carries him. The same sums as app.js and travel.js on
// the posing page, so a request means the same thing in both. Everything here is a request: the game changes only when its own chat applies it.
// c = the move as the game has it (seeds.json), clip = the owner's version, t = its timing {load, hit, can} in seconds
import { toPhase, toTime } from './anim.js';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), r = (v, n = 3) => +v.toFixed(n); export const RATE = 120, DEG = 180 / Math.PI, NARROW = .8; // the rules cover 80% of the width written in data.js

// ---------- when: the wind-up ends at load, the blow lands at hit, the next move can start at can ----------
export const GAP = .02, REST = .05, snap = (v) => Math.round(v * 200) / 200;
export function setTime(c, clip, was, o) { // o: {shift} moves the strike, {load} {hit} {can} move one end
  let { load, hit, can } = was; const len = hit - load;
  if (o.shift !== undefined) { load = clamp(load + snap(o.shift), 0, Math.max(0, can - REST - len)); hit = load + len; }
  if (o.load !== undefined) load = clamp(snap(o.load), 0, hit - GAP); if (o.hit !== undefined) hit = clamp(snap(o.hit), load + GAP, Math.max(load + GAP, can - REST)); if (o.can !== undefined) can = Math.max(snap(o.can), hit + REST);
  const n = { load: r(load, 4), hit: r(hit, 4), can: r(can, 4) }; if (clip.name === undefined && ['load', 'hit', 'can'].every((k) => Math.abs(n[k] - c[k]) < .002)) delete clip.time; else clip.time = n; return n; }

// ---------- where: a fan on the floor in front of him ----------
export const areaOf = (c, clip, t) => !c.area ? null : (({ range, arc, side, act }) => ({ range, arc, side, act: Math.min(act, Math.max(GAP, t.can - t.hit)) }))({ ...c.area, ...clip?.area });
export const wide = (a) => a.arc >= 6 ? Math.PI * 2 : a.arc * NARROW;
export function setArea(c, clip, t, o) { const { range, arc, side, act } = c.area, b = { range, arc, side, act }, n = { ...b, ...clip.area, ...o }; n.range = r(clamp(n.range, .8, 12), 2); n.arc = r(n.arc >= 6 ? Math.PI * 2 : clamp(n.arc, .15, 6)); n.side = r(clamp(n.side, -1.05, 1.05)); n.act = r(clamp(n.act, .02, Math.max(.02, t.can - t.hit))); clip.area = Object.keys(b).every((k) => Math.abs(n[k] - b[k]) < .004) ? null : n; }

// ---------- how far: measured with the game's rules on open ground, 120 numbers a second at the game's own timing ----------
// go = how far he is, unit = what one more point of lunge adds, hi = the last step before the blow lands
export function travelOf(c, want) { if (!c.go) return null; if (!want) return c.go; if (c.kind === 'dash') return c.go.map((v) => v * (want.speed ?? 1)); const L = c.lunge, n = want.lunge ?? L, k = want.slide ?? 1, U = c.unit; return c.go.map((v, i) => v + (n - L) * U[i] + (i > c.hi ? (k - 1) * n * (U[i] - U[c.hi]) : 0)); }
export const goAt = (c, g, t) => { if (!g) return 0; const u = clamp(c.kind === 'atk' ? (t - c.hit) * RATE + c.hi : t * RATE, 0, g.length - 1), i = Math.floor(u); return g[i] + (g[Math.min(i + 1, g.length - 1)] - g[i]) * (u - i); };
export const goAtPhase = (c, g, p) => goAt(c, g, toTime(c, p)), phaseOf = toPhase; // a moved strike keeps the distances, so it is looked up by phase
export function setGo(c, clip, o) { // o: {hit} {end} distances, {slide} 0 to 2.5
  if (c.kind === 'dash') { const k = r(clamp(o.end / goAt(c, c.go, c.can), .3, 2.2)); clip.travel = Math.abs(k - 1) < .01 ? null : { speed: k }; return; }
  const L = c.lunge, n = { lunge: L, slide: 1, ...clip.travel }; if (o.hit !== undefined && Math.abs(c.unit[c.hi]) > 1e-4) n.lunge = r(clamp((o.hit - (c.go[c.hi] - L * c.unit[c.hi])) / c.unit[c.hi], -30, 120), 1); if (o.slide !== undefined) n.slide = o.slide;
  if (o.end !== undefined) { const z = goAt(c, travelOf(c, { ...n, slide: 0 }), c.can), full = goAt(c, travelOf(c, { ...n, slide: 1 }), c.can) - z; if (Math.abs(full) > .05) n.slide = (o.end - z) / full; }
  n.slide = r(clamp(n.slide, 0, 2.5), 2); if (Math.abs(n.lunge - L) < .15) n.lunge = L; if (Math.abs(n.slide - 1) < .02) n.slide = 1; clip.travel = n.lunge === L && n.slide === 1 ? null : n; }
