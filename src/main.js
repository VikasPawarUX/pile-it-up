// The game: rooms, levels, dragging, the count to three, and what comes after it.
import { THREE } from './art/shapes.js';
import { stage as theatre, table, tray, strips, jam, tint, snap, dense } from './stage.js';
import { draw } from './art/index.js';
import { THEMES, PER, all, benchOf, countOf, kindsIn, sizeOf, VIEW, WIDEST, TAPED, tapedIn, JAM, jamIn, CUT, HALVES, cutIn, LINES } from './themes.js';
import { DAILY, DARES } from './extras.js';
import { collider } from './collider.js';
import { Body, overlap } from './physics.js';
import { benchBody, bodyFor, worldFor, load as heft, deal, HAND, tapeDown, jamAt, bend } from './bench.js';
import { wall, WALLS, drawings } from './backdrop.js';
import { ring } from './ring.js';
import { PILES, HIGH, SHELF } from './piles.js';
import { pill, stack, toggle, card, seal, icon, arrow, calendar, cup, scale, PAD, padlock, star } from './signs.js';
import { logo, LOGO, scrawl, chalkline, arrowUp, jot } from './logo.js';
import { t, word, fit, lang, VERSION, fontReady } from './text.js';
import { sound } from './sound.js';
import { celebrate, flutter, clear } from './confetti.js';
import { store } from './store.js';
import { poki } from './poki.js';
import { openAlbum } from './album.js';

const $ = id => document.getElementById(id), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), el = (tag, cls = '', ...kids) => { const e = document.createElement(tag); e.className = cls; e.append(...kids); return e; };
const art = (e, cls = '') => { if (cls) e.classList.add(cls); return e; };
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- progress ----------
const LOCAL = ['localhost', '127.0.0.1'].includes(location.hostname), TEST = LOCAL && new URLSearchParams(location.search).has('test'), SLOT = TEST ? 'balancestuff.test' : 'balancestuff.v2';      // ?test: every level is open, with a save of its own
const fresh = () => ({ at: 0, rooms: THEMES.map(() => ({ n: 0, picks: [], best: Array(PER).fill(0), owed: 0, stars: Array(PER).fill(0), tall: Array(PER).fill(0), kept: [], done: false, open: 0, time: 0 })), order: THEMES.map(T => T.id), lined: 0, daily: '', dares: DARES.map(() => 0) });
let saved = fresh();
// two that have not been met in this room yet. The same two come back after a reload
function choices(k = room) { const r = saved.rooms[k], left = THEMES[k].more.filter(q => !r.picks.includes(q)); return left.length < 3 ? left : [left[0], left[1 + (r.picks.length * 3 + k) % Math.min(3, left.length - 1)]]; }
// a level is finished, but the new thing was not chosen: somebody went home, or the page was closed. Then it is the first of the two, so that no level has to be won twice
function settle(k = room) { const r = saved.rooms[k]; if (!r.owed) return; r.owed = 0; if (r.n < PER - 1) { r.picks.push(choices(k)[0]); r.n++; } }
// Saves and photos know a category by its place. Those from before Tea Party and Fruit changed places have no `order` (a photo no `cat`), and are read in the old one.
// What was open and begun then stays open
const FIRST = ['critters', 'fruit', 'tea', 'circus', 'moon'];
function inOrder(s) {
  if (!s?.rooms) return s; const old = s.order ? null : s.rooms.map((r, k) => +!!(r && (k === 0 || s.rooms[k - 1]?.done) && (r.done || r.n > 0))), order = s.order ?? FIRST, id = order[s.at | 0];
  return { ...s, rooms: THEMES.map(T => { const k = order.indexOf(T.id), r = s.rooms[k]; return r && old ? { ...r, open: old[k] } : r; }), at: Math.max(0, THEMES.findIndex(T => T.id === id)) };
}
const inPlace = p => { if (!p) return p; const k = Math.max(0, THEMES.findIndex(T => T.id === (p.cat ?? FIRST[p.room]))); return { ...p, room: k, n: k * PER + (p.n - 1) % PER + 1 }; };
try { const s = inOrder(JSON.parse(store.get(SLOT))); if (s?.rooms) THEMES.forEach((T, k) => { const r = s.rooms[k]; if (r && Array.isArray(r.picks) && r.picks.every(p => T.more.includes(p)) && r.picks.length === r.n && r.n < PER) saved.rooms[k] = { n: r.n, picks: r.picks, best: saved.rooms[k].best.map((_, i) => r.best?.[i] | 0), stars: saved.rooms[k].stars.map((_, i) => (r.stars?.[i] & 7) | (r.best?.[i] ? 1 : 0)), tall: saved.rooms[k].tall.map((_, i) => r.tall?.[i] | 0), kept: Array.isArray(r.kept) ? [...new Set(r.kept)].filter(p => T.more.includes(p)) : [], done: !!r.done, open: r.open ? 1 : 0, time: r.time >= 0 && r.time !== null ? +r.time : r.n && !TEST ? null : 0 }; }); THEMES.forEach((_, k) => { if (s?.rooms?.[k]?.owed) { saved.rooms[k].owed = 1; settle(k); } }); saved.at = clamp(s?.at | 0, 0, THEMES.length - 1); saved.lined = s?.lined ? 1 : 0; saved.daily = String(s?.daily ?? ''); saved.dares = DARES.map((_, i) => s?.dares?.[i] ? 1 : 0); } catch { /* a fresh start */ }
// a category opens when all before it are finished. What was played in one that is shut is kept for later
const missing = k => THEMES.slice(0, k).find((_, i) => !saved.rooms[i].done);      // the first that is still to be finished before it
const isOpen = k => TEST || !!saved.rooms[k].open || !missing(k); while (!isOpen(saved.at)) saved.at--;
const save = () => store.set(SLOT, JSON.stringify(saved)), today = () => { const d = new Date(); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].join('-'); };

// ---------- the picture. The wall lies behind it on a canvas of its own ----------
const V = theatre($('c')), scene = V.scene;

// drawings and their shapes are made once and shared
const made = new Map();
function model(kind) { let m = made.get(kind); if (!m) { const p = draw(kind), size = sizeOf(kind), shape = collider(p.parts, size), body = p.build()[0]; body.scale.setScalar(size); body.position.set(-shape.cx, 0, shape.cy); made.set(kind, m = { shape, body }); } return m; }
const pose = V.pose;
// a small picture of an object, for cards and signs
const pictures = new Map();
function picture(kind, n) {
  const px = Math.round(n * S.px * dense()), key = kind + px; let cv = pictures.get(key);
  if (!cv) { const { shape, body } = model(kind), half = Math.max(shape.w, shape.h) / 2 * n / (n - 4); pictures.set(key, cv = snap(V, () => { const g = new THREE.Group(); g.add(body.clone()); g.position.set(-(shape.x0 + shape.x1) / 2, 0, (shape.y0 + shape.y1) / 2); return g; }, half, px)); again3D(); }
  const out = document.createElement('canvas'); out.width = out.height = px; out.getContext('2d').drawImage(cv, 0, 0); out.className = 'art'; out.style.setProperty('--w', n); out.style.setProperty('--h', n); return out;
}
// pictures are taken on the game's own canvas: it is drawn again before anyone sees it
let owed = false; const again3D = () => { if (!owed) { owed = true; queueMicrotask(() => { owed = false; show(); }); } };

// ---------- the state of play ----------
let stage = 'load', room = saved.at, level = 0, items = [], world = worldFor('plain'), rule = 'plain', run = null, bench = null, wood = null, held = null, drops = 0, count = 0, newest = null, replay = null, hover = null, clock = 0, idle = 0, again = false, dirty = true, later = [];
const S = { W: 1, H: 1, px: 3, unit: 20, benchY: 1, tray: { x: 0, y: 0, w: 0, h: 0, slots: [] }, upright: false };
const after = (sec, f) => later.push({ at: clock + sec, f }), X = ax => (ax - S.W / 2) / S.unit, Y = ay => (S.benchY - ay) / S.unit, toAx = x => x * S.unit + S.W / 2, toAy = y => S.benchY - y * S.unit;

// ---------- from one screen to the next: nothing is swapped, everything travels. `still` while the window is resized, when it must not ----------
// how long a category takes: seconds of play are counted up, with whatever is tried again, but not while a paper hangs in front or nobody touches anything for a while.
// `time` is null in a category that was begun before this was counted
let spent = 0, touched = 0; const AWAY = 40;
function bank() { const r = saved.rooms[room]; if (!run && replay === null && r.time !== null) r.time += spent; spent = 0; }
for (const e of ['pointerdown', 'pointermove', 'keydown', 'wheel']) addEventListener(e, () => { touched = clock; }, { passive: true, capture: true });
addEventListener('pagehide', () => { if (spent) { bank(); save(); } });
let tucked = 0, still = false, gone = [], lens = { u: 20, b: 1, u0: 20, b0: 1, t: 1 }, shelf = 0, grow = { from: 1, t: 1, rise: false }, risen = 0;
const smooth = t => t * t * (3 - 2 * t), quick = () => still || calm;
// what no longer belongs here hops off, and shrinks as it falls
function leave(it) { if (quick() || !it.root.visible) return scene.remove(it.root); gone.push({ root: it.root, x: it.x, y: it.y, a: it.a, s: it.s, up: it.where === 'bench' ? 0.5 : it.up ?? 4.1, u: (it.x < 0 ? -1 : 1) * (2 + Math.random() * 3), v: 5 + Math.random() * 3, w: (Math.random() - 0.5) * 8, t: 0 }); }
// what is on both screens goes from its old place to its new one, one after the other
// `hold`: they wait that many seconds
// (what is taped does not fly in: it stands on the table from the first moment, and comes up with it)
function arrive(old, hold = 0) { items.forEach((it, i) => { if (it.taped) { it.wait = it.glide = 0; it.s = 1; const q = old.findIndex(q => q.taped && q.kind === it.kind); if (q >= 0) scene.remove(old.splice(q, 1)[0].root); return; } const o = it.where === 'tray' && !it.slot ? null : old.find(q => q.kind === it.kind && q.root.visible); it.wait = quick() || (it.where === 'tray' && !it.slot) ? 0 : hold + i * 0.05; it.glide = quick() ? 0 : clock + 0.75 + it.wait; if (o && !quick()) { old.splice(old.indexOf(o), 1); Object.assign(it, { x: o.x, y: o.y, a: o.a, s: o.s, up: o.where === 'bench' ? 0.5 : o.up }); scene.remove(o.root); } else if (it.where === 'bench' && !quick()) { it.x = it.body.x; it.y = it.body.y + 2.2; it.a = it.body.a; it.s = 0.01; it.up = 0; } }); old.forEach(leave); dirty = true; }
function travel(dt) {
  if (gone.length) { for (const g of gone) { g.t += dt; g.v -= 34 * dt; g.x += g.u * dt; g.y += g.v * dt; g.a += g.w * dt; pose(g.root, g.x, g.y, g.a, g.s * clamp(1.5 - g.t * 2.6, 0.01, 1), g.up); if (g.t > 0.56) scene.remove(g.root); } gone = gone.filter(g => g.t <= 0.56); dirty = true; }
  if (lens.t < 1) { lens.t = quick() ? 1 : Math.min(1, lens.t + dt / 0.5); const e = smooth(lens.t); lens.u = lens.u0 + (S.unit - lens.u0) * e; lens.b = lens.b0 + (S.benchY - lens.b0) * e; dirty = true; }
  if (stretch.t < 1 && board) { stretch.t = quick() ? 1 : Math.min(1, stretch.t + dt / 0.3); stretch.now = stretch.from + (1 - stretch.from) * smooth(stretch.t); dirty = true; }
  if (grow.t < 1 && wood) { grow.t = quick() ? 1 : Math.min(1, grow.t + dt / 0.45); const e = smooth(grow.t); wood.scale.x = grow.from + (1 - grow.from) * e; wood.position.z = grow.rise ? (1 - e) * 7 : 0; dirty = true; }
  // empty, and in front of the foot of a tall pile: the paper goes out of the way
  const off = stage !== 'home' && !held && dip.at > tableTop() + 1 && !inTray().length ? 1 : 0; if (tucked !== off) { tucked = quick() ? off : clamp(tucked + Math.sign(off - tucked) * dt / 0.35, 0, 1); dirty = true; }
  const to = stage === 'home' ? 0 : 1; if (risen !== to) { risen = quick() ? to : clamp(risen + Math.sign(to - risen) * dt / 0.38, 0, 1); dirty = true; }
}
// the picture moves on to where it now belongs
function look() { if (quick()) Object.assign(lens, { u: S.unit, b: S.benchY, t: 1 }); else Object.assign(lens, { u0: lens.u, b0: lens.b, t: 0 }); }
function clearBoard() { bank(); clearTimeout(fading); $('fresh')?.remove(); clearStars(); const old = items; strike(); items = []; held = null; mark(new Set()); hover = null; press = second = null; count = told = 0; later = []; world = worldFor(rule); clear(); $('hint').hidden = true; $('tip').hidden = true; $('hand').style.opacity = 0; closePanel(); counter.reset(); return old; }
const strike = () => { if (wood) { scene.remove(wood); wood.traverse(o => o.geometry?.dispose()); wood = null; } };
function setBench(w, mass) { bench = benchBody(w, rule, mass); world.add(bench); strike(); const tips = !!bench.swing, same = shelf && grow.tips === tips; wood = table(w, tips, (S.H - S.benchY) / goal() + 2); scene.add(wood); grow = { from: same ? shelf / w : 1, rise: !same && !!shelf, tips, t: quick() ? 1 : 0 }; shelf = w; }
function addItem(kind, where, fixed = false) { const { shape, body } = model(kind), it = { kind, shape, body: bodyFor(kind, shape, rule, fixed), root: new THREE.Group(), where, turn: 0, a: 0, s: 0.01, x: 0, y: 0, was: 0, sunk: false }; it.body.item = it; it.root.add(body.clone()); scene.add(it.root); items.push(it); return it; }

