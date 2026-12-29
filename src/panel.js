// The dashboard that hangs in the room: a drawn board you point at, and beside it a picture of the two controllers.
// It knows nothing about posing. It gets a list of widgets and says which one a beam is on.
// widget: { id, x, y, w, h, t: text, on: lit, main, off: greyed out, act(u), drag(u), end(), tab, paint }   u runs 0 to 1 across the widget
import * as THREE from 'three';
export const W = 1344, H = 1130, SIDE = 704, WIDE = 1.12; // drawing size in pixels, width of the whole thing in meters
const C = { bg: '#12282c', pane: '#19363b', line: '#42676d', ink: '#f1f5f1', dim: '#b5cbc9', hot: '#ff7a59', pick: '#ffe08a', load: '#3d7f86', rec: '#41666b' }, FONT = '"Segoe UI",Roboto,system-ui,sans-serif', ALL = W + SIDE, U = WIDE / ALL;
const font = (x, size, w = 600) => { x.font = `${w} ${size}px ${FONT}`; };
const board = (w, h, left) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; const m = new THREE.Mesh(new THREE.PlaneGeometry(w * U, h * U), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, transparent: true })); m.renderOrder = 60; /* after the grab dots, which would shine through */ m.position.x = (left + w / 2 - ALL / 2) * U; return { cv, x: cv.getContext('2d'), tex, m }; };
const sheet = (color, opacity, z, order) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color, transparent: true, opacity, toneMapped: false, depthWrite: false })); m.position.z = z; m.renderOrder = order; m.visible = false; return m; };

