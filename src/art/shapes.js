// Shape first: every object starts as grid cells, merged into one silhouette, then rounded and raised.
// An outline is a closed list of [x, z, nx, nz]: points on the edge with their outward normals, so the same
// outline can be grown, shrunk and swept without ever leaving the footprint by surprise.
import * as THREE from '../../lib/three.min.js';
export { THREE };
import { cellsOf, sizeOf } from './footprints.js';

// the merged edge of a set of cells (array of [x, z]), centred on the footprint
export function cellPolygon(cells) {
  const has = new Set(cells.map(String)), next = new Map(), [W, D] = sizeOf(cells);
  const edge = (a, b) => next.set(a + '', b);
  for (const [x, z] of cells) {
    if (!has.has([x, z - 1] + '')) edge([x, z], [x + 1, z]);
    if (!has.has([x + 1, z] + '')) edge([x + 1, z], [x + 1, z + 1]);
    if (!has.has([x, z + 1] + '')) edge([x + 1, z + 1], [x, z + 1]);
    if (!has.has([x - 1, z] + '')) edge([x, z + 1], [x, z]);
  }
  const first = next.keys().next().value.split(',').map(Number), pts = [first];
  for (let p = next.get(first + ''); p + '' !== first + ''; p = next.get(p + '')) pts.push(p);
  return pts.filter((p, i) => { const a = pts[(i + pts.length - 1) % pts.length], b = pts[(i + 1) % pts.length]; return (p[0] - a[0]) * (b[1] - p[1]) !== (p[1] - a[1]) * (b[0] - p[0]); }).map(([x, z]) => [x - W / 2, z - D / 2]);
}

// round a polygon's corners: r for outer corners, rIn for inner (concave) ones; a point may carry its own radius
export function round(pts, r, rIn = r) {
  let area = 0; pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; });
  if (area < 0) pts = [...pts].reverse();
  const n = pts.length, dir = (a, b) => { const x = b[0] - a[0], z = b[1] - a[1], l = Math.hypot(x, z); return [x / l, z / l, l]; }, out = [];
  pts.forEach((p, i) => {
    const a = dir(pts[(i + n - 1) % n], p), b = dir(p, pts[(i + 1) % n]), turn = Math.atan2(a[0] * b[1] - a[1] * b[0], a[0] * b[0] + a[1] * b[1]);
    const s = Math.sign(turn) || 1, tan = Math.tan(Math.abs(turn) / 2), R = Math.max(1e-4, Math.min(p[2] ?? (s > 0 ? r : rIn), Math.min(a[2], b[2]) * 0.499 / Math.max(tan, 1e-4)));
    const na = [a[1], -a[0]], cx = p[0] - a[0] * R * tan - na[0] * R * s, cz = p[1] - a[1] * R * tan - na[1] * R * s, steps = Math.max(1, Math.ceil(Math.abs(turn) / 0.16));
    for (let k = 0; k <= steps; k++) { const t = turn * k / steps, c = Math.cos(t), d = Math.sin(t), nx = na[0] * c - na[1] * d, nz = na[0] * d + na[1] * c; out.push([cx + nx * R * s, cz + nz * R * s, nx, nz]); }
  });
  return out;
}
export const grow = (O, d) => O.map(([x, z, nx, nz]) => [x + nx * d, z + nz * d, nx, nz]);
export const rect = (w, d, r, x = 0, z = 0) => round([[x - w / 2, z - d / 2], [x + w / 2, z - d / 2], [x + w / 2, z + d / 2], [x - w / 2, z + d / 2]], r);
export const disc = (r, x = 0, z = 0, n = 36) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); return [x + c * r, z + s * r, c, s]; });

