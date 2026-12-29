// Turns where your head and hands are into a pose. Everything below the hands is a guess, and is marked as one.
import * as THREE from 'three';
import { HIP, reach } from './anim.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), Q = () => new THREE.Quaternion(), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), UP = V(0, 1, 0);
export const yawOf = (q) => { const f = V(0, 0, -1).applyQuaternion(q); return Math.atan2(-f.x, -f.z); };
const setWorld = (o, w) => { o.quaternion.copy(o.parent.getWorldQuaternion(Q()).invert().multiply(w)); };

// frame: [seconds, head x y z, head turn x y z w, left x y z, left turn x4, right x y z, right turn x4, left lost, right lost], in meters
export const headOf = (f) => V(f[1], f[2], f[3]), handOf = (f, s) => { const i = s === 'L' ? 8 : 15; return V(f[i], f[i + 1], f[i + 2]); }, turnOf = (f, i) => Q().set(f[i], f[i + 1], f[i + 2], f[i + 3]);

export function createActor(fig, body, sync) {
  const at = body.at; let S = null;
  const stand = () => { for (const j of ['body', 'torso', 'head', 'armR', 'elR', 'hand', 'armL', 'elL', 'handL', 'legR', 'knR', 'legL', 'knL']) fig[j].quaternion.identity(); fig.body.position.y = HIP; sync(); };
  return {
    // the first frame decides which way is forward, how tall you are, and where the middle is
    // hold: for posing. A lean stays for as long as you hold it; without it the hips drift under the head, which suits movement
    start(f, hold = false) {
      stand(); const p = headOf(f), eye = at('head', V()).y + .16 * 1.12, k = eye / Math.max(.6, p.y), yaw = yawOf(turnOf(f, 4));
      const feet = ['footR', 'footL'].map((n) => { const q = at(n, V()); q.x *= 1.35; q.z += n === 'footL' ? .16 : -.12; return [n, q]; });
      S = { hold, wrist: ['L', 'R'].map((s) => turnOf(f, s === 'L' ? 11 : 18)), k, eye, turn: Q().setFromAxisAngle(UP, Math.PI - yaw), x0: p.x, z0: p.z, t: f[0], hip: V(), yaw: 0, spine: at('head', V()).y - at('hips', V()).y, feet, hipY: at('hips', V()).y };
    },
    step(f) {
      const dt = clamp(f[0] - S.t, 0, .1); S.t = f[0]; const room = (p) => V(p.x - S.x0, p.y, p.z - S.z0).applyQuaternion(S.turn).multiplyScalar(S.k);
      const head = room(headOf(f)), back = S.turn.clone().invert(), look = S.turn.clone().multiply(turnOf(f, 4)).multiply(back.clone()), face = V(0, 0, 1).applyQuaternion(look), hy = Math.atan2(face.x, face.z);
      // guess: the hips drift after the head, so a quick move is a lean and a slow one is a step
      const flat = V(head.x, 0, head.z); if (S.hold) { // leaning lowers the head, so how low it is says how far a lean can reach; anything beyond that was a step
        const low = clamp(S.eye - head.y, .012, S.spine * .9), most = Math.sqrt(S.spine ** 2 - (S.spine - low) ** 2), off = flat.clone().sub(S.hip), far = off.length(); if (far > most) S.hip.addScaledVector(off, 1 - most / far);
      } else S.hip.lerp(flat, 1 - Math.exp(-dt / .7)); const lean = flat.sub(S.hip); lean.clampLength(0, S.spine * .75);
      const hands = { R: room(handOf(f, 'R')).sub(S.hip), L: room(handOf(f, 'L')).sub(S.hip) };
      const fwd = V(Math.sin(hy), 0, Math.cos(hy)), ahead = clamp((hands.R.dot(fwd) - hands.L.dot(fwd)) * .38, -.75, .75); // the hand in front brings its shoulder with it
      S.yaw += Math.atan2(Math.sin(hy * .6 - S.yaw), Math.cos(hy * .6 - S.yaw)) * (1 - Math.exp(-dt / .18));
      const up = Math.sqrt(Math.max(.05, S.spine ** 2 - lean.lengthSq())), drop = clamp(S.eye - head.y - (S.spine - up), -.12, S.hipY * .62);
      fig.body.position.y = HIP - drop / 1.12; fig.body.quaternion.setFromAxisAngle(UP, S.yaw); sync();
      const chest = Q().setFromUnitVectors(UP, V(lean.x, up, lean.z).normalize()).multiply(Q().setFromAxisAngle(UP, S.yaw + (hy - S.yaw) * .35 + ahead)); setWorld(fig.torso, chest); setWorld(fig.head, look); sync();
      for (const [n, p] of S.feet) reach(fig, at, sync, n, p);
      for (const s of 'RL') { if (f[s === 'L' ? 22 : 23] > 1) continue; const pole = V(s === 'R' ? -.55 : .55, -.8, -.35).applyAxisAngle(UP, S.yaw + ahead); reach(fig, at, sync, 'hand' + s, hands[s], pole); if (S.hold) { const i = s === 'L' ? 11 : 18, turned = turnOf(f, i).multiply(S.wrist[s === 'L' ? 0 : 1].clone().invert()); setWorld(fig[s === 'L' ? 'handL' : 'hand'], S.turn.clone().multiply(turned).multiply(S.turn.clone().invert())); } }
      sync();
      return { hands, lean };
    },
  };
}
