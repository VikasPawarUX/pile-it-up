// Buttons, cards and notes: cut paper, drawn on small canvases, with tape where it hangs on the wall. Icons are small vector pictures.
// Sizes are in the layout's own units; `scale.k` is how many real pixels one of them has.
export const scale = { k: 2 };
export const INK = '#4c3f4e';
const sized = (e, w, h) => { e.classList.add('art'); e.style.setProperty('--w', w); e.style.setProperty('--h', h); return e; };
export const PAD = 8; const rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), blend = (a, b, t) => { const p = rgb(a), q = rgb(b); return `rgb(${p.map((v, i) => Math.round(v + (q[i] - v) * t)).join()})`; };
const dice = n => { let s = (n * 7919 + 13) % 2147483647; return () => (s = s * 16807 % 2147483647) / 2147483647; };
// a sheet cut by hand: straight, but never quite. `torn` leaves its lower edge ragged; r rounds its corners
function outline(w, h, r, rough, torn, rnd) {
  const P = [], side = (x0, y0, x1, y1, ragged) => { const l = Math.hypot(x1 - x0, y1 - y0), n = Math.max(2, Math.round(l / (ragged ? 2.6 : 13))), nx = (y1 - y0) / l, ny = -(x1 - x0) / l; for (let i = 0; i <= n; i++) { const t = i / n, d = ragged ? -rnd() * 2.6 : (rnd() - 0.5) * rough; P.push([x0 + (x1 - x0) * t + nx * d, y0 + (y1 - y0) * t + ny * d]); } };
  const bend = (cx, cy, a) => { if (r > 2) for (let i = 1; i < 8; i++) { const t = a + i / 8 * Math.PI / 2; P.push([cx + Math.cos(t) * r, cy + Math.sin(t) * r]); } };
  side(r, 0, w - r, 0); bend(w - r, r, -Math.PI / 2); side(w, r, w, h - r); bend(w - r, h - r, 0); side(w - r, h, r, h, torn); bend(r, h - r, Math.PI / 2); side(0, h - r, 0, r); bend(r, r, Math.PI); return P;
}
const TAPE = 'rgba(255,214,92,.88)';
// tape: 'top' one strip in the middle, 'ends' one at either end, 'corners' two upper corners. under: a second sheet below, a little askew. lines: ruled like a page from a notebook
export function sheet(w, h, { ink = '#fffefa', r = 1.2, rough = 0.9, torn = false, tape = '', strips = TAPE, under = '', lines = false, grid = false, soft = false, mark = '', seed = 1 } = {}) {
  const k = scale.k, cv = document.createElement('canvas'), c = cv.getContext('2d'), rnd = dice(seed + w * 3 + h * 5), W = w + PAD * 2, H = h + PAD * 2; cv.width = Math.round(W * k); cv.height = Math.round(H * k); c.scale(cv.width / W, cv.height / H); c.translate(PAD, PAD); c.lineJoin = c.lineCap = 'round';
  const trace = P => { c.beginPath(); P.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); }, shade = (a, blur, y) => { c.shadowColor = `rgba(140,84,36,${a})`; c.shadowBlur = blur * k; c.shadowOffsetX = y * 0.35 * k; c.shadowOffsetY = y * k; };
  const page = (P, color, plain) => { trace(P); c.fillStyle = color; c.save(); shade(soft ? 0.34 : 0.3, soft ? 4.6 : 3.4, soft ? 2.3 : 1.7); c.fill(); shade(0.24, 0.7, 0.5); c.fill(); c.restore(); if (plain) return; c.save(); c.clip();
    const g = c.createLinearGradient(0, 0, Math.min(w, h) * 0.3, h); g.addColorStop(0, 'rgba(255,255,255,.28)'); g.addColorStop(0.45, 'rgba(255,255,255,0)'); g.addColorStop(1, grid ? 'rgba(214,170,90,.05)' : 'rgba(255,170,80,.06)'); c.fillStyle = g; c.fillRect(-4, -4, w + 8, h + 8);
    if (lines) { c.lineWidth = 0.5; c.strokeStyle = 'rgba(96,140,190,.24)'; for (let y = 27; y < h - 3; y += 11) { c.beginPath(); c.moveTo(-2, y); c.lineTo(w + 2, y); c.stroke(); } c.strokeStyle = 'rgba(226,96,92,.3)'; c.beginPath(); c.moveTo(11, -2); c.lineTo(11, h + 2); c.stroke(); }
    // graph paper: small squares, every fifth line stronger, centred on the sheet
    if (grid) for (const [size, line] of [[w, i => [i, -3, i, h + 3]], [h, i => [-3, i, w + 3, i]]]) for (let j = -Math.ceil(size / 12); j * 6 < size / 2 + 6; j++) { const at = size / 2 + j * 6; if (at < 0 || at > size) continue; const [x0, y0, x1, y1] = line(at); c.lineWidth = j % 5 ? 0.35 : 0.55; c.strokeStyle = j % 5 ? 'rgba(92,158,190,.26)' : 'rgba(80,146,184,.42)'; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); }
    // the fibres of the paper
    c.lineWidth = 0.28; for (let i = soft ? 0 : w * h / 60; i > 0; i--) { const x = rnd() * w, y = rnd() * h, a = rnd() * 6.3, l = 0.5 + rnd() * 2.2; c.strokeStyle = rnd() > 0.5 ? 'rgba(255,255,255,.2)' : 'rgba(96,66,50,.075)'; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(a) * l, y + Math.sin(a) * l, x + Math.cos(a + 0.7) * l * 1.6, y + Math.sin(a + 0.7) * l * 1.6); c.stroke(); }
    trace(P); c.lineWidth = 0.9; c.strokeStyle = 'rgba(255,255,255,.5)'; c.stroke(); c.restore(); };
  if (under) { c.save(); c.translate(w / 2, h / 2); c.rotate(-1.6 / Math.max(60, w) * 1.4); c.translate(-w / 2, -h / 2 + 1.6); page(outline(w, h, r, rough, false, rnd), under); c.restore(); }
  if (torn) { c.save(); c.translate(0, 1); page(outline(w, h, r, rough, true, rnd), '#fffdf8', true); c.restore(); } page(outline(w, h, r, rough, torn, rnd), ink);
  // this one is chosen: a green line along its own edge, so that it keeps its shape
  if (mark) { const d = 1.5; c.save(); c.translate(-d, -d); trace(outline(w + d * 2, h + d * 2, r + d, 0.5, false, rnd)); c.strokeStyle = mark; c.lineWidth = 3; c.stroke(); c.restore(); }
  const strip = (x, y, a, l = 17, t = 6.4) => { c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); const n = 4; c.moveTo(-l / 2, -t / 2); c.lineTo(l / 2, -t / 2); for (let i = 1; i <= n * 2; i++) c.lineTo(l / 2 - (i % 2) * 0.9, -t / 2 + i * t / n / 2); for (let i = n * 2; i >= 0; i--) c.lineTo(-l / 2 + (i % 2) * 0.9, -t / 2 + i * t / n / 2); c.closePath(); c.fillStyle = strips; c.save(); shade(0.18, 0.9, 0.4); c.fill(); c.restore(); c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 0.5; for (const q of [-0.3, 0.12]) { c.beginPath(); c.moveTo(-l / 2 + 2, q * t); c.lineTo(l / 2 - 2, q * t - 0.3); c.stroke(); } c.restore(); };
  if (tape === 'top') strip(w / 2 + (seed % 3 - 1) * 3, -0.6, (seed % 2 ? 1 : -1) * 0.05); if (tape === 'ends') { strip(0.5, h / 2 - 1, 1.35, 14, 5.6); strip(w - 0.5, h / 2, 1.72, 14, 5.6); } if (tape === 'corners') { strip(2.5, 2.5, -0.75); strip(w - 2.5, 2.5, 0.75); }
  sized(cv, W, H); cv.classList.add('sheet'); return cv;
}
const SKIN = { green: ['#5cc94a', '#36982f'], amber: ['#ffbe3b', '#e8931c'], red: ['#ff6f5c', '#d64a3c'], grey: ['#d3cfd6', '#aaa5b0'] };
// a button: a strip of coloured paper on a darker one
export const pill = (w, h, skin = 'green', more = {}) => sheet(w, h, { ink: SKIN[skin][0], under: SKIN[skin][1], r: 3, seed: 5, ...more });
// the one button that matters most: a stack of card, thick enough to push down. Three layers, then the face with whatever it says; css moves the face
export function stack(w, h, ...says) {
  const face = document.createElement('div'), layers = [['#1f6b22', 8], ['#2f8f2c', 5.4], ['#3fab37', 2.8]].map(([ink, y], i) => { const s = sheet(w, h, { ink, r: 4, seed: 7 + i }); s.style.translate = `0 calc(var(--px) * ${y})`; return s; }); face.className = 'face plate'; face.append(sheet(w, h, { ink: '#5fd24b', r: 4, seed: 5 }), ...says); return [...layers, face];
}
export const card = (w, h, more) => sheet(w, h, more);
// a paper seal with a tick cut out of white paper, like the one that is stamped over a pile that stands
export function seal() { const e = document.createElement('span'); e.className = 'seal plate'; e.append(sheet(42, 42, { r: 20.9, rough: 0.5, seed: 2 }), sheet(35, 35, { ink: '#5cc24a', under: '#36962c', r: 17.4, rough: 0.5, seed: 4 }), svg(24, 24, '<path d="M2.600 12.700 6.200 8.700 10.400 13 18.800 3.500 22 6.800 10.500 20.300z" fill="#1d5c1a" opacity=".28" transform="translate(.3 1.200)"/><path d="M2.600 12.700 6.200 8.700 10.400 13 18.800 3.500 22 6.800 10.500 20.300z" fill="#fffdf6"/>')); return e; }
export const toggle = on => { const e = document.createElement('span'); e.className = 'flip'; sized(e, 30, 16); const a = sheet(30, 15, { ink: SKIN[on ? 'green' : 'grey'][0], r: 6.5, rough: 0.4 }), b = sheet(12, 12, { r: 5.4, rough: 0.4 }); a.style.left = `calc(var(--px) * ${-PAD})`; b.style.left = `calc(var(--px) * ${(on ? 16 : 2) - PAD})`; a.style.top = `calc(var(--px) * ${-PAD})`; b.style.top = `calc(var(--px) * ${1.5 - PAD})`; e.append(a, b); return e; };
const svg = (n, h, inner, box = `0 0 ${n} ${h}`) => { const e = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); e.setAttribute('viewBox', box); e.setAttribute('aria-hidden', 'true'); e.innerHTML = inner; return sized(e, n, h); };
const line = (d, w = 2.6, ink = INK) => `<path d="${d}" fill="none" stroke="${ink}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const ICONS = {
  home: `<path d="M7.5 1.6 14 7.4H12.3V13a1 1 0 0 1-1 1H9.2V10H5.8v4H3.7a1 1 0 0 1-1-1V7.4H1z" fill="${INK}" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/>`,
  redo: line('M12.4 8.2A5 5 0 1 1 10.6 4', 2.4) + `<path d="M8.3 5.9 13 6.6 12.6 1.6z" fill="${INK}" stroke="${INK}" stroke-width="1" stroke-linejoin="round"/>`,
  camera: `<path d="M5.100 3.500 6 2.100h3l.9 1.400h2.300a1.500 1.500 0 0 1 1.500 1.500v6.200a1.500 1.500 0 0 1-1.500 1.500H2.800a1.500 1.500 0 0 1-1.500-1.500V5a1.500 1.500 0 0 1 1.500-1.500z" fill="${INK}" stroke="${INK}" stroke-width=".8" stroke-linejoin="round"/><circle cx="7.500" cy="8" r="3" fill="#fffaf0"/><circle class="lens" cx="7.500" cy="8" r="1.600" fill="#55b4f5"/><circle cx="12" cy="5.400" r=".7" fill="#ffd65c"/>`,
  prev: line('M9.600 2.800 4.800 7.500l4.800 4.700', 2.8), next: line('M5.400 2.800l4.800 4.700-4.800 4.700', 2.8),
  close: line('M3.6 3.6 11.4 11.4M11.4 3.6 3.6 11.4', 2.8),
  cog: `<g fill="${INK}">${[0, 45, 90, 135].map(a => `<rect x="5.9" y=".6" width="3.2" height="13.8" rx="1.3" transform="rotate(${a} 7.5 7.5)"/>`).join('')}<circle cx="7.5" cy="7.5" r="5"/></g><circle cx="7.5" cy="7.5" r="2.2" fill="#fffaf0"/>`,
  bin: `<g fill="none" stroke="#fff" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3.3 5.6 4 12.6a1.4 1.4 0 0 0 1.400 1.300h4.200a1.4 1.4 0 0 0 1.400-1.300l.7-7M6.200 7.800v3.600M8.800 7.800v3.600"/><path class="lid" d="M1.900 3.500h11.200M5.300 3.300V1.900a.8.8 0 0 1 .8-.8h2.800a.8.8 0 0 1 .8.8v1.400"/></g>`,
  trash: `<g fill="none" stroke="${INK}" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round"><path d="M3.300 5.600 4 12.600a1.400 1.400 0 0 0 1.400 1.300h4.200a1.400 1.400 0 0 0 1.400-1.300l.7-7M6.200 7.800v3.600M8.800 7.800v3.600"/><path class="lid" d="M1.900 3.500h11.200M5.300 3.300V1.900a.8.8 0 0 1 .8-.8h2.800a.8.8 0 0 1 .8.8v1.400"/></g>`,
  watch: `<path d="M7.500 1.200v2M5.600 1.200h3.800M11.900 3.900l.9-.9" fill="none" stroke="${INK}" stroke-width="1.700" stroke-linecap="round"/><circle cx="7.500" cy="8.700" r="5" fill="#fffdf6" stroke="${INK}" stroke-width="1.900"/><path d="M7.500 8.700V6M7.500 8.700l1.700 1" fill="none" stroke="#f0705e" stroke-width="1.500" stroke-linecap="round"/>`,
  tick: line('M2.5 8 6 12 13 2.6', 3, '#5aa746'),
};
export const icon = k => svg(15, 15, ICONS[k]);
// a toy tipping over under a bent arrow, for the button that turns. Not the plain circle of the restart button
export const tipping = n => svg(n, n, `<rect x="8.400" y="12.600" width="11.200" height="11.200" rx="2.800" transform="rotate(18 14 18.200)" fill="#fffaf0" stroke="${INK}" stroke-width="2.600"/><path d="M4.200 13.400C6 7.400 10.200 4.800 14.600 4.900c3.300.1 6 1.500 7.800 3.900" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><path d="M25.400 4.400v8h-8z" fill="${INK}" stroke="${INK}" stroke-width="1.600" stroke-linejoin="round"/>`, '0 0 28 28');
// a knife, for the button that cuts
export const knife = n => svg(n, n, '<path d="M4 23.500 20.500 4.500c5 2.500 5.500 8 1.500 12.500L16.500 23.500z" transform="rotate(8 14 14)" fill="#eef3f8" stroke="#4b3a4f" stroke-width="2.600" stroke-linejoin="round"/><path d="M12.500 20.500 7 27" stroke="#4b3a4f" stroke-width="7" stroke-linecap="round"/><path d="M12.500 20.500 7 27" stroke="#f0705e" stroke-width="3" stroke-linecap="round"/>', '0 0 30 30');
export const arrow = () => svg(18, 20, '<path d="M4 4.2v11.6L14.4 10z" fill="#fff" stroke="#fff" stroke-width="4" stroke-linejoin="round"/>');
// a page of a calendar, with a tick when today's is done, and a cup
export const calendar = done => svg(26, 25, `<rect x="1" y="4" width="24" height="20" rx="4.5" fill="#e4d3c4"/><rect x="1" y="3" width="24" height="19.4" rx="4.5" fill="#fffaf0"/><path d="M1 10V7.5A4.5 4.5 0 0 1 5.5 3h15A4.5 4.5 0 0 1 25 7.5V10z" fill="#f0705e"/><rect x="6" y=".6" width="3" height="5.4" rx="1.5" fill="${INK}"/><rect x="17" y=".6" width="3" height="5.4" rx="1.5" fill="${INK}"/>` + (done ? line('M8.5 16 11.8 19 17.8 13', 2.8, '#5cb04a') : [[7, 13.6], [13, 13.6], [19, 13.6], [7, 18.4], [13, 18.4]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="1.7" fill="${i === 2 ? '#f0705e' : '#d3c3c8'}"/>`).join('')));
export const padlock = () => svg(20, 23, '<path class="bow" d="M5.4 11V7.200a4.600 4.600 0 0 1 9.200 0V11" fill="none" stroke="#8d7f92" stroke-width="2.800" stroke-linecap="round"/><rect x="1.800" y="10.400" width="16.400" height="11.800" rx="3.200" fill="#d98a1c"/><rect x="1.800" y="9.400" width="16.400" height="11.400" rx="3.200" fill="#ffc13d"/><rect x="3.600" y="10.800" width="12.800" height="2" rx="1" fill="#fff" opacity=".4"/><circle cx="10" cy="14.600" r="1.700" fill="#6b4a2a"/><path d="M10 15v2.600" stroke="#6b4a2a" stroke-width="1.700" stroke-linecap="round"/>');
export const cup = () => svg(30, 26, `<g fill="none" stroke="#e0982c" stroke-width="2.6"><path d="M8 4.5H3.2c0 5 2 7.5 6 8M22 4.5h4.8c0 5-2 7.5-6 8"/></g><path d="M7 1.5h16c0 9-2.5 14-8 14s-8-5-8-14z" fill="#ffc544"/><path d="M9.3 3.5c.2 4 1 7 2.6 9" fill="none" stroke="#ffe9a8" stroke-width="2" stroke-linecap="round"/><rect x="13" y="14" width="4" height="6" fill="#e0982c"/><rect x="8" y="19" width="14" height="5.5" rx="2" fill="#f2ad38"/>`);

