// What happens in the game, as small pieces of music: marimba, bells, air and soft thumps. All of it is in G like the background tune (src/music.js), which plays on underneath.
// Notes are booked on the audio clock, so they keep time even when a frame is late.
const hz = m => 440 * 2 ** ((m - 69) / 12), KEY = 79, STEPS = [0, 2, 4, 7, 9];          // five notes that sound well in any order
const step = i => 12 * Math.floor(i / 5) + STEPS[(i % 5 + 5) % 5];
// where it is played: a small bright hall, and a limiter so that everything together never crackles
export function hall(ctx, out) {
  const all = ctx.createGain(), limit = ctx.createDynamicsCompressor(), echo = ctx.createDelay(1), back = ctx.createGain(), dull = ctx.createBiquadFilter(), wet = ctx.createGain();
  limit.threshold.value = -9; limit.knee.value = 6; limit.ratio.value = 8; limit.attack.value = 0.002; limit.release.value = 0.12;
  echo.delayTime.value = 0.13; back.gain.value = 0.4; wet.gain.value = 0.24; dull.type = 'lowpass'; dull.frequency.value = 3200;
  all.connect(limit).connect(out); echo.connect(dull); dull.connect(back).connect(echo); dull.connect(wet).connect(all); return { ctx, all, echo };
}
const seat = (h, pan) => { if (!pan || !h.ctx.createStereoPanner) return h.all; const p = h.ctx.createStereoPanner(); p.pan.value = pan; p.connect(h.all); return p; };
const swell = (h, t, vol, soft, len) => { const g = h.ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + soft); g.gain.exponentialRampToValueAtTime(0.0001, t + len); return g; };
function sine(h, t, f, vol, len, { to = f, soft = 0.004, pan = 0, wet = false } = {}) {
  const o = h.ctx.createOscillator(), g = swell(h, t, vol, soft, len); o.frequency.setValueAtTime(f, t); if (to !== f) o.frequency.exponentialRampToValueAtTime(to, t + len * 0.6); o.connect(g).connect(seat(h, pan)); if (wet) g.connect(h.echo); o.start(t); o.stop(t + len + 0.02);
}
let hiss = null;
const noise = ctx => { if (hiss?.sampleRate !== ctx.sampleRate) { hiss = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); const d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } return hiss; };
function air(h, t, vol, len, type, f, { to = f, q = 0.7, soft = 0.003, pan = 0 } = {}) {
  const s = h.ctx.createBufferSource(), b = h.ctx.createBiquadFilter(), g = swell(h, t, vol, soft, len); s.buffer = noise(h.ctx); b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f, t); if (to !== f) b.frequency.exponentialRampToValueAtTime(to, t + len);
  s.connect(b).connect(g).connect(seat(h, pan)); s.start(t, Math.random() * 0.6); s.stop(t + len + 0.02);
}
// a wooden bar: round, with a clear front
function wood(h, t, m, vol, len = 0.6, pan = 0) { const f = hz(m); sine(h, t, f, vol, len, { soft: 0.002, pan, wet: true }); sine(h, t, f * 3.93, vol * 0.2, len * 0.22, { soft: 0.002, pan }); air(h, t, vol * 0.3, 0.016, 'bandpass', 1500, { soft: 0.001, pan }); }
function bell(h, t, m, vol, len = 1.2, pan = 0) { const f = hz(m); sine(h, t, f, vol, len, { soft: 0.002, pan, wet: true }); sine(h, t, f * 2.76, vol * 0.24, len * 0.35, { soft: 0.002, pan }); }
const thump = (h, t, vol, f = 130) => sine(h, t, f, vol, 0.22, { to: 52, soft: 0.002 });
const chord = (h, t, vol, len) => [-24, -12, -5, 0, 4].forEach((d, i) => wood(h, t + i * 0.012, KEY + d, vol, len, i * 0.2 - 0.4));

