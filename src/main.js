// The game: rooms, levels, dragging, the count to three, and what comes after it.
import { THREE } from './art/shapes.js';
import { stage as theatre, table, strips, jam, snap, dense } from './stage.js';
import { draw } from './art/index.js';
import { THEMES, PER, all, benchOf, countOf, kindsIn, sizeOf, VIEW, WIDEST, tapedIn, JAM, jamIn, leadIn, LEAN, CUT, HALVES, cutIn } from './themes.js';
import { DAILY, DARES } from './extras.js';
import { collider } from './collider.js';
import { Body, overlap } from './physics.js';
import { benchBody, bodyFor, worldFor, load as heft, deal, leaning, tapeDown, jamAt, bend } from './bench.js';
import { wall, WALLS, drawings } from './backdrop.js';
import { ring } from './ring.js';
import { PILES, HIGH, SHELF } from './piles.js';
import { knife, tipping, pill, stack, toggle, card, seal, icon, arrow, calendar, cup, scale, PAD, padlock } from './signs.js';
import { logo, LOGO, scrawl, arrowUp, jot } from './logo.js';
import { t, word, fit, lang, VERSION, fontReady } from './text.js';
import { sound } from './sound.js';
import { celebrate, flutter, clear } from './confetti.js';
import { store } from './store.js';
import { poki } from './poki.js';
import { openAlbum } from './album.js';
import { bodyOf } from './art/faces.js';

const $ = id => document.getElementById(id), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), el = (tag, cls = '', ...kids) => { const e = document.createElement(tag); e.className = cls; e.append(...kids); return e; };
const art = (e, cls = '') => { if (cls) e.classList.add(cls); return e; };
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- progress ----------
const LOCAL = ['localhost', '127.0.0.1'].includes(location.hostname), TEST = LOCAL && new URLSearchParams(location.search).has('test'), SLOT = TEST ? 'balancestuff.test' : 'balancestuff.v2';      // ?test: every level is open, with a save of its own.
const fresh = () => ({ at: 0, rooms: THEMES.map(() => ({ n: 0, picks: [], best: Array(PER).fill(0), owed: 0, tall: Array(PER).fill(0), kept: [], done: false, open: 0, time: 0 })), order: THEMES.map(T => T.id), daily: '', dares: DARES.map(() => 0) });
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
// Since version 2 a category starts with one more, which an older save may have as a pick: another one takes its place, so that nobody loses a level
const mend = (picks, n, T) => { const has = [...new Set(picks)].filter(p => T.more.includes(p)); return [...has, ...T.more.filter(p => !has.includes(p))].slice(0, n); };
try { const s = inOrder(JSON.parse(store.get(SLOT))); if (s?.rooms) THEMES.forEach((T, k) => { const r = s.rooms[k]; if (r && Array.isArray(r.picks) && r.n >= 0 && r.n < PER) saved.rooms[k] = { n: r.n | 0, picks: mend(r.picks, r.n, T), best: saved.rooms[k].best.map((_, i) => r.best?.[i] | 0), tall: saved.rooms[k].tall.map((_, i) => r.tall?.[i] | 0), kept: Array.isArray(r.kept) ? [...new Set(r.kept)].filter(p => T.more.includes(p)) : [], done: !!r.done, open: r.open ? 1 : 0, time: r.time >= 0 && r.time !== null ? +r.time : r.n && !TEST ? null : 0 }; }); THEMES.forEach((_, k) => { if (s?.rooms?.[k]?.owed) { saved.rooms[k].owed = 1; settle(k); } }); saved.at = clamp(s?.at | 0, 0, THEMES.length - 1); saved.daily = String(s?.daily ?? ''); saved.dares = DARES.map((_, i) => s?.dares?.[i] ? 1 : 0); } catch { /* a fresh start */ }
// a category opens when all before it are finished. What was played in one that is shut is kept for later
const missing = k => THEMES.slice(0, k).find((_, i) => !saved.rooms[i].done);      // the first that is still to be finished before it
const isOpen = k => TEST || !!saved.rooms[k].open || !missing(k); while (!isOpen(saved.at)) saved.at--;
const save = () => store.set(SLOT, JSON.stringify(saved)), today = () => { const d = new Date(); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].join('-'); };

// ---------- the picture. The wall lies behind it on a canvas of its own ----------
const V = theatre($('c')), scene = V.scene;

// drawings and their shapes are made once and shared
const made = new Map();
function model(kind) { let m = made.get(kind); if (!m) { const p = draw(kind), size = sizeOf(kind), shape = collider(p.parts, size), body = bodyOf(p); body.scale.setScalar(size); body.position.set(-shape.cx, 0, shape.cy); made.set(kind, m = { shape, body }); } return m; }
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
let stage = 'load', room = saved.at, level = 0, items = [], world = worldFor('plain'), rule = 'plain', run = null, bench = null, wood = null, drops = 0, count = 0, replay = null, clock = 0, idle = 0, again = false, dirty = true, later = [];
const S = { W: 1, H: 1, px: 3, unit: 20, benchY: 1, upright: false };
const after = (sec, f) => later.push({ at: clock + sec, f }), X = ax => (ax - S.W / 2) / S.unit, Y = ay => (S.benchY - ay) / S.unit, toAx = x => x * S.unit + S.W / 2, toAy = y => S.benchY - y * S.unit;

// ---------- from one screen to the next: nothing is swapped, everything travels. `still` while the window is resized, when it must not ----------
// how long a category takes: seconds of play are counted up, with whatever is tried again, but not while a paper hangs in front or nobody touches anything for a while.
// `time` is null in a category that was begun before this was counted
let spent = 0, touched = 0; const AWAY = 40;
function bank() { const r = saved.rooms[room]; if (!run && replay === null && r.time !== null) r.time += spent; spent = 0; }
for (const e of ['pointerdown', 'pointermove', 'keydown', 'wheel']) addEventListener(e, () => { touched = clock; }, { passive: true, capture: true });
addEventListener('pagehide', () => { if (spent) { bank(); save(); } });
let still = false, gone = [], lens = { u: 20, b: 1, u0: 20, b0: 1, t: 1 }, shelf = 0, grow = { from: 1, t: 1, rise: false };
const smooth = t => t * t * (3 - 2 * t), quick = () => still || calm;
// what no longer belongs here hops off, and shrinks as it falls
function leave(it) { if (quick() || !it.root.visible) return scene.remove(it.root); gone.push({ root: it.root, x: it.x, y: it.y, a: it.a, s: it.s, up: it.where === 'bench' ? 0.5 : it.up ?? 4.1, u: (it.x < 0 ? -1 : 1) * (2 + Math.random() * 3), v: 5 + Math.random() * 3, w: (Math.random() - 0.5) * 8, t: 0 }); }
// what is on both screens goes from its old place to its new one, one after the other
// `hold`: they wait that many seconds
// (what is taped does not fly in: it stands on the table from the first moment, and comes up with it)
function arrive(old, hold = 0) { items.forEach((it, i) => { if (it.where !== 'bench') return; if (it.taped) { it.wait = it.glide = 0; it.s = 1; const q = old.findIndex(q => q.taped && q.kind === it.kind); if (q >= 0) scene.remove(old.splice(q, 1)[0].root); return; } const o = old.find(q => q.kind === it.kind && q.root.visible); it.wait = quick() ? 0 : hold + i * 0.05; it.glide = quick() ? 0 : clock + 0.75 + it.wait; if (o && !quick()) { old.splice(old.indexOf(o), 1); Object.assign(it, { x: o.x, y: o.y, a: o.a, s: o.s, up: 0.5 }); scene.remove(o.root); } else if (!quick()) { it.x = it.body.x; it.y = it.body.y + 2.2; it.a = it.body.a; it.s = 0.01; it.up = 0; } }); old.forEach(leave); dirty = true; }
function travel(dt) {
  if (gone.length) { for (const g of gone) { g.t += dt; g.v -= 34 * dt; g.x += g.u * dt; g.y += g.v * dt; g.a += g.w * dt; pose(g.root, g.x, g.y, g.a, g.s * clamp(1.5 - g.t * 2.6, 0.01, 1), g.up); if (g.t > 0.56) scene.remove(g.root); } gone = gone.filter(g => g.t <= 0.56); dirty = true; }
  if (lens.t < 1) { lens.t = quick() ? 1 : Math.min(1, lens.t + dt / 0.5); const e = smooth(lens.t); lens.u = lens.u0 + (S.unit - lens.u0) * e; lens.b = lens.b0 + (S.benchY - lens.b0) * e; dirty = true; }
  if (grow.t < 1 && wood) { grow.t = quick() ? 1 : Math.min(1, grow.t + dt / 0.45); const e = smooth(grow.t); wood.scale.x = grow.from + (1 - grow.from) * e; wood.position.z = grow.rise ? (1 - e) * 7 : 0; dirty = true; }
}
// the picture moves on to where it now belongs
function look() { if (quick()) Object.assign(lens, { u: S.unit, b: S.benchY, t: 1 }); else Object.assign(lens, { u0: lens.u, b0: lens.b, t: 0 }); }
function clearBoard() { bank(); clearTimeout(fading); $('fresh')?.remove(); const old = items; strike(); items = []; hang = press = null; count = twirl = 0; later = []; world = worldFor(rule); clear(); $('hint').hidden = true; $('tip').hidden = true; $('hand').style.opacity = 0; closePanel(); counter.reset(); return old; }
const strike = () => { if (wood) { scene.remove(wood); wood.traverse(o => o.geometry?.dispose()); wood = null; } };
function setBench(w, mass) { bench = benchBody(w, rule, mass); world.add(bench); strike(); const tips = !!bench.swing, same = shelf && grow.tips === tips; wood = table(w, tips, (S.H - S.benchY) / goal() + 2); scene.add(wood); grow = { from: same ? shelf / w : 1, rise: !same && !!shelf, tips, t: quick() ? 1 : 0 }; shelf = w; }
function addItem(kind, where, fixed = false) { const { shape, body } = model(kind), it = { kind, shape, body: bodyFor(kind, shape, rule, fixed), root: new THREE.Group(), where, turn: 0, a: 0, s: 0.01, x: 0, y: 0, was: 0, sunk: false }; it.body.item = it; const b = body.clone(); it.root.add(b); if (b.children.length) { it.eyes = b.children; it.look = 'open'; it.blink = clock + 1 + Math.random() * 5; } scene.add(it.root); items.push(it); return it; }

