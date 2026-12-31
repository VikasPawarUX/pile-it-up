// node tools/check-extras.mjs: today's piles and the challenges once more, under the rules as they are now. Names those that cannot be built.
import { DAILY, DARES } from '../src/extras.js'; import { build, again } from './check-levels.mjs';
let bad = 0; const list = [...DAILY.map((d, i) => ['daily', i, d]), ...DARES.map((d, i) => ['dare', i, d])], [part, of] = (process.argv[2] ?? '0/1').split('/').map(Number);
list.forEach(([type, i, d], n) => { if (n % of !== part) return; let ok = false; for (let t = 0; t < 12 && !ok; t++) { const r = build(d.kinds, d.width, t * 0.06, d.rule); ok = r.ok && again(d.width, r.steps, d.rule); } if (!ok) { bad++; console.log('PROBLEM', type, i + 1, d.rule, d.width); } });
console.log(`part ${part}: ${bad} problems`);