// sweep a profile of [offset, y, outward normal, upward normal] around an outline; optionally close the last ring
export function sweep(O, rings, { cap = 0, capFirst = 0 } = {}) {
  const n = O.length, pos = [], nor = [], idx = [];
  for (const [off, y, nr, ny] of rings) for (const [x, z, nx, nz] of O) { pos.push(x + nx * off, y, z + nz * off); nor.push(nx * nr, ny, nz * nr); }
  for (let k = 0; k + 1 < rings.length; k++) for (let i = 0; i < n; i++) { const j = (i + 1) % n, a = k * n + i, b = k * n + j, c = a + n, d = b + n; idx.push(a, d, b, a, c, d); }
  const close = (ring, up) => {
    const [off, y] = ring, base = pos.length / 3, pts = O.map(([x, z, nx, nz]) => new THREE.Vector2(x + nx * off, z + nz * off));
    for (const p of pts) { pos.push(p.x, y, p.y); nor.push(0, up, 0); }
    for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(pts, [])) { const A = pts[a], B = pts[b], C = pts[c], s = (B.y - A.y) * (C.x - A.x) - (B.x - A.x) * (C.y - A.y); if (s * up > 0) idx.push(base + a, base + b, base + c); else idx.push(base + a, base + c, base + b); }
  };
  if (cap) close(rings[rings.length - 1], cap);
  if (capFirst) close(rings[0], capFirst);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx);
  return g;
}
// ---------- curves: every helper returns the same kind of outline ----------
// normals for a dense closed list of points
function edgeOf(pts) {
  let area = 0; pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; });
  if (area < 0) pts = [...pts].reverse();
  const n = pts.length;
  return pts.map((p, i) => { const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n], x = b[0] - a[0], z = b[1] - a[1], l = Math.hypot(x, z) || 1; return [p[0], p[1], z / l, -x / l]; });
}
const curve = (pts, closed) => new THREE.CatmullRomCurve3(pts.map(([x, z]) => new THREE.Vector3(x, 0, z)), closed, 'centripetal');
export const blob = (pts, n = 72) => edgeOf(curve(pts, true).getPoints(n).slice(0, n).map(p => [p.x, p.z]));
export const oval = (rx, rz, x = 0, z = 0, turn = 0, n = 44) => edgeOf(Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2, u = Math.cos(a) * rx, v = Math.sin(a) * rz; return [x + u * Math.cos(turn) - v * Math.sin(turn), z + u * Math.sin(turn) + v * Math.cos(turn)]; }));
export const heart = (r, x = 0, z = 0) => edgeOf(Array.from({ length: 40 }, (_, i) => { const a = (i + 0.5) / 40 * Math.PI * 2; return [x + r * Math.sin(a) ** 3, z - r * (0.8 * Math.cos(a) - 0.32 * Math.cos(2 * a) - 0.12 * Math.cos(3 * a) - 0.05 * Math.cos(4 * a))]; }));
export const star = (r, x = 0, z = 0, soft = 0.05, k = 0.52) => round(Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * k : r; return [x + Math.cos(a) * q, z + Math.sin(a) * q]; }), r * soft * 5, soft);
// a round-ended stroke through points; w is its width, or a function of 0..1 along it
export function stroke(pts, w, n = pts.length > 2 ? 30 : 2) {
  const C = curve(pts, false), wide = typeof w === 'function' ? w : () => w, L = [], R = [], P = [];
  for (let i = 0; i <= n; i++) { const t = i / n, p = C.getPoint(t), d = C.getTangent(t); P.push([p.x, p.z, d.x, d.z, wide(t) / 2]); }
  for (const [x, z, dx, dz, r] of P) { L.push([x + dz * r, z - dx * r, dz, -dx]); R.unshift([x - dz * r, z + dx * r, -dz, dx]); }
  const cap = ([x, z, dx, dz, r], s) => Array.from({ length: 9 }, (_, i) => { const a = (i + 1) / 10 * Math.PI, nx = s * (dz * Math.cos(a) + dx * Math.sin(a)), nz = s * (-dx * Math.cos(a) + dz * Math.sin(a)); return [x + nx * r, z + nz * r, nx, nz]; });
  return [...L, ...cap(P[n], 1), ...R, ...cap(P[0], -1)];
}
export const arc = (r, a0, a1, w, x = 0, z = 0, rz = r) => stroke(Array.from({ length: 7 }, (_, i) => { const a = a0 + (a1 - a0) * i / 6; return [x + Math.cos(a) * r, z + Math.sin(a) * rz]; }), w, 22);

// the part of an outline between two lines across it (axis 1 = down the page, 0 = across)
export function slice(O, from, to, axis = 1) {
  let P = O.map(p => [p[0], p[1]]);
  for (const [lim, s] of [[from, 1], [to, -1]]) {
    const out = [], ok = p => (p[axis] - lim) * s >= 0;
    P.forEach((p, i) => { const q = P[(i + 1) % P.length]; if (ok(p)) out.push(p); if (ok(p) !== ok(q)) { const t = (lim - p[axis]) / (q[axis] - p[axis]); out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); } });
    P = out;
  }
  return P;
}
export const shoulder = (off, y, b, bv = b, n = 8) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n * Math.PI / 2; return [off - b * (1 - Math.cos(t)), y - bv + bv * Math.sin(t), Math.cos(t), Math.sin(t)]; });

