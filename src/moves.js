// The move being edited: keys, timing, undo. The same rules as the posing page, so a move means the same thing in both.
import * as THREE from 'three';
import { JOINTS, sample } from './anim.js';
import SEEDS from './seeds.json';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), r4 = (v) => +v.toFixed(4); export const clone = (o) => JSON.parse(JSON.stringify(o));
// An action is a move that belongs to nobody yet: it lives beside the moves, with its own name and length, until it is put into someone's move.
const edited = {}, KEY = (p, name, ease) => ({ p, name, ease, y: 1, q: Object.fromEntries(JOINTS.map((j) => [j, [0, 0, 0, 1]])) }), BLANK = { label: 'Action', kind: 'atk', legs: 0, aim: 0, load: .35, hit: .55, can: 1.1, keys: [KEY(0, 'Start', 'smooth'), KEY(1, 'Wind-up', 'out'), KEY(2, 'Hit', 'wham'), KEY(3, 'End', 'smooth')] };
export const HERO = 'peasant', ANYONE = 'anyone', seeds = SEEDS, isAct = (m) => !SEEDS[m], nameOf = (m) => SEEDS[m]?.label || edited[m]?.name || 'Action'; const seedOf = (m) => SEEDS[m] || BLANK;
export const valid = (c) => !!c && Array.isArray(c.keys) && c.keys.length > 1 && c.keys.every((k, i, A) => Number.isFinite(k.p) && Number.isFinite(k.y) && (!i || k.p > A[i - 1].p) && JOINTS.every((j) => Array.isArray(k.q?.[j]) && k.q[j].length === 4 && k.q[j].every(Number.isFinite)));
export const mirrored = (p) => { const m = (q) => [q[0], -q[1], -q[2], q[3]], o = { y: p.y, q: {} }, sw = { armR: 'armL', armL: 'armR', elR: 'elL', elL: 'elR', hand: 'handL', handL: 'hand', legR: 'legL', legL: 'legR', knR: 'knL', knL: 'knR' }; for (const j of JOINTS) o.q[j] = m(p.q[sw[j] || j]); return o; };

