// Watches every dot of dust that is drawn on the small canvas: how solid it is, and whether it gets more solid while it fades. In the browser: (await import('/tools/dust.js')).watch()
export async function watch(list = [[0, 2], [1, 0], [2, 0], [3, 0], [4, 0]]) {
  const G = window.__balance, wait = ms => new Promise(r => setTimeout(r, ms)), P = CanvasRenderingContext2D.prototype, arc = P.arc, fill = P.fill; let last = 0, dots = [], others = [], on = false;
  P.arc = function (x, y, r, ...q) { if (this.canvas.id === 'fx') last = r; return arc.call(this, x, y, r, ...q); };
  P.fill = function (...q) { if (on && last > 1.6) (this.canvas.id === 'fx' ? dots : others).push([this.globalAlpha, last]); return fill.apply(this, q); };
  const f = t => document.getElementById('c').dispatchEvent(new PointerEvent(t, { bubbles: true, pointerId: 7, pointerType: 'touch', button: 0, clientX: innerWidth / 2, clientY: 300 })), out = [];
  for (const [k, n] of list) { G.go(k, n); await wait(2800); const it = G.items.find(i => i.where === 'hang'); dots = []; others = []; on = true; f('pointerdown'); f('pointerup'); while (it.where === 'hang') await new Promise(requestAnimationFrame); await wait(750); on = false; out.push(`${it.kind}: ${dots.length} dots drawn, ${dots.filter(d => d[0] > 0.85).length} fully solid (${others.length} shapes drawn elsewhere)`); }
  P.arc = arc; P.fill = fill; return out;
}
