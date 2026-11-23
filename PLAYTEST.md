# B.L.A.M. play-test list (builds 0.008 to 0.025, live 2026-10-30)

Everything that changed since you last played a build by ear, in one place. Tick what is good, gripe what is not.
Live link: https://jonbeam1-netizen.github.io/blam/ (hard refresh once: Ctrl+Shift+R).

## Build 0.037 (2026-11-01): #110 FREE PLAY / HIGH SCORES by level
- [ ] FREE PLAY: a page of level cards (pictures), PRACTICE first; NEXT > / < PREV flip to page 2
- [ ] Every card's picture reads as its level; the little animations look right
- [ ] Shoot a card -> that level's screen: big card + name top-left, one sign per stage with ammo + BEST
- [ ] TIER sign cycles; the stage signs update their ammo / BEST for that tier
- [ ] Shoot a stage -> briefing -> play. ESC (briefing, play, results), the pause QUIT and the results BACK all land back on that level's screen
- [ ] BACK / ESC on the level screen -> the picker on the right page; BACK / ESC on the picker -> title
- [ ] PRACTICE card -> practice; its results BACK -> the picker
- [ ] HIGH SCORES: same cards with COURSE first; a card shows its stages x tiers table; COURSE shows the course totals
- [ ] Phone (portrait): tap tiles above and below the game; tap a stage row to play; TIER / BACK / NEXT signs still in the game
- [ ] Nothing covers Deputy Duck or the gun
- Also in 0.032-0.036: practice list below the floor edge (static), every menu sign static, pillar RELOAD markers only when empty, hit ding +9 dB.

## Build 0.042: SOCCER (stage 15, 2026-11-23)
- [ ] THE SET: a floodlit pitch at night from behind the penalty spot: the goal with a white net (a dark tarp behind it), a stand full of little duck fans with flags, ad boards, two floodlight towers, corner flags, the B.L.A.M. F.C. scoreboard with a flip-dot GOALS - SAVES panel. Does it read? Too busy up top? Anything covering the HUD duck, the hearts, the timer, the quota pill or the gun?
- [ ] THE GOALIE DUCK: red cap, cyan jersey with a 1, big gloves, shuffling side to side in the goal. Big enough (about 38 px)?
- [ ] THE KICK: hit the ball's RIGHT side and it curls to the LEFT post, the left side to the right post, the middle goes straight; hit it LOW and it lofts (low corners of the ball = the top corners of the goal). Readable? Does the zone you meant come out?
- [ ] GOAL: the net bulges, the crowd jumps, +300 (+100 in a top corner), the next ball is tossed in 0.8 s later.
- [ ] CAUGHT: he dives (or takes it at the chest), gets up and throws it back. No hit, no points, the HIT counter does not move. Fair?
- [ ] LOST BALL: leave one too long: a whistle and it rolls away (5 / 4.2 / 3.6 / 3 s a ball).
- [ ] SHOOT THE GOALIE: feathers, stars, hands on his head, LIFE -1 and -300. Try it: keep it or cut it?
- [ ] DIFFICULTY: Beginner the ball sits still and he is slow; from Advanced it rolls toward you; Very Hard / Insane two balls on two spots, a quicker goalie with a longer reach. Insane fair?
- [ ] VARIANTS (ammo only): GOAL 1 KICKOFF free fire; GOAL 2 PENALTIES 8 per magazine (side reload); GOAL 3 EXTRA TIME 12 per magazine.
- [ ] FINALE: the whistle, one last ball into the top corner with the goalie diving the wrong way, the scoreboard flips to B.L.A.M., flags wave.
- [ ] LEVEL CARD (FREE PLAY and HIGH SCORES): night stadium, the goal, the goalie diving, the ball in the corner. Briefing icon: a ball in a goal; the don't-shoot sticker is the goalie's face.
- [ ] Sounds (synth, untested by ear): the kick thump, the dive whoosh + "hup", the glove smack + crowd "ohhh", the net swish, the whistle, the cheer, the pitch bed (crowd murmur, a far "o-LE!" chant, wind).
- NOT VERIFIED yet: anything by ear (built and checked muted); real mouse / touch play; a real frame rate; portrait; a two-browser versus.

## Build 0.041: MOLE HOLES (stage 14, 2026-11-15)
- [ ] THE SET: a sunny backyard lawn rising gently to a white picket fence, mowed in stripes; 12 mole holes (3 rows x 4, the far row smaller); a red shed with the B.L.A.M. LAWN CARE sign over its door, a garden gnome, a sprinkler ticking in the far right corner, flower beds, butterflies, trees and a neighbour's roof over the fence. Does it read? Anything covering the HUD duck, the hearts, the timer, the quota pill or the gun?
- [ ] THE MOLES: pop up out of the holes with a dirt puff, hold, look about, duck back down. Three paints (brown, blue-grey, ginger). Big enough in the back row? Hold 1.6 / 1.15 / 0.8 / 0.65 s.
- [ ] SHOOT ONE: it goes X-eyed, spins, flops back with stars round its head and sinks. 100, +50 QUICK WHACK if you get it within half a second of its pop.
- [ ] BOMBS: plain iron bombs with a lit fuse pop up out of the same holes on the same timing. Shoot one: boom, LIFE -1, -300. Let it sink: nothing happens. About 15 % of the pops at Beginner, 30 % at Insane; never two bombs in a row.
- [ ] PATTERNS: now and then three moles on a beat: a ROW, a DIAGONAL or a COLUMN. Readable? Fun?
- [ ] DIFFICULTY: more at once, faster, more of the back row and more bombs by tier (all tiers ~50-57 s). Insane fair?
- [ ] VARIANTS (ammo only): MOLE 1 BACKYARD free fire; MOLE 2 WHACK RUSH 8 per magazine (side reload); MOLE 3 DIRT NAP 12 per magazine.
- [ ] FINALE: four moles come up together in the front row holding cards that spell B. L. A. M. and bob in a wave.
- [ ] LEVEL CARD (FREE PLAY page 2/2 and HIGH SCORES): sky, picket fence, striped lawn, a mole up in a hole, a lit bomb beside it. Briefing icon: a mole popping out of its mound; the don't-shoot sticker is the engine's bomb.
- [ ] Sounds (synth, untested by ear): pop, slide-whistle down, a wooden BONK + "eek" + twinkles, a bomb clunk + fuse fizz, the finale's four pops + ta-daa, the lawn bed (breeze, birds, sprinkler ticks).
- NOT VERIFIED yet: anything by ear (built and checked muted); real mouse / touch play; a real frame rate; portrait; a two-browser versus.
- Open questions: (1) Insane's "5-6 up at once" is the cap; the stage mostly runs 2-3 with clusters to 5. Want denser waves even if Insane gets harder? (2) Should the back row be bigger (a steeper hill / larger moles), or is "small and hard" the point? (3) Patterns are plain moles only (per the brief); keep them bomb-free at every tier?

