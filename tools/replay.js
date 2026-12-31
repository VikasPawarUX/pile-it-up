// In the page, on this computer only: builds finished towers again with real pointer events, and says what happened.
//   sh tools/plans.sh, then in the console:  (await import('/tools/replay.js')).replay()
// touch: with a finger, over which things float
export async function replay(list, touch = false) {
  const plans = list ?? await (await fetch('/tools/plans.json')).json(), G = window.__balance, cv = document.getElementById('c'), S = G.S, out = [];
  const fire = (type, ax, ay) => cv.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerId: 7, pointerType: touch ? 'touch' : 'mouse', button: 0, clientX: ax * S.px, clientY: ay * S.px }));
  for (const { k, n, picks, steps, cut } of plans) {
    G.go(k, n, [...picks]); G.step(0.3);
    for (const [kind, quarter, x, y] of steps) {
      // whatever can be cut is cut as soon as it is there
      if (cut) for (let m; (m = G.items.find(i => i.cut && i.where === 'tray' && i.slot));) { fire('pointerdown', m.slot.x, m.slot.y); G.step(0.05); fire('pointerup', m.slot.x, m.slot.y); G.step(1); }
      const it = G.items.find(i => i.kind === kind);
      if (it.where !== 'tray' || !it.slot) { out.push(`${k + 1}-${n + 1}: ${kind} is not in the tray (${it.where})`); break; }
      it.turn = quarter; G.step(0.3); fire('pointerdown', it.slot.x, it.slot.y); fire('pointermove', it.slot.x + 8, it.slot.y - 8);      // turned at once: any angle can be reached by hand
      const under = touch ? 36 / S.px - new it.body.constructor(it.shape).place(0, 0, quarter).box.y0 * S.unit : 0;
      const to = (px, py, t) => { fire('pointermove', px * S.unit + S.W / 2, S.benchY - py * S.unit + under); G.step(t); }; const high = Math.max(0, ...G.items.filter(i => i.where === 'bench').map(i => i.body.box.y1)) + 2.4;
// from above where the way down is free, otherwise in from the side, as a person would
      const others = G.world.bodies, wide = new it.body.constructor(it.shape).place(x, y, quarter).box, blocked = others.some(q => !q.fixed && q.box.x1 > wide.x0 && q.box.x0 < wide.x1 && q.box.y1 > wide.y1 - 0.1), side = x < 0 ? -1 : 1, away = x + side * 4.2, near = y + 0.12;
      if (blocked) { to(away, high, 0.6); to(away, near, 0.4); for (let q = 1; q <= 40; q++) to(away + (x - away) * q / 40, near, 0.04); to(x, y + 0.02, 0.2); } else { to(x, high, 0.6); for (let q = 1; q <= 20; q++) to(x, high + (y + 0.02 - high) * q / 20, 0.05); }
      G.step(0.3); fire('pointerup', x * S.unit + S.W / 2, S.benchY - (y + 0.02) * S.unit + under); for (let i = 0; i < 260 && !G.world.asleep && G.state.stage === 'play'; i++) G.step(1 / 60);
    }
    G.step(4.2); out.push(`${k + 1}-${n + 1}: ${G.state.stage}, ${G.state.drops} fell`);
  }
  return out;
}
