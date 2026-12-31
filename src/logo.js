// The title, written on the wall in coloured chalk: Pile It stands on a plank that tips a little, and the plank on the word Up! The wall shows through the
// grain of the chalk. `k` is how many real pixels one unit of the layout has.
export const LOGO = [190, 88];
const TOP = ['#ea4a40', '#f0921a', '#44a63a', '#2b87d3', '', '#e2528a', '#ea6c1f'], WORD = '#64409a', WOOD = '#b8703a';
export function logo(k) {
  const [W, H] = LOGO, cv = document.createElement('canvas'), c = cv.getContext('2d'); cv.width = Math.round(W * k); cv.height = Math.round(H * k); c.scale(k, k); c.lineJoin = c.lineCap = 'round';
  let seed = 5; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, off = a => (rnd() - 0.5) * a, parts = [];
  const text = (word, size, mid, y, gap, inks, leans, slope = 0, lift = {}) => { c.font = `400 ${size}px Lilita One`; const w = [...word].map(ch => c.measureText(ch).width * (ch === ' ' ? 0.85 : 1)), all = w.reduce((a, b) => a + b + gap, -gap); let x = -all / 2; [...word].forEach((ch, i) => { if (ch === ' ') { x += w[i] + gap; return; } const at = x + w[i] / 2, left = -w[i] / 2; parts.push({ x: mid + at * Math.cos(slope), y: y + at * Math.sin(slope) - (lift[ch] || 0), a: slope + leans[i], w: w[i], h: size, ink: inks[i % inks.length], fill: g => { g.font = `400 ${size}px Lilita One`; g.fillText(ch, left, 0); }, line: g => { g.font = `400 ${size}px Lilita One`; g.strokeText(ch, left, 0); } }); x += w[i] + gap; }); };
  const TIP = -0.035, mid = W / 2, plank = g => { g.beginPath(); g.roundRect(-80, -2.2, 160, 4.4, 1.6); };
  text('Up!', 43, mid, 83, 3, [WORD], [-0.04, 0.03, 0.09], 0, { p: 7 });      // the p stands on its tail, level with the others
  parts.push({ x: mid, y: 47.4, a: TIP, w: 160, h: 5, ink: WOOD, fill: g => { plank(g); g.fill(); }, line: g => { plank(g); g.stroke(); } });
  text('Pile It', 52, mid, 43, 3, TOP, [-0.05, 0.05, -0.03, 0.03, 0, -0.04, 0.08], TIP);
  const q = document.createElement('canvas'), g = q.getContext('2d'); q.width = cv.width; q.height = cv.height; g.lineJoin = g.lineCap = 'round';
  for (const p of parts) {
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, q.width, q.height); g.setTransform(k, 0, 0, k, 0, 0); g.translate(p.x, p.y); g.rotate(p.a); g.fillStyle = p.ink; g.globalAlpha = 1; p.fill(g);
    // the inside: rubbed in with the side of the chalk, stroke by stroke
    g.globalCompositeOperation = 'source-in'; g.globalAlpha = 0.66; p.fill(g); g.globalCompositeOperation = 'source-atop'; g.strokeStyle = p.ink; for (let x = -p.w / 2 - p.h; x < p.w / 2 + p.h; x += 2.5) { g.globalAlpha = 0.55 + rnd() * 0.4; g.lineWidth = 1.2 + rnd() * 0.7; g.beginPath(); g.moveTo(x + off(1), 6); g.lineTo(x + p.h * 0.62 + off(1), -p.h); g.stroke(); }
    // the outline: gone over three times, never quite in the same place
    g.globalCompositeOperation = 'source-over'; for (const [w, a] of [[1.5, 0.9], [0.8, 0.7], [0.6, 0.6]]) { g.save(); g.translate(off(0.8), off(0.8)); g.rotate(off(0.012)); g.globalAlpha = a; g.lineWidth = w; p.line(g); g.restore(); }
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); if ('filter' in c) { c.globalAlpha = 0.2; c.filter = `blur(${1.6 * k}px)`; c.drawImage(q, 0.6 * k, 0.9 * k); c.filter = 'none'; } c.globalAlpha = 1; c.drawImage(q, 0, 0); c.restore();
  }
  // the grain: where the wall is rough the chalk did not take
  c.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 8000; i++) { c.globalAlpha = 0.25 + rnd() * 0.6; const s = 0.16 + rnd() * rnd() * 0.5; c.fillRect(rnd() * W, rnd() * H, s * (1 + rnd()), s); }
  c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; return cv;
}
// a few words in one colour of the same chalk, `size` high and no wider than `most`. Gives back the picture; its size in units is in .W and .H
export function scrawl(text, size, ink, k, most) {
  const cv = document.createElement('canvas'), c = cv.getContext('2d'), font = s => `400 ${s}px ${getComputedStyle(document.body).fontFamily}`; c.font = font(size); const long = c.measureText(text).width; size *= Math.min(1, most / long);
  const W = cv.W = Math.ceil(Math.min(long, most)) + 8, H = cv.H = Math.ceil(size * 1.2) + 4, y = size * 0.92 + 2; cv.width = Math.round(W * k); cv.height = Math.round(H * k); c.scale(k, k); c.font = font(size); c.lineJoin = c.lineCap = 'round'; c.fillStyle = c.strokeStyle = ink;
  let seed = 9; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, off = a => (rnd() - 0.5) * a;
  c.globalAlpha = 0.6; c.fillText(text, 4, y); c.globalCompositeOperation = 'source-atop'; for (let x = -H; x < W + H; x += 1.5) { c.globalAlpha = 0.3 + rnd() * 0.5; c.lineWidth = 0.7 + rnd() * 0.5; c.beginPath(); c.moveTo(x + off(0.6), H); c.lineTo(x + H * 0.62 + off(0.6), 0); c.stroke(); }
  c.globalCompositeOperation = 'source-over'; for (const [w, a] of [[0.8, 0.8], [0.45, 0.6]]) { c.globalAlpha = a; c.lineWidth = w; c.strokeText(text, 4 + off(0.5), y + off(0.5)); }
  c.globalCompositeOperation = 'destination-out'; for (let i = W * H * 0.55; i > 0; i--) { c.globalAlpha = 0.25 + rnd() * 0.6; const s = 0.14 + rnd() * rnd() * 0.42; c.fillRect(rnd() * W, rnd() * H, s * (1 + rnd()), s); }
  return cv;
}

