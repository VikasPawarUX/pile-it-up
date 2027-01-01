# Pile It Up! (web)

Called Balance Stuff until 2026-12-31: the folder and the keys of saved games keep that name, so that nobody loses progress.

A cosy 2D balancing puzzle with soft clay toys on a quiet wall, with buttons and notes of cut paper: 50 levels in five categories, a daily pile and 16 challenges, made for Poki.

Run: `python3 tools/serve.py`, then open http://localhost:4190

## How it plays

- A category has ten levels. Level 1 has three critters, four objects for tea and five in the last three categories (the owner found that starting with three again made it too easy), and every finished level lets the player pick one of two new ones. The levels are short (`COUNTS`, `TEA` and `LATER` in themes.js: 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 4, 5, 5, 6, 6, 7, 7, 7, 7, 8, and 5, 5, 6, 6, 6, 7, 7, 7, 7, 8), because in the first Poki test most players left in the middle of these levels: `kindsIn()` always brings the newest object and lets the others take turns to rest. A category opens when all before it are finished. The order is that of `THEMES`; saves (`order`) and photos (`cat`) from before Tea Party and Fruit changed places are put right when read (`inOrder()`, `inPlace()`).
- Each category plays differently:

| Category | What is different |
|---|---|
| Critters | legs, humps, necks and tails that hook into each other |
| Tea Party | slippery china that nests |
| Fruit | round things that roll; a crate, a basket and a bowl to keep them in |
| Circus | the bench is a seesaw; iron against air |
| Moon | low gravity: everything falls and topples slowly |