export function createMoves(changed) { // changed(id, clip) = keep it
  const past = {}; let id = 'l1', clip = null, key = 0, phase = 0;
  const fresh = (m) => { const s = seedOf(m); return { v: 1, hero: SEEDS[m] ? HERO : ANYONE, id: m, kind: s.kind, legs: s.legs, aim: s.aim, grip: null, from: s.from || null, keys: clone(s.keys) }; };
  const P = () => past[id] ||= { undo: [], redo: [] }, near = () => clip.keys.findIndex((k) => Math.abs(k.p - phase) < .004);
  // a first key that follows another move copies that move's last key, but only if that move's own edit is here: the built-in one could be out of date
  const relink = (c) => { const a = c.from && edited[c.from]?.keys.at(-1), z = c.keys[0]; if (!a || c.from === c.id || (a.y === z.y && JSON.stringify(a.q) === JSON.stringify(z.q))) return false; z.y = a.y; z.q = clone(a.q); return true; };
  const keep = (m, c) => { c.updated = Date.now(); edited[m] = c; changed(m, c); }, store = () => { keep(id, clip); for (const m in edited) if (m !== id && edited[m].from === id && relink(edited[m])) keep(m, edited[m]); };
  const swap = (from, to) => { if (!from.length) return false; to.push([clone(clip), key]); const [c, k] = from.pop(); clip = c; relink(clip); key = clamp(k, 0, clip.keys.length - 1); phase = clip.keys[key].p; store(); return true; };
  const M = {
    get id() { return id; }, get clip() { return clip; }, get key() { return key; }, get phase() { return phase; }, set phase(p) { phase = p; }, get timing() { return clip.time ? { ...seedOf(id), ...clip.time } : seedOf(id); }, get undoes() { return P().undo.length; }, get redoes() { return P().redo.length; }, edited, get isAct() { return isAct(id); }, moves: () => Object.keys(edited).filter((m) => !isAct(m)), acts: () => Object.keys(edited).filter(isAct).sort((a, b) => a < b ? 1 : -1),
    make() { const n = M.acts().map((m) => +(/^Action (\d+)$/.exec(edited[m].name)?.[1] || 0)), m = `act${Date.now().toString(36)}`; id = m; clip = { ...fresh(m), name: `Action ${Math.max(0, ...n) + 1}`, time: { load: BLANK.load, hit: BLANK.hit, can: BLANK.can } }; store(); return m; },
    remove(m) { delete edited[m]; delete past[m]; changed(m, null); }, rename(t) { M.mark(); clip.name = t; store(); },
    stretch(k) { const t = clip.time, s = clamp(t.can * k, .2, 8) / t.can; M.mark(); clip.time = { load: r4(t.load * s), hit: r4(t.hit * s), can: r4(t.can * s) }; store(); },
    onKey: () => near() >= 0, locked: () => !!clip.from && phase < .004,
    take(m, c) { edited[m] = clone(c); }, // put in what was kept earlier
    open(m) { id = m; clip = edited[m] || fresh(m); relink(clip); key = clip.keys.reduce((b, k, i, K) => Math.abs(k.p - 2) < Math.abs(K[b].p - 2) ? i : b, 0); phase = clip.keys[key].p; },
    bring(c) { const m = c.id; id = m; clip = edited[m] || fresh(m); M.mark(); clip = clone(c); store(); M.open(m); }, // a move from outside; undo gives back what was there
    mark() { const p = P(); p.undo.push([clone(clip), key]); if (p.undo.length > 80) p.undo.shift(); p.redo = []; },
    undo: () => swap(P().undo, P().redo), redo: () => swap(P().redo, P().undo), store,
    go(i) { key = clamp(i, 0, clip.keys.length - 1); phase = clip.keys[key].p; },
    prev() { const i = clip.keys.findLastIndex((k) => k.p < phase - .004); M.go(i < 0 ? clip.keys.length - 1 : i); }, next() { const i = clip.keys.findIndex((k) => k.p > phase + .004); M.go(i < 0 ? 0 : i); },
    scrub(p) { phase = r4(clamp(p, 0, 3)); const i = clip.keys.findIndex((k) => Math.abs(k.p - phase) < .012); if (i >= 0) { key = i; phase = clip.keys[i].p; } else key = Math.max(0, clip.keys.findLastIndex((k) => k.p <= phase)); },
    ensure() { let i = near(); if (i < 0) { i = clip.keys.findIndex((k) => k.p > phase); const s = sample(clip, phase, {}), nx = clip.keys[i]; clip.keys.splice(i, 0, { p: r4(phase), name: 'Key', ease: nx.ease, y: r4(s.y), q: Object.fromEntries(JOINTS.map((j) => [j, s.q[j].toArray().map(r4)])) }); if (nx.ease === 'wham' || nx.ease === 'hold') nx.ease = 'linear'; } key = i; return clip.keys[i]; },
    write(pose) { Object.assign(clip.keys[key], pose); },
    shift(i, p) { clip.keys[i].p = r4(clamp(p, clip.keys[i - 1].p + .02, clip.keys[i + 1].p - .02)); key = i; phase = clip.keys[i].p; },
    drop() { clip.keys.splice(key, 1); M.go(key - 1); },
    loop() { const a = clone(clip.keys[0]), z = clip.keys.at(-1); z.q = a.q; z.y = a.y; M.go(clip.keys.length - 1); },
    startOver() { const { ready, ...c } = clip; clip = { ...c, ...fresh(id) }; clip.ready = false; relink(clip); M.go(Math.min(key, clip.keys.length - 1)); },
    original: (o) => sample(seedOf(id), phase, o), sample: (o) => sample(clip, phase, o),
  };
  M.open(id); return M;
}
