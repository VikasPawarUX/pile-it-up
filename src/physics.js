// A small 2D rigid body engine, made for towers that stand still. x to the right, y up, angles in radians, anticlockwise.
// Bodies are made of convex polygons. Every step finds the touching points once, then solves them in four short substeps with soft contacts
// and a relaxing pass (the "soft step" of Box2D v3), which keeps tall stacks calm without pushing objects apart.
const SUB = 4, NEAR = 0.03, SLOP = 0.008, FASTEST = 16, SET = 8;      // SET: so many steps something has to touch jam before it sticks, so that it comes to rest first

// a convex polygon, anticlockwise, with its edge normals
export function poly(v) {
  const n = v.map((p, i) => { const q = v[(i + 1) % v.length], x = q[1] - p[1], y = p[0] - q[0], l = Math.hypot(x, y); return [x / l, y / l]; });
  return { v, n };
}
export const box = (x0, y0, x1, y1) => poly([[x0, y0], [x1, y0], [x1, y1], [x0, y1]]);

export class Body {
  // shape: { polys, area, inertia, r } about its centre of mass (collider.js)
  constructor(shape, { fixed = false, friction = 0.7, density = 1, swing = null } = {}) {
    Object.assign(this, { shape, fixed, friction, x: 0, y: 0, a: 0, vx: 0, vy: 0, w: 0, dx: 0, dy: 0, c: 1, s: 0 });
    this.mass = shape.area * density; this.im = fixed ? 0 : 1 / this.mass; this.swing = swing; this.ii = swing ? 1 / swing.inertia : fixed ? 0 : 1 / (shape.inertia * density);      // swing { inertia, k, d, max }: fixed in its middle, but it tips under a load and a spring brings it back
    this.world = shape.polys.map(p => ({ v: p.v.map(q => [...q]), n: p.n.map(q => [...q]), x0: 0, x1: 0, y0: 0, y1: 0 }));
    this.box = { x0: 0, x1: 0, y0: 0, y1: 0 }; this.place(0, 0, 0);
  }
  place(x, y, a = this.a) { this.x = x; this.y = y; this.a = a; this.sync(); return this; }
  stop() { this.vx = this.vy = this.w = 0; return this; }
  sync() {
    const c = Math.cos(this.a), s = Math.sin(this.a), B = this.box; B.x0 = B.y0 = 1e9; B.x1 = B.y1 = -1e9;
    this.shape.polys.forEach((p, k) => {
      const W = this.world[k]; W.x0 = W.y0 = 1e9; W.x1 = W.y1 = -1e9;
      for (let i = 0; i < p.v.length; i++) {
        const [px, py] = p.v[i], [nx, ny] = p.n[i], x = this.x + c * px - s * py, y = this.y + s * px + c * py; W.v[i][0] = x; W.v[i][1] = y; W.n[i][0] = c * nx - s * ny; W.n[i][1] = s * nx + c * ny;
        if (x < W.x0) W.x0 = x; if (x > W.x1) W.x1 = x; if (y < W.y0) W.y0 = y; if (y > W.y1) W.y1 = y;
      }
      B.x0 = Math.min(B.x0, W.x0); B.x1 = Math.max(B.x1, W.x1); B.y0 = Math.min(B.y0, W.y0); B.y1 = Math.max(B.y1, W.y1);
    });
  }
  holds(x, y, near = 0) { return this.world.some(p => p.v.every((v, i) => (x - v[0]) * p.n[i][0] + (y - v[1]) * p.n[i][1] <= near)); }
}
const apart = (a, b, d) => a.x0 > b.x1 + d || b.x0 > a.x1 + d || a.y0 > b.y1 + d || b.y0 > a.y1 + d;
// the edge of A that keeps B furthest away
let edgeAt = 0;
function gap(A, B, stop) {
  let best = -1e9;
  for (let i = 0; i < A.v.length; i++) { const [nx, ny] = A.n[i], [ax, ay] = A.v[i]; let m = 1e9; for (const q of B.v) { const d = (q[0] - ax) * nx + (q[1] - ay) * ny; if (d < m) m = d; } if (m > best) { best = m; edgeAt = i; if (m > stop) return m; } }
  return best;
}
export function overlap(a, b, allow = 0.01) {
  if (apart(a.box, b.box, -allow)) return false;
  for (const p of a.world) for (const q of b.world) if (!apart(p, q, -allow) && gap(p, q, -allow) <= -allow && gap(q, p, -allow) <= -allow) return true;
  return false;
}
// up to two points where polygons P (of a) and Q (of b) touch, with the normal from a to b
function touch(P, Q, out) {
  const d1 = gap(P, Q, NEAR), e1 = edgeAt; if (d1 > NEAR) return false; const d2 = gap(Q, P, NEAR), e2 = edgeAt; if (d2 > NEAR) return false;
  const flip = d2 > d1 + 0.002, R = flip ? Q : P, I = flip ? P : Q, e = flip ? e2 : e1, [nx, ny] = R.n[e], r1 = R.v[e], r2 = R.v[(e + 1) % R.v.length];
  let k = 0, m = 1e9; for (let i = 0; i < I.n.length; i++) { const d = I.n[i][0] * nx + I.n[i][1] * ny; if (d < m) { m = d; k = i; } }
  const k2 = (k + 1) % I.v.length, tx = -ny, ty = nx, lo = r1[0] * tx + r1[1] * ty, hi = r2[0] * tx + r2[1] * ty, p1 = I.v[k], p2 = I.v[k2], s1 = p1[0] * tx + p1[1] * ty, s2 = p2[0] * tx + p2[1] * ty;
  out.length = 0; const clip = (s, id) => { const span = s2 - s1, t = Math.abs(span) < 1e-9 ? 0 : (s - s1) / span; return [p1[0] + (p2[0] - p1[0]) * t, p1[1] + (p2[1] - p1[1]) * t, id]; };
  const base = (flip ? 1e6 : 0) + e * 1000 + k * 10, ends = [s1 > hi ? s2 > hi ? null : clip(hi, base + 2) : s1 < lo ? s2 < lo ? null : clip(lo, base + 3) : [p1[0], p1[1], base], s2 < lo ? s1 < lo ? null : clip(lo, base + 4) : s2 > hi ? s1 > hi ? null : clip(hi, base + 5) : [p2[0], p2[1], base + 1]];
  for (const q of ends) { if (!q) continue; const d = (q[0] - r1[0]) * nx + (q[1] - r1[1]) * ny; if (d <= NEAR) out.push([q[0] - nx * d / 2, q[1] - ny * d / 2, d, q[2]]); }
  out.nx = flip ? -nx : nx; out.ny = flip ? -ny : ny; return out.length > 0;
}

