// Objects of the game in a studio of their own, for the icon and the start of the animated thumbnail. Not part of the game.
import { THREE } from '../src/art/shapes.js';
import { lighting } from '../src/stage.js';
import { draw } from '../src/art/index.js'; import { sizeOf } from '../src/themes.js';
export const N = 1280;
// Seen this large, the paint under the gold band of the turtle's shell and the giraffe's pale nose shows through along their edges: both lie a little thicker here
function thicker(geo, ink) {
  const p = geo.attributes.position, n = geo.attributes.normal, k = geo.attributes.color, q = new THREE.Color(ink);
  for (let i = 0; i < p.count; i++) if (Math.abs(k.getX(i) - q.r) + Math.abs(k.getY(i) - q.g) + Math.abs(k.getZ(i) - q.b) < 0.004) p.setXYZ(i, p.getX(i) + n.getX(i) * 0.014, p.getY(i) + n.getY(i) * 0.014, p.getZ(i) + n.getZ(i) * 0.014);
}
export function studio(over = 2) {
  const cv = document.createElement('canvas'), R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, preserveDrawingBuffer: true }), scene = new THREE.Scene(), sun = lighting(R, scene), cam = new THREE.OrthographicCamera(-5, 5, 5, -5, 1, 80);
  R.setPixelRatio(1); R.setSize(N * over, N * over, false); R.setClearColor(0, 0); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; sun.castShadow = true; sun.shadow.radius = 10; sun.shadow.mapSize.setScalar(4096); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.05;
  Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 50 }); sun.shadow.camera.updateProjectionMatrix(); cam.position.set(0, 40, 0); cam.up.set(0, 0, -1); cam.lookAt(0, 0, 0);
  return { cv, R, scene, cam, THREE, add(kind) { const g = new THREE.Group(), b = draw(kind).build()[0]; if (kind === 'turtle') thicker(b.geometry, 0xe8d078); if (kind === 'giraffe') thicker(b.geometry, 0xfff1d8); b.scale.setScalar(sizeOf(kind)); g.add(b); scene.add(g); return g; },
    // x to the right and y up, from the middle of the picture; up: nearer to the eye
    put(g, x, y, a = 0, s = 1, up = 0) { g.position.set(x, up, -y); g.rotation.y = a; g.scale.setScalar(s); }, shoot() { R.render(scene, cam); return cv; } };
}
// ---------- the picture: rays, a table edge, and the pile as a sticker with a cream rim ----------
const tau = Math.PI * 2;
export function back(c, [a, b, glow], turn = 0, mid = [0.5, 0.52]) {
  const x = N * mid[0], y = N * mid[1]; c.fillStyle = a; c.fillRect(0, 0, N, N); c.fillStyle = b; for (let i = 0; i < 9; i++) { const q = turn + i / 9 * tau; c.beginPath(); c.moveTo(x, y); c.arc(x, y, N * 1.2, q, q + tau / 18); c.fill(); }
  const g = c.createRadialGradient(x, y, N * 0.05, x, y, N * 0.62); g.addColorStop(0, glow); g.addColorStop(1, glow.slice(0, 7) + '00'); c.fillStyle = g; c.fillRect(0, 0, N, N);
}
export function wood(c, h = 0.1) {
  const y = N * (1 - h); c.fillStyle = 'rgba(120,50,10,.22)'; c.fillRect(0, y - N * 0.012, N, N); c.fillStyle = '#ffc487'; c.fillRect(0, y, N, N); const g = c.createLinearGradient(0, y + N * 0.028, 0, N); g.addColorStop(0, '#e98f4c'); g.addColorStop(1, '#cf7434'); c.fillStyle = g; c.fillRect(0, y + N * 0.028, N, N);
  c.strokeStyle = 'rgba(150,72,24,.3)'; c.lineWidth = N * 0.004; for (const [q, k] of [[0.055, 1], [0.078, 2]]) { c.beginPath(); for (let i = 0; i <= 40; i++) c.lineTo(i / 40 * N, y + N * q + Math.sin(i * 0.7 + k * 2) * N * 0.004); c.stroke(); }
}
const spare = () => { const v = document.createElement('canvas'); v.width = v.height = N; return v; }; let one, two;
export function sticker(c, cv, { rim = 0.013, sat = 1.28, shade = 'rgba(130,60,0,.42)' } = {}) {
  one ??= spare(); two ??= spare(); const p = one.getContext('2d'), q = two.getContext('2d'); p.globalCompositeOperation = 'source-over'; p.clearRect(0, 0, N, N); for (let i = 0; i < 40; i++) p.drawImage(cv, Math.cos(i / 40 * tau) * rim * N, Math.sin(i / 40 * tau) * rim * N, N, N);
  p.globalCompositeOperation = 'source-in'; p.fillStyle = '#fffaf0'; p.fillRect(0, 0, N, N); q.clearRect(0, 0, N, N); q.filter = `saturate(${sat}) contrast(1.06)`; q.drawImage(cv, 0, 0, N, N); q.filter = 'none';
  c.save(); c.shadowColor = shade; c.shadowBlur = N * 0.022; c.shadowOffsetX = N * 0.012; c.shadowOffsetY = N * 0.018; c.drawImage(one, 0, 0); c.restore(); c.drawImage(two, 0, 0);
}
// the marks that say it wobbles: bent strokes beside the pile
export function wobble(c, list, k = 1) { c.save(); c.lineCap = 'round'; for (const [x, y, r, from, to] of list) for (const [ink, w] of [['#5a2f14', 0.034], ['#ffffff', 0.019]]) { c.strokeStyle = ink; c.globalAlpha = k; c.lineWidth = N * w; c.beginPath(); c.arc(N * x, N * y, N * r, from, to); c.stroke(); } c.restore(); }
export function drops(c, list, k = 1) { for (const [x, y, a, s] of list) { c.save(); c.globalAlpha = k; c.translate(N * x, N * y); c.rotate(a); c.scale(N * s, N * s); c.beginPath(); c.moveTo(0, -1.5); c.bezierCurveTo(0.4, -0.7, 0.9, -0.2, 0.9, 0.35); c.arc(0, 0.35, 0.9, 0, Math.PI); c.bezierCurveTo(-0.9, -0.2, -0.4, -0.7, 0, -1.5); c.closePath(); c.lineJoin = 'round'; c.lineWidth = 0.62; c.strokeStyle = '#fffaf0'; c.stroke(); c.fillStyle = '#3fa9f5'; c.fill(); c.fillStyle = '#ffffffc0'; c.beginPath(); c.ellipse(-0.35, 0.35, 0.18, 0.34, 0.3, 0, tau); c.fill(); c.restore(); } }
// ---------- the first idea for the icon: an elephant on a penguin (A in icon-options.html) ----------
// t = 0 is exactly the icon. The elephant rocks on the penguin's head; from HOP on a bunny drops onto its back.
export const INK = ['#ff9f0f', '#ffb52e', '#ffe58aff'], HOP = 0.95; const FOOT = [0.1, -0.55], ease = x => 1 - (1 - x) ** 3, clamp = x => Math.max(0, Math.min(1, x));
let S = null, who = null;
export function first(c, t = 0) {
  if (!S) { S = studio(2); who = { penguin: S.add('penguin'), elephant: S.add('elephant'), bunny: S.add('bunny') }; }
  const hit = Math.max(0, t - HOP - 0.26), jolt = hit > 0 ? Math.exp(-hit * 5) * Math.sin(hit * 24) : 0, tip = -0.24 + 0.17 * Math.sin(t * 7.4) * clamp(t * 4) * (1 - 0.45 * clamp((t - HOP) * 2)) + jolt * 0.07, squat = Math.max(0, jolt) * 0.1 + 0.02 * Math.sin(t * 15) * clamp(t * 4);
  const P = 2.02, py = -2.12; S.put(who.penguin, FOOT[0] + 0.05, py - squat * 1.4, 0.04 + Math.sin(t * 7.4 + 1) * 0.03 * clamp(t * 4), P, 3); who.penguin.scale.set(P * (1 + squat), P, P * (1 - squat));
  // the elephant turns about the spot where it stands on the head
  const E = 2.78, arm = [0.02, 2.2], ey = FOOT[1] - squat * 3.4, q = tip + 0.24, ex = FOOT[0] + arm[0] * Math.cos(q) - arm[1] * Math.sin(q), eh = ey + arm[1] * Math.cos(q) + arm[0] * Math.sin(q); S.put(who.elephant, ex, eh, tip, E);
  const down = clamp((t - HOP) / 0.26), by = 7.5 + (2.85 - 7.5) * down * down; who.bunny.visible = t > HOP; const bx = 1.55; if (down < 1) S.put(who.bunny, bx + 0.3, by, 0.5 - 0.7 * down, 1.15, 1.5); else { const r = Math.hypot(1.3, 1.72), w = tip + Math.atan2(1.72, 1.3) + 0.02, h = Math.abs(jolt) * 0.45; S.put(who.bunny, ex + r * Math.cos(w), eh + r * Math.sin(w) + h, tip + 0.06 - jolt * 0.3, 1.15, 1.5); }
  back(c, INK, 0.1 + t * 0.12); wood(c, 0.095); sticker(c, S.shoot());
  // the penguin has second thoughts
  const at = (x, y) => { const g = who.penguin, a = g.rotation.y, X = x * g.scale.x, Y = y * g.scale.z; return [N * (0.5 + (g.position.x + X * Math.cos(a) - Y * Math.sin(a)) / 10), N * (0.5 - (-g.position.z + Y * Math.cos(a) + X * Math.sin(a)) / 10)]; }, u = N / 10;
  for (const s of [-1, 1]) { const [x, y] = at(s * 0.19, 0.42); c.fillStyle = '#3a2350'; c.beginPath(); c.arc(x, y, u * 0.335, 0, tau); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, u * 0.305, 0, tau); c.fill(); c.fillStyle = '#3a2350'; c.beginPath(); c.arc(x + u * 0.02 * s * -1 + Math.sin(t * 7.4) * u * 0.05 * clamp(t * 4), y - u * 0.1, u * 0.155, 0, tau); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(x - u * 0.06, y - u * 0.17, u * 0.055, 0, tau); c.fill(); c.strokeStyle = '#fffaf0'; c.lineCap = 'round'; c.lineWidth = u * 0.095; c.beginPath(); c.moveTo(x - s * u * 0.17, y - u * 0.56); c.lineTo(x + s * u * 0.2, y - u * 0.42); c.stroke(); }
  const [hx, hy] = at(0, 0.45).map(v => v / N), run = t * 1.5, dr = (i, a, d, s) => { const k = (run + i * 0.37 + 0.35) % 1, on = t === 0 ? 1 : Math.min(1, (1 - k) * 3, k * 5), D = t === 0 ? d : 0.105 + k * 0.1; return [[hx + Math.sin(a) * D, hy - Math.cos(a) * D * 0.8 + 0.01, a, s], on]; };
  for (const [d, on] of [dr(0, -1.5, 0.14, 0.023), dr(1, -1.95, 0.165, 0.017), dr(2, 1.72, 0.14, 0.023), dr(0.5, 2.1, 0.175, 0.017)]) drops(c, [d], on);
  const m = 1 - clamp((t - HOP) * 6); if (m > 0) wobble(c, [[0.5, 0.42, 0.455, 3.32, 3.62], [0.5, 0.42, 0.455, -0.3, 0.02]], m * (t === 0 ? 1 : 0.6 + 0.4 * Math.cos(t * 14)));
}

