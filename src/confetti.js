// Paper confetti over the whole screen: a burst out of the pile, and two poppers in the lower corners a moment later. Squares, dots, stars and long curling
// strips; each tumbles, catches the light as it turns, and floats down from side to side. It lies above everything but the big word.
const TINTS = [['#ffcf33', '#e8a51c'], ['#ff6a5a', '#d94335'], ['#66cc52', '#419e33'], ['#55b4f5', '#2f86cf'], ['#a68cf2', '#7a5fd0'], ['#ff86ad', '#dd5684'], ['#fffaf2', '#ecd9cb']];
const canvas = document.getElementById('party'), ink = canvas.getContext('2d'), rnd = (a, b) => a + Math.random() * (b - a), any = l => l[Math.random() * l.length | 0];
const STAR = Array.from({ length: 10 }, (_, i) => { const r = i % 2 ? 0.27 : 0.6, a = i / 10 * 6.283 - 1.571; return [Math.cos(a) * r, Math.sin(a) * r]; });
let bits = [], W = 0, H = 0, clock = 0;
// x, y: the middle of the pile, in units of the layout
// `behind`: one more burst, out from behind the paper that hangs there, while what already flies goes on falling
export function celebrate(x, y, behind = false) {
  const px = parseFloat(document.body.style.getPropertyValue('--px')) || 2, k = Math.min(2, devicePixelRatio || 1); W = innerWidth / px; H = innerHeight / px; canvas.width = innerWidth * k; canvas.height = innerHeight * k; ink.setTransform(px * k, 0, 0, px * k, 0, 0); canvas.hidden = false; canvas.style.zIndex = behind ? 4 : ''; if (!behind) clock = 0;
  const n = Math.round(Math.min(150, Math.max(90, W * H / 900))), bit = (X, Y, way, push, wait) => {
    const near = Math.random(), kind = Math.random() < 0.1 ? 'strip' : any(['square', 'square', 'slip', 'slip', 'dot', 'star']);
    return { kind, x: X, y: Y, u: Math.cos(way) * push, v: Math.sin(way) * push, wait, s: 3.4 + near * 4.4, tint: any(TINTS), a: rnd(0, 6.3), spin: rnd(4, 9) * any([-1, 1]), r: rnd(0, 6.3), turn: rnd(-1.6, 1.6), way: rnd(0, 6.3), sway: rnd(10, 26), beat: rnd(2, 3.4), fall: 44 + near * 46 };
  };
  const flying = behind ? bits : [];
  bits = [...flying, ...Array.from({ length: n }, () => bit(x + rnd(-14, 14), y + rnd(-14, 14), rnd(0, 6.283), Math.sqrt(rnd(0.03, 1)) * H * 2.5, 0)),
    ...Array.from({ length: n }, (_, i) => { const left = i % 2; return bit(left ? -4 : W + 4, H * 0.9, left ? rnd(-1.45, -0.5) : -Math.PI + rnd(0.5, 1.45), rnd(0.9, 4.2) * H, rnd(0.12, 0.3)); })].sort((a, b) => a.s - b.s);
  for (const b of bits) if (!b.wait && !flying.includes(b)) b.v -= H * 0.7;
}
export function clear() { bits = []; canvas.hidden = true; }
function strip(b) {
  // a curl of paper: short pieces, light where they face us and dark where they turn away
  const L = b.s * 0.62, N = 9; for (let i = 0; i < N; i++) { const p = clock * 5 + b.way + i * 0.75, x0 = Math.sin(p) * b.s * 0.5, x1 = Math.sin(p + 0.75) * b.s * 0.5, y = (i - N / 2) * L; ink.fillStyle = b.tint[Math.cos(p + 0.37) > 0 ? 0 : 1]; ink.beginPath(); ink.moveTo(x0 - 1.3, y); ink.lineTo(x0 + 1.3, y); ink.lineTo(x1 + 1.3, y + L + 0.15); ink.lineTo(x1 - 1.3, y + L + 0.15); ink.fill(); }
}
export function flutter(dt) {
  if (!bits.length) return; clock += dt; ink.clearRect(0, 0, W, H);
  for (const b of bits) {
    if (b.wait > 0) { b.wait -= dt; continue; }
    const drag = Math.exp(-dt * 4.2); b.u *= drag; b.v = b.fall + (b.v - b.fall) * drag; const p = clock * b.beat + b.way; b.x += (b.u + Math.cos(p) * b.sway) * dt; b.y += (b.v - Math.abs(Math.cos(p)) * 12) * dt; b.a += b.spin * dt; b.r += b.turn * dt;
    ink.save(); ink.translate(b.x, b.y); ink.rotate(b.r + Math.sin(p) * 0.35);
    if (b.kind === 'strip') strip(b); else {
      const c = Math.cos(b.a); ink.scale(1, Math.max(0.12, Math.abs(c))); ink.fillStyle = b.tint[c > 0 ? 0 : 1]; ink.beginPath(); const s = b.s;
      if (b.kind === 'dot') ink.arc(0, 0, s * 0.44, 0, 7); else if (b.kind === 'star') { STAR.forEach(([x, y], i) => i ? ink.lineTo(x * s * 1.25, y * s * 1.25) : ink.moveTo(x * s * 1.25, y * s * 1.25)); } else if (b.kind === 'slip') ink.rect(-s * 0.25, -s * 0.65, s * 0.5, s * 1.3); else ink.rect(-s * 0.42, -s * 0.42, s * 0.84, s * 0.84);
      ink.fill(); if (c > 0.86) { ink.globalAlpha = (c - 0.86) * 4; ink.fillStyle = '#fff'; ink.fill(); }      // a glint as it faces us
    }
    ink.restore();
  }
  bits = bits.filter(b => b.y < H + 24); if (!bits.length) canvas.hidden = true;
}