// a dashed line across the wall with a star at its left end, in chalk. `full`: the star is filled and the line is drawn through
export function chalkline(w, ink, k, full = false) {
  const H = 18, cv = document.createElement('canvas'), c = cv.getContext('2d'), y = H / 2; cv.width = Math.round(w * k); cv.height = Math.round(H * k); c.scale(k, k); c.lineCap = c.lineJoin = 'round'; c.strokeStyle = c.fillStyle = ink; let seed = 5; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, off = a => (rnd() - 0.5) * a;
  const star = r => { c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5 - 0.08, q = i % 2 ? r * 0.52 : r; c.lineTo(10 + Math.cos(a) * q + off(0.3), y + 0.4 + Math.sin(a) * q + off(0.3)); } c.closePath(); };
  c.globalAlpha = 0.9; c.lineWidth = 1.7; star(6.4); if (full) c.fill(); c.stroke();
  for (let x = 22; x < w - 4; x += 11) { c.lineWidth = 1.9 + off(0.4); c.beginPath(); c.moveTo(x, y + off(0.7)); c.lineTo(Math.min(w - 3, x + (full ? 11 : 6.5)), y + off(0.7)); c.stroke(); }
  c.globalCompositeOperation = 'destination-out'; for (let i = w * 5; i > 0; i--) { c.globalAlpha = 0.25 + rnd() * 0.6; const s = 0.14 + rnd() * rnd() * 0.42; c.fillRect(rnd() * w, rnd() * H, s * (1 + rnd()), s); }
  cv.className = 'art'; cv.style.setProperty('--w', w); cv.style.setProperty('--h', H); return cv;
}

// an arrow up the wall, in chalk, in two pieces so that it can grow: the shaft, `h` long and with a foot if it stands on the table, and the head
export function arrowUp(h, ink, k, foot) {
  const piece = (W, H, draw) => { const cv = document.createElement('canvas'), c = cv.getContext('2d'); cv.width = Math.round(W * k); cv.height = Math.round(H * k); c.scale(k, k); c.lineCap = c.lineJoin = 'round'; c.strokeStyle = ink; c.lineWidth = 1.5; c.globalAlpha = 0.95; let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, off = a => (rnd() - 0.5) * a; c.beginPath(); draw(c, off); c.stroke();
    c.globalCompositeOperation = 'destination-out'; for (let i = W * H * 0.3; i > 0; i--) { c.globalAlpha = 0.2 + rnd() * 0.5; const s = 0.14 + rnd() * rnd() * 0.4; c.fillRect(rnd() * W, rnd() * H, s * (1 + rnd()), s); } cv.className = 'art'; cv.style.setProperty('--w', W); cv.style.setProperty('--h', H); return cv; };
  return [piece(14, h, (c, off) => { c.moveTo(7, h - 1.5); for (let y = h - 9; y > 0; y -= 8) c.lineTo(7 + off(0.7), y); c.lineTo(7, 0); if (foot) { c.moveTo(2, h - 1.5 + off(0.6)); c.lineTo(12, h - 1.5 + off(0.6)); } }), piece(14, 10, (c, off) => { c.moveTo(2.2 + off(0.5), 8); c.lineTo(7, 1.6); c.lineTo(11.8 + off(0.5), 8); })];
}

