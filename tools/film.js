// Films the game itself for scenes two and three of the animated thumbnail: only its canvases, so no buttons and no words, picture by picture.
// In the page at http://127.0.0.1:4190/?test, in a square window. See README, "Icon and thumbnail".
import { PILES } from '/src/piles.js';
const G = window.__balance, N = 1280, plans = [...await (await fetch('/tools/plans.json')).json(), { k: 0, n: 3, picks: ['penguin', 'snail', 'bunny'], steps: ['elephant', 'pig', 'snail', 'bunny', 'penguin', 'turtle'].map(k => { const [, x, y, a] = PILES.critters.find(p => p[0] === k); return [k, a, x, y]; }) }], $ = i => document.getElementById(i), cv = $('c'), S = G.S;
const film = document.createElement('canvas'); film.width = film.height = N; const g = film.getContext('2d'); g.imageSmoothingQuality = 'high'; G.V.R.setAnimationLoop(null);
const fire = (type, ax, ay) => cv.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerId: 7, pointerType: 'mouse', button: 0, clientX: ax * S.px, clientY: ay * S.px }));
// one picture; `z` times larger about a spot (x, y from 0 to 1)
// what the held thing passes in front of is not shown in red here: it would look like a mistake
export function picture(z = 1, x = 0.5, y = 0.6) {
  G.V.scene.traverse(o => { if (o.isMesh && o.userData.own) o.material = o.userData.own; }); G.V.render(); g.setTransform(1, 0, 0, 1, 0, 0); const k = N / innerWidth; g.setTransform(k * z, 0, 0, k * z, N * x * (1 - z), N * y * (1 - z));
  for (const id of ['back', 'c', 'fx', 'chalk', 'party']) { const e = $(id); if (e.hidden || !e.width || getComputedStyle(e).display === 'none' || +getComputedStyle(e).opacity === 0) continue; const b = e.getBoundingClientRect(); if (b.width) g.drawImage(e, b.x, b.y, b.width, b.height); } return film;
}
const wait = () => new Promise(r => setTimeout(r));
const strip = await (await fetch('/tools/replay.js')).text(), quick = await import(URL.createObjectURL(new Blob([strip.replace('G.step(4.2);', '')], { type: 'text/javascript' })));
// builds plan `n` up to its last `left` objects, out of sight
export async function build(n, left) { const p = plans[n], r = await quick.replay([{ ...p, steps: p.steps.slice(0, p.steps.length - left) }]); G.step(1.2); await wait(); return { r, rest: p.steps.slice(-left) }; }
// puts one object where it belongs, in `T` pictures, then `after` more
export function* put([kind, quarter, x, y], T = 20, after = 5) {
  const it = G.items.find(i => i.kind === kind); if (!it.slot) throw new Error(kind + ' is not in the tray'); it.turn = quarter; it.a = quarter; const x0 = it.slot.x, y0 = it.slot.y, x1 = x * S.unit + S.W / 2, y1 = S.benchY - (y + 0.03) * S.unit, top = Math.min(y1 - 1.3 * S.unit, y0 - 20), e = t => t * t * (3 - 2 * t);
  fire('pointerdown', x0, y0); fire('pointermove', x0, y0 - 8);
  for (let i = 1; i <= T; i++) { const t = i / T, a = e(Math.min(1, t / 0.72)), b = e(Math.max(0, (t - 0.6) / 0.4)); fire('pointermove', x0 + (x1 - x0) * a, y0 + (top - y0) * Math.sin(a * Math.PI / 2) + (y1 - top) * b); G.step(1 / 60); yield; }
  G.step(1 / 60); G.step(1 / 60); fire('pointerup', x1, y1); for (let i = 0; i < after; i++) { G.step(1 / 60); yield; }
}
export const send = async (c, name) => { const b = await new Promise(r => c.toBlob(r, 'image/jpeg', 0.96)), q = await fetch('http://127.0.0.1:4191/' + name + '.jpg', { method: 'POST', body: b }); if (!q.ok) throw new Error('not taken'); };
export const punch = i => 1 + 0.07 * Math.exp(-i / 7);      // how a scene comes in: a little too large, then right
export const small = (n = 240) => { const v = document.createElement('canvas'); v.width = v.height = n; v.getContext('2d').drawImage(film, 0, 0, n, n); return v; };
export function show(list, w = 240) { let d = $('sheet'); d?.remove(); d = document.createElement('div'); d.id = 'sheet'; d.style.cssText = 'position:fixed;inset:0;z-index:99;background:#222;overflow:auto;line-height:0'; list.forEach(v => { v.style.cssText = `position:static;display:inline-block;width:${w}px;height:${w}px;margin:2px`; d.append(v); }); document.body.append(d); }
