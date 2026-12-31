// The piles on the home screen, one for each category: dropped by the game's own physics many times over, keeping the one that stands most neatly.
//   node tools/piles.mjs [category]: prints its lines for src/piles.js
import { benchBody, bodyFor, worldFor } from '../src/bench.js'; import { draw } from '../src/art/index.js'; import { collider } from '../src/collider.js'; import { THEMES, sizeOf } from '../src/themes.js';
const shapes = {}, shape = k => shapes[k] ??= collider(draw(k).parts, sizeOf(k));
// from the bottom up
const WANT = { critters: ['elephant', 'pig', 'turtle', 'penguin', 'bunny', 'snail'], fruit: ['crate', 'watermelon', 'pineapple', 'banana', 'apple', 'pear'], tea: ['teapot', 'cakestand', 'teacup', 'cupcake', 'macarons', 'plate'], circus: ['podium', 'weight', 'tent', 'popcorn', 'balloondog', 'tophat'], moon: ['moonrock', 'capsule', 'astronaut', 'ufo', 'rocket', 'star'] };
let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, only = process.argv[2], out = {};
for (const T of THEMES) { if (only && only !== T.id) continue; let best = null; const until = Date.now() + 9000;
  while (Date.now() < until) {
    const w = worldFor('plain'), names = [...WANT[T.id]]; for (let i = names.length - 1; i > 2; i--) { const j = 2 + (rnd() * (i - 1) | 0); [names[i], names[j]] = [names[j], names[i]]; } w.add(benchBody(8.4, 'plain')); let fell = false; const put = [];
    for (const k of names) { const b = bodyFor(k, shape(k), 'plain'), x = (rnd() - 0.5) * 4.4, y = w.above(b, x, 0.02, 0, 30); w.add(b.stop().place(x, y + 0.01, 0)); put.push([k, b]); for (let i = 0; i < 200 && !w.asleep; i++) w.step(); if (put.some(([, b]) => b.y < 0 || Math.abs(b.a) > 0.6)) { fell = true; break; } }
    if (fell) continue; for (let i = 0; i < 300; i++) { w.wake(); w.step(); } if (w.pace > 0.02 || put.some(([, b]) => b.y < 0 || Math.abs(b.a) > 0.6)) continue;
    const x0 = Math.min(...put.map(p => p[1].box.x0)), x1 = Math.max(...put.map(p => p[1].box.x1)), high = Math.max(...put.map(p => p[1].box.y1)), lean = put.reduce((s, p) => s + Math.abs(p[1].a), 0), m = (x0 + x1) / 2, cost = lean * 1.2 + Math.abs(high - 4.5) * 2 + Math.max(0, x1 - x0 - 5) * 1.5;
    if (!best || cost < best.cost) best = { cost, high, wide: x1 - x0, list: put.map(([k, b]) => [k, +(b.x - m).toFixed(3), +b.y.toFixed(3), +b.a.toFixed(3)]) };
  }
  if (!best) { console.error(T.id, 'nothing stands'); continue; } out[T.id] = best.list; console.error(T.id, best.cost.toFixed(2), 'high', best.high.toFixed(2), 'wide', best.wide.toFixed(2)); }
for (const k in out) console.log(`  ${k}: ${JSON.stringify(out[k]).replaceAll('"', "'").replaceAll(',', ', ')},`);
