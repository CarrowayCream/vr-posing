// The NPCs, for looking at: each one plays the animations the game gives them, drawn by the game's own buildFoe. They have no 13 joints, so nothing here can be posed yet.
import { buildFoe, FOES } from './cast.js';
import LIST from './npcs.json';
export const GROUPS = LIST.groups, WHO = LIST.who, ALL = GROUPS.flatMap((g) => g[1]);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), pow = (u, k) => Math.pow(clamp(u, 0, 1), k), STRIKE = .24, AFTER = .5, BLEND = .14; // the last three are the game's: see animate in its view.js
const setKey = (k) => JSON.stringify([FOES[k].base, FOES[k].clips]);
export const sharing = (k) => ALL.filter((o) => o !== k && setKey(o) === setKey(k)); // who else moves with the same animations
// what someone can do, in the order to show it
export function actsOf(k) { const c = FOES[k].clips, w = WHO[k]; if (w.ride) return [['idle', 'Riding']]; return [['idle', 'Standing'], ['run', c.run === 'Walk' ? 'Walking' : 'Running'], c.hit && ['hit', 'Attack'], c.hold && c.hold !== c.idle && ['hold', 'Aiming'], c.leap && ['leap', 'Leap'], c.die && ['die', 'Falling']].filter(Boolean); }
const stride = (k) => { const w = WHO[k], h = FOES[k].h; return k === 'hunter' || k === 'bull' ? 11 : w.ai === 'pouncer' ? 2.5 * h : (w.ai === 'charger' && h > 2.6) || k === 'boar' ? 5 : 1.55 * h * (w.ai === 'brute' ? .8 : 1); };

export function createNpcs(scene, model) { // model(name, stamp) = have that file ready
  let foe = null, kind = '', want = '', act = 'idle', game = true;
  const drop = () => { if (!foe) return; scene.remove(foe.m); foe.m.geometry.dispose(); foe.m.material.dispose(); foe.m.customDepthMaterial.dispose(); foe.x.material.dispose(); foe.tex?.dispose(); foe.m.dispose(); foe = null; };
  const N = {
    get kind() { return kind; }, get act() { return act; }, get foe() { return foe; }, get h() { return FOES[kind]?.h || 2.2; }, get far() { const d = FOES[kind] || {}, long = { wolf: 5.2, stag: 5 }[d.base]; return Math.max(3.4, N.h * (long || (N.h > 3 ? 3.4 : 2.8)) * (long ? Math.max(1, (d.wide || 1) * .85) : 1)); }, /* how far to stand back: animals are longer than they are tall */ get game() { return game; }, set game(v) { game = v; }, set act(v) { act = v; },
    // true when they are here, false when someone else was picked meanwhile
    async open(k, a) { want = k; const w = WHO[k]; await Promise.all([FOES[k].base, w.file].filter(Boolean).map((f) => model(f, LIST.files[f]))); if (want !== k) return false; const f = await buildFoe(k, 1); if (want !== k) { f.m.geometry.dispose(); f.m.material.dispose(); return false; }
      drop(); const mat = f.m.material, was = mat.onBeforeCompile; mat.onBeforeCompile = (s, r) => { was(s, r); f.tex = s.uniforms.uB.value; }; /* the only way to its texture, to free it later */ f.m.count = 1; f.m.castShadow = false; f.m.geometry.setDrawRange(0, Infinity); f.m.setMatrixAt(0, f.m.matrix.clone().identity()); f.m.instanceMatrix.needsUpdate = true; f.m.visible = false; scene.add(f.m); foe = f; kind = k; act = actsOf(k).some(([q]) => q === a) ? a : 'idle'; N.pose(0); return true; },
    cancel() { want = ''; },
    get timed() { return act === 'hit' && game; },
    // [name, seconds] for the bar, and all of it together
    get parts() { const c = foe.clips, d = foe.dur(c[act]); if (act !== 'hit') return [[actsOf(kind).find(([q]) => q === act)[1], game ? { idle: WHO[kind].ride ? 1.25 : 2.5, run: stride(kind) / WHO[kind].sp, hold: 2, leap: d, die: d * .62 + 1 }[act] : d]]; if (game) return [[c.hold ? 'Waits' : 'Wind-up', WHO[kind].warn || .6], ['Strike', STRIKE], ['Recover', AFTER]]; return [['Wind-up', c.cock * d], ['Strike', (c.end - c.cock) * d], ['Recover', (1 - c.end) * d]].filter((p) => p[1] > .001); },
    get length() { return N.parts.reduce((s, p) => s + p[1], 0); }, get loops() { return /idle|run|hold/.test(act); },
    pose(t) { const c = foe.clips, f = foe.frame; let a, b = 0, w = 0; if (!N.timed) { const u = t / N.length; a = f(c[act], act === 'die' && game ? t / (foe.dur(c.die) * .62) : u); } else { const W = WHO[kind].warn || .6, hit = (q) => f(c.hit, c.cock + (c.end - c.cock) * pow(q, .8)), before = (q) => c.hold ? f(c.hold, (q * .5) % 1) : f(c.hit, c.cock * pow(q / W, .6)), stand = (q) => f(c.idle, (q * .4) % 1); if (t < W) a = before(t); else if (t < W + STRIKE) { a = hit((t - W) / STRIKE); if (c.hold) { b = before(W); w = clamp(1 - (t - W) / BLEND, 0, 1); } } else { a = stand(t); b = hit(1); w = clamp(1 - (t - W - STRIKE) / BLEND, 0, 1); } } foe.anim.setXYZW(0, a, b, w, .4); foe.anim.needsUpdate = true; },
    get frame() { return foe && [foe.anim.getX(0), foe.anim.getY(0), foe.anim.getZ(0)]; },
  };
  return N;
}