// ---------- in a level ----------
export const pick = (h, t) => { sine(h, t, 330, 0.26, 0.09, { to: 760, soft: 0.003 }); wood(h, t + 0.02, KEY - 5, 0.1, 0.25); };
// it is let go: every object that is up gives a higher note, so a growing pile plays a rising tune
export const put = (h, t, n) => { wood(h, t, KEY - 12 + step(n), 0.3, 0.7); bell(h, t + 0.03, KEY + step(n), 0.05, 0.6); };
export const back = (h, t) => { air(h, t, 0.16, 0.1, 'bandpass', 2600, { to: 1500 }); wood(h, t, KEY - 1, 0.13, 0.25); wood(h, t + 0.07, KEY - 5, 0.13, 0.3); };
export const refuse = (h, t) => { wood(h, t, KEY - 17, 0.3, 0.16); wood(h, t + 0.1, KEY - 20, 0.3, 0.24); };
export const fall = (h, t) => { sine(h, t, 988, 0.15, 0.55, { to: 247, soft: 0.02 }); thump(h, t + 0.46, 0.3); wood(h, t + 0.46, KEY - 24, 0.22, 0.2); };
export const turn = (h, t) => { air(h, t, 0.22, 0.02, 'bandpass', 2100, { q: 2, soft: 0.001 }); sine(h, t, 620, 0.09, 0.05, { to: 480 }); };
// how many notes climb() plays in each third; the ring (src/ring.js) jumps with every one of them
export const CLIMB = [4, 6, 8];
// while the ring closes: three chords that lean towards the big one, each a step louder and its notes closer together, over a rising breath and a heartbeat. Gives back what breaks it off
export function climb(room, t, sec) {
  const { ctx } = room, all = ctx.createGain(), echo = ctx.createGain(), h = { ctx, all, echo }, third = sec / 3; all.connect(room.all); echo.connect(room.echo);
  [[[52, 64, 67, 71], [64, 67, 71, 76]], [[48, 64, 67, 72], [67, 72, 76, 79, 76, 84]], [[50, 66, 69, 74], [69, 74, 78, 81, 78, 81, 86, 90]]].forEach(([pad, tune], c) => {
    const at = t + c * third, loud = 1 + c * 0.45; pad.forEach((m, i) => sine(h, at, hz(m), (i ? 0.035 : 0.09) * loud, third * 1.25, { soft: third * 0.45, pan: i ? i * 0.3 - 0.6 : 0 }));
    tune.forEach((m, i) => { const d = i / tune.length * third; wood(h, at + d, m, (0.12 + 0.05 * i / tune.length) * loud, 0.4, i % 2 ? 0.35 : -0.35); if (c === 2) bell(h, at + d, m + 12, 0.03 + i * 0.006, 0.4); });
    for (let b = 0; b < 2; b++) thump(h, at + b * third / 2, (0.16 + b * 0.03) * loud, 110);
  });
  air(h, t, 0.13, sec, 'bandpass', 500, { to: 5200, q: 0.9, soft: sec * 0.92 });
  return now => { for (const g of [all, echo]) { g.gain.setValueAtTime(1, now); g.gain.linearRampToValueAtTime(0, now + 0.14); } setTimeout(() => all.disconnect(), 400); };
}

// the pile has reached the chalk line; and a star is stamped on, each a step higher than the one before
export const line = (h, t) => { [0, 4, 7].forEach((d, i) => bell(h, t + i * 0.06, KEY + d, 0.1, 0.9, i * 0.3 - 0.3)); wood(h, t, KEY - 12, 0.16, 0.4); };
export const star = (h, t, n) => { const d = [0, 4, 7][n]; thump(h, t, 0.2, 170); wood(h, t, KEY + d, 0.24, 0.6); wood(h, t, KEY + d - 12, 0.16, 0.5); bell(h, t + 0.02, KEY + d + 12, 0.07 + n * 0.02, 0.9); };

