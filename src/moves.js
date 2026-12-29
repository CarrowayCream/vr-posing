// The move being edited: keys, timing, undo. The same rules as the posing page, so a move means the same thing in both.
import * as THREE from 'three';
import { JOINTS, sample } from './anim.js';
import SEEDS from './seeds.json';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), r4 = (v) => +v.toFixed(4); export const clone = (o) => JSON.parse(JSON.stringify(o));
// An action is a move that belongs to nobody yet: it lives beside the moves, with its own name and length, until it is put into someone's move.
const all = {}, of = (h) => all[h] ||= {}, KEY = (p, name, ease) => ({ p, name, ease, y: 1, q: Object.fromEntries(JOINTS.map((j) => [j, [0, 0, 0, 1]])) }), BLANK = { label: 'Action', kind: 'atk', legs: 0, aim: 0, load: .35, hit: .55, can: 1.1, keys: [KEY(0, 'Start', 'smooth'), KEY(1, 'Wind-up', 'out'), KEY(2, 'Hit', 'wham'), KEY(3, 'End', 'smooth')] };
export const ANYONE = 'anyone', seeds = SEEDS, nameOf = (h, m) => SEEDS[h]?.[m]?.label || all[h]?.[m]?.name || 'Action'; const seedOf = (h, m) => SEEDS[h]?.[m] || BLANK;
export const valid = (c) => !!c && Array.isArray(c.keys) && c.keys.length > 1 && c.keys.every((k, i, A) => Number.isFinite(k.p) && Number.isFinite(k.y) && (!i || k.p > A[i - 1].p) && JOINTS.every((j) => Array.isArray(k.q?.[j]) && k.q[j].length === 4 && k.q[j].every(Number.isFinite)));
export const mirrored = (p) => { const m = (q) => [q[0], -q[1], -q[2], q[3]], o = { y: p.y, q: {} }, sw = { armR: 'armL', armL: 'armR', elR: 'elL', elL: 'elR', hand: 'handL', handL: 'hand', legR: 'legL', legL: 'legR', knR: 'knL', knL: 'knR' }; for (const j of JOINTS) o.q[j] = m(p.q[sw[j] || j]); return o; };

