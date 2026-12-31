// The tune of Pile It Up!: sunny and on tiptoe, for a ukulele, a marimba, a flute and a plucked bass. Its theme rocks between two notes like a seesaw, then climbs.
// Nothing to download: the instruments are made once in memory (`band`), and every note then plays from there, which is lighter on a phone than live synths.
const BEAT = 60 / 100, SWING = 0.09, hz = m => 440 * 2 ** ((m - 69) / 12);
export const BAR = BEAT * 4;

// ---------- the song, in G: [bass, ...ukulele], one or two to a bar; the tune is [beat, note, length in beats] ----------
const G = [43, 62, 67, 71], GB = [47, 62, 67, 71], EM = [40, 64, 67, 71], C = [48, 60, 64, 67], CM = [48, 60, 63, 67], D = [50, 62, 66, 69], D7 = [50, 60, 66, 69], AM = [45, 60, 64, 69], E7 = [40, 62, 68, 71];
const saw = (a, b, ...rest) => [[0, a, .5], [.5, b, .5], [1, a, .5], [1.5, b, .5], ...rest];      // see-saw, see-saw
const THEME = { chords: [[G], [EM], [C], [D], [G], [EM], [AM, D7], [G]], tune: [saw(71, 74, [2, 79, 1.5]), saw(76, 71, [2, 74, 1.5]), saw(72, 76, [2, 79, 1], [3, 76, 1]), [[0, 74, 1.5], [2, 69, 1], [3, 74, .5]],
  saw(71, 74, [2, 79, 1.5]), saw(76, 79, [2, 83, 1.5]), [[0, 81, 1], [1, 76, .5], [1.5, 72, .5], [2, 74, .5], [2.5, 78, .5], [3, 81, .5]], [[0, 79, 2]]] };
const SKY = { chords: [[C], [GB], [AM], [G], [C], [CM], [G, E7], [AM, D7]], tune: [[[0, 76, 1.5], [1.5, 79, .5], [2, 84, 2]], [[0, 83, 1], [1, 79, .5], [1.5, 74, .5], [2, 79, 2]], [[0, 76, 1.5], [1.5, 72, .5], [2, 81, 2]], [[0, 79, 1], [1, 74, 2.5]],
  [[0, 76, 1.5], [1.5, 79, .5], [2, 84, 1], [3, 79, 1]], [[0, 79, 1.5], [1.5, 75, .5], [2, 72, 2]], [[0, 74, 1], [1, 79, 1], [2, 80, 1], [3, 83, 1]], [[0, 81, 1.5], [1.5, 79, .5], [2, 78, 2]]] };
const TIPTOE = { chords: [[G], [C], [G], [D], [EM], [C], [AM, D7], [G]], tune: [[[0, 79, .5], [1, 74, .5], [1.5, 71, .5]], [[0, 76, .5], [1, 72, .5], [1.5, 67, .5]], [[0, 79, .5], [1, 74, .5], [1.5, 71, .5], [2.5, 74, .5], [3, 79, .5]], [[0, 78, .5], [1, 74, .5], [2, 69, 1]],
  [[0, 79, .5], [1, 76, .5], [1.5, 71, .5]], [[0, 79, .5], [1, 76, .5], [1.5, 72, .5]], [[0, 81, .5], [.5, 79, .5], [1, 76, 1], [2, 78, .5], [2.5, 74, .5], [3, 69, 1]], [[0, 67, .5], [.5, 71, .5], [1, 74, .5], [1.5, 79, 1.5]]] };
// who plays what, eight bars at a time; drums: the bar they come in. Now and then nobody leads, so that the ear can rest: three minutes pass before it starts again
const PARTS = [{ of: THEME, lead: 'wood', drums: 4 }, { of: THEME, lead: 'wood', drums: 0, answer: true }, { of: SKY, lead: 'flute', drums: 0 }, { of: TIPTOE, lead: 'wood', drums: 0 }, { of: THEME, lead: 'flute', drums: 0, answer: true },
  { of: SKY, drums: 8, answer: true }, { of: TIPTOE, lead: 'uke', drums: 4 }, { of: SKY, lead: 'wood', drums: 0 }, { of: THEME, lead: 'wood', drums: 0, answer: true }, { of: TIPTOE, drums: 8, answer: true }];
export const LENGTH = PARTS.length * 8;

