// The categories: fourteen or fifteen objects each. `start` makes level 1 (three critters, four for tea, five in every later category); every finished level adds one of two that the player picks (how many of them a level uses: COUNTS).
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
  { id: 'tea', rule: 'slick', bench: [4.8, 0.22], start: ['teapot', 'teacup', 'plate', 'bowl'], more: ['cupcake', 'cakestand', 'jug', 'candle', 'goblet', 'sugarpot', 'macarons', 'swissroll', 'vase', 'eggcup'] },
  { id: 'fruit', rule: 'plain', bench: [4.7, 0.23], start: ['crate', 'watermelon', 'banana', 'basket', 'pumpkin'], more: ['orange', 'pineapple', 'pear', 'cherries', 'grapes', 'fruitbowl', 'apple', 'aubergine', 'strawberry', 'mushroom'] },
  { id: 'circus', rule: 'tip', bench: [5.0, 0.2], start: ['podium', 'weight', 'popcorn', 'anvil', 'tophat'], more: ['beachball', 'cannon', 'balloondog', 'drum', 'barbell', 'unicycle', 'skittle', 'clownshoe', 'tent', 'trumpet'] },
  { id: 'moon', rule: 'light', bench: [4.2, 0.17], start: ['capsule', 'moonrock', 'crescent', 'astronaut', 'ufo'], more: ['robot', 'saturn', 'satellite', 'alien', 'rocket', 'star', 'telescope', 'rover', 'comet', 'helmet'] },
];
// what is taped to the table before a level starts and cannot be moved, by category and level (0 to 9): [object, x of its middle, angle]. All of them stand straight (0): lying or tilted ones looked wrong. Only what a
// category starts with, as the others are the player's choice. tools/check-levels.mjs builds with them
const PI = Math.PI;
export const TAPED = {
  critters: { 5: [['turtle', -1.1, 0]], 7: [['pig', 0.2, 0]], 9: [['elephant', -1.3, 0], ['turtle', 1.5, 0]] },
  tea: { 0: [['teapot', 0, 0]] },
  fruit: { 2: [['crate', 1.1, 0]], 5: [['banana', 0, 0]], 8: [['watermelon', 1.7, 0], ['crate', -1.5, 0]] },
};
export const tapedIn = (k, n) => TAPED[THEMES[k].id]?.[n] ?? [];
// which object has jam on it, by category and level: [object, on which side of it (an angle), how wide]. It sticks to the first thing that touches the jam (physics.js).
// The first of these levels shows what jam is for: a cup let down on the round lid of a teapot slides off without jam, and stays with it
export const JAM = {
  tea: { 0: [['teacup', -PI / 2, 0.36]], 2: [['plate', -PI / 2, 0.7]], 4: [['teapot', -PI / 2, 0.6]], 7: [['plate', PI / 2, 0.6]], 9: [['teacup', -PI / 2, 0.36], ['plate', -PI / 2, 0.7]] },
};
export const jamIn = (k, n) => JAM[THEMES[k].id]?.[n] ?? [];
// in the first level with jam the object that has it comes first, so that the hint and the jam are seen together
// In level 2 the elephant comes first, lying on its side, so that there is a reason to turn it: two taps of 45 degrees
export const LEAN = { critters: { 1: ['elephant', PI / 2] } };
export const leadIn = (k, n) => LEAN[THEMES[k].id]?.[n]?.[0] ?? (n === +Object.keys(JAM[THEMES[k].id] ?? {})[0] ? jamIn(k, n)[0][0] : null);
// what can be cut in two, by category and level, and what it becomes: the left half and the right one, both drawn lying on the cut
// The orange and the apple only if the player has picked them
export const CUT = { fruit: { 0: ['watermelon'], 3: ['watermelon', 'orange'], 5: ['watermelon', 'orange', 'apple'], 7: ['watermelon', 'orange', 'apple'], 9: ['watermelon', 'orange', 'apple'] } };
export const HALVES = { watermelon: ['melonleft', 'melonright'], orange: ['orangeleft', 'orangeright'], apple: ['appleleft', 'appleright'] };
export const cutIn = (k, n) => CUT[THEMES[k].id]?.[n] ?? [];
// how heavy a thing is for its size, 1 being ordinary. Only where the picture says so
export const WEIGHT = { weight: 3.2, anvil: 2.8, barbell: 1.8, cannon: 1.8, balloondog: 0.18, beachball: 0.22, popcorn: 0.35, tophat: 0.5, tent: 0.6, elephant: 1.3, macarons: 0.6, cupcake: 0.6, watermelon: 1.2, melonleft: 1.2, melonright: 1.2, moonrock: 1.4, feather: 0.1 };
// how large the objects are drawn, by category
const SCALE = { critters: 0.82, fruit: 1.02, tea: 1.12, circus: 0.94, moon: 0.94 }, sizes = new Map([['plant', 0.78], ['monitor', 0.95], ...[...Object.entries(HALVES).flatMap(([k, two]) => [k + 'cut', ...two])].map(k => [k, SCALE.fruit]), ...THEMES.flatMap(T => [...T.start, ...T.more].map(k => [k, SCALE[T.id]]))]);
export const sizeOf = kind => sizes.get(kind) ?? 1;
export const all = T => [...T.start, ...T.more];
// how many objects a level has, one to ten. The later a category, the more it starts with: starting with three again was too easy. `more` needs ten, so that there are two to pick from up to the last level. It is fewer than have been picked, so some sit a level out, and the pile is not the same one again and again
const COUNTS = [3, 4, 4, 5, 5, 6, 6, 7, 7, 8], TEA = [4, 5, 5, 6, 6, 7, 7, 7, 7, 8], LATER = [5, 5, 6, 6, 6, 7, 7, 7, 7, 8];
export const countOf = (k, n) => [COUNTS, TEA][k]?.[n] ?? LATER[n];
// the objects of a level, given what was picked on the way there. The newest is always in it, and comes last; so is what is taped down, has jam on it or is there to be cut. The other places go to whatever has
// rested longest, then to what was used least. Only the picks decide, so that a restart brings the same objects
export function kindsIn(k, n, picks) {
  const T = THEMES[k], last = {}, uses = {}; let now = [];
  for (let l = 0; l <= n; l++) {
    const have = [...T.start, ...picks.slice(0, l)], fresh = l ? have.pop() : null, fixed = [...tapedIn(k, l).map(t => t[0]), ...jamIn(k, l).map(j => j[0]), ...cutIn(k, l).slice(0, 1)], room = countOf(k, l) - (fresh ? 1 : 0);
    const first = [...have].sort((a, b) => fixed.includes(b) - fixed.includes(a) || (last[a] ?? -1) - (last[b] ?? -1) || (uses[a] ?? 0) - (uses[b] ?? 0)).slice(0, room);
    now = [...have.filter(q => first.includes(q)), ...(fresh ? [fresh] : [])]; for (const q of now) { last[q] = l; uses[q] = (uses[q] ?? 0) + 1; }
  }
  return now;
}
// as wide as the number of objects needs
export const benchOf = (k, n) => +(THEMES[k].bench[0] + (countOf(k, n) - START) * THEMES[k].bench[1]).toFixed(2);
// how high a pile the view has room for, in the same units, and the widest bench
export const VIEW = 7.8, WIDEST = Math.max(...THEMES.map((_, k) => benchOf(k, PER - 1)));