export class World {
  constructor(g = 24) { this.g = g; this.bodies = []; this.known = new Map(); this.touching = []; this.still = 0; this.ids = 0; this.glued = []; }
  add(b) { b.id ??= ++this.ids; if (!this.bodies.includes(b)) this.bodies.push(b); this.wake(); return b; }
  remove(b) { this.bodies = this.bodies.filter(q => q !== b); this.glued = this.glued.filter(j => j.a !== b && j.b !== b); b.near = null; this.wake(); }
  wake() { this.still = 0; }
  get asleep() { return this.still > 70; }
  // how fast the fastest body is
  get pace() { let m = 0; for (const b of this.bodies) if (!b.fixed || b.swing) m = Math.max(m, Math.hypot(b.vx, b.vy), Math.abs(b.w)); return m; }
  // the lowest place at or above y where body b is free, for something the player holds
  above(b, x, y, a = b.a, top = 60) {
    const hit = h => { b.place(x, h, a); return this.bodies.some(q => q !== b && overlap(b, q)); };
    if (!hit(y)) return y; let h = y; do h += 0.16; while (h < top && hit(h)); let lo = h - 0.16; for (let i = 0; i < 5; i++) { const m = (lo + h) / 2; if (hit(m)) lo = m; else h = m; } b.place(x, h, a); return h;
  }
  collide() {
    const B = this.bodies, list = [], known = new Map(), out = [];
    for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) {
      const a = B[i], b = B[j]; if ((a.fixed && b.fixed) || this.glued.some(j => j.a === a && j.b === b || j.a === b && j.b === a) || apart(a.box, b.box, NEAR)) continue;
      for (let p = 0; p < a.world.length; p++) for (let q = 0; q < b.world.length; q++) {
        if (apart(a.world[p], b.world[q], NEAR) || !touch(a.world[p], b.world[q], out)) continue;
        const { nx, ny } = out, key = ((a.id * 512 + b.id) * 64 + p) * 64 + q, old = this.known.get(key), c = { a, b, nx, ny, mu: Math.sqrt(a.friction * b.friction), pts: [] };
        for (const [x, y, sep, id] of out) {
          const ax = x - a.x, ay = y - a.y, bx = x - b.x, by = y - b.y, w = old?.pts.find(o => o.id === id), ran = ax * ny - ay * nx, rbn = bx * ny - by * nx, rat = ax * nx + ay * ny, rbt = bx * nx + by * ny, im = a.im + b.im;
          c.pts.push({ id, ax, ay, bx, by, sep: sep - ((bx - ax) * nx + (by - ay) * ny), jn: w?.jn ?? 0, jt: w?.jt ?? 0, mn: 1 / (im + ran * ran * a.ii + rbn * rbn * b.ii), mt: 1 / (im + rat * rat * a.ii + rbt * rbt * b.ii) });
        }
        known.set(key, c); list.push(c);
      }
    }
    this.known = known; return this.touching = list;
  }
  // Jam: `body.jam` is a spot on its edge about its middle, and the way out from there: { x, y, nx, ny, r }. Whatever touches it there first holds on to it, at the angle it has then, until one of the two is taken away
  stick(list) {
    for (const j of this.bodies) {
      if (!j.jam || this.glued.some(g => g.a === j)) continue; let hit = null; const cs = Math.cos(j.a), sn = Math.sin(j.a), px = cs * j.jam.x - sn * j.jam.y, py = sn * j.jam.x + cs * j.jam.y, ux = cs * j.jam.nx - sn * j.jam.ny, uy = sn * j.jam.nx + cs * j.jam.ny;
      for (const c of list) {
        const mine = c.a === j, o = mine ? c.b : c.a; if (!mine && c.b !== j || (mine ? 1 : -1) * (c.nx * ux + c.ny * uy) < 0.35 || c.pts.every(p => p.sep + ((p.bx - p.ax) * c.nx + (p.by - p.ay) * c.ny) > SLOP * 1.5)) continue;
        const P = c.pts.map(p => mine ? [p.ax, p.ay] : [p.bx, p.by]), [x0, y0] = P[0], [x1, y1] = P.at(-1), l = (x1 - x0) ** 2 + (y1 - y0) ** 2, t = l < 1e-9 ? 0 : Math.max(0, Math.min(1, ((px - x0) * (x1 - x0) + (py - y0) * (y1 - y0)) / l)), qx = x0 + (x1 - x0) * t, qy = y0 + (y1 - y0) * t, d = Math.hypot(qx - px, qy - py);
        if (d < j.jam.r && (!hit || (o === j.near?.o) > (hit.o === j.near?.o) || d < hit.d && (o === j.near?.o) === (hit.o === j.near?.o))) hit = { o, d, x: j.x + qx, y: j.y + qy };
      }
      if (!hit) { j.near = null; continue; } if (j.near?.o !== hit.o) j.near = { o: hit.o, n: 0 };
      if (++j.near.n >= SET) { const own = (b, x = hit.x - b.x, y = hit.y - b.y, c = Math.cos(b.a), s = Math.sin(b.a)) => [c * x + s * y, c * y - s * x]; this.glued.push({ a: j, b: hit.o, la: own(j), lb: own(hit.o), turn: hit.o.a - j.a, jx: 0, jy: 0, jw: 0, fresh: true }); j.near = null; }
    }
  }
  step(dt = 1 / 60) {
    if (this.asleep) return; const list = this.collide(); this.stick(list); const h = dt / SUB, B = this.bodies.filter(b => !b.fixed || b.swing);
    const soft = f => { const o = 2 * Math.PI * f, a1 = 20 + h * o, a2 = h * o * a1, a3 = 1 / (1 + a2); return [o / a1, a2 * a3, a3]; }, loose = soft(Math.min(30, 0.25 / h)), firm = soft(Math.min(60, 0.25 / h));
    for (const b of B) { b.dx = b.dy = 0; b.c = 1; b.s = 0; b.a0 = b.a; }
    const glue = this.glued; for (const g of glue) { const { a, b, la, lb } = g, at = (q, l) => { const c = Math.cos(q.a), s = Math.sin(q.a); return [c * l[0] - s * l[1], s * l[0] + c * l[1]]; }; [g.ax, g.ay] = at(a, la); [g.bx, g.by] = at(b, lb); g.x0 = b.x - a.x; g.y0 = b.y - a.y; const im = a.im + b.im, p = im + g.ay * g.ay * a.ii + g.by * g.by * b.ii, q = -g.ax * g.ay * a.ii - g.bx * g.by * b.ii, r = im + g.ax * g.ax * a.ii + g.bx * g.bx * b.ii, d = 1 / (p * r - q * q); g.k = [r * d, -q * d, p * d]; g.mw = 1 / (a.ii + b.ii); }
    const solve = push => {
      for (const g of glue) {
        const { a, b } = g, [rate, ms, is] = push ? firm : [0, 1, 0], w = -g.mw * ms * (b.w - a.w + rate * (b.a - a.a - g.turn)) - is * g.jw; g.jw += w; a.w -= w * a.ii; b.w += w * b.ii;
        const ex = g.x0 + b.dx - a.dx + (b.c * g.bx - b.s * g.by) - (a.c * g.ax - a.s * g.ay), ey = g.y0 + b.dy - a.dy + (b.s * g.bx + b.c * g.by) - (a.s * g.ax + a.c * g.ay), vx = b.vx - b.w * g.by - a.vx + a.w * g.ay + rate * ex, vy = b.vy + b.w * g.bx - a.vy - a.w * g.ax + rate * ey, x = -ms * (g.k[0] * vx + g.k[1] * vy) - is * g.jx, y = -ms * (g.k[1] * vx + g.k[2] * vy) - is * g.jy; g.jx += x; g.jy += y; shove(a, b, g, x, y);
      }
      for (const c of list) {
        const { a, b, nx, ny } = c, tx = -ny, ty = nx, [rate, ms, is] = a.fixed || b.fixed ? firm : loose;
        for (const p of c.pts) {
          const rx = b.dx - a.dx + (b.c * p.bx - b.s * p.by) - (a.c * p.ax - a.s * p.ay), ry = b.dy - a.dy + (b.s * p.bx + b.c * p.by) - (a.s * p.ax + a.c * p.ay), s = rx * nx + ry * ny + p.sep; let bias = 0, m = 1, k = 0;
          if (s > 0) bias = s / h; else if (push) { bias = Math.max(rate * Math.min(0, s + SLOP), -3); m = ms; k = is; }
          const vx = b.vx - b.w * p.by - a.vx + a.w * p.ay, vy = b.vy + b.w * p.bx - a.vy - a.w * p.ax, j = Math.max(0, p.jn - p.mn * m * (vx * nx + vy * ny + bias) - k * p.jn), d = j - p.jn; p.jn = j; shove(a, b, p, d * nx, d * ny);
        }
        for (const p of c.pts) {
          const vx = b.vx - b.w * p.by - a.vx + a.w * p.ay, vy = b.vy + b.w * p.bx - a.vy - a.w * p.ax, lim = c.mu * p.jn, j = Math.max(-lim, Math.min(lim, p.jt - p.mt * (vx * tx + vy * ty))), d = j - p.jt; p.jt = j; shove(a, b, p, d * tx, d * ty);
        }
      }
    };
    for (let n = 0; n < SUB; n++) {
      for (const b of B) { if (b.swing) { const s = b.swing; b.w += (-s.k * b.a - s.d * b.w) * h * b.ii; continue; } b.vy -= this.g * h; const k = 1 / (1 + h * 0.05); b.vx *= k; b.vy *= k; b.w *= 1 / (1 + h * 0.7); }
      for (const c of list) for (const p of c.pts) shove(c.a, c.b, p, p.jn * c.nx - p.jt * c.ny, p.jn * c.ny + p.jt * c.nx);
      for (const g of glue) { g.a.w -= g.jw * g.a.ii; g.b.w += g.jw * g.b.ii; shove(g.a, g.b, g, g.jx, g.jy); }
      solve(true);
      for (const b of B) { const v = Math.hypot(b.vx, b.vy); if (v > FASTEST) { b.vx *= FASTEST / v; b.vy *= FASTEST / v; } b.dx += b.vx * h; b.dy += b.vy * h; b.a += b.w * h; if (b.swing && Math.abs(b.a) > b.swing.max) { b.a = Math.sign(b.a) * b.swing.max; b.w = 0; } b.c = Math.cos(b.a - b.a0); b.s = Math.sin(b.a - b.a0); }
      solve(false);
    }
    let calm = true; for (const b of B) { b.x += b.dx; b.y += b.dy; b.sync(); if (Math.hypot(b.vx, b.vy) > 0.025 || Math.abs(b.w) > 0.025) calm = false; }
    for (const b of this.bodies) { b.dx = b.dy = 0; b.c = 1; b.s = 0; }
    this.still = calm ? this.still + 1 : 0; if (this.asleep) for (const b of B) b.stop();
  }
}
function shove(a, b, p, x, y) { a.vx -= x * a.im; a.vy -= y * a.im; a.w -= (p.ax * y - p.ay * x) * a.ii; b.vx += x * b.im; b.vy += y * b.im; b.w += (p.bx * y - p.by * x) * b.ii; }
