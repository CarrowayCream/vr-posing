// Brings the game's current animation code and Guo San's built-in moves into this app: node tools/fromgame.mjs <folder with the game's files>
// A move follows the one before it when it starts in the pose that one ends in, as on the posing page.
// Needs anim.js, cast.js, data.js, poses.js and version.js from the game, and FIGHTERS for the timing check.
import { readFileSync as rd, writeFileSync as wr } from 'node:fs'; import { resolve } from 'node:path'; import { pathToFileURL } from 'node:url';
const dir = resolve(process.argv[2]), src = new URL('../src/', import.meta.url), use = (f) => import(pathToFileURL(`${dir}/${f}`)), HERO = 'peasant';
const { CLIPS } = await use('poses.js'), { FIGHTERS } = await use('data.js'), { VERSION } = await use('version.js'), seeds = JSON.parse(rd(new URL('seeds.json', src), 'utf8'));
wr(new URL('anim.js', src), rd(`${dir}/anim.js`)); const cast = rd(`${dir}/cast.js`, 'utf8'), url = 'new URL(`./assets/${n}.glb`, import.meta.url).href'; if (cast.split(url).length !== 2) throw Error('cast.js loads its models another way now');
wr(new URL('cast.js', src), cast.replace(url, 'globalThis.MODELS[n]()'));
const F = FIGHTERS[HERO], moves = {}; for (const [k, v] of Object.entries(F)) if (k !== 'L2') for (const m of Array.isArray(v) ? v : [v]) if (m && typeof m === 'object' && m.hit && m.can && m.id) moves[m.id] ??= m;
for (const id in moves) { const m = moves[id], s = seeds[id]; if (!s) { console.log('NEW MOVE, not in this app:', id); continue; } const t = { load: m.load ?? (m.hit > .12 ? m.hit * .6 : 0), hit: m.hit, can: m.can }; for (const k in t) if (Math.abs(t[k] - s[k]) > .001) { console.log(id, k, s[k], '->', t[k]); s[k] = +t[k].toFixed(4); } }
const C = CLIPS[HERO] || {}, same = (a, b) => a.y === b.y && JSON.stringify(a.q) === JSON.stringify(b.q), name = (p) => p === 0 ? 'Start' : p === 3 ? 'End' : Math.abs(p - 1) < .02 ? 'Wind-up' : Math.abs(p - 2) < .02 ? 'Hit' : 'Key';
for (const id in C) { const c = C[id]; Object.assign(seeds[id], { kind: c.kind, legs: c.legs, aim: c.aim, keys: c.keys.map((k) => ({ p: k.p, name: name(k.p), ease: k.ease, y: k.y, q: k.q })) }); const b = { l1: 'idle', l2: 'l1', l3: 'l2' }[id], from = b && C[b] && same(C[b].keys.at(-1), c.keys[0]) ? b : ''; if (from) seeds[id].from = from; else delete seeds[id].from; console.log(id, c.keys.length, 'keys', from ? `follows ${from}` : ''); }
wr(new URL('seeds.json', src), JSON.stringify(seeds)); wr(new URL('game.json', src), JSON.stringify({ version: VERSION })); console.log('game', VERSION);
