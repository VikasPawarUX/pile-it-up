// The categories: fourteen objects each. The first three make level 1; every finished level adds one of two that the player picks (how many of them a level uses: COUNTS).
// Each has a rule or a family of shapes of its own, so that each is a different puzzle and not just other pictures.
export const PER = 10, START = 3;
export const RULES = {
  plain: {},
  slick: { friction: 0.54 },                 // china on china
  tip: { swing: true, friction: 0.6 },                      // the bench is a seesaw: weight on one side needs weight on the other
  light: { g: 7, friction: 0.6 },            // the moon: slow falls, slow topples
};
export const THEMES = [
  { id: 'critters', rule: 'plain', bench: [4.4, 0.2], start: ['elephant', 'turtle', 'pig'], more: ['penguin', 'giraffe', 'hedgehog', 'bunny', 'crocodile', 'snail', 'flamingo', 'owl', 'sheep', 'frog', 'cat'] },
  { id: 'tea', rule: 'slick', bench: [4.8, 0.22], start: ['teapot', 'teacup', 'plate'], more: ['bowl', 'cupcake', 'cakestand', 'jug', 'candle', 'goblet', 'sugarpot', 'macarons', 'swissroll', 'vase', 'eggcup'] },
  { id: 'fruit', rule: 'plain', bench: [4.7, 0.23], start: ['crate', 'watermelon', 'banana'], more: ['orange', 'basket', 'pineapple', 'pear', 'pumpkin', 'grapes', 'fruitbowl', 'apple', 'aubergine', 'strawberry', 'mushroom'] },
  { id: 'circus', rule: 'tip', bench: [5.0, 0.2], start: ['podium', 'weight', 'popcorn'], more: ['beachball', 'anvil', 'cannon', 'balloondog', 'tophat', 'barbell', 'unicycle', 'skittle', 'clownshoe', 'tent', 'trumpet'] },
  { id: 'moon', rule: 'light', bench: [4.2, 0.17], start: ['capsule', 'moonrock', 'crescent'], more: ['ufo', 'astronaut', 'saturn', 'satellite', 'alien', 'rocket', 'star', 'telescope', 'rover', 'comet', 'helmet'] },
];
// what is taped to the table before a level starts and cannot be moved, by category and level (0 to 9): [object, x of its middle, angle]. All of them stand straight (0): lying or tilted ones looked wrong. Only the first three objects of a
// category, as the others are the player's choice. tools/check-levels.mjs builds with them
const PI = Math.PI;
export const TAPED = {
  critters: { 5: [['turtle', -1.1, 0]], 7: [['pig', 0.2, 0]], 9: [['elephant', -1.3, 0], ['turtle', 1.5, 0]] },
  fruit: { 2: [['crate', 1.1, 0]], 5: [['banana', 0, 0]], 8: [['watermelon', 2.3, 0], ['crate', -2.0, 0]] },
};
export const tapedIn = (k, n) => TAPED[THEMES[k].id]?.[n] ?? [];
// which object has jam on it, by category and level: [object, on which side of it (an angle), how wide]. It sticks to the first thing that touches the jam (physics.js)
export const JAM = {
  tea: { 0: [['plate', -PI / 2, 0.7]], 2: [['teacup', -PI / 2, 0.36]], 4: [['teapot', -PI / 2, 0.6]], 7: [['plate', PI / 2, 0.6]], 9: [['teacup', -PI / 2, 0.36], ['plate', -PI / 2, 0.7]] },
};
export const jamIn = (k, n) => JAM[THEMES[k].id]?.[n] ?? [];
// what can be cut in two, by category and level, and what it becomes: the left half and the right one, both drawn lying on the cut
// The orange and the apple only if the player has picked them
export const CUT = { fruit: { 0: ['watermelon'], 3: ['watermelon', 'orange'], 5: ['watermelon', 'orange', 'apple'], 7: ['watermelon', 'orange', 'apple'], 9: ['watermelon', 'orange', 'apple'] } };
export const HALVES = { watermelon: ['melonleft', 'melonright'], orange: ['orangeleft', 'orangeright'], apple: ['appleleft', 'appleright'] };
export const cutIn = (k, n) => CUT[THEMES[k].id]?.[n] ?? [];
// how high the chalk line hangs over the table, by category and level: a little higher than a pile gets by itself. tools/check-levels.mjs reaches every one of them.
// 0: no line, and the star comes with finishing. So in the first two levels, where nobody knows yet what it is for and would take it for the goal; the third explains it
export const LINES = {
  critters: [0, 0, 3.8, 4.4, 4.4, 4.8, 4.8, 5.2, 5.2, 5.4],
  fruit: [4.2, 4.2, 4.8, 5.4, 5.4, 5.7, 6.0, 6.3, 6.4, 6.5],
  tea: [3.4, 3.7, 4.7, 4.8, 5.3, 5.4, 5.5, 5.8, 5.9, 6.2],
  circus: [2.0, 3.0, 3.6, 4.1, 4.4, 4.7, 4.9, 5.1, 5.4, 5.7],
  moon: [2.5, 3.2, 4.2, 4.5, 5.0, 5.4, 5.8, 5.9, 6.0, 6.0],
};
// how heavy a thing is for its size, 1 being ordinary. Only where the picture says so
export const WEIGHT = { weight: 3.2, anvil: 2.8, barbell: 1.8, cannon: 1.8, balloondog: 0.18, beachball: 0.22, popcorn: 0.35, tophat: 0.5, tent: 0.6, elephant: 1.3, macarons: 0.6, cupcake: 0.6, watermelon: 1.2, melonleft: 1.2, melonright: 1.2, moonrock: 1.4, feather: 0.1 };
// how large the objects are drawn, by category
const SCALE = { critters: 0.82, fruit: 1.02, tea: 1.12, circus: 0.94, moon: 0.94 }, sizes = new Map([['plant', 0.78], ['monitor', 0.95], ...[...Object.entries(HALVES).flatMap(([k, two]) => [k + 'cut', ...two])].map(k => [k, SCALE.fruit]), ...THEMES.flatMap(T => [...T.start, ...T.more].map(k => [k, SCALE[T.id]]))]);
export const sizeOf = kind => sizes.get(kind) ?? 1;
export const all = T => [...T.start, ...T.more];
// how many objects a level has, where it is not simply all of them (three, and one more every level). Then some sit a level out, and the pile is not the same one again and again
export const COUNTS = { critters: [3, 4, 4, 5, 5, 6, 6, 7, 7, 8] };
export const countOf = (k, n) => COUNTS[THEMES[k].id]?.[n] ?? START + n;
// the objects of a level, given what was picked on the way there. The newest is always in it, and comes last; so is what is taped down. The other places go to whatever has
// rested longest, then to what was used least. Only the picks decide, so that a restart brings the same objects
export function kindsIn(k, n, picks) {
  const T = THEMES[k], last = {}, uses = {}; let now = [];
  for (let l = 0; l <= n; l++) {
    const have = [...T.start, ...picks.slice(0, l)], fresh = l ? have.pop() : null, fixed = tapedIn(k, l).map(t => t[0]), room = countOf(k, l) - (fresh ? 1 : 0);
    const first = [...have].sort((a, b) => fixed.includes(b) - fixed.includes(a) || (last[a] ?? -1) - (last[b] ?? -1) || (uses[a] ?? 0) - (uses[b] ?? 0)).slice(0, room);
    now = [...have.filter(q => first.includes(q)), ...(fresh ? [fresh] : [])]; for (const q of now) { last[q] = l; uses[q] = (uses[q] ?? 0) + 1; }
  }
  return now;
}
// as wide as the number of objects needs
export const benchOf = (k, n) => +(THEMES[k].bench[0] + (countOf(k, n) - START) * THEMES[k].bench[1]).toFixed(2);
// how high a pile the view has room for, in the same units, and the widest bench
export const VIEW = 7.8, WIDEST = Math.max(...THEMES.map((_, k) => benchOf(k, PER - 1)));