// ---------- the picture of the controllers ----------
// part: [gamepad button number, or 's' for the stick; where it sits on the drawing; name; what it does]
const PARTS = {
  left: [[5, 12, -62, 'Y', 'Small or life size'], [4, 36, -16, 'X', 'Save this pose'], ['s', -32, -30, 'Stick', 'Turn the doll'], [3, -32, -30, 'Press stick', 'Bring this panel to you'], [0, 0, -128, 'Trigger', 'Press a button here, or grab a dot'], [1, -58, 70, 'Grip', 'Move the doll, or this panel']],
  right: [[5, -12, -62, 'B', 'Play or stop'], [4, -36, -16, 'A', 'Snapshot mode on. Then: snapshot'], ['s', 32, -30, 'Stick', 'Previous or next key'], [3, 32, -30, 'Press stick', 'Undo'], [0, 0, -128, 'Trigger', 'Press a button here, or grab a dot'], [1, 58, 70, 'Grip', 'Both grips: resize the doll']],
};
const BOTH = { x: 32, y: 1040, w: 648, h: 68 };
const rowAt = (side, i) => ({ x: 236, y: (side === 'left' ? 128 : 604) + i * 70, w: 444, h: 64 });
function drawControllers(x) {
  x.fillStyle = C.bg; x.fillRect(0, 0, SIDE, H); x.fillStyle = C.line; x.fillRect(0, 0, 3, H);
  for (const side of ['left', 'right']) {
    const top = side === 'left' ? 128 : 604, cx = 122, cy = top + 190; x.fillStyle = C.pick; font(x, 34, 700); x.textAlign = 'left'; x.textBaseline = 'alphabetic'; x.fillText(side === 'left' ? 'Left hand' : 'Right hand', 32, top - 32);
    const P = PARTS[side], m = side === 'left' ? 1 : -1;
    P.forEach(([, px, py], i) => { const r = rowAt(side, i); x.strokeStyle = '#7fa3a5'; x.lineWidth = 2; x.beginPath(); x.moveTo(r.x - 4, r.y + 32); x.lineTo(r.x - 18, r.y + 32); x.lineTo(cx + px, cy + py); x.stroke(); });
    x.save(); x.translate(cx, cy); x.scale(m, 1); // seen from above, front at the top
    x.fillStyle = '#26474c'; x.strokeStyle = '#8fb0b1'; x.lineWidth = 3; x.beginPath(); x.roundRect(-30, -150, 60, 66, 22); x.fill(); x.stroke(); // trigger
    x.beginPath(); x.roundRect(-74, 34, 34, 82, 15); x.fill(); x.stroke(); // grip
    x.fillStyle = '#dfe7e4'; x.strokeStyle = '#8fb0b1'; x.beginPath(); x.ellipse(0, -36, 76, 74, 0, 0, 7); x.fill(); x.stroke(); x.beginPath(); x.moveTo(-50, 16); x.bezierCurveTo(-54, 80, -46, 130, -30, 168); x.quadraticCurveTo(0, 190, 30, 168); x.bezierCurveTo(44, 120, 50, 80, 52, 18); x.fill();
    x.fillStyle = '#26474c'; x.beginPath(); x.arc(-32, -30, 28, 0, 7); x.fill(); x.fillStyle = '#5b8186'; x.beginPath(); x.arc(-32, -30, 17, 0, 7); x.fill(); x.restore();
    for (const [n, px, py, t] of P) if (n === 4 || n === 5) { x.fillStyle = '#26474c'; x.beginPath(); x.arc(cx + px, cy + py, 20, 0, 7); x.fill(); x.fillStyle = C.ink; font(x, 24, 700); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t, cx + px, cy + py + 1); }
    P.forEach(([, px, py, t, d], i) => { const r = rowAt(side, i); if (typeof P[i][0] !== 'number' || P[i][0] < 3) { x.fillStyle = C.pick; x.beginPath(); x.arc(cx + px, cy + py, 6, 0, 7); x.fill(); } x.fillStyle = C.pane; x.beginPath(); x.roundRect(r.x, r.y, r.w, r.h, 10); x.fill(); x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillStyle = C.pick; font(x, 24, 700); x.fillText(t, r.x + 16, r.y + 19); x.fillStyle = C.ink; font(x, 26, 500); x.fillText(d, r.x + 16, r.y + 46, r.w - 28); });
  }
  x.fillStyle = C.pane; x.beginPath(); x.roundRect(BOTH.x, BOTH.y, BOTH.w, BOTH.h, 10); x.fill(); x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillStyle = C.pick; font(x, 24, 700); x.fillText('In snapshot mode', BOTH.x + 16, BOTH.y + 20); x.fillStyle = C.ink; font(x, 26, 500); x.fillText('Squeezing both triggers also takes the snapshot', BOTH.x + 16, BOTH.y + 48, BOTH.w - 28);
}

const wrap = (x, t, w) => { const L = ['']; for (const s of t.split(' ')) { const q = L.at(-1) ? `${L.at(-1)} ${s}` : s; if (x.measureText(q).width <= w || !L.at(-1)) L[L.length - 1] = q; else L.push(s); } return L; };