// The height beside the arrow, written by hand with one thin line, as thick as the arrow. Every sign is a path 10 high: its width, then how it is drawn
const HAND = {
  0: [6, 'M3.4 .3C1.2 .3 .3 2.8 .3 5.2C.3 8 1.3 9.8 3.1 9.8C5 9.8 5.8 7.4 5.8 4.8C5.8 2.2 5 .4 3.1 .3'], 1: [3, 'M.4 2.4L2.3 .3L2.1 9.8'], 2: [5.8, 'M.5 2.4C.8 1 1.8 .3 3 .3C4.5 .3 5.4 1.3 5.2 2.8C5 4.9 2 7.2 .3 9.6L5.7 9.3'],
  3: [5.4, 'M.6 1.2C2 .1 4.7 0 4.9 2C5 3.8 3.3 4.5 2 4.6C3.9 4.6 5.3 5.5 5.2 7.2C5 9.6 2 10.4 .3 8.8'], 4: [5.8, 'M3.5 .3L.3 6.5L5.7 6.3M4.3 3.9L4.1 9.8'], 5: [5.6, 'M5 .4L1.3 .5L.8 4.5C2.4 3.6 5.3 3.9 5.3 6.7C5.3 9.7 2 10.4 .3 8.8'],
  6: [5.6, 'M4.6 .3C2 1.5 .3 4.2 .3 6.7C.3 8.7 1.4 9.8 2.9 9.8C4.4 9.8 5.4 8.7 5.4 7.2C5.4 5.6 4.4 4.7 3.1 4.7C1.8 4.7 .7 5.6 .4 6.8'], 7: [5.4, 'M.3 .7L5.2 .4C3.8 3 2.6 6.2 2 9.8'],
  8: [5.6, 'M4.8 1.6C4.1 .2 1 0 .9 2.2C.8 4.5 5.4 4.7 5.3 7.4C5.2 10.4 .4 10.5 .4 7.6C.4 5.2 4.8 4.4 4.9 2.1'], 9: [5.4, 'M5 2.7C4.9 1.2 4 .3 2.8 .3C1.3 .3 .3 1.4 .3 2.9C.3 4.4 1.3 5.3 2.5 5.3C3.9 5.3 4.9 4.2 5 2.7C5.2 5.4 4.8 7.8 4.1 9.8'],
  m: [8, 'M.5 4.2L.4 9.8M.5 6.2C1.2 4.6 3.9 3.2 4.1 6.2L4 9.8M4.1 6.3C4.9 4.4 7.6 3.4 7.6 6.3C7.6 7.6 7.4 8.8 7.8 9.7'], 'м': [7.6, 'M.3 9.8C1 9.4 1.4 7 1.8 4.3L3.8 8.8L5.9 4.3L7 9.8'],
};
export function jot(text, size, ink, k) {
  const f = size / 10, signs = [...text].map(s => HAND[s]).filter(Boolean), W = signs.reduce((n, s) => n + (s[0] + 1.9) * f, 0) - 1.9 * f + 3, H = size + 3, cv = document.createElement('canvas'), c = cv.getContext('2d');
  cv.width = Math.ceil(W * k); cv.height = Math.ceil(H * k); c.scale(k, k); c.translate(1.5, 1.5); c.scale(f, f); c.lineCap = c.lineJoin = 'round'; c.strokeStyle = ink; c.lineWidth = 1.3 / f; c.globalAlpha = 0.95;
  for (const [w, d] of signs) { c.stroke(new Path2D(d)); c.translate(w + 1.9, 0); } cv.className = 'art'; cv.style.setProperty('--w', W); cv.style.setProperty('--h', H); return cv;
}
