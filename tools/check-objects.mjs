// node tools/check-objects.mjs: every object of every theme can be drawn and has a sound shape to balance with
import { draw } from '../src/art/index.js'; import { THEMES, all, sizeOf } from '../src/themes.js'; import { collider } from '../src/collider.js';
let bad = 0; const seen = new Set();
for (const t of THEMES) { const A = all(t); if (t.more.length < 10) { bad++; console.log('PROBLEM', t.id, 'has too few to pick from'); } let sum = 0; const row = [];
  for (const k of A) { if (seen.has(k)) { bad++; console.log('PROBLEM twice:', k); } seen.add(k); try { const c = collider(draw(k).parts, sizeOf(k)); sum += c.area; if (!c.polys.length || !(c.area > 0.2) || !Number.isFinite(c.inertia)) throw Error('no shape'); row.push(`${k} ${c.w.toFixed(1)}x${c.h.toFixed(1)} (${c.polys.length})`); } catch (e) { bad++; console.log('PROBLEM', k, e.message); } }
  console.log(t.id, 'area', sum.toFixed(1), row.join(', ')); }
console.log(seen.size, 'objects,', bad, 'problems'); if (bad) process.exitCode = 1;