export function createPanel() {
  const g = new THREE.Group(), main = board(W, H, 0), pic = board(SIDE, H, W); g.add(main.m, pic.m); drawControllers(pic.x); pic.tex.needsUpdate = true;
  const back = new THREE.Mesh(new THREE.PlaneGeometry(ALL * U, H * U).rotateY(Math.PI), new THREE.MeshBasicMaterial({ color: 0x0c1c1f, toneMapped: false, transparent: true })); back.renderOrder = 60; back.position.z = -.002; g.add(back);
  const put = (m, x, y, w, h) => { m.scale.set(w * U, h * U, 1); m.position.x = (x + w / 2 - ALL / 2) * U; m.position.y = (H / 2 - y - h / 2) * U; };
  const hover = [0, 1].map(() => sheet(0xffffff, .2, .001, 61)), head = sheet(0xffffff, 1, .0015, 62), spots = [0, 1].map(() => { const m = sheet(0xffe08a, 1, .002, 63); m.geometry = new THREE.CircleGeometry(.5, 20); m.scale.setScalar(.012); return m; }); g.add(...hover, head, ...spots);
  const lit = {}; for (const s of ['left', 'right']) PARTS[s].forEach(([n], i) => { const m = sheet(0xffe08a, .38, .001, 61), r = rowAt(s, i); put(m, W + r.x, r.y, r.w, r.h); lit[s + n] = m; g.add(m); });
  { const m = sheet(0xffe08a, .38, .001, 61); put(m, W + BOTH.x, BOTH.y, BOTH.w, BOTH.h); lit.both0 = m; g.add(m); }
  const plane = new THREE.Plane(), n = new THREE.Vector3(), p0 = new THREE.Vector3(), ray = new THREE.Ray(), hit = new THREE.Vector3(); let widgets = [], drawn = '', next = 0;
  return {
    g, canvas: main.cv, get widgets() { return widgets; },
    // where a beam meets the board, in drawing pixels, or null. free = also off the edge, for a drag that wandered away
    aim(from, dir, free) { g.updateWorldMatrix(true, false); n.set(0, 0, 1).transformDirection(g.matrixWorld); if (n.dot(dir) > -.05) return null; plane.setFromNormalAndCoplanarPoint(n, p0.setFromMatrixPosition(g.matrixWorld)); if (!ray.set(from, dir).intersectPlane(plane, hit)) return null; const far = hit.distanceTo(from); g.worldToLocal(hit); const x = hit.x / U + ALL / 2, y = H / 2 - hit.y / U; return free || (x >= 0 && x <= ALL && y >= 0 && y <= H) ? { x, y, far } : null; },
    at(q) { return q && widgets.find((w) => !w.off && w.act && q.x >= w.x && q.x <= w.x + w.w && q.y >= w.y && q.y <= w.y + w.h); },
    // where a widget is in the room, for tests
    spot(id, u = .5, v = .5) { const w = widgets.find((k) => k.id === id); if (!w) return null; g.updateWorldMatrix(true, false); return g.localToWorld(new THREE.Vector3((w.x + w.w * u - ALL / 2) * U, (H / 2 - w.y - w.h * v) * U, 0)); },
    point(i, q, w) { spots[i].visible = !!q; if (q) { spots[i].position.x = (q.x - ALL / 2) * U; spots[i].position.y = (H / 2 - q.y) * U; } hover[i].visible = !!w && !w.drag; if (w) put(hover[i], w.x, w.y, w.w, w.h); },
    light(side, b, on) { const m = lit[side + b]; if (m) m.visible = on; },
    playhead(x, y, h) { head.visible = x !== null; if (x !== null) put(head, x - 2, y, 4, h); },
    // draws again only when something changed, and at most eight times a second: sending the picture to the graphics chip is slow
    draw(now, key, make) {
      if (key === drawn || now < next) return; drawn = key; next = now + (g.visible ? 120 : 30); const x = main.x; x.fillStyle = C.bg; x.fillRect(0, 0, W, H); widgets = make(x, C, font);
      for (const w of widgets) { if (w.paint) { w.paint(x, w); continue; } if (w.t === undefined) continue; x.globalAlpha = w.off ? .38 : 1; x.fillStyle = w.main ? C.hot : w.on ? w.tab ? C.pick : C.ink : w.tab ? C.bg : C.pane; x.strokeStyle = w.main || w.on || w.tab ? x.fillStyle : C.line; x.lineWidth = 2; x.beginPath(); x.roundRect(w.x, w.y, w.w, w.h, 12); x.fill(); x.stroke(); x.fillStyle = w.main || w.on ? C.bg : C.ink; let s = w.size || 29; font(x, s); x.textBaseline = 'middle'; const left = w.left; x.textAlign = left ? 'left' : 'center'; const L = left ? [w.t] : wrap(x, w.t, w.w - 18); L.forEach((t, i) => x.fillText(t, left ? w.x + 20 : w.x + w.w / 2, w.y + w.h / 2 + (i - (L.length - 1) / 2) * (s + 4) + 1, w.w - (left ? 36 : 14))); x.globalAlpha = 1; }
      main.tex.needsUpdate = true;
    },
  };
}