// ---------- paint: soft clay ----------
// One material for every object: each point carries its own colour. `bias` lets later paint win over what it lies on without
// being lifted off it, and a slow noise dents the surface a little, as thumbs do. stage.js lights it.
export const clay = new THREE.MeshStandardMaterial({ roughness: 0.68, side: THREE.DoubleSide, vertexColors: true });
export const dents = { value: 1 };      // read by the shader: switching them off must not build a new program in the middle of a game
// The eye sees thick things from a little above, which would push whatever is nearer to it down the picture: two things that touch would show a gap or overlap.
// So every point is drawn where its outline is, however thick the thing (the shadows, the light and the table keep their depth). modelMatrix[3].y: what pose() has made up for already
const FLAT = `#include <project_vertex>
  if (!isOrthographic) { vec4 w = modelMatrix * vec4(transformed, 1.); float D = cameraPosition.y; w.xz = cameraPosition.xz + (w.xz - cameraPosition.xz) * (D - w.y) / (D - modelMatrix[3].y); gl_Position = projectionMatrix * viewMatrix * w; }
`;
const knead = s => {
  s.uniforms.dents = dents;
  s.vertexShader = 'attribute float bias; varying vec3 at;\n' + s.vertexShader.replace('#include <project_vertex>', FLAT + ' at = position; vec4 nearer = projectionMatrix * vec4(mvPosition.xy, mvPosition.z + bias * .3 + .004, 1.); gl_Position.z = nearer.z / nearer.w * gl_Position.w;');
  // caps are wound either way round, so the normals given are the ones to trust
  s.fragmentShader = `#define gl_FrontFacing true
    varying vec3 at; uniform float dents;
    float hs(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
    float ns(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(mix(hs(i), hs(i + vec3(1,0,0)), f.x), mix(hs(i + vec3(0,1,0)), hs(i + vec3(1,1,0)), f.x), f.y), mix(mix(hs(i + vec3(0,0,1)), hs(i + vec3(1,0,1)), f.x), mix(hs(i + vec3(0,1,1)), hs(i + vec3(1,1,1)), f.x), f.y), f.z); }
    ` + s.fragmentShader.replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
    if (dents > .5) normal = normalize(normal + .14 * vec3(ns(at * 3.4) - .5, ns(at * 3.4 + 9.) - .5, 0.));`).replace('#include <color_fragment>', `#include <color_fragment>
    { vec3 c = diffuseColor.rgb; float l = dot(c, vec3(.3, .59, .11)); diffuseColor.rgb = pow(clamp(mix(vec3(l), c, 1.2), 0., 1.), vec3(1.14)); }      // richer, as clay is
    #ifdef RED
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.93, .035, .03), .78);
    #endif`);
};
clay.onBeforeCompile = knead;
// The shadow is that of a thing just as flat: it starts where the thing is seen to stand. Cast from its full thickness it came out in front of the feet, and everything seemed to hover
const flat = new THREE.MeshDepthMaterial(); flat.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
  { vec4 w = modelMatrix * vec4(transformed, 1.); w.y = modelMatrix[3].y + (w.y - modelMatrix[3].y) * .12; gl_Position = projectionMatrix * viewMatrix * w; }`); };
class Lump extends THREE.Mesh { constructor(g, m) { super(g, m); this.customDepthMaterial = flat; } }      // a class, so that copies have it too
// in the way of what the player holds
export const red = clay.clone(); red.onBeforeCompile = knead; red.defines = { ...clay.defines, RED: 1 };
const A = new THREE.Color(), B = new THREE.Color(), SRGB = THREE.SRGBColorSpace;
export const mix = (a, b, t) => { A.set(a); B.set(b); const p = A.getRGB({}, SRGB), q = B.getRGB({}, SRGB); return A.setRGB(p.r + (q.r - p.r) * t, p.g + (q.g - p.g) * t, p.b + (q.b - p.b) * t, SRGB).getHex(); };

// distance from a point to an outline, the direction out of it, and whether the point is inside
function near(O, x, z) {
  let d = 1e18, nx = 0, nz = 0, inside = false;      // d is squared until the end: a root for every edge would be most of the work
  for (let i = 0, n = O.length; i < n; i++) {
    const a = O[i], b = O[i + 1 < n ? i + 1 : 0], ax = a[0], az = a[1], ex = b[0] - ax, ez = b[1] - az, l = ex * ex + ez * ez || 1e-9; let t = ((x - ax) * ex + (z - az) * ez) / l; t = t < 0 ? 0 : t > 1 ? 1 : t; const dx = ax + ex * t - x, dz = az + ez * t - z, q = dx * dx + dz * dz;
    if (q < d) { d = q; if (q > 1e-8) { const r = Math.sqrt(q); nx = dx / r; nz = dz / r; } else { nx = a[2] ?? 0; nz = a[3] ?? 0; } }
    if ((az > z) !== (b[1] > z) && x < ex * (z - az) / ez + ax) inside = !inside;
  }
  return { d: Math.sqrt(d), nx, nz, inside };
}
export class Paint {
  constructor({ h = 0.36, b = 0.2 } = {}) { this.h = h; this.b = b; this.front = []; this.parts = []; this.z = 0; }      // z: later paint wins in the depth test without being lifted off the surface
  add(g, color, list = this.front) { list.push([g, new THREE.Color(color), this.z]); return this; }
  // an inflated cut-out: round shoulders of width b, never deeper than the shape is wide. `up` stacks it on others
  base(O, color, { up = 0, y = 0, h = this.h, b = this.b, gap = 0.06 } = {}) {
    h += up * 0.3 + 0.22; b *= 1.7; const bv = Math.min(b, h) * 0.8;
    const under = this.z, z0 = up || y ? under : 0; this.z = z0; const top = y + h, room = O.map(([x, z, nx, nz]) => { let m = 1e9; for (const q of O) { const dx = q[0] - x, dz = q[1] - z, k = -(dx * nx + dz * nz); if (k > 1e-3) m = Math.min(m, (dx * dx + dz * dz) / (2 * k)); } return m * 0.97; });
    const N = O.length, K = 9, pos = [], nor = [], idx = [], rise = d => top - bv + bv * Math.sqrt(1 - (1 - Math.min(1, d / b)) ** 2);
    const ring = (d, yy, r, u, i) => { const [x, z, nx, nz] = O[i]; pos.push(x - nx * d, yy, z - nz * d); nor.push(nx * r, u, nz * r); };
    const lo = up ? Math.max(y, top - bv - 0.1 - Math.min(0.12, up * 0.1)) : y;      // what lies on top is a cap, not a post: seen from above, its side would show
    for (let i = 0; i < N; i++) ring(0, lo, 1, 0.02, i);
    for (let k = 0; k <= K; k++) { const a = k / K * Math.PI / 2, t = b * (1 - Math.cos(a)); for (let i = 0; i < N; i++) { const d = Math.min(t, room[i]), r = t > room[i] ? (1 - d / b) * Math.max(0, 1 - (t - d) / (b - d + 1e-6)) : 1 - d / b; ring(d, rise(d), r, Math.sqrt(1 - r * r) + 0.001, i); } }
    for (let k = 0; k <= K; k++) for (let i = 0; i < N; i++) { const j = (i + 1) % N, p = k * N + i, q = k * N + j, u = p + N, v = q + N; idx.push(p, v, q, p, u, v); }
    const last = (K + 1) * N, pts = O.map((_, i) => new THREE.Vector2(pos[(last + i) * 3], pos[(last + i) * 3 + 2]));
    for (const t of THREE.ShapeUtils.triangulateShape(pts, [])) idx.push(...t.map(v => v + last));
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx); this.add(g, color);
    this.parts.push({ O, b, rise, top, bv, up, lo }); this.z = Math.max(under, z0 + gap); return this;
  }
  // a solid ball, stretched and tipped: for things that stand up
  ball(x, y, z, rx, ry, rz, color, tip = 0) { const g = new THREE.SphereGeometry(1, 22, 14); g.scale(rx, ry, rz); if (tip) g.rotateX(tip); return this.add(g.translate(x, y, z), color); }
  loose(pos, color, nor, idx) { if (!pos.length) return; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor ?? pos.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); if (idx) g.setIndex(idx); this.add(g, color); }
  // paint wrapped over the last inflated part (or part `to`), taking on its curve and so its shading
  on(O, color, { line, w = 0.06, to = this.parts.length - 1, flat = false } = {}) {
    if (line !== undefined) this.on(grow(O, w), line, { to });
    const part = this.parts[to], side = 0.002, lift = 0.002, at = O.map(p => near(part.O, p[0], p[1]));
    let T = THREE.ShapeUtils.triangulateShape(O.map(p => new THREE.Vector2(p[0], p[1])), []).map(t => t.map(i => [O[i][0], O[i][1]]));
    // refine only the edges that cross the rounded shoulder; both neighbours split an edge alike, so no cracks
    const memo = new Map(), look = (x, z) => { const k = Math.round(x * 1e4) * 2097152 + Math.round(z * 1e4); let q = memo.get(k); if (!q) memo.set(k, q = near(part.O, x, z)); return q; };
    const bent = (p, q) => { const l = Math.hypot(p[0] - q[0], p[1] - q[1]); return l > 0.055 && look((p[0] + q[0]) / 2, (p[1] + q[1]) / 2).d - l / 2 < part.b ? l : 0; };
    const todo = T; T = []; while (todo.length) { const t = todo.pop(), l = [0, 1, 2].map(i => bent(t[i], t[(i + 1) % 3])), m = Math.max(...l); if (!m || T.length > 9000) { T.push(t); continue; } const i = l.indexOf(m), a = t[i], b = t[(i + 1) % 3], c = t[(i + 2) % 3], h = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; todo.push([a, h, c], [h, b, c]); }
    const pos = [], nor = [], idx = [], met = new Map(); for (const t of T) for (const [x, z] of t) { const q = look(x, z), seen = met.get(q); if (seen !== undefined) { idx.push(seen); continue; } met.set(q, pos.length / 3); idx.push(pos.length / 3); const r = q.inside ? Math.max(0, 1 - q.d / part.b) : 1; const u = Math.sqrt(Math.max(0, 1 - r * r)) + 0.001, edge = q.d < 0.012 ? 1 : 0;
      pos.push(x + q.nx * r * side * edge, part.rise(q.inside && !edge ? q.d : 0) + lift * (edge ? 0.3 : 1 + r), z + q.nz * r * side * edge); if (flat) nor.push(0, 1, 0); else nor.push(q.nx * r, u, q.nz * r); }
    // where the paint reaches the side of the part it runs down it
    O.forEach((p, i) => { const j = (i + 1) % O.length, e = O[j], a = at[i], c = at[j]; if (a.d > 0.012 || c.d > 0.012 || Math.hypot(e[0] - p[0], e[1] - p[1]) < 1e-5) return; const m = near(part.O, (p[0] + e[0]) / 2, (p[1] + e[1]) / 2); if (m.d > 0.012) return; const y = part.rise(0) + lift * 0.3, P = (q, y) => [q[0] + m.nx * side, y, q[1] + m.nz * side]; pos.push(...P(p, part.lo), ...P(p, y), ...P(e, y), ...P(p, part.lo), ...P(e, y), ...P(e, part.lo)); for (let k = 0; k < 6; k++) { idx.push(pos.length / 3 - 6 + k); nor.push(m.nx, 0.02, m.nz); } });
    this.loose(pos, color, nor, idx); this.z += 0.012; return this;
  }
  // everything painted so far as one mesh
  build() {
    const list = this.front; let n = 0, m = 0; for (const [g] of list) { const v = g.attributes.position.count; n += v; m += g.index ? g.index.count : v; }
    const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3), bias = new Float32Array(n), idx = n > 65535 ? new Uint32Array(m) : new Uint16Array(m); let k = 0, w = 0;
    for (const [g, c, z] of list) { const from = k / 3, I = g.index?.array, v = g.attributes.position.count, L = I ? I.length : v; for (let i = 0; i < L; i++) idx[w++] = from + (I ? I[i] : i); bias.fill(z, from, from + v); pos.set(g.attributes.position.array, k); nor.set(g.attributes.normal.array, k); for (let i = 0; i < v * 3; i += 3) { col[k + i] = c.r; col[k + i + 1] = c.g; col[k + i + 2] = c.b; } k += v * 3; g.dispose(); }
    const out = new THREE.BufferGeometry(); out.setIndex(new THREE.BufferAttribute(idx, 1)); for (const [name, a, size] of [['position', pos, 3], ['normal', nor, 3], ['color', col, 3], ['bias', bias, 1]]) out.setAttribute(name, new THREE.BufferAttribute(a, size));
    const mesh = new Lump(out, clay); mesh.castShadow = mesh.receiveShadow = true; return [mesh];
  }
}
export { cellsOf, sizeOf };