// ---------- buttons and papers ----------
export const press = (h, t) => { air(h, t, 0.3, 0.022, 'bandpass', 1500, { q: 1.4, soft: 0.001 }); wood(h, t + 0.005, KEY - 5, 0.17, 0.2); wood(h, t + 0.06, KEY, 0.13, 0.25); };
export const browse = (h, t, n) => { air(h, t, 0.2, 0.1, 'bandpass', 1800, { to: 4200, soft: 0.02 }); wood(h, t + 0.03, KEY - 12 + step(n), 0.24, 0.45); wood(h, t + 0.1, KEY - 12 + step(n + 2), 0.15, 0.45); };
export const paper = (h, t, open) => { air(h, t, 0.24, 0.24, 'bandpass', open ? 900 : 3200, { to: open ? 3600 : 800, q: 0.8, soft: 0.07 }); if (open) thump(h, t + 0.2, 0.13, 180); };
export const flip = (h, t, on) => { air(h, t, 0.25, 0.018, 'bandpass', 2400, { q: 1.6, soft: 0.001 }); wood(h, t, KEY + (on ? -5 : 0), 0.16, 0.2); wood(h, t + 0.07, KEY + (on ? 0 : -5), 0.16, 0.25); };
export const crumple = (h, t) => { for (let i = 0; i < 11; i++) air(h, t + i * 0.034 + Math.random() * 0.02, 0.3 * (1 - i / 14), 0.03 + Math.random() * 0.03, 'bandpass', 1500 + Math.random() * 3000, { q: 1.1, soft: 0.002, pan: Math.random() - 0.5 }); thump(h, t + 0.42, 0.3); };
// a category opens: the key turns, the padlock springs open and drops, and two bells say come in
export const unlock = (h, t) => { air(h, t, 0.3, 0.016, 'highpass', 3800, { soft: 0.001 }); air(h, t + 0.16, 0.5, 0.03, 'bandpass', 2600, { q: 1.4, soft: 0.001 }); sine(h, t + 0.16, 320, 0.36, 0.08, { to: 140, soft: 0.002 }); [0, 4, 7, 12].forEach((d, i) => { wood(h, t + 0.22 + i * 0.07, KEY + d, 0.2, 0.5, i * 0.2 - 0.3); }); bell(h, t + 0.5, KEY + 12, 0.24, 1.3); bell(h, t + 0.62, KEY + 16, 0.13, 1.2); thump(h, t + 0.62, 0.3); };
export const start = (h, t) => [0, 4, 7, 12].forEach((d, i) => wood(h, t + 0.1 + i * 0.07, KEY - 12 + d, 0.13, 0.4, i * 0.2 - 0.3));