// ---------- the instruments: all in one recording, [start, note it was played at] ----------
const TAKES = { uke: [62, 67, 72, 77].map((m, i) => [i * 1.6, m]), wood: [67, 74, 81, 88].map((m, i) => [6.4 + i * 1.3, m]), flute: [72, 78, 84].map((m, i) => [11.6 + i * 2.4, m]), bass: [42, 48].map((m, i) => [18.8 + i * 1.8, m]), kick: [[22.6, 0]], snap: [[23, 0]], shaker: [[23.4, 0]], block: [[23.6, 0]] };
const FULL = { uke: 1.5, wood: 1.2, flute: 2.25, bass: 1.7 };
export function band(rate) {
  const Off = window.OfflineAudioContext || window.webkitOfflineAudioContext, ctx = new Off(1, Math.ceil(24 * rate), rate), hiss = ctx.createBuffer(1, Math.ceil(rate * 2.4), rate), d = hiss.getChannelData(0); let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 1073741823.5 - 1; for (let i = 0; i < d.length; i++) d[i] = rnd();
  const swell = (t, vol, soft, len) => { const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + soft); g.gain.exponentialRampToValueAtTime(vol * 0.001, t + len); g.gain.linearRampToValueAtTime(0, t + len + 0.01); g.connect(ctx.destination); return g; };
  const sine = (t, f, vol, len, soft = 0.004, to = f) => { const o = ctx.createOscillator(); o.frequency.setValueAtTime(f, t); if (to !== f) o.frequency.exponentialRampToValueAtTime(to, t + len * 0.4); o.connect(swell(t, vol, soft, len)); o.start(t); o.stop(t + len + 0.02); };
  const puff = (t, vol, len, type, f, soft = 0.002, q = 0.7) => { const s = ctx.createBufferSource(), b = ctx.createBiquadFilter(); s.buffer = hiss; b.type = type; b.frequency.value = f; b.Q.value = q; s.connect(b).connect(swell(t, vol, soft, len)); s.start(t); };
  for (const [t, m] of TAKES.wood) { const f = hz(m); for (const [k, v, l] of [[1, .6, 1.15], [3.93, .13, .3], [9.6, .04, .07]]) sine(t, f * k, v, l, 0.002); puff(t, .1, .02, 'bandpass', 1300); }
  // the flute holds its note, with a slow tremble that comes in late and some breath
  for (const [t, m] of TAKES.flute) { const f = hz(m), g = ctx.createGain(), wave = ctx.createOscillator(), deep = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.42, t + 0.07); g.gain.linearRampToValueAtTime(0.34, t + 0.4); g.gain.setValueAtTime(0.34, t + 2.1); g.gain.linearRampToValueAtTime(0, t + 2.35); g.connect(ctx.destination);
    wave.frequency.value = 5; deep.gain.setValueAtTime(0, t); deep.gain.linearRampToValueAtTime(f * 0.005, t + 0.9); wave.connect(deep); wave.start(t); wave.stop(t + 2.36); for (const [k, v] of [[1, 1], [2, .16], [3, .06]]) { const o = ctx.createOscillator(), a = ctx.createGain(); o.frequency.value = f * k; a.gain.value = v; deep.connect(o.frequency); o.connect(a).connect(g); o.start(t); o.stop(t + 2.36); } puff(t, .05, .14, 'bandpass', f * 2, 0.03); }
  for (const [t, m] of TAKES.bass) { const f = hz(m); for (const [k, v, l] of [[1, .55, 1.5], [2, .26, .8], [3, .13, .4], [4, .06, .2]]) sine(t, f * k, v, l, 0.006); puff(t, .08, .03, 'lowpass', 900); }
  sine(22.6, 120, .7, .24, 0.003, 50); puff(23, .5, .09, 'bandpass', 1900, 0.001, 2.2); puff(23.012, .3, .05, 'bandpass', 2700, 0.001, 2); puff(23.4, .3, .06, 'highpass', 6500, 0.014); sine(23.6, 1180, .4, .07, 0.001, 1080); sine(23.6, 1830, .16, .04, 0.001);
  return new Promise((ok, no) => {
    ctx.oncomplete = e => {
      // the strings of the ukulele: a burst of noise that runs round a loop as long as one swing, and loses its edge on the way. A loop is a whole number of samples and a half, so the note it really gives is written down
      const all = e.renderedBuffer.getChannelData(0); for (const take of TAKES.uke) { take[2] ??= take[1]; const P = Math.floor(rate / hz(take[2]) - 0.5), n = Math.floor(1.55 * rate), from = Math.floor(take[0] * rate), y = new Float32Array(n); take[1] = 69 + 12 * Math.log2(rate / (P + 0.5) / 440); let low = 0; for (let i = 0; i < P; i++) { low += (rnd() - low) * 0.42; y[i] = low; } const dull = y.slice(0, P), hand = Math.floor(P * 0.22); for (let i = 0; i < P; i++) y[i] = dull[i] - dull[(i + P - hand) % P]; let mean = 0; for (let i = 0; i < P; i++) mean += y[i] / P; for (let i = 0; i < P; i++) y[i] -= mean;
        for (let i = P; i < n; i++) y[i] = 0.4925 * (y[i - P] + (i > P ? y[i - P - 1] : 0)); let top = 0; for (const v of y) top = Math.max(top, Math.abs(v)); for (let i = 0; i < n; i++) all[from + i] += y[i] / top * 0.7 * Math.min(1, i / 60, (n - i) / 3000); }
      ok(e.renderedBuffer); };
    try { ctx.startRendering()?.catch?.(no); } catch (e) { no(e); } });
}

