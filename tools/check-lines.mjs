// node tools/check-lines.mjs category level part [seconds] [plan]: can the chalk line (LINES in src/themes.js) be reached with these picks? One set of picks per `part`; `plan` prints the tower for tools/replay.js.
// All of them, side by side: sh tools/check-lines.sh
import { build } from './check-levels.mjs'; import { THEMES, LINES, benchOf, tapedIn, jamIn, cutIn, HALVES } from '../src/themes.js';
const [,, id, no, part = 0, sec = 20, plan] = process.argv, k = THEMES.findIndex(T => T.id === id), n = no - 1, T = THEMES[k], line = LINES[id][n]; let s = (+part + 1) * 7001 + n * 13; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 5; i++) rnd();
const more = [...T.more], picks = Array.from({ length: n }, () => more.splice(rnd() * more.length | 0, 1)[0]), t0 = Date.now(); const halves = Object.fromEntries(cutIn(k, n).map(q => [q, HALVES[q]])); let go = 0, r = null, ok = false, cut = false;
// some things are laid out wide first, then it goes up: how many differs from go to go. What can be cut is cut every other time
for (; !ok && go < 30 && (!go || Date.now() - t0 < sec * 1000); go++) { cut = go % 2 === 1 && cutIn(k, n).length > 0; r = build([...T.start, ...picks], benchOf(k, n), go * 0.15, T.rule, picks.at(-1) ?? null, tapedIn(k, n), line, [0.34, 0.5, 0.2, 0.65, 0][go % 5] * (3 + n), jamIn(k, n), cut ? halves : {}); ok = r.ok && r.high >= line; }
if (plan) console.log(ok ? JSON.stringify({ k, n, picks, cut, steps: r.steps }) : ''); else console.log(`${ok ? 'ok' : 'TOO HIGH'} ${id} ${no} line ${line}, ${go} goes ${ok ? '' : picks.join('+')}`);
