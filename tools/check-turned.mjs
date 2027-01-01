// node tools/check-turned.mjs: how often a thing arrives turned in each level, and whether the rules for it hold
import { THEMES, PER, kindsIn, tapedIn, jamIn, cutIn, LEAN } from '../src/themes.js'; import { leaning, ROUND } from '../src/bench.js';
const TRIES = 2000; let bad = 0;
THEMES.forEach((T, k) => { const row = []; for (let n = 0; n < PER; n++) {
  if (LEAN[T.id]?.[n]) { row.push('always'); continue; } const count = [0, 0, 0];
  for (let i = 0; i < TRIES; i++) { const more = [...T.more].sort(() => Math.random() - 0.5), kinds = kindsIn(k, n, more), fresh = n ? kinds.at(-1) : null, no = [fresh, ...tapedIn(k, n).map(t => t[0]), ...jamIn(k, n).map(j => j[0]), ...cutIn(k, n)], out = leaning(kinds.filter(q => !no.includes(q)), n); count[out.length]++; if (out.some(([q, a]) => no.includes(q) || ROUND.includes(q) || ![1, 2].includes(Math.round(a / (Math.PI / 4)))) || out.length > (n < 5 ? 1 : 2) || new Set(out.map(o => o[0])).size < out.length || !n && out.length) bad++; }
  row.push(count.map(c => Math.round(c / TRIES * 100)).join('/')); }
  console.log(T.id.padEnd(9), row.join('  ')); });
console.log(bad ? `PROBLEM: ${bad} break a rule` : 'none/one/two in per cent; every rule holds'); process.exit(bad ? 1 : 0);
