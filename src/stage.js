// The stage: light, the wooden table, the tray, and the one camera. The camera hangs above the middle of the picture but looks straight ahead, like
// a lens that is shifted: the plane the objects stand in keeps its exact shape, so that the hand and the physics need no
// correction, and yet the top of the table can be seen.
import { THREE, Paint, clay, red, dents, round, rect, disc, stroke } from './art/shapes.js';

let seed = 11; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
function grain(down) {
  const w = 1024, h = 512, cv = document.createElement('canvas'), c = cv.getContext('2d'), L = down ? h : w, B = down ? w : h; cv.width = w; cv.height = h; c.fillStyle = down ? '#dd9155' : '#eba870'; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 230; i++) { const b = rnd() * B, turn = rnd() * 6, amp = rnd() * 4; c.strokeStyle = rnd() > 0.45 ? `rgba(176,92,40,${0.03 + rnd() * 0.06})` : `rgba(255,232,184,${0.03 + rnd() * 0.07})`; c.lineWidth = 0.6 + rnd() * 2.6; c.beginPath(); for (let q = 0; q <= L; q += 32) { const v = b + Math.sin(q / 170 + turn) * amp; if (down) c.lineTo(v, q); else c.lineTo(q, v); } c.stroke(); }
  if (down) for (let i = 1; i < 5; i++) { c.fillStyle = 'rgba(170,92,30,.28)'; c.fillRect(i * w / 5, 0, 2, h); c.fillStyle = 'rgba(255,236,196,.25)'; c.fillRect(i * w / 5 + 2, 0, 2, h); }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return new THREE.MeshStandardMaterial({ map: t, roughness: down ? 0.75 : 0.6 });
}
let top = null, side = null;
const slab = (w, d, h, z, m) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, d, h), m); b.position.z = z; b.castShadow = b.receiveShadow = true; return b; };
// the table, `tall` units down to where the picture ends. A seesaw is a plank on a red post. `.top` is the part that tips
export function table(w, tips, tall) {
  top ??= grain(false); side ??= grain(true); const g = new THREE.Group(); g.top = new THREE.Group();
  if (tips) { g.top.add(slab(w, 2.6, 0.36, 0.18, top)); const p = new Paint({ b: 0.12, h: 1.1 }); p.base(round([[-0.3, 0.2], [0.3, 0.2], [0.75, tall], [-0.75, tall]], 0.2), 0xe8564a); p.on(disc(0.2, 0, 0.75, 24), 0xffc93a); g.add(...p.build()); }
  else { g.top.add(slab(w, 3.4, 0.42, 0.21, top)); g.add(slab(w - 0.5, 2.9, tall, tall / 2 + 0.4, side)); }
  g.add(g.top); return g;
}
// the tray: a long sheet of paper, taped down, with its own shadow on the wall and the table
// Its own colours are kept as they are, however the light falls; a second sheet over it catches the shadows
export function tray(w, h, edge, picture) {
  const t = new THREE.CanvasTexture(picture), flat = (w, h, m) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); p.geometry.rotateX(-Math.PI / 2); return p; }; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  const g = new THREE.Group(), dim = flat(w, h, shade); dim.position.y = 0.02; dim.receiveShadow = true; g.add(flat(w + edge * 2, h + edge * 2, new THREE.MeshBasicMaterial({ map: t, transparent: true })), dim); g.children.forEach((m, i) => { m.renderOrder = 3 + i; });      // after the strips of tape on the table, or its clear margin would hide them
  g.discard = () => { for (const m of g.children) m.geometry.dispose(); t.dispose(); g.children[0].material.dispose(); }; return g;
}
// strips of tape that hold a thing to the table: over its foot and down across the edge. `at`: [x, y, angle] each, y up from the table top. They lie in front of the thing, `near` to the eye
let sticky = null;
export function strips(at, near) {
  if (!sticky) {
    const cv = document.createElement('canvas'), c = cv.getContext('2d'); cv.width = 256; cv.height = 96; c.beginPath(); c.moveTo(8, 8); c.lineTo(248, 8); for (let i = 1; i <= 8; i++) c.lineTo(248 - i % 2 * 9, 8 + i * 10); for (let i = 8; i >= 0; i--) c.lineTo(8 + i % 2 * 9, 8 + i * 10); c.closePath(); c.fillStyle = '#ffd65c'; c.fill(); c.clip();
    const g = c.createLinearGradient(0, 0, 0, 96); g.addColorStop(0, 'rgba(255,255,255,.5)'); g.addColorStop(0.3, 'rgba(255,255,255,.08)'); g.addColorStop(1, 'rgba(196,120,20,.22)'); c.fillStyle = g; c.fillRect(0, 0, 256, 96); c.strokeStyle = 'rgba(255,255,255,.38)'; c.lineWidth = 3; for (const x of [62, 104, 176]) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 14, 96); c.stroke(); }
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; sticky = [new THREE.PlaneGeometry(1, 0.36).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: 0.95, depthWrite: false })];
  }
  const g = new THREE.Group(); for (const [x, y, a] of at) { const m = new THREE.Mesh(...sticky); m.position.set(x, near, -y); m.rotation.y = a; m.renderOrder = 2; g.add(m); } return g;
}
// a spread of jam, `r` to either side of its middle, that follows the edge of what carries it: `edge(x)` is how far that falls back beside the middle. Its drops run down: from
// an underside in front of whatever is below, and on top (`over`) down the thing itself
export function jam(r, edge = () => 0, over = false) {
  const p = new Paint({ b: 0.09, h: 0.16 }), at = (x, z) => [x, z - edge(x)], drops = [[0.66, 0.2], [0.12, 0.1], [-0.34, 0.28], [-0.8, 0.13]].flatMap(([x, l]) => [[x * r + 0.12, 0.05], [x * r + 0.075, l], [x * r - 0.075, l], [x * r - 0.12, 0.05]]), flat = [[-r, 0.02], [-r * 0.93, -0.1], [-r * 0.5, -0.13], [-r * 0.1, -0.09], [r * 0.4, -0.14], [r * 0.9, -0.1], [r, 0.02]];
  // over: the same upside down, the drops inwards and the smooth edge out
  const O = over ? [...drops.map(([x, z]) => at(x, -z - 0.04)).reverse(), ...flat.map(([x, z]) => at(x, Math.min(0.06, -z - 0.05))).reverse()] : [...flat.map(q => at(...q)), ...drops.map(q => at(...q))];
  p.base(round(O, 0.055), 0xd9264e, { y: 0.42 }); const z = over ? -0.02 : -0.055; for (const [x, l] of [[-0.72, 0.3], [0.45, 0.2]]) p.on(stroke([at(x * r, z), at(x * r + l * Math.min(1, r / 0.6), z)], 0.045), 0xffb3c4); return p.build()[0];
}
const shade = new THREE.ShadowMaterial({ color: 0x8a6048, opacity: 0.2 });
// red: what the held thing overlaps
const wrong = new Map();
export function tint(root, how) { root.traverse(o => { if (!o.isMesh || o.material === sticky?.[1]) return; const own = o.userData.own ??= o.material; if (how && own !== clay && !wrong.has(own)) { const m = own.clone(); m.color.set(0xff6a58); m.emissive.set(0xa01408); m.emissiveIntensity = 0.55; wrong.set(own, m); } o.material = !how ? own : own === clay ? red : wrong.get(own); }); }

