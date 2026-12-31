// Small synthesised sounds: nothing to download.
import { store } from './store.js';
import { playBar, room, band as instruments, BAR } from './music.js';
import * as fan from './fanfare.js';
let ctx, out, awake = false, stage = null, song = null;      // awake: from the first tap on, before which no browser lets a page be heard
// song: how loud the music is, once its instruments are ready
export const sound = {
  on: store.get('balancestuff.sound') !== '0',
  // the audio system and the instruments take a slow phone a good part of a second, so they are made behind the loading screen, not in the middle of the first tap
  prepare() { if (!ctx) { ctx = new (window.AudioContext || window.webkitAudioContext)(); out = ctx.createGain(); out.gain.value = 0.5; out.connect(ctx.destination); stage = fan.hall(ctx, out); this.tune(); } },
  wake() { this.prepare(); awake = true; if (ctx.state === 'suspended' && !this.held) ctx.resume(); },
  // silence while a video plays, and back again
  held: false, hold(on) { this.held = on; if (awake) on || document.hidden ? ctx.suspend() : ctx.resume(); },
  toggle() { this.on = !this.on; store.set('balancestuff.sound', this.on ? '1' : '0'); return this.on; },
  // background music: bars are booked a little ahead on the audio clock, so it keeps time and pauses with the sound
  music: store.get('balancestuff.music') !== '0',
  tune() {
    const gain = ctx.createGain(), at = room(ctx, gain); gain.gain.value = 0.0001; gain.connect(ctx.destination); let kit, bar = 0, next = 0;
    instruments(ctx.sampleRate).then(k => { kit = k; }, () => {});      // without them the game is just quiet
    setInterval(() => { if (!kit || !awake || ctx.state !== 'running') return; if (!song) { song = gain.gain; this.fade(2.5); } if (next < ctx.currentTime) next = ctx.currentTime + 0.1; while (next < ctx.currentTime + 1.2) { if (this.music) playBar(ctx, at, kit, bar, next); bar = this.music ? bar + 1 : 0; next += BAR; } }, 300);
  },
  fade(sec) { if (!song) return; song.cancelScheduledValues(ctx.currentTime); song.setTargetAtTime(this.music ? 0.4 : 0, ctx.currentTime, sec / 3); },
  toggleMusic() { this.music = !this.music; store.set('balancestuff.music', this.music ? '1' : '0'); if (ctx) this.fade(0.5); return this.music; },
  tone(f, to, len, vol = 0.25, type = 'sine', at = 0) {
    if (!this.on || !awake) return;
    const t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + len);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g).connect(out); o.start(t); o.stop(t + len + 0.02);
  },
  noise(len, freq, vol = 0.3, at = 0) {
    if (!this.on || !awake) return;
    const t = ctx.currentTime + at, n = Math.ceil(ctx.sampleRate * len), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2;
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = b; f.type = 'lowpass'; f.frequency.value = freq; g.gain.value = vol; s.connect(f).connect(g).connect(out); s.start(t);
  },
  // an object meets another or the bench: v from 0 to 1, big ones sound deeper
  thud(v, size = 1) { const f = 230 / Math.sqrt(size + 0.4); this.tone(f, f * 0.45, 0.13, 0.12 + 0.36 * v); this.noise(0.09, 700 + 900 * v, 0.12 + 0.4 * v); },
  // a knife through a melon: a swish, a knock on the board, and a little juice
  slice() { this.noise(0.09, 6500, 0.22); this.tone(1500, 500, 0.06, 0.05); this.tone(330, 120, 0.1, 0.3, 'sine', 0.07); this.noise(0.12, 1300, 0.35, 0.07); },
  // jam: a soft wet splat as it takes hold, and a small pop as it lets go
  splat() { this.noise(0.16, 620, 0.5); this.tone(260, 90, 0.14, 0.2); this.tone(150, 330, 0.09, 0.09, 'sine', 0.05); },
  unstick() { this.tone(170, 520, 0.09, 0.16); this.noise(0.05, 1400, 0.12, 0.03); },
  // everything else is a small piece of music from fanfare.js: play('put', 3)
  play(name, ...how) { if (this.on && awake) fan[name](stage ??= fan.hall(ctx, out), ctx.currentTime + 0.004, ...how); },
  press() { this.play('press'); },
  // word: when the big word starts, how many letters it has and how far apart they are
  win(word, letters, gap) { this.duck(2.6); this.play('cheer', word, letters, gap); },
  reveal() { this.duck(2.6); this.play('reveal'); }, gift() { this.duck(1.5); this.play('gift'); },
  // while the ring closes: `sec` of music that climbs. stop() breaks it off
  climb(sec) { if (!this.on || !awake) return { stop() {} }; this.duck(sec, 0.04); const end = fan.climb(stage ??= fan.hall(ctx, out), ctx.currentTime + 0.004, sec); return { stop: () => { end(ctx.currentTime); this.fade(1); } }; },
  // the tune steps back for a moment, and returns slowly
  duck(sec, to = 0.13) { if (!song || !this.music || !this.on) return; const g = song, now = ctx.currentTime; g.cancelScheduledValues(now); g.setTargetAtTime(to, now, 0.07); g.setTargetAtTime(0.4, now + sec, 0.5); },
};
// quiet while the page is in the background
document.addEventListener('visibilitychange', () => { if (awake) document.hidden || sound.held ? ctx.suspend() : ctx.resume(); });
