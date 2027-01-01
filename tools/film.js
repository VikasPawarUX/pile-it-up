// Films the game itself for scenes two and three of the animated thumbnail: only its canvases, so no buttons and no words, picture by picture.
// In the page at http://127.0.0.1:4190/?test, in a square window. See README, "Icon and thumbnail".
const G = window.__balance, N = 1280, plans = [...await (await fetch('/tools/plans.json')).json()], $ = i => document.getElementById(i), cv = $('c'), S = G.S;
const film = document.createElement('canvas'); film.width = film.height = N; const g = film.getContext('2d'); g.imageSmoothingQuality = 'high'; G.V.R.setAnimationLoop(null);
const fire = (type, ax, ay) => cv.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerId: 7, pointerType: 'mouse', button: 0, clientX: ax * S.px, clientY: ay * S.px }));
// one picture; `z` times larger about a spot (x, y from 0 to 1)
export function picture(z = 1, x = 0.5, y = 0.6) {
  G.V.render(); g.setTransform(1, 0, 0, 1, 0, 0); const k = N / innerWidth; g.setTransform(k * z, 0, 0, k * z, N * x * (1 - z), N * y * (1 - z));
  for (const id of ['back', 'c', 'fx', 'chalk', 'party']) { const e = $(id); if (e.hidden || !e.width || getComputedStyle(e).display === 'none' || +getComputedStyle(e).opacity === 0) continue; const b = e.getBoundingClientRect(); if (b.width) g.drawImage(e, b.x, b.y, b.width, b.height); } return film;
}
const wait = () => new Promise(r => setTimeout(r));
const swapIn = (t, a, b) => { if (!t.includes(a)) throw new Error('replay.js has changed: ' + a); return t.replace(a, b); };
const quick = await import(URL.createObjectURL(new Blob([[["'../src/themes.js'", `'${location.origin}/src/themes.js'`], ['of steps) {', 'of steps.slice(0, -left)) {'], ['touch = false, stop = false', 'left = 1, touch = false, stop = true']].reduce((t, [a, b]) => swapIn(t, a, b), await (await fetch('/tools/replay.js')).text())], { type: 'text/javascript' })));
// builds plan `n` up to its last `left` objects, out of sight; the next one then hangs there already
export async function build(n, left) { const p = plans[n]; await quick.replay([p], left); G.step(0.4); await wait(); return p.steps.slice(-left); }
// moves one object over its place in `T` pictures, turning it on the way, lets go, and goes on until `after` pictures after it has landed. `fast`: steps of the game for each picture
export function* drop([kind, angle, x], { T = 16, hold = 3, after = 6, fast = 1 } = {}) {
  let due = 0; const tick = () => { for (due += fast; due >= 1; due--) G.step(1 / 60); }, it = G.items.find(i => i.kind === kind), ease = t => t * t * (3 - 2 * t);
  for (let i = 0; i < 90 && (it.where !== 'hang' || it.pop < 0.3); i++) { tick(); yield; } if (it.where !== 'hang') throw new Error(kind + ' does not hang');
  const ax = S.W / 2, ay = S.H * 0.6, a0 = it.turn; fire('pointerdown', ax, ay); fire('pointermove', ax + 7, ay); const h = it.hx;
  for (let i = 1; i <= T; i++) { fire('pointermove', ax + 7 + (x - h) * S.unit * ease(i / T), ay); it.turn = a0 + (angle - a0) * ease(Math.min(1, i / T * 1.3)); tick(); yield; }
  for (let i = 0; i < hold; i++) { tick(); yield; } fire('pointerup', ax, ay); for (let i = 0; i < 90 && it.where !== 'bench'; i++) { tick(); yield; } for (let i = 0; i < after; i++) { tick(); yield; }
}
// the ring fills, and the level is won: `fill` pictures for the three seconds, then `after` more
export function* finish(fill = 20, after = 50) { for (let i = 0; i < 400 && G.state.stage === 'play'; i++) { for (let k = 0; k < Math.ceil(200 / fill); k++) if (G.state.stage === 'play') G.step(1 / 60); yield; } for (let i = 0; i < after; i++) { G.step(1 / 60); yield; } }
export const send = async (c, name) => { const b = await new Promise(r => c.toBlob(r, 'image/jpeg', 0.96)), q = await fetch('http://127.0.0.1:4191/' + name + '.jpg', { method: 'POST', body: b }); if (!q.ok) throw new Error('not taken'); };
export const punch = i => 1 + 0.07 * Math.exp(-i / 7);      // how a scene comes in: a little too large, then right
export const small = (n = 240) => { const v = document.createElement('canvas'); v.width = v.height = n; v.getContext('2d').drawImage(film, 0, 0, n, n); return v; };
export function show(list, w = 240) { let d = $('sheet'); d?.remove(); d = document.createElement('div'); d.id = 'sheet'; d.style.cssText = 'position:fixed;inset:0;z-index:99;background:#222;overflow:auto;line-height:0'; list.forEach(v => { v.style.cssText = `position:static;display:inline-block;width:${w}px;height:${w}px;margin:2px`; d.append(v); }); document.body.append(d); }
// the whole of scenes two and three, as pictures `from` and on: `each` gets the film and the number of the picture
export async function shoot(from, each) {
  let n = from, i = 0; const near = () => 1.18 * punch(i), cut = [];
  i = 0; for (const s of await build(0, 3)) for (const _ of drop(s, { T: 13, hold: 2, after: 2, fast: 1.6 })) await each(picture(near(i++), 0.5, 0.33), n++); for (let k = 0; k < 9; k++) { G.step(1 / 60); await each(picture(near(i++), 0.5, 0.33), n++); } cut.push(n);
  i = 0; for (const s of await build(14, 1)) for (const _ of drop(s, { T: 13, hold: 2, after: 2, fast: 1.8 })) await each(picture(1.06 * punch(i++), 0.45, 0.45), n++); cut.push(n);
  for (const _ of finish(20, 44)) await each(picture(1.06, 0.45, 0.45), n++); cut.push(n); return cut;
}