// jam on an object: it holds on to the first thing that touches it there
function smear(it) {
  const j = run ? null : jamIn(room, level).find(j => j[0] === it.kind); if (!j) return; const q = it.body.jam = jamAt(it.shape, j[1], j[2]); it.jam = jam(j[2], bend(it.shape, q), q.ny > 0.5); it.jam.position.set(q.x, 0, -q.y); it.jam.rotation.y = Math.atan2(q.ny, q.nx) + Math.PI / 2; it.root.add(it.jam);
}
function splat() {
  for (const g of world.glued) { if (!g.fresh) continue; g.fresh = false; const it = g.a.item; it.splat = clock; sound.splat(); for (let i = 0; i < 7 && !calm; i++) { const s = i % 2 ? 1 : -1, c = Math.cos(it.body.a), n = Math.sin(it.body.a), q = it.body.jam; bits.push({ x: toAx(it.body.x + c * q.x - n * q.y) + s * (4 + Math.random() * 12), y: toAy(it.body.y + n * q.x + c * q.y), u: s * (20 + Math.random() * 26), v: -14 - Math.random() * 18, t: 0, end: 0.36, k: '#e2456a' }); } }
}
// a dashed line on it: a tap on the paper cuts it in two. The halves lie as they were for a moment, then each settles on its cut side
function mayCut(it) { if (run || !cutIn(room, level).includes(it.kind)) return; it.cut = true; const bare = it.root.children[0], lined = model(it.kind + 'cut').body.clone(); it.root.add(lined); it.line = on => { lined.visible = on; bare.visible = !on; }; it.line(true); }
function halve(it) {
  const at = items.indexOf(it), two = HALVES[it.kind].map((kind, i) => { const h = addItem(kind, 'tray'), s = i ? 1 : -1, d = -h.shape.y0 * it.s * s; return Object.assign(h, { x: it.x + Math.cos(it.a) * d, y: it.y + Math.sin(it.a) * d, a: it.a - s * Math.PI / 2, s: it.s, glide: clock + 0.7, wait: quick() ? 0 : 0.12 }); });
  items = items.filter(q => q !== it && !two.includes(q)); items.splice(at, 0, ...two); scene.remove(it.root); hover = null; if (newest === it.kind) newest = null; idle = 0; sound.slice(); seat();
  for (let i = 0; i < 9 && !calm; i++) bits.push({ x: toAx(it.x) + (Math.random() - 0.5) * 6, y: toAy(it.y) + (Math.random() - 0.5) * 22, u: (Math.random() - 0.5) * 70, v: -12 - Math.random() * 26, t: 0, end: 0.4, k: i % 4 ? { watermelon: '#f5525e', orange: '#ffb03c', apple: '#ffe9b8' }[it.kind] : '#4a2030' });
}
// something that is taped to the table from the start and cannot be moved.
const taped = () => run ? [] : tapedIn(room, level);
function tapeOn([kind, x, a], i) {
  const it = addItem(kind, 'bench', true), b = tapeDown(it.body, x, a); it.taped = true; it.turn = a; world.add(b);
  // over both ends of its foot
  const foot = b.world.flatMap(p => p.v).filter(v => v[1] < 0.3).map(v => v[0]), l = Math.min(...foot), r = Math.max(...foot), wide = r - l > 0.7, at = wide ? [[l + 0.16, 0.1, 1.25], [r - 0.16, 0.1, -1.25]] : [[(l + r) / 2, 0.1, 1.2], [(l + r) / 2, 0.1, -1.2]], g = strips(at.map(([X, Y, A]) => [X - b.x, Y - b.y, A]), 1.15); g.rotation.y = -a; it.root.add(g);
}
// the home screen: the pile of the category that is chosen
function heap() { for (const [kind, x, y, a] of PILES[THEMES[room].id]) { const it = addItem(kind, 'bench'); it.body.place(x, y, a); it.turn = a; it.s = 1; } }
function home(k = room) {
  bank(); settle(); stage = 'home'; run = replay = null; rule = 'plain'; const old = clearBoard(); room = saved.at = k; save(); poki.stop(); lay(); dress(); setBench(SHELF); heap(); S.unit = goal(); arrive(old); look(); dirty = true;
}
// what a level is played with: what was picked on the way there. A level that is played again after the category was finished has the picks of that time (`kept`)
const chosen = () => { const r = saved.rooms[room]; return [...new Set([...r.picks, ...r.kept, ...THEMES[room].more])]; }, kindsNow = () => kindsIn(room, level, chosen());
// what is played: a level of a category or, with `run`, today's pile or a challenge
const plan = () => run ? (run.type === 'daily' ? DAILY : DARES)[run.i] : { rule: THEMES[room].rule, width: benchOf(room, level), kinds: kindsNow() }, code = () => !run ? room * PER + level : run.type === 'daily' ? 900 : 1000 + run.i;
// `n`: a level that is played again, for its stars; it changes nothing about how far the category has come. Without any of these the same is begun once more
function begin(next, hold = 0, n = null) {
  bank(); if (next === undefined) { next = run; n = replay; } run = next; replay = n; const r = saved.rooms[room]; r.owed = 0; level = replay ?? r.n; reached = false; const P = plan(); rule = P.rule; again = run ? run.type === 'daily' ? saved.daily === today() : !!saved.dares[run.i] : r.best[level] > 0; stage = 'play'; const old = clearBoard(); lay(); drops = 0; idle = 0; const all = [...P.kinds]; const latest = level && !run ? all.at(-1) : null; newest = replay === null ? latest : null; $('badge').classList.remove('off'); if (newest) after(3.8, () => { newest = null; $('badge').classList.add('off'); });      // it pops up after 0.8 seconds, and three seconds are enough to see it
  const fixed = taped(), kinds = deal(all.filter(k => !fixed.some(f => f[0] === k)), k => model(k).shape, latest); setBench(P.width, heft(all, k => model(k).shape)); fixed.forEach(tapeOn);
  for (const k of kinds) { const it = addItem(k, 'tray'); smear(it); mayCut(it); } dress(); S.unit = goal(); seat(true); arrive(old, hold); look(); opens = clock + hold + (hold && 0.3); if (!hold) sound.play('start'); poki.play(); poki.level(code(), again, 'start'); $('say').textContent = `${run ? t(run.type === 'daily' ? 'daily' : 'dares') : t(THEMES[room].id) + ', ' + t('level', { n: level + 1, all: PER })}. ${t('area')}`;
}

