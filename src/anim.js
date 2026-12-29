// Posed animations, shared by the posing page and the game, so what you see on the page is what the game plays.
// A clip: { hero, id, kind, legs, aim, grip, keys: [{ p, name, ease, y, q: { joint: [x, y, z, w] } }] }
// p is a phase, not seconds: 0 start, 1 the wind-up ends, 2 the blow lands, 3 free to move again. The move's own load, hit and can turn it into time.
// y is hip height (1 = standing). legs = keep the walking legs while moving. aim = the weapon follows the camera up and down. grip = where on the weapon the left hand holds, 0 to 1, or null.
import * as THREE from 'three';

export const JOINTS = ['body', 'torso', 'head', 'armR', 'elR', 'hand', 'armL', 'elL', 'handL', 'legR', 'knR', 'legL', 'knL'];
export const HIP = 1.24;
const V = () => new THREE.Vector3(), Q = () => new THREE.Quaternion(), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), X = new THREE.Vector3(1, 0, 0);
const loadOf = (m) => m.load ?? (m.hit > .12 ? m.hit * .6 : 0);

export const EASES = {
  wham: ['Slow, then WHAM', (u) => Math.pow(u, 2.4)],
  out: ['Fast, then settle', (u) => 1 - (1 - u) ** 2],
  smooth: ['Smooth', (u) => u * u * (3 - 2 * u)],
  linear: ['Even', (u) => u],
  hold: ['Hold, then jump', (u) => u < 1 ? 0 : 1],
};
export function toPhase(m, t) { const L = loadOf(m), h = m.hit, c = m.can; return t < L ? clamp(t / L, 0, 1) : t < h ? 1 + (t - L) / (h - L) : clamp(2 + (t - h) / (c - h), 2, 3); }
export function toTime(m, p) { const L = loadOf(m), h = m.hit, c = m.can; return p < 1 ? p * L : p < 2 ? L + (p - 1) * (h - L) : h + (p - 2) * (c - h); }

const qa = Q(), qb = Q();
// the pose at a phase: writes quaternions into out.q and hip height into out.y
export function sample(clip, p, out) {
  const K = clip.keys; let i = 0; while (i < K.length - 1 && K[i + 1].p <= p) i++;
  const a = K[i], b = K[Math.min(i + 1, K.length - 1)], span = b.p - a.p, u = span > 0 ? (EASES[b.ease] || EASES.smooth)[1](clamp((p - a.p) / span, 0, 1)) : 0;
  out.y = a.y + (b.y - a.y) * u; out.q ||= {};
  for (const j of JOINTS) (out.q[j] ||= Q()).copy(qa.fromArray(a.q[j])).slerp(qb.fromArray(b.q[j]), u);
  return out;
}
export function setPose(fig, pose) { for (const j of JOINTS) { const q = pose.q[j]; if (q.isQuaternion) fig[j].quaternion.copy(q); else fig[j].quaternion.fromArray(q); } fig.body.position.y = pose.y * HIP; }

// ---------- two-bone reach: puts a palm or an ankle on a point, bending the elbow or knee the way it already bends ----------
const LIMB = { handR: ['armR', 'elR', 'uarmR', 'farmR', -1, 2.6], handL: ['armL', 'elL', 'uarmL', 'farmL', -1, 2.6], footR: ['legR', 'knR', 'thighR', 'shinR', 1, 2.5], footL: ['legL', 'knL', 'thighL', 'shinL', 1, 2.5] };
const S = V(), E = V(), P = V(), T = V(), d = V(), n = V(), h = V(), u = V(), f = V(), z = V(), M = new THREE.Matrix4(), qw = Q(), qp = Q();
export function reach(fig, at, sync, end, target, pole) { // at = body.at, sync = redraws the body from fig, pole = which way the joint points (world direction, optional)
  const [up, mid, sUp, sMid, sgn, max] = LIMB[end];
  for (let k = 0; k < 5; k++) {
    at(sUp, S); at(sMid, E); at(end, P); if (k && P.distanceTo(target) < .002) break;
    const a = E.distanceTo(S), b = P.distanceTo(E); fig[mid].getWorldQuaternion(qw); f.set(0, -1, 0).applyQuaternion(qw).multiplyScalar(b).add(E); // where the forearm's own line ends; the palm sits a little beside it
    T.copy(target).add(f).sub(P); d.copy(T).sub(S); const min = Math.sqrt(a * a + b * b + 2 * a * b * Math.cos(max)), D = clamp(d.length(), min, (a + b) * .9995); d.normalize();
    fig[up].getWorldQuaternion(qw); if (pole) { n.copy(pole).addScaledVector(d, -pole.dot(d)); } else { h.copy(X).applyQuaternion(qw); h.addScaledVector(d, -h.dot(d)); n.copy(h).cross(d).multiplyScalar(-sgn); }
    if (n.lengthSq() < 1e-6) n.set(0, 0, sgn).addScaledVector(d, -sgn * d.z); n.normalize();
    const ca = clamp((a * a + D * D - b * b) / (2 * a * D), -1, 1), sa = Math.sqrt(1 - ca * ca), bend = Math.PI - Math.acos(clamp((a * a + b * b - D * D) / (2 * a * b), -1, 1));
    u.copy(d).multiplyScalar(ca).addScaledVector(n, sa); h.copy(d).cross(n).multiplyScalar(-sgn).normalize(); // h = the hinge
    z.copy(h).cross(u).negate(); u.negate(); M.makeBasis(h, u, z); qw.setFromRotationMatrix(M); fig[up].parent.getWorldQuaternion(qp).invert(); fig[up].quaternion.copy(qp.multiply(qw)); fig[mid].quaternion.setFromAxisAngle(X, sgn * bend); sync();
  }
}
const G = V();
export function holdGrip(fig, body, sync, k) { body.tip(G, k); reach(fig, body.at, sync, 'handL', G.clone()); }

