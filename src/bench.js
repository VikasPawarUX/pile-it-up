// What a level is built with: the world and its rule, the objects as bodies, and the bench, its middle at x = 0 and its top at y = 0.
import { Body, World, poly, overlap } from './physics.js'; import { RULES, WEIGHT } from './themes.js';
export const THICK = 0.5;
export const worldFor = rule => new World(RULES[rule].g);
export const bodyFor = (kind, shape, rule, fixed = false) => new Body(shape, { fixed, friction: RULES[rule].friction, density: WEIGHT[kind] });
// taped down: it touches the table at any angle
export const tapeDown = (b, x, a) => b.place(x, -b.place(0, 0, a).box.y0, a);
// where the jam is: on the outer edge in that direction, halfway along the foot (or whatever reaches out furthest there), with the way out from there
export function jamAt(shape, dir, r) { const dx = Math.cos(dir), dy = Math.sin(dir), all = shape.polys.flatMap(p => p.v), far = Math.max(...all.map(v => v[0] * dx + v[1] * dy)), foot = all.filter(v => v[0] * dx + v[1] * dy > far - 0.03).map(v => v[1] * dx - v[0] * dy), m = (Math.min(...foot) + Math.max(...foot)) / 2, ox = -dy * m, oy = dx * m; let best = null; for (const p of shape.polys) p.v.forEach((v, i) => { const q = p.v[(i + 1) % p.v.length], ex = q[0] - v[0], ey = q[1] - v[1], d = dx * ey - dy * ex; if (Math.abs(d) < 1e-9) return; const X = v[0] - ox, Y = v[1] - oy, t = (X * ey - Y * ex) / d, s = (X * dy - Y * dx) / d; if (t > 0 && s >= -1e-6 && s <= 1 + 1e-6 && (!best || t > best.t)) best = { t, x: ox + dx * t, y: oy + dy * t, nx: p.n[i][0], ny: p.n[i][1], r }; }); return best; }
// how far the edge falls back at `x` to the side of the jam, seen along the way out
export const bend = (shape, q) => { const tx = -q.ny, ty = q.nx, out = x => { let best = -1e9; for (const p of shape.polys) p.v.forEach((v, i) => { const w = p.v[(i + 1) % p.v.length], a = (v[0] - q.x) * tx + (v[1] - q.y) * ty, b = (w[0] - q.x) * tx + (w[1] - q.y) * ty; if ((a - x) * (b - x) > 0 || a === b) return; const t = (x - a) / (b - a), d = (v[0] + (w[0] - v[0]) * t - q.x) * q.nx + (v[1] + (w[1] - v[1]) * t - q.y) * q.ny; if (d > best) best = d; }); return best; }; return x => Math.max(0, Math.min(0.12, -out(-x))); };
export const load = (kinds, shapeOf) => kinds.reduce((m, k) => m + shapeOf(k).area * (WEIGHT[k] ?? 1), 0);
// The order in which the objects come, one at a time: shuffled anew at every start. Only the first one is always among the heavier half, as what comes first has to carry the rest,
// and `fresh`, the one just chosen, is among the first four; `lead`, if there is one, comes before all. tools/check-levels.mjs builds levels dealt by this very rule
export function deal(kinds, shapeOf, fresh = null, rnd = Math.random, free = false, lead = null) {
  const m = k => shapeOf(k).area * (WEIGHT[k] ?? 1), out = [...kinds]; for (let i = out.length - 1; i > 0; i--) { const j = rnd() * (i + 1) | 0; [out[i], out[j]] = [out[j], out[i]]; }
  if (!free) { const heavy = [...kinds].sort((a, b) => m(b) - m(a)).slice(0, Math.ceil(kinds.length / 2)), i = out.findIndex(k => heavy.includes(k)); if (i > 0) out.unshift(out.splice(i, 1)[0]); }
  const i = out.indexOf(fresh); if (i > 3) out.splice(1 + rnd() * 3 | 0, 0, out.splice(i, 1)[0]); if (out.includes(lead)) out.unshift(out.splice(out.indexOf(lead), 1)[0]); return out;
}
// now and then a thing arrives turned, by one or two taps of the turn button, so that it has to be set right; never in every level (the owner's wish).
// `able`: those that may. Round ones do not count, as turning them changes nothing. Gives [kind, angle] for none, one or, from level 6, at times two of them
export const ROUND = ['orange', 'apple', 'beachball', 'swissroll', 'moonrock'];
export function leaning(able, n, rnd = Math.random) {
  if (!n) return []; const luck = rnd(), many = n < 5 ? +(luck < 0.45) : luck < 0.2 ? 2 : +(luck < 0.65), from = able.filter(k => !ROUND.includes(k)), out = [];
  while (out.length < many && from.length) out.push([from.splice(rnd() * from.length | 0, 1)[0], rnd() < 0.5 ? Math.PI / 4 : Math.PI / 2]); return out;
}
// mass: all that will stand on it, so that a seesaw stays as lively with twelve things as with three
export function benchBody(w, rule = 'plain', mass = 8) {
  const k = 24 * mass * 5, inertia = 14 * mass; return new Body({ polys: [poly([[-w / 2 + 0.06, -THICK], [w / 2 - 0.06, -THICK], [w / 2, -0.08], [w / 2 - 0.02, 0], [-w / 2 + 0.02, 0], [-w / 2, -0.08]])], area: 1, inertia: 1, r: w }, { fixed: true, friction: RULES[rule].friction ? RULES[rule].friction * 1.3 : 0.9, swing: RULES[rule].swing ? { inertia, k, d: 1.6 * Math.sqrt(k * inertia), max: 0.38 } : null });
}

// where a thing comes to lie that is let down from height `from` at x, at angle a: its y just before it touches, or null if nothing is below it.
export function landing(world, b, x, a, from) { const hits = y => { b.place(x, y, a); return world.bodies.some(q => q !== b && overlap(b, q)); }; if (hits(from)) return null; let y = from; while (!hits(y - 0.08)) if ((y -= 0.08) < -1) return null; let lo = y - 0.08, hi = y; for (let i = 0; i < 5; i++) { const m = (lo + hi) / 2; if (hits(m)) lo = m; else hi = m; } b.place(x, hi, a); return hi; }