// ---------- playing ----------
// a little unevenness, the same every time: people never hit two notes alike
const loose = n => { const s = Math.sin(n * 127.1) * 43758.5; return s - Math.floor(s) - 0.5; };
// one bar of the song, `kit` being what `band` made
export function playBar(ctx, room, kit, n, t) {
  const at = b => t + (b % 1 === 0.5 ? b + SWING : b) * BEAT, i = n % LENGTH, part = PARTS[i >> 3], k = i % 8, chords = part.of.chords[k]; let count = i * 40;
  const play = (who, note, b, len, vol, side = 'mid') => {
    const u = loose(count++), take = TAKES[who].reduce((a, q) => Math.abs(q[1] - note) < Math.abs(a[1] - note) ? q : a), s = ctx.createBufferSource(), g = ctx.createGain(), speed = note ? 2 ** ((note - take[1]) / 12) : 1, full = (FULL[who] ?? 0.19) / speed, sec = Math.min(full, len * BEAT + (who === 'flute' ? 0.12 : 0.3)), off = Math.min(who === 'flute' ? 0.12 : 0.25, sec * 0.6), from = Math.max(ctx.currentTime, at(b) + u * 0.012 + 0.008);
    s.buffer = kit; s.playbackRate.value = speed; g.gain.setValueAtTime(vol * (1 + u * 0.24), from); g.gain.setValueAtTime(vol * (1 + u * 0.24), from + sec - off); g.gain.linearRampToValueAtTime(0, from + sec); s.connect(g).connect(room[side]); s.start(from, take[0], full * speed); s.stop(from + sec + 0.02);
  };
  // down over the strings, and up again: lighter, and only the upper ones
  const strum = (notes, b, vol, up) => (up ? [...notes].reverse().slice(0, 2) : notes).forEach((m, j) => play('uke', m, b + j * 0.028, up ? 0.45 : 0.9, vol, 'left'));
  chords.forEach(([bass, ...notes], c) => {
    const half = chords.length > 1, b0 = c * 2; strum(notes, b0, 0.2); strum(notes, b0 + 1.5, 0.13, true); if (!half) { strum(notes, 2.5, 0.12, true); strum(notes, 3, 0.16); if (k % 2) strum(notes, 3.5, 0.1, true); } else strum(notes, b0 + 1, 0.13);
    play('bass', bass, b0, half ? 1.3 : 1.1, 0.46); if (!half) { play('bass', bass > 46 ? bass - 5 : bass + 7, 2, 1, 0.36); if (k % 2) play('bass', bass, 3.5, 0.4, 0.24); }
  });
  if (part.lead) for (const [b, m, l] of part.of.tune[k]) play(part.lead, m, b, l, { wood: 0.4, flute: 0.27, uke: 0.34 }[part.lead], part.lead === 'flute' ? 'mid' : 'right');
  // a few high notes in the gaps
  if (part.answer && k % 2) chords.at(-1).slice(1).forEach((m, j) => play('wood', m + 24 > 90 ? m + 12 : m + 24, 2.5 + j * 0.5, 0.8, 0.12 - j * 0.02, 'left'));
  if (k >= part.drums) { play('kick', 0, 0, 1, 0.34); play('kick', 0, 2.5, 1, 0.2); play('snap', 0, 1, 1, 0.2); play('snap', 0, 3, 1, 0.24); for (let b = 0; b < 4; b += 0.5) play('shaker', 0, b, 1, b % 1 ? 0.15 : 0.08, 'right'); if (k % 4 === 3) { play('block', 0, 3, 1, 0.16, 'left'); play('block', 0, 3.5, 1, 0.2, 'left'); } }
}
// a room to play in: warm, with a faint echo, and somewhere for each player to sit
export function room(ctx, out) {
  const warm = ctx.createBiquadFilter(), echo = ctx.createDelay(1), back = ctx.createGain(), wet = ctx.createGain(), dull = ctx.createBiquadFilter(), seat = pan => { if (!ctx.createStereoPanner) return warm; const p = ctx.createStereoPanner(); p.pan.value = pan; p.connect(warm); return p; };
  warm.type = dull.type = 'lowpass'; warm.frequency.value = 6800; dull.frequency.value = 2000; echo.delayTime.value = BEAT * 0.75; back.gain.value = 0.28; wet.gain.value = 0.18;
  warm.connect(out); warm.connect(echo); echo.connect(dull); dull.connect(back).connect(echo); dull.connect(wet).connect(out); return { mid: warm, left: seat(-0.3), right: seat(0.3) };
}