// ---------- in the game ----------
// Lies on top of the game's own pose: the usual animation keeps running underneath, and a clip fades in over it and out again.
export function createPoser(clips) {
  const base = {}, pose = {}, q = Q(), off = Q(); let w = 0, last = null, held = {}, phase = 0;
  const pick = (s) => { const p = s.p, all = clips[s.fighter]; if (!all || p.ultT > 0 || s.mode !== 'play') return null; const still = p.gr && Math.hypot(p.vx, p.vz) < 1.3;
    if (p.st === 'atk' && p.move && !p.move.draw && !(p.wpn && s.F.L2)) return [all[p.move.id], p.move, p.t * p.mvSp]; if (p.st === 'parry') { const c = s.F.parry.win + s.F.parry.rec; return [all.parry, { load: c / 3, hit: c * 2 / 3, can: c }, p.t]; }
    if (p.st === 'dash') { const c = s.F.dash.time; return [all.dash, { load: c / 3, hit: c * 2 / 3, can: c }, p.t]; } if (p.st === 'idle' && still && !p.hold) { const c = p.comboT > 0 ? all.guard : all.idle, D = c?.dur || 1.8; return [c, { load: D / 3, hit: D * 2 / 3, can: D }, s.time % D]; } return null; };
  return {
    grip: null, // set for this frame when the left hand must stay on the weapon
    before(f) { for (const j of JOINTS) if (base[j]) f[j].rotation.copy(base[j]); if (base.y !== undefined) f.body.position.y = base.y; }, // give the game back its own pose
    after(f, s, dt) {
      for (const j of JOINTS) (base[j] ||= new THREE.Euler()).copy(f[j].rotation); base.y = f.body.position.y;
      const c = pick(s), clip = c && c[0], quick = !clip || clip.kind === 'atk' || clip.kind === 'parry' || clip.kind === 'dash';
      if (clip) { phase = toPhase(c[1], c[2]); sample(clip, phase, pose); if (last && last !== clip) held = { w: 1, q: Object.fromEntries(JOINTS.map((j) => [j, f[j].userData.shown?.clone() || f[j].quaternion.clone()])), y: f.body.userData.shownY ?? base.y }; last = clip; }
      w = clamp(w + (clip ? 1 : -1) * dt / (clip ? quick ? .05 : .2 : .14), 0, 1); if (held.w > 0) held.w = Math.max(0, held.w - dt / .06); if (w <= 0) { last = null; held.w = 0; }
      this.grip = w > .5 && last?.grip != null ? last.grip : null; const walk = last?.legs && !(s.p.st === 'atk' && s.p.move?.lunge) && s.p.gr && Math.hypot(s.p.vx, s.p.vz) > 1.3;
      if (w > 0 && last) { const e = w * w * (3 - 2 * w); for (const j of JOINTS) { if (walk && (j.startsWith('leg') || j.startsWith('kn'))) continue; q.copy(pose.q[j]); if (j === 'hand' && last.aim) q.premultiply(off.setFromAxisAngle(X, -s.p.pt)); if (held.w > 0) q.slerp(held.q[j], held.w); f[j].quaternion.slerp(q, e); } const y = pose.y * HIP + (held.w > 0 ? (held.y - pose.y * HIP) * held.w : 0); f.body.position.y += (y - f.body.position.y) * e; }
      for (const j of JOINTS) (f[j].userData.shown ||= Q()).copy(f[j].quaternion); f.body.userData.shownY = f.body.position.y;
    },
  };
}