- Daily: one mixed pile for each day of the month. Challenges: small tables and mixes from every category.
- A held object is a real body on a soft spring: it bumps, pushes and leans, and drops at the angle it has when let go. Nothing snaps into place.
- Things with a face have feelings (`src/art/faces.js`, `feel()` in main.js): they blink, look afraid while they wobble or fall, and laugh when the level is won. Eyes drawn with `eye()` in objects.js get their other looks by themselves. `tools/faces.html?from=0&n=7` shows them all.
- A landing shows (`impact()` in main.js): the picture of the table and pile dips by 1 to 2 units and comes back, and dust flies out at both sides; more for big toys, less on the moon, nothing with reduced motion. It never touches the physics.
- Now and then a toy arrives turned by 45 or 90 degrees (`leaning()` in bench.js), so that turning stays part of the game: at most one in levels 2 to 5 (45% of the tries), at most two in levels 6 to 10 (none in 35%), never in level 1. Never the new toy, a taped one, one with jam, one that can be cut or a round one (`ROUND`). `node tools/check-turned.mjs` checks this.
- Level 1 has no turn button (body class `first`): it teaches only moving and letting go. The button comes with level 2 and its hint.
- One object at a time hangs over the pile, with a line of round chalk dots and a small spot where it will touch (`guide()`). Dragging anywhere moves it from side to side; letting go drops it, always. It lands softly (`fall()`, `land()` in main.js). What comes next is shown on a taped note marked "Next" in the upper right corner (`#next`); home, camera and restart are stacked at the lower left (`#left`), and on upright screens they stand in one row with the turn button below the table top, so that they never cover it, and a blue tag on that note says how many come after it.
- Dragging moves it, letting go always drops it. Level 1 teaches moving; level 2 begins with the elephant lying on its side (`LEAN` in themes.js, the owner's idea) and teaches turning for as long as it leans, and then dropping with a tap (`saying()`). Turning is the yellow button at the lower right, level with the camera (`#turner`): a tap turns it by 45 degrees, holding it (`HOLD`) keeps it turning, and it works before or after moving, also while another finger drags. With a mouse also the right button or the wheel; keys: left and right, R or E, Q the other way, down to drop. Tried before: a tap anywhere that turns, and holding still anywhere.
- A toy pops up where it hangs (`spring()`) with a bubble sound (`pop` in fanfare.js) whose note climbs with the pile. Level 1 only teaches left and right; turning comes in level 2.
- When everything is up and still for a count of three, the level is won. A green ring over the pile is the counter: it closes, then it is stamped with a tick. What falls comes round again, upright; nobody loses.
- Daily and Challenges are built but hidden for now: set `EXTRAS` to `true` in `src/main.js` to show them again.
- The language is the player's own (browser), English if we do not have it; `?lang=de` tries one. Longer words get smaller letters (`fit`). The title stays in English. Daily and Challenges are not translated yet, and the names of objects read aloud are English.
- A category opens when the one before it is finished (`isOpen` in `src/main.js`); shut ones carry a padlock and say what opens them. The test page below ignores the locks.
- To try any level, open `http://localhost:4190/?test`: arrows at the top left step through all levels of the chosen category. It has a save of its own, and works only on this computer.
- The view never zooms. `COUNTS` in `src/themes.js` says how many objects a level has (3 to 8 critters, 4 to 8 for tea, 5 to 8 after that); `deal()` shuffles the order anew at every start, never the same twice running: one of the heavier half comes first, as it has to carry the rest, and the new one is among the first four, and `tools/check-levels.mjs` builds every level under the same rule, straight from above.

## Where things are

| File | What |
|---|---|
| `src/themes.js` | the categories: their rule (friction, gravity, seesaw), objects, weights, sizes and bench widths |
| `src/art/objects.js` | every object |
| `src/collider.js` | turns a drawing's outlines into the shape it balances with (`inner()` paints without touching, for hollow things) |
| `src/physics.js`, `src/bench.js` | the physics engine (no library), and the bench |
| `src/art/shapes.js` | outlines, how a drawing becomes a rounded clay solid, and the clay itself |
| `src/ring.js` | the paper ring (red, yellow, green) and tick that count to three; it jumps with every note of `climb()` and grows upwards |
| `src/piles.js` | the pile on the home screen for each category, found by `node tools/piles.mjs [category]` |
| `src/stage.js` | light, camera, table, and the four quality levels: a computer that cannot keep up drops to a lower one by itself |
| `src/backdrop.js` | the wall: plain, a few faded marks at the sides, the same on the home screen and in every level. Keep it quiet, so that the objects are the only strong colour |
| `fonts/` | Lilita One, for all words and the logo |
| `src/logo.js`, `src/signs.js` | the title in chalk on the wall; every button, card and note, drawn as cut paper with tape by `sheet()` |
| `src/extras.js` | the daily piles and challenges, written by `tools/make-extras.mjs` (about a minute and a half) |
| `src/main.js` | the game |
| `src/text.js` | every word (English so far) |
| `old/pixel/` | the complete pixel-art version, which still runs at http://localhost:4190/old/pixel/ and has the art-style samples in `tools/styles/` |
| `src/music.js`, `src/fanfare.js`, `src/sound.js` | the game's own tune (ukulele, marimba, flute; in G), every event as a small piece of music in the same key, and the switchboard |
| `tools/make-fonts.py`, `tools/fonts/` | cuts the fonts for Polish, Turkish, Russian, Japanese, Korean and Chinese down to the characters in use; run it after changing one of those texts |
| `old/before-three-notes/` | `src` with a flute that climbs while the ring fills |
| `tools/filling-sounds.html` | plays every sound the ring has had while it fills; number 3 is in the game. It needs the `old/` folder |
| `old/before-flute/` | `src` with a buzzing slide while the ring fills |
| `old/before-new-name/` | the game called Balance Stuff |
| `old/before-long-pan/` | the glide stopped after one step |
| `old/before-collision/` | shapes that touch simplified too far, things drawn with the depth of the table |
| `old/before-smooth/` | sound made at the first tap, shaders and drawings made in the middle of a game (short stalls on slow phones) |
| `old/before-contact/` | shadows cast from the full thickness: they came out in front of the feet, and things seemed to hover |
| `old/before-optional-slice/` | dashed line also on the table, hint "Tap to slice!" |
| `old/before-more-slice/` | cutting in Fruit 1 only |
| `old/before-slice/` | the game before the melon could be cut |
| `old/before-more-jam/` | jam in Tea Party 1 only |
| `old/before-jam/` | the game before jam |
| `old/before-faster-turn/` | slower turning; the hint of level 2 stayed until something was turned |
| `old/before-straight-on/` | a sheet with Next, Play again and Levels after a replay |
| `old/before-height/` | no height arrow |
| `old/before-swap/` | Fruit before Tea Party |
| `old/before-glide/` | no glide for very tall piles |
| `old/tray-pick/` | tried and dropped: tick and stars stay, the new things lie in the tray |
| `old/before-tray-pick/` | the sheet "New item!" after every level |
| `old/before-stars/` | before the stars, the chalk line and the window with the levels |
| `old/before-tape/` | before objects were taped to the table |
| `old/before-plain-photo/` | the category photo with its burst of colour, shine and slide-in |
| `old/before-gallery/` | the game before the camera and the photo gallery |
| `old/before-big-phone/` | the game before upright phones got their own, larger size |
| `old/before-play-next/` | the game before Play Next, the category time and the photo that slides in |
| `old/before-wall-colours/` | the game with the same peach wall in every category |
| `old/before-wall-number/` | the game before the chalk level number on the wall |
| `old/before-photo/` | the game before the photo at the end of a category |
| `old/before-rotate-lift/` | the game before things floated above the finger while they turn |
| `old/before-phone-fixes/` | the game before the level number on Play, the lift over a finger, sharp phone pictures and the tutorial text above the table |
| `old/before-poki/` | the game before the version number, with the unused video ad call |
| `old/before-traffic-ring/` | the game with an all-green ring and separate notes while it fills |
| `old/before-languages/` | the game in English only, with the word "Balanced!" |
| `old/before-locks/` | the game with every category open from the start |
| `old/before-paper-ring/` | the game with the plain ring, three notes for the count and a home screen that was simply there after loading |
| `old/before-music/` | the game with the tune and fanfares of Pack It Up!, the old loading screen and panels that did not move |
| `old/before-chalk/` | the game with the title in thick paper letters and torn category cards |
| `old/before-ring/` | the game with the rocket countdown, the old title and confetti (its fonts are in `old/fonts-kalam/`) |
| `old/before-peach/` | the game with the yellow wall and every object in the tray at once |
| `old/before-rocket/` | the game before the category piles, the travelling screens and the rocket |
| `old/dull-paper/` | the paper look before it was brightened (beige wall) |
| `old/clay-ui/` | the buttons, logo and tray as they were before the paper ones |
| the rest of `old/` | the first version's drawings and font, not used |

To add an object, draw it in `src/art/objects.js` and name it in `src/themes.js`: its physics shape is made from the drawing. Give it a round, splayed or crooked foot: few objects should be plain boxes.

## Checks

- `sh tools/check-all.sh` draws every object and lets a simulated player build all 50 levels with random picks (seconds). A placement only counts if it also holds with the hand a little off to either side, so no level needs luck.
- `node tools/check-extras.mjs` does the same for the daily piles and challenges (`0/4` to `3/4` runs a quarter, for four at a time).
- `sh tools/plans.sh [how many]` writes towers for `tools/replay.js`, which builds them again in the running game with pointer events.
- `tools/gallery.html` shows every object; add `?hulls` for the physics shapes, `?theme=circus` for one category.

`sh tools/build-poki.sh` makes `poki/pile-it-up-v<version>.zip` (about half a minute: it runs every check first). Upload it at https://inspector.poki.dev/. The version is `VERSION` in `src/text.js`, which players see at the bottom of the settings; raise it before a new upload. The build leaves out the test hook, `?test`, `old/` and `tools/`, and stops if an ad call or an outside address is in it.

The Poki SDK (`src/poki.js`) tells Poki when loading is done, when play starts and stops, and which levels are started and finished. There are no ads: no `commercialBreak`, no `rewardedBreak`.

## Winning and height
There are no stars any more (the owner wanted it simple: just balance everything). They went with the chalk line in version 2.0; the code is in git up to `36eb74c`. Old saves still load.

Height: while the ring fills, `gauge()` lets a chalk arrow grow beside the pile, with its height (1 unit = 10 m; faint on purpose, it is secondary). The best of every level is kept (`rooms[k].tall`) and shown in the level window.

Tall piles: when there is no room left over a pile for what hangs there, `follow()` and `sink()` let the table, the pile and the line glide down. `overhead()` is how far above the pile it hangs, a little less over tall ones. Never under a hand, and the size stays the same.
**Poki's own button** (the pill, on phones only) lies on the left edge where the game asks for it: `movePill(0, y)` in poki.js, y in points from the top, at most half way down. `logoAt()` in main.js puts it in the upper left corner, in line with our buttons, on every screen. On phones the chalk level number starts to the right of it (`corner()`), and nothing else may stand there.

**No stalls.** Whatever takes long is done behind the loading screen, one piece per picture: the audio system (`sound.prepare`), every shader (`V.ready`), the title and the icons. The other objects are drawn one by one while nothing is held. Lowering the quality only changes a number the shader reads (`dents`), so it never builds a new shader.

**What touches is what is drawn.** `collider.js` cuts the outlines into convex pieces that stay within 0.03 units of the drawing: `node tools/check-outlines.mjs` measures all of them. `FLAT` in shapes.js takes the depth of the objects out of the perspective, so that two things that touch show no gap (the table keeps its depth).js.

**Cutting** (`CUT` and `HALVES` in themes.js; Fruit 1, 4, 6, 8 and 10: the watermelon, later also the orange and the apple if they were picked): while an object with a dashed line hangs there, a Slice button stands beside it (`halve()` in main.js). One half stays there, the other comes next. Cutting is optional, and only Restart makes it whole again, but it pays off: the halves are flat below and blunt on top, so they stack. `tools/plans-cut.json` has towers for tools/replay.js.

**Jam** (`JAM` in themes.js: object, side, width; in Tea Party 1, 3, 5, 8 and 10; `bend()` lays it along a round edge, and on top of a thing its drops run down the thing itself): a red spread on one side of an object. The first thing that touches it there, the table too, holds on to it at the angle it comes to rest at (`stick()` and `glued` in physics.js), until one of the two is picked up. Tape is a problem to build around, jam a helper; it can come back in any level. Tea Party 1 shows what it is for (the owner's idea): a teapot is taped to the table, and the first thing to come is a cup with jam below (`leadIn()`). Let down straight, it slides off the round lid without jam and stays with it. The hint shows there while the thing with jam hangs, never before; that china is slippery is not said anywhere (the user found that hint confusing).js.

After a level comes the tick, then the sheet with the two new things (`showPick()`); the user wants it in this order, and tried and dropped a version with the cards in the tray (`old/tray-pick/`). If the page is closed before one is chosen, it is the first of the two (`owed`, `settle()`). After the tenth comes the photo, with the time of the category. A tap on a category opens `showLevels()`; any finished level can be played again there. Then `replay` holds its number: time and progress of the category stay as they are, and the same sheet lets the player choose the thing for the level that follows again (`rechoose()`, `swap()`). The picks of a finished category are kept for this in `rooms[k].kept`.

## Taped objects
In some levels one or two things are taped to the table from the start and cannot be moved: `TAPED` in `src/themes.js` (object, place, angle). Critters 6, 8 and 10, Tea Party 1, Fruit 3, 6 and 9. Only the objects a category starts with can be taped, as the others are the player's choice. They are fixed bodies (`bodyFor(…, true)`, `tapeDown` in `src/bench.js`), stand in `items` as `taped`, and count as put up. `strips()` in `src/stage.js` draws the tape; it is there from the first moment (the user wants no animation). There is no hint for it: since toys are dropped, nothing on the table can be moved, so "can't be moved" said nothing (taken out 2027-01-01).
`tools/check-levels.mjs` builds with them. `sh tools/check-all.sh` checks all 50 levels side by side.

## The photo at the end of a category
When level 10 of a category is won, there is a soft flash and a shutter, and the finished pile becomes an instant print: a green seal is stamped on it with the big chord, and confetti bursts out from behind. `shoot()` in `src/main.js` takes it (`V.shoot` in `stage.js` draws the pile again, framed to its size, over a freshly painted wall), `print()` puts it on paper, and `#flash`, `.print` and `.seal` in `index.html` move it. The photo is kept in the gallery. It looks like the photos in the gallery: plain and still, with the wall behind the pile. It begins as a white frame around the pile, exactly where that stands, and draws together into the print (`taken` in `index.html`); on leaving it slips into the camera button (`stow`).

Under the title stands how long the category took: seconds of play over all ten levels, tries included (`spent`, `bank()`, `rooms[k].time`). Papers in front and more than 40 seconds without a touch are not counted; a category begun before this existed shows no time.

**Play Next** (`nextUp()`) shows the coming category, whose padlock springs open there the first time, and `onward()` goes straight on without the home screen: the photo slips into the camera, the new wall colour rolls out from the button, a sign with the category drops in, and then the first things arrive. After the moon there is only Home.

## The wall of each category
Peach for the critters, sage for the fruit, pale blue for the tea party, butter for the circus and lavender for the moon: `WALLS` in `src/backdrop.js`. All equally pale, so that the objects keep standing out. The chalk level number has a deeper shade of the same colour. `paper()` in `src/main.js` fades from one to the next.

## The level number on the wall
"Level 12" (1 to 50) stands in faded chalk at the top of the wall in a level, in the middle on upright screens and at the left on wide ones: `scrawl()` in `src/logo.js` draws it, `number()` in `src/main.js` puts it up, and it is written from left to right when the level changes, not on a restart. A NEW sticker lies on the just chosen thing for its first three seconds, while it hangs there (`label()`), not on the note, until the level has been won once.

## On a phone
- `replay(list, true)` in `tools/replay.js` plays with a finger.
- `watch()` in `tools/dust.js` drops toys and counts the dots of dust that are drawn solid; there must be none (a see-through value below 0 is ignored by the browser, which made them flash).
- Phones are drawn with up to 3 pixels a point, never fewer than 1.6 (`stage.js`). A phone held at 30 pictures a second (battery saving) is recognised, because drawing less does not make it faster, and gets the fine picture back (`tune` in `main.js`).

## Icon and thumbnail
- `icons/` (1024 and 512), `icon.png` (256, in the build) and `poki/thumbnail/pile-it-up-thumbnail.png` are one picture, drawn by `tools/icon-scene.js` with the game's own objects. See it at http://127.0.0.1:4190/tools/icon.html
- `poki/thumbnail/pile-it-up-animated-thumbnail.mp4`: 1280 x 1280, 60 pictures a second, 5.97 s, silent. Poki asks for 4 to 6 s, 50 or more a second, at least 1080 x 1080. It starts on the icon.
- The icon is a giraffe rocking on a turtle, on blue: idea F, chosen by the owner. The ideas A to F are in `icons/options/`, drawn by `tools/icon-options.html`.
- To film again: run `python3 tools/take.py <folder>`; in `tools/icon.html`, send 80 pictures of the first 1.63 s, `draw(i * 98 / 79 / 60)`; in the game at `/?test`, 1000 x 1000, `F = await import('/tools/film.js')`, then `F.shoot(80, (p, n) => F.send(p, 'frame-' + String(n).padStart(4, '0')))`: three critters dropped in level 4, and the last thing of level 50 with the tick; then `swift tools/film.swift <folder> <out.mp4> 60`. The game runs 1.6 to 1.8 times as fast there, and the wait for the tick is shorter.

## Upright phones

On Poki the game gets less than the whole screen: about 393 by 640 on an iPhone. There `measure()` lets the width decide (220 units across), `S.tight` marks the short ones (smaller title, lower cards without their numbers), and `goal()` fits the bench of the very level, so the objects are larger in the early levels. Always test 393x640, not only 375x812.

## Camera and gallery

The camera button in a level (or the key C, or a second finger while the first holds something) calls `snapshot()`: `shoot()` photographs what is on the table and in the hand, without the buttons, in front of the wall. The print comes out below the camera and slips away after two seconds; the level goes on meanwhile. The photo at the end of a category is kept too with its seal.

`src/album.js` keeps the photos in IndexedDB on the player's device (`pileitup.v2`, with `?test` `pileitup.test`), as JPEGs of 640 by 512, about 50 KB each. There is no limit; when the device is full a note says so. Reset game leaves the photos alone: they are deleted one by one in the gallery. The Gallery button on the home screen shows the newest photo. On phones and tablets it hangs below the settings (`handy()`), because Poki's own button lies over the left edge there: keep the top left free on mobile.

## Version 2
Until 1.5, objects were dragged up from a paper tray and could be put anywhere. From 2.0 they drop from above. The old game is in git (`36eb74c`).