// ---------- sizes and places ----------
// how large one unit is drawn. It never changes within a level: room for the widest bench of all and a pile VIEW high (tools/check-levels.mjs builds within it).
// An upright phone has little width, so there it is the bench of this very level that has to fit, and the first piles, which are low, need less height
function goal() {
  const extra = countOf(room, level) - 3;      // more objects, more room
  if (stage !== 'home' && S.upright) return Math.min((S.benchY - 3) / (run ? VIEW : Math.min(VIEW, 6.3 + extra * 0.17)), (S.W - 8) / (plan().width + 1.6 + extra * 0.07));
  if (stage !== 'home') return Math.min((S.benchY - 3) / VIEW, (S.W - 8) / (WIDEST + 1.6));
  const up = ($('title').offsetTop + $('title').offsetHeight) / S.px - 2; return Math.min((S.benchY - up) / HIGH, (S.W - 12) / (SHELF + 0.4), 27);
}
function measure() {
  const w = Math.max(160, innerWidth), h = Math.max(160, innerHeight);      // a window can be next to nothing for a moment while it is being resized
  // a phone held upright: its width decides, so that everything is as large as it can be. On Poki the game gets less than the whole screen: about 393 by 640 on an iPhone
  const phone = w < 600 && h > w * 1.05;
  if (phone) S.px = Math.min(w / 220, h / 335); else S.px = Math.min(h, w * 1.25) / 300; if (!phone && w / S.px < 360 && h / S.px < 415) S.px = w / 361;      // nearly square, or a tablet held upright: everything a little smaller, so that the cards fit in one row and leave room for the pile
  S.W = w / S.px; S.H = h / S.px; S.upright = S.H > S.W * 1.05;
  document.body.style.setProperty('--px', S.px + 'px'); document.body.classList.toggle('upright', S.upright); V.size(innerWidth, innerHeight); const k = dense(); $('fx').width = innerWidth * k; $('fx').height = innerHeight * k; fx.setTransform(S.px * k, 0, 0, S.px * k, 0, 0); fx.lineCap = 'round'; fxClean = true;
  scale.k = S.px * k; lay();
}
// where the bench stands: above the tray in a level, above Play and the cards on the home screen
function lay() {
  S.tight = S.upright && S.H < 430; S.short = S.H < 285 || S.tight; S.cols = S.W >= 360 ? 5 : 3; S.card = S.short ? 42 : 56; S.foot = S.tight ? 8 : S.short ? 4 : S.upright ? 14 : 7;
  const cards = S.cols === 5 ? S.card : S.card * 2 + 5; S.playY = S.H - S.foot - cards - 5 - 42;
  const w = Math.round(S.upright ? S.W - 12 : Math.min(S.W - 36, 450)), h = S.upright ? 74 : 61; S.tray = { x: Math.round((S.W - w) / 2), y: S.H - (S.upright ? 12 : 6) - h, w, h, scale: 17, most: S.upright ? 23 : 17, full: w };
  S.benchY = stage === 'play' || stage === 'won' ? S.tray.y - 27 : S.playY - 6;
  dip = still0(); slide(0);
}
// When a pile comes near the upper edge, everything glides down a little, as a camera would look up: the table until it is just above the paper, the paper
// only by the gap below it, and the wall less than either. A pile that goes on growing is followed, and then its foot goes behind the paper.
// Nothing changes its size, and nothing moves under a hand, but for one case: whoever carries something down to the paper sees the table again, and up at the edge the top
// (the user's rule:) it moves when the upper edge of the pile is at 90% of the height of the screen, every time. ROOM: units that are free above the pile afterwards
const EDGE = 0.1, ROOM = 2.8, SKY = 30;      // SKY: how far the wall can go
const still0 = () => ({ at: 0, from: 0, to: 0, t: 1, long: 0.8, bench: S.benchY, tray: S.tray.y, auto: 0, hand: false, edge: 0, look: 0 });
let dip = { at: 0, to: 0, t: 1, bench: 1, tray: 1 };
const slip = () => S.upright ? 9 : 4, tableTop = () => 22 + slip();      // the furthest down at which the whole table top is still seen
function slide(y, now) { for (const id of ['back', 'sky']) $(id).style.transition = now ? 'none' : '', $(id).style.transform = y ? `translateY(${Math.min(SKY, y * 0.32) * S.px}px)` : ''; }
function aim(to, hand = false) { Object.assign(dip, { from: dip.at, to, t: 0, hand, long: clamp(Math.abs(to - dip.at) / 90, 0.8, 1.3) }); slide(to); }
function follow() {
  const down = tableTop(), high = peak() * S.unit - dip.bench, near = S.H * EDGE, full = high + ROOM * S.unit; if (dip.look) { if (full > down) return; dip.look = 0; } let to = dip.to;      // `to - high`: how far the pile's upper edge is from that of the screen
  if (high - to > -near) to = to < down && high - down < -near - 0.6 * S.unit ? down : Math.max(down, full); else if (to > down && full < to - S.unit) to = Math.max(down, full);
  if (to <= down && high < -near - 0.5 * S.unit) to = 0;
  if (Math.abs(to - dip.to) > 1) aim(to);
}
// what is carried to just above the paper, or against the upper edge: there the view also makes room for the thing itself
function lead(dt) {
  if (!held || !press) return; const down = tableTop(), e = extent(held); dip.auto = Math.max(dip.auto, dip.to);
  const ay = toAy(held.y), low = ay > S.tray.y - 44 && ay < S.tray.y + 6 && dip.to > down, want = Math.max(dip.auto, peak() ? peak() * S.unit - dip.bench + (e.y1 - e.y0 + 0.9) * S.unit : 0), high = toAy(held.y + e.y1) < 5 && want > dip.to + 1; dip.edge = low || high ? dip.edge + dt : 0;
  if (dip.edge > 0.3) { dip.edge = 0; aim(low ? down : Math.max(down, want), true); }
}
function sink(dt) {
  if (held && !dip.hand) lead(dt); if (dip.t === 1) { if (!held && !press) { dip.auto = dip.edge = 0; if (world.pace < 0.4) follow(); } }
  if (dip.t === 1 || (held || press) && !dip.hand) return; dip.t = calm ? 1 : Math.min(1, dip.t + dt / dip.long);
  shift(dip.from + (dip.to - dip.from) * smooth(dip.t)); if (dip.t === 1) dip.hand = false;
}
function shift(at) {
  const was = dip.at, y0 = S.tray.y; dip.at = at; S.benchY = dip.bench + dip.at; S.tray.y = dip.tray + Math.min(1, dip.at / tableTop()) * slip(); const paper = S.tray.y - y0, up = (dip.at - was - paper) / S.unit;
  for (const it of inTray()) { it.y += up; if (it.slot) it.slot.y += paper; } if (held) held.y += (dip.at - was) / S.unit; if (board) board.at[1] = Y(S.tray.y + S.tray.h / 2); if (lens.t === 1) lens.b = S.benchY;
  if (goalLine()) $('line').style.top = (S.benchY - goalLine() * S.unit) * S.px + 'px'; $('more').style.top = (S.tray.y + S.tray.h / 2) * S.px + 'px'; $('badge').style.top = (S.tray.y + 1) * S.px + 'px'; dirty = true;
}
// A pile too tall for the screen can be looked at from top to bottom: by dragging the wall, or with the wheel. Whatever is taken from the paper next brings
// the top back. A pile that fits cannot be moved, so nobody does it by accident. `dip.look`: where the top is seen, while somebody looks around
let pull = null;
const tall = () => stage === 'play' && $('panel').hidden && !held && !press && inTray().length > 0 && (dip.look || dip.to) > tableTop() + 1;
function browseTo(at) { dip.look ||= dip.to; at = clamp(at, tableTop(), dip.look); Object.assign(dip, { from: at, to: at, t: 1, hand: false }); shift(at); slide(at, true); }
let painted = '';
// which level this is, 1 to 50, in chalk on the wall. It is written when the level changes, and stays behind everything
function number() {
  const N = $('number'), text = stage === 'home' || run ? '' : t('level', { n: room * PER + level + 1, all: '' }).replace(/\s*\/\s*/, ' ').trim(), from = corner(), key = text && [text, scale.k, from, S.W].join(); if (N.drawn === key) return; N.drawn = key; if (!text) return;
  const cv = scrawl(text, S.upright && handy() ? 16 : 19, WALLS[room][3], scale.k, Math.min(78, S.W - 126 - from)); N.style.left = `max(${from * S.px}px, env(safe-area-inset-left))`; cv.className = 'art'; cv.style.setProperty('--w', cv.W); cv.style.setProperty('--h', cv.H); if (still) cv.style.animation = 'none'; N.replaceChildren(cv);
}
// the wall in the colour of the category. Another colour comes up behind the old one, which fades
let papered = '';
// Straight from one category into the next it is rolled on like paint: from `from`, a point on the screen, with a deeper stripe running ahead
function paper(from) {
  const key = [S.W, S.H, S.px, room].join(), old = $('back'), fade = papered && !still && !calm; if (key === papered) return; papered = key; let cv = old;
  if (fade) { cv = el('canvas'); cv.id = 'back'; old.id = ''; old.className = from ? 'under' : 'old'; if (from) { const rim = el('div', 'rim'); rim.style.background = `rgb(${WALLS[room][1]})`; old.after(rim, cv); for (const e of [rim, cv]) { e.style.setProperty('--x', from[0] + 'px'); e.style.setProperty('--y', from[1] + 'px'); } cv.className = 'spread'; setTimeout(() => { rim.remove(); old.remove(); cv.className = ''; }, 1150); } else { old.before(cv); setTimeout(() => old.remove(), 700); } }
  wall(cv, S.W, S.H, S.px * dense(), room); { const k = S.px * dense(), sky = $('sky'), h = Math.ceil((SKY + 2) * k), c = sky.getContext('2d'); sky.width = cv.width; sky.height = h; c.setTransform(1, 0, 0, -1, 0, h); c.drawImage(cv, 0, 0, cv.width, h, 0, 0, cv.width, h); sky.style.top = -(SKY + 2) * S.px + 'px'; sky.style.height = (SKY + 2) * S.px + 'px'; } const css = document.documentElement.style; css.setProperty('--wall', WALLS[room][0]); css.setProperty('--veil', WALLS[room][0] + 'b8');
}
// ---------- the stars: one for finishing, one for a pile that reaches the chalk line, one if nothing fell. What was once earned stays ----------
const STARS = ['starDone', 'starHigh', 'starSafe'], count1 = m => (m & 1) + (m >> 1 & 1) + (m >> 2 & 1), total = k => saved.rooms[k].stars.reduce((a, m) => a + count1(m), 0), goalLine = () => run ? 0 : LINES[THEMES[room].id][level];
let reached = false, won = { had: 0, got: 0 };
const peak = () => Math.max(0, ...items.filter(i => i.where === 'bench' && !i.sunk).map(i => i.body.box.y1));
// the line turns gold as soon as the pile stands that high, and pale again if it does not stay so
function reach() { const L = goalLine(); if (!L) return; const now = reached ? peak() > L - 0.03 : world.pace < 0.4 && peak() >= L; if (now === reached) return; reached = now; $('line').classList.toggle('full', now); if (now) sound.play('line'); }
function ruler() {
  const E = $('line'), at = (stage === 'play' || stage === 'won') && goalLine(); if (!at) { E.drawn = ''; E.classList.remove('full'); E.classList.add('away'); return; }
  const u = goal(), w = Math.round(Math.min(S.W - 14, (plan().width + 2.8) * u)), key = [room, level, w, scale.k].join(); E.style.top = (S.benchY - at * u) * S.px + 'px'; E.classList.toggle('full', reached); if (E.drawn === key) return; const same = still; E.drawn = key; E.classList.remove('away');
  const full = chalkline(w, '#f0a91e', scale.k, true); full.classList.add('gold'); E.replaceChildren(chalkline(w, WALLS[room][3], scale.k), full); if (same) E.firstChild.style.animation = 'none';
}
// three places on a sheet. Those of this time are stamped on one after the other, `wait` seconds in; those from before are there already
function starRow(wait, plain) {
  const { had, got } = won, row = el('div', 'stars' + (plain ? ' plain' : '')); let n = 0;
  row.append(...STARS.map((key, i) => { const bit = 1 << i, now = got & bit, e = el('div', 'st' + ((had | got) & bit ? '' : ' miss'), art(star(false))); if ((had | got) & bit) { const s = art(star(true), 'lit'); e.append(s); if (now) { const d = wait + n++ * 0.26; s.style.animationDelay = d + 's'; s.classList.add('now'); after(d + 0.1, () => { if (e.isConnected) sound.play('star', i); }); } } if (!plain) e.append(word(t(key))); return e; }));
  row.setAttribute('role', 'img'); row.setAttribute('aria-label', `${count1(had | got)}/3`); return row;
}
const sum = k => el('span', 'sum', art(star(true)), el('b', '', `${total(k)}/${PER * 3}`));
// ---------- how tall it is: while the ring fills, a chalk arrow grows from the table to the top of the pile, with the height beside it ----------
const metres = y => Math.round(y * 10), tallness = n => n + (lang === 'ru' ? 'м' : 'm'); let rod = null;
function gauge() {
  const E = $('gauge'), on = stage === 'play' ? count > 0.35 : stage === 'won' && rod && $('panel').hidden; if (!on) { if (rod) { rod = null; E.classList.add('away'); } return; }
  if (!rod) {
    const bs = items.filter(i => i.where === 'bench').map(i => i.body.box), low = Math.min(S.benchY, S.H + 2), high = toAy(peak()), ink = WALLS[room][3], w = peak() >= 9.95 ? 29 : 25, h = low - high - 5;
    // on the side where it is clear of the edge of the screen, of the ring with the stars, and of what stands in the upper corners
    const hit = (a, b, c, d) => Math.max(0, Math.min(a[1], b[1]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(c[1], d[1]) - Math.max(c[0], d[0])) / 40;
    // the number stands beside the head, or further down the shaft where something is in its way; with no room beside it, above the head or at the foot
    const long = Math.min(S.W - 14, (plan().width + 2.8) * S.unit), line = goalLine() ? toAy(goalLine()) : -99, desk = [S.W / 2 - plan().width / 2 * S.unit - 8, S.W / 2 + plan().width / 2 * S.unit + 8];
    const slid = Math.min(SKY, dip.at * 0.32), drawn = drawings(S.W, S.H);
    const spots = side => { const edge = toAx(side < 0 ? Math.min(...bs.map(b => b.x0)) : Math.max(...bs.map(b => b.x1))) + side * 9, x = clamp(edge, 8, S.W - 8), out = x + side * (8 + w), fits = out > 2 && out < S.W - 2, lx = fits ? x + side * (7 + w / 2) : clamp(x, w / 2 + 2, S.W - w / 2 - 2);
      return (fits ? [7, 19, 31, 43, 55].filter(d => d === 7 || high + d < low - 12).map(d => [high + d, d / 12]) : [[high - 9, 8], ...low + 20 < S.H ? [[low + 9, 9]] : []]).map(([ly, extra]) => { const X2 = [lx - w / 2, lx + w / 2], Y2 = [ly - 7, ly + 7];
        return { x, lx, ly, foot: ly > low, cost: Math.abs(edge - x) + extra + (side > 0 ? 1 : 0) + hit(X2, [mount[0] - HALF, mount[0] + HALF], Y2, [mount[1] - DISC, mount[1] + DISC]) + hit(X2, [S.W - 118, S.W], Y2, [0, 46]) + hit(X2, [0, cornerEnd() + 4], Y2, [0, handy() ? 38 : 32]) + 3 * hit(X2, [(S.W - long) / 2, (S.W + long) / 2], Y2, [line - 7, line + 7]) + 5 * hit(X2, [(S.W - long) / 2 - 2, (S.W - long) / 2 + 16], Y2, [line - 9, line + 9]) + drawn.reduce((n, m) => n + 3 * hit(X2, [m[0], m[1]], Y2, [m[2] + slid, m[3] + slid]), 0) + (ly > low ? 3 * hit(X2, desk, Y2, [low, S.H]) : 0) }; }); };
    const at = [...spots(-1), ...spots(1)].sort((a, b) => a.cost - b.cost)[0]; rod = { ...at, low, high, h, n: -1, ink }; const [shaft, head] = arrowUp(Math.max(12, h), ink, scale.k, S.benchY <= S.H), trunk = el('div', 'trunk', shaft); head.classList.add('head'); E.replaceChildren(trunk, head, el('div', 'tall')); E.classList.remove('away', 'full');
  }
  const p = stage === 'won' ? 1 : clamp((count - 0.35) / 3, 0, 1), y = rod.low - rod.h * p, n = Math.round(metres(peak()) * p), [trunk, head, label] = E.children, px = v => v * S.px + 'px';
  trunk.style.left = head.style.left = px(rod.x); trunk.style.top = px(y); trunk.style.height = px(rod.low - y); head.style.top = px(y - 6); label.style.left = px(rod.lx); label.style.top = px(rod.foot ? rod.ly : Math.min(rod.low - 9, y + rod.ly - rod.high - 5)); E.classList.toggle('full', p === 1);
  if (n !== rod.n) { rod.n = n; label.replaceChildren(jot(tallness(n), 10, rod.ink, scale.k)); }
}
// the levels of a category, with their stars: any that was finished can be played again
const openLevel = i => { const r = saved.rooms[room]; return TEST || r.best[i] > 0 || i <= r.n; }, playLevel = i => i === saved.rooms[room].n ? begin(null) : begin(null, 0, i);
function showLevels() {
  if (stage !== 'home') return; const r = saved.rooms[room], w = S.upright ? 31 : 40, h = S.upright ? 53 : 56, x = cross();
  const grid = el('div', 'levels', ...r.stars.map((m, i) => { const open = openLevel(i), n = room * PER + i + 1, b = el('button', 'lv' + (i === r.n ? ' here' : '') + (open ? '' : ' shut'), art(card(w, h, { ink: open ? '#fffefa' : '#f1e6da', r: 5, rough: 0.4, soft: true, seed: i + 2, mark: i === r.n ? '#3fbf36' : '' })), el('div', 'in', word(String(n)), ...open ? [el('div', 'mini', ...[1, 2, 4].map(q => art(star(!!(m & q))))), word(r.tall[i] ? tallness(r.tall[i]) : '\u00a0', 'high')] : [art(padlock(), 'pad')]));
    b.setAttribute('aria-label', levelName(n) + (open ? `, ${count1(m)}/3` : '') + (r.tall[i] ? ', ' + tallness(r.tall[i]) : '')); if (!open) b.setAttribute('aria-disabled', true); b.onclick = () => { if (!open) { sound.play('refuse'); b.classList.remove('no'); b.offsetWidth; b.classList.add('no'); return; } sound.wake(); sound.press(); playLevel(i); }; return b; }));
  grid.style.width = `calc(var(--px) * ${w * 5 + 4 * 5 + 1})`; panel('levels', head(t(THEMES[room].id)), sum(room), grid, el('div', 'legend', ...STARS.map(q => el('span', '', art(star(true)), word(t(q))))), x); $('panel').querySelector('.here')?.focus({ preventScroll: true });
}
function dress() {
  number(); ruler();      // everything that depends on the size of the screen, the room or the level
  const at = stage === 'home', key = [S.W, S.H].join(); paper(); if (key !== painted) { painted = key; counter.size(S.px); } const B = document.body.classList; B.toggle('home', at); B.toggle('play', !at);
  const side = (id, name, say) => { const b = $(id); b.replaceChildren(art(card(30, 30, { seed: name.length, r: 6, rough: 0.3, soft: true })), art(icon(name))); b.setAttribute('aria-label', t(say)); }; side('house', 'home', 'home'); side('redo', 'redo', 'restart'); side('gear', 'cog', 'settings'); side('snap', 'camera', 'snap'); albumButton();
  if (at) menu(); seat(); dirty = true;
}
// the home screen: the logo, Play, a card for every category, and the two extra ways to play.
// EXTRAS: Daily and Challenges are finished but hidden for now; true brings both back
const EXTRAS = false;
const ICON = { critters: 'elephant', fruit: 'pineapple', tea: 'teapot', circus: 'tent', moon: 'rocket' };
function title() { const T = $('title'); const lk = S.px * dense(), size = S.tight ? 0.8 : 1; if (T.drawn !== lk * size) { T.drawn = lk * size; const l = logo(lk * size); l.className = 'art'; l.style.setProperty('--w', LOGO[0] * size); l.style.setProperty('--h', LOGO[1] * size); T.replaceChildren(l); } return T; }
function menu() {
  const T = title(); T.setAttribute('aria-label', t('title')); T.style.top = (S.tight ? 38 : S.upright ? Math.round(S.H * (EXTRAS ? 0.09 : 0.125)) + 12 : S.short ? 0 : 6) * S.px + 'px';
  const P = $('play'), r = saved.rooms[room], k0 = room * PER; P.style.top = S.playY * S.px + 'px'; const [big, small] = [word(k0 + r.n + 1, 'num'), word(t('level', { n: '', all: '' }).replace(/[\s/第]+/g, ' ').trim(), 'lvl')]; P.replaceChildren(...stack(156, 34, el('div', 'row', el('div', 'which', art(card(36, 27, { ink: '#fffdf4', seed: 9, r: 5, rough: 0.4 })), el('div', 'in', small, big)), word(t('play'), 'go'), art(arrow())))); fit(P.querySelector('.go'), 78 * S.px); fit(small, 31 * S.px); P.setAttribute('aria-label', `${t('play')}: ${t(THEMES[room].id)}, ${t('level', { n: r.n + 1, all: PER })}`);
  const G = $('cards'), kept = G.contains(document.activeElement); G.style.width = (S.cols * 66 + (S.cols - 1) * 5) * S.px + 'px'; G.style.bottom = S.foot * S.px + 'px';
  G.replaceChildren(...THEMES.map((C, k) => { const on = k === room, shut = !isOpen(k), b = el('button', 'cat' + (on ? ' on' : '') + (shut ? ' shut' : ''), art(card(64, S.card - 2, { ink: shut ? '#f1e6da' : '#fffefa', seed: k + 2, r: 7, rough: 0.4, soft: true, tape: 'top', strips: ['#7fdc8c', '#ff9fc4', '#ffb066', '#ff8a7a', '#a9a0ff'][k] + 'e0', mark: on ? '#3fbf36' : '' })), el('div', 'in', art(picture(ICON[C.id], S.short ? 23 : 29)), word(t(C.id)), S.short ? '' : total(k) ? sum(k) : word(`${k * PER + 1}–${k * PER + PER}`, 'range'))); if (saved.rooms[k].done) { const m = art(icon('tick'), 'tick'); b.append(m); } if (shut) b.append(art(padlock(), 'lock')); if (shut) { b.setAttribute('aria-disabled', true); b.setAttribute('aria-label', `${t(C.id)}. ${t('shut', { room: t((missing(k) ?? THEMES[k - 1]).id) })}`); } b.setAttribute('aria-pressed', on); b.onclick = () => { sound.wake(); if (k === room) sound.play('paper', true); else browse(k - room); if (k === room) showLevels(); }; return b; })); for (const e of G.querySelectorAll('.word')) fit(e, 57 * S.px); if (kept) G.children[room].focus({ preventScroll: true });
  $('daily').hidden = $('dares').hidden = !EXTRAS; if (!EXTRAS) return;
  const done = saved.daily === today(), y = S.upright ? (parseFloat(T.style.top) + T.offsetHeight) / S.px + 4 : Math.round(S.H * 0.285), extra = (id, pic, label, body, low, dot) => { const b = $(id); b.style.top = y * S.px + 'px'; b.replaceChildren(art(card(id === 'daily' ? 58 : 82, 52, { ink: body, under: low, tape: id === 'daily' ? 'top' : 'corners', seed: 4 })), el('div', 'in', art(pic), word(label)), dot ? el('i', 'dot') : ''); b.setAttribute('aria-label', label); };
  extra('daily', calendar(done), t('daily'), '#ffde52', '#f0b02a', !done); extra('dares', cup(), t('dares'), '#c9bcff', '#9a88ec', false);
}
let board = null, stretch = { from: 1, now: 1, t: 1 };
const inTray = () => items.filter(i => i.where === 'tray');
// where everything in the tray stands, and the tray itself
function seat(now) {
  const q = S.tray; $('badge').hidden = true;
  if (stage === 'home') { $('more').hidden = true; return; }
  // four at a time, so that there is never much to think about. The others wait behind the tag with their number and come in from there
  const wait = inTray(), list = wait.splice(0, HAND - (held && !held.home ? 1 : 0)), gap = S.upright ? 6 : 14, wide = i => Math.max(i.shape.w, (i.shape.w + i.shape.h) / 2), room = wait.length && S.upright ? 23 : 0;      // for the tag, where the paper reaches the edge of the screen
  // the paper is as wide as what lies on it, and keeps its width while something is in the hand
  q.scale = Math.min(q.most, (q.full - 14 - room - (HAND - 1) * gap) / Math.max(1, list.reduce((n, i) => n + wide(i), 0))); const row = list.reduce((n, i) => n + wide(i) * q.scale + gap, 0) - gap; let x = S.W / 2 - row / 2 - room / 2;
  if (!held) { q.w = Math.round(clamp(row + room + (S.upright ? 20 : 50), Math.min(110, q.full), q.full)); q.x = (S.W - q.w) / 2; } const tag = [Math.min(q.x + q.w - 1, S.W - 16), q.y + q.h / 2];      // halfway up the right edge: from there the others come in
  for (const it of list) { const w = wide(it) * q.scale; it.slot = { x: x + w / 2, y: q.y + q.h / 2, w, h: q.h - 12 }; x += w + gap; if (it.waits) { it.waits = false; it.x = X(tag[0]); it.y = Y(tag[1]); it.s = 0.05; it.a = it.turn; } }
  // what has no room any more slips back behind the tag
  q.tag = tag; for (const it of wait) { if (it.slot && !quick()) it.out = clock + 0.3; it.slot = null; it.waits = true; }
  { const m = $('more'); m.hidden = !wait.length; if (wait.length && m.textContent !== '+' + wait.length) m.replaceChildren(word('+' + wait.length, 'new')); m.style.left = tag[0] * S.px + 'px'; m.style.top = tag[1] * S.px + 'px'; }
  if (now) for (const it of list) { it.x = X(it.slot.x); it.y = Y(it.slot.y); }
  const key = [q.w, q.h, S.unit].map(v => v.toFixed(2)).join(); if (key !== q.key) { q.key = key; const was = board && !now && !quick() ? board.wide * stretch.now : q.w; if (board) { scene.remove(board); board.discard(); } board = tray(q.w / S.unit, q.h / S.unit, PAD / S.unit, card(q.w, q.h, { ink: '#fffef2', grid: true, tape: 'corners', rough: 1.3, seed: 6 })); scene.add(board); board.wide = q.w; stretch = { from: was / q.w, now: was / q.w, t: was === q.w ? 1 : 0 }; } board.at = [X(q.x + q.w / 2), Y(q.y + q.h / 2)];
  const n = items.find(i => i.kind === newest); if (n?.slot) { const b = $('badge'); b.replaceChildren(word(t('isNew'), 'new')); b.style.left = clamp(n.slot.x - n.slot.w * 0.28, q.x + 32, q.x + q.w - 34) * S.px + 'px'; b.style.top = (S.tray.y + 1) * S.px + 'px'; b.hidden = false; }
  dirty = true;
}
// how much room it takes at the angle it is turned to
const extent = it => { if (it.seen !== it.turn) { it.seen = it.turn; it.ext = { ...new Body(it.shape).place(0, 0, it.turn).box }; } return it.ext; };
const trayScale = it => { const e = extent(it); return Math.min(it.slot.w / (e.x1 - e.x0), it.slot.h / (e.y1 - e.y0), S.tray.scale); };

// ---------- picking up, turning, letting go ----------
const at = e => [e.clientX / S.px, e.clientY / S.px];
function under(ax, ay, near) {
  for (const it of inTray()) if (it.slot && Math.abs(ax - it.slot.x) < it.slot.w / 2 + 3 && Math.abs(ay - it.slot.y) < it.slot.h / 2 + 4) return it;
  if (stage === 'play' && inTray().length && ay > S.tray.y && Math.abs(ax - S.W / 2) < S.tray.w / 2) return null;      // behind the paper
  const x = X(ax), y = Y(ay), list = items.filter(i => i.where === 'bench' && !i.sunk); return list.find(i => i.body.holds(x, y)) ?? list.find(i => !i.taped && i.body.holds(x, y, near)) ?? null;
}
let press = null, second = null, turning = 0, clicked = 0;
// turning is free: any angle, as smoothly as it is asked for
// Held, it starts slowly enough for a small correction and gets faster within a second: a quarter turn takes about half a second, a whole one 1.7
const NUDGE = Math.PI / 12, SLOW = 2.2, FAST = 4.2, RAMP = 0.8; let spun = 0, ticked = 0;
const round = a => Math.atan2(Math.sin(a), Math.cos(a));
function turn(it, by) { it.turn += by; it.fell = false; if (level === 1) learned = true; idle = 0; dirty = true; world.wake(); clicked += Math.abs(by); if (clicked > NUDGE * 0.99 && Math.abs(clock - ticked) > 0.09) { clicked = 0; ticked = clock; sound.play('turn'); } }
// a finger that rests on something in the tray turns it, and it floats above that finger as it will when it is carried off
const raised = () => press?.touch && press.long && !held ? press.it : null;
function raise() { const it = press.it; press.long = true; if (!press.touch) return; it.lift = 0; if (it.kind === newest) newest = null; seat(); sound.play('pick'); }
function grab() {
  const { it, touch } = press, up = raised(); if (dip.look) { dip.auto = dip.look; dip.look = 0; if (it.where === 'tray') aim(dip.auto, true); } held = it; it.wait = 0; idle = 0; if (level === 1) learned = true; if (!up) it.lift = 0; press.long = false; press.dx = press.dy = 0; it.home = null;
  if (it.where === 'bench') { const b = it.body; it.home = [b.x, b.y, b.a]; it.turn = b.a; it.fell = Math.abs(round(b.a - (it.stood ?? b.a))) > 0.35; press.dx = b.x - X(press.ax); press.dy = b.y - Y(press.ay); if (world.glued.some(g => g.a === b || g.b === b)) sound.unstick(); world.remove(b); b.stop(); } else if (!up) it.s = trayScale(it) / S.unit;
  it.where = 'held'; if (it.kind === newest) newest = null; count = 0; $('tip').hidden = true; hover = null; seat(); if (!up) sound.play('pick'); document.body.style.cursor = 'grabbing';
}
const inside = (ax, ay) => ay > S.tray.y - 2 && Math.abs(ax - S.W / 2) < S.tray.full / 2 + 4;      // beside the paper counts too
// under a finger nobody sees anything: there the thing floats up until its lower edge is OVER points above the fingertip
const OVER = 36, hand = (it = held) => { const l = it.lift; return [X(press.ax) + press.dx, Y(press.ay) + press.dy * (1 - l) + l * (OVER / S.px / S.unit - extent(it).y0)]; };
// is it over the paper? With a finger the thing itself counts, not the finger: anything lower than the table top goes back
const goesBack = () => { if (!press) return false; if (!press.touch) return inside(press.ax, press.ay); const [x, y] = hand(); return toAy(y) > Math.min(S.benchY, S.tray.y - 5) - 3 && Math.abs(toAx(x) - S.W / 2) < S.tray.full / 2 + 4; };
const counter = ring($('chalk'), calm);
// The ring, and after it the stars, come up over the pile: as near above its top as there is room, clear of the pile and of the buttons. Where nothing is free, in the place that covers least
const DISC = 21, UNDER = 24, HALF = 48; let mount = [0, 0];
const crown = () => {
  const bs = items.map(i => i.body.box), top = Math.max(...bs.map(b => b.y1)), high = bs.filter(b => b.y1 > top - 1.6), mid = toAx((Math.min(...high.map(b => b.x0)) + Math.max(...high.map(b => b.x1))) / 2), right = S.W - 118, end = cornerEnd() + 4; let best = null;
  for (let x = HALF + 2; x <= S.W - HALF - 2; x += 4) { const free = Math.min(S.benchY, ...bs.filter(b => toAx(b.x1) > x - HALF + 4 && toAx(b.x0) < x + HALF - 4).map(b => toAy(b.y1))); let y = free - UNDER - 4; const low = x + HALF > right || handy() && x - HALF < corner() ? 46 + DISC : DISC + 5, short = Math.max(0, low - y); y = Math.max(y, low); const cost = short * 6 + Math.abs(x - mid) + (x - HALF < end && y < 50 ? 12 : 0); if (!best || cost < best[2]) best = [x, y, cost]; }
  mount = [best[0], best[1]]; counter.at(...mount);
};
// What is held floats in front of everything and touches nothing until it is let go. Where it would overlap something it cannot stay, and
// whatever is in the way turns red. A slight overlap is forgiven: it is let go just beside, `it.spot`
const NUDGES = [[0, 0], [0, 0.07], [0, 0.14], [0, 0.22], [0, 0.32], [-0.09, 0], [0.09, 0], [-0.12, 0.12], [0.12, 0.12]];
let marked = new Set();
function mark(now) { for (const r of marked) if (!now.has(r)) tint(r, ''); for (const r of now) if (!marked.has(r)) tint(r, 'red'); if (now.size !== marked.size) dirty = true; marked = now; }
function weigh() {
  const it = held, b = it.body, others = world.bodies; it.spot = null; if (goesBack()) return mark(new Set());
  for (const [x, y] of NUDGES) { b.place(it.x + x, it.y + y, it.a); if (!others.some(q => overlap(b, q, 0.012))) { it.spot = [b.x, b.y, b.a]; break; } }
  b.place(it.x, it.y, it.a); mark(new Set(it.spot ? [] : others.filter(q => overlap(b, q, 0.03)).map(q => q === bench ? wood.top : q.item.root)));
}
// What tipped over by itself (`fell`) is straight again on the paper, like what fell off the table; what the player turned stays turned
function release(put = true) {
  const it = held; if (!it) return; if (put) weigh(); const back = put && goesBack(), b = it.body; held = null; second = null; document.body.style.cursor = ''; it.s = 1; mark(new Set());
  let spot = put ? it.spot : null; if (!spot && !back && it.home) { b.place(...it.home); if (!world.bodies.some(q => overlap(b, q, 0.03))) spot = it.home; }      // no room here: back to where it stood, if that is still free
  if (put && !it.spot && !back) sound.play('refuse'); else if (spot && !it.home) sound.play('put', items.filter(i => i.where === 'bench').length); else if (spot) sound.play('put', 0);
  if (spot) { b.stop().place(...spot); world.add(b); it.where = 'bench'; it.sunk = false; it.was = 0; it.turn = b.a; if (spot !== it.home) it.stood = b.a; } else { it.where = 'tray'; if (it.fell) { it.a = round(it.a); it.turn = it.owed = 0; } if (back) sound.play('back'); }
  seat(); idle = 0; dirty = true;
}
const cv = $('c');
const twist = e => Math.atan2(e.clientY / S.px - press.ay, e.clientX / S.px - press.ax);
cv.addEventListener('pointerdown', e => {
  sound.wake(); if (stage !== 'play' || !$('panel').hidden) return;
  if (press) { if (e.pointerId !== press.id && held) second = { id: e.pointerId, a: twist(e), moved: 0 }; return; }
  const [ax, ay] = at(e), touch = e.pointerType !== 'mouse', it = under(ax, ay, touch ? 14 / S.unit : 4 / S.unit); if (!it) { if (!pull && !e.button && tall()) { pull = { id: e.pointerId, y: ay, at: dip.at }; try { cv.setPointerCapture(e.pointerId); } catch { /* gone already */ } } return; } pull = null; if (it.taped) { if (!(it.tug > 0.1)) { it.tug = 0.5; told = 2.6; sound.play('refuse'); $('say').textContent = t('taped'); } return; } if (e.button) { if (it.where === 'tray') turn(it, -NUDGE); return; }
  press = { id: e.pointerId, it, ax, ay, x0: ax, y0: ay, touch, dx: 0, dy: 0, since: clock, long: false }; try { cv.setPointerCapture(e.pointerId); } catch { /* gone already */ }
});
// a second button of the mouse arrives as a move
cv.addEventListener('pointermove', e => {
  const [ax, ay] = at(e); if (pull && e.pointerId === pull.id) { if (tall()) browseTo(pull.at + ay - pull.y); return; } if (second && e.pointerId === second.id) { const a = twist(e), d = Math.atan2(Math.sin(a - second.a), Math.cos(a - second.a)); second.a = a; second.moved += Math.abs(d); if (held) turn(held, -d); return; }
  if (press && e.pointerId === press.id) { if (!press.touch) turning = held && e.buttons & 2 ? -1 : turning === -1 && !keys ? 0 : turning; press.ax = ax; press.ay = ay; if (!held && Math.hypot(ax - press.x0, ay - press.y0) > (raised() ? 11 : press.touch ? 5 : 3) && stage === 'play') grab(); return; }
  if (e.pointerType === 'mouse' && stage === 'play' && !held) { const it = under(ax, ay, 0.05); if (it !== hover) { hover = it; seat(); } cv.style.cursor = it ? it.taped ? 'not-allowed' : 'grab' : tall() ? 'ns-resize' : ''; }
});
const up = (e, put) => {
  if (pull && e.pointerId === pull.id) { pull = null; return; }
  if (second && e.pointerId === second.id) { if (second.moved < 0.08 && held) held.owed = (held.owed ?? 0) - NUDGE; second = null; return; } if (!press || e.pointerId !== press.id) return; const p = press;
  if (held) release(put); else if (put && stage === 'play' && p.it.where === 'tray' && !p.long) { if (p.it.cut) halve(p.it); else p.it.owed = (p.it.owed ?? 0) - NUDGE; } press = null; if (!keys) turning = 0;
};
cv.addEventListener('pointerup', e => up(e, true)); cv.addEventListener('pointercancel', e => up(e, false)); cv.addEventListener('contextmenu', e => e.preventDefault());
addEventListener('wheel', e => { e.preventDefault(); const it = held ?? (hover?.where === 'tray' && stage === 'play' ? hover : null); if (it) turn(it, clamp(-e.deltaY, -60, 60) * 0.004); else if (tall()) browseTo(dip.at - clamp(e.deltaY, -90, 90) * 0.7 / S.px); }, { passive: false });
let keys = 0; const spins = { r: -1, e: -1, ' ': -1, q: 1 };
addEventListener('keyup', e => { if (spins[e.key.toLowerCase()]) turning = keys = 0; }); addEventListener('blur', () => { turning = keys = 0; });
addEventListener('keydown', e => { const spin = spins[e.key.toLowerCase()]; if (spin && stage === 'play' && $('panel').hidden && (held || (e.key !== ' ' && hover?.where === 'tray'))) { e.preventDefault(); turning = keys = spin; } if (e.key === 'Escape' && !e.repeat) { if (!$('panel').hidden) { if (['settings', 'dares', 'album', 'levels'].includes(shownPanel)) closePanel(); else if (shownPanel === 'photo') showAlbum(); } } if (!e.repeat && e.key.toLowerCase() === 'c' && !e.metaKey && !e.ctrlKey) snapshot(); if (e.key === 'ArrowLeft') leaf?.(-1); if (e.key === 'ArrowRight') leaf?.(1); if (e.key.startsWith('Arrow') || (e.key === ' ' && e.target === document.body)) e.preventDefault(); if (stage === 'home' && $('panel').hidden && !e.repeat) { if (e.key === 'ArrowLeft') browse(-1); if (e.key === 'ArrowRight') browse(1); } });
// every frame: keys and buttons that are held, a finger resting on something in the tray, and nudges still to be made
function spin(dt) {
  if (stage !== 'play') return; const it = held ?? (hover?.where === 'tray' ? hover : null), rests = press && !held && press.it.where === 'tray' && clock - press.since > 0.35, by = (SLOW + (FAST - SLOW) * Math.min(1, spun / RAMP)) * dt; spun = rests || turning && it ? spun + dt : 0;
  if (turning && it) turn(it, turning * by);
  if (rests) { if (!press.long) raise(); turn(press.it, -by); }
  for (const i of items) if (i.owed) { const d = Math.sign(i.owed) * Math.min(Math.abs(i.owed), dt * 3); i.owed = Math.abs(i.owed - d) < 1e-6 ? 0 : i.owed - d; turn(i, d); }
}

// ---------- the count to three, which the rocket on the wall shows, and winning ----------
// a word whose letters hop in one after another; all white edges lie behind all faces, so no edge covers a neighbour
function judge(dt) {
  if (stage !== 'play' || held || items.some(i => i.where !== 'bench' || i.sunk)) { count = 0; return; }
  if (world.pace > 1.1) { count = 0; return; } if (dip.t < 1) return; count += dt;
  if (count > 3.35 && world.pace < 0.35) win();
}
function win() {
  stage = 'won'; hover = null; for (const b of world.bodies) b.stop(); poki.stop(); poki.level(code(), again, 'complete'); bank(); if (!run) { const r = saved.rooms[room], had = r.stars[level], got = 1 | (reached || peak() >= goalLine() ? 2 : 0) | (drops ? 0 : 4); won = { had, got }; r.stars[level] = had | got; r.best[level] = 1; r.tall[level] = Math.max(r.tall[level], metres(peak())); if (lineTip()) saved.lined = 1; } else if (run.type === 'daily') saved.daily = today(); else saved.dares[run.i] = 1; save();
  sound.win(0.26, 6, 0.06); const photoNext = !run && replay === null && level === PER - 1; if (!run && replay === null && !photoNext) { saved.rooms[room].owed = 1; save(); } counter.win(); if (!run) after(STARRY, hangStars); if (!calm) celebrate(S.W / 2, S.benchY - 50); $('say').textContent = t('win');
  if (!run && replay === null && level === PER - 1) return void after(SHEET, () => { { const s = shoot(), w = S.upright ? Math.min(S.W - 34, 200) : 170; photo = { at: s.at, w, h: w / SHAPE, shot: keep(s, true) }; } if (room < THEMES.length - 1) { picture(ICON[THEMES[room + 1].id], 34); THEMES[room + 1].start.forEach(model); } sound.play('shutter'); $('party').style.zIndex = 4; flash(); after(0.1, showDone); });      // the last one: say cheese
  after(run ? 1.9 : SHEET, () => { run ? showExtra() : replay !== null ? goOn() : showPick(); });
}

// ---------- panels ----------
let shownPanel = '', leaf = null;      // leaf: turns a page of the gallery
function panel(name, ...kids) { closePanel(); shownPanel = name; const P = $('panel'); P.hidden = false; P.className = 'panel ' + name; $('veil').className = 'on'; P.replaceChildren(...kids); fitPanel(); P.querySelector('button')?.focus({ preventScroll: true }); }
// words that would run over their paper get smaller letters
function fitWords() { const P = $('panel'), u = S.px; for (const e of P.querySelectorAll('.wide .word')) fit(e, (e.closest('.row') ? 88 : 108) * u); for (const e of P.querySelectorAll('.opt b')) fit(e, 70 * u); for (const e of P.querySelectorAll('.legend .word')) fit(e, (S.upright ? 44 : 56) * u); for (const e of P.querySelectorAll('.onward .word')) fit(e, 88 * u); for (const e of P.querySelectorAll('h2, p')) fit(e, (e.closest('.print') ? photo.w - 6 : e.closest('.kept') ? +e.closest('.kept').dataset.w : Math.min(S.W - 50, 230)) * u); }
function fitPanel() { const P = $('panel'); if (P.hidden) return; P.querySelector('.bg')?.remove(); fitWords(); if (shownPanel === 'done' || shownPanel === 'photo') return; const b = card(P.offsetWidth / S.px, P.offsetHeight / S.px, { lines: true, torn: true, tape: 'corners', rough: 1.4 }); b.classList.add('bg'); P.prepend(b); }
// the sheet drops off the wall while a fresh one takes its place, so whatever comes next need not wait
// (the photo of a category slips into the camera, as every photo does on its way to the gallery)
function closePanel() {
  shownPanel = ''; leaf = null; const P = $('panel'); $('veil').className = ''; if (P.hidden) return; if (quick()) { P.hidden = true; return; }
  const next = el('div', 'panel'); next.id = 'panel'; next.hidden = true; next.setAttribute('role', 'dialog'); next.setAttribute('aria-modal', 'true'); P.after(next); P.removeAttribute('id'); P.inert = true; const pr = P.querySelector('.print'); if (pr) { const a = pr.getBoundingClientRect(), b = $('snap').getBoundingClientRect(); pr.style.setProperty('--tx', (b.left + b.right - a.left - a.right) / 2 + 'px'); pr.style.setProperty('--ty', (b.top + b.bottom - a.top - a.bottom) / 2 + 'px'); $('snap').classList.remove('fed'); setTimeout(() => $('snap').classList.add('fed'), 200); sound.play('keep'); } P.classList.add('off'); setTimeout(() => P.remove(), pr ? 500 : 300);
}
const wide = (label, skin, f, pic) => { const b = el('button', 'wide ' + skin, art(pill(124, 32, skin)), pic ? el('div', 'row', art(icon(pic)), word(label)) : word(label)); b.onclick = () => { sound.wake(); sound.press(); f(); }; return b; }, head = s => { const h = el('h2'); h.textContent = s; return h; };
const cross = () => { const b = el('button', '', art(card(25, 25, { ink: '#ff8f7f', seed: 3 })), art(icon('close'))); b.id = 'x'; b.setAttribute('aria-label', t('close')); b.onclick = () => { sound.play('paper', false); closePanel(); }; return b; };
const option = (label, on, f) => { const b = el('button', 'opt'), show = v => { b.replaceChildren(art(card(124, 30, { ink: '#fff0c4', seed: label.length })), el('span', 'in', el('b', '', label), art(toggle(v)))); b.setAttribute('aria-pressed', v); b.setAttribute('aria-label', label); }; show(on); b.onclick = () => { sound.wake(); const v = f(); show(v); fitWords(); sound.play('flip', v); }; return b; };
const switches = () => [option(t('tune'), sound.music, () => sound.toggleMusic()), option(t('sounds'), sound.on, () => sound.toggle())];
function showSettings() { if (held) release(false); press = null; const x = cross(); sound.play('paper', true); panel('settings', head(t('settings')), el('div', 'opts', ...switches(), wide(t('wipe'), 'red', () => panel('sure', head(t('sure')), el('div', 'opts', wide(t('keep'), 'amber', closePanel), wide(t('wipe'), 'red', () => { saved = fresh(); save(); sound.play('crumple'); home(0); }, 'bin'))), 'bin')), word('v' + VERSION, 'version'), x); }
// ---------- after a level: when the tick has gone, the stars that were earned show for a moment in its place, and then the sheet comes ----------
const STARRY = 0.85, SHEET = 2.35;      // seconds after the win
function hangStars() {
  const e = el('div', 'earned plate', art(card(96, 34, { soft: true, r: 4, rough: 0.4, seed: 4, tape: 'top' })), starRow(0.14, true)); e.id = 'earned'; e.style.left = mount[0] * S.px + 'px'; e.style.top = mount[1] * S.px + 'px'; $('veil').before(e); after(SHEET - STARRY - 0.12, clearStars);
}
function clearStars() { const e = $('earned'); if (!e) return; if (quick()) return e.remove(); e.removeAttribute('id'); e.classList.add('off'); setTimeout(() => e.remove(), 240); }
function showPick() {
  sound.gift(); const two = (replay === null ? choices() : rechoose()).map(kind => { const b = el('button', '', art(card(82, 80, { seed: kind.length, under: '#ffe2a0', tape: 'top' })), art(picture(kind, 60)), word(t('isNew'), 'new')); b.setAttribute('aria-label', kind); b.onclick = () => { sound.press(); if (replay !== null) return swap(kind); const r = saved.rooms[room]; r.picks.push(kind); r.n++; r.owed = 0; save(); begin(); }; return b; });
  panel('pick', head(t('fresh')), el('p', '', t('pick')), el('div', 'cards', ...two));
}
// After a level that was played again one is chosen as well, for the level that follows: the one that came then, or another in its place.
// After the tenth there is nothing to choose, and the levels of the category are shown
function goOn() { if (level + 1 < PER && openLevel(level + 1)) return showPick(); home(); showLevels(); }
function rechoose() { const all = chosen(), left = all.slice(level + 1); return [all[level], left[(level * 3 + room) % Math.min(3, left.length)]]; }
function swap(kind) {
  const r = saved.rooms[room], all = chosen(), i = all.indexOf(kind), n = r.picks.length, next = level + 1; [all[level], all[i]] = [all[i], all[level]];
  r.picks = all.slice(0, n); if (level >= n) r.kept = all.slice(0, PER - 1); save(); playLevel(next); newest = kind; $('badge').classList.remove('off'); seat(); after(3.8, () => { newest = null; $('badge').classList.add('off'); });
}
// A photo of the table as it is: the pile and what is in the hand, without the tray and the buttons, in front of the wall. `at` is the piece of the screen it shows
let photo = null, opens = 0; const SHAPE = 1.25;
function shoot() {
  const seen = items.filter(i => (i.where === 'bench' || i === held) && i.body.box.y1 > 0), half = plan().width / 2, bs = [...seen.map(i => i.body.box), { x0: -half, x1: half, y1: 3.4 }];
  const x0 = Math.min(...bs.map(b => b.x0)), x1 = Math.max(...bs.map(b => b.x1)), low = 0.95, H = Math.max(Math.max(...bs.map(b => b.y1)) + low + 0.55, (x1 - x0 + 1.1) / SHAPE), mid = (x0 + x1) / 2, W = H * SHAPE / 2, cv = document.createElement('canvas'), on = board?.visible, away = items.filter(i => i.root.visible && !seen.includes(i));
  if (board) board.visible = false; for (const i of away) i.root.visible = false; mark(new Set()); const pile = V.shoot(W - mid, W + mid, H - low, low, 640, 512); if (board) board.visible = on; for (const i of away) i.root.visible = true; dirty = true; show();
  wall(cv, 160 * SHAPE, 160, 3.2, room); return { cv, pile, at: { x: toAx(mid), y: toAy(H / 2 - low), w: W * 2 * S.unit } };
}
// it hangs there as a print: it develops, and the seal is stamped on it with the big chord of the music, 0.9 seconds in
const clockwork = s => { s = Math.max(1, Math.round(s)); const two = n => String(n).padStart(2, '0'), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60; return (h ? h + ':' + two(m) : m) + ':' + two(s % 60); };
function print(title, more, time) {
  const { w, h, shot } = photo, e = el('div', 'print plate'), pic = picOf(shot, w), mark = seal(); pic.alt = title; mark.style.top = `calc(var(--px) * ${h - 24})`;
  const face = el('b', '', time ? clockwork(time) : '');
  e.append(art(card(w + 16, h + 40 + (more ? 14 : 0) + 10, { tape: 'top', soft: true, r: 2, seed: room + 1, strips: TAPES[room] })), el('div', 'in', pic, head(title), more ? el('p', '', more) : '', el('p', 'time', sum(room), ...(time ? [art(icon('watch')), face] : []))), mark);
  // the clock runs up to it
  if (time && !calm) { for (let i = 0; i <= 24; i++) after(1.05 + i * 0.034, () => { face.textContent = clockwork(time * (1 - (1 - i / 24) ** 3)); }); face.textContent = clockwork(1); }
  return e;
}
function showDone() {
  sound.reveal(); const r = saved.rooms[room], last = room === THEMES.length - 1, first = !last && !isOpen(room + 1), time = r.time; r.done = true; r.kept = [...r.picks]; r.n = 0; r.picks = []; r.time = 0; save();
  panel('done', print(t('done', { room: t(THEMES[room].id) }), last && t('all'), time), last ? wide(t('home'), 'green', () => home()) : nextUp(room + 1, first));
  // it is the pile itself that becomes the photo: the print begins around it, exactly where it stands, and then draws together into its place
  if (!calm) { const e = $('panel').querySelector('.print'), mid = q => { const b = q.getBoundingClientRect(); return [(b.left + b.right) / 2, (b.top + b.bottom) / 2]; }, [cx, cy] = mid(e), [px, py] = mid(e.querySelector('.shotpic')), { x, y, w } = photo.at, k = w / photo.w; e.style.setProperty('--fx', x * S.px - cx - (px - cx) * k + 'px'); e.style.setProperty('--fy', y * S.px - cy - (py - cy) * k + 'px'); e.style.setProperty('--k', k); e.classList.add('taken'); after(0.34, () => sound.play('paper', true)); }
  if (!calm) after(0.95, () => { if (shownPanel === 'done') celebrate(S.W / 2, S.H * 0.45, true); }); if (first) after(1.75, () => sound.play('unlock'));
}
// Play Next: what comes, by picture and by name. If it was still shut, its padlock springs open there
function nextUp(k, first) {
  const T = THEMES[k], b = el('button', 'onward', ...stack(172, 46, el('div', 'row', el('div', 'which', art(card(42, 38, { ink: '#fffdf4', seed: 9, r: 5, rough: 0.4 })), art(picture(ICON[T.id], 34)), first ? art(padlock(), 'lock') : ''), el('div', 'in', word(t('onward'), 'go'), word(t(T.id), 'name')), art(arrow()))));
  b.setAttribute('aria-label', `${t('onward')}: ${t(T.id)}`); b.onclick = () => { sound.wake(); if (shownPanel === 'done') onward(k, b); }; return b;
}
// Straight on, without the home screen: the photo is plucked off the wall, the old pile hops away, the colour of the next category rolls out from the button, and its sign drops in, stays for a moment and makes way for the first three things
function onward(k, b) {
  const r = b.getBoundingClientRect(); room = saved.at = k; save(); if (calm) return begin(null); sound.play('onward'); paper([r.left + r.width / 2, r.top + r.height / 2]); begin(null, 1.75);
  const T = THEMES[k], name = word(t(T.id)), w = Math.min(S.W - 36, 190), sign = el('div', 'plate', art(card(w, 70, { tape: 'corners', soft: true, seed: k + 3, r: 3 })), el('div', 'row', art(picture(ICON[T.id], 52)), el('div', 'in', name, word(`${k * PER + 1}–${k * PER + PER}`, 'range')))); sign.id = 'chapter'; sign.setAttribute('aria-hidden', 'true'); $('chapter')?.remove(); $('veil').before(sign); fit(name, (w - 82) * S.px); sign.onanimationend = e => { if (e.target === sign && e.animationName === 'lift') sign.remove(); };
}
function showExtra() {
  sound.gift(); const kids = run.type === 'daily' ? [head(t('dayDone')), el('p', '', t('tomorrow'))] : [head(t('win')), el('p', '', t('dareDone', { n: saved.dares.filter(Boolean).length, all: DARES.length }))], next = run.type === 'dare' ? DARES.findIndex((_, i) => !saved.dares[i]) : -1;
  panel('extra', ...kids, el('div', 'opts', next >= 0 ? wide(t('nextDare'), 'green', () => begin({ type: 'dare', i: next })) : '', wide(t('home'), next >= 0 ? 'amber' : 'green', () => home())));
}

// ---------- the camera and the gallery ----------
// A photo can be taken at any moment of a level, also with something in the hand or while everything tumbles. It comes out of the camera, develops, and slips into the gallery.
// The photo at the end of a category is kept there too
const album = openAlbum(SLOT.replace('balancestuff', 'pileitup')); { const get = album.get; album.get = async id => inPlace(await get(id)); } let last = null, ready4 = 0, fading = 0;
function flash() { if (calm) return; $('flash')?.remove(); const f = el('div'); f.id = 'flash'; f.onanimationend = () => f.remove(); document.body.append(f); }
function keep({ cv, pile }, done = false) {
  const c = cv.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(pile, 0, 0); const g = c.createRadialGradient(cv.width / 2, cv.height / 2, cv.height * 0.45, cv.width / 2, cv.height / 2, cv.width * 0.72); g.addColorStop(0, 'rgba(120,64,40,0)'); g.addColorStop(1, 'rgba(120,64,40,.17)'); c.fillStyle = g; c.fillRect(0, 0, cv.width, cv.height);
  const shot = { img: cv.toDataURL('image/jpeg', 0.87), room, cat: THEMES[room].id, n: room * PER + level + 1, done, when: Date.now() }, before = last; last = shot; albumButton();
  album.add(shot).then(ok => { if (ok) return; if (last === shot) last = before; albumButton(); note(t('noRoom')); }); return shot;
}
// a word about the camera, on a slip of paper below it
function note(text) { const H = $('hint'), w = word(text); $('say').textContent = text; H.hidden = false; H.replaceChildren(w); fit(w, (S.W - 48) * S.px); const wide = w.offsetWidth / S.px + 22; H.prepend(art(card(wide, 24, { ink: '#fff3b8', r: 4, tape: 'top' }))); H.style.left = innerWidth / 2 + 'px'; H.style.top = 58 * S.px + 'px'; clearTimeout(hinted); hinted = setTimeout(() => { H.hidden = true; }, 2600); }
function snapshot() {
  if (stage !== 'play' && stage !== 'won' || !$('panel').hidden || clock < opens || clock < ready4) return; ready4 = clock + 0.9; sound.play('shutter'); const shot = keep(shoot()); flash(); $('say').textContent = t('gallery');
  const b = $('snap'), at = b.getBoundingClientRect(), e = el('div', 'fresh plate', art(card(66, 65, { soft: true, r: 2, seed: shot.n })), picOf(shot, 58)); $('fresh')?.remove(); clearTimeout(fading); e.id = 'fresh'; e.style.left = clamp((at.left + at.right) / 2, 40 * S.px, innerWidth - 40 * S.px) + 'px'; e.style.top = $('right').getBoundingClientRect().bottom + 4 * S.px + 'px'; document.body.append(e); sound.play('eject');
  b.classList.remove('fed'); fading = setTimeout(() => { e.classList.add('off'); sound.play('keep'); b.classList.add('fed'); fading = setTimeout(() => e.remove(), 340); }, 1900);
}
const picOf = (shot, w) => { const i = el('img', 'shotpic'); i.src = shot.img; i.alt = ''; i.draggable = false; i.style.width = `calc(var(--px) * ${w})`; i.style.height = `calc(var(--px) * ${w / SHAPE})`; return i; };
const levelName = n => t('level', { n, all: '' }).replace(/\s*\/\s*/, ' ').trim();
// on the home screen: a small print with the newest photo on it, or a camera while there is none
// On phones and tablets Poki's own button lies over the left edge, so there it hangs below the settings
const handy = () => S.upright || Math.min(innerWidth, innerHeight) < 500 || matchMedia('(pointer: coarse)').matches;
function albumButton() { const m = handy(), b = $('album'), name = word(t('gallery')); b.replaceChildren(art(card(m ? 34 : 42, m ? 34 : 40, { seed: 8, r: 2.5, rough: 0.4, soft: true, tape: 'top', strips: '#7fc8f0e0' })), el('div', 'in', last ? picOf(last, m ? 27 : 34) : el('div', 'blank', art(icon('camera'))), name)); fit(name, (m ? 30 : 36) * S.px); b.classList.toggle('handy', m); b.setAttribute('aria-label', t('gallery')); }
album.keys().then(k => k.length && album.get(k[0])).then(p => { if (p && !last) { last = p; if (stage !== 'load') albumButton(); } }).catch(() => {});
const small = (name, say, f) => { const b = el('button', 'small', art(card(28, 28, { seed: name.length, r: 5, rough: 0.3, soft: true })), art(icon(name))); b.setAttribute('aria-label', t(say)); b.onclick = f; return b; };
let page = 0;
async function showAlbum() {
  const keys = await album.keys().catch(() => []); if (stage !== 'home') return; const x = cross();
  if (!keys.length) return panel('album', head(t('gallery')), el('div', 'none', art(card(74, 70, { soft: true, r: 2, tape: 'top' })), el('div', 'blank', art(icon('camera')))), el('p', 'say', t('noShots')), x);
  // as many as fit, in whole rows; the rest on further pages
  const w = S.upright ? 54 : 74, h = Math.round((w - 8) / SHAPE) + 18, cols = clamp(Math.floor((S.W - 34) / (w + 8)), 3, 4), most = clamp(Math.floor((S.H - 100) / (h + 9)), 1, 4), pages = Math.ceil(keys.length / (cols * most)), rows = pages > 1 ? most : Math.ceil(keys.length / cols), grid = el('div', 'shots'), count = word(''), turnTo = d => { const to = page + d; if (to < 0 || to >= pages) return; sound.play('browse', to % 5); page = to; fill(); };
  grid.style.width = `calc(var(--px) * ${cols * w + (cols - 1) * 8 + 3})`; grid.style.height = `calc(var(--px) * ${rows * h + (rows - 1) * 9})`; const back = small('prev', 'prev', () => turnTo(-1)), on = small('next', 'more', () => turnTo(1));
  const fill = async () => {
    const mine = keys.slice(page * cols * most, (page + 1) * cols * most), at = page, shots = await Promise.all(mine.map(k => album.get(k))); if (at !== page || !grid.isConnected && grid.childElementCount) return; back.disabled = !page; on.disabled = page === pages - 1; count.textContent = `${page + 1}/${pages}`;
    grid.replaceChildren(...shots.map((p, i) => { const b = el('button', 'shot1', art(card(w, h, { soft: true, r: 1.5, tape: 'top', seed: mine[i] % 9 + 1, strips: TAPES[p.room] })), el('div', 'in', picOf(p, w - 8), word(levelName(p.n)))); b.style.setProperty('--i', i); b.style.setProperty('--r', [-1.8, 1.2, -0.7, 1.9, -1.3][mine[i] % 5] + 'deg'); if (p.done) b.append(art(icon('tick'), 'tick')); b.setAttribute('aria-label', `${t(THEMES[p.room].id)}, ${levelName(p.n)}`); b.onclick = () => { sound.press(); showPhoto(keys, keys.indexOf(mine[i]), b); }; return b; }));
    for (const e of grid.querySelectorAll('.word')) fit(e, (w - 8) * S.px);
  };
  page = clamp(page, 0, pages - 1); await fill(); if (stage !== 'home') return; panel('album', head(t('gallery')), grid, pages > 1 ? el('div', 'pager', back, count, on) : '', x); for (const e of grid.querySelectorAll('.word')) fit(e, (w - 8) * S.px); leaf = turnTo;
}
const TAPES = ['#7fdc8c', '#ff9fc4', '#ffb066', '#ff8a7a', '#a9a0ff'].map(c => c + 'e0');
// one photo, large, with the others to either side
async function showPhoto(keys, i, from) {
  const at = from?.getBoundingClientRect(), w = Math.round(Math.min(S.W - 34, (S.H - 112) * SHAPE, 250)), h = w / SHAPE, holder = el('div', 'holder'); let shown = await album.get(keys[i]);
  const draw = d => { const p = shown, e = el('div', 'kept plate' + (d ? d > 0 ? ' from-r' : ' from-l' : ''), art(card(w + 14, h + 48, { soft: true, r: 2, tape: 'top', strips: TAPES[p.room], seed: i % 9 + 1 })), el('div', 'in', picOf(p, w), head(p.done ? t('done', { room: t(THEMES[p.room].id) }) : t(THEMES[p.room].id)), el('p', '', `${levelName(p.n)} · ${new Date(p.when).toLocaleDateString(navigator.language.startsWith(lang.slice(0, 2)) ? navigator.language : lang, { day: 'numeric', month: 'numeric', year: 'numeric' })}`))); e.dataset.w = w - 4; if (p.done) e.append(seal()); holder.replaceChildren(e); prev.disabled = !i; next.disabled = i === keys.length - 1; };
  const go = async d => { const to = i + d; if (to < 0 || to >= keys.length) return; i = to; const p = await album.get(keys[i]); if (to !== i || !p || !holder.isConnected) return; shown = p; sound.play('paper', true); draw(d); fitWords(); };
  const prev = small('prev', 'prev', () => go(-1)), next = small('next', 'more', () => go(1)), bin = small('trash', 'del', () => { sound.press(); const id = keys[i]; panel('sure', head(t('sureShot')), el('div', 'opts', wide(t('keep'), 'amber', () => showPhoto(keys, i)), wide(t('del'), 'red', async () => { await album.remove(id); sound.play('crumple'); const left = await album.keys(); last = left.length ? await album.get(left[0]) : null; albumButton(); showAlbum(); }, 'bin'))); });
  const x = cross(); x.onclick = () => { sound.play('paper', false); showAlbum(); }; if (!shown || stage !== 'home') return; draw(0); panel('photo', holder, el('div', 'pager', prev, bin, next), x); leaf = go;
  if (at && !calm) { const r = holder.getBoundingClientRect(); $('panel').style.setProperty('--fx', (at.left + at.right - r.left - r.right) / 2 + 'px'); $('panel').style.setProperty('--fy', (at.top + at.bottom - r.top - r.bottom) / 2 + 'px'); $('panel').classList.add('grow'); }
  let sx = null; holder.onpointerdown = e => { sx = e.clientX; }; holder.onpointerup = holder.onpointerleave = e => { if (sx !== null && Math.abs(e.clientX - sx) > 34) { go(e.clientX < sx ? 1 : -1); sx = null; } if (e.type === 'pointerup') sx = null; };
}
// the challenges: small benches, things from everywhere. Any of them can be played at any time
function showDares() {
  const x = cross(), grid = el('div', 'dares', ...DARES.map((_, i) => { const ok = saved.dares[i], b = el('button', '', art(card(30, 29, { ink: ok ? '#b9ee95' : ['#ffffff', '#fff0b0', '#ffdccf', '#d8ecff'][i * 7 % 4], seed: i })), word(String(i + 1))); if (ok) b.append(art(icon('tick'), 'tick')); b.setAttribute('aria-label', `${t('dares')} ${i + 1}`); b.onclick = () => { sound.press(); begin({ type: 'dare', i }); }; return b; })); grid.style.setProperty('--cols', S.W >= 330 ? 8 : 4);
  panel('dares', head(t('dares')), el('p', '', t('dareHint')), grid, x);
}
$('daily').onclick = () => { sound.wake(); if (stage === 'home') { sound.press(); begin({ type: 'daily', i: new Date().getDate() - 1 }); } }; $('dares').onclick = () => { sound.wake(); if (stage === 'home') { sound.press(); showDares(); } };
// a tap on a category that is still shut: the card shakes its head, and a note says what opens it
let hinted = 0;
function refuse(k) {
  const b = $('cards').children[k], H = $('hint'), text = t('shut', { room: t((missing(k) ?? THEMES[k - 1]).id) }), w = word(text); sound.play('refuse'); $('say').textContent = text; b.classList.remove('no'); b.offsetWidth; b.classList.add('no');
  H.hidden = false; H.replaceChildren(w); fit(w, (S.W - 48) * S.px); const wide = w.offsetWidth / S.px + 22, at = b.getBoundingClientRect(); H.prepend(art(card(wide, 24, { ink: '#fff3b8', r: 4, tape: 'top', seed: k + 1 }))); H.style.left = clamp((at.left + at.right) / 2 / S.px, wide / 2 + 11, S.W - wide / 2 - 11) * S.px + 'px'; H.style.top = at.bottom - 13 * S.px + 'px';      // on the card itself, clear of Play
  H.style.animation = 'none'; H.offsetWidth; H.style.animation = '';
  clearTimeout(hinted); hinted = setTimeout(() => { H.hidden = true; }, 2000);
}
function browse(d) { const k = room + d; if (stage !== 'home' || k < 0 || k >= THEMES.length) return; if (!isOpen(k)) return refuse(k); sound.play('browse', k); $('hint').hidden = true; room = saved.at = k; save(); paper(); menu(); const old = items; items = []; for (const it of old) world.remove(it.body); heap(); arrive(old); }
$('play').onclick = () => { sound.wake(); if (stage === 'home') { sound.press(); begin(null); } };
$('snap').onclick = () => { sound.wake(); snapshot(); }; $('snap').onpointerdown = e => { if (!e.isPrimary) { sound.wake(); snapshot(); } };      // a second finger, while the first one holds something, makes no click
 $('album').onclick = () => { sound.wake(); if (stage === 'home') { sound.play('paper', true); page = 0; showAlbum(); } };
const free = () => stage === 'play' || stage === 'won' && replay !== null;      // while the stars of a level that was played again show, too
$('house').onclick = () => { sound.wake(); if (free()) { sound.press(); home(); } }; $('gear').onclick = () => { sound.wake(); if (stage === 'home') { sound.press(); showSettings(); } }; $('redo').onclick = () => { sound.wake(); if (free()) { sound.press(); begin(); } };

// ---------- the hand of the first two levels ----------
const LESSONS = ['drag', 'turn'];
const lineTip = () => !run && replay === null && !saved.lined && (room > 0 || level > 1);
let learned = false;      // the hint of level 2 goes for good with the first thing that is turned or picked up there
let told = 0;      // seconds for which it is still said that taped things cannot be moved, after somebody pulled at one. It is also said in the very first such level, until something is put up
function teach(dt) {
  const H = $('hand'), tip = $('tip'), open = stage === 'play' && $('panel').hidden && clock >= opens, first = room === 0 && replay === null && taped().length && level === +Object.keys(TAPED[THEMES[room].id])[0], L = !open ? null : told > 0 || first ? 'taped' : !run && room === 0 && !saved.rooms[0].done && LESSONS[level] ? LESSONS[level] : !run && replay === null && jamIn(room, level).length && level === +Object.keys(JAM[THEMES[room].id])[0] ? 'jam' : !run && replay === null && items.some(i => i.cut) && level === +Object.keys(CUT[THEMES[room].id])[0] ? 'slice' : (run || level === 0) && (rule === 'tip' || rule === 'light') ? rule : lineTip() ? 'high' : null, wait = L === 'taped' ? told > 0 || inTray().length === items.filter(i => !i.taped).length : L === 'drag' ? inTray().length > 0 : L === 'turn' ? !learned && inTray().length > 0 : L ? inTray().length === items.length : false; idle += dt; told -= dt;
  if (!wait || held || press) { H.style.opacity = 0; if (!wait) tip.hidden = true; return; }
  if (tip.hidden || tip.dataset.says !== L) { const s = word(t(L)); tip.dataset.says = L; tip.replaceChildren(s); tip.hidden = false; fit(s, (S.W - (S.upright ? 44 : 190)) * S.px); tip.prepend(art(card(s.offsetWidth / S.px + 26, 24, { tape: 'ends', seed: 2 }))); }
  // the words hang close over the table, above whatever stands on it, and the hand shows what they mean right below
  // never across the chalk line; what is said about the line stands right under it
  { const top = Math.max(0, ...items.filter(i => i.where === 'bench').map(i => i.body.box.y1)), line = goalLine() ? toAy(goalLine()) : -99; let y = toAy(Math.max(top, L === 'turn' ? 1.9 : 2.6)) - 34; if (L === 'high') y = line + 12; else if (line > y - 9 && line < y + 33) y = line - 36; tip.style.top = Math.max(S.upright ? 46 : 10, y) * S.px + 'px'; }
  if (idle < 0.9 || !LESSONS.includes(L) && L !== 'slice') { H.style.opacity = 0; return; } const it = inTray().find(i => i.slot && (L !== 'slice' || i.cut)); if (!it) return; const T = (idle - 0.9) % 2.4; let x = it.slot.x, y = it.slot.y, s = 1, o = Math.min(1, T * 5);
  if (L === 'drag') { const k = clamp((T - 0.45) / 1.1, 0, 1), e = k * k * (3 - 2 * k), n = items.filter(i => i.where === 'bench').length, tx = toAx([-1.3, 1.25, -1.2][n] ?? 0), ty = S.benchY - 1.1 * S.unit; x += (tx - x) * e; y += (ty - y) * e; s = T > 0.25 && T < 1.7 ? 0.88 : 1; if (T > 1.9) o = Math.max(0, 1 - (T - 1.9) * 4); } else s = T % 1.2 > 0.5 && T % 1.2 < 0.75 ? 0.8 : 1;
  H.style.opacity = o; H.style.transform = `translate(${x * S.px}px, ${y * S.px}px) scale(${s})`;
}

// ---------- small marks: dust where something lands ----------
let bits = [], fxClean = true; const fx = $('fx').getContext('2d');
function puff(it, v) { const y = toAy(it.body.box.y0), x = toAx(it.body.x), w = (it.body.box.x1 - it.body.box.x0) * S.unit / 2; for (let i = 0; i < 6 && !calm; i++) { const s = i % 2 ? 1 : -1; bits.push({ x: x + s * w * (0.6 + Math.random() * 0.4), y: y - 1, u: s * (14 + Math.random() * 26) * v, v: -6 - Math.random() * 16, t: 0, end: 0.34, k: '#fff6e6' }); } }
function marks(dt) {
  if (stage === 'home') { if (!fxClean) fx.clearRect(0, 0, S.W, S.H); fxClean = true; bits = []; return; }
  if (!bits.length && fxClean && stage !== 'play') return; if (bits.length || !fxClean) fx.clearRect(0, 0, S.W, S.H); fxClean = true;
  for (const b of bits) { b.t += dt; b.x += b.u * dt; b.y += b.v * dt; fx.fillStyle = b.k; fx.globalAlpha = 0.8 * (1 - b.t / b.end); fx.beginPath(); fx.arc(b.x, b.y, 1.2 + b.t * 7, 0, 7); fx.fill(); fx.globalAlpha = 1; fxClean = false; } bits = bits.filter(b => b.t < b.end);
  if (stage === 'play' && !world.asleep && !calm) for (const it of items) if (it.where === 'bench' && it.body.y > 0) { it.shake = (it.shake ?? 0) * 0.93 + Math.abs(it.body.w) * 0.07; if (it.shake < 0.22 || it.landed === undefined) continue; const x = toAx(it.body.box.x1) + 5, y = toAy(it.body.box.y1) + 2; fx.strokeStyle = '#8a6a72'; fx.lineWidth = 1.5; fxClean = false; const f = Math.floor(clock * 8) % 2 * 0.8; fx.beginPath(); for (const a of [-1.35, -0.7, -0.05]) { fx.moveTo(x + Math.cos(a) * (1 + f), y + Math.sin(a) * (1 + f)); fx.lineTo(x + Math.cos(a) * (5 + f), y + Math.sin(a) * (5 + f)); } fx.stroke(); }
}

// how near to the eye the held thing is: in front of the tray while any of it is over the tray, otherwise just in front of the pile, so that its shadow falls close by
const lifted = (it, dt) => { const low = toAy(it.y + extent(it).y0) > S.tray.y - 3, up = it.up ?? 6.4; return low ? 6.4 : Math.max(2.1, up - dt * 24); };

// what is taped only shakes when somebody pulls at it
function tug(it, dt) {
  if (!(it.tug > 0)) return false; it.tug = Math.max(0, it.tug - dt); it.sway = calm ? 0 : Math.sin(it.tug * 44) * 0.18 * it.tug; return true;
}

// ---------- every frame ----------
let rest = 0, climb = null;
function frame(dt) {
  clock += dt; document.body.classList.toggle('opening', clock < opens && !!$('chapter')); for (const l of later.filter(l => l.at <= clock)) { later = later.filter(q => q !== l); l.f(); }
  // the music climbs with the ring, and breaks off when the ring does
  { const on = stage === 'play' && count > 0.35; if (on && !climb) climb = sound.climb(3); if (!on && climb) { if (stage !== 'won') climb.stop(); climb = null; } }
  travel(dt); counter.frame(dt, stage === 'play' && count > 0.35, clamp((count - 0.35) / 3, 0, 1), crown); gauge(); const quiet = !$('panel').hidden; let moving = dirty || !!held; dirty = false;
  if (stage === 'play' && !quiet) {
    if (clock - touched < AWAY) spent += dt;
    spin(dt);
    rest = Math.min(rest + dt, 0.05); while (rest >= 1 / 60) {
      rest -= 1 / 60; if (!world.asleep) { moving = true; world.step(); splat(); for (const it of items) if (it.where === 'bench') { const v = Math.hypot(it.body.vx, it.body.vy), hit = it.was - v; if (hit > 1.6 && !it.sunk) { const k = clamp(hit / 9, 0.08, 1); sound.thud(k, it.shape.area); puff(it, k + 0.4); it.landed = clock; } it.was = v; } }
    }
    for (const it of items) if (it.where === 'bench') { if (!it.sunk && it.body.y < -1.1 - it.shape.r * 0.3) { it.sunk = true; drops++; sound.play('fall'); } if (it.body.box.y1 < -(S.H - dip.bench) / S.unit - 0.2) { world.remove(it.body); it.where = 'tray'; it.sunk = false; it.body.stop(); it.turn = it.owed = 0; seat(); it.x = X(it.slot?.x ?? S.W / 2); it.y = Y(S.H + 20); it.a = Math.atan2(Math.sin(it.body.a), Math.cos(it.body.a)); sound.play('back'); } }
    sink(dt); reach(); judge(dt);
  }
  if (wood) wood.top.rotation.y = bench.a; if (stage === 'home' && !calm) moving = true;
  const top = stage === 'home' && !calm ? items.reduce((m, i) => !m || i.body.box.y1 > m.body.box.y1 ? i : m, null) : null;
  const over = held ?? raised(); if (over) moving = true;
  for (const it of items) {
    // the dashed line shows only on the paper, the one place where a tap cuts
    if (it.line) it.line(it.where === 'tray');
    const late = it.glide > clock, ease = 1 - Math.exp(-dt * (late ? 9 : 16)); if (it.wait > 0) { it.wait -= dt; moving = true; it.root.visible = it.s > 0.02; pose(it.root, it.x, it.y, it.a, it.s, it.up ?? 4.1); continue; }
    if (late && it.where === 'bench') { const b = it.body; it.x += (b.x - it.x) * ease; it.y += (b.y - it.y) * ease; it.a += (b.a - it.a) * ease; it.s += (1 - it.s) * ease; it.up = (it.up ?? 0) * (1 - ease); moving = it.root.visible = true; continue; }
    if (it.where === 'bench') { const b = it.body; it.x = b.x; it.y = b.y; it.a = b.a; if (it.taped && wood) it.y -= wood.position.z; if (it.s !== 1) it.s = 1; it.root.visible = true; it.up = 0; it.sway = it === top ? Math.sin(clock * 3) * 0.03 : 0; if (it.taped) moving = tug(it, dt) || moving; if (it.jam) { const k = calm ? 0 : Math.max(0, 1 - (clock - (it.splat ?? -9)) / 0.45), e = Math.sin(k * 9) * k; it.jam.scale.set(1 + e * 0.16, 1, 1 - e * 0.3); if (k) moving = true; } continue; }
    let gx, gy, gs, ga = it.turn;
    if (it === over) { if (press.touch && it.lift < 1) { const l = it.lift = Math.min(1, it.lift + dt * 6); if (l === 1) press.dy = 0; } [gx, gy] = hand(it); gs = 1; it.root.visible = true; }
    else if (!it.slot && it.out > clock) { it.root.visible = true; moving = dirty = true; [gx, gy, gs] = [X(S.tray.tag[0]), Y(S.tray.tag[1]), 0.02]; }
    else { it.root.visible = !!it.slot; if (!it.slot) continue; gs = trayScale(it) / S.unit * (it === hover ? 1.1 : 1); const e = extent(it); gx = X(it.slot.x) - (e.x0 + e.x1) / 2 * gs; gy = Y(it.slot.y) - (e.y0 + e.y1) / 2 * gs; }
    const da = ga - it.a; const k = it === over ? 1 - Math.exp(-dt * 26) : ease; if (Math.abs(gx - it.x) + Math.abs(gy - it.y) + Math.abs(gs - it.s) + Math.abs(da) > 0.004) moving = true; it.x += (gx - it.x) * k; it.y += (gy - it.y) * k; it.s += (gs - it.s) * ease; it.a += da * (it === over ? 1 - Math.exp(-dt * 45) : ease); pose(it.root, it.x, it.y, it.a, it.s, it.up = it === over ? lifted(it, dt) : 4.1);
  }
  if (held) weigh(); teach(dt); marks(dt); flutter(dt); if (!moving) return;
  show(); tune(dt);
}
function show() {
  const u = lens.u, b = lens.b, low = Math.max(1 - smooth(risen), smooth(tucked)) * (S.tray.h + 30) / u; V.view(S.W / 2 / u, S.W / 2 / u, b / u, (S.H - b) / u); if (board) { board.visible = risen > 0.01; pose(board, board.at[0], board.at[1] - low, 0, 1, 4); board.scale.x *= stretch.now; }
  for (const it of items) if (it.root.visible) pose(it.root, it.x, it.y, it.a + (it.sway || 0), it.s, it.up ?? 4.1);
  V.render();
}
// a computer that cannot keep up: fewer pixels, softer shadows
// A phone that saves its battery, or a page inside another, may only be given 30 pictures a second however little there is to draw. So where drawing
// less has not made it faster, everything is drawn finely again, and stays so
let real = 0, slow = 0, many = 0, first = 0, skip = 0, settled = false;
function tune() {
  const now = performance.now(), d = now - real; real = now; if (settled || d > 120 || document.hidden) return; if (skip) { skip--; return; } slow += d; if (++many < 45) return; const mean = slow / many; slow = many = 0; if (mean <= 23) return;
  first ||= mean; if (V.level < 3) V.quality(V.level + 1); else { settled = true; if (mean > first * 0.85) V.quality(first < 36 ? 0 : 1); } skip = 10; dirty = true;
}

// Poki's own button at the left edge of a phone: below the title and the level number, where it covers nothing
// Poki lays its own button over the left edge on phones, where we ask for it: 62 by 46 points on the screen, 92 by 64 on wide ones. It gets the corner, in line with our buttons, on every screen; nothing else goes there
const PILL = () => innerWidth < 1211 ? [62, 46] : [92, 64], logoAt = () => poki.logo(Math.max(2, Math.round(22 * S.px - PILL()[1] / 2)));
// where what stands in the upper left corner may start and must end, up to the camera button
const corner = () => handy() ? PILL()[0] / S.px + 6 : 9, cornerEnd = () => corner() + ($('number').offsetWidth / S.px || 0);
function resize() { if (held) release(false); press = null; still = true; measure(); painted = ''; if (stage === 'load') return; if (stage === 'home') home(); else { dress(); const { width, kinds } = plan(); S.unit = goal(); scene.remove(wood); const a = bench; world.remove(a); setBench(width, heft(kinds, k => model(k).shape)); bench.place(0, 0, a.a); S.unit = goal(); seat(true); look(); travel(0); $('earned')?.remove(); } still = false; fitPanel(); logoAt(); }
addEventListener('resize', resize);
// the first time the home screen comes on just as it does from a level: everything is put where a level would have it, unseen, and then goes home
function enter() {
  const B = document.body.classList; for (const it of items) { world.remove(it.body); scene.remove(it.root); } items = []; stage = 'play'; lay(); Object.assign(lens, { u: goal(), b: S.benchY, t: 1 }); shelf = benchOf(room, saved.rooms[room].n); risen = 0; stage = 'load';
  B.add('cut', 'play'); B.remove('home'); document.body.offsetWidth; B.remove('cut'); dirty = true; const L = $('load'); L.classList.add('gone'); setTimeout(() => L.remove(), 400); setTimeout(() => home(room), calm ? 0 : 200);
}
async function load() {
  measure(); await fontReady;
  const kinds = [...new Set([...PILES[THEMES[room].id].map(p => p[0]), ...Object.values(ICON), ...all(THEMES[room])])], jobs = [() => { try { sound.prepare(); } catch {} }, () => model(kinds[0]), () => V.ready(model(kinds[0]).body), ...kinds.map(k => () => model(k)), title, ...Object.values(ICON).map(k => () => picture(k, S.short ? 23 : 29))];
  for (let i = 0; i < jobs.length; i++) { await jobs[i](); window.loading?.((i + 1) / jobs.length); if (!document.hidden) await new Promise(ok => setTimeout(ok)); }
  still = true; home(room); still = false; frame(0); V.warm(items[0].root.children[0]); enter(); poki.loaded(); logoAt();
  // everything else, one drawing at a time while nothing is held, so that no level has to wait for its things: first what the chosen category needs
  const rest = [...new Set([...Object.values(PILES).flat().map(p => p[0]), ...THEMES.flatMap(all), ...Object.entries(HALVES).flatMap(([k, two]) => [k + 'cut', ...two])])], next = () => {
    if (!held && !press && (stage !== 'play' || clock > opens + 0.5)) { const mine = [...PILES[THEMES[room].id].map(p => p[0]), ...all(THEMES[room]), ...Object.values(CUT[THEMES[room].id] ?? {}).flat().flatMap(k => [k + 'cut', ...HALVES[k]])], k = mine.find(k => !made.has(k)) ?? rest.find(k => !made.has(k)); if (!k) return; model(k); skip = Math.max(skip, 2); } setTimeout(next, 110); }; setTimeout(next, 900);
  let last = performance.now(); V.R.setAnimationLoop(now => { if (now - last < 10) return; const dt = Math.min(0.05, (now - last) / 1000); last = now; frame(dt); });
}
load();
// for tests: only on this computer
if (LOCAL) window.__balance = { S, sound, step: s => { for (let i = 0; i < s * 60; i++) frame(1 / 60); }, go: (k, n, picks) => { room = saved.at = k; saved.rooms[k].n = n; saved.rooms[k].picks = picks ?? THEMES[k].more.slice(0, n); begin(null); }, extra: (type, i) => begin({ type, i }), get bench() { return bench; }, get world() { return world; }, get items() { return items; }, get state() { return { stage, room, level, drops, count, panel: shownPanel, saved }; }, home, win, V };
if (TEST) {
  const label = el('b'), go = d => { const r = saved.rooms[room], n = (r.n + d + PER) % PER; r.picks = [...r.picks, ...THEMES[room].more.filter(k => !r.picks.includes(k))].slice(0, n); r.n = n; save(); if (stage === 'home') menu(); else if (stage === 'play' || stage === 'won') begin(null); }, step = (d, sign, say) => { const b = el('button', '', sign); b.setAttribute('aria-label', say); b.onclick = () => { sound.wake(); go(d); }; return b; };
  document.body.append(el('div', 'test', step(-1, '\u2039', 'Level before'), label, step(1, '\u203a', 'Level after'))); setInterval(() => { const text = `${t(THEMES[room].id)} ${saved.rooms[room].n + 1}/${PER}`; if (label.textContent !== text) label.textContent = text; }, 100);
}