// ---------- the icon, and what happens next ----------
// t = 0 is exactly the icon. The giraffe rocks on the turtle's shell; from HOP on a bunny drops onto its back.
const SEA = ['#2f6bff', '#4a82ff', '#a9c8ffff']; let Q = null, cast = null;
export function scene(c, t = 0) {
  if (!Q) { Q = studio(2); cast = { turtle: Q.add('turtle'), giraffe: Q.add('giraffe'), bunny: Q.add('bunny') }; }
  const go = clamp(t * 4), hit = Math.max(0, t - HOP - 0.26), jolt = hit > 0 ? Math.exp(-hit * 5) * Math.sin(hit * 24) : 0, sway = -0.12 * Math.sin(t * 7.4) * go * (1 - 0.35 * clamp((t - HOP) * 2)) - jolt * 0.05, squat = Math.max(0, jolt) * 0.12 + 0.015 * Math.sin(t * 15) * go;
  const T = 1.95, ty = -2.83; Q.put(cast.turtle, 0.05, ty - squat * 0.9, Math.sin(t * 7.4 + 1) * 0.025 * go, T); cast.turtle.scale.set(T * (1 + squat), T, T * (1 - squat));
  // everything above turns about the foot on the shell: x and y from there, as in the icon
  const foot = [0.02, -2.42 - squat * 2], on = (g, x, y, a, s, up, lift = 0) => Q.put(g, foot[0] + x * Math.cos(sway) - y * Math.sin(sway), foot[1] + x * Math.sin(sway) + y * Math.cos(sway) + lift, a + sway, s, up);
  on(cast.giraffe, 0.12, 3.36, 0.2, 2.72, 2); const down = clamp((t - HOP) / 0.26); cast.bunny.visible = t > HOP; on(cast.bunny, 1.3, 4.24, 0.1 - jolt * 0.3 - (1 - down) * 0.6, 1.25, 2.6, (1 - down * down) * 4.6 + Math.abs(jolt) * 0.4);
  back(c, SEA, 0.1 + t * 0.12); wood(c, 0.095); sticker(c, Q.shoot(), { shade: 'rgba(10,20,90,.42)' });
  const m = 1 - clamp((t - HOP) * 6); if (m > 0) wobble(c, [[0.5, 0.42, 0.455, 3.32, 3.62], [0.5, 0.42, 0.455, -0.48, -0.16]], m * (t === 0 ? 1 : 0.6 + 0.4 * Math.cos(t * 14)));
}
