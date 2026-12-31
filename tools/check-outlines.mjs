// node tools/check-outlines.mjs [kind]: how far the shape that touches is from the outline that is drawn, in units (a mug is about 1 high)
import { draw } from '../src/art/index.js'; import { THEMES, HALVES, all, sizeOf } from '../src/themes.js'; import { collider } from '../src/collider.js';
const seg = (p, a, b) => { const x = b[0] - a[0], y = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * x + (p[1] - a[1]) * y) / (x * x + y * y || 1))); return Math.hypot(p[0] - a[0] - x * t, p[1] - a[1] - y * t); };
const within = (p, P) => { let q = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if (P[i][1] > p[1] !== P[j][1] > p[1] && p[0] < (P[j][0] - P[i][0]) * (p[1] - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) q = !q; return q; };
const dist = (p, L) => Math.min(...L.map(P => P.reduce((m, a, i) => Math.min(m, seg(p, a, P[(i + 1) % P.length])), 9)));
// the points along the outside of a set of outlines that lie furthest from another set
const off = (A, B) => { let m = 0, at = null; for (const P of A) P.forEach((a, i) => { const b = P[(i + 1) % P.length], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.03)); for (let k = 0; k < n; k++) { const p = [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]; if (A.some(Q => Q !== P && within(p, Q) && dist(p, [Q]) > 0.002) || B.some(Q => within(p, Q))) continue; const d = dist(p, B); if (d > m) { m = d; at = p; } } }); return [m, at]; };
const WORST = 0.03, kinds = process.argv[2] ? [process.argv[2]] : [...THEMES.flatMap(all), ...Object.values(HALVES).flat()], rows = [];
for (const k of kinds) { const parts = draw(k).parts, s = sizeOf(k), c = collider(parts, s), D = parts.filter(p => !p.ghost).map(p => p.O.map(q => [q[0] * s - c.cx, -q[1] * s - c.cy])), C = c.polys.map(p => p.pts ?? p.v ?? p); const [a, pa] = off(C, D), [b, pb] = off(D, C); rows.push([k, a, b, pa, pb]); }
rows.sort((a, b) => Math.max(b[1], b[2]) - Math.max(a[1], a[2])); const f = p => p ? `at ${p[0].toFixed(2)},${p[1].toFixed(2)}` : '', bad = rows.filter(r => Math.max(r[1], r[2]) > WORST);
for (const r of process.argv[2] ? rows : bad) console.log('PROBLEM', r[0].padEnd(12), 'touches outside the drawing', r[1].toFixed(3), f(r[3]), '| drawing sticks out', r[2].toFixed(3), f(r[4]));
console.log(rows.length, 'objects,', bad.length, 'further off than', WORST); if (bad.length) process.exitCode = 1;
