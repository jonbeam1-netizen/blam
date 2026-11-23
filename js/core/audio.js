'use strict';
/* B.L.A.M. core/audio.js -- BLAM.SFX: the sound router. Sounds are synthesized (js/core/sfx-*.js, loaded right after
   this file) except the core events, which play recorded samples (see SAMPLES below). The engine emits every sound
   event through BLAM.SFX.play(name, opts).
   opts may carry: { u, v } (screen pos 0..1, for stereo pan), { by } (versus player 0/1), { n } (count),
   { pts } (score), { step } (range distance step, 0 = far), { tier }.

   Events emitted (name : when):
     shot        : the gun fires (any screen)
     hit         : a target is hit (opts.pts, opts.step)
     miss        : a shot hits nothing shootable during a stage
     reload      : an automatic magazine reload starts (opts.time = seconds)
     reloadDone  : the reload finished
     empty       : trigger pulled with no ammo (hard cap spent, or while reloading)
     bomb        : a bomb target was shot (life -1)
     bystander   : a bystander was shot (life -1)  [hook for later stages]
     lifeLost    : a heart was lost (stage failed, bomb, bystander)
     stageStart  : the countdown finished, targets start
     stageClear  : results: quota met
     stageFail   : results: quota missed
     quota       : the quota was just reached mid-stage
     tick        : last 5 seconds, once per second (opts.n = seconds left)
     countdown   : 3-2-1 beeps (opts.n), then 'go'
     go          : "BLAM!" at the start of a stage
     menuShoot   : a menu sign was shot
     menuHover   : the mouse moved onto a menu sign
     duckHit     : Deputy Duck was shot
     duckHappy / duckAngry : his reactions (no longer sent during play: a hit is a silent hop, angry only follows duckHit)
     duckHeckle  : his LAUGH (main.js duckReact('laugh'), every 3rd miss in a run; the menus' ta-da 'present' too)
     targetIn    : a target swings in (opts.u)            } silent off the play screen (the title-range paddles)
     targetStep  : a range paddle scoots forward          }
     gameOver, continue, courseClear, newRecord
     vsJoin, vsLeave, vsWin, vsLose, vsTaken (the other player took a target first)
     skin        : gun skin changed (key 4 / settings)
     ricochet    : the title marquee board was shot (spark burst + bulb flicker; opts.u)
   ALLEY (stage 2):
     bystanderIn : a bystander steps out (opts.u, opts.who = 'cook' | 'kid' | 'lady'); crooks send targetIn
     pigeon      : a pigeon takes off (opts.u)
   BONEYARD (stage 3):
     skullThrow  : a skeleton throws its skull at the camera (opts.u)
     skullBonk   : a thrown skull nobody shot bonks the screen (with a small camera shake)
     boneRattle  : a skeleton rattles as it climbs out of the heap (opts.u)
     bombFlip    : a bomb skull's candle went out and it flipped into a shootable skull (opts.u)
     batFlap     : a bat flies across (opts.u = 0 from the left, 1 from the right)
     rocketLaunch: SKY SHOW rocket leaves a barge (opts.u, opts.bomb)
     rocketBurst : a firework bursts (opts.u, opts.type peony|ring|willow|crackle|letter, opts.height)
     rocketFizzle: a rocket fizzles out unshot (opts.u)
     chain       : a chain burst (opts.n link number, opts.u)
     finale      : the B.L.A.M. finale launches
   INVASION (stage 6):
     saucerIn    : a saucer warps in far out (opts.u, opts.size 0-2)
     saucerHit   : a saucer is shot to bits (opts.u, opts.size; 'hit' plays too)
     landing     : a saucer reached the atmosphere unshot (opts.u; the life follows as 'bomb' + 'lifeLost')
     beamOn / beamOff : the abduction beam switches on / off (opts.u); duckCameo / duckCameoHit as the range's
     mothershipIn: the mothership arrives (opts.u)
     shieldPop   : a mothership shield plate is shot off (opts.u, opts.n = plates left in front of the core)
     coreHit     : the mothership core is shot (the ship blows; 'finale' follows on a clear)
     shootingStar: a shooting star streaks across (very quiet; opts.u)
     waveStart   : WAVE n begins (opts.n)
     + the ambience bed 'invasion' (quiet space hum)
   LASER TAG (stage 7):
     taggerIn    : a tagger (opts.team 'red') or a teammate ('green') pops up (opts.u)
     dotCharge   : the aiming dot closes on you, one beep per sixth of its slide (opts.u, opts.k 0-5: higher and louder)
     taggerFire  : a dot landed: the tagger's phaser PEW (opts.u); the life follows (the engine's 'bomb' sound is swapped
                   for 'vestDown' in that one call, so a laser hit doesn't explode) + 'lifeLost'
     vestDown    : YOUR vest was tagged: the buzzer + power-down
     tagHit      : a tagger's vest chirps off (opts.u, opts.zone 'sensor' | 'body'; 'hit' plays too)
     friendlyFire: a teammate (or the ref) was shot (opts.u; 'bystander' + 'lifeLost' play too)
     refWhistle  : the referee strolls in, or was shot (opts.foul: two blasts)
     fogBurst    : the fog machine blasts (a fog burst starts)
     baseOpen / baseHit : the enemy base opens (siren) / its core is shot (+500)
     gameOn      : the announcer's "GAME ON!" at the stage start
     + the ambience bed 'lasertag' (UV-tube hum, a muffled 90s beat, far-off pews)
   SKEE BALL (stage 8):
     ballRoll    : a ball is released up a lane: the clack + its rumble (opts.u, opts.d = the roll time s)
     ballJump    : a ball leaves the ramp lip (opts.u)
     pocket      : a ball drops into a pocket (opts.u, opts.ring 10 / 20 / 30 / 40 / 50 / 100: the ding climbs by ring)
     ballKick    : a ball was shot in the air: the wooden clonk (opts.u; 'hit' plays too); it kicks to another pocket
     shuffleBell : the LIGHTS SHUFFLE telegraph (0.5 s before green / red swap; opts.wave 1 at a wave break)
     ticketSpray : the finale: every ticket dispenser sprays ('finale' plays too)
     jackpot     : a jackpot rain's first gold plate / a ball kicked into a 100 pocket (opts.u)
     + targetIn / bombReveal / duckCameo / duckCameoHit as the range's; the ambience bed 'skeeball' (arcade murmur, bulb buzz, surf)
   CONVEYOR (stage 9):
     itemIn      : an item rides out of a belt's tunnel mouth (opts.u, opts.belt 0 front / 1 middle / 2 back)
     beltReverse : the BELT REVERSE telegraph: the klaxon, 0.5 s before a belt runs backwards (opts.u, opts.belt)
     pressDown   : the stamping press slams down over the middle belt (opts.u)
     sorterArm   : the sorter arm swings in to pluck an item (opts.u)
     sheetStamp  : the finale: the press punches B.L.A.M. into the steel sheet ('finale' plays as it rolls out)
     + bombReveal / turnTick (the press's turncoats) as the range's; the ambience bed 'conveyor' (the belt hum, motors, far clanks)
   DOPPELDUCKS (stage 10):
     curtain     : the lineup curtain rises (opts.up 1) or drops (opts.up 0: ends in a soft thump)
     lineupShuffle : behind the dropped curtain the lineup is shuffled (webbed feet scuffling, muffled quacks)
     tellGlance  : a NERVOUS FAKE gives itself away (opts.u, opts.kind 'glance' | 'sweat' | 'gulp')
     swapWhistle : THE SWAP telegraph, 0.75 s before two neighbours hand over a hat / glasses (opts.u)
     fakeRun     : a fake BREAKS FOR IT when the wave's window runs out (opts.u)
     fakePop     : a fake was shot: a feather poof + a squawk (opts.u; 'hit' plays too)
     cardsUp     : the finale: the real ducks hold up B. L. A. M. and quack in time ('finale' + 'duckHappy' play too)
     + duckAngry on friendly fire (a real duck shot: 'bystander' + 'lifeLost' play too); the ambience bed 'doppelducks'
       (K.stageBeds.lineup: the strip lights' hum, the wall clock ticking, a distant typewriter)
   GROCERY RUN (stage 11; recipes + the bed are defined in stages/grocery.js with SFXKit.def / K.stageBeds):
     shelfPop    : a product was shot off its shelf: a cartoon pop + a bag crinkle (opts.u; 'hit' plays too)
     cartClunk   : a shot product lands in the cart (a wire-basket clank + a soft thump)
     veggieClimb : a veggie starts climbing the cart: little scrambling footsteps (opts.u)
     veggiePop   : a climbing veggie was shot: a squelchy crunch (opts.u; 'hit' plays too)
     veggieIn    : a veggie got into the cart unshot: the THUD (round 3: no life lost; it throws snacks out until shot)
     cartJolt    : a climber's grasp jolts the cart: a wire clink + a short rattle (opts.u; opts.big = two grasps at once)
     snackOut    : a veggie in the cart flings a snack out: a crinkle, a whoosh, a cheeky hup (opts.u)
     swingShot   : a rope swinger shot mid-swing: the +100 bonus ding (opts.u; veggiePop + 'hit' play too)
     waveIn      : a climber wave is coming: a scurry of little feet + two squeaky hups (opts.u)
     ropeSwing   : a rope swinger swings in: a rope creak, a whoosh, a tiny wheee (opts.u)
     zipLine     : a zipline rider slides down: a metallic zzzip (opts.u)
     scanBeep    : the finale: the cashier duck scans the pile, one beep per item (opts.n)
     receiptPrint: the finale: the receipt prints up out of the register ('finale' plays too; the HUD duck cheers)
     + the ambience bed 'grocery' (K.stageBeds.market: a freezer hum, a faint fluorescent buzz, a far cart's wheels rattling)
   MARSH HUNT (stage 12; recipes + the bed are defined in stages/marsh.js with SFXKit.def / K.stageBeds):
     birdBurst   : a tin bird bursts up out of the reeds: a reed rustle, a flurry of tin wings, a toy chirp (opts.u)
     birdFlap    : a flying bird changes heading: three stiff tin flaps + a wind-up tick (opts.u)
     birdHit     : a bird was shot: a tin clank, a squawk, a spring boing ('hit' plays too)
     birdFall    : the shot bird drops into the reeds after its 0.3 s freeze: a falling whistle + a swish / splash (opts.u)
     birdAway    : a bird got away off the edge: a fading flutter + two receding chirps (opts.u; no penalty)
     dogUp       : the dog pops up out of the reeds: a reed swish + a "hup!"
     dogLaugh    : a double miss (or a round with no bird): heh-heh-heh on a belly-slap rhythm (opts.u)
     dogCheer    : a perfect round (10 of 10) / the finale: a rising "yahoo!" over a three-note toot
     roundBanner : ROUND n: a duck-call toot (two nasal honks) + a ding (opts.n)
     + the ambience bed 'marsh' (K.stageBeds.marsh: crickets, a frog now and then, water lapping, wind in the reeds)
   THE DOCK (stage 13; recipes + the bed are defined in stages/dock.js with SFXKit.def / K.stageBeds):
     cannonFire  : a pirate ship's gun port fires: a deep boom, a crack, the roll off the bay (opts.u)
     ballWhistle : a cannonball past 42 % of its flight: a faint falling whistle (opts.u)
     ballPop     : a cannonball was shot: an iron clang, a crunch, a shower of iron bits (opts.u; 'hit' plays too)
     hullThud    : an unshot ball hits the rowboat: a hollow wooden thud + a plank creak ('bomb' + 'lifeLost' play too)
     splash      : water spray + drips: at a hull hit, and when a shot ball's bits land (opts.u; opts.small = the bits)
     flagUp      : the finale: a white flag runs up a mast: rope zip, two cloth flaps, a ding (opts.n 0-3, pitch steps)
     + the ambience bed 'dock' (K.stageBeds.harbour: the sea on the quay, a gull now and then, a mooring rope creaking, a far buoy bell)
   MOLE HOLES (stage 14; recipes + the bed are defined in stages/moles.js with SFXKit.def / K.stageBeds):
     molePop     : a mole pops up out of its hole: a cartoon "pop!", a dirt thump, crumbs (opts.u)
     moleDown    : a mole ducks back down unshot: a short slide-whistle drop + a soft dirt scuff (opts.u)
     moleBonk    : a mole was shot: a wooden BONK, a squeaky "eek", stars twinkling (opts.u; 'hit' plays too)
     bombUp      : a bomb pops up out of a hole: an iron clunk on the rim + the fuse fizzing (opts.u; shooting it = 'bomb' + 'lifeLost')
     moleCards   : the finale: four quick rising pops (the moles come up with B. L. A. M.) + a little ta-daa ('finale' plays too)
     + the ambience bed 'moles' (K.stageBeds.lawn: a breeze, birds chirping now and then, the sprinkler ticking round and ratcheting back)
   SOCCER (stage 15; recipes + the bed are defined in stages/soccer.js with SFXKit.def / K.stageBeds):
     ballKick    : a boot meets the ball: a leather thump, a slap, a grass scuff (opts.u; a goal also plays 'hit', a catch does not)
     goalieDive  : the goalie dives for a kick: a whoosh + a little "hup!" (opts.u; not for a ball straight at him)
     goalieCatch : a save: a glove smack on the ball + a deflated "ohhh" from the crowd (opts.u)
     netSwish    : a goal: the ball in the net, a soft swish + the frame's rope rattle (opts.u)
     whistle     : the referee's pea whistle: the kickoff, a lost ball (opts.long = the full-time blast at the finale)
     crowdCheer  : a goal: the stand roars with whoops (opts.big = the finale: longer)
     + the ambience bed 'soccer' (K.stageBeds.pitch: the crowd murmuring, a far "o-LE!" chant now and then, a far whistle, wind in the flags)
   Internal (the router plays these itself): duckScared, duckRelief, duckHeckle, duckCheer, duckSad (Deputy Duck's
   pose changes, watched on BLAM.G.duck.pose; duckQuiet(s) mutes the scared / relief ones for s seconds, used by the
   bomb's silent scared face), the title-menu chiptune and a quiet ambience bed per stage.

   SAMPLES: js/core/sfx-samples.js loads assets/sfx/manifest.json + wavs (decoded on the first unlock) and registers
   itself via registerSampler(). The ROUTE table below sends these events to sample sets; any set that is absent or
   not decoded yet falls back to the synth recipe. The files are pre-balanced against each other, so the per-event MIX
   trims do not apply to them; one SAMPLE_GAIN sets the whole sample layer against the synth events (SHOT_GAIN on top
   for the gun shots only, +3 dB). Every sample fades in over 4 ms (no click at the start of a buffer).
     shot      -> shot.<skin> (skin = aquapro | hotrod | ray85 | candysix from the gun), +-3 % pitch; cuts a playing reload
     reload    -> reload.<skin> (reloadDone is then silent)
     hit       -> hitBreak (+-3 %) + hitDing 12 ms later, +1 semitone per consecutive hit (cap +7; reset on miss / stageStart)
     miss      -> synth miss + a ricochet sample at a random pan in [-0.8, 0.8]; ricochet (title marquee) -> the sample
     bomb      -> bomb (synth off), straight to the master bus while the sfx bus ducks ~4 dB for 0.3 s
     duck*     -> the set of the same name (+-5 %); one duck line at a time (a new one cuts the last, 60 ms fade)
   Voice limits for samples: 4 shots, 4 hits, 1 reload, 2 bombs, 1 duck. render() is offline and synth-only (no samples).

   API (all calls are safe before the first click: they no-op until the AudioContext exists):
     play(name, opts)          setVolume(0..1) / volume      setMusicVolume(0..1) / musicVolume
     muted (get/set), toggleMute()  (key M also toggles)     music(on)   duck(pose)   duckQuiet(secs)   ready (bool)
     SAMPLE_GAIN / SHOT_GAIN (get/set, live: for tuning by ear from the console)
     render(name, opts, secs) -> Promise<AudioBuffer> (offline, through the same mixer)   measure(buffer)
     samples (debug: { ready, sets, missing }, from sfx-samples.js)   registerSampler(s)   _mix (the live mixer)
   Settings live in BLAM.Save.settings: sfxVolume (0.35), musicVolume (0.35), muted (false), music (true).
*/
window.BLAM = window.BLAM || {};
(function (B) {
const EVENTS = ['shot', 'hit', 'miss', 'reload', 'reloadDone', 'empty', 'bomb', 'bystander', 'lifeLost', 'stageStart',
  'stageClear', 'stageFail', 'quota', 'tick', 'countdown', 'go', 'menuShoot', 'menuHover', 'duckHit', 'duckHappy', 'duckAngry',
  'targetIn', 'targetStep', 'gameOver', 'continue', 'courseClear', 'newRecord', 'vsJoin', 'vsLeave', 'vsWin', 'vsLose', 'vsTaken', 'skin',
  'ricochet', 'bystanderIn', 'pigeon', 'skullThrow', 'skullBonk', 'boneRattle', 'bombFlip', 'batFlap',
  'rocketLaunch', 'rocketBurst', 'rocketFizzle', 'chain', 'finale', 'bombReveal'];
const AC = window.AudioContext || window.webkitAudioContext;
const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
const kit = () => B.SFXKit || null;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const log = [];
const setting = (k, d) => { try { const s = B.Save && B.Save.settings; return s && s[k] != null ? s[k] : d; } catch (e) { return d; } };
const store = (k, v) => { try { if (B.Save) B.Save.set(k, v); } catch (e) {} };

// ---------- mixer: sfx / music / ambience buses -> master (volume) -> glue compressor -> limiter -> soft clip ----------
// per-event loudness trims, fitted with SFX.render so each event lands on its target short-term loudness (fitted at
// volume 0.5; the 0.35 default sits ~3 dB under that) (see review/phase4/sound/report.md): the one place to rebalance the mix
const MIX = {
  shot: 1.58, hit: 2.51, miss: 1.76, reload: 1.76, reloadDone: 3.16, empty: 3.05, bomb: 1, bystander: 1,
  lifeLost: 2.14, stageStart: 1.07, stageClear: 1.95, stageFail: 2.54, quota: 2.88, tick: 3.16, countdown: 1.84,
  go: 2.48, menuShoot: 2.48, menuHover: 3.43, duckHit: 2.85, duckHappy: 2.95, duckAngry: 1.35, targetIn: 3.76,
  targetStep: 5.82, gameOver: 1.91, continue: 4.03, courseClear: 2.14, newRecord: 7.76, vsJoin: 5.69, vsLeave: 5.69,
  vsWin: 2.26, vsLose: 2.16, vsTaken: 1.6, skin: 2.21, ricochet: 3.89, bystanderIn: 4.22, pigeon: 1.14,
  skullThrow: 4.37, skullBonk: 1.45, boneRattle: 7.08, bombFlip: 4.84, batFlap: 8, rocketLaunch: 1.66,
  rocketBurst: 1.4, rocketFizzle: 4.37, chain: 2.69, finale: 1, duckHeckle: 2.11, duckScared: 1.48, duckRelief: 4.95,
  duckCheer: 2.88, duckSad: 1.53
};
const DEF_VOL = 0.35, DEF_MUSIC = 0.35;   // defaults for Save.settings.sfxVolume / musicVolume (owner: ~0.35, lots of headroom)
const VOL_SCALE = 0.6;          // master gain = volume * VOL_SCALE (default 0.35 -> 0.21: single events stay under the limiter)
const MAX_VOICES = 32;          // all events together; low-priority events drop first when busy
const MENU_SCREENS = { title: 1, settings: 1, tiers: 1, free: 1, scores: 1, lobby: 1 };
function softClip() {             // identity below 0.6, then a smooth knee toward 0.95: the output can never reach full scale
  const n = 2048, c = new Float32Array(n);
  for (let i = 0; i < n; i++) { const x = i / (n - 1) * 2 - 1, a = Math.abs(x); c[i] = Math.sign(x) * (a <= 0.6 ? a : 0.6 + 0.35 * Math.tanh((a - 0.6) / 0.35)); }
  return c;
}
function buildMixer(c) {
  const K = kit(), m = {}, g = v => { const n = c.createGain(); n.gain.value = v; return n; };
  m.sfx = g(1); m.music = g(0); m.amb = g(1); m.master = g(0); m.verbIn = g(1);   // silent until applyVolume()
  m.comp = c.createDynamicsCompressor();          // gentle glue: only the dense moments (bomb + hit + shot) get touched
  m.comp.threshold.value = -16; m.comp.knee.value = 10; m.comp.ratio.value = 3; m.comp.attack.value = 0.004; m.comp.release.value = 0.2;
  m.lim = c.createDynamicsCompressor();           // brick-wall-ish limiter
  m.lim.threshold.value = -6; m.lim.knee.value = 0; m.lim.ratio.value = 20; m.lim.attack.value = 0.001; m.lim.release.value = 0.09;
  m.trim = g(0.8);                                // takes back the compressors' automatic make-up gain
  m.clip = c.createWaveShaper(); m.clip.curve = softClip();
  m.sfx.connect(m.master); m.music.connect(m.master); m.amb.connect(m.master);
  if (K) { m.verb = c.createConvolver(); m.verb.buffer = K.impulse(c, 1.3, 3.4); m.verbOut = g(0.55); m.verbIn.connect(m.verb).connect(m.verbOut).connect(m.master); }
  m.master.connect(m.comp).connect(m.lim).connect(m.trim).connect(m.clip).connect(c.destination);
  return m;
}
let ctx = null, M = null, unlocked = false, autoSuspended = false;
const state = {};               // per event: { last (variant), lastT, flam }
let active = [];                // live voices { name, g, end, pri }
function applyVolume() {
  if (!M) return;
  const now = ctx.currentTime, mute = SFX.muted ? 0 : 1;
  M.master.gain.setTargetAtTime(SFX.volume * VOL_SCALE * mute, now, 0.03);
  M.music.gain.setTargetAtTime(SFX.musicVolume * 0.9, now, 0.05);
}

// ---------- SAMPLES: recorded files for the core events (loaded by sfx-samples.js) ----------
let SAMPLE_GAIN = 0.9;          // the whole sample layer against the synth events (match by ear)
let SHOT_GAIN = 1.41;           // the gun shots only, on top of SAMPLE_GAIN (+3 dB, #56)
let DING_GAIN = 2.8;            // the glass ding on a target hit (+9 dB, Jon 2026-11-01: 'i cant hear it at all')
const SKIN_GAIN = { aquapro: 1.33 };   // per-gun trim by ear (Jon 2026-10-30: AQUA PRO sat quieter; its takes peak 3-4 dB under the others)
const SKIN_KEYS = ['aquapro', 'hotrod', 'ray85', 'candysix'];   // guns.js SKINS order (the index fallback)
const SKIN_IDS = { justifier: 'hotrod', guncon: 'aquapro', zapper: 'ray85', revolver: 'candysix' };   // guns.js SKINS ids
const DUCK_SETS = ['duckScared', 'duckRelief', 'duckHeckle', 'duckCheer', 'duckSad', 'duckHappy', 'duckAngry', 'duckHit'];
const SAMPLE_SETS = [].concat(SKIN_KEYS.map(k => 'shot.' + k), SKIN_KEYS.map(k => 'reload.' + k), ['hitBreak', 'hitDing', 'ricochet', 'bomb'], DUCK_SETS);
const SAMPLE_MAX = { shot: 4, hit: 4, ding: 4, reload: 1, bomb: 2, duck: 1, ricochet: 3 };
const DEF0 = { max: 3, gap: 0.02, flamMax: 2, gain: 1, pv: 0, dv: 0, verb: 0, pan: 1, pri: 3, v: [] };   // a routed event with no recipe
let sampler = null, hitStreak = 0, dingStep = 0;
const live = {};                // group -> sample handles (newest last)
const jit = p => 1 + (Math.random() * 2 - 1) * p;
const randPan = () => (Math.random() * 2 - 1) * 0.8;
const panOf = (o, def) => { const u = o.u != null && isFinite(o.u) ? o.u : 0.5; return clamp((u - 0.5) * 1.5 * (def.pan != null ? def.pan : 1), -0.85, 0.85); };
// the current gun skin: the gun's own id, else main.js's index, else the saved setting
function skinKey() {
  try { const g = B.G && B.G.gun, k = g && SKIN_IDS[g.skinId]; if (k) return k; } catch (e) {}
  const i = (B.G && B.G.skin != null ? B.G.skin : setting('skin', 0)) | 0;
  return SKIN_KEYS[((i % 4) + 4) % 4];
}
const hasSet = set => !!(sampler && sampler.has(set));
function sample(group, set, name, pri, o) {
  if (!hasSet(set)) return null;
  const now = ctx.currentTime, L = live[group] = (live[group] || []).filter(h => h.end > now);
  for (let i = 0; i <= L.length - SAMPLE_MAX[group]; i++) L[i].stop(group === 'duck' ? 0.06 : 0.015);   // newest wins
  const h = sampler.play(set, { gain: SAMPLE_GAIN * (o.gain != null ? o.gain : 1), pan: o.pan, rate: o.rate, delay: o.delay, out: o.out });
  if (!h) return null;
  h.name = name; h.pri = pri; L.push(h); active.push(h);   // counted in status / MAX_VOICES like a synth voice
  return h;
}
function stopGroup(group, fade) { (live[group] || []).forEach(h => h.stop(fade)); }
// event -> samples; f = flam gain (1 for a lone event), d = flam delay. Returns true when the synth recipe is replaced.
const ROUTE = {
  shot(o, def, f, d) {
    stopGroup('reload', 0.015);
    const sk = skinKey();
    return !!sample('shot', 'shot.' + sk, 'shot', def.pri, { gain: f * SHOT_GAIN * (SKIN_GAIN[sk] || 1), delay: d, pan: panOf(o, def), rate: jit(0.03) });
  },
  reload(o, def, f, d) { return !!sample('reload', 'reload.' + skinKey(), 'reload', def.pri, { gain: f, delay: d, pan: panOf(o, def) }); },
  reloadDone() { return hasSet('reload.' + skinKey()); },          // muted: the reload sample already has the clack
  hit(o, def, f, d) {
    const p = panOf(o, def);
    if (!sample('hit', 'hitBreak', 'hit', def.pri, { gain: f, delay: d, pan: p, rate: jit(0.03) })) return false;
    sample('ding', 'hitDing', 'hitDing', def.pri, { gain: f * DING_GAIN, delay: d + 0.012, pan: p, rate: Math.pow(2, dingStep / 12) });
    return true;
  },
  miss(o, def, f, d) { sample('ricochet', 'ricochet', 'ricochet', def.pri, { gain: f, delay: d, pan: randPan() }); return false; },
  ricochet(o, def, f, d) { return !!sample('ricochet', 'ricochet', 'ricochet', def.pri, { gain: f, delay: d, pan: randPan() }); },
  bomb(o, def, f, d) {
    const h = sample('bomb', 'bomb', 'bomb', def.pri, { gain: f, delay: d, pan: panOf(o, def), out: M.master });
    if (!h) return false;
    try {                         // duck the rest of the sfx bus ~4 dB for 0.3 s so the explosion reads
      const g = M.sfx.gain, now = ctx.currentTime;
      g.cancelScheduledValues(now); g.setValueAtTime(g.value, now);
      g.setTargetAtTime(0.63, now, 0.012); g.setTargetAtTime(1, now + 0.3, 0.08);
    } catch (e) {}
    return true;
  }
};
DUCK_SETS.forEach(n => {
  ROUTE[n] = (o, def, f, d) => {
    if (!hasSet(n)) return false;
    const now = ctx.currentTime;  // #70: duck lines never overlap. A new line while one plays is skipped (swallowed, no
    if (n !== 'duckHit' && active.some(x => x.end > now && /^duck/.test(x.name))) return true;   // synth fallback); only
    active.forEach(x => { if (!x.stop && x.end > now && /^duck/.test(x.name)) steal(x, now, 0.02); });   // the hit cuts in
    return !!sample('duck', n, n, def.pri, { gain: f, delay: d, pan: panOf(o, def), rate: jit(0.05) });
  };
});

// ---------- one voice ----------
function voice(name, o, c, mix, offline, pre = 0) {
  const K = kit(), route = !offline && ROUTE[name], def = (K && K.lib[name]) || (route ? DEF0 : null);
  if (!def || !c || !mix) return null;
  const now = c.currentTime, s = state[name] || (state[name] = { last: -1, lastT: -99, flam: 0, n: 0 });
  if (!offline) {
    if (def.cool && now - s.lastT < def.cool) return null;
    if (def.chance && Math.random() > def.chance(o)) return null;
    active = active.filter(x => x.end > now);
    if (active.length >= MAX_VOICES && def.pri < 2) return null;
    if (active.length >= MAX_VOICES + 12 && def.pri < 4) return null;   // hard ceiling: only the big moments get through
  }
  let g = def.gain * (MIX[name] != null ? MIX[name] : 1), delay = (def.delay ? def.delay(o, SFX.since) : 0) + pre;
  if (!offline && now - s.lastT < def.gap) {                // a flam: several in the same instant -> one strong + a few softer
    if (++s.flam > def.flamMax) return null;
    g *= Math.pow(0.6, s.flam); delay += 0.011 * s.flam;
  } else s.flam = 0;
  if (route) {                                              // samples first; the recipe is the fallback
    if (route(o, def, Math.pow(0.6, s.flam), 0.011 * s.flam)) { s.lastT = now; s.n++; return 1; }
    if (!def.v.length) return null;
  }
  if (!offline) {
    const mine = active.filter(x => x.name === name);       // voice limit per event: the newest wins
    for (let i = 0; i <= mine.length - def.max; i++) steal(mine[i], now);
  }
  s.lastT = now; s.n++;
  const vg = c.createGain(); vg.gain.value = g;
  let out = vg, pan = null;
  if (c.createStereoPanner) {
    pan = c.createStereoPanner();
    const u = o.u != null && isFinite(o.u) ? o.u : 0.5;
    pan.pan.value = clamp((u - 0.5) * 1.5 * def.pan, -0.85, 0.85);
    vg.connect(pan); out = pan;
  }
  out.connect(mix.sfx);
  if (def.verb > 0 && mix.verbIn) { const sg = c.createGain(); sg.gain.value = def.verb; out.connect(sg).connect(mix.verbIn); }
  // variant: round robin, never the same one twice in a row
  const nv = def.v.length;
  let i = 0;
  if (nv > 1) {
    const r = Math.random;
    const v0 = { o, stage: curStage(), r: (a, b) => a + r() * (b - a) };
    if (def.pick) i = def.pick(v0, nv, s.last) | 0;          // a custom picker avoids repeats itself (stage pools)
    else { i = Math.floor(r() * nv); if (i === s.last) i = (i + 1 + Math.floor(r() * (nv - 1))) % nv; }
  }
  s.last = i;
  const R = Math.random, v = {
    ctx: c, out: vg, pan, t: now + 0.004 + delay, o, i, stage: curStage(), n: s.n,
    p: Math.pow(2, (R() * 2 - 1) * def.pv / 12), d: 1 + (R() * 2 - 1) * def.dv,
    r: (a, b) => a + R() * (b - a), pick: arr => arr[Math.floor(R() * arr.length)], chance: p => R() < p
  };
  const len = (+def.v[i](v) || 1) + delay + 0.05;
  if (!offline) {
    const rec = { name, g: vg, end: now + len, pri: def.pri };
    active.push(rec);
    setTimeout(() => { try { vg.disconnect(); if (pan) pan.disconnect(); } catch (e) {} }, (len + 0.5) * 1000);
  }
  return len;
}
function steal(rec, now, tau = 0.012) {
  try { rec.g.gain.cancelScheduledValues(now); rec.g.gain.setTargetAtTime(0, now, tau); } catch (e) {}
  rec.end = now;                // drop it from the counts
}
function curStage() { try { return (B.G && B.G.run && B.G.run.stage) || ''; } catch (e) { return ''; } }

// ---------- the public object ----------
const SFX = {
  EVENTS, log, debug: false, mix: MIX, SAMPLE_SETS,
  get SAMPLE_GAIN() { return SAMPLE_GAIN; }, set SAMPLE_GAIN(x) { if (isFinite(+x)) SAMPLE_GAIN = +x; },
  get SHOT_GAIN() { return SHOT_GAIN; }, set SHOT_GAIN(x) { if (isFinite(+x)) SHOT_GAIN = +x; },
  get DING_GAIN() { return DING_GAIN; }, set DING_GAIN(x) { if (isFinite(+x)) DING_GAIN = +x; },
  get ready() { return !!(ctx && unlocked); },
  get ctx() { return ctx; },
  get _mix() { return M; },
  // sfx-samples.js hands over { has(set), play(set, opts) -> handle, unlock(ctx) }
  registerSampler(s) { sampler = s || null; if (sampler && ctx && sampler.unlock) sampler.unlock(ctx); },
  // debugging: what is running right now
  get status() { const now = ctx ? ctx.currentTime : 0; return { state: ctx ? ctx.state : 'none', voices: active.filter(x => x.end > now).length, music: !!music, bed: bedId, duckAuto }; },
  get volume() { return clamp(+setting('sfxVolume', DEF_VOL) || 0, 0, 1); },
  get musicVolume() { return clamp(+setting('musicVolume', DEF_MUSIC) || 0, 0, 1); },
  get muted() { return !!setting('muted', false); },
  set muted(on) { store('muted', !!on); applyVolume(); },
  setVolume(x) { store('sfxVolume', clamp(+x || 0, 0, 1)); applyVolume(); },
  setMusicVolume(x) { store('musicVolume', clamp(+x || 0, 0, 1)); applyVolume(); },
  toggleMute() { SFX.muted = !SFX.muted; return SFX.muted; },
  music(on) { store('music', !!on); },
  // seconds since an event last played (99 if never)
  since(name) { const s = state[name]; return ctx && s ? ctx.currentTime - s.lastT : 99; },
  play(name, opts) {
    log.push([Math.round(performance.now()), name, opts || null]); if (log.length > 40) log.shift();
    try {
      hooks(name, opts || {});
      if (!ctx || !unlocked || SFX.muted) return;
      if (PLAY_ONLY[name] && !(B.G && B.G.screenName === 'play')) return;   // the title-range paddles are silent (#64)
      voice(name, opts || {}, ctx, M, false);
    } catch (e) { if (SFX.debug) console.warn('SFX', name, e); }
  },
  // Deputy Duck's voice: 'scared' | 'relief' | 'present' / 'laugh' (heckle) | 'cheer' | 'sad' | 'happy' | 'angry' | 'hit'.
  // Calling it from outside turns off the built-in pose watcher (so nothing plays twice).
  duck(pose, auto) {
    if (!auto) duckAuto = false;
    const n = DUCK_POSES[pose]; if (n) SFX.play(n);
  },
  // the pose watcher skips scared / relief quacks for the next secs (the bomb's silent scared face, #61)
  duckQuiet(secs = 1) { duckQuietUntil = Math.max(duckQuietUntil, performance.now() + Math.max(0, +secs || 0) * 1000); },
  // offline render through a fresh copy of the mixer at the current volume (for tests / the sound report)
  render(name, opts, secs = 2, sr = 44100, pre = 0) {
    if (!OAC) return Promise.reject(new Error('no OfflineAudioContext'));
    const oc = new OAC(2, Math.ceil(secs * sr), sr), mix = buildMixer(oc);
    mix.master.gain.value = SFX.volume * VOL_SCALE; mix.music.gain.value = SFX.musicVolume * 0.9;
    if (name === '@music' || name.indexOf('@bed:') === 0) {
      const K = kit(), bed = name === '@music' ? K.music.start(oc, mix.music) : K.beds[name.slice(5)](oc, mix.amb);
      for (let t = 0; t < secs; t += 0.1) bed.tick(t + 0.25);   // schedule everything up front
    } else voice(name, opts || {}, oc, mix, true, pre);
    return oc.startRendering();
  },
  // { peak, rms (loudest 50 ms window), dur (s until the last sample above -50 dBFS), clip (samples >= 0.999) }
  measure(buf) {
    const L = buf.getChannelData(0), Rr = buf.numberOfChannels > 1 ? buf.getChannelData(1) : L, sr = buf.sampleRate, W = Math.round(sr * 0.05);
    let peak = 0, last = 0, clip = 0, best = 0, acc = 0;
    for (let i = 0; i < L.length; i++) {
      const a = Math.max(Math.abs(L[i]), Math.abs(Rr[i])); if (a > peak) peak = a; if (a > 0.00316) last = i; if (a >= 0.999) clip++;
      acc += (L[i] * L[i] + Rr[i] * Rr[i]) / 2; if (i >= W) { const j = i - W; acc -= (L[j] * L[j] + Rr[j] * Rr[j]) / 2; }
      if (acc > best) best = acc;
    }
    return { peak, rms: Math.sqrt(Math.max(0, best) / W), dur: last / sr, clip };
  }
};
B.SFX = SFX;

// ---------- event hooks: ambience beds follow the stage ----------
let bed = null, bedId = '', music = null, duckAuto = true, lastPose = '', duckQuietUntil = 0, lastScaredAt = -1e9, scareVoiced = false;
const SCARED_COOL = 0.25;       // #69: one scared quack per aim (Jon: every aim quacks); this only debounces his startle hop
const DUCK_POSES = { scared: 'duckScared', relief: 'duckRelief', present: 'duckHeckle', laugh: 'duckHeckle', cheer: 'duckCheer',
  sad: 'duckSad', happy: 'duckHappy', angry: 'duckAngry', hit: 'duckHit', shot: 'duckHit' };
// poses the watcher voices itself; happy / angry / shot / laugh are main.js's business (laugh plays duckHeckle there)
const DUCK_WATCH = { scared: 1, relief: 1, present: 1, cheer: 1, sad: 1 };
const DUCK_HUSH = { scared: 1, relief: 1 };                 // what duckQuiet() silences
const PLAY_ONLY = { targetIn: 1, targetStep: 1 };          // muted whenever the play screen is not up (#64)
function hooks(name) {
  if (name === 'hit') { dingStep = Math.min(hitStreak, 7); hitStreak++; }   // the ding's streak pitch (samples)
  else if (name === 'miss' || name === 'stageStart') hitStreak = 0;
  if (name === 'stageStart') startBed(curStage());
  else if (name === 'stageClear' || name === 'stageFail' || name === 'gameOver' || name === 'vsWin' || name === 'vsLose') stopBed(1.5);
}
function startBed(id) {
  const K = kit();
  if (!ctx || !unlocked || !K || !K.beds || !K.beds[id]) return;
  if (bed && bedId === id) return;
  stopBed(0.6);
  try { bed = K.beds[id](ctx, M.amb); bedId = id; } catch (e) { bed = null; bedId = ''; if (SFX.debug) console.warn('bed', e); }
}
function stopBed(fade) { if (bed) { try { bed.stop(fade); } catch (e) {} } bed = null; bedId = ''; }
function startMusic() { const K = kit(); if (!music && K && K.music) { try { music = K.music.start(ctx, M.music); } catch (e) { music = null; } } }
function stopMusic() { if (music) { try { music.stop(0.5); } catch (e) {} } music = null; }

// ---------- watcher: music on the menus, the stage bed during play, Deputy Duck's pose changes ----------
function watch() {
  if (!ctx || !unlocked || ctx.state !== 'running') return;
  try {
    const G = B.G, scr = (G && G.screenName) || '', now = ctx.currentTime;
    if (setting('music', true) && !SFX.muted && SFX.musicVolume > 0 && MENU_SCREENS[scr]) startMusic(); else stopMusic();
    if (music) music.tick(now + 0.3);
    const run = G && G.run;
    if (scr === 'play' && run && run.state === 'play') { if (bedId !== run.stage) startBed(run.stage); }
    else if (bed && scr !== 'play') stopBed(1.5);
    if (bed) bed.tick(now + 0.3);
    const d = G && G.duck, pose = d && d.pose;
    if (pose && pose !== lastPose) {
      const vis = !d.group || d.group.visible !== false;
      const hush = DUCK_HUSH[pose] && performance.now() < duckQuietUntil;
      let ok = duckAuto && vis && lastPose && DUCK_WATCH[pose] && !hush;
      if (ok && pose === 'scared') { if (now - lastScaredAt < SCARED_COOL) ok = false; else { lastScaredAt = now; scareVoiced = true; } }
      if (ok && pose === 'relief') { if (lastPose !== 'scared' || !scareVoiced) ok = false; scareVoiced = false; }   // one relief per voiced scare
      if (ok && (lastPose === 'scared' || lastPose === 'relief') && pose !== 'relief') ok = false;   // a return to the rest pose (ta-da on the title) is not a new line
      if (ok) SFX.duck(pose, true);
      lastPose = pose;
    }
  } catch (e) { if (SFX.debug) console.warn('SFX watch', e); }
}
setInterval(watch, 60);

// ---------- autoplay: the context is created / resumed on the first real gesture; capture phase so the click's own shot sounds ----------
function unlock() {
  if (!AC) return;
  try {
    if (!ctx || ctx.state === 'closed') { ctx = new AC({ latencyHint: 'interactive' }); M = buildMixer(ctx); active = []; music = null; bed = null; bedId = ''; applyVolume(); }
    if (ctx.state !== 'running' && !document.hidden) { const p = ctx.resume(); if (p && p.catch) p.catch(() => {}); }
    unlocked = true;
    if (sampler && sampler.unlock) sampler.unlock(ctx);    // decodes the sample files once
  } catch (e) { if (SFX.debug) console.warn('SFX unlock', e); }
}
['pointerdown', 'mousedown', 'touchstart', 'touchend', 'keydown', 'click'].forEach(ev =>
  window.addEventListener(ev, unlock, { capture: true, passive: true }));
// a hidden tab goes quiet (and its scheduler would stall anyway); it comes back on return
document.addEventListener('visibilitychange', () => {
  if (!ctx) return;
  try {
    if (document.hidden && ctx.state === 'running') { autoSuspended = true; ctx.suspend().catch(() => {}); }
    else if (!document.hidden && autoSuspended) { autoSuspended = false; ctx.resume().catch(() => {}); }
  } catch (e) {}
});
// key M: mute / unmute (M is free in main.js's key map)
try {
  if (B.Input && B.Input.onKey) B.Input.onKey(k => {
    if (k !== 'm' && k !== 'M') return;
    const m = SFX.toggleMute();
    try { if (B.G && B.G.toast) B.G.toast(m ? 'SOUND OFF (M)' : 'SOUND ON (M)', 1.0); } catch (e) {}
  });
} catch (e) {}
})(window.BLAM);
