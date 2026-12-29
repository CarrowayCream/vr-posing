// The mannequin: a plain body made of simple shapes, standing in the same 13 joints as every hero. It answers the same questions as buildHero in cast.js.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { SEGS } from './cast.js';
const CLAY = 0xd9cdb8, JOINT = 0x8d9a98, RIGHT = 0xd99a80, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const ball = (x, y, z, rx, ry, rz) => new THREE.SphereGeometry(1, 24, 16).scale(rx, ry, rz).translate(x, y, z), limb = (r0, r1, len) => new THREE.CylinderGeometry(r0, r1, len, 20).translate(0, -len / 2, 0), box = (x, y, z, w, h, d) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);
const arm = (c) => ({ uarm: [[ball(0, 0, 0, .085, .085, .085), JOINT], [limb(.07, .055, .46), c]], farm: [[ball(0, 0, 0, .062, .062, .062), JOINT], [limb(.056, .04, .46), c]], hand: [[ball(0, 0, 0, .045, .045, .045), JOINT], [ball(0, -.1, .005, .032, .1, .055), c], [ball(0, -.07, .06, .018, .05, .02).rotateX(-.25), c]] });
const leg = (c) => ({ thigh: [[ball(0, -.01, 0, .103, .1, .103), c], [limb(.1, .07, .62), c]], shin: [[ball(0, 0, .005, .075, .075, .075), JOINT], [limb(.068, .045, .47), c]], foot: [[ball(0, 0, 0, .05, .05, .05), JOINT], [ball(0, -.058, .075, .055, .045, .15), c]] });
const ANKLE = -.475, PALM = V(0, -.09, 0);

export function buildDummy() {
  const L = { hips: [[ball(0, 0, 0, .17, .13, .12), CLAY]], waist: [[ball(0, .2, 0, .13, .17, .1), JOINT]], torso: [[ball(0, .56, 0, .245, .3, .145), CLAY], [ball(0, .72, 0, .3, .1, .1), CLAY], [limb(.065, .17, .2).scale(1, 1, .7).translate(0, .96, 0), CLAY], [limb(.06, .065, .2).translate(0, 1.13, 0), JOINT]], head: [[ball(0, .15, .01, .135, .19, .155), CLAY], [ball(0, .13, .165, .02, .04, .03), RIGHT]] }; // the nose shows which way it looks
  for (const s of ['R', 'L']) for (const [k, v] of Object.entries({ ...arm(s === 'R' ? RIGHT : CLAY), ...leg(s === 'R' ? RIGHT : CLAY) })) L[k + s] = v;
  const geo = mergeGeometries(SEGS.flatMap((s, i) => L[s].map(([g, c]) => { const n = g.attributes.position.count, C = new Float32Array(n * 3), I = new Uint16Array(n * 4), W = new Float32Array(n * 4), col = new THREE.Color(c); for (let k = 0; k < n; k++) { col.toArray(C, k * 3); I[k * 4] = i; W[k * 4] = 1; } g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.setAttribute('skinIndex', new THREE.BufferAttribute(I, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(W, 4)); return g; })));
  const bones = SEGS.map(() => { const b = new THREE.Bone(); b.matrixAutoUpdate = b.matrixWorldAutoUpdate = false; return b; }), X = Object.fromEntries(SEGS.map((s, i) => [s, bones[i].matrixWorld])), mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .75 }), mesh = new THREE.SkinnedMesh(geo, mat);
  mesh.bind(new THREE.Skeleton(bones, bones.map(() => new THREE.Matrix4())), new THREE.Matrix4()); mesh.bindMode = 'detached'; mesh.frustumCulled = false; mesh.castShadow = true; mesh.renderOrder = 2;
  const g = new THREE.Group(), q = new THREE.Quaternion(), q2 = new THREE.Quaternion(), p = V(), s = V(), foot = new THREE.Matrix4().makeTranslation(0, ANKLE, 0); g.add(mesh);
  const at = (seg, out, off) => { const j = off || (seg.startsWith('hand') ? PALM : null); return j ? out.copy(j).applyMatrix4(X[seg]) : out.setFromMatrixPosition(X[seg]); };
  return { g, mat, mesh, at, tip: (out, k = 1) => at('handR', out, V(0, PALM.y, .9 * k)),
    sync(f) {
      f.g.updateMatrixWorld(true); X.hips.copy(f.body.matrixWorld); X.torso.copy(f.torso.matrixWorld); X.head.copy(f.head.matrixWorld);
      X.hips.decompose(p, q, s); f.torso.getWorldQuaternion(q2); X.waist.compose(p, q.slerp(q2, .5), s);
      for (const h of ['R', 'L']) { X['uarm' + h].copy(f['arm' + h].matrixWorld); X['farm' + h].copy(f['el' + h].matrixWorld); X['hand' + h].copy((h === 'R' ? f.hand : f.handL).matrixWorld); X['thigh' + h].copy(f['leg' + h].matrixWorld); X['shin' + h].copy(f['kn' + h].matrixWorld); X['foot' + h].multiplyMatrices(X['shin' + h], foot); }
    } };
}