// ---------- the big moments ----------
// won. The tick is stamped and the poppers go; at `word` the letters of Balanced! hop in, `gap` apart, each with a note; the last one opens the chord, and as the word rocks to rest two notes rock with it
export function cheer(h, t, word, letters, gap) {
  air(h, t, 0.4, 0.06, 'bandpass', 1700, { soft: 0.001 }); thump(h, t, 0.55, 190); bell(h, t + 0.03, KEY + 7, 0.2, 0.7); bell(h, t + 0.1, KEY + 12, 0.22, 1);
  [[0.02, 0], [0.16, -0.6], [0.24, 0.6]].forEach(([d, pan]) => { air(h, t + d, 0.36, 0.07, 'bandpass', 1500, { q: 0.6, soft: 0.001, pan }); sine(h, t + d, 420, 0.24, 0.1, { to: 110, soft: 0.002, pan }); air(h, t + d + 0.02, 0.1, 0.3, 'highpass', 3600, { pan: pan * 0.6 }); });
  for (let i = 0; i < 14; i++) air(h, t + 0.5 + i * 0.09 + Math.random() * 0.05, 0.05 * (1 - i / 16), 0.03, 'highpass', 5200, { pan: Math.random() * 1.6 - 0.8 });
  for (let i = 0; i < letters; i++) wood(h, t + word + 0.1 + i * gap, KEY + step(i - letters + 5) - 5, 0.13 + 0.08 * i / letters, 0.4, i / letters * 1.1 - 0.55);
  const at = t + word + 0.14 + letters * gap; thump(h, at, 0.42); chord(h, at, 0.16, 1.5); bell(h, at + 0.04, KEY + 12, 0.24, 1.6);
  [[0.2, 7, -0.5], [0.46, 4, 0.5], [0.7, 7, -0.3], [0.92, 4, 0.3]].forEach(([d, m, pan], i) => wood(h, at + d, KEY + m, 0.13 - i * 0.022, 0.4, pan));
}
// something new to choose from: it whirls up, then an open chord with a glitter that slowly rains down
export function gift(h, t) {
  air(h, t, 0.2, 0.3, 'bandpass', 700, { to: 4200, q: 0.9, soft: 0.16 }); [0, 4, 7].forEach((d, i) => wood(h, t + 0.1 + i * 0.075, KEY - 12 + d, 0.2, 0.35, i * 0.3 - 0.3));
  const at = t + 0.34; thump(h, at, 0.32); [-12, -5, 0, 4].forEach((d, i) => wood(h, at + i * 0.01, KEY + d, 0.14, 1.1, i * 0.24 - 0.36)); [12, 7, 16, 19].forEach((d, i) => bell(h, at + 0.05 + i * 0.1, KEY + d, 0.13 - i * 0.02, 0.9, i % 2 ? 0.4 : -0.4));
}
// the photo at the end of a category: the shutter falls, the mirror comes back, and the flash rings
export function shutter(h, t) {
  air(h, t, 0.5, 0.03, 'bandpass', 2600, { q: 1.2, soft: 0.001 }); sine(h, t, 300, 0.22, 0.05, { to: 140, soft: 0.002 }); air(h, t + 0.085, 0.4, 0.04, 'bandpass', 1500, { q: 1.2, soft: 0.001 }); sine(h, t + 0.085, 220, 0.18, 0.06, { to: 110, soft: 0.002 });
  bell(h, t + 0.02, KEY + 24, 0.05, 0.9); air(h, t + 0.2, 0.12, 0.3, 'bandpass', 900, { to: 2600, q: 0.9, soft: 0.12 });
}
// a photo comes out of the camera with a small whirr, and later slips away into the gallery
export function eject(h, t) { air(h, t + 0.16, 0.13, 0.34, 'bandpass', 1300, { to: 2300, q: 3, soft: 0.05 }); wood(h, t + 0.5, KEY + 7, 0.13, 0.4); wood(h, t + 0.6, KEY + 12, 0.12, 0.5); }
export function keep(h, t) { air(h, t, 0.16, 0.2, 'bandpass', 1500, { to: 3600, q: 0.8, soft: 0.06 }); bell(h, t + 0.17, KEY + 19, 0.08, 0.6); }
// on to the next category: the photo is plucked off, the new colour rolls over the wall, and its sign lands with a run of notes up into an open chord
export function onward(h, t) {
  air(h, t, 0.26, 0.2, 'bandpass', 1200, { to: 4200, q: 0.8, soft: 0.05 }); air(h, t + 0.08, 0.22, 0.75, 'bandpass', 420, { to: 2600, q: 0.8, soft: 0.42 }); [0, 1, 2, 3, 4, 5].forEach(i => wood(h, t + 0.1 + i * 0.07, KEY - 12 + step(i), 0.13 + i * 0.016, 0.4, i * 0.2 - 0.5));
  const at = t + 0.62; thump(h, at, 0.45); chord(h, at, 0.13, 1.2); [12, 16, 19].forEach((d, i) => bell(h, at + 0.04 + i * 0.09, KEY + d, 0.13 - i * 0.025, 1, i * 0.5 - 0.5)); air(h, t + 1.55, 0.18, 0.22, 'bandpass', 1400, { to: 3800, q: 0.8, soft: 0.07 });
}
// a whole category done: three knocks, the theme of the tune once more, seesaw and climb, and the widest chord of all
export function reveal(h, t) {
  [[0, 71], [0.13, 74], [0.26, 71], [0.39, 74], [0.54, 79], [0.7, 83]].forEach(([d, m], i) => { wood(h, t + d, m, 0.24, 0.4, i % 2 ? 0.35 : -0.35); wood(h, t + d, m + 12, 0.06, 0.3); if (i % 2 === 0) thump(h, t + d, 0.3); });
  const at = t + 0.9; thump(h, at, 0.55); chord(h, at, 0.18, 1.9); [12, 16, 19, 24, 19, 28].forEach((d, i) => bell(h, at + 0.06 + i * 0.09, KEY + d, 0.17 - i * 0.022, 1.2, i % 2 ? 0.5 : -0.5));
}