## Build 0.040: THE DOCK (stage 13, 2026-11-14)
- [ ] THE SET: a harbour at sunset that darkens over the round (stars at the end). Two or three pirate ships on the horizon (sails, Jolly Rogers, lanterns, five red-lidded gun ports each), the boathouse on the quay with the B.L.A.M. HARBOUR sign, a pier with a lamp post, barrels, gulls, a buoy with a light, a far town and a lighthouse whose lamp turns. Does it read? Anything covering the HUD duck, the hearts, the timer, the quota pill or the gun?
- [ ] THE BOAT: Deputy Duck in a little red rowboat ("DEPUTY" on the stern), oars out, bobbing in the lower middle. Big enough? (He is about 25 px tall.)
- [ ] THE CANNONBALLS: a port glints, flashes and puffs smoke, then a black iron ball arcs at the boat with a smoke trail, small on the horizon and big at the end. Flight 3.6 / 2.8 / 2.1 / 1.6 s; 2 ships Beginner / Advanced, 3 Very Hard / Insane. Easy to see on the sails and the sky? Fair at Insane?
- [ ] SHOOT ONE: it bursts into iron bits that splash into the water. 100, +50 if you get it in the first third of its flight.
- [ ] MISS ONE: THUD on the hull, a splash, the boat rocks, LIFE -1 and -300 (every ball is aimed at the boat; there are no near misses).
- [ ] THE DUCK: ducks and covers when a ball is 0.6 s out (wings up, eyes squeezed), peeks back up after, shakes a fist at the ships after a hit. Readable?
- [ ] VOLLEYS: 2-3 balls from one ship a beat apart, high arc then low. They happen at EVERY tier (rare at Beginner, 40 % of the shots at Insane). OK, or Very Hard + only as the brief said?
- [ ] VARIANTS (ammo only): DOCK 1 HARBOUR free fire; DOCK 2 BROADSIDE 8 per magazine (side reload); DOCK 3 ARMADA 12 per magazine.
- [ ] FINALE: the ships run up white flags spelling B. L. A. M. up the masts (3 ships: a plain white flag on each outer mast), and the duck rows off toward the pier waving.
- [ ] LEVEL CARD (FREE PLAY page 2/2 and HIGH SCORES): sunset, a ship, a cannonball arcing up on its smoke trail, the boat with the duck. Briefing icon: a cannonball with a whoosh.
- [ ] Sounds (synth, untested by ear): cannon boom, falling whistle, iron clang on a hit, wooden thud on the hull, splashes, flag zip + ding, the harbour bed (sea, gulls, a creaking rope, a far bell).
- NOT VERIFIED by the agent: anything by ear (muted throughout; levels only from offline renders); real mouse / touch play (script-driven autopilot + stills only); a real frame rate (stepped clock); portrait; a two-browser versus (parity checked with two runs in one page).
- Open questions: (1) Volleys at every tier (the never-gate rule) or Very Hard + only (the brief)? (2) Stage length is ~60 s at every tier (20 / 32 / 48 / 70 balls); right? (3) The quota rarely matters here (you run out of lives before you miss the quota); fine, or should missed balls also count against something?

