// From a drawing to the shape it balances with: the outlines of its parts, cut into convex pieces. What you see is what touches.
import { THREE } from './art/shapes.js';
import { poly } from './physics.js';

const areaOf = P => { let a = 0; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length]; a += p[0] * q[1] - q[0] * p[1]; } return a / 2; };
export function hull(pts) {
  const P = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]), turn = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), half = L => { const h = []; for (const p of L) { while (h.length > 1 && turn(h.at(-2), h.at(-1), p) <= 1e-7) h.pop(); h.push(p); } h.pop(); return h; };
  return [...half(P), ...half(P.reverse())];
}
// fewer corners, none of them moved: whatever lies closer than `d` to a straight line between two that stay is left out
function thin(P, d) {
  const cut = (a, b) => { let far = 0, k = -1; const [ax, ay] = P[a], [bx, by] = P[b % P.length], l = Math.hypot(bx - ax, by - ay) || 1e-9; for (let i = a + 1; i < b; i++) { const q = Math.abs((P[i][0] - ax) * (by - ay) - (P[i][1] - ay) * (bx - ax)) / l; if (q > far) { far = q; k = i; } } return far > d ? [...cut(a, k), ...cut(k, b)] : [P[a]]; };
  let s = 0, e = 0, m = 0; P.forEach((p, i) => { if (p[0] < P[s][0]) s = i; }); P = [...P.slice(s), ...P.slice(0, s)]; P.forEach((p, i) => { const q = Math.hypot(p[0] - P[0][0], p[1] - P[0][1]); if (q > m) { m = q; e = i; } });
  return [...cut(0, e), ...cut(e, P.length)];
}
const convex = P => P.every((p, i) => { const q = P[(i + 1) % P.length], r = P[(i + 2) % P.length]; return (q[0] - p[0]) * (r[1] - q[1]) - (q[1] - p[1]) * (r[0] - q[0]) > -1e-4; });
// triangles, joined again as long as they stay convex
// how far a convex shape reaches over the edge of the outline it is a part of
const edge = P => P.flatMap((p, i) => { const q = P[(i + 1) % P.length], n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 0.05)); return Array.from({ length: n }, (_, k) => [p[0] + (q[0] - p[0]) * k / n, p[1] + (q[1] - p[1]) * k / n]); });
const over = (H, E) => { let m = 0; for (const p of E) { let d = 1e9; for (let i = 0; i < H.length && d > m; i++) { const a = H[i], b = H[(i + 1) % H.length]; d = Math.min(d, ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])) / (Math.hypot(b[0] - a[0], b[1] - a[1]) || 1e-9)); } if (d > m) m = d; } return m; };
function pieces(P) {
  const E = edge(P);
  let T = THREE.ShapeUtils.triangulateShape(P.map(p => new THREE.Vector2(p[0], p[1])), []).map(t => t.map(i => P[i])).map(t => areaOf(t) < 0 ? t.reverse() : t).filter(t => areaOf(t) > 1e-4);
  for (let again = true; again;) {
    again = false; let best = null;
    for (let i = 0; i < T.length; i++) for (let j = i + 1; j < T.length; j++) { const A = T[i], B = T[j]; if (A.filter(p => B.includes(p)).length < 2 || A.length + B.length > 24) continue; const H = hull([...new Set([...A, ...B])]); if ((!best || areaOf(H) > best.size) && over(H, E) < 0.012) best = { i, j, H, size: areaOf(H) }; }
    if (best) { T.splice(best.j, 1); T.splice(best.i, 1, best.H); again = true; }
  }
  return T;
}
const inside = (P, [x, y], d = 0.02) => P.every((p, i) => { const q = P[(i + 1) % P.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]); return ((x - p[0]) * (q[1] - p[1]) - (y - p[1]) * (q[0] - p[0])) / l <= d; });

// parts: the outlines of a drawing (z down the page); size: how large it is in the game. { polys, area, inertia, r, cx, cy, w, h }: all about the centre of mass, cx and cy being where that is on the drawing
export function collider(parts, size = 1) {
  let list = [];
  for (const { O, ghost } of parts) {
    if (ghost) continue;      // only painted: the inside of a cup
    let P = O.map(p => [p[0] * size, -p[1] * size]); if (areaOf(P) < 0) P.reverse(); const H = hull(P), full = areaOf(H); if (full < 0.004) continue;
    if (over(H, edge(P)) < 0.012) { list.push(trim(thin(H, 0.003))); continue; }
    list.push(...pieces(thin(P, 0.006)).map(trim));
  }
  list = list.filter(P => P.length > 2 && areaOf(P) > 0.002); list.sort((a, b) => areaOf(b) - areaOf(a)); const keep = []; for (const P of list) if (!keep.some(K => P.every(p => inside(K, p, 0.008)))) keep.push(P);
  // the weight, from a fine grid, so that parts lying over each other count once
  let n = 0, sx = 0, sy = 0, sq = 0; const all = keep.flat(), x0 = Math.min(...all.map(p => p[0])), x1 = Math.max(...all.map(p => p[0])), y0 = Math.min(...all.map(p => p[1])), y1 = Math.max(...all.map(p => p[1])), g = Math.max(x1 - x0, y1 - y0) / 48;
  for (let x = x0 + g / 2; x < x1; x += g) for (let y = y0 + g / 2; y < y1; y += g) if (keep.some(K => inside(K, [x, y], 0))) { n++; sx += x; sy += y; sq += x * x + y * y; }
  const cx = sx / n, cy = sy / n, area = n * g * g, inertia = area * (sq / n - cx * cx - cy * cy), polys = keep.map(P => poly(P.map(([x, y]) => [x - cx, y - cy])));
  return { polys, area, inertia, cx, cy, w: x1 - x0, h: y1 - y0, x0: x0 - cx, x1: x1 - cx, y0: y0 - cy, y1: y1 - cy, r: Math.max(...all.map(p => Math.hypot(p[0] - cx, p[1] - cy))) };
}
// no edges too short to stand on, and never more than 32 corners: the one that goes is always the one that is missed least
function trim(P) {
  P = hull(P); const l = (p, q) => Math.hypot(q[0] - p[0], q[1] - p[1]);
  while (P.length > 4) {
    const n = P.length, lost = P.map((p, i) => { const a = P[(i + n - 1) % n], b = P[(i + 1) % n]; return Math.abs((p[0] - a[0]) * (b[1] - a[1]) - (p[1] - a[1]) * (b[0] - a[0])) / (l(a, b) || 1e-9); });
    let k = -1; P.forEach((p, i) => { if ((n > 32 || lost[i] < 0.006 && Math.min(l(p, P[(i + 1) % n]), l(P[(i + n - 1) % n], p)) < 0.03) && (k < 0 || lost[i] < lost[k])) k = i; }); if (k < 0) break; P.splice(k, 1);
  }
  return P;
}
