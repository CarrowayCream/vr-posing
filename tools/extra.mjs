// Moves the game keeps outside its usual places, each with an id of its own here:
//   h2, h3 ...   what follows a held attack (`kicks` in data.js)
//   sideR, sideL, back   strikes by where the stick points (`ways` in data.js; the sums are those of wayOf in sim.js)
// `was` is the id the game itself gives them, so it cannot yet tell them from that move. Self-contained: the capture tool runs it inside the page.
export function extras(F) {
  const out = (F.kicks || []).map((k, i) => ({ ...k.m, id: `h${i + 2}`, was: k.m.id, name: k.name })), W = F.ways; if (!W) return out;
  const of = ({ from, ...o }) => ({ ...F.L[from], dmg: F.L[0].dmg, fin: 0, ...o, was: F.L[from].id });
  if (W.side) for (const [id, c, name] of [['sideR', -1, 'Strike to his right'], ['sideL', 1, 'Strike to his left']]) { const m = of(W.side); out.push({ ...m, id, name, arc: Math.min(6, m.arc * 1.25), side: .5 * c, dir: c > 0 ? -1 : 1, lunge: m.lunge * .5 }); }
  if (W.back) out.push({ ...of(W.back), id: 'back', name: 'Strike stepping back', lunge: -15 });
  return out;
}