// jam on an object: it holds on to the first thing that touches it there
function smear(it) {
  const j = run ? null : jamIn(room, level).find(j => j[0] === it.kind); if (!j) return; const q = it.body.jam = jamAt(it.shape, j[1], j[2]); it.jam = jam(j[2], bend(it.shape, q), q.ny > 0.5); it.jam.position.set(q.x, 0, -q.y); it.jam.rotation.y = Math.atan2(q.ny, q.nx) + Math.PI / 2; it.root.add(it.jam);
}
function splat() {
  for (const g of world.glued) { if (!g.fresh) continue; g.fresh = false; const it = g.a.item; it.splat = clock; sound.splat(); for (let i = 0; i < 7 && !calm; i++) { const s = i % 2 ? 1 : -1, c = Math.cos(it.body.a), n = Math.sin(it.body.a), q = it.body.jam; bits.push({ x: toAx(it.body.x + c * q.x - n * q.y) + s * (4 + Math.random() * 12), y: toAy(it.body.y + n * q.x + c * q.y), u: s * (20 + Math.random() * 26), v: -14 - Math.random() * 18, t: 0, end: 0.36, k: '#e2456a' }); } }
}
// a dashed line on it: the Slice button, which is there while it hangs, cuts it in two. One half goes on hanging there, the other is the next to come
function mayCut(it) { if (run || !cutIn(room, level).includes(it.kind)) return; it.cut = true; const bare = it.root.children[0], lined = model(it.kind + 'cut').body.clone(); it.root.add(lined); it.line = on => { lined.visible = on; bare.visible = !on; }; it.line(true); }
function halve() {
  const it = ready(); if (!it?.cut) return; const at = items.indexOf(it), two = HALVES[it.kind].map(kind => addItem(kind, 'wait'));
  items = items.filter(q => q !== it && !two.includes(q)); items.splice(at, 0, ...two); scene.remove(it.root); const x = it.hx; hangUp(two[0]); Object.assign(hang, { x: it.x, y: it.y, a: it.a + Math.PI / 2, hx: x }); press = null; sliced = true; sound.slice();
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
// `n`: a level that is played again; it changes nothing about how far the category has come. Without any of these the same is begun once more
let dealt = '', novel = null;      // the order of the last time, so that it is never the same twice running, and the thing that is new in this level
function begin(next, hold = 0, n = null) {
  bank(); if (next === undefined) { next = run; n = replay; } run = next; replay = n; const r = saved.rooms[room]; r.owed = 0; level = replay ?? r.n; const P = plan(); rule = P.rule; again = run ? run.type === 'daily' ? saved.daily === today() : !!saved.dares[run.i] : r.best[level] > 0; stage = 'play'; const old = clearBoard(); lay(); drops = 0; idle = 0; const all = [...P.kinds]; const latest = level && !run ? all.at(-1) : null;
  const fixed = taped(), loose = all.filter(k => !fixed.some(f => f[0] === k)), shapeOf = k => model(k).shape; let kinds = deal(loose, shapeOf, latest, Math.random, false, run ? null : leadIn(room, level)); for (let i = 0; i < 8 && kinds.join() === dealt; i++) kinds = deal(loose, shapeOf, latest, Math.random, false, run ? null : leadIn(room, level)); dealt = kinds.join(); slid = shed = freed = false; novel = replay === null && !again ? latest : null; setBench(P.width, heft(all, k => model(k).shape)); fixed.forEach(tapeOn);
  // what arrives turned: the elephant of level 2, or now and then something else; never the new one, nor what has jam on it or can be cut
  const set = LEAN[THEMES[room].id]?.[level], turned = run ? [] : set ? [set] : leaning(kinds.filter(k => k !== latest && !jamIn(room, level).some(j => j[0] === k) && !cutIn(room, level).includes(k)), level);
  for (const k of kinds) { const it = addItem(k, 'wait'); smear(it); mayCut(it); const lean = turned.find(l => l[0] === k); if (lean) it.turn = it.start = lean[1]; } dress(); S.unit = goal(); queue(); arrive(old, hold); look(); opens = clock + hold + (hold && 0.3); if (!hold) sound.play('start'); poki.play(); poki.level(code(), again, 'start'); $('say').textContent = `${run ? t(run.type === 'daily' ? 'daily' : 'dares') : t(THEMES[room].id) + ', ' + t('level', { n: level + 1, all: PER })}. ${t('drag')} ${t('turn')}`;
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
// where the bench stands: near the lower edge in a level, above Play and the cards on the home screen
function lay() {
  S.tight = S.upright && S.H < 430; S.short = S.H < 285 || S.tight; S.cols = S.W >= 360 ? 5 : 3; S.card = S.short ? 42 : 56; S.foot = S.tight ? 8 : S.short ? 4 : S.upright ? 14 : 7;
  const cards = S.cols === 5 ? S.card : S.card * 2 + 5; S.playY = S.H - S.foot - cards - 5 - 42;
  S.benchY = stage === 'play' || stage === 'won' ? S.H - (S.upright ? 80 : 48) : S.playY - 6;
  dip = still0(); slide(0);
}
// When there is no room left over a pile for what hangs there, everything glides down a little, as a camera would look up: the table, and the wall less than that.
// Nothing changes its size, and nothing moves under a hand
const EDGE = 0.1, SKY = 30;      // SKY: how far the wall can go
const still0 = () => ({ at: 0, from: 0, to: 0, t: 1, long: 0.8, bench: S.benchY });
let dip = { at: 0, to: 0, t: 1, bench: 1 };
function slide(y) { for (const id of ['back', 'sky']) $(id).style.transform = y ? `translateY(${Math.min(SKY, y * 0.32) * S.px}px)` : ''; }
function aim(to) { Object.assign(dip, { from: dip.at, to, t: 0, long: clamp(Math.abs(to - dip.at) / 90, 0.8, 1.3) }); slide(to); }
// how far above the pile the next thing hangs: well clear of it, and nearer over a tall pile, so that it stays on the screen, and on a phone below the buttons. Only then does the view move.
// When nothing is left to come, the finished pile only has to keep clear of the upper edge, with room for the tick
const headroom = () => S.upright ? 42 : 6, overhead = () => clamp((dip.bench - headroom()) / S.unit - peak() - 2.6, 1.6, 2.5);
function follow() {
  const over = hang || waiting().length ? (peak() + overhead() + 2.6) * S.unit + headroom() : peak() * S.unit > dip.bench - S.H * EDGE ? (peak() + 2.8) * S.unit : 0, to = over - dip.bench < 2 ? 0 : over - dip.bench;
  if (to > dip.to + 1 || to < dip.to - S.unit || !to && dip.to) aim(to);
}
function sink(dt) {
  if (press) return; if (dip.t === 1) { if (world.pace < 0.4) follow(); if (dip.t === 1) return; } dip.t = calm ? 1 : Math.min(1, dip.t + dt / dip.long); shift(dip.from + (dip.to - dip.from) * smooth(dip.t));
}
function shift(at) {
  for (const b of bits) b.y += at - dip.at;      // dust stays with the table
  dip.at = at; S.benchY = dip.bench + at; if (lens.t === 1) lens.b = S.benchY; dirty = true;
}
let painted = '';
// which level this is, 1 to 50, in chalk on the wall. It is written when the level changes, and stays behind everything
function number() {
  const N = $('number'), text = stage === 'home' || run ? '' : t('level', { n: room * PER + level + 1, all: '' }).replace(/\s*\/\s*/, ' ').trim(), from = corner(), key = text && [text, scale.k, from, S.W].join(); if (N.drawn === key) return; N.drawn = key; if (!text) return;
  const cv = scrawl(text, S.upright && handy() ? 16 : 19, WALLS[room][3], scale.k, Math.min(78, S.upright ? S.W - 2 * Math.max(from, 52) : S.W - 52 - from)); N.style.left = S.upright ? '50%' : `max(${from * S.px}px, env(safe-area-inset-left))`; N.style.translate = S.upright ? '-50% 0' : ''; cv.className = 'art'; cv.style.setProperty('--w', cv.W); cv.style.setProperty('--h', cv.H); if (still) cv.style.animation = 'none'; N.replaceChildren(cv);
}
// the wall in the colour of the category. Another colour comes up behind the old one, which fades
let papered = '';
// Straight from one category into the next it is rolled on like paint: from `from`, a point on the screen, with a deeper stripe running ahead
function paper(from) {
  const key = [S.W, S.H, S.px, room].join(), old = $('back'), fade = papered && !still && !calm; if (key === papered) return; papered = key; let cv = old;
  if (fade) { cv = el('canvas'); cv.id = 'back'; old.id = ''; old.className = from ? 'under' : 'old'; if (from) { const rim = el('div', 'rim'); rim.style.background = `rgb(${WALLS[room][1]})`; old.after(rim, cv); for (const e of [rim, cv]) { e.style.setProperty('--x', from[0] + 'px'); e.style.setProperty('--y', from[1] + 'px'); } cv.className = 'spread'; setTimeout(() => { rim.remove(); old.remove(); cv.className = ''; }, 1150); } else { old.before(cv); setTimeout(() => old.remove(), 700); } }
  wall(cv, S.W, S.H, S.px * dense(), room); { const k = S.px * dense(), sky = $('sky'), h = Math.ceil((SKY + 2) * k), c = sky.getContext('2d'); sky.width = cv.width; sky.height = h; c.setTransform(1, 0, 0, -1, 0, h); c.drawImage(cv, 0, 0, cv.width, h, 0, 0, cv.width, h); sky.style.top = -(SKY + 2) * S.px + 'px'; sky.style.height = (SKY + 2) * S.px + 'px'; } const css = document.documentElement.style; css.setProperty('--wall', WALLS[room][0]); css.setProperty('--veil', WALLS[room][0] + 'b8');
}
// how high the pile stands over the table
const peak = () => Math.max(0, ...items.filter(i => i.where === 'bench' && !i.sunk).map(i => i.body.box.y1));
// ---------- how tall it is: while the ring fills, a chalk arrow grows from the table to the top of the pile, with the height beside it ----------
const metres = y => Math.round(y * 10), tallness = n => n + (lang === 'ru' ? 'м' : 'm'); let rod = null;
function gauge() {
  const E = $('gauge'), on = stage === 'play' ? count > 0.35 : stage === 'won' && rod && $('panel').hidden; if (!on) { if (rod) { rod = null; E.classList.add('away'); } return; }
  if (!rod) {
    const bs = items.filter(i => i.where === 'bench').map(i => i.body.box), low = Math.min(S.benchY, S.H + 2), high = toAy(peak()), ink = WALLS[room][3], w = peak() >= 9.95 ? 29 : 25, h = low - high - 5;
    // on the side where it is clear of the edge of the screen, of the ring, and of what stands in the upper corners
    const hit = (a, b, c, d) => Math.max(0, Math.min(a[1], b[1]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(c[1], d[1]) - Math.max(c[0], d[0])) / 40;
    // the number stands beside the head, or further down the shaft where something is in its way; with no room beside it, above the head or at the foot
    const desk = [S.W / 2 - plan().width / 2 * S.unit - 8, S.W / 2 + plan().width / 2 * S.unit + 8];
    const slid = Math.min(SKY, dip.at * 0.32), drawn = drawings(S.W, S.H);
    const spots = side => { const edge = toAx(side < 0 ? Math.min(...bs.map(b => b.x0)) : Math.max(...bs.map(b => b.x1))) + side * 9, x = clamp(edge, 8, S.W - 8), out = x + side * (8 + w), fits = out > 2 && out < S.W - 2, lx = fits ? x + side * (7 + w / 2) : clamp(x, w / 2 + 2, S.W - w / 2 - 2);
      return (fits ? [7, 19, 31, 43, 55].filter(d => d === 7 || high + d < low - 12).map(d => [high + d, d / 12]) : [[high - 9, 8], ...low + 20 < S.H ? [[low + 9, 9]] : []]).map(([ly, extra]) => { const X2 = [lx - w / 2, lx + w / 2], Y2 = [ly - 7, ly + 7];
        return { x, lx, ly, foot: ly > low, cost: Math.abs(edge - x) + extra + (side > 0 ? 1 : 0) + (!S.upright && x < 48 && low > S.H - 116 ? 5 : 0) + hit(X2, [mount[0] - HALF, mount[0] + HALF], Y2, [mount[1] - DISC, mount[1] + DISC]) + hit(X2, [S.W - 50, S.W], Y2, [0, 54]) + hit(X2, [0, S.upright ? S.W : 46], Y2, [S.H - (S.upright ? 46 : 116), S.H]) + hit(X2, [0, cornerEnd() + 4], Y2, [0, handy() || S.upright ? 38 : 32]) + drawn.reduce((n, m) => n + 3 * hit(X2, [m[0], m[1]], Y2, [m[2] + slid, m[3] + slid]), 0) + (ly > low ? 3 * hit(X2, desk, Y2, [low, S.H]) : 0) }; }); };
    const at = [...spots(-1), ...spots(1)].sort((a, b) => a.cost - b.cost)[0]; rod = { ...at, low, high, h, n: -1, ink }; const [shaft, head] = arrowUp(Math.max(12, h), ink, scale.k, S.benchY <= S.H), trunk = el('div', 'trunk', shaft); head.classList.add('head'); E.replaceChildren(trunk, head, el('div', 'tall')); E.classList.remove('away', 'full');
  }
  const p = stage === 'won' ? 1 : clamp((count - 0.35) / 3, 0, 1), y = rod.low - rod.h * p, n = Math.round(metres(peak()) * p), [trunk, head, label] = E.children, px = v => v * S.px + 'px';
  trunk.style.left = head.style.left = px(rod.x); trunk.style.top = px(y); trunk.style.height = px(rod.low - y); head.style.top = px(y - 6); label.style.left = px(rod.lx); label.style.top = px(rod.foot ? rod.ly : Math.min(rod.low - 9, y + rod.ly - rod.high - 5)); E.classList.toggle('full', p === 1);
  if (n !== rod.n) { rod.n = n; label.replaceChildren(jot(tallness(n), 10, rod.ink, scale.k)); }
}
// the levels of a category, each with its best height: any that was finished can be played again
const openLevel = i => { const r = saved.rooms[room]; return TEST || r.best[i] > 0 || i <= r.n; }, playLevel = i => i === saved.rooms[room].n ? begin(null) : begin(null, 0, i);
function showLevels() {
  if (stage !== 'home') return; const r = saved.rooms[room], w = S.upright ? 31 : 40, h = S.upright ? 39 : 43, x = cross();
  const grid = el('div', 'levels', ...r.best.map((_, i) => { const open = openLevel(i), n = room * PER + i + 1, b = el('button', 'lv' + (i === r.n ? ' here' : '') + (open ? '' : ' shut'), art(card(w, h, { ink: open ? '#fffefa' : '#f1e6da', r: 5, rough: 0.4, soft: true, seed: i + 2, mark: i === r.n ? '#3fbf36' : '' })), el('div', 'in', word(String(n)), ...open ? [r.tall[i] ? word(tallness(r.tall[i]), 'high') : ''] : [art(padlock(), 'pad')]));
    b.setAttribute('aria-label', levelName(n) + (r.tall[i] ? ', ' + tallness(r.tall[i]) : '')); if (!open) b.setAttribute('aria-disabled', true); b.onclick = () => { if (!open) { sound.play('refuse'); b.classList.remove('no'); b.offsetWidth; b.classList.add('no'); return; } sound.wake(); sound.press(); playLevel(i); }; return b; }));
  grid.style.width = `calc(var(--px) * ${w * 5 + 4 * 5 + 1})`; panel('levels', head(t(THEMES[room].id)), grid, x); $('panel').querySelector('.here')?.focus({ preventScroll: true });
}
function dress() {
  number();      // everything that depends on the size of the screen, the room or the level
  const at = stage === 'home', key = [S.W, S.H].join(); paper(); if (key !== painted) { painted = key; counter.size(S.px); } const B = document.body.classList; B.toggle('home', at); B.toggle('play', !at); B.toggle('first', !at && !run && room === 0 && level === 0);      // the very first level is only about moving and dropping: no turn button yet
  const side = (id, name, say) => { const b = $(id); b.replaceChildren(art(card(30, 30, { seed: name.length, r: 6, rough: 0.3, soft: true })), art(icon(name))); b.setAttribute('aria-label', t(say)); }; side('house', 'home', 'home'); side('redo', 'redo', 'restart'); side('gear', 'cog', 'settings'); side('snap', 'camera', 'snap'); albumButton();
  if (at) menu(); else tools(); queue(); dirty = true;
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
  G.replaceChildren(...THEMES.map((C, k) => { const on = k === room, shut = !isOpen(k), b = el('button', 'cat' + (on ? ' on' : '') + (shut ? ' shut' : ''), art(card(64, S.card - 2, { ink: shut ? '#f1e6da' : '#fffefa', seed: k + 2, r: 7, rough: 0.4, soft: true, tape: 'top', strips: ['#7fdc8c', '#ff9fc4', '#ffb066', '#ff8a7a', '#a9a0ff'][k] + 'e0', mark: on ? '#3fbf36' : '' })), el('div', 'in', art(picture(ICON[C.id], S.short ? 23 : 29)), word(t(C.id)), S.short ? '' : word(`${k * PER + 1}–${k * PER + PER}`, 'range'))); if (saved.rooms[k].done) { const m = art(icon('tick'), 'tick'); b.append(m); } if (shut) b.append(art(padlock(), 'lock')); if (shut) { b.setAttribute('aria-disabled', true); b.setAttribute('aria-label', `${t(C.id)}. ${t('shut', { room: t((missing(k) ?? THEMES[k - 1]).id) })}`); } b.setAttribute('aria-pressed', on); b.onclick = () => { sound.wake(); if (k === room) sound.play('paper', true); else browse(k - room); if (k === room) showLevels(); }; return b; })); for (const e of G.querySelectorAll('.word')) fit(e, 57 * S.px); if (kept) G.children[room].focus({ preventScroll: true });
  $('daily').hidden = $('dares').hidden = !EXTRAS; if (!EXTRAS) return;
  const done = saved.daily === today(), y = S.upright ? (parseFloat(T.style.top) + T.offsetHeight) / S.px + 4 : Math.round(S.H * 0.285), extra = (id, pic, label, body, low, dot) => { const b = $(id); b.style.top = y * S.px + 'px'; b.replaceChildren(art(card(id === 'daily' ? 58 : 82, 52, { ink: body, under: low, tape: id === 'daily' ? 'top' : 'corners', seed: 4 })), el('div', 'in', art(pic), word(label)), dot ? el('i', 'dot') : ''); b.setAttribute('aria-label', label); };
  extra('daily', calendar(done), t('daily'), '#ffde52', '#f0b02a', !done); extra('dares', cup(), t('dares'), '#c9bcff', '#9a88ec', false);
}
const waiting = () => items.filter(i => i.where === 'wait');
// how much room it takes at the angle it is turned to
const extent = it => { if (it.seen !== it.turn) { it.seen = it.turn; it.ext = { ...new Body(it.shape).place(0, 0, it.turn).box }; } return it.ext; };

// ---------- moving, turning, letting go ----------
const at = e => [e.clientX / S.px, e.clientY / S.px];
let press = null, turning = 0, clicked = 0;
// turning is free: any angle, as smoothly as it is asked for
// Held, it starts slowly enough for a small correction and gets faster within a second
const NUDGE = Math.PI / 12, EIGHTH = Math.PI / 4, SLOW = 1.5, FAST = 2.8, RAMP = 1.2, HOLD = 0.35; let spun = 0, ticked = 0;
function turn(it, by) { it.turn += by; idle = 0; dirty = true; world.wake(); clicked += Math.abs(by); if (clicked > NUDGE * 0.99 && Math.abs(clock - ticked) > 0.09) { clicked = 0; ticked = clock; sound.play('turn'); } }
const counter = ring($('chalk'), calm);
// The ring comes up over the pile: as near above its top as there is room, clear of the pile and of the buttons. Where nothing is free, in the place that covers least
const DISC = 21, UNDER = 24, HALF = 48; let mount = [0, 0];
const crown = () => {
  const bs = items.map(i => i.body.box), top = Math.max(...bs.map(b => b.y1)), high = bs.filter(b => b.y1 > top - 1.6), mid = toAx((Math.min(...high.map(b => b.x0)) + Math.max(...high.map(b => b.x1))) / 2), right = S.W - 50, end = cornerEnd() + 4; let best = null;
  for (let x = HALF + 2; x <= S.W - HALF - 2; x += 4) { const free = Math.min(S.benchY, ...bs.filter(b => toAx(b.x1) > x - HALF + 4 && toAx(b.x0) < x + HALF - 4).map(b => toAy(b.y1))); let y = free - UNDER - 4; const low = S.upright || x + HALF > right || handy() && x - HALF < corner() ? 46 + DISC : DISC + 5, short = Math.max(0, low - y); y = Math.max(y, low); const cost = short * 6 + Math.abs(x - mid) + (x - HALF < end && y < 50 ? 12 : 0); if (!best || cost < best[2]) best = [x, y, cost]; }
  mount = [best[0], best[1]]; counter.at(...mount);
};
const cv = $('c');
cv.addEventListener('pointerdown', e => {
  sound.wake(); if (stage !== 'play' || !$('panel').hidden || !ready()) return; const [ax, ay] = at(e); if (press) return; if (e.button) return nudge();
  press = { id: e.pointerId, it: hang, ax, x0: ax, y0: ay, touch: e.pointerType !== 'mouse', moved: false, early: hang.pop < 0.25, hx: hang.hx }; try { cv.setPointerCapture(e.pointerId); } catch { /* gone already */ }
});
// a second button of the mouse arrives as a move
cv.addEventListener('pointermove', e => {
  cv.style.cursor = stage === 'play' ? press ? 'grabbing' : 'grab' : ''; if (e.pointerId !== press?.id) return; const [ax, ay] = at(e);
  if (!press.touch) turning = e.buttons & 2 ? -1 : turning === -1 && !keys ? 0 : turning; if (ready() !== press.it) return;
  if (!press.moved) { if (Math.hypot(ax - press.x0, ay - press.y0) < (press.touch ? 6 : 4)) return; Object.assign(press, { moved: true, x0: ax, hx: hang.hx }); }
  press.ax = ax; slideTo(press.hx + (ax - press.x0) / S.unit); if (Math.abs(ax - press.x0) > 20) slid = true;
});
// letting go drops it, always. Only a tap that came before the thing was there was meant for the one before
const up = (e, put) => { if (e.pointerId !== press?.id) return; const p = press; press = null; if (!keys) turning = 0; if (put && stage === 'play' && ready() === p.it && (p.moved || !p.early)) letGo(); };
cv.addEventListener('pointerup', e => up(e, true)); cv.addEventListener('pointercancel', e => up(e, false)); cv.addEventListener('contextmenu', e => e.preventDefault());
addEventListener('wheel', e => { e.preventDefault(); if (stage === 'play' && ready()) turn(hang, clamp(-e.deltaY, -60, 60) * 0.004); }, { passive: false });
let keys = 0; const spins = { r: -1, e: -1, ' ': -1, q: 1 };
addEventListener('keyup', e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') sideways = 0; if (spins[e.key.toLowerCase()]) turning = keys = 0; }); addEventListener('blur', () => { turning = keys = sideways = twirl = 0; });
addEventListener('keydown', e => { if (ready() && $('panel').hidden) { if (e.key === 'ArrowLeft') sideways = -1; if (e.key === 'ArrowRight') sideways = 1; if (e.key === 'ArrowDown' && !e.repeat) letGo(); } const spin = spins[e.key.toLowerCase()]; if (spin && stage === 'play' && $('panel').hidden && ready() && !(e.key === ' ' && e.target.closest?.('button'))) { e.preventDefault(); turning = keys = spin; } if (e.key === 'Escape' && !e.repeat) { if (!$('panel').hidden) { if (['settings', 'dares', 'album', 'levels'].includes(shownPanel)) closePanel(); else if (shownPanel === 'photo') showAlbum(); } } if (!e.repeat && e.key.toLowerCase() === 'c' && !e.metaKey && !e.ctrlKey) snapshot(); if (e.key === 'ArrowLeft') leaf?.(-1); if (e.key === 'ArrowRight') leaf?.(1); if (e.key.startsWith('Arrow') || (e.key === ' ' && e.target === document.body)) e.preventDefault(); if (stage === 'home' && $('panel').hidden && !e.repeat) { if (e.key === 'ArrowLeft') browse(-1); if (e.key === 'ArrowRight') browse(1); } });
// every frame: keys and buttons that are held, and nudges still to be made
function spin(dt) {
  const it = ready(), by = (SLOW + (FAST - SLOW) * Math.min(1, spun / RAMP)) * dt, held = twirl && clock - twirl > HOLD ? -1 : turning; spun = held && it ? spun + dt : 0; if (held && it) turn(it, held * by); if (sideways && it) slideTo(it.hx + sideways * dt * 4.5);
  if (hang?.owed) { const d = Math.sign(hang.owed) * Math.min(Math.abs(hang.owed), dt * 3); hang.owed = Math.abs(hang.owed - d) < 1e-6 ? 0 : hang.owed - d; turn(hang, d); }
}

// ---------- one thing at a time hangs over the pile, with a dotted line to what lies below it. Dragging anywhere moves it from side to side, letting go drops it, always;
// holding still turns it, until it is moved. The next one is chosen for the player, in the order of `deal`, and pops up there; a card below the restart button shows what it will be ----------
let hang = null, quietFor = 0, sideways = 0, twirl = 0, side = 1;
const ready = () => hang && !hang.go ? hang : null;      // what hangs there and can still be moved
const hangY = it => peak() + (peak() ? overhead() : 3.6) - extent(it).y0;
// what is still to come is not seen, but for the card with the next one. A tag on that card says how many there are after it
function queue() {
  const on = stage === 'play', left = waiting(), N = $('next'), kind = left[0]?.kind; for (const it of left) it.root.visible = false;
  N.hidden = !on || !kind; const key = [kind, S.px].join(); if (!N.hidden && N.key !== key) { N.key = key; const w = word(t('next')); N.replaceChildren(art(card(38, 44, { seed: 3, r: 2, soft: true, ink: '#ffeebb', tape: 'top' })), w, art(picture(kind, 24), 'what')); fit(w, 32 * S.px); }
  const more = left.length > 1 ? '+' + (left.length - 1) : ''; let tag = N.querySelector('.count'); if (tag?.textContent !== more) { tag?.remove(); if (more) N.append(tag = word(more, 'new count')); }      // how many come after that one
  $('slicer').hidden = !on || !ready()?.cut; dirty = true;
}
// the NEW sticker on what was just chosen, for the first seconds that it hangs there. It goes along with it
function label() {
  const e = $('isnew'), it = ready(), on = it && it.kind === novel && stage === 'play' && it.pop > 0.25 && it.pop < 3.4 && !it.told; if (it?.kind === novel && it.pop >= 3.4) it.told = true; e.classList.toggle('on', !!on); if (!on) return;
  if (!e.firstChild || e.says !== t('isNew')) { e.says = t('isNew'); e.replaceChildren(word(e.says, 'new')); } const b = extent(it), to = `translate(${(Math.min(toAx(it.x + b.x1 * 0.9), S.W - 20) * S.px).toFixed(1)}px, ${(toAy(it.y + b.y0 * 0.7) * S.px).toFixed(1)}px)`; if (e.at !== to) e.style.transform = e.at = to;
}
// beside the thing that hangs there, while it can be cut: Slice. It goes along with it, and is out of the way while it is being moved
const size = () => S.upright ? 32 : 27;
function tools() { $('turner').replaceChildren(art(card(38, 38, { seed: 9, r: 9, rough: 0.3, soft: true, ink: '#ffcf5c' })), art(tipping(27))); $('turner').setAttribute('aria-label', t('turn')); const b = $('slicer'); b.style.setProperty('--size', size()); b.replaceChildren(art(card(size(), size(), { seed: 12, r: 9, rough: 0.3, soft: true })), art(knife(size() * 0.66))); b.setAttribute('aria-label', t('slice')); }
function beside() {
  const it = ready(), b = $('slicer'); b.classList.toggle('away', !it || stage !== 'play' || it.pop < 0.3 || !!press?.moved); if (!it?.cut) return;
  const at = d => toAx(it.x) + d * (it.shape.r * S.unit + size() / 2 + 5), y = toAy(it.y), fits = d => { const x = at(d), h = size() / 2 + 3; return x - h > 0 && x + h < S.W - (y < 64 + h ? 53 : 0); }; if (!fits(side) && fits(-side)) side = -side;      // clear of the note with the next one
  const to = `translate(${(at(side) * S.px).toFixed(1)}px, ${(y * S.px).toFixed(1)}px)`; if (b.at !== to) b.style.transform = b.at = to;
}
const nudge = () => { if (ready()) hang.owed = (hang.owed ?? 0) - EIGHTH; };
// the turn button: a tap tips it over by an eighth, and holding it keeps it going. It never lets the thing go, and works while another finger moves it
const spinOff = () => { twirl = 0; };
$('turner').onpointerdown = e => { sound.wake(); if (e.button || stage !== 'play' || !$('panel').hidden) return; nudge(); twirl = clock; try { $('turner').setPointerCapture(e.pointerId); } catch { /* gone already */ } };
$('turner').oncontextmenu = e => e.preventDefault(); $('turner').onpointerup = $('turner').onpointercancel = $('turner').onlostpointercapture = spinOff; $('turner').onclick = e => { if (!e.detail) { sound.wake(); nudge(); } };      // no detail: pressed with a key
$('slicer').onclick = () => { sound.wake(); halve(); };
function slideTo(x) { const e = extent(hang), edge = plan().width / 2, room = S.W / 2 / S.unit + 0.35; hang.hx = clamp(clamp(x, -edge, edge), Math.min(0, -room - e.x0), Math.max(0, room - e.x1)); idle = 0; }
// it pops up where it hangs, a little too large at first
const POP = 0.5, spring = t => calm || t > POP ? 1 : Math.max(0.01, 1 - Math.exp(-8 * t) * Math.cos(14 * t));
function hangUp(it) { Object.assign(it, { where: 'hang', hx: 0, go: false, falls: false, speed: 0, wait: 0, glide: 0, x: 0, a: it.turn, s: 0.01, up: 0, pop: 0 }); it.y = hangY(it); hang = it; queue(); idle = 0; sound.play('pop', items.filter(i => i.where === 'bench').length); }
// the next one comes when the pile has come to rest
function serve(dt) {
  const next = waiting()[0]; if (hang || !next || clock < opens + 0.5) return; quietFor = world.pace < 0.5 ? quietFor + dt : 0; if (quietFor > 0.2) { quietFor = 0; hangUp(next); }
}
function letGo() { if (!ready()) return; hang.go = true; if (slid) shed = true; if (hang.start && !tilted(hang)) freed = true; twirl = 0; idle = 0; $('tip').hidden = true; queue(); }
function hanging(it, dt) {
  const k = 1 - Math.exp(-dt * 14), quickly = 1 - Math.exp(-dt * 30); it.root.visible = true; it.up = Math.max(0, (it.up ?? 4.1) * (1 - k));
  if (it.falls) return fall(it, dt);
  const y = hangY(it); it.x += (it.hx - it.x) * quickly; it.y += (y - it.y) * k; it.pop += dt; it.s = spring(it.pop); it.a += (it.turn - it.a) * quickly;
  if (it.go && !it.owed && Math.abs(y - it.y) < 0.12 && Math.abs(it.hx - it.x) < 0.02 && Math.abs(it.turn - it.a) < 0.02 && it.pop > 0.3) { it.falls = true; it.s = 1; it.up = 0; it.a = it.turn; it.x = it.hx; }
}
// down it comes, faster and faster, but it arrives gently: what it lands on feels only a small push
function fall(it, dt) {
  const FALL = rule === 'light' ? [9, 6] : [22, 11];      // how fast it gathers speed, and the most it gets: things float down on the moon
  const b = it.body, hits = y => { b.place(it.x, y, it.a); return world.bodies.some(q => overlap(b, q)); }; it.speed = Math.min(FALL[1], it.speed + FALL[0] * dt); let y = it.y; const end = y - it.speed * dt;
  while (y > end) { const n = Math.max(end, y - 0.06); if (hits(n)) { let lo = n, hi = y; for (let i = 0; i < 5; i++) { const m = (lo + hi) / 2; if (hits(m)) lo = m; else hi = m; } it.y = hi; return land(it, 0.8); } y = n; }
  it.y = y; if (y < -2) land(it, it.speed);      // beside the table
}
function land(it, push) {
  const b = it.body; b.stop().place(it.x, it.y, it.a); b.vy = -push; world.add(b); Object.assign(it, { where: 'bench', sunk: false, was: Math.min(5, it.speed), turn: b.a, go: false, falls: false }); hang = null; quietFor = 0; if (push < 1) impact(it); sound.play('put', items.filter(i => i.where === 'bench').length); queue(); idle = 0; dirty = true;
}
// what a landing looks like: the table and the pile give way a little and come back, and dust flies out at both sides. More for a big toy, less on the moon.
// Only the picture moves, never the pile itself, so it cannot make anything fall
const SHOCK = 0.42; let shock = { at: -9, by: 0 };
const jolt = () => { const t = clock - shock.at; return t < 0 || t > SHOCK ? 0 : shock.by * Math.sin(t * 24) * Math.exp(-t * 9); };
function impact(it) {
  if (calm) return; const k = clamp(0.5 + it.shape.area / 6, 0.6, 1.1) * (rule === 'light' ? 0.65 : 1); shock = { at: clock, by: 4.2 * k };
  const b = it.body.box, y = toAy(b.y0), mid = toAx(it.body.x), w = (b.x1 - b.x0) * S.unit / 2;
  for (let i = 0; i < 12; i++) { const s = i % 2 ? 1 : -1; bits.push({ x: mid + s * w * (0.45 + Math.random() * 0.45), y: y - 1 - Math.random() * 2, u: s * (22 + Math.random() * 40) * k, v: (-4 - Math.random() * 18) * k, t: 0, end: 0.42 + Math.random() * 0.14, k: i % 3 ? '#fffaf0' : '#d9b48f', big: 0.8 * k }); }
}
// the way down: round chalk dots in the colour of the wall's own chalk, faint at the toy and clear at the end, and a small spot lying where it will touch
function guide() {
  const it = hang, e = extent(it); let y = it.y + e.y0 - 0.05; const from = toAy(y) + 4; while (y > 0 && !world.bodies.some(b => b !== bench && b.holds(it.x, y))) y -= 0.04; const x = toAx(it.x), to = toAy(Math.max(0, y)), c = fx, step = 7, on = press?.moved || sideways, full = on ? 1 : 0.8, ink = WALLS[room][3], end = to - 4.5;
  fxClean = false; c.fillStyle = ink;
  for (let Y = from + (calm ? 0 : clock * 10 % step); Y < end; Y += step) { c.globalAlpha = full * Math.min(1, (Y - from) / 5 + (calm ? 1 : 0)) * (0.3 + 0.6 * clamp((Y - from) / Math.max(30, end - from), 0, 1)); c.beginPath(); c.arc(x, Y, 1.5, 0, 7); c.fill(); }
  const r = 5 + (calm ? 0 : Math.sin(clock * 4) * 0.5), spot = (r, k) => { c.fillStyle = k; c.beginPath(); c.ellipse(x, to, r, r * 0.42, 0, 0, 7); c.fill(); };
  c.globalAlpha = full; spot(r, ink); c.globalAlpha = 1;
}
// ---------- the count to three, which the rocket on the wall shows, and winning ----------
// a word whose letters hop in one after another; all white edges lie behind all faces, so no edge covers a neighbour
function judge(dt) {
  if (stage !== 'play' || items.some(i => i.where !== 'bench' || i.sunk)) { count = 0; return; }
  if (world.pace > 1.1) { count = 0; return; } if (dip.t < 1) return; count += dt;
  if (count > 3.35 && world.pace < 0.35) win();
}
function win() {
  stage = 'won'; for (const b of world.bodies) b.stop(); poki.stop(); poki.level(code(), again, 'complete'); bank(); if (!run) { const r = saved.rooms[room]; r.best[level] = 1; r.tall[level] = Math.max(r.tall[level], metres(peak())); } else if (run.type === 'daily') saved.daily = today(); else saved.dares[run.i] = 1; save();
  sound.win(0.26, 6, 0.06); const photoNext = !run && replay === null && level === PER - 1; if (!run && replay === null && !photoNext) { saved.rooms[room].owed = 1; save(); } counter.win(); if (!calm) celebrate(S.W / 2, S.benchY - 50); $('say').textContent = t('win');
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
function showSettings() { press = null; const x = cross(); sound.play('paper', true); panel('settings', head(t('settings')), el('div', 'opts', ...switches(), wide(t('wipe'), 'red', () => panel('sure', head(t('sure')), el('div', 'opts', wide(t('keep'), 'amber', closePanel), wide(t('wipe'), 'red', () => { saved = fresh(); save(); sound.play('crumple'); home(0); }, 'bin'))), 'bin')), word('v' + VERSION, 'version'), x); }
const SHEET = 1.4;      // seconds after the win: the tick has gone, and the sheet with the two new things comes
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
  r.picks = all.slice(0, n); if (level >= n) r.kept = all.slice(0, PER - 1); save(); playLevel(next);
}
// A photo of the table as it is: the pile and what is in the hand, without the tray and the buttons, in front of the wall. `at` is the piece of the screen it shows
let photo = null, opens = 0; const SHAPE = 1.25;
function shoot() {
  const seen = items.filter(i => i.where === 'bench' && i.body.box.y1 > 0), half = plan().width / 2, bs = [...seen.map(i => i.body.box), { x0: -half, x1: half, y1: 3.4 }];
  const x0 = Math.min(...bs.map(b => b.x0)), x1 = Math.max(...bs.map(b => b.x1)), low = 0.95, H = Math.max(Math.max(...bs.map(b => b.y1)) + low + 0.55, (x1 - x0 + 1.1) / SHAPE), mid = (x0 + x1) / 2, W = H * SHAPE / 2, cv = document.createElement('canvas'), away = items.filter(i => i.root.visible && !seen.includes(i));
  for (const i of away) i.root.visible = false; const pile = V.shoot(W - mid, W + mid, H - low, low, 640, 512); for (const i of away) i.root.visible = true; dirty = true; show();
  wall(cv, 160 * SHAPE, 160, 3.2, room); return { cv, pile, at: { x: toAx(mid), y: toAy(H / 2 - low), w: W * 2 * S.unit } };
}
// it hangs there as a print: it develops, and the seal is stamped on it with the big chord of the music, 0.9 seconds in
const clockwork = s => { s = Math.max(1, Math.round(s)); const two = n => String(n).padStart(2, '0'), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60; return (h ? h + ':' + two(m) : m) + ':' + two(s % 60); };
function print(title, more, time) {
  const { w, h, shot } = photo, e = el('div', 'print plate'), pic = picOf(shot, w), mark = seal(); pic.alt = title; mark.style.top = `calc(var(--px) * ${h - 24})`;
  const face = el('b', '', time ? clockwork(time) : '');
  e.append(art(card(w + 16, h + 40 + (more ? 14 : 0) + 10, { tape: 'top', soft: true, r: 2, seed: room + 1, strips: TAPES[room] })), el('div', 'in', pic, head(title), more ? el('p', '', more) : '', time ? el('p', 'time', art(icon('watch')), face) : ''), mark);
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
  const b = $('snap'), at = b.getBoundingClientRect(), e = el('div', 'fresh plate', art(card(S.upright ? 50 : 66, S.upright ? 50 : 65, { soft: true, r: 2, seed: shot.n })), picOf(shot, S.upright ? 43 : 58)); $('fresh')?.remove(); clearTimeout(fading); e.id = 'fresh'; e.style.left = (S.upright ? 32 * S.px : Math.max((at.left + at.right) / 2, 40 * S.px)) + 'px'; e.style.top = $('left').getBoundingClientRect().top - 5 * S.px + 'px'; document.body.append(e); sound.play('eject');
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
const free = () => stage === 'play' || stage === 'won' && replay !== null;      // also just after a level that was played again
$('house').onclick = () => { sound.wake(); if (free()) { sound.press(); home(); } }; $('gear').onclick = () => { sound.wake(); if (stage === 'home') { sound.press(); showSettings(); } }; $('redo').onclick = () => { sound.wake(); if (free()) { sound.press(); begin(); } };

// ---------- what the first levels say, and the hand that shows it ----------
let slid = false, shed = false, freed = false, sliced = false;      // the hints for moving, turning, dropping and slicing go for good when it has been done once
const tilted = it => Math.abs(Math.atan2(Math.sin(it.turn), Math.cos(it.turn))) > 0.3;
function saying() {
  const id = THEMES[room].id, learn = !run && replay === null, first = T => learn && level === +Object.keys(T[id] ?? {})[0];
  if (!run && room === 0 && level === 0) return !slid ? 'drag' : press && !shed ? 'release' : null;      // the very first level always says how to move and, while the first thing is being moved, how to drop it; also when it is played again
  if (!run && room === 0 && level === 1) return freed || !hang?.start ? null : twirl || hang.owed || tilted(hang) ? 'turn' : 'letgo';      // level 2: as long as the first thing leans, how to turn it, and then how to drop it
  if (ready()?.cut && !sliced && first(CUT)) return 'slice';
  if (first(JAM) && ready()?.jam) return 'jam';      // only while the thing with the jam hangs there
  if (drops || items.some(i => i.where === 'bench' && !i.taped)) return null;      // the others only before the first drop
  return (run || level === 0) && (rule === 'tip' || rule === 'light') ? rule : null;
}
function teach(dt) {
  idle += dt; const H = $('hand'), tip = $('tip'), it = ready(), L = stage === 'play' && $('panel').hidden && clock >= opens && it && (!press || level === 0) && it.pop > POP ? saying() : null; if (!L) { H.style.opacity = 0; tip.hidden = true; return; }
  // on a phone there is no room over the toy, so the words lie on the edge of the table, above the row of buttons, also when the table has slid down
  if (tip.hidden || tip.dataset.says !== L) {
    const s = word(t(L)), most = S.W - (S.upright ? 46 : 120); tip.dataset.says = L; tip.replaceChildren(s); tip.hidden = false; fit(s, most * S.px); const w = s.offsetWidth / S.px + 26; tip.prepend(art(card(w, 24, { tape: 'ends', seed: 2 }))); tip.style.left = S.W / 2 * S.px + 'px';
  }
  tip.style.top = (S.upright ? Math.min(S.benchY + 9, S.H - 71) : Math.max(8, toAy(hangY(it) + extent(it).y1) - 34)) * S.px + 'px'; const button = { slice: 'slicer', turn: 'turner' }[L]; if (press || idle < 0.5 || !['drag', 'turn', 'letgo', 'slice'].includes(L)) { H.style.opacity = 0; return; }
  const T = idle - 0.5, down = (0.5 - 0.5 * Math.cos(T * Math.PI * 2 / 1.5)) ** 2, o = smooth(Math.min(1, T * 3)); let x = toAx(it.x), y = toAy(it.y), s = 1 - 0.16 * down, off = 5 * (1 - down);      // down: 0 while the hand is lifted, 1 when it taps
  if (button) { const q = $(button).getBoundingClientRect(); x = (q.left + q.width * 0.55) / S.px; y = (q.top + q.height * (L === 'turn' ? S.upright ? 0.38 : 0.62 : 0.5)) / S.px; } else if (L === 'drag') { x += Math.sin(T * 2.4) * Math.min(1.7 * S.unit, S.W * 0.3); s = 0.9; off = 0; }
  H.style.opacity = o; H.style.transform = `translate(${(x + off * 0.6) * S.px}px, ${(y + off) * S.px}px) scale(${s})`;
}

// ---------- small marks: dust where something lands ----------
let bits = [], fxClean = true; const fx = $('fx').getContext('2d');
function puff(it, v) { const y = toAy(it.body.box.y0), x = toAx(it.body.x), w = (it.body.box.x1 - it.body.box.x0) * S.unit / 2; for (let i = 0; i < 6 && !calm; i++) { const s = i % 2 ? 1 : -1; bits.push({ x: x + s * w * (0.6 + Math.random() * 0.4), y: y - 1, u: s * (14 + Math.random() * 26) * v, v: -6 - Math.random() * 16, t: 0, end: 0.34, k: '#fff6e6' }); } }
function marks(dt) {
  if (stage === 'home') { if (!fxClean) fx.clearRect(0, 0, S.W, S.H); fxClean = true; bits = []; return; }
  if (!bits.length && fxClean && stage !== 'play') return; if (bits.length || !fxClean) fx.clearRect(0, 0, S.W, S.H); fxClean = true;
  for (const b of bits) { b.t += dt; b.x += b.u * dt; b.y += b.v * dt; fx.fillStyle = b.k; fx.globalAlpha = 0.8 * Math.max(0, 1 - b.t / b.end);      // never below 0: the browser ignores that and would draw it solid
     fx.beginPath(); fx.arc(b.x, b.y, 1.2 + (b.big ?? 0) + b.t * 7, 0, 7); fx.fill(); fx.globalAlpha = 1; fxClean = false; } bits = bits.filter(b => b.t < b.end); if (ready() && stage === 'play') guide();
  if (stage === 'play' && !world.asleep && !calm) for (const it of items) if (it.where === 'bench' && it.body.y > 0) { it.shake = (it.shake ?? 0) * 0.93 + Math.abs(it.body.w) * 0.07; if (it.shake < 0.22 || it.landed === undefined) continue; const x = toAx(it.body.box.x1) + 5, y = toAy(it.body.box.y1) + 2; fx.strokeStyle = '#8a6a72'; fx.lineWidth = 1.5; fxClean = false; const f = Math.floor(clock * 8) % 2 * 0.8; fx.beginPath(); for (const a of [-1.35, -0.7, -0.05]) { fx.moveTo(x + Math.cos(a) * (1 + f), y + Math.sin(a) * (1 + f)); fx.lineTo(x + Math.cos(a) * (5 + f), y + Math.sin(a) * (5 + f)); } fx.stroke(); }
}

// ---------- feelings: eyes blink now and then, are wide with fear while the pile under them wobbles or they fall, and laugh when it stands (art/faces.js) ----------
const BLINK = 0.14, SCARED = 0.45;
function feel(it) {
  if (!it.eyes) return; const up = it.where === 'bench', play = stage === 'play';
  if (play && !calm && (it.falls || up && (it.sunk || it.landed !== undefined && !world.asleep && (it.shake ?? 0) > 0.3))) it.fear = clock + SCARED;
  if (clock > it.blink + BLINK) it.blink = clock + 2.2 + Math.random() * 4.5;
  const to = stage === 'won' && up ? 'glad' : it.fear > clock ? 'afraid' : !calm && clock > it.blink ? 'shut' : 'open';
  if (to !== it.look) { it.look = to; for (const e of it.eyes) e.visible = e.name === to; dirty = true; }
}

// ---------- every frame ----------
let rest = 0, climb = null;
function frame(dt) {
  clock += dt; document.body.classList.toggle('opening', clock < opens && !!$('chapter')); for (const l of later.filter(l => l.at <= clock)) { later = later.filter(q => q !== l); l.f(); }
  // the music climbs with the ring, and breaks off when the ring does
  { const on = stage === 'play' && count > 0.35; if (on && !climb) climb = sound.climb(3); if (!on && climb) { if (stage !== 'won') climb.stop(); climb = null; } }
  travel(dt); counter.frame(dt, stage === 'play' && count > 0.35, clamp((count - 0.35) / 3, 0, 1), crown); gauge(); for (const it of items) if (it.where !== 'wait') feel(it); const quiet = !$('panel').hidden; let moving = dirty; dirty = false;
  if (stage === 'play' && !quiet) {
    if (clock - touched < AWAY) spent += dt;
    spin(dt); serve(dt);
    rest = Math.min(rest + dt, 0.05); while (rest >= 1 / 60) {
      rest -= 1 / 60; if (!world.asleep) { moving = true; world.step(); splat(); for (const it of items) if (it.where === 'bench') { const v = Math.hypot(it.body.vx, it.body.vy), hit = it.was - v; if (hit > 1.6 && !it.sunk) { const k = clamp(hit / 9, 0.08, 1); sound.thud(k, it.shape.area); if (clock - shock.at > 0.25) puff(it, k + 0.4); it.landed = clock; } it.was = v; } }
    }
    for (const it of items) if (it.where === 'bench') { if (!it.sunk && it.body.y < -1.1 - it.shape.r * 0.3) { it.sunk = true; drops++; sound.play('fall'); } if (it.body.box.y1 < -(S.H - dip.bench) / S.unit - 0.2) { world.remove(it.body); it.where = 'wait'; it.sunk = false; it.body.stop(); it.turn = it.start ?? 0; it.owed = 0; queue(); sound.play('back'); } }
    sink(dt); judge(dt);
  }
  if (wood) wood.top.rotation.y = bench.a; if (stage === 'home' && !calm) moving = true;
  const top = stage === 'home' && !calm ? items.reduce((m, i) => !m || i.body.box.y1 > m.body.box.y1 ? i : m, null) : null;
  for (const it of items) {
    if (it.where === 'wait') { it.root.visible = false; continue; }
    if (it.line) it.line(it === hang && !it.go);      // the dashed line shows only while it can be cut
    const late = it.glide > clock, ease = 1 - Math.exp(-dt * 9); if (it.wait > 0) { it.wait -= dt; moving = true; it.root.visible = it.s > 0.02; pose(it.root, it.x, it.y, it.a, it.s, it.up ?? 4.1); continue; }
    if (it === hang) { const q = [it.x, it.y, it.a, it.s, it.up]; hanging(it, dt); if (it.falls || it !== hang || it.pop < POP + 0.1 || [it.x, it.y, it.a, it.s, it.up].some((v, i) => Math.abs(v - q[i]) > 1e-4)) moving = true; continue; }
    if (late) { const b = it.body; it.x += (b.x - it.x) * ease; it.y += (b.y - it.y) * ease; it.a += (b.a - it.a) * ease; it.s += (1 - it.s) * ease; it.up = (it.up ?? 0) * (1 - ease); moving = it.root.visible = true; continue; }
    const b = it.body; it.x = b.x; it.y = b.y; it.a = b.a; if (it.taped && wood) it.y -= wood.position.z; if (it.s !== 1) it.s = 1; it.root.visible = true; it.up = 0; it.sway = it === top ? Math.sin(clock * 3) * 0.03 : 0; if (it.jam) { const k = calm ? 0 : Math.max(0, 1 - (clock - (it.splat ?? -9)) / 0.45), e = Math.sin(k * 9) * k; it.jam.scale.set(1 + e * 0.16, 1, 1 - e * 0.3); if (k) moving = true; }
  }
  if (clock - shock.at < SHOCK + 0.05) moving = true;
  beside(); label(); teach(dt); marks(dt); flutter(dt); if (!moving) return;
  show(); tune(dt);
}
function show() {
  const u = lens.u, b = lens.b + jolt(); V.view(S.W / 2 / u, S.W / 2 / u, b / u, (S.H - b) / u);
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
// where what stands in the upper left corner may start and must end, up to the note with the next one
const corner = () => handy() ? PILL()[0] / S.px + 6 : 9, cornerEnd = () => { const w = $('number').offsetWidth / S.px || 0; return S.upright ? (S.W + w) / 2 : corner() + w; };
function resize() { press = null; still = true; $('tip').hidden = true; measure(); painted = ''; if (stage === 'load') return; if (stage === 'home') home(); else { dress(); const { width, kinds } = plan(); S.unit = goal(); scene.remove(wood); const a = bench; world.remove(a); setBench(width, heft(kinds, k => model(k).shape)); bench.place(0, 0, a.a); S.unit = goal(); queue(); look(); travel(0); $('earned')?.remove(); } still = false; fitPanel(); logoAt(); }
addEventListener('resize', resize);
// the first time the home screen comes on just as it does from a level: everything is put where a level would have it, unseen, and then goes home
function enter() {
  const B = document.body.classList; for (const it of items) { world.remove(it.body); scene.remove(it.root); } items = []; stage = 'play'; lay(); Object.assign(lens, { u: goal(), b: S.benchY, t: 1 }); shelf = benchOf(room, saved.rooms[room].n); stage = 'load';
  B.add('cut', 'play'); B.remove('home'); document.body.offsetWidth; B.remove('cut'); dirty = true; const L = $('load'); L.classList.add('gone'); setTimeout(() => L.remove(), 400); setTimeout(() => home(room), calm ? 0 : 200);
}
async function load() {
  measure(); await fontReady;
  const kinds = [...new Set([...PILES[THEMES[room].id].map(p => p[0]), ...Object.values(ICON), ...all(THEMES[room])])], jobs = [() => { try { sound.prepare(); } catch {} }, () => model(kinds[0]), () => V.ready(model(kinds[0]).body), ...kinds.map(k => () => model(k)), title, ...Object.values(ICON).map(k => () => picture(k, S.short ? 23 : 29))];
  for (let i = 0; i < jobs.length; i++) { await jobs[i](); window.loading?.((i + 1) / jobs.length); if (!document.hidden) await new Promise(ok => setTimeout(ok)); }
  still = true; home(room); still = false; frame(0); enter(); poki.loaded(); logoAt();
  // everything else, one drawing at a time while nothing is held, so that no level has to wait for its things: first what the chosen category needs
  const rest = [...new Set([...Object.values(PILES).flat().map(p => p[0]), ...THEMES.flatMap(all), ...Object.entries(HALVES).flatMap(([k, two]) => [k + 'cut', ...two])])], next = () => {
    if (!press && !hang?.falls && (stage !== 'play' || clock > opens + 0.5)) { const mine = [...PILES[THEMES[room].id].map(p => p[0]), ...all(THEMES[room]), ...Object.values(CUT[THEMES[room].id] ?? {}).flat().flatMap(k => [k + 'cut', ...HALVES[k]])], k = mine.find(k => !made.has(k)) ?? rest.find(k => !made.has(k)); if (!k) return; model(k); skip = Math.max(skip, 2); } setTimeout(next, 110); }; setTimeout(next, 900);
  let last = performance.now(); V.R.setAnimationLoop(now => { if (now - last < 10) return; const dt = Math.min(0.05, (now - last) / 1000); last = now; frame(dt); });
}
load();
// for tests: only on this computer
if (LOCAL) window.__balance = { S, sound, step: s => { for (let i = 0; i < s * 60; i++) frame(1 / 60); }, go: (k, n, picks) => { room = saved.at = k; saved.rooms[k].n = n; saved.rooms[k].picks = picks ?? THEMES[k].more.slice(0, n); begin(null); }, extra: (type, i) => begin({ type, i }), get bench() { return bench; }, get world() { return world; }, get items() { return items; }, get state() { return { stage, room, level, drops, count, panel: shownPanel, saved }; }, home, win, V };
if (TEST) {
  const label = el('b'), go = d => { const r = saved.rooms[room], n = (r.n + d + PER) % PER; r.picks = [...r.picks, ...THEMES[room].more.filter(k => !r.picks.includes(k))].slice(0, n); r.n = n; save(); if (stage === 'home') menu(); else if (stage === 'play' || stage === 'won') begin(null); }, step = (d, sign, say) => { const b = el('button', '', sign); b.setAttribute('aria-label', say); b.onclick = () => { sound.wake(); go(d); }; return b; };
  document.body.append(el('div', 'test', step(-1, '\u2039', 'Level before'), label, step(1, '\u203a', 'Level after'))); setInterval(() => { const text = `${t(THEMES[room].id)} ${saved.rooms[room].n + 1}/${PER}`; if (label.textContent !== text) label.textContent = text; }, 100);
}
