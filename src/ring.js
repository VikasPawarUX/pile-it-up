// How the game counts to three: a small paper disc is taped to the wall over the pile, and a ring of green paper is laid round it while everything stands still.
// When the ring is closed a green disc is stamped on top, with a tick cut out of white paper. A small canvas of its own, SIZE units wide, only drawn while there is something to see.
import { dense } from './stage.js';
import { CLIMB } from './fanfare.js';
const SIZE = 80, R = 15, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), out = t => 1 - (1 - t) ** 3;
const spring = t => t >= 1 ? 1 : 1 + Math.exp(-6 * t) * Math.sin(t * 17) * 0.42;
// the ring starts red, warms to yellow half way and is green when it closes
const LIGHTS = [[0, 240, 78, 66], [0.28, 250, 128, 52], [0.55, 255, 199, 46], [0.72, 186, 205, 58], [0.92, 92, 194, 74], [1.01, 92, 194, 74]];
const light = p => { const i = Math.max(1, LIGHTS.findIndex(l => l[0] > p)), a = LIGHTS[i - 1], b = LIGHTS[i], f = (p - a[0]) / (b[0] - a[0]); return `rgb(${[1, 2, 3].map(n => Math.round(a[n] + (b[n] - a[n]) * f))})`; };
// which note of the climbing music is sounding when the ring has come as far as p
const note = p => { const c = Math.min(CLIMB.length - 1, Math.floor(p * CLIMB.length)), before = CLIMB.slice(0, c).reduce((a, n) => a + n, 0); return before + Math.min(CLIMB[c] - 1, Math.floor((p * CLIMB.length - c) * CLIMB[c] + 1e-6)); };
const GROW = 0.24;      // how much bigger the ring is when it closes
const rough = (a, n) => Math.sin(a * 7 + n) * 0.2 + Math.sin(a * 13 + n * 2.3) * 0.1;      // cut by hand: never quite round, the same every time
export function ring(cv, calm) {
  const c = cv.getContext('2d'); let k = 1, px = 1, seen = 0, full = 0, beat = 0, last = -1, won = -1; cv.hidden = true;
  const arc = (r, a, b, n) => { const m = Math.max(2, Math.ceil(Math.abs(b - a) * 26)); for (let i = 0; i <= m; i++) { const q = a + (b - a) * i / m, d = r + rough(q, n); c.lineTo(Math.cos(q) * d, Math.sin(q) * d); } };
  const disc = (r, n) => { c.beginPath(); arc(r, 0, 6.2832, n); c.closePath(); };
  const paper = (ink, blur = 2.6, y = 1.3) => { c.save(); c.shadowColor = 'rgba(110,60,44,.36)'; c.shadowBlur = blur * k; c.shadowOffsetX = y * 0.3 * k; c.shadowOffsetY = y * k; c.fillStyle = ink; c.fill(); c.restore(); };
  // fibres and a pale cut edge on what has just been laid down
  const grain = n => { c.save(); c.clip(); c.lineWidth = 0.3; for (let i = 0; i < 34; i++) { const a = i * 2.4 + n, d = Math.sqrt((i + 0.5) / 34) * (R + 4), x = Math.cos(a) * d, y = Math.sin(a) * d; c.strokeStyle = i % 2 ? 'rgba(255,255,255,.34)' : 'rgba(80,50,40,.1)'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(i * 1.7) * 2.2, y + Math.sin(i * 1.7) * 2.2); c.stroke(); } c.restore(); c.lineWidth = 0.6; c.strokeStyle = 'rgba(255,255,255,.55)'; c.stroke(); };
  const tick = () => { c.beginPath(); [[-6.6, 0.4], [-4.3, -2], [-1.4, 1], [4.7, -5.7], [7, -3.4], [-1.3, 5.5]].forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); };
  function draw() {
    c.setTransform(k, 0, 0, k, 0, 0); c.clearRect(0, 0, SIZE, SIZE); c.translate(SIZE / 2, SIZE / 2); c.lineCap = c.lineJoin = 'round';
    const big = calm ? 0 : full * full * 0.6 + full * 0.4, gone = won > 0.75 ? clamp((won - 0.75) / 0.18, 0, 1) : 0, s = (won < 0 ? out(seen) * (1 + GROW * big) * (1 + beat * (0.05 + 0.06 * full)) : calm ? 1 : spring(won / 0.6) * (1 + GROW * Math.exp(-won * 9))) * (1 - gone); if (s < 0.01) return;
    // scraps fly off as it is stamped
    if (won >= 0 && !calm && won < 0.45) for (let i = 0; i < 12; i++) { const t = out(won / 0.45), a = i / 12 * 6.283 + 0.2, d = R + 4 + t * 17; c.save(); c.globalAlpha = 1 - t * t; c.translate(Math.cos(a) * d, Math.sin(a) * d); c.rotate(a + t * 3); c.fillStyle = ['#5cc24a', '#ffc72e', '#fffdf8'][i % 3]; c.fillRect(-1.8, -1.1, 3.6, 2.2); c.restore(); }
    c.save(); c.globalAlpha = won < 0 ? clamp(seen * 1.6, 0, 1) : calm ? 1 - gone : 1; const up = won < 0 ? big + beat * 0.35 : Math.exp(-won * 9) * (calm ? 0 : 1); c.translate(0, -up * GROW * R); c.scale(s, s); c.rotate(-0.06 + (won < 0 ? beat * 0.05 * (last % 2 ? 1 : -1) : 0));      // it grows upwards, away from the pile, and rocks from side to side with the notes
    disc(R + 4.5, 1); paper('#fffdf6', 4, 1.9); grain(1);
    if (won < 0) {
      // the bed the ring is laid in, and the ring itself
      c.beginPath(); arc(R + 1.4, 0, 6.2832, 4); c.closePath(); arc(R - 4.6, 6.2832, 0, 5); c.closePath(); c.fillStyle = '#efe2d2'; c.fill();
      if (full > 0.006) { const a = -Math.PI / 2, b = a + full * 6.2832; c.beginPath(); arc(R + 1.8, a, b, 2); arc(R - 5, b, a, 3); c.closePath(); paper(light(full), 1.8, 0.9); grain(5); }
      tick(); c.save(); c.scale(0.66, 0.66); c.fillStyle = '#e6d6c4'; c.fill(); c.restore();
    } else {
      disc(R + 2.4, 6); c.save(); c.translate(0.3, 1.5); disc(R + 2.4, 6); paper('#36962c', 2, 1); c.restore(); disc(R + 2.4, 6); paper('#5cc24a', 1.4, 0.6); grain(5);
      const q = calm ? 1 : clamp((won - 0.06) / 0.16, 0, 1); if (q > 0) { c.save(); const z = 1.9 - 0.9 * out(q); c.globalAlpha *= q; c.scale(z, z); c.rotate((1 - q) * -0.5); tick(); paper('#fffdf6', 1.6, 0.9); c.restore(); }
    }
    // the tape it hangs by
    c.save(); c.translate(0.5, -R - 4); c.rotate(0.12); c.beginPath(); c.moveTo(-7, -2.7); c.lineTo(7, -2.7); for (let i = 1; i <= 6; i++) c.lineTo(7 - (i % 2) * 0.8, -2.7 + i * 0.9); for (let i = 6; i >= 0; i--) c.lineTo(-7 + (i % 2) * 0.8, -2.7 + i * 0.9); c.closePath(); paper('rgba(255,214,92,.9)', 0.9, 0.4); c.restore(); c.restore();
  }
  const hide = () => { seen = full = beat = 0; last = -1; won = -1; cv.hidden = true; };
  return {
    size(p) { px = p; k = p * dense(); cv.width = cv.height = Math.ceil(SIZE * k); cv.style.width = cv.style.height = SIZE * p + 'px'; },
    at(x, y) { cv.style.left = (x - SIZE / 2) * px + 'px'; cv.style.top = (y - SIZE / 2) * px + 'px'; },
    reset: hide, win() { won = 0; full = seen = 1; },
    // on: whether it counts; p: how far it has come, 0 to 1. `place` is asked where to be when it comes up
    frame(dt, on, p, place) {
      if (won >= 0) { won += dt; if (won > 0.95) return hide(); }
      else { if (on && !seen) place(); seen = clamp(seen + (on ? dt * 5 : -dt * 4), 0, 1); full = on ? p : Math.max(0, full - dt * 3); const n = on ? note(p) : -1; beat = Math.max(0, beat - dt * 7); if (n > last && !calm) beat = 1; last = n; if (!seen) { cv.hidden = true; return; } }
      cv.hidden = false; draw();
    },
    get state() { return { seen, full, won, beat, last }; },
  };
}
