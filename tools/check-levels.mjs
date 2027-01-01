// node tools/check-levels.mjs [tries] [theme]: a patient player builds every level, with the picks made at random, in the game's own physics.
// Run the themes side by side: sh tools/check-all.sh. It tries places from the lowest up and keeps the first where the pile stays put. A level counts as sound if every one of the tries can be built.
import { draw } from '../src/art/index.js'; import { THEMES, TAPED, sizeOf, PER, benchOf, kindsIn, VIEW, tapedIn, jamIn, leadIn } from '../src/themes.js'; import { collider, hull } from '../src/collider.js'; import { benchBody, bodyFor, worldFor, load as heft, deal, tapeDown, jamAt, landing } from '../src/bench.js'; import { pathToFileURL } from 'node:url';
// Everything comes from straight above, and in a shuffled order that stays the same for all goes at one try, as in the game
const tries = +process.argv[2] || 3, only = process.argv[3]; let seed = 11; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const shapes = {}; const shape = k => shapes[k] ??= collider(draw(k).parts, sizeOf(k));
const save = w => Object.assign(w.bodies.map(b => [b, b.x, b.y, b.a]), { glued: [...w.glued] }), load = (w, s) => { w.bodies = s.map(q => q[0]); w.glued = [...s.glued]; for (const [b, x, y, a] of s) if (!b.fixed || b.swing) b.stop().place(x, y, a); w.known.clear(); w.wake(); };
// the angles an object can come to rest at on a level place, the steadiest first: [angle, how far it can tip]
const rests = {}; const restsOf = k => rests[k] ??= (() => { const H = hull(shape(k).polys.flatMap(p => p.v)), out = []; H.forEach((p, i) => { const q = H[(i + 1) % H.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]), t = -(p[0] * (q[0] - p[0]) + p[1] * (q[1] - p[1])) / l; if (t < 0.02 || t > l - 0.02) return; const high = Math.abs(p[0] * (q[1] - p[1]) - p[1] * (q[0] - p[0])) / l; out.push([-Math.atan2(q[1] - p[1], q[0] - p[0]), Math.min(t, l - t), high]); }); out.sort((a, b) => a[2] - b[2]); const keep = []; for (const o of out) if (!keep.some(k => Math.abs(Math.atan2(Math.sin(k[0] - o[0]), Math.cos(k[0] - o[0]))) < 0.3)) keep.push(o); return keep.slice(0, 6); })();
const stick = (w, taped, rule) => { for (const [k, x, a] of taped) w.add(tapeDown(bodyFor(k, shape(k), rule, true), x, a)); };
const dealt = (kinds, fresh, taped, lead = null) => deal(kinds.filter(k => !taped.some(t => t[0] === k)), shape, fresh, rnd, process.env.FREE === '1', lead);
export function build(kinds, W, mix = 0, rule = 'plain', fresh = null, taped = [], tall = 0, lay = 0, jams = [], cuts = {}, order = null) {      // cuts: { kind: its two halves } for what is cut before it is put up
  const w = worldFor(rule); w.add(benchBody(W, rule, heft(kinds, shape))); stick(w, taped, rule); let left = (order ?? dealt(kinds, fresh, taped)).flatMap(k => cuts[k] ?? [k]).map(k => Object.assign(bodyFor(k, shape(k), rule), { kind: k, luck: 1 + (rnd() - 0.5) * mix, jam: jams.filter(j => j[0] === k).map(j => jamAt(shape(k), j[1], j[2]))[0] })), looks = 0; const steps = [];
  // `tall`: builds upwards until the pile is that high, and then goes on as usual. `lay`: so many things are laid out below first
  const top = () => Math.max(0, ...w.bodies.slice(1).map(b => b.box.y1));
  while (left.length) {
    let done = false; const up = steps.length >= lay && top() < tall;
    for (const b of left.slice(0, 1)) {
      const spots = []; for (const [a, f] of restsOf(b.kind)) for (let x = -W / 2 + 0.1; x <= W / 2 - 0.1; x += 0.2) { const y = landing(w, b, x, a, top() + 4); if (y === null) continue; if (b.box.y1 < VIEW - 0.5) spots.push([(up ? -b.box.y1 - Math.min(f, 0.5) * 1.5 + Math.abs(x) * 0.25 : b.box.y1 - Math.min(f, 0.5) + Math.abs(x) * 0.1) + rnd() * mix * 0.6, x, y, a]); }
      spots.sort((p, q) => p[0] - q[0]); const was = save(w);
      for (const [, x, y, a] of spots.slice(0, 45)) {
        looks++; const go = (dx, da) => { w.add(b.stop().place(x, y, a)); const h = da || dx ? w.above(b, x + dx, y, a + da) : y; b.place(x + dx, h + 0.03, a + da); const from = save(w); for (let i = 0; i < 260 && !w.asleep; i++) { w.step(); if (i % 8 === 7 && from.some(([q, X, Y, A]) => !q.fixed && (Math.abs(q.a - A) > 0.5 || Math.hypot(q.x - X, q.y - Y) > 0.5))) return false; } return from.every(([q, X, Y, A]) => q.fixed || (Math.abs(q.a - A) < 0.5 && Math.hypot(q.x - X, q.y - Y) < 0.5)) && w.pace < 0.12; };
        // only what also holds when the hand is a little off to either side counts, so no level needs luck
        if (!go(0, 0)) { load(w, was); continue; } load(w, was); if (!go(0.07, 0.07)) { load(w, was); continue; } load(w, was); if (!go(-0.07, -0.07)) { load(w, was); continue; } load(w, was); done = go(0, 0); if (done) { steps.push([b.kind, a, x, y]); break; } load(w, was);
      }
      if (done) { left = left.filter(q => q !== b); break; }
    }
    if (!done) return { ok: false, left: left.length, looks, names: left.map(b => b.kind) };
  }
  for (let i = 0; i < 300; i++) { w.wake(); w.step(); } const ok = w.bodies.every(q => q.y > -1); return { ok, left: 0, looks, steps, high: top() };
}
// the same tower once more from nothing, without the tries that failed: true if it still stands
export function again(W, steps, rule = 'plain', taped = []) { const w = worldFor(rule); w.add(benchBody(W, rule, heft(steps.map(s => s[0]), shape))); stick(w, taped, rule); for (const [kind, r, x, y] of steps) { const b = bodyFor(kind, shape(kind), rule), a = r, h = w.above(b, x, y + 0.02, a, 30); w.add(b.stop().place(x, h + 0.01, a)); for (let i = 0; i < 260 && !w.asleep; i++) { w.step(); if (w.bodies.some(q => q.y < -1)) return false; } } return true; }
if (import.meta.url === pathToFileURL(process.argv[1]).href) main();
function main() {
// node tools/check-levels.mjs plans [category] [how many of each]: towers for levels 4, 7 and 10, for tools/replay.js to build again in the game itself
// `taped` instead of `plans`: the levels where something is taped to the table
if (process.argv[2] === 'plans' || process.argv[2] === 'taped') {
  let frail = 0; const out = []; THEMES.forEach((T, k) => { if (only && T.id !== only) return; for (let q = 0; q < +(process.argv[4] ?? 1); q++) for (const n of process.argv[2] === 'taped' ? Object.keys(TAPED[T.id] ?? {}).map(Number) : [3, 6, 9]) { const more = [...T.more], picks = Array.from({ length: n }, () => more.splice(rnd() * more.length | 0, 1)[0]); for (let go = 0; go < 20; go++) { const r = build(kindsIn(k, n, picks), benchOf(k, n), go * 0.4, T.rule, picks.at(-1), tapedIn(k, n)); if (r.ok && (again(benchOf(k, n), r.steps, T.rule, tapedIn(k, n)) || !++frail)) { out.push({ k, n, picks, steps: r.steps }); break; } } } }); console.error(only, 'plans', out.length, 'too frail', frail); console.log(JSON.stringify(out)); process.exit();
}
let bad = 0; const level = +process.argv[4];      // only this one, 1 to 10: levels can be checked side by side
THEMES.forEach((T, k) => { if (only && T.id !== only) return; const row = [], stuck = {};
  for (let n = 0; n < PER; n++) { if (level && n !== level - 1) continue; const lost = []; let won = 0, high = 0, looks = 0, worst = 0, again = 0; for (let q = 0; q < tries; q++) { const more = [...T.more], picks = []; for (let i = 0; i < n; i++) picks.push(more.splice(rnd() * more.length | 0, 1)[0]); const kinds = kindsIn(k, n, picks), order = dealt(kinds, n ? kinds.at(-1) : null, tapedIn(k, n), leadIn(k, n)); let r; for (let go = 0; go < 20; go++) { r = build(kinds, benchOf(k, n), go * 0.4, T.rule, n ? kinds.at(-1) : null, tapedIn(k, n), 0, 0, jamIn(k, n), {}, order); if (r.ok) { again += go; break; } for (const m of r.names ?? ['(slid off)']) stuck[m] = (stuck[m] ?? 0) + 1; } if (!r.ok) lost.push(order.join(' > ') + ' | stuck at ' + r.names?.[0]); won += r.ok; high = Math.max(high, r.high ?? 0); looks += r.looks; worst = Math.max(worst, r.left); } if (won < tries) bad++; row.push(`${n + 1}: ${won}/${tries}${worst ? ' (' + worst + ' over)' : ''} h${high.toFixed(1)} w${benchOf(k, n)} t${(looks / tries).toFixed(0)} retries ${again}${lost.map(o => '\n      LOST ' + o).join('')}`); }
  console.log(T.id + '\n  ' + row.join('\n  ') + '\n  hardest to place: ' + Object.entries(stuck).sort((a, b) => b[1] - a[1]).slice(0, 7).map(e => e.join(' ')).join(', ')); });
console.log(bad ? bad + ' levels need another look' : 'every level can be built'); if (bad) process.exitCode = 1;

}
