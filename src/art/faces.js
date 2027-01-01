// Feelings. Eyes drawn with eye() in objects.js are noted down in `p.eyes`, and here they get their other looks, each a small mesh of its own that takes
// the place of the open ones: shut (for a blink), glad (when the pile stands) and afraid (when it wobbles). The thing itself never changes.
import { disc, stroke, arc } from './shapes.js';
const PI = Math.PI, INK = 0x3a2350, WHITE = 0xffffff;
export const LOOKS = ['open', 'shut', 'glad', 'afraid'];
// e: { x, z, r, to, at, light: pale eyes in a dark face, lid: [radius, colour, x, z] what covers an eye that is a ball }
function look(p, e, name) {
  const { x, z, r, to, light, lid } = e, ink = e.ink ?? (light ? WHITE : INK), on = (O, c) => p.on(O, c, { to }); p.z = e.at;
  if (name === 'afraid') {
    if (lid || light) { on(disc(r * (light ? 1.25 : 0.62), x, z, 16), light ? WHITE : INK); if (light) on(disc(r * 0.4, x, z, 10), INK); else on(disc(r * 0.2, x - r * 0.15, z - r * 0.18, 8), WHITE); }
    else if (e.ink) on(disc(r * 1.25, x, z, 16), ink);
    else { on(disc(r * 1.62, x, z, 18), INK); on(disc(r * 1.36, x, z, 18), WHITE); on(disc(r * 0.72, x, z, 14), INK); on(disc(r * 0.24, x - r * 0.2, z - r * 0.22, 8), WHITE); }
    // a brow goes up towards the other eye. One alone, on an animal seen from the side, would look angry: there are none there
    const near = p.eyes.find(q => q !== e && Math.abs(q.z - z) < 0.1 && Math.abs(q.x - x) < 1 && !(e.pair && q.pair !== e.pair)), s = near && Math.sign(near.x - x), w = lid ? lid[0] * 0.75 : r * 1.35, h = lid ? z - lid[0] * 1.02 : z - r * 2.25;
    if (near && !e.bare) on(stroke([[x - s * w, h + r * 0.45], [x + s * w, h - r * 0.45]], Math.max(0.05, r * 0.5)), ink); return;
  }
  if (lid) on(disc(lid[0], lid[2], lid[3], 22), lid[1]);
  const R = r * 1.3, w = Math.max(0.045, r * 0.55); on(name === 'glad' ? arc(R, PI + 0.2, 2 * PI - 0.2, w, x, z + r * 0.55) : arc(R, 0.35, PI - 0.35, w, x, z - r * 0.45), ink);
}
// the lists of paint for every look but the open one: { shut, glad, afraid }
export function looks(p) {
  const all = p.front, z = p.z, out = {}; for (const name of LOOKS.slice(1)) { p.front = []; for (const e of p.eyes) look(p, e, name); out[name] = p.front; } p.front = all; p.z = z; return out;
}
// what stands in the game: the body, and for a thing with a face its eyes as children of it, one for each look. Only the open ones show at first
export function bodyOf(p) {
  if (!p.eyes.length) return p.build()[0];
  const sets = { open: p.front.filter(e => e.eye), ...looks(p) }, body = p.mesh(p.front.filter(e => !e.eye)); for (const name of LOOKS) { const m = p.mesh(sets[name], false); m.name = name; m.visible = name === 'open'; body.add(m); } return body;
}
