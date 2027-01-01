// In the page, on this computer only: builds finished towers again with real pointer events, and says what happened.
//   sh tools/plans.sh, then in the console at http://127.0.0.1:4190/?test:  (await import('/tools/replay.js')).replay()
// touch: with a finger. stop: leaves the tower as it stands after the given steps
import { HALVES } from '../src/themes.js';
export async function replay(list, touch = false, stop = false) {
  const plans = list ?? await (await fetch('/tools/plans.json')).json(), G = window.__balance, cv = document.getElementById('c'), S = G.S, out = [];
  const fire = (type, ax, ay) => cv.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerId: 7, pointerType: touch ? 'touch' : 'mouse', button: 0, clientX: ax * S.px, clientY: ay * S.px }));
  for (const { k, n, picks, steps, cut } of plans) {
    G.go(k, n, [...picks]); let bad = '';
    const whole = kind => Object.keys(HALVES).find(w => HALVES[w].includes(kind)) ?? kind, turnOf = steps.map(s => whole(s[0])), at = i => i.where === 'wait' ? (turnOf.indexOf(i.kind) + 99) % 99 : -1; G.items.sort((a, b) => at(a) - at(b));      // the order is shuffled at every start, so here it is laid right; what the plan leaves out comes last
    for (const [kind, angle, x] of steps) {
      for (let i = 0; i < 400 && !G.items.some(q => q.where === 'hang'); i++) G.step(1 / 60);
      if (cut && G.items.some(q => q.where === 'hang' && q.cut)) { G.step(0.6); document.getElementById('slicer').click(); G.step(0.3); }      // whatever can be cut is cut
      const it = G.items.find(i => i.kind === kind);
      if (it?.where !== 'hang') { bad = `${kind} does not hang (${it?.where})`; break; } it.turn = angle; G.step(0.3);
      const ax = S.W / 2, ay = S.H * 0.6; fire('pointerdown', ax, ay); for (let i = 1; i <= 12; i++) { fire('pointermove', ax + (i < 2 ? 7 : 7 + (x - it.hx0) * S.unit * (i - 1) / 11), ay); if (i < 2) it.hx0 = it.hx; G.step(0.03); } it.miss = Math.abs(it.hx - x); fire('pointerup', ax, ay); if (it.miss > 0.02) bad = `${kind} at ${it.hx.toFixed(2)}, not ${x.toFixed(2)}`;
      for (let i = 0; i < 500 && (it.where === 'hang' || !G.world.asleep) && G.state.stage === 'play'; i++) G.step(1 / 60);
    }
    if (stop) return G.step(0.5); G.step(4.4); out.push(`${k + 1}-${n + 1}: ${G.state.stage}, ${G.state.drops} fell${bad && ', ' + bad}`);
  }
  return out;
}