export function createMoves(changed) { // changed(hero, id, clip) = keep it
  const past = {}; let hero = 'peasant', id = 'l1', clip = null, key = 0, phase = 0;
  const fresh = (m) => { const s = seedOf(hero, m); return { v: 1, hero, id: m, kind: s.kind, legs: s.legs, aim: s.aim, grip: null, from: s.from || null, keys: clone(s.keys) }; };
  const P = () => past[`${hero}_${id}`] ||= { undo: [], redo: [] }, near = () => clip.keys.findIndex((k) => Math.abs(k.p - phase) < .004);
  // a first key that follows another move copies that move's last key, but only if that move's own edit is here: the built-in one could be out of date
  const relink = (c) => { const a = c.from && of(c.hero)[c.from]?.keys.at(-1), z = c.keys[0]; if (!a || c.from === c.id || (a.y === z.y && JSON.stringify(a.q) === JSON.stringify(z.q))) return false; z.y = a.y; z.q = clone(a.q); return true; };
  const keep = (m, c) => { c.updated = Date.now(); of(hero)[m] = c; changed(hero, m, c); }, store = () => { const E = of(hero); keep(id, clip); for (const m in E) if (m !== id && E[m].from === id && relink(E[m])) keep(m, E[m]); };
  const swap = (from, to) => { if (!from.length) return false; to.push([clone(clip), key]); const [c, k] = from.pop(); clip = c; relink(clip); key = clamp(k, 0, clip.keys.length - 1); phase = clip.keys[key].p; store(); return true; };
  const M = {
    get id() { return id; }, get hero() { return hero; }, get name() { return nameOf(hero, id); }, get clip() { return clip; }, get key() { return key; }, get phase() { return phase; }, set phase(p) { phase = p; }, get timing() { return clip.time ? { ...seedOf(hero, id), ...clip.time } : seedOf(hero, id); }, get seed() { return seedOf(hero, id); }, get undoes() { return P().undo.length; }, get redoes() { return P().redo.length; }, get edited() { return of(hero); }, of, get isAct() { return hero === ANYONE; }, moves: () => Object.keys(SEEDS).flatMap((h) => Object.values(of(h))), acts: () => Object.keys(of(ANYONE)).sort((a, b) => a < b ? 1 : -1),
    make() { const n = M.acts().map((m) => +(/^Action (\d+)$/.exec(of(ANYONE)[m].name)?.[1] || 0)), m = `act${Date.now().toString(36)}`; hero = ANYONE; id = m; clip = { ...fresh(m), name: `Action ${Math.max(0, ...n) + 1}`, time: { load: BLANK.load, hit: BLANK.hit, can: BLANK.can } }; store(); return m; },
    remove(m) { delete of(ANYONE)[m]; delete past[`${ANYONE}_${m}`]; changed(ANYONE, m, null); }, rename(t) { M.mark(); clip.name = t; store(); },
    stretch(k) { const t = clip.time, s = clamp(t.can * k, .2, 8) / t.can; M.mark(); clip.time = { load: r4(t.load * s), hit: r4(t.hit * s), can: r4(t.can * s) }; store(); },
    onKey: () => near() >= 0, locked: () => !!clip.from && phase < .004,
    take(h, m, c) { of(h)[m] = clone(c); }, // put in what was kept earlier
    open(m, h = hero) { hero = h; id = m; clip = of(h)[m] || fresh(m); relink(clip); key = clip.keys.reduce((b, k, i, K) => Math.abs(k.p - 2) < Math.abs(K[b].p - 2) ? i : b, 0); phase = clip.keys[key].p; },
    bring(c) { const m = c.id; M.open(m, c.hero); M.mark(); clip = clone(c); store(); M.open(m); }, // a move from outside; undo gives back what was there
    mark() { const p = P(); p.undo.push([clone(clip), key]); if (p.undo.length > 80) p.undo.shift(); p.redo = []; },
    undo: () => swap(P().undo, P().redo), redo: () => swap(P().redo, P().undo), store,
    go(i) { key = clamp(i, 0, clip.keys.length - 1); phase = clip.keys[key].p; },
    prev() { const i = clip.keys.findLastIndex((k) => k.p < phase - .004); M.go(i < 0 ? clip.keys.length - 1 : i); }, next() { const i = clip.keys.findIndex((k) => k.p > phase + .004); M.go(i < 0 ? 0 : i); },
    scrub(p) { phase = r4(clamp(p, 0, 3)); const i = clip.keys.findIndex((k) => Math.abs(k.p - phase) < .012); if (i >= 0) { key = i; phase = clip.keys[i].p; } else key = Math.max(0, clip.keys.findLastIndex((k) => k.p <= phase)); },
    ensure() { let i = near(); if (i < 0) { i = clip.keys.findIndex((k) => k.p > phase); const s = sample(clip, phase, {}), nx = clip.keys[i]; clip.keys.splice(i, 0, { p: r4(phase), name: 'Key', ease: nx.ease, y: r4(s.y), q: Object.fromEntries(JOINTS.map((j) => [j, s.q[j].toArray().map(r4)])) }); if (nx.ease === 'wham' || nx.ease === 'hold') nx.ease = 'linear'; } key = i; return clip.keys[i]; },
    write(pose, set = []) { const k = clip.keys[key], off = (j) => Math.abs(k.q[j].reduce((t, v, i) => t + v * pose.q[j][i], 0)) / Math.hypot(...k.q[j]) / Math.hypot(...pose.q[j]) < .99996, /* one degree */ had = k.got || [], got = JOINTS.filter((j) => had.includes(j) || set.includes(j) || off(j) || (j === 'body' && Math.abs(k.y - pose.y) > .002)); Object.assign(k, pose); if (got.length) k.got = got; }, // got: the bones you set in this key, for the markers. Nothing else reads it
    shift(i, p) { clip.keys[i].p = r4(clamp(p, clip.keys[i - 1].p + .02, clip.keys[i + 1].p - .02)); key = i; phase = clip.keys[i].p; },
    drop() { clip.keys.splice(key, 1); M.go(key - 1); },
    loop() { const a = clone(clip.keys[0]), z = clip.keys.at(-1); z.q = a.q; z.y = a.y; M.go(clip.keys.length - 1); },
    follow(m) { clip.from = m || null; const a = m && (of(hero)[m] || seedOf(hero, m)).keys.at(-1), z = clip.keys[0]; if (a) { z.y = a.y; z.q = clone(a.q); } M.go(0); }, // the first key copies the end of another move
    startOver() { clip = { ...fresh(id), ready: false }; relink(clip); M.go(Math.min(key, clip.keys.length - 1)); },
    original: (o) => sample(seedOf(hero, id), phase, o), sample: (o) => sample(clip, phase, o),
  };
  M.open(id); return M;
}
