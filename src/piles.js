// The piles on the home screen, bottom object first: [kind, x and y of its middle, how it leans]. Found by tools/piles.mjs with the game's own physics, so each of them really stands.
export const PILES = {
  critters: [['elephant', -1.438, 0.861, -0.004], ['pig', 1.684, 0.692, 0.002], ['snail', -1.144, 2.197, 0.005], ['bunny', -1.916, 3.533, -0.011], ['penguin', 0.486, 2.052, 0.04], ['turtle', -0.299, 3.599, 0.104]],
  fruit: [['crate', -1.119, 0.476, 0], ['watermelon', 1.683, 0.91, -0.041], ['pineapple', -0.869, 1.466, -0.064], ['banana', 0.74, 2.595, -0.451], ['apple', 1.695, 3.201, 0.051], ['pear', -2.1, 2.17, -0.197]],
  tea: [['teapot', -1.559, 0.852, -0.035], ['cakestand', 0.993, 0.911, 0.018], ['teacup', -0.051, 2.002, 0.003], ['cupcake', -0.168, 2.842, 0.255], ['macarons', 2.056, 2.389, 0.085], ['plate', 1.564, 3.486, 0.124]],
  circus: [['podium', 1.405, 0.666, 0], ['weight', -0.52, 0.726, 0.128], ['tent', 0.86, 2.16, -0.002], ['popcorn', -1.839, 0.919, -0.012], ['balloondog', -1.553, 2.685, -0.261], ['tophat', 0.221, 4.027, 0.488]],
  moon: [['moonrock', -1.824, 0.591, -0.016], ['capsule', 1.71, 0.684, 0], ['star', 0.057, 0.731, 0.219], ['astronaut', 1.654, 2.775, 0.007], ['rocket', -1.102, 2.3, 0.083], ['ufo', 0.175, 3.833, 0.12]],
};
export const HIGH = 5, SHELF = 7.2;      // room for the highest of them, and how wide the table is
