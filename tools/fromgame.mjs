// Brings the game's current animation code and every hero's starting moves into this app:
//   node tools/fromgame.mjs <folder with the game's files> [captured.json]
// Needs anim.js, cast.js, data.js, poses.js and version.js from the game. captured.json holds the poses the game makes in code, for all heroes:
// make it with tools/capture.cjs.txt from the posing page when view.js or a hero's moves changed. Without it the poses here now are kept and only timing, names and built-in clips are updated.
import { readFileSync as rd, writeFileSync as wr } from 'node:fs'; import { createHash } from 'node:crypto'; import { resolve } from 'node:path'; import { pathToFileURL } from 'node:url';
const dir = resolve(process.argv[2]), src = new URL('../src/', import.meta.url), use = (f) => import(pathToFileURL(`${dir}/${f}`)), json = (u) => JSON.parse(rd(u, 'utf8'));
const { CLIPS } = await use('poses.js'), { FIGHTERS } = await use('data.js'), { VERSION } = await use('version.js'), old = json(new URL('seeds.json', src)), from = process.argv[3] ? json(process.argv[3]) : old;
wr(new URL('anim.js', src), rd(`${dir}/anim.js`)); const cast = rd(`${dir}/cast.js`, 'utf8'), url = 'new URL(`./assets/${n}.glb`, import.meta.url).href'; if (cast.split(url).length !== 2) throw Error('cast.js loads its models another way now');
wr(new URL('cast.js', src), cast.replace(url, 'globalThis.MODELS[n]()'));
const ORDER = ['peasant', 'mycenaean', 'berserker', 'islander', 'knight', 'neanderthal', 'hunter', 'soldier'], SKIP = ['l4']; // l4 is a counter; the game's import refuses it
for (const h in FIGHTERS) if (!FIGHTERS[h].locked && !ORDER.includes(h)) console.log('NEW HERO, not in this app:', h);
const same = (a, b) => a.y === b.y && JSON.stringify(a.q) === JSON.stringify(b.q), keyName = (p) => p === 0 ? 'Start' : p === 3 ? 'End' : Math.abs(p - 1) < .02 ? 'Wind-up' : Math.abs(p - 2) < .02 ? 'Hit' : 'Key', seeds = {}, heroes = {};
for (const h of ORDER) {
  const F = FIGHTERS[h], S = from[h], moves = {}, C = CLIPS[h] || {}; for (const [k, v] of Object.entries(F)) if (k !== 'L2') for (const m of Array.isArray(v) ? v : [v]) if (m && typeof m === 'object' && m.hit && m.can && m.id) moves[m.id] ??= m;
  const L = F.L.filter((q) => S[q.id]), label = (m) => { const c = S[m], i = L.findIndex((q) => q.id === m); return c.kind === 'parry' ? `Parry: ${F.parry.name}` : c.kind === 'dash' ? `Dash: ${F.dash.name}` : m === 'guard' ? 'Fighting stance' : m === 'idle' ? 'Standing around' : m === 'a' ? `In the air: ${moves.a?.name || (h === 'peasant' ? 'flying kick' : 'attack')}` : m === 'h' ? F.stance?.name && h !== 'soldier' ? `${F.stance.name} (held attack)` : F.heavy?.name || 'Held attack' : L[i].fin ? 'Finisher' : L.length > 1 ? `Strike ${i + 1}` : 'Strike'; };
  const O = seeds[h] = {}; for (const m in S) { if (SKIP.includes(m)) continue; const c = S[m], q = moves[m], t = q ? { load: q.load ?? (q.hit > .12 ? q.hit * .6 : 0), hit: q.hit, can: q.can } : { load: c.load, hit: c.hit, can: c.can }; for (const k in t) t[k] = +t[k].toFixed(4); O[m] = { label: label(m), kind: c.kind, ...t, legs: c.legs, aim: c.aim, keys: c.keys }; }
  for (const m in moves) if (!O[m] && !SKIP.includes(m)) console.log(h, 'has a move that is not in this app:', m);
  for (const m in C) { const c = C[m], b = { l1: 'idle', l2: 'l1', l3: 'l2' }[m]; Object.assign(O[m], { kind: c.kind, legs: c.legs, aim: c.aim, keys: c.keys.map((k) => ({ p: k.p, name: keyName(k.p), ease: k.ease, y: k.y, q: k.q })) }); if (b && C[b] && same(C[b].keys.at(-1), c.keys[0])) O[m].from = b; } // starts where the move before it ends, as on the posing page
  const file = new RegExp(`\\b${h}: \\{ real: '(\\w+)'`).exec(cast)[1]; heroes[h] = { name: F.name, file, stamp: createHash('sha256').update(rd(new URL(`../assets/${file}.glb`, src))).digest('hex').slice(0, 8) };
  for (const m in O) { const w = old[h]?.[m]; if (!w) console.log(h, m, 'new here'); else if (JSON.stringify(w) !== JSON.stringify(O[m])) console.log(h, m, 'changed:', Object.keys(O[m]).filter((k) => JSON.stringify(w[k]) !== JSON.stringify(O[m][k])).join(', ')); }
}
wr(new URL('seeds.json', src), JSON.stringify(seeds)); wr(new URL('heroes.json', src), JSON.stringify(heroes)); wr(new URL('game.json', src), JSON.stringify({ version: VERSION })); console.log('game', VERSION);