// ---------- light and camera ----------
export function lighting(R, scene) {
  const env = new THREE.Scene(), panel = (c, k, x, y, z, w, h) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m); };
  env.background = new THREE.Color(0xd8c4c8).multiplyScalar(0.62); panel('#fff4e0', 5, -6, 7, -6, 6, 5); panel('#ffe0d0', 1.4, 8, 5, 2, 5, 8); panel('#c8d8ff', 1.2, 0, 4, 9, 12, 3);
  const maker = new THREE.PMREMGenerator(R); scene.environment = maker.fromScene(env, 0.35).texture; scene.environmentIntensity = 0.42; maker.dispose();
  scene.add(new THREE.HemisphereLight(0xfff6ee, 0xeab09c, 0.92));
  const sun = new THREE.DirectionalLight(0xfff1e2, 2.5); sun.position.set(-7, 15, -11); scene.add(sun, sun.target); return sun;
}
// how many real pixels a point of the screen is drawn with. A phone is held close and has the finest screen, and few points to draw
const phone = () => Math.min(innerWidth, innerHeight) < 500;
export const dense = () => Math.min(devicePixelRatio || 1, phone() ? 3 : 2);
export function stage(canvas) {
  const R = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); R.setClearColor(0, 0); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene(), sun = lighting(R, scene), cam = new THREE.PerspectiveCamera(), eye = new THREE.Vector3(); cam.up.set(0, 0, -1); sun.castShadow = true; sun.shadow.radius = 9;
  // the wall is painted on a canvas behind this one; here it only catches shadows
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.ShadowMaterial({ color: 0xb0624a, opacity: 0.12 })); wall.rotation.x = -Math.PI / 2; wall.position.y = -2.6; wall.receiveShadow = true; scene.add(wall);
  let D = 34, level = -1, size = [1, 1];
  const S = {
    R, scene, cam,
    // what is seen: `l` and `r` to the sides, `t` above the table top and `b` below it, in units
    view(l, r, t, b) {
      const H = t + b, k = (D = Math.max(26, H * 2.46), D - 11) / D; eye.set(0, D, (b - t) / 2 - H * 0.58); cam.position.copy(eye); cam.lookAt(0, 0, eye.z); cam.updateMatrixWorld();
      cam.projectionMatrix.makePerspective(-l * k, r * k, (t + eye.z) * k, (eye.z - b) * k, D - 11, D + 6); cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
      const m = (b - t) / 2, half = Math.max(l, r) + 3, c = sun.shadow.camera; sun.target.position.set(0, 0, m); sun.position.set(-7, 15, m - 11); Object.assign(c, { left: -half, right: half, top: H / 2 + 2, bottom: -H / 2 - 6, near: 1, far: 42 }); c.updateProjectionMatrix();
    },
    // puts a thing nearer to the eye without its seeming to move or grow; only its shadow tells
    pose(o, x, y, a, s = 1, up = 0) { const f = (D - up) / D; o.position.set(x * f, up, eye.z + (-y - eye.z) * f); o.rotation.y = a; o.scale.setScalar(s * f); },
    render() { R.render(scene, cam); },
    // a photo of a part of the scene, w by h real pixels, on a clear ground. The game's own view must be set and drawn again straight after
    shoot(l, r, t, b, w, h) {
      const big = R.domElement, k = R.getPixelRatio(), f = Math.min(1, big.width / w, big.height / h), m = Math.floor(w * f), n = Math.floor(h * f), out = document.createElement('canvas'), v = R.getSize(new THREE.Vector2()); out.width = w; out.height = h;
      S.view(l, r, t, b); R.setViewport(0, 0, m / k, n / k); R.setScissor(0, 0, m / k, n / k); R.setScissorTest(true); R.clear(); R.render(scene, cam); out.getContext('2d').drawImage(big, 0, big.height - n, m, n, 0, 0, w, h); R.setScissorTest(false); R.setViewport(0, 0, v.x, v.y); return out;
    },
    // has every program that will be needed built by the graphics card in the background, while the loading screen keeps moving
    async ready(body) {
      const cv = document.createElement('canvas'); cv.width = cv.height = 4; const g = new THREE.Group(), hot = body.clone(), paper = tray(1, 1, 0.1, cv); hot.material = red; g.add(body.clone(), hot, table(2, false, 1), paper, strips([[0, 0, 0]], 1)); scene.add(g);
      const alone = booth(S, body.clone()), done = Promise.all([R.compileAsync(scene, cam), R.compileAsync(alone, cam)]).catch(() => {}); await Promise.race([done, new Promise(ok => setTimeout(ok, 4000))]); scene.remove(g); paper.discard();
    },
    // gets the red clay ready, so that the first overlap does not stutter
    warm(mesh) { const o = mesh.clone(); o.material = red; scene.add(o); R.render(scene, cam); scene.remove(o); },
    size(w, h) { size = [w, h]; R.setPixelRatio(Math.min(devicePixelRatio || 1, (phone() ? [3, 2.4, 2, 1.6] : [2, 1.5, 1, 0.8])[level])); R.setSize(w, h, false); },
    get level() { return level; },
    // 0 is the finest. A computer that cannot keep up is given fewer pixels, a coarser shadow and no dents
    quality(n) { n = Math.min(3, n); if (n === level) return false; level = n; const m = [2048, 2048, 1024, 512][n]; sun.shadow.mapSize.setScalar(m); sun.shadow.bias = -0.0008 * 2048 / m; sun.shadow.normalBias = [0.07, 0.07, 0.1, 0.16][n]; sun.shadow.map?.dispose(); sun.shadow.map = null; dents.value = n < 2 ? 1 : 0; S.size(...size); return true; },
  };
  S.quality(0); return S;
}
// where one object has its picture taken
function booth(S, g) { const s = new THREE.Scene(), l = new THREE.DirectionalLight(0xfff1e2, 2.5); l.position.set(-7, 15, -11); s.environment = S.scene.environment; s.environmentIntensity = 0.42; s.add(g, new THREE.HemisphereLight(0xfff6ee, 0xeab09c, 0.92), l); return s; }
// a picture of one object on its own, `n` screen pixels wide and high
export function snap(S, make, half, n) {
  const s = booth(S, make()), c = new THREE.OrthographicCamera(-half, half, half, -half, 1, 60), R = S.R, k = R.getPixelRatio(), out = document.createElement('canvas'); c.position.set(0, 40, 0); c.up.set(0, 0, -1); c.lookAt(0, 0, 0);
  // taken in a corner of the game's own canvas, which is drawn again straight after
  const big = R.domElement, m = Math.min(n, big.width, big.height); R.setViewport(0, 0, m / k, m / k); R.setScissor(0, 0, m / k, m / k); R.setScissorTest(true); R.clear(); R.render(s, c); out.width = out.height = n; out.getContext('2d').drawImage(big, 0, big.height - m, m, m, 0, 0, n, n); R.setScissorTest(false); const v = R.getSize(new THREE.Vector2()); R.setViewport(0, 0, v.x, v.y); return out;
}