## Build 0.039: MARSH HUNT (stage 12, 2026-11-08)
- [ ] THE SET: a marsh at sunset that slowly turns to night over the round (the sun sinks behind the treeline, the moon rises, stars, fireflies come out). Reeds and cattails across the lower third sway and shiver where a bird bursts out. The duck blind on the left wears the B.L.A.M. MARSH sign; a heron decoy in the water, a canoe in the reeds, dragonflies. Does it read? Anything covering the HUD duck, the hearts, the timer, the quota pill or the gun?
- [ ] THE BIRDS: wind-up TIN birds (red / blue / yellow / green enamel, button eyes, stiff wings, a turning key in the back). They burst out of the reeds, zig-zag (2 turns Beginner / Advanced, 3 Very Hard / Insane) and dash off the top or a side after their air time (4.0 / 3.2 / 2.5 / 2.0 s). Shot: they freeze with X eyes for a moment, then drop into the reeds. Big enough? Fair speed at Insane?
- [ ] FLY-AWAY: a bird that gets away costs nothing (no life, no points); only the quota matters.
- [ ] ROUNDS OF 10: a ROUND n banner; the tally strip over the timer fills red (hit) or grey (flew away). Rounds: Beginner 2, Advanced 2, Very Hard 3, Insane 4 (about 54-68 s a stage).
- [ ] THE DOG (Deputy Duck in a blaze-orange hunter's cap and a bandana): after every round he pops up holding that round's birds (1, 2 or a fistful). Both birds of a PAIR fly away: he pops up at once and LAUGHS. 10 of 10: he cheers, PERFECT! +500. Never shootable.
- [ ] SCORING: 100 a bird, +50 QUICK SHOT (within 0.6 s of clearing the reeds), +100 for both birds of a pair, +500 a perfect round.
- [ ] VARIANTS (ammo only): MARSH 1 OPEN SEASON free fire; MARSH 2 THREE SHELLS 3 per magazine, auto reload (the engine reloads instantly, so it plays like free fire with a 3-shell HUD: keep, or switch to a manual side reload?); MARSH 3 LAST BOX quota + spare shells (the box on the blind's porch empties as you shoot; once the box is empty with the quota met, the finale plays right away).
- [ ] FINALE: the dog hops out with the whole bag, the moon is up, the fireflies drift together to spell B.L.A.M.
- [ ] LEVEL CARD (FREE PLAY page 2/2 and HIGH SCORES): sunset, moon, a tin bird, the reed line. Briefing icon: the tin bird with a whoosh.
- [ ] Sounds (synth, untested by ear): reed burst + chirp, tin flaps, hit clank + squawk, falling whistle + splash, getaway flutter, dog hup / laugh / yahoo, the ROUND duck-call toot, the marsh bed (crickets, frogs, water, wind).
- NOT VERIFIED by the agent: anything by ear (muted throughout); real mouse / touch play (script-driven autopilot + stills only); a real frame rate (stepped clock); portrait; a two-browser versus (parity checked with two runs in one page).
- Open questions: (1) THREE SHELLS: keep the auto reload (free fire in practice) or make it a manual side reload? (2) Beginner and Advanced have 20 birds (2 rounds); want a 3rd round (about 77-95 s)? (3) The dog laughs at a double miss and at a round with no birds; also at a round with only 1-2?

## Build 0.038: GROCERY RUN round 3 (2026-11-01)
- [ ] PACKED SHELVES: every board now carries live snacks (turning, bobbing, shootable): about 14 on screen at Beginner, 20+ at Insane, on top of the stock. Enough? Too much? (The stock is warmer now: dusty reds / oranges / navy / green instead of grey.)
- [ ] CLIMBER WAVES: veggies come in waves (Beginner 2-4 at a time, 14 a round; Insane 5-8 at a time, 36 a round) with a breather between (about 3 s Beginner, about 1.2 s Insane), never more than 3 (Beginner) .. 6 (Insane) on the cart at once. A scurry sound + the HUD duck's angry face says a wave is coming. Chaos but not impossible?
- [ ] SIDES ARE BACK: they climb the LEFT and RIGHT side (the outside, facing you), the front corners and the front face, always drawn in front of the cart. Easy to see and shoot now? Anything hidden behind the gun / HUD?
- [ ] GRASP JOLTS: every grasp shakes the cart and the pile a little (two at once: more) with a wire clink; your aim never shakes. Felt or too subtle?
- [ ] PATTERNS: LADDER (steady), SPRINTER (fast, then stops just under the rim), PEEKER (climbs, ducks back down, comes again), PAIR (two on one side a beat apart), ROPE SWINGER (swings in from off the screen on a rope, lands on the rim, a beat, jumps in; shoot it mid-swing = 300), ZIPLINE (Very Hard / Insane: slides down a line from the top shelf). Can you tell them apart?
- [ ] NEW RULE: a veggie that gets in costs NO life. It stands on your pile and THROWS SNACKS OUT (one every 0.8 s Beginner .. 0.5 s Insane: you see it hold one up, then fling it out); every thrown snack takes one off your HITS. Shoot it in the cart (+200) to stop it. No lives lost anywhere in this stage now.
- [ ] HITS = SNACKS ONLY: climbers are points (200, a swinger mid-swing 300) but do not count toward the quota. Briefing: SHOOT n SNACKS OR MORE! / VEGGIES IN THE CART THROW SNACKS OUT. SHOOT THEM!
- [ ] VARIANTS (ammo unchanged, all packed): MART 1 SNACK AISLE = the standard mix; MART 2 12 ITEMS OR LESS = more rope swingers and peekers; MART 3 FAMILY SIZE = bigger waves with longer breathers.
- [ ] Sounds (synth, untested by ear): cart jolt clink, snack thrown out, swing bonus ding, wave scurry, rope whoosh, zipline zzzip.
- NOT VERIFIED: anything by ear (muted throughout); real mouse / touch play (script-driven autopilot + stills only); a real frame rate (the preview pane was hidden); portrait; a two-browser versus (parity checked with two runs in one page); the jolt in motion (numbers only).
- Rough spots (agent): a busy wave is a crowd round the cart (veggies on a tall pile overlap the front-face climbers); the climb is short on screen (a ~0.9 m veggie on a 1 m cart); one veggie left in the cart all round throws 25-40 snacks (harsh, by the rule); Insane's quota (~27) is now lower than Very Hard's (~35) (Insane has 36 climbers); the rope is a thin 2 px line.
- Agent's open questions: (1) Density: keep ~14 / ~22 live snacks on screen or go back to the brief's 8-10 / 15? (2) Should climbers in the cart stop throwing when the cart is empty (now they just keep flinging nothing)? (3) Rope swingers only come from the left / right edge; want them from the top too? (4) The quota counts a share of the director's "stream" snacks (about a quarter of all snacks); OK?

## Build 0.031: GROCERY RUN round 2 (2026-11-01): #101-#108
- [ ] ART SIGN-OFF FIRST: open http://localhost:8790/review/grocery/itemviewer.html (the same builders the stage uses). Every snack look (23) and every climber (7) with its name, slowly turning. 1-9 / A-U = one item big, 0 = back, SPACE = far / near (FAR = the size it pops in at), `-` = full turn / the in-game +-20 turn, `=` = climber pose. Tick or gripe item by item.
- [ ] #101 The snacks SIT on the shelf (base on the board, a gap under the board above, never through the lip, the back or each other), are full 3D (backs, sides) and slowly turn about +-20 deg with a slight bob. Do they read as 3D now?
- [ ] #102 Climbers only climb the cart's FRONT (the two front corners or the front face) and are drawn in front of the wires, the handle and the pile the whole climb. Bigger and chunkier. Fair now? (They overlap the red handle at the start of a climb; does that look odd?)
- [ ] #103 Shelf stock = plain muted boxes and cans, no labels, no motion; only the live snacks are bright, detailed and moving; no outlines on snacks. Easy to tell what is shootable?
- [ ] #104 The hanging sign is gone; the big B.L.A.M. MART sign is on the far END WALL over the checkout lanes; it gets closer all round.
- [ ] #105 FINALE: the aisle ends, the cart rolls out past the shelf ends, swings round into CHECKOUT LANE 3 where the cashier duck stands at the register, the scanner beeps over your pile, the receipt prints your TOTAL. About 6 s. Too long / short? Swing too strong?
- [ ] #106 The shelf stock never changes colour (fixed per shelf section).
- [ ] #107 Snacks grouped under their aisle header: CHIPS (classic, nacho, cheesy puffs, cool ranch), SODA (red cola, blue cola, lemon-lime, citrus, pepper, energy), CEREAL (rainbow loops, frosted flakes, oat rings), CANDY (swirl pop, choco bar torn open, gummies), BAKERY (donut, cupcake, cookies), HOT FOOD (hot dog, corn dog, pizza), FROZEN (ice cream cone). Nachos are gone.
- [ ] #108 The new STEAK (red slab, fat cap, fat eye, a curved rib bone) and the other six climbers.
- NOT VERIFIED: real mouse / touch play (script-driven stills in the preview only); anything by ear (muted; no sound changes); portrait; a real frame rate; a two-browser versus (parity checked with two runs in one page). Draw calls 33-40 (round 1 32-49).
- Rough spots (agent): snacks are ~15 % smaller than round 1 (they had to fit under the next board); the hot dog is a short target; the scan laser is hard to see (red on red); the receipt covers part of MART; a snack born right at a section edge can sit under two headers.
- Agent's open questions: (1) The brief said 22 looks; its list adds up to 23 (6 sodas incl. energy): keep all 23? (2) Climbers drawn in front of the handle at the bottom of their climb: OK, or lower / thin the cart's near end? (3) Want the stock a touch more colourful (it is quite grey now) or keep it this calm? (4) Our checkout counter sits LEFT of the cart (the gun hides the right); fine?

## Build 0.031 UI batch (2026-11-01): #109 #111 #112 #95 #114
- [ ] #109 Play any stage from FREE PLAY (try MART 1 or ALLEY 1), finish, BACK: the FREE PLAY menu is back in the shooting range (no grocery shelves round the big duck). Same for SETTINGS / HIGH SCORES / course pick / VERSUS reached afterwards.
- [ ] #111 PRACTICE: the four tier signs are now a list down the LEFT side, on the floor under lane 1 (bold letters). Readable? In the way of anything?
- [ ] #112 The crimson FINISH sign at the bottom of that list ends practice (-> the practice results), on PC too. ESC still works. Would you rather it say BACK?
- [ ] #95 Every stage (not practice, not versus) has a small MENU sign top-left under the score. Shoot it: the game PAUSES (clock and targets freeze), QUIT / RESUME signs. QUIT from free play goes to FREE PLAY, from a course to the title. A shot that also hits a target goes to the target, never to MENU.
- [ ] #95 The FREE PLAY briefing card has a BACK sign top-right (back to FREE PLAY); clicking anywhere else still skips the card.
- [ ] #95 Course results have a MENU sign (bottom, right of the score plate) and COURSE CLEAR has one bottom-left: both go to the title. Clicking elsewhere still continues.
- [ ] #114 SETTINGS in four rows: DISPLAY (dither, crosshair, screen shake), CONTROLS (reload, gun), AUDIO (sound, music), PLAYER (name), each with its helper line under it, BACK bottom centre. On a phone the shelf under the picture lists the same groups. Less weird now?
- NOT VERIFIED: real mouse / touch play (all checked by script-driven shots in the preview); anything by ear (muted); the pause does not stop stage ambience / music.
- Agent's open questions: INVASION's saucers can fly through the MENU corner for a moment (a shot that hits both goes to the saucer); FINISH vs BACK wording; QUIT from free play goes to FREE PLAY although ESC from free play still goes to the title.

## Build 0.029 (2026-11-01): GROCERY RUN (stage 11)
- [ ] GROCERY RUN = MART 1-3 in FREE PLAY (page 7/7) and in the course pool. A supermarket aisle from behind your own cart: shelves of junk food both sides running to the far wall, aisle headers (CHIPS / SODA / CANDY / COOKIES), price tags, tube lights, the B.L.A.M. MART sign over the aisle. You are always rolling: shelves, floor and lights slide toward you. Does the store read? Bright enough?
- [ ] THE CART sits bottom-middle (wire basket, red handle, the kid seat folded on the back gate, wobbly front wheels) between the HUD duck and the gun. Does it cover anything you need (hearts, timer, HITS pill)?
- [ ] JUNK IN THE CART: a product pops onto a shelf at the far end (left / right x low / middle / top) and rides toward you, growing, until it leaves the screen = its window. 13 snacks (BLAM! chips, BLAM! orange soda, candy bar, donut, hot dog, corn dog, pizza slice, BLAM! O's cereal, cookies, nachos, ice cream sandwich, energy can, cupcake), outlined and turned to face you. Shot: it pops off and arcs into your cart; the pile grows into a mountain over the rim (the last 24 stay visible). Do the far ones read (~10-12 px)?
- [ ] Points: 100, +50 top shelf, +50 if shot in the far third of its ride; a climber 200.
- [ ] VEGGIES CLIMBING IN: broccoli, carrot, spud, a ribeye, apple, banana, corn with stick arms and legs run up beside the cart and climb a side (or a front corner), hang at the rim, then DROP IN. Shot = veg bits, a HIT. Dropped in = a THUD, LIFE -1, -300, no explosion; it stays on top of your pile as a reminder. Climb window 3.4 s Beginner -> 1.5 s Insane; 4 -> 12 per round; two at once from Very Hard. A climber shows up while a top-shelf snack is riding (your eye is up there). Fair?
- [ ] The climbers are drawn OVER the cart's wires and handle so you always see them (cartoon priority). Looks right or odd?
- [ ] Variants (ammo only): MART 1 SNACK AISLE free fire, MART 2 12 ITEMS OR LESS 12 per mag, MART 3 FAMILY SIZE 16 per mag; side reload, no shot cap.
- [ ] FINALE: the cart dashes up to a checkout lane, a cashier duck (green visor, name tag) scans your pile (beeps, a red laser), a receipt prints up reading B.L.A.M. MART / SNACKS Xn / TOTAL = your round score / THANK YOU!, the HUD duck cheers. Funny? Too long / short (~4.8 s)?
- [ ] Sounds are synth placeholders (all in grocery.js): shelf pop, cart clunk, veggie footsteps, veggie squelch, the THUD, scan beeps, the receipt printer, a market bed (freezer hum, tube buzz, a far cart rattling). No PA chimes.
- NOT VERIFIED: nothing heard by ear (muted throughout; levels from offline renders); no real mouse / touch play; portrait layout; a real two-browser versus (parity checked with two runs in one page); no real frame-rate number (the pane was hidden; 32-49 draw calls, render submit ~0.13 ms).
- Rough spots (agent): Insane shows 1.5 products at once on average (max 3), not the brief's 6-8 (that would be 5+ a second); the pile is a happy jumble, single items read only near the top; draw calls climb to ~49 late in a round (the pile); low-shelf snacks end their window at the HUD band, a little before the screen edge; the receipt is a 2D sprite over the scene (covers the hanging sign in the finale).
- Agent's open questions: (1) Insane density: keep it humane (1.5 on screen, a slow bot fails 5 of 90 Insane runs) or push toward 6-8 with a lower quota share? (2) Climb windows 3.4 / 2.8 / 2.1 / 1.5 s and 4 / 6 / 9 / 12 climbers: right? (3) Far products ~10-12 px when they appear: big enough, or start them closer? (4) Every climber forces a top-shelf snack (top shelf ends up 21 % of snacks at Beginner, 36 % at Insane): too much top shelf? (5) Pile: keep the mountain or fewer, bigger items? (6) Round clock 53 / 48 / 44 / 39 s (like CONVEYOR): OK?

## Builds 0.024 and 0.025 (2026-10-30 late morning): DOPPELDUCKS (stage 10) + muzzle flash follow-ups
- [ ] DOPPELDUCKS = DUCKS 1-3 in FREE PLAY (pages 6-7) and in the course pool. The sheriff's lineup room: height chart, the B.L.A.M. COUNTY SHERIFF plaque, a clock, the coffee shelf, a velvet curtain, and top-left the poster of THE REAL DEPUTY (drawn from the same duck meshes as the lineup, so it is always right).
- [ ] SHOOT THE FAKES: one tell per fake (hat, glasses, moustache, badge, boots, bill, tail), obvious at Beginner, a few pixels at Insane. Shooting a real duck = friendly fire (life -1, -300). Readable at game size? Level-3 tells too subtle?
- [ ] Waves: the curtain drops and rises with a new layout (line, rows, V, stairs, crowd) and new tells; clear every fake and the curtain drops early. Window 13 s Beginner -> 9.4 s Insane.
- [ ] Nervous fakes (glance, sweat drop, gulp). BREAK FOR IT: unshot fakes hop down and run when the window ends, shootable 0.5 s for +100. THE SWAP: whistle, then a hat or glasses hand-over so the tell moves. CROWD: back rows step out on a beat; a hidden belly can't be judged until the duck steps out.
- [ ] Variants: DUCKS 1 LINEUP (12 ducks, 20 at Insane) free fire, DUCKS 2 CROWD (20 ducks) 8 per mag, DUCKS 3 SHUFFLE (constant place trades + swaps) 12 per mag. Finale: four real ducks hold up B.L.A.M. cards and hop.
- [ ] Agent's open questions: runner worth 100 (built) or 300+100? Insane LINEUP / SHUFFLE at 20 ducks or 12? Is runner farming a problem (a bot that only shoots runners can still clear Insane CROWD)?
- [ ] #96 MUZZLE FLASH follow-ups (0.024): the first tongue was invisible in first person (the planes ran along the bore, seen edge-on). Now: x1.6 longer, spun round the bore to face the camera every frame, starts past the muzzle, NO depth test, ~4 frames. Measured ~28 x 15 px on the AQUA PRO at the title. Do you see it now at BUILD 0.025? Size / shape?
- NOT VERIFIED: anything by ear (all muted); no real mouse / touch play; portrait; two-browser versus; the flash by eye (the pane would not draw while hidden).
- Rough spots (agent): LINE ducks are small (~35 x 50 px, Beginner / Advanced only); draw calls 39-43; the coffee pot reads as a blob; friendly-fire time is local in versus (a real-duck shot within 0.3 s of a swap can cancel it on one tab only).

## Build 0.023 (2026-10-30 morning): CONVEYOR (stage 9)
- [ ] CONVEYOR = BELT 1-3 in FREE PLAY (page 6) and in the course pool. A toy factory at night: three belts at different heights and depths with tunnel housings, the press over the middle belt, the sorter arm, racks of toy parts, the B.L.A.M. TOY WORKS sign.
- [ ] Plates, bombs, decoys and hidden-bomb pairs (back belt) ride the belts standing up; the ride IS the pop window (fast belt 1.4 s Beginner -> 0.6 s Insane). Shootable the whole ride?
- [ ] THE PRESS slams over the middle belt and hides a segment; a plate that ticks on its way in comes out a bomb (turncoat: still a plate while ticking, unshootable under the head). Fair?
- [ ] BELT REVERSE: klaxon + amber light, then one belt turns round. SORTER: the arm lifts an item to another belt (unshootable in the claw). Readable?
- [ ] Patterns: shot-driven rows, stacks across the belts, snakes via the sorter, ping-pong then a bomb, the wall. +50 for a plate shot in the press's shadow.
- [ ] Variants: BELT 1 ASSEMBLY free fire, BELT 2 OVERTIME faster belts + 8 per mag, BELT 3 NIGHT SHIFT dark factory lit by the belts (muzzle flash bigger) + 12 per mag. Finale: the press punches B.L.A.M. into a sheet; NIGHT SHIFT brings the lights back on for it (say if it should stay dark).
- [ ] Insane softened by Fable after the solver (fast ride 0.52 -> 0.60 s; a slow bot failed 42 of 90 at 0.52). Still insane enough?
- NOT VERIFIED: nothing by ear; no real mouse / touch play; portrait; two-browser versus; no real frame-rate number (42-48 draw calls in a busy round, the highest of any stage).
- Agent-reported rough spots: the sorter arm reads thin; turncoats about once a round.

## Build 0.022 (2026-10-30 morning): SKEE BALL (stage 8) + #93 #94 #96 #97
- [ ] SKEE BALL = SKEE 1-3 in FREE PLAY (page 5) and in the course pool. Boardwalk arcade, five fanned lanes, ring boards, prize wall, marquee. Balls roll up and drop into a pocket: GREEN pockets pop a plate (or a decoy / hidden-bomb plate), RED pockets pop a bomb, the 100s pop a gold plate (+500) or the duck cameo. Read the arc, be aimed before the pop.
- [ ] BALL SHOT: shoot a ball in the air (+50) and it kicks to the nearest other-colour pocket (a 50-bound ball goes into the 100). Fun or confusing?
- [ ] LIGHTS SHUFFLE: bell, blink, then green and red swap pockets. Mid-wave shuffles from Advanced up, every wave at Insane.
- [ ] Variants: SKEE 1 BOARDWALK free fire, SKEE 2 TICKET RUSH more balls + 8 per mag, SKEE 3 LIGHTS SHUFFLE constant shuffles + 12 per mag. Finale: tickets spray and the prize wall spells B.L.A.M.
- [ ] #97 lanes rebuilt after your screenshot: flat walnut alleys with low rails, a ramp hump, a dark walkway between lanes (no more slanted planks). Right now?
- [ ] #96 MUZZLE FLASH: a tongue of flame out of the barrel along the bore on every gun, depth-tested (never over the gun body), two frames. AQUA PRO small, HOT ROD longer, RAY-85 a green bolt, CANDY SIX a cap pop then a smoke wisp. Bigger in dark scenes (Laser Tag, lights out). The round glow disc is gone. Size and shape OK?
- [ ] #93 No more glow on the menu after a Laser Tag round (the dark claim now lives only during the run).
- [ ] #94 Free-play FAILED / CLEARED on Laser Tag: AGAIN and BACK signs now hang in front of the arena barrier (results signs sit nearer the camera on every stage).
- NOT DONE: #95 ESC-free screens (MENU sign during play, BACK on briefing and course results) = agent job for next session. #98 to check: Laser Tag HIT % read 137 % on a failed Insane round (hits counted above shots?).
- NOT VERIFIED: the new flash was checked by logic and frame images only (the pane would not render while hidden); nothing heard by ear; no real mouse / touch play of Skee Ball; portrait layouts; two-browser versus.
- Agent-reported rough spots (Skee Ball): ball hits count as HITS toward the quota; Insane is harsh for a player who does not read the arcs (slow bot fails 7 of 90); plates ~18 px and rings ~8 px apart at this distance; a kicked pop can land on a board where a pattern member is up.

## Build 0.021 (2026-10-30, 03:00): LASER TAG (stage 7) + muzzle glow #92
- [ ] LASER TAG = TAG 1-3 in FREE PLAY (pages 4-5) and in the course pool. 90s black-light arena: neon tape walls, splatter murals, barrels, confetti carpet, UV tubes, the B.L.A.M. LASER TAG neon sign, an LED scoreboard. Does the vibe land?
- [ ] THE MECHANIC: a red tagger pops, raises the phaser, and a RED DOT slides in from the screen edge to your crosshair; when it lands they fire = red beam, red flash, hearts buzz dark, LIFE -1. Tag them first and they go dark. Dot slide 1.6 s Beginner / 1.2 / 0.9 / 0.6 s Insane, up to 3 dots at once. Fair? Readable at full speed?
- [ ] INSANE IS HARSH (agent numbers): a slow bot loses all hearts in 39 of 90 Insane runs. If it feels unfair, the Insane slide goes 0.6 -> 0.7 s (one number in lasertag.js TIER table). Your call.
- [ ] Sensor hit = 300, body hit = 100, +50 QUICK DRAW stamp for a tag in the first 30 % of the slide. GREEN teammates (FRIENDLY FIRE!) and the striped REFEREE (FOUL!) cost a life. Fakes: a tagger who ducks back, a green in a tagger's old spot, a lean from the other side of the wall.
- [ ] FOG BURSTS 2-3 a round (silhouettes, vests glow, your tracers drag a halo). THE BASE opens 1-2 times a round with a siren: +500. FINALE: the scoreboard scrolls B.L.A.M. and a line-up of figures flashes each letter.
- [ ] Variants: TAG 1 TEAM GREEN free fire, TAG 2 QUICK DRAW dots 25 % faster + 8 per mag, TAG 3 BLACKOUT fog all round + 12 per mag. No shot cap anywhere.
- [ ] #92 MUZZLE GLOW: a 1-2 frame bloom at the barrel per gun colour, ONLY in the dark (Laser Tag always, range LIGHTS OUT). Normal lighting unchanged. Check all four guns in the arena.
- [ ] Sounds are SYNTH placeholders: phaser pew with the falling whistle, dot charge beeps, vest-down buzz, tag chirp, whistle, fog hiss, base siren, GAME ON sting, a quiet arena bed.
- [ ] HIGH SCORES is now two blocks side by side (23 rows). The duck's hat touches the left block's corner; readable?
- [ ] 0.021 also carries hud.js hooks (def.drawHud for the dot, HUD.heartsOff for the buzz) and two lines in range.js lights-out for the dark flag.
- NOT VERIFIED: nothing heard by ear (muted throughout), no real mouse / touch play, portrait layout of Laser Tag and the 23-row portrait high-score table, a real two-browser versus match.
- Agent-reported rough spots: the dot covers what you aim at in its last frames (crosshair stays on top); 2 of 90 Insane runs overlap two figures on screen; versus desyncs a life if a hit confirms more than 0.6 s after the dot lands; fog is a surface haze without light shafts; figures are ~2.3 m so far ones read; the near-left wall was moved and narrowed to expose the crates and a lean spot.

## Build 0.020 (2026-10-30 night): INVASION (stage 6) + range / hive fixes #87-#91
- [ ] INVASION = UFO 1-3 in FREE PLAY (page 4) and in the course pool. Orbit view: Earth below, saucers drop in from deep space. A saucer that LANDS costs a heart (your pick A). No shot cap (8 / 8 / 12 per mag). Three waves, the MOTHERSHIP closes the last (shields pop off like a column, then the core). Round is ~1.5x the others. Fair at Beginner? Survivable at Insane?
- [ ] Saucer looks: tin toys in 3 sizes, dome = full points, rim = half. Far saucers are 10-14 px: hittable enough?
- [ ] Abduction beam (~1 round in 4): a big saucer stops and lifts Deputy Duck; shoot it before he is aboard = +500; taken = nothing lost. Funny?
- [ ] Shooting stars (looks only), the B.L.A.M. satellite drifting past, city lights spelling B.L.A.M. on clear. The gun can cover the last letter when you aim far right.
- [ ] Bomb saucers (skull hull), decoy saucers (cardboard dome), turncoats (hull flips after the fuse tick). None of them ever lands.
- [ ] Sounds are SYNTH placeholders: theremin warble, tin clang, landing, beam, mothership hum, WAVE n sting, space-hum bed. duckCameo / duckCameoHit got a synth sound too (so the range cameo now makes a noise).
- [ ] #87 HIVE Insane / Very Hard: less waiting between pops? (Insane dead time 47 % -> 39 % of the round, more targets, quota follows.)
- [ ] #88 Ping-pong and beat rows (range AND hive) are SHOT-DRIVEN: hit one and the next pops 0.1 s later, the bomb takes the slot you are heading to. A passive player gets the old cadence. Does the rhythm feel like yours now?
- [ ] #89 Hanging rows and hanging ping-pongs hang from ONE wooden rail (bar swings in, plates spin in edge-on). Strings no longer cross.
- [ ] #90 Range Insane uses the middle lane again (6 % -> 24 % of singles); hive middle columns 20 % -> 43 %. Still tennis?
- [ ] #91 Tracers stay bright during LIGHTS OUT.
- [ ] HIGH SCORES now 20 rows at 7 px (6 stages). Readable?
- NOT DONE: #92 muzzle glow in the dark (weekly budget; Saturday). NOT VERIFIED: a real frame rate on INVASION, a two-browser versus match, touch / portrait on the new stage, any sound by ear (everything was tested muted).
- Agent-reported rough spots: the mothership can sway across a descending saucer in 1-2 % of rounds; an unshot mothership just leaves (no penalty, no finale, its quota hits are lost); escorts count as real saucers and CAN land; a versus landing costs BOTH players a heart; Insane deception is 16 % of saucers (range: 37 %); hanging loop-snakes still cross posts (not on a rail); hive ping-pongs never appear on the magazine variants (pre-existing); range lanes 2 and 4 are the least used at Insane; the FASTEST stat counts the wait before a shot-driven pop.

## Sound (0.008, 0.010)
- [ ] Real samples for every core event: gun shots and reloads per skin, target break + ding, ricochets, bombs, Deputy Duck.
- [ ] Gun shots are 3 dB louder than everything else (#56). Too loud / not enough? `BLAM.SFX.SHOT_GAIN` is 1.41.
- [ ] Quack blips gone? (#65: 8 duck files faded, 4 ms ramp on every sample, 60 ms cross-fade when one quack cuts another).
- [ ] Ricochets pan randomly left/right. Bombs dip the rest of the mix for a moment.
- [ ] Menu targets no longer make noise (#64).
- [ ] Still synth (no real sound yet): turncoat tick, lights out / on, duck cameo, fireworks, Alley, Boneyard events.

## Deputy Duck (0.009, 0.013)
- [ ] Laugh on every THIRD miss, with the laugh quack (#58). Does the laugh pose read? (bill stays small, belly bob, wing points at you)
- [ ] Hits: silent happy hop (#60). Bomb: silent scared face, no relief after (#61). Angry red ONLY when you shoot him (#59).
- [ ] Pointing at him: ONE scared quack, ONE relief quack when you leave (#57). 0.016: the scared and relief FILES were cut to a single quack each (they held 3-4 and 2-3 quacks). No spazzing / repeat quacks at his edge (#68-#70).
- [ ] Practice: he just stands there now, no random heckling (#66).
- [ ] Menu ta-da / cheer / sad quacks kept (#62).
- [ ] Rare DUCK CAMEO in a round: a little duck on a balloon/target, +500 when hit (about 1 round in 5). Funny or weird?

## Guns and HUD (0.009, 0.013)
- [ ] Gun order: AQUA PRO default, then HOT ROD, RAY-85, CANDY SIX (#63).
- [ ] Gun is bigger (80%) and nudged left on desktop (#75). In the way anywhere? Covering a lane?
- [ ] MAGAZINE: countable rounds in a clip by the hearts, last 3 pulse warm, empty = hollow blinking clip, clip swap on reload (#72).
- [ ] CASINGS fly out per shot, per gun (brass / rifle / energy cell / candy). AQUA PRO and HOT ROD ALSO still throw their old 3D shell: double? say if one should go.
- [ ] Portrait phone: clip in the strip under the game, casings from the clip.
- [ ] 0.015: in landscape the clip now stands at the RIGHT edge next to the gun (your ask); hearts and HIT badge stay left.
- [ ] 0.015: menu duck hover has the same hysteresis as in play; relief quack plays once per scare, so a sweep is scared + relief, nothing more for 2 s.

## Range difficulty (0.013, built from DESIGN-STAGES.md section 5)
- [ ] Pop windows: ~1.3 s Beginner -> 0.45 s Insane. Does Insane feel "actually insane"? Does Beginner feel busy but fair?
- [ ] Aim travel: next target far from the last; corner to corner at Insane. Ever two plates right next to each other when not a trick?
- [ ] Spare shots 8 / 5 / 3 / 2 over the quota; briefing card shows ROOM FOR ERROR for every round.
- [ ] Reload-aware pacing: after an empty mag, no must-have target vanishes before you can reload.
- [ ] Anticipation pauses after a burst or a trick.
- [ ] COLUMNS (#71): only the front plate visible, shoot it and the next is standing there. First column of a round is always a clean 4; sometimes a later one has a decoy 4th (rare, ~1 in 10 rounds; can raise).
- [ ] ROWS on a beat; sometimes a decoy on the beat or an off-beat pop (rare too, can raise).
- [ ] SNAKE chains (floor and back along the ceiling, or a zig-zag in depth), tail sometimes a bomb/decoy.
- [ ] PING-PONG left-right-left then a bomb.
- [ ] WEAVING WALLS: two walls down the lanes that cross.
- [ ] BALLOONS floating across, sometimes a line.
- [ ] Swing-ins from the side still about half of the single targets.
- [ ] TURNCOATS: fuse ticks + plate shakes, then a flip you cannot shoot through, then a plain bomb. Fair now? If still not, they go.
- [ ] LIGHTS OUT: short events (2-4 s). Beginner ~1 in 4 rounds, Insane every round up to twice. Spotlight glides, blinks to another target, lights an empty spot and waits, usually jumps to the next after a hit. Readable at real speed? Too dark? Too often?
- [ ] Decoys: A2 sloppy paint, C2 cardboard rim with duct tape, E2 held up (your picks), mixed at random. Shooting one: disguise falls off, fuse flares ~0.3 s, THEN the bang takes the life. Brief enough?
- [ ] Hidden bombs behind plates at every tier.
- [ ] Nothing hidden by tier: every trick exists at Beginner, slower and rarer.

## Build 0.019 additions (2026-10-30, late)
- [ ] BEE HIVE round 2: BIG detailed bees (30-60, striped, veined wings, a quarter with pollen baskets) crawl and hop over the comb and over plates; tiny bees kept as decoration (NOT shootable). Shoot a big bee = frenzy. SWARM Insane is very crowded: too much?
- [ ] Larva cycle: wax cap -> cap turns translucent so the larva shows growing -> EXPLODES into target / bomb / decoy -> bees re-cap the cell. No loading ring. Ripen times vary per cell.
- [ ] Hive miss marks: wax dents / honey splashes instead of green squares. (Root cause of the green was a colour overflow in the bullet-hole decal; fixed for every stage.)
- [ ] APIARY sign removed; at round end the bees fly up and spell B.L.A.M., then scatter (clock +4 s for it).
- [ ] TRACERS per gun (#76): AQUA PRO brass slug + muzzle smoke, HOT ROD long hot rifle streak, RAY-85 wavy green laser + green zap, CANDY SIX toy cap gun (cap pop, smoke, faint tick). Hits are still instant.
- [ ] IN-GAME MISS RICOCHET (#86): the title-marquee white-hot spark burst now happens on every miss on the environment.
- [ ] AQUA PRO shots +2.5 dB (#85).

## BEE HIVE, stage 5 (0.018)
- [ ] A honeycomb wall (7x4 live cells, Beginner plays the middle 5 columns) in a wooden hive frame at dusk, APIARY sign, smoker, honey drips.
- [ ] Plates, bombs, your three decoys and hidden bombs flip UP out of the cells on a hinge, stay, flip back. Same pop windows / aim travel / spare shots as the range.
- [ ] LARVAE: a grub grows and wriggles, the cell glows umber -> lemon, a ring of six lights fills, then it shakes and hatches into a BEE (flies off), a TARGET (+150 bonus) or a BOMB. Readable? Fun to pre-aim?
- [ ] BEES crawl and hop over everything. They never block a shot. Shooting one = no penalty, 2 s FRENZY (faster, louder buzz). Annoying or fun?
- [ ] Patterns: row on a beat, column bottom to top, snake through cells, ping-pong then bomb, deep cell (hidden column in one cell), the wall (6-8 at once).
- [ ] Variants: HIVE 1 HONEYCOMB (unlimited), HIVE 2 ROYAL JELLY (8 per mag, more larvae), HIVE 3 SWARM (12 per mag, many bees, frenzies on their own).
- [ ] Sounds are synth placeholders: beePass, beeFrenzy, beeHit, larvaHatch, honeyDrip, a quiet hive buzz bed.
- [ ] Not built: lights-out on the comb, turncoats on the comb, a bee on the duck's hat.
- [ ] HIGH SCORES now fits 17 rows (five stages).

## Practice mode (0.008)
- [ ] First sign in FREE PLAY; no timer/quota/lives; tier signs above the duck's head; ESC to finish (desktop).
- [ ] #77 MOBILE: a crimson FINISH sign left of the tier signs ends practice (touch only). (0.015)

## Known open
- [ ] #78 (0.016): balloons and the duck cameo now fly by WHILE targets are up (they start over a busy range and never pause the stream; measured ~90% cross with a plate up).
- #79 Lights out needs tinkering later (Jon), details to come.
- [x] #53 free-play results now have AGAIN / BACK signs and no auto-advance (0.015).
- Duck mood re-pick by ear: http://localhost:8790/review/sfx-fx/index.html (local only).
- Versus with two real players not tested since 0.010 (deferred decoy penalty, magazine for P2).
- New sound events: 6 takes each of turntick / lightsout / lightson / duckcameo / duckcameohit are on the effects review page (http://localhost:8790/review/sfx-fx/index.html, local only). Pick, then they get wired.

## Next
- Friday 2026-10-31 after the weekly reset: BEE HIVE stage (brief first).
- Then: another Point Blank stage or the rail-shooter engine talk. Hub = its own session (prompt on your Desktop).
