'use strict';
/* =========================================================================================
   B.L.A.M. stages/soccer.js -- Stage 15: SOCCER (DESIGN-STAGES.md section 15, Fable; Jon answered 2026-11-01).
   SIMPLE on purpose: shoot the ball into the goal past the goalie duck. One mechanic, three variants that differ in AMMO ONLY.
   THE SET: a floodlit pitch at night seen from just behind the penalty spot (the engine's fixed camera): mowed stripes, the
   white lines of the box, the GOAL at the far end (bone posts, a diamond net that bulges), a GOALIE DUCK in it (range.js's
   placeholder voxel duck style: a red cap, a cyan keeper's jersey with a 1, big bone gloves; js/duck.js untouched), ad boards,
   a stand of little duck fans (some with flags), the flip-dot SCOREBOARD over the stand ("B.L.A.M. F.C." = the fixed logo,
   GOALS / SAVES), two floodlight towers, corner flags.
   THE MECHANIC: a BALL sits on the penalty spot. It has HIT ZONES on its face: left / right / mid (the middle third) and, on
   its lower part, lowleft / low / lowright. Shot, it is KICKED AWAY FROM THE HIT: the right side curls it to the left post,
   the left side to the right post, the middle goes straight; a LOW hit lofts it (low = under the bar, lowright = the top-left
   corner, lowleft = the top-right corner). The kick strength (flight time) is fixed per tier. The goalie shuffles side to
   side on a seeded path; at the kick he dives toward the ball. The OUTCOME is a pure function of (seed, tier, the award
   time, the zone): GOAL when the ball's spot on the goal line is further from the goalie's position at the award time than
   his reach (by tier; less for lofted balls), else CAUGHT.
   GOAL = HIT +300 (+100 TOP CORNER = a lofted side kick), the net bulges, the crowd jumps; the next ball sits on the spot
   0.8 s later. CAUGHT = NO hit, no points (the engine's countHit hook: the spawn is taken, the quota does not move): he gets
   up and throws it back to the spot. A ball left too long (the time per ball) is LOST: a whistle, it rolls away, a new one
   is tossed in. Shooting the GOALIE = friendly fire: kind 'bystander', LIFE -1, -300 (he is dazed for a moment).
   From ADVANCED the ball ROLLS slowly toward you while it waits; from VERY HARD there are two balls on two spots.
   THE BALL CHAIN (SKEE BALL's latent-spawn recipe): the timeline holds, per spot, a chain of ball spawns B0, B1, ... whose
   t0 is the EARLIEST they could come; Bk goes live when B(k-1) has been kicked (its award time + flight + the reset) or lost.
   points() records the shared hit (stage time + zone) of each ball (HIT), so every arrival, kick, goal, catch, the goalie's
   dives, the scoreboard and the finale are pure functions of (seed, tier, variant), the stage clock and the hit record.
   FINALE (quota met once every ball is done; versus always): one more ball goes into the top corner, the net bulges, the
   goalie dives the wrong way, the flip-dot board flips to B.L.A.M. and the crowd's flags wave.
   ========================================================================================= */
window.BLAM = window.BLAM || {};
(function (B) {
const R = B.R, PAL = R.PAL, E = R.E, Vox = R.Vox, T = B.Targets;
const clamp = E.clamp, ID = 'soccer', RW = R.RW, RH = R.RH;
const CAMP = R.CAM_POS, PCS = Math.cos(-R.CAM_PITCH), PSN = Math.sin(-R.CAM_PITCH), FPX = (RH / 2) / R.TAN_H;
const hash1 = n => { let h = Math.imul((n | 0) ^ 0x9e3779b9, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
const H32 = (i, j) => hash1(Math.imul(i | 0, 73856093) ^ Math.imul(j | 0, 19349663));
const inPlay = () => !!(B.G && B.G.screenName === 'play');
const lerp = (a, b, k) => a + (b - a) * k;
const sstep = k => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
const r3 = x => +x.toFixed(3);
const shared = (g, m) => { const x = new THREE.Mesh(g, m); x.userData.sharedGeo = true; return x; };
const noRay = m => { m.raycast = () => {}; return m; };
// world -> game px [x, y, px per world unit, view depth] (the steady camera)
function scr(x, y, z) {
  const vx = x - CAMP.x, vy = y - CAMP.y, vz = z - CAMP.z, yc = vy * PCS - vz * PSN, d = -(vy * PSN + vz * PCS);
  const k = FPX / Math.max(0.1, d);
  return [RW / 2 + vx * k, RH / 2 - yc * k, k, d];
}
const uOfPx = px => clamp(px / RW, 0, 1);
const uOfX = (x, y, z) => uOfPx(scr(x, y, z)[0]);

// =========================================================================================
// LAYOUT (world units ~1 m; camera eye y 1.9, z 5; horizon row ~99). The goal line is at GZ; the spot ~7.4 m out (a toy
// pitch: the goal reads ~145 px wide, the goalie ~38 px tall, the ball ~32 px across on its spot at row ~169).
// =========================================================================================
const GZ = -8, POST = 3.66, BAR = 2.44, NET_D = 1.7, NET_TOP = 2.05, PW = 0.12;   // goal line, post x, bar height, net depth
const BR = 0.36;                                                     // the ball's radius (a cartoon ball)
const SPOTS = { 1: [[0, -0.6]], 2: [[-1.1, -0.6], [1.1, -0.6]] };
const GKZ = GZ + 0.45;                                               // the goalie's feet line
const TOUCH = 10.5, BOX6 = [4.6, 2.2], BOX18 = [8.6, 8.4];           // touchline x; 6-yard box half width / depth; the box
const BOARD_Z = -11, STAND_Z0 = -12, STAND_X = 19;
// where a zone sends the ball on the goal line: [x, y, lofted]
const ZONES = ['mid', 'left', 'right', 'low', 'lowleft', 'lowright'];
const DEST = { mid: [0, 0.55, 0], left: [2.7, 0.5, 0], right: [-2.7, 0.5, 0], low: [0, 1.95, 1], lowleft: [2.85, 2.0, 1], lowright: [-2.85, 2.0, 1] };
const zoneN = z => (ZONES.includes(z) ? z : 'mid');
// zone from the hit offset on the ball's face (ox, oy in ball radii, camera right / up)
const zoneOf = (ox, oy) => { const side = ox > 0.33 ? 'right' : ox < -0.33 ? 'left' : ''; return oy < -0.3 ? 'low' + side : (side || 'mid'); };
// timing (s)
const T0 = 1.0, SPOT_OFF = 0.45, TOSS_T = 0.5, THROW_T = 0.85, GOAL_NEXT = 0.8, HOLD = 0.75, LOST_GAP = 0.55, LOST_ROLL = 0.7;
const DIVE_D = 0.1, GOAL_END = 1.6, CATCH_END = HOLD + 0.45, NET_IN = 0.18, LOFT_F = 1.12, ROLL_D = 1.0;
const FIN_HOLD = 4.8, FIN_SLOT = 5.5, FIN_KICK = 0.45, FIN_F = 0.8, VS_GRACE = 1.0;
const N_KEEP = 12, DAZE = 1.1;

// =========================================================================================
// MATERIALS (unlit set with baked colours; env dither class = alpha 0.5, objects = 1). The ball is lit (it spins).
// =========================================================================================
const M_ENV = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.5, blending: THREE.NoBlending, fog: false });
const M_OBJ = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false });
const M_LIT = new THREE.MeshLambertMaterial({ vertexColors: true, fog: false });
const M_GLOW = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false });
const glc = n => 'vec3(' + [16, 8, 0].map(s => (((PAL[n] >> s) & 255) / 255).toFixed(4)).join(', ') + ')';
const HZ = scr(0, CAMP.y, CAMP.z - 1e5)[1];
const LAMPS = [[-12.5, 9.6, -16.5], [12.5, 9.6, -16.5]];
const LAMP_PX = LAMPS.map(l => scr(l[0], l[1], l[2]));
const SKY_U = { uT: { value: 0 }, uHz: { value: HZ }, uL: { value: LAMP_PX.map(p => new THREE.Vector2(p[0], p[1])) } };
const SKY_MAT = new THREE.ShaderMaterial({
  uniforms: SKY_U, depthWrite: true, fog: false,
  vertexShader: 'void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `
uniform float uT; uniform float uHz; uniform vec2 uL[2];
float hsh(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main() {
  vec2 px = vec2(gl_FragCoord.x, ${RH.toFixed(1)} - gl_FragCoord.y);
  float k = clamp(px.y / uHz, 0.0, 1.0);
  vec3 c = k < 0.5 ? mix(${glc('void')}, ${glc('midnight')}, k / 0.5) : mix(${glc('midnight')}, ${glc('navy')}, (k - 0.5) / 0.5);
  float s = hsh(floor(px));
  if (s > 0.993 && k < 0.7) c = (fract(s * 977.0 + uT * 0.4) > 0.5) ? ${glc('mist')} : ${glc('haze')};
  for (int i = 0; i < 2; i++) {
    float d = length((px - uL[i]) * vec2(1.0, 1.25));
    c = mix(c, ${glc('slate')}, 0.55 * (1.0 - smoothstep(14.0, 62.0, d)));
    c = mix(c, ${glc('steel')}, 0.45 * (1.0 - smoothstep(8.0, 26.0, d)));
  }
  gl_FragColor = vec4(c, 0.5);
}`
});
// the pitch: mowing stripes, the lines of the box, the spots; shadows (balls, goalie) from uniforms
const PITCH_U = { uS: { value: [0, 1, 2, 3, 4].map(() => new THREE.Vector4(0, 99, 0, 0)) }, uSp: { value: [new THREE.Vector2(0, -0.6), new THREE.Vector2(0, -0.6)] } };
const PITCH_MAT = new THREE.ShaderMaterial({
  uniforms: PITCH_U, fog: false,
  vertexShader: 'varying vec3 vW; void main(){ vW = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `
uniform vec4 uS[5]; uniform vec2 uSp[2]; varying vec3 vW;
float hsh(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float seg(float a, float lo, float hi, float b, float w) { return (abs(a) < w && b >= lo && b <= hi) ? 1.0 : 0.0; }
void main() {
  vec2 p = vW.xz;
  float band = mod(floor((p.y + 100.0) / 1.6), 2.0);
  vec3 c = band > 0.5 ? mix(${glc('green')}, ${glc('lime')}, 0.2) : ${glc('green')};
  float n = hsh(floor(p * vec2(8.0, 6.0)));
  if (n > 0.95) c = mix(c, ${glc('lime')}, 0.4); else if (n < 0.05) c = mix(c, ${glc('forest')}, 0.45);
  if (abs(p.x) > ${TOUCH.toFixed(2)} || p.y < ${(GZ - 0.06).toFixed(2)}) c = mix(c, ${glc('forest')}, 0.35);
  float w = 0.055, L = 0.0;
  L = max(L, seg(p.y - (${GZ.toFixed(2)}), -${TOUCH.toFixed(2)}, ${TOUCH.toFixed(2)}, p.x, w));
  L = max(L, seg(abs(p.x) - ${BOX6[0].toFixed(2)}, ${GZ.toFixed(2)}, ${(GZ + BOX6[1]).toFixed(2)}, p.y, w));
  L = max(L, seg(p.y - (${(GZ + BOX6[1]).toFixed(2)}), -${BOX6[0].toFixed(2)}, ${BOX6[0].toFixed(2)}, p.x, w));
  L = max(L, seg(abs(p.x) - ${BOX18[0].toFixed(2)}, ${GZ.toFixed(2)}, ${(GZ + BOX18[1]).toFixed(2)}, p.y, w));
  L = max(L, seg(p.y - (${(GZ + BOX18[1]).toFixed(2)}), -${BOX18[0].toFixed(2)}, ${BOX18[0].toFixed(2)}, p.x, w));
  L = max(L, seg(abs(p.x) - ${TOUCH.toFixed(2)}, ${GZ.toFixed(2)}, 20.0, p.y, w));
  for (int i = 0; i < 2; i++) if (length((p - uSp[i]) * vec2(1.0, 0.9)) < 0.13) L = 1.0;
  if (L > 0.5) c = mix(${glc('bone')}, ${glc('mist')}, clamp((-p.y - 2.0) / 9.0, 0.0, 1.0) * 0.6);
  for (int i = 0; i < 5; i++) {
    vec4 s = uS[i];
    if (s.z <= 0.0) continue;
    float d = length((p - s.xy) / vec2(1.0, 0.75));
    if (d < s.z) c = mix(c, ${glc('forest')}, s.w * (d < s.z * 0.65 ? 1.0 : 0.6));
  }
  float side = smoothstep(9.0, 16.0, abs(p.x)) * 0.5 + smoothstep(-9.0, -14.0, p.y) * 0.3;
  c = mix(c, ${glc('forest')}, side);
  gl_FragColor = vec4(c, 0.5);
}`
});
// the net: diamond mesh threads; the back / top / sides bulge round uB (a goal) by uA
const NET_U = { uB: { value: new THREE.Vector3(0, 1, GZ - NET_D) }, uA: { value: 0 } };
const NET_MAT = new THREE.ShaderMaterial({
  uniforms: NET_U, fog: false, side: THREE.DoubleSide,
  vertexShader: `
uniform vec3 uB; uniform float uA; attribute vec3 aN; attribute float aF; varying vec2 vUv; varying float vF;
void main() {
  vUv = uv; vF = aF;
  vec3 p = position; float d = length((p - uB) * vec3(1.0, 1.2, 1.0));
  float k = uA * exp(-d * d / 1.1) * aF;
  p += aN * k;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}`,
  fragmentShader: `
varying vec2 vUv; varying float vF;
void main() {
  vec2 q = vec2(vUv.x + vUv.y, vUv.x - vUv.y) / 0.42;
  vec2 g = abs(fract(q) - 0.5);
  if (max(g.x, g.y) < 0.33) discard;
  gl_FragColor = vec4(vF > 0.75 ? ${glc('bone')} : ${glc('mist')}, 1.0);
}`
});

// =========================================================================================
// THE BALL (a voxel sphere; black pentagons on bone, mist seams; lit so its shading stays put while it spins)
// =========================================================================================
const PHI = (1 + Math.sqrt(5)) / 2;
const PENT = [], HEXC = [];
for (const a of [-1, 1]) for (const b of [-1, 1]) { PENT.push([0, a, b * PHI], [a, b * PHI, 0], [a * PHI, 0, b]); }
for (const a of [-1, 1]) for (const b of [-1, 1]) for (const c of [-1, 1]) HEXC.push([a, b, c]);
for (const a of [-1, 1]) for (const b of [-1, 1]) HEXC.push([0, a / PHI, b * PHI], [a / PHI, b * PHI, 0], [a * PHI, 0, b / PHI]);
const nrm = v => { const l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; };
const CEN = PENT.map(v => [nrm(v), 1]).concat(HEXC.map(v => [nrm(v), 0]));
const GEO = {};
function ballGeo() {
  if (GEO.ball) return GEO.ball;
  const s = 0.04, n = Math.round(BR / s), L = [];
  for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) for (let k = -n; k <= n; k++) {
    const r = Math.hypot(i, j, k); if (r > n + 0.35 || r < n - 1.6) continue;
    const d = [i / r, j / r, k / r]; let b1 = -2, b2 = -2, p1 = 0;
    for (const [c, pent] of CEN) { const dp = d[0] * c[0] + d[1] * c[1] + d[2] * c[2] + (pent ? 0.012 : 0); if (dp > b1) { b2 = b1; b1 = dp; p1 = pent; } else if (dp > b2) b2 = dp; }
    const col = p1 ? (b1 - b2 < 0.012 ? 'navy' : 'void') : (b1 - b2 < 0.012 ? 'haze' : 'bone');
    L.push([i, j, k, PAL[col]]);
  }
  return (GEO.ball = new Vox().vox(L, s).geo());
}

// =========================================================================================
// THE GOALIE DUCK (range.js's placeholder voxel duck, upgraded: red cap, cyan keeper's jersey with a bone 1, navy shorts,
// deepblue socks, orange webbed feet, big bone gloves on separate arms). Origin = between his feet, facing +z (you).
// faces: 0 ready, 1 happy (^ ^), 2 sad (droopy lids), 3 dazed (X eyes)
// =========================================================================================
const GS = 0.072, SH_Y = 17 * GS, SH_X = 6.2 * GS, ARM_L = 9 * GS, REACH_L = SH_Y + ARM_L + 0.12;
function goalieList(face) {
  const M = new Map(), key = (i, j, k) => i + ',' + j + ',' + k, put = (i, j, k, c) => M.set(key(i, j, k), [i, j, k, PAL[c]]);
  for (let i = -6; i <= 6; i++) for (let j = 0; j <= 27; j++) for (let k = -6; k <= 7; k++) {
    if (j <= 1) { if ((Math.abs(i) >= 1 && Math.abs(i) <= 4) && k >= -1 && k <= 3 + (j === 0 ? 1 : 0)) put(i, j, k, j === 0 && k >= 3 ? 'amber' : 'orange'); continue; }   // webbed feet
    if (j <= 5) { if ((Math.abs(i) === 2 || Math.abs(i) === 3) && k >= -1 && k <= 0) put(i, j, k, j === 5 ? 'bone' : 'deepblue'); continue; }       // socks
    if (j <= 8) { const rx = 4.6, rz = 3.4; if ((i / rx) ** 2 + (k / rz) ** 2 <= 1) put(i, j, k, Math.abs(i) >= 4 ? 'midnight' : 'navy'); continue; }   // shorts
    if (j <= 17) {                                                   // the jersey: a round belly
      const f = (j - 12.5) / 5.5, rx = 5.4 * Math.sqrt(Math.max(0, 1 - 0.35 * f * f)), rz = 4.0 * Math.sqrt(Math.max(0, 1 - 0.4 * f * f));
      if ((i / rx) ** 2 + (k / rz) ** 2 <= 1) put(i, j, k, Math.abs(i) >= rx - 1.1 ? 'blue' : j === 17 && Math.abs(i) <= 2 ? 'deepblue' : 'cyan');
      continue;
    }
    const hx = i / 4.4, hy = (j - 21.8) / 4.3, hz = (k - 0.3) / 4.1;      // the head
    if (hx * hx + hy * hy + hz * hz <= 1) put(i, j, k, (Math.abs(i) >= 4 && j <= 22) || k <= -3 ? 'amber' : 'yellow');
  }
  const front = (i, j) => { for (let k = 9; k >= -9; k--) if (M.has(key(i, j, k))) return k; return null; };
  const at = (i, j, c, dk = 0) => { const k = front(i, j); if (k != null) put(i, j, k + dk, c); };
  // the number 1 on the jersey (bone), a white collar line
  for (const [i, j] of [[0, 15], [0, 14], [0, 13], [0, 12], [0, 11], [-1, 15], [-1, 11], [1, 11]]) at(i, j, 'bone');
  // the bill: upper + lower, a little open when happy
  for (let i = -2; i <= 2; i++) for (const j of [19, 20]) { const k = front(i, j); if (k != null) { put(i, j, k + 1, j === 20 ? 'orange' : 'amber'); if (Math.abs(i) <= 1) put(i, j, k + 2, 'orange'); } }
  if (face === 1) for (let i = -1; i <= 1; i++) { const k = front(i, 18); if (k != null) put(i, 18, k + 1, 'oxblood'); }
  // eyes
  const eye = (s, cells, col) => { for (const [di, j] of cells) at(s * di, j, col); };
  for (const s of [-1, 1]) {
    if (face === 0) { eye(s, [[2, 22], [2, 23]], 'void'); at(s * 2 + (s > 0 ? -1 : 1) * 0, 24, 'yellow'); at(s * 3, 23, 'bone'); }
    else if (face === 1) eye(s, [[1, 22], [2, 23], [3, 22]], 'void');
    else if (face === 2) { eye(s, [[2, 22], [3, 22]], 'void'); eye(s, [[1, 23], [2, 23]], 'amber'); }
    else eye(s, [[1, 21], [3, 21], [2, 22], [1, 23], [3, 23]], 'void');
  }
  if (face === 2) for (const s of [-1, 1]) at(s * 3, 24, 'chestnut');
  // the cap: a red dome, crimson panel seams, a bone button, the brim forward
  for (let i = -5; i <= 5; i++) for (let k = -5; k <= 5; k++) for (let j = 24; j <= 27; j++) {
    const r = Math.hypot(i / 4.9, k / 4.7, (j - 24) / 3.4); if (r > 1) continue;
    put(i, j, k, j === 24 && (i + k) % 3 === 0 ? 'crimson' : i === 0 && j >= 26 ? 'crimson' : 'red');
  }
  put(0, 28, 0, 'bone');
  for (let i = -4; i <= 4; i++) for (let k = 4; k <= 7; k++) if (Math.abs(i) <= 4 - (k >= 7 ? 1 : 0)) put(i, 24, k, k === 7 ? 'oxblood' : 'crimson');
  // tail tuft
  for (const [i, j, k] of [[0, 9, -4], [0, 10, -5], [-1, 10, -5], [1, 10, -5]]) put(i, j, k, 'amber');
  return [...M.values()];
}
// an arm: a cyan sleeve down from the shoulder (origin), a deepblue cuff, a big bone glove with a red strap
function armList() {
  const L = [];
  for (let j = -6; j <= 0; j++) for (let i = -1; i <= 1; i++) for (let k = -1; k <= 1; k++) { if (Math.abs(i) + Math.abs(k) > 1 && j > -6) continue; L.push([i, j, k, PAL[j === -6 ? 'deepblue' : j >= -1 ? 'blue' : 'cyan']]); }
  for (let j = -11; j <= -7; j++) for (let i = -2; i <= 2; i++) for (let k = -1; k <= 2; k++) {
    if ((Math.abs(i) === 2 && (j === -11 || j === -7)) || (k === 2 && Math.abs(i) === 2)) continue;
    L.push([i, j, k, PAL[j === -7 ? 'red' : j === -11 ? 'mist' : k === 2 ? 'bone' : 'haze']]);
  }
  for (const i of [-2, -1, 0, 1]) L.push([i, -12, 0, PAL.mist]);             // fingers
  L.push([3, -8, 0, PAL.bone], [3, -9, 0, PAL.bone]);                        // the thumb (mirrored by scale.x)
  return L;
}
const SH_G = [0.8, 0.8, 1.0, 0.55, 1.0, 0.7];
const goalieGeo = f => GEO['g' + f] || (GEO['g' + f] = (() => { const v = new Vox(); v.shade = SH_G; v.vox(goalieList(f), GS); return v.geo(); })());
const armGeo = () => GEO.arm || (GEO.arm = (() => { const v = new Vox(); v.shade = SH_G; v.vox(armList(), GS); return v.geo(); })());
function starsGeo() {
  if (GEO.stars) return GEO.stars;
  const v = new Vox(), s = 0.07;
  for (let n = 0; n < 5; n++) {
    const a = n / 5 * Math.PI * 2, cx = Math.cos(a) * 0.5, cz = Math.sin(a) * 0.4, col = PAL[n % 2 ? 'lemon' : 'yellow'];
    for (const [i, j] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) v.box(cx + i * s, j * s, cz, s, s, s, col);
  }
  return (GEO.stars = v.geo());
}

// =========================================================================================
// THE SET
// =========================================================================================
let PARTS = null;
const SH_BOX = [0.82, 0.9, 1.0, 0.6, 1.0, 0.72];
function letters(v, t, x0, y0, z, cs, col, depth = 0.04) { for (const [i, j] of t.px) v.bx(x0 + i * cs, y0 - (j + 1) * cs, z, x0 + (i + 1) * cs, y0 - j * cs, z + depth, PAL[col]); }
function buildGoal(v) {                                             // posts + bar (bone, round-ish), back supports, ground bars
  const p = PW / 2;
  for (const s of [-1, 1]) {
    v.bx(s * POST - p, 0, GZ - p, s * POST + p, BAR + p, GZ + p, PAL.bone);
    v.bx(s * POST - p * 0.6, 0, GZ - p - 0.02, s * POST + p * 0.6, BAR, GZ - p, PAL.mist);
    // the back frame: a stanchion down to the ground at the back corner, a ground bar
    for (let q = 0; q < 10; q++) { const f = q / 10, f2 = (q + 1) / 10; v.bx(s * POST - 0.03, lerp(BAR, NET_TOP, f) - 0.03, lerp(GZ, GZ - NET_D, f) - 0.03, s * POST + 0.03, lerp(BAR, NET_TOP, f2) + 0.03, lerp(GZ, GZ - NET_D, f2) + 0.03, PAL.steel); }
    v.bx(s * POST - 0.03, 0, GZ - NET_D - 0.03, s * POST + 0.03, NET_TOP, GZ - NET_D + 0.03, PAL.steel);
    v.bx(s * POST - 0.03, 0, GZ - NET_D, s * POST + 0.03, 0.05, GZ, PAL.steel);
  }
  v.bx(-POST - p, BAR - p, GZ - p, POST + p, BAR + p, GZ + p, PAL.bone);
  v.bx(-POST, BAR - p - 0.02, GZ + p - 0.01, POST, BAR - p + 0.02, GZ + p, PAL.mist);
  v.bx(-POST, NET_TOP - 0.03, GZ - NET_D - 0.03, POST, NET_TOP + 0.03, GZ - NET_D + 0.03, PAL.steel);
  v.bx(-POST, 0, GZ - NET_D - 0.03, POST, 0.05, GZ - NET_D + 0.03, PAL.steel);
}
function netGeo() {                                                 // back, top and the two sides; aN = bulge direction, aF = weight
  const P = [], UV = [], N = [], F = [], I = [];
  const quad = (o, a, b, na, nb, nrmv, fw, uvf) => {
    const base = P.length / 3;
    for (let j = 0; j <= nb; j++) for (let i = 0; i <= na; i++) {
      const u = i / na, w = j / nb, x = o[0] + a[0] * u + b[0] * w, y = o[1] + a[1] * u + b[1] * w, z = o[2] + a[2] * u + b[2] * w;
      P.push(x, y, z); const uv = uvf(x, y, z); UV.push(uv[0], uv[1]); N.push(nrmv[0], nrmv[1], nrmv[2]);
      F.push(fw * (i === 0 || i === na || j === 0 || j === nb ? 0.15 : 1));
    }
    for (let j = 0; j < nb; j++) for (let i = 0; i < na; i++) { const q = base + j * (na + 1) + i; I.push(q, q + 1, q + na + 2, q, q + na + 2, q + na + 1); }
  };
  const ZB = GZ - NET_D;
  quad([-POST, 0, ZB], [2 * POST, 0, 0], [0, NET_TOP, 0], 28, 10, [0, 0.15, -1], 1, (x, y) => [x, y]);
  quad([-POST, BAR, GZ], [2 * POST, 0, 0], [0, NET_TOP - BAR, -NET_D], 28, 6, [0, 0.6, -0.5], 0.9, (x, y, z) => [x, z]);
  for (const s of [-1, 1]) quad([s * POST, 0, GZ], [0, 0, -NET_D], [0, BAR, 0], 7, 10, [s, 0, -0.3], 0.7, (x, y, z) => [z, y]);
  // the side tops follow the slope: squash the side quads' top edge from BAR to NET_TOP toward the back
  const g = new THREE.BufferGeometry();
  for (let i = 0; i < P.length; i += 3) {
    const z = P[i + 2], x = P[i];
    if (Math.abs(Math.abs(x) - POST) < 1e-6 && z < GZ - 1e-6 && z > ZB - 1e-6) { const f = (GZ - z) / NET_D, top = lerp(BAR, NET_TOP, f); P[i + 1] = P[i + 1] / BAR * top; }
  }
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2));
  g.setAttribute('aN', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('aF', new THREE.Float32BufferAttribute(F, 1));
  g.setIndex(I); g.computeBoundingSphere(); return g;
}
const ADS = [['GO DUCKS!', 'crimson', 'bone'], ['TOY WORKS', 'navy', 'amber'], ['SKEE-BALL', 'plum', 'lemon'], ['LAWN CARE', 'forest', 'bone'], ['HARBOUR', 'deepblue', 'ice'], ['QUACK!', 'amber', 'void'], ['MART', 'red', 'lemon']];
function buildBoards(v) {                                           // ad boards along the back of the pitch
  const W = 4.6, H = 0.95, z = BOARD_Z;
  let n = 0;
  for (let x = -STAND_X; x < STAND_X; x += W, n++) {
    const [txt, bg, fg] = ADS[(n * 3 + 2) % ADS.length];
    v.bx(x, 0, z - 0.25, x + W - 0.04, H, z, PAL[bg]);
    v.bx(x, H - 0.06, z - 0.25, x + W - 0.04, H, z + 0.02, PAL.void);
    v.bx(x, 0, z - 0.25, x + W - 0.04, 0.06, z + 0.02, PAL.void);
    const t = R.small(txt), cs = Math.min(0.12, (W - 0.5) / t.w), tw = t.w * cs;
    letters(v, t, x + (W - tw) / 2, H / 2 + 2.5 * cs, z + 0.0, cs, fg, 0.03);
  }
}
const ROWS = 7, ROW_D = 0.85, ROW_H = 0.72;
const rowZ = r => STAND_Z0 - 0.5 - r * ROW_D, rowY = r => 1.15 + r * ROW_H;
function buildStand(v) {                                            // concrete terraces, a front wall, the stairs, the back wall
  v.bx(-STAND_X, 0, STAND_Z0 - 0.3, STAND_X, 1.1, STAND_Z0, PAL.slate);
  v.bx(-STAND_X, 1.0, STAND_Z0 - 0.3, STAND_X, 1.1, STAND_Z0 + 0.05, PAL.steel);
  for (let r = 0; r < ROWS; r++) {
    const z0 = rowZ(r) + 0.5, z1 = z0 - ROW_D, y = rowY(r);
    v.bx(-STAND_X, 0, z1, STAND_X, y - 0.15, z0, PAL[r % 2 ? 'navy' : 'midnight']);
    v.bx(-STAND_X, y - 0.15, z1, STAND_X, y - 0.05, z0, PAL.slate);
    for (let x = -STAND_X; x < STAND_X; x += 0.75) { if (H32(x * 4 | 0, r) < 0.5) continue; v.bx(x + 0.1, y - 0.05, z1 + 0.2, x + 0.6, y + 0.12, z1 + 0.5, PAL[r % 2 ? 'crimson' : 'red']); }   // seat backs peeking
  }
  for (const sx of [-9.4, 0.0001, 9.4]) for (let r = 0; r < ROWS; r++) { const z0 = rowZ(r) + 0.5, y = rowY(r); v.bx(sx - 0.45, 0, z0 - ROW_D, sx + 0.45, y - 0.02, z0 + 0.01, PAL.haze); }   // stairs
  const zb = rowZ(ROWS - 1) - 0.4, yb = rowY(ROWS - 1) + 0.55;   // the back wall stays under the scoreboard's panel
  v.bx(-STAND_X, 0, zb - 0.3, STAND_X, yb, zb, PAL.navy);
  v.bx(-STAND_X, yb - 0.12, zb - 0.3, STAND_X, yb, zb + 0.05, PAL.steel);
}
// the scoreboard: a slate box on two legs over the back of the stand: the "B.L.A.M. F.C." header (the fixed logo, 3x5 lemon
// letters on oxblood), GOALS / SAVES labels either side of the flip-dot panel (instanced, see FD)
const SB = { z: -18.6, y0: 6.25, cs: 0.17, pitch: 0.22 };
const FD_TXT_W = Math.max(R.bold('B.L.A.M.').w, R.bold('00-00').w + 6), FD_W = FD_TXT_W + 4, FD_H = 9;
function buildScoreboard(v) {
  const pw = FD_W * SB.pitch, ph = FD_H * SB.pitch, lab = R.small('GOALS'), lw = lab.w * SB.cs, gap = 0.35;
  const head = R.bold('B.L.A.M. F.C.'), hcs = 0.13, hh = 7 * hcs + 0.5, W = Math.max(pw + 2 * (lw + 2 * gap) + 0.3, head.w * hcs + 1.2);
  const y0 = SB.y0, y1 = y0 + ph + 0.4 + hh, z = SB.z, x0 = -W / 2, x1 = W / 2;
  SB.W = W; SB.pw = pw; SB.ph = ph; SB.py0 = y0 + 0.2; SB.top = y1;
  for (const lx of [-W / 2 + 1.2, W / 2 - 1.2]) v.bx(lx - 0.18, 0, z - 0.4, lx + 0.18, y0, z - 0.1, PAL.slate);   // legs (behind the stand)
  v.bx(x0 - 0.12, y0 - 0.12, z - 0.35, x1 + 0.12, y1 + 0.12, z, PAL.void);
  v.bx(x0, y0, z, x1, y1 - hh, z + 0.04, PAL.midnight);
  v.bx(x0, y1 - hh, z, x1, y1, z + 0.05, PAL.oxblood);
  v.bx(x0, y1 - hh - 0.06, z, x1, y1 - hh + 0.02, z + 0.06, PAL.crimson);
  letters(v, head, -head.w * hcs / 2, y1 - 0.25, z + 0.05, hcs, 'lemon', 0.05);
  // small bulbs along the header's top edge
  for (let x = x0 + 0.2; x < x1 - 0.1; x += 0.55) v.bx(x, y1 + 0.02, z + 0.02, x + 0.16, y1 + 0.16, z + 0.12, PAL[((x * 2) | 0) % 2 ? 'amber' : 'lemon']);
  const ly = SB.py0 + ph / 2 + 2.5 * SB.cs;
  letters(v, lab, x0 + gap + 0.15, ly, z + 0.05, SB.cs, 'mist', 0.04);
  const lab2 = R.small('SAVES');
  letters(v, lab2, x1 - gap - 0.15 - lab2.w * SB.cs, ly, z + 0.05, SB.cs, 'mist', 0.04);
  v.bx(-pw / 2 - 0.1, SB.py0 - 0.1, z + 0.02, pw / 2 + 0.1, SB.py0 + ph + 0.1, z + 0.05, PAL.navy);
}
function buildTowers(v, g) {                                        // floodlight pylons (lattice) + lamp banks (glow)
  for (const [lx, ly, lz] of LAMPS) {
    const bx = lx * 1.04, bz = lz - 0.5;
    for (let y = 0; y < ly - 0.6; y += 0.6) {
      const w = 0.55 - y * 0.025;
      for (const sx of [-1, 1]) v.bx(bx + sx * w - 0.06, y, bz - 0.06, bx + sx * w + 0.06, y + 0.6, bz + 0.06, PAL.steel);
      v.bx(bx - w, y + 0.27, bz - 0.04, bx + w, y + 0.33, bz + 0.04, PAL.slate);
    }
    // the bank: a 5 x 3 grid of lamps on a slate frame, facing the pitch
    v.bx(lx - 1.5, ly - 0.75, lz - 0.2, lx + 1.5, ly + 0.95, lz, PAL.slate);
    v.bx(lx - 1.6, ly - 0.85, lz - 0.25, lx + 1.6, ly - 0.75, lz + 0.02, PAL.navy);
    for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) {
      const x = lx - 1.3 + i * 0.6, y = ly - 0.55 + j * 0.55;
      g.bx(x, y, lz, x + 0.42, y + 0.4, lz + 0.06, PAL[(i + j) % 2 ? 'lemon' : 'bone']);
    }
  }
}
function buildBackdrop(v) {                                       // a dark tarp behind the net, so the ball and the goalie read
  const z = GZ - NET_D - 0.12, x1 = POST + 0.5;
  for (let x = -x1; x < x1 - 1e-6; x += 0.5) v.bx(x, 0, z - 0.05, x + 0.5, NET_TOP + 0.25, z, PAL[((x + 10) / 0.5 | 0) % 2 ? 'midnight' : 'navy']);
  v.bx(-x1 - 0.06, NET_TOP + 0.25, z - 0.08, x1 + 0.06, NET_TOP + 0.33, z + 0.01, PAL.slate);
}
function buildFlagPoles(v) {                                        // corner flag poles (the cloths are instanced)
  for (const s of [-1, 1]) for (let q = 0; q < 8; q++) v.bx(s * TOUCH - 0.035, q * 0.19, GZ - 0.035, s * TOUCH + 0.035, (q + 1) * 0.19, GZ + 0.035, PAL[q % 2 ? 'red' : 'bone']);
}
// the crowd: little duck fans in the stand (instanced bodies in shirt colours + duck heads), some with flags
function fanBodyGeo() { const v = new Vox(); v.shade = SH_BOX; v.bx(-0.2, 0, -0.14, 0.2, 0.42, 0.14, 0xffffff); v.bx(-0.26, 0.24, -0.1, -0.2, 0.42, 0.1, 0xffffff); v.bx(0.2, 0.24, -0.1, 0.26, 0.42, 0.1, 0xffffff); return v.geo(); }
function fanHeadGeo() {
  const v = new Vox(); v.shade = SH_BOX;
  v.bx(-0.15, 0, -0.14, 0.15, 0.28, 0.14, PAL.yellow);
  v.bx(-0.08, 0.06, 0.14, 0.08, 0.12, 0.24, PAL.orange);
  for (const s of [-1, 1]) v.bx(s * 0.07 - 0.03, 0.15, 0.14, s * 0.07 + 0.03, 0.21, 0.15, PAL.void);
  return v.geo();
}
function flagClothGeo() {                                           // a pole + a cloth (red / bone halves), origin at the pole foot
  const v = new Vox();
  v.bx(-0.02, 0, -0.02, 0.02, 1.1, 0.02, PAL.tan);
  for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) v.bx(0.02 + i * 0.1, 0.7 + j * 0.1, -0.01, 0.12 + i * 0.1, 0.8 + j * 0.1, 0.01, PAL[(i < 3) === (j < 2) ? 'red' : 'bone']);
  return v.geo();
}
const FANS = [], FLAGS = [];
(function layFans() {
  let n = 0;
  for (let r = 0; r < ROWS; r++) for (let x = -STAND_X + 0.4; x < STAND_X - 0.3; x += 0.62) {
    n++; if (H32(n, 5) < 0.14) continue;
    const jx = x + 0.12 * (H32(n, 7) - 0.5), shirt = ['crimson', 'red', 'oxblood', 'crimson', 'bone', 'slate', 'deepblue', 'plum', 'crimson', 'navy'][(H32(n, 9) * 10) | 0];
    FANS.push({ x: jx, y: rowY(r) - 0.05, z: rowZ(r) + 0.15, r, ph: H32(n, 11) * 6.283, col: shirt });
    if (H32(n, 13) < 0.07 && FLAGS.length < 22) FLAGS.push({ x: jx + 0.22, y: rowY(r) + 0.25, z: rowZ(r) + 0.1, ph: H32(n, 17) * 6.283, fan: FANS.length - 1 });
  }
  for (const s of [-1, 1]) FLAGS.push({ x: s * TOUCH, y: 0.55, z: GZ, ph: s, corner: s });
})();
// FLIP-DOT state (the scoreboard panel): cur / tgt bits per dot, flip start (wall s)
const FD = { cur: new Uint8Array(FD_W * FD_H), tgt: new Uint8Array(FD_W * FD_H), t0: new Float32Array(FD_W * FD_H).fill(-1), dirty: true, key: '' };
function buildEnv() {
  const env = new THREE.Group();
  const sky = noRay(new THREE.Mesh(new THREE.PlaneGeometry(260, 90), SKY_MAT)); sky.position.set(0, 20, -54); sky.renderOrder = -10; env.add(sky);
  const pg = new THREE.PlaneGeometry(70, 30, 35, 15); pg.rotateX(-Math.PI / 2); pg.translate(0, 0, -3);
  const pitch = noRay(new THREE.Mesh(pg, PITCH_MAT)); env.add(pitch);
  const ve = new Vox(); ve.shade = SH_BOX; buildStand(ve); buildBackdrop(ve); env.add(noRay(new THREE.Mesh(ve.geo(), M_ENV)));
  // shootable scenery (bullet holes): the goal frame, the boards, the scoreboard, the towers
  const vs = new Vox(), vg = new Vox(); vs.shade = SH_BOX;
  buildGoal(vs); buildBoards(vs); buildScoreboard(vs); buildTowers(vs, vg); buildFlagPoles(vs);
  const solid = new THREE.Mesh(vs.geo(), M_OBJ); env.add(solid);
  env.add(noRay(new THREE.Mesh(vg.geo(), M_GLOW)));
  const net = noRay(new THREE.Mesh(netGeo(), NET_MAT)); env.add(net);
  // the crowd
  const M_INST = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false });   // instanced + instanceColor: its own material (r128)
  const bodies = new THREE.InstancedMesh(fanBodyGeo(), M_INST, FANS.length), heads = new THREE.InstancedMesh(fanHeadGeo(), M_INST, FANS.length);
  [bodies, heads].forEach(m => { m.frustumCulled = false; noRay(m); env.add(m); });
  FANS.forEach((f, i) => { bodies.setColorAt(i, new THREE.Color(PAL[f.col]).multiplyScalar(0.85)); heads.setColorAt(i, new THREE.Color(0xffffff).multiplyScalar(f.r > 3 ? 0.72 : 0.86)); });
  const flags = new THREE.InstancedMesh(flagClothGeo(), M_INST, FLAGS.length); flags.frustumCulled = false; noRay(flags); env.add(flags);
  FLAGS.forEach((f, i) => flags.setColorAt(i, new THREE.Color(0xffffff)));
  // the flip dots
  const dots = new THREE.InstancedMesh(new THREE.BoxGeometry(SB.pitch * 0.84, SB.pitch * 0.84, 0.03), new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false }), FD_W * FD_H);
  dots.frustumCulled = false; noRay(dots); env.add(dots);
  for (let i = 0; i < FD_W * FD_H; i++) dots.setColorAt(i, new THREE.Color(PAL.navy));
  // the goalie (a cosmetic rig: the pose is a pure function of the stage clock and the hit record; the hit box is the
  // KEEPER target's)
  const gk = new THREE.Group(), gBody = noRay(shared(goalieGeo(0), M_OBJ)); gk.add(gBody);
  const arms = [-1, 1].map(s => { const piv = new THREE.Group(); piv.position.set(s * SH_X, SH_Y, 0); const m = noRay(shared(armGeo(), M_OBJ)); m.scale.x = s; piv.add(m); gk.add(piv); return piv; });
  const stars = noRay(shared(starsGeo(), M_GLOW)); stars.position.y = 2.15; stars.visible = false; gk.add(stars);
  env.add(gk);
  for (let f = 1; f < 4; f++) goalieGeo(f);
  // the finale ball
  const fball = noRay(shared(ballGeo(), M_LIT)); fball.visible = false; env.add(fball);
  // misses on the grass: a proxy finds the pitch under the ray and kicks up turf; it never reports a hit
  const proxy = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.01, 0.01), new THREE.MeshBasicMaterial({ visible: false }));
  proxy.raycast = missTurf; env.add(proxy);
  env.userData.shootables = [solid, proxy];
  sky.onBeforeRender = () => envStep();
  PARTS = { env, sky, pitch, net, bodies, heads, flags, dots, gk, gBody, arms, stars, fball, solid };
  return env;
}
const _tp = new THREE.Vector3(), _tv = new THREE.Vector3();
function missTurf(rc) {
  if (!inPlay()) return;
  const o = rc.ray.origin, d = rc.ray.direction; if (d.y >= -0.002) return;
  const t = -o.y / d.y, p = _tp.set(o.x + t * d.x, 0, o.z + t * d.z); if (p.z > 1.8 || p.z < BOARD_Z) return;
  for (let k = 0; k < 8; k++) T.spawnChip(p, _tv.set(R.rnd(-1, 1), R.rnd(1.4, 3), R.rnd(-0.4, 1.2)), R.rnd(0.03, 0.05), PAL[['green', 'lime', 'forest', 'chestnut'][k % 4]], R.rnd(0.4, 0.7), 1, 0);
}

// =========================================================================================
// THE RULES (pure). Spawn records (WeakMaps keyed by the spawn object, one set per Run's timeline):
//   TLOF  spawn -> its chunk's spawn array (the timeline as built; practice chunks are shifted in place by Run.extend)
//   HIT   ball spawn -> { st, z } the SHARED award (set in points(), which both versus tabs run in applyHit)
//   PROV  ball spawn -> { st, z } a versus optimistic kick (the shooter's own tab) until the host's award arrives
// =========================================================================================
const TLOF = new WeakMap(), HIT = new WeakMap(), PROV = new WeakMap(), CH = new WeakMap();
let HITV = 1;
function chunkOf(arr) {                                             // the chunk's dir, its chains [spot][k], its keepers
  let c = CH.get(arr); if (c) return c;
  const dir = arr.find(s => s.kind === 'dir'), chains = [], keepers = [];
  for (const s of arr) { if (s.kind === 'ball') (chains[s.s] || (chains[s.s] = []))[s.k] = s; else if (s.kind === 'keeper') keepers[s.j] = s; }
  c = { dir, chains, keepers, memo: null };
  CH.set(arr, c); return c;
}
// the goalie's base x (his shuffle) at chunk time lt: keyframes [t, x, t, x, ...], smoothstep between
function gAt(dir, lt) {
  const k = dir.gk, n = k.length / 2;
  if (lt <= k[0]) return k[1];
  let lo = 0, hi = n - 1;
  if (lt >= k[2 * hi]) return k[2 * hi + 1];
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (k[2 * m] <= lt) lo = m; else hi = m; }
  const ta = k[2 * lo], tb = k[2 * hi], f = tb > ta ? (lt - ta) / (tb - ta) : 1;
  return lerp(k[2 * lo + 1], k[2 * hi + 1], sstep(f));
}
// THE OUTCOME of a kick: pure in (the chunk's goalie keyframes + reach, the award stage time st, the zone)
function outcome(dir, st, zone) {
  const z = zoneN(zone), D = DEST[z], g = gAt(dir, st - dir.t0), reach = D[2] ? dir.reach[1] : dir.reach[0];
  const goal = Math.abs(D[0] - g) > reach;
  return { goal, z, D, g, top: goal && D[2] === 1 && D[0] !== 0, lofted: !!D[2] };
}
const flightOf = (dir, z) => dir.F * (DEST[zoneN(z)][2] ? LOFT_F : 1);
// the ball's resting position on its spot (rolling toward you from Advanced up) at stage time t
function restPos(dir, sp, info, t, o) {
  const s = SPOTS[dir.spots][sp.s], rt = clamp(t - info.S, 0, dir.tb), d = dir.roll ? ROLL_D * rt / dir.tb : 0;
  o.x = s[0]; o.y = BR; o.z = s[1] + d; o.dist = d; return o;
}
// THE CHAIN (per chunk): every ball's arrival A, settle S, give-up E, its kick (h, zone, outcome, arrival at the goal arr),
// its end, and where the next one comes from. Memoised on the hit-record version.
function chainCalc(arr) {
  const C = chunkOf(arr);
  if (C.memo && C.memo.ver === HITV) return C.memo;
  const dir = C.dir, info = new Map(), events = [];
  let lastEnd = dir.t0;
  C.chains.forEach((ch, s) => {
    let A = dir.t0 + T0 + s * SPOT_OFF, src = 'toss', from = null;
    for (const sp of ch) {
      const never = dir.practice && A > dir.t0 + dir.win;
      const arrT = src === 'throw' ? THROW_T : TOSS_T, S = A + arrT, E = S + dir.tb;
      const I = { sp, A, S, E, src, from, never, h: null, z: null, out: null, arr: 0, F: 0, end: 0, kp: null };
      const rec = HIT.get(sp) || PROV.get(sp);
      if (never) { I.end = A; info.set(sp, I); continue; }
      if (rec) {
        const o = outcome(dir, rec.st, rec.z), h = rec.st, F = flightOf(dir, rec.z);
        I.h = h; I.z = o.z; I.out = o; I.F = F; I.arr = h + F; I.prov = !HIT.get(sp);
        I.kp = restPos(dir, sp, I, Math.max(h, S), {});
        if (o.goal) { I.end = I.arr + GOAL_NEXT + 0.1; A = I.arr + GOAL_NEXT - TOSS_T; src = 'toss'; from = null; }
        else { I.end = I.arr + HOLD; A = I.arr + HOLD; src = 'throw'; from = I; }
        events.push(I);
      } else { I.end = E + LOST_ROLL; A = E + LOST_GAP; src = 'toss'; from = null; }
      info.set(sp, I); lastEnd = Math.max(lastEnd, I.end);
    }
  });
  events.sort((a, b) => a.h - b.h);
  return (C.memo = { ver: HITV, info, events, lastEnd, dir });
}
const infoOf = sp => chainCalc(TLOF.get(sp)).info.get(sp);

// =========================================================================================
// THE GOALIE'S POSE (pure in the chain + t; the hurt overlay is a local cosmetic). Returned in place:
//   x (feet x), y (lift), rot (rotation.z; a dive to +x = negative), aL / aR (arm angle from straight down, outward),
//   fx (arm forward pitch, both), thr (right arm throw pitch), face, hold (a ball in the hands: local point)
// =========================================================================================
const POSE = { x: 0, y: 0, rot: 0, aL: 0.9, aR: 0.9, fx: 0, thr: 0, face: 0, hold: null, ev: null };
function diveTarget(dir, ev) {                                      // where his gloves end up at the ball's arrival
  const D = ev.out.D, g = gAt(dir, ev.h - dir.t0), dx = D[0] - g, s = dx >= 0 ? 1 : -1;
  const reach = ev.out.lofted ? dir.reach[1] : dir.reach[0], m = ev.out.goal ? Math.min(Math.abs(dx), reach + 0.35) : Math.abs(dx);
  return { g, s, tx: g + s * m, ty: D[1] };
}
function diveShape(tx, ty, g, s) {                                  // feet x, body angle for gloves at (tx, ty)
  const dx = Math.abs(tx - g), th = dx < 0.35 ? 0 : Math.acos(clamp((ty - 0.15) / REACH_L, -0.1, 1)), lat = REACH_L * Math.sin(th);
  const feet = clamp(dx - lat, 0, 1.6);
  return { fx: g + s * feet, th: th + (dx < 0.35 ? 0 : 0), lat };
}
function goaliePose(C, t, o = POSE) {
  const dir = C.dir, base = gAt(dir, t - dir.t0);
  o.x = base; o.y = 0.035 * Math.abs(Math.sin(t * 6.3)); o.rot = 0; o.aL = o.aR = 0.85 + 0.08 * Math.sin(t * 3.1); o.fx = 0; o.thr = 0; o.face = 0; o.hold = null; o.ev = null;
  let ev = null;
  for (let i = C.events.length - 1; i >= 0; i--) { const e = C.events[i]; if (e.h + DIVE_D <= t && t < e.arr + (e.out.goal ? GOAL_END : CATCH_END)) { ev = e; break; } }
  if (!ev) return o;
  o.ev = ev;
  const dt = diveTarget(dir, ev), sh = diveShape(dt.tx, dt.ty, dt.g, dt.s), s = dt.s, t1 = ev.arr, ta = ev.h + DIVE_D;
  const straight = Math.abs(dt.tx - dt.g) < 0.35;
  const P = {};
  if (t < t1) {                                                     // the dive (or the step-in for a ball at him)
    const p = sstep((t - ta) / Math.max(0.15, t1 - ta)), e1 = E.outCubic(p);
    P.x = lerp(dt.g, sh.fx, e1); P.rot = -s * sh.th * e1; P.y = straight ? (ev.out.lofted ? 0.35 * Math.sin(Math.PI * p) : 0) : 0.32 * Math.sin(Math.PI * Math.min(1, p * 1.1));
    P.aL = P.aR = lerp(0.85, straight && !ev.out.lofted ? 0.35 : 2.95, e1); P.fx = straight && !ev.out.lofted ? -1.2 * e1 : 0; P.face = 0;
    if (!ev.out.goal && p > 0.92) P.hold = straight && !ev.out.lofted ? [0, SH_Y - 0.05, 0.62] : [0, REACH_L, 0.1];
  } else if (ev.out.goal) {                                         // a goal: he lands, lies there, gets up sad
    const q = t - t1, land = sstep(q / 0.28), up = sstep((q - 0.75) / 0.5), back = sstep((q - 1.2) / 0.4);
    const thL = straight ? 0 : lerp(sh.th, Math.PI / 2 * 0.96, land);
    P.x = lerp(sh.fx, base, back); P.rot = -s * thL * (1 - up); P.y = 0.05 + (straight ? 0 : 0.27 * (1 - land) * (1 - up));
    P.aL = P.aR = lerp(straight ? 0.6 : 2.95, 0.5, up); P.fx = 0; P.face = q > 0.15 ? 2 : 0;
  } else {                                                          // a catch: down with the ball, up, the throw
    const q = t - t1, land = sstep(q / 0.22), up = sstep((q - 0.18) / 0.35), wind = sstep((q - 0.45) / 0.3), rel = sstep((q - HOLD) / 0.18), back = sstep((q - HOLD - 0.15) / 0.3);
    const thL = straight ? 0 : lerp(sh.th, Math.PI / 2 * 0.9, land);
    P.x = lerp(sh.fx, base, back); P.rot = -s * thL * (1 - up); P.y = (straight ? 0 : 0.24 * (1 - land)) * (1 - up);
    P.aL = straight ? 0.35 : lerp(2.95, 0.35, Math.min(1, land + up)); P.aR = P.aL; P.fx = -1.25 * (straight ? 1 : Math.min(1, land + up)) * (1 - wind);
    P.thr = wind * 2.6 * (1 - rel) - rel * 1.0 * (1 - back);
    P.face = 1;
    if (q < HOLD) P.hold = wind > 0.01 ? [SH_X + 0.1, SH_Y + 0.75 * wind, -0.3 * wind + 0.62 * (1 - wind)] : (land + up < 0.5 && !straight ? [0, REACH_L, 0.1] : [0, SH_Y - 0.05, 0.62]);
  }
  const ain = sstep((t - ta) / 0.08);
  o.x = lerp(o.x, P.x, ain); o.y = lerp(o.y, P.y, ain); o.rot = P.rot * ain; o.aL = lerp(o.aL, P.aL, ain); o.aR = lerp(o.aR, P.aR, ain);
  o.fx = P.fx * ain; o.thr = P.thr || 0; o.face = P.face; o.hold = P.hold || null;
  return o;
}
// goalie-local point -> world (feet at (x, y), rotated rot about z)
function gWorld(o, lx, ly, lz, out) {
  const c = Math.cos(o.rot), s = Math.sin(o.rot);
  out.x = o.x + lx * c - ly * s; out.y = o.y + lx * s + ly * c; out.z = GKZ + lz; return out;
}

// =========================================================================================
// THE BALL TARGET. Pose (pure in the chain + t): the toss-in / the throw from the goalie, sitting / rolling on its spot,
// the kick (a curling Bezier on the ground plane + a hop / loft), into the net or into his gloves, or rolled away.
// =========================================================================================
const HIT_PX = { mouse: 7, touch: 10 };
const PROXY_GEO = new THREE.BoxGeometry(0.01, 0.01, 0.01), PROXY_MAT = new THREE.MeshBasicMaterial({ visible: false });
const CAM_UP = new THREE.Vector3(0, Math.cos(R.CAM_PITCH), Math.sin(R.CAM_PITCH)), CAM_RT = new THREE.Vector3(1, 0, 0);   // the steady camera's up / right
// position of a ball (info) at stage time t -> o { vis, x, y, z, sc, rx, ry, rz (spin), phase }
function ballPose(C, I, t, o) {
  const dir = C.dir, sp = I.sp; o.vis = false; o.phase = 'none'; o.sc = 1; o.rx = 0; o.ry = 0; o.rz = 0;
  if (I.never || t < I.A || t >= I.end) return o;
  o.vis = true;
  const spot = SPOTS[dir.spots][sp.s];
  if (I.h != null && t >= I.h) {                                    // kicked
    const S0 = I.kp, D = I.out.D, f = (t - I.h) / I.F, side = D[0] - S0.x;
    if (f < 1) {
      const fc = Math.min(1, f), cx = S0.x + side * 0.08, cz = (S0.z + GZ) / 2;
      const u = 1 - fc; o.x = u * u * S0.x + 2 * u * fc * cx + fc * fc * D[0]; o.z = u * u * S0.z + 2 * u * fc * cz + fc * fc * GZ;
      const Hk = I.out.lofted ? 0.8 : 0.3; o.y = lerp(S0.y, D[1], fc) + Hk * 4 * fc * (1 - fc);
      o.sc = 1 - 0.28 * fc; o.phase = 'fly';
      if (!I.out.goal && f > 0.82) {                                // into the gloves
        const gp = goaliePose(C, t, GP2), hp = gp.hold || [0, REACH_L, 0.1], w = sstep((f - 0.82) / 0.18), q = gWorld(gp, hp[0], hp[1], hp[2], _gw);
        o.x = lerp(o.x, q.x, w); o.y = lerp(o.y, q.y, w); o.z = lerp(o.z, q.z, w);
      }
      o.ry = f * 9 * Math.sign(-side || 1); o.rx = -f * (I.out.lofted ? 14 : 6);
      return o;
    }
    const q = t - I.arr;
    if (I.out.goal) {                                               // through the goal line into the net, then down
      const a = clamp(q / NET_IN, 0, 1), zIn = GZ - NET_D + 0.35, b = clamp((q - NET_IN) / 0.35, 0, 1);
      o.x = D[0] * lerp(1, 0.94, a); o.z = lerp(GZ, zIn, E.outCubic(a)); o.y = lerp(D[1], D[1] * 0.85, a);
      if (b > 0) { o.y = lerp(D[1] * 0.85, BR * 0.72, b * b); o.z = zIn + 0.12 * b; }
      o.sc = 0.72; o.phase = 'net'; o.ry = 9 + q * 3; o.rx = -6 - q * 4;
      return o;
    }
    const gp = goaliePose(C, t, GP2), hp = gp.hold || [0, SH_Y - 0.05, 0.62], w = gWorld(gp, hp[0], hp[1], hp[2], _gw);   // in his hands
    o.x = w.x; o.y = w.y; o.z = w.z; o.sc = 0.72; o.phase = 'held';
    return o;
  }
  if (t < I.S) {                                                    // arriving: tossed in from the side, or thrown back
    const f = (t - I.A) / (I.S - I.A), g = Math.min(1, f / 0.78), hop = clamp((f - 0.78) / 0.22, 0, 1);
    let P0;
    if (I.src === 'throw' && I.from) { const fr = I.from, gp = goaliePose(C, I.A, GP2), q = gWorld(gp, SH_X * 0.5, SH_Y + 0.85, 0.25, {}); P0 = [q.x, q.y, q.z]; void fr; }
    else { const side = hash1(sp.id * 7 + 3) < 0.5 ? -1 : 1; P0 = [spot[0] + side * 5.4, 0.9, spot[1] - 1.2]; }   // tossed in from the touchline
    const Hh = I.src === 'throw' ? 1.4 : 1.2;
    o.x = lerp(P0[0], spot[0], g); o.z = lerp(P0[2], spot[1], g); o.y = lerp(P0[1], BR, g) + Hh * 4 * g * (1 - g) + 0.16 * 4 * hop * (1 - hop);
    o.sc = I.src === 'throw' ? lerp(0.72, 1, g) : 1; o.phase = 'arrive'; o.rx = f * 8; o.rz = f * 3;
    return o;
  }
  const rp = restPos(dir, sp, I, t, _rp);
  o.x = rp.x; o.y = rp.y; o.z = rp.z; o.rx = rp.dist / BR; o.phase = 'rest';
  if (I.h == null && t >= I.E) {                                    // lost: it rolls away toward you, off the bottom
    const q = t - I.E; o.z += 2.2 * q + 3.5 * q * q; o.rx += (2.2 * q + 3.5 * q * q) / BR; o.phase = 'lost';
  }
  return o;
}
const GP2 = {}, _gw = {}, _rp = {};
const _hp = new THREE.Vector3(), _cp = new THREE.Vector3(), _dv = new THREE.Vector3();
// a generous screen-space disc round the ball (never under HIT_PX); sets userData.zone from the offset on its face
function ballRaycast(rc, out) {
  const tg = this.userData.target; if (!tg || !tg.alive || !tg.shootable) return;
  _hp.copy(tg.group.position);
  const d = _hp.distanceTo(rc.ray.origin), perPx = 2 * d * R.TAN_H / RH, rw = BR * tg.group.scale.x;
  rc.ray.closestPointToPoint(_hp, _cp);
  const off = _cp.distanceTo(_hp) / perPx, rpx = rw / perPx, lim = Math.max(rpx * 1.12 + 0.5, B.Input && B.Input.touch ? HIT_PX.touch : HIT_PX.mouse);
  if (off > lim) return;
  _dv.copy(_cp).sub(_hp);
  this.userData.zone = zoneOf(clamp(_dv.dot(CAM_RT) / rw, -1, 1), clamp(_dv.dot(CAM_UP) / rw, -1, 1));
  out.push({ distance: Math.max(0.05, d - rw), point: _cp.clone(), object: this });
}
class Ball extends T.Target {
  constructor(sp, run) {
    super('target');
    this.sp = sp; this.run = run; this.P = {}; this.snd = 0; this.kickSnd = false; this.lastT = 0;
    this.mesh = noRay(shared(ballGeo(), M_LIT)); this.group.add(this.mesh);
    this.proxy = new THREE.Mesh(PROXY_GEO, PROXY_MAT); this.proxy.userData.sharedGeo = true; this.proxy.userData.target = this; this.proxy.raycast = ballRaycast;
    this.group.add(this.proxy); this.group.visible = false;
  }
  meshes() { return [this.proxy]; }
  update(lt, run) {
    this.run = run; const sp = this.sp, t = sp.t0 + lt; this.lastT = t;
    const pr = PROV.get(sp); if (pr && !HIT.get(sp) && t - pr.st > 0.9) { PROV.delete(sp); HITV++; if (!HIT.get(sp)) { this.alive = true; } }   // a versus claim that never came back
    const arr = TLOF.get(sp), C = chainCalc(arr), I = C.info.get(sp), ST = stOf(run);
    if (!I || I.never) { this.group.visible = false; this.shootable = false; return true; }
    // practice: a newer chunk took over; an unkicked ball rolls off
    if (ST.dir && ST.dir.sp !== C.dir && I.h == null && t > I.A) { this.group.visible = false; this.shootable = false; return true; }
    const Pz = ballPose(C, I, t, this.P);
    this.group.visible = Pz.vis;
    if (Pz.vis) {
      this.group.position.set(Pz.x, Pz.y, Pz.z); this.group.scale.setScalar(Pz.sc);
      this.mesh.rotation.set(Pz.rx, Pz.ry, Pz.rz);
      const live = inPlay() && run.state === 'play';
      if (live && this.snd < 1 && Pz.phase === 'arrive') { this.snd = 1; }
      if (live && this.snd < 2 && Pz.phase === 'lost') { this.snd = 2; B.SFX.play('whistle', { u: 0.5 }); }
    }
    this.shootable = this.alive && I.h == null && t >= I.S && t < I.E && !ST.over;
    return t >= I.end;
  }
  // a kick (applyHit for a goal OR a catch, or a versus optimistic hit): the engine marks it taken; the ball flies
  shatter(point, opts = {}) {
    if (!this.alive) return;
    this.alive = false; this.shootable = false;
    const sp = this.sp, t = this.run ? this.run.t : this.lastT;
    if (!HIT.get(sp)) {                                             // versus: optimistic until the host says so
      let z = 'mid';
      if (point) { _dv.copy(point).sub(this.group.position); const rw = BR * this.group.scale.x; z = zoneOf(clamp(_dv.dot(CAM_RT) / rw, -1, 1), clamp(_dv.dot(CAM_UP) / rw, -1, 1)); }
      PROV.set(sp, { st: +t.toFixed(4), z }); HITV++;
    }
    const p = point ? point.clone() : this.group.position.clone();
    T.sparks(p, 5, ['bone', 'lemon', 'mist'], 1.1, 0.03);
    for (let k = 0; k < 6; k++) T.spawnChip(_tp.set(this.group.position.x, 0.03, this.group.position.z), _tv.set(R.rnd(-1.2, 1.2), R.rnd(0.8, 2), R.rnd(-0.6, 1)), R.rnd(0.03, 0.05), opts.tint != null && k % 3 === 0 ? opts.tint : PAL[['green', 'lime', 'forest'][k % 3]], R.rnd(0.4, 0.7), 1, 0);
    B.SFX.play('ballKick', { u: uOfX(p.x, p.y, p.z) });
  }
}

// ---------- THE KEEPER: the goalie's hit box (kind 'bystander'). A chain of N_KEEP latent spawns: keeper j is shootable
// once keepers 0..j-1 are all taken (and the last one's daze is over). Shooting him = LIFE -1, -300 (the engine's path). ----
const KBOX = new THREE.Box3(new THREE.Vector3(-0.5, 0, -0.4), new THREE.Vector3(0.5, 2.05, 0.45));
const _kinv = new THREE.Matrix4(), _kray = new THREE.Ray(), _kp = new THREE.Vector3(), _km = new THREE.Matrix4();
function keeperRaycast(rc, out) {
  const tg = this.userData.target; if (!tg || !tg.alive || !tg.shootable) return;
  const o = stOf(tg.run).pose; if (!o) return;
  _km.makeRotationZ(o.rot).setPosition(o.x, o.y, GKZ);
  const up = Math.max(o.aL, o.aR) > 2 ? 0.55 : 0;
  KBOX.max.y = 2.05 + up;
  _kinv.copy(_km).invert(); _kray.copy(rc.ray).applyMatrix4(_kinv);
  if (!_kray.intersectBox(KBOX, _kp)) return;
  _kp.applyMatrix4(_km);
  out.push({ distance: rc.ray.origin.distanceTo(_kp), point: _kp.clone(), object: this });
}
const KTAKE = new WeakMap();                                         // keeper spawn -> local stage time it was shot (daze)
class Keeper extends T.Target {
  constructor(sp, run) {
    super('bystander'); this.sp = sp; this.run = run;
    this.proxy = new THREE.Mesh(PROXY_GEO, PROXY_MAT); this.proxy.userData.sharedGeo = true; this.proxy.userData.target = this; this.proxy.raycast = keeperRaycast;
    this.group.add(this.proxy);
  }
  meshes() { return [this.proxy]; }
  update(lt, run) {
    this.run = run; const sp = this.sp, C = chunkOf(TLOF.get(sp)), t = run.t, ST = stOf(run);
    let ok = true;
    for (let j = 0; j < sp.j; j++) { const k = C.keepers[j]; if (!run.taken.has(k.id)) { ok = false; break; } if (j === sp.j - 1) { const kt = KTAKE.get(k); if (kt != null && t - kt < DAZE) ok = false; } }
    this.shootable = this.alive && ok && !ST.over && ST.fin < 0 && ST.dir && ST.dir.sp === C.dir && run.state === 'play';
    this.group.visible = true;
    return ST.over || !!(ST.dir && ST.dir.sp !== C.dir);
  }
  explode(point) {                                                  // the engine's penalty path: feathers, stars, a daze
    if (!this.alive && KTAKE.has(this.sp)) return;
    this.alive = false; this.shootable = false;
    const ST = stOf(this.run), t = this.run ? this.run.t : 0; KTAKE.set(this.sp, t); ST.hurt = t;
    const p = point ? point.clone() : new THREE.Vector3(ST.pose ? ST.pose.x : 0, 1.4, GKZ);
    T.sparks(p, 7, ['lemon', 'yellow', 'bone'], 1.4, 0.04);
    for (let k = 0; k < 12; k++) T.spawnChip(p, _tv.set(R.rnd(-1.6, 1.6), R.rnd(0.8, 2.6), R.rnd(-0.4, 1.4)), R.rnd(0.04, 0.07), PAL[['yellow', 'amber', 'bone', 'cyan'][k % 4]], R.rnd(0.7, 1.3), 0.35, 0);
  }
  shatter(point) { this.explode(point); }
}

// ---------- the DIRECTOR (kind 'fx', t0 0 of its chunk): the scoreboard counts, the finale, the end; it holds the stage ----------
// per-Run stage state (a WeakMap, so two versus Runs in one page never share it)
const RS = new WeakMap();
const stOf = run => { let S = RS.get(run); if (!S) RS.set(run, S = { fin: -1, dir: null, over: false, hurt: -9, hurtSide: 1, pose: null, pt: -1, C: null, goals: 0, saves: 0 }); return S; };
class Director extends T.Target {
  constructor(sp, run) {
    super('fx'); this.sp = sp; this.shootable = false;
    const S = stOf(run); S.dir = this; S.C = chainCalc(TLOF.get(sp)); FD.key = '';
  }
  meshes() { return []; }
  update(lt, run) {
    const ST = stOf(run);
    if (ST.dir !== this) return true;                             // practice: a newer chunk's director took over
    const sp = this.sp, t = Math.max(0, run.t), C = chainCalc(TLOF.get(sp)), live = run.state === 'play' && inPlay() && B.G.run === run;
    ST.C = C; ST.pose = goaliePose(C, t, POSE);
    let goals = 0, saves = 0; for (const e of C.events) if (t >= e.arr) { if (e.out.goal) goals++; else saves++; }
    ST.goals = goals; ST.saves = saves;
    const grace = run.versus ? VS_GRACE : 0.05, last = C.lastEnd + grace;
    if (ST.fin < 0 && !run.practice && t >= last && run.state === 'play' && (run.versus || (run.me.hits >= run.cfg.quota && run.me.lives > 0))) {
      ST.fin = last;
      if (live) { B.SFX.play('whistle', { u: 0.5, long: 1 }); B.SFX.play('finale'); if (B.G && B.G.duckReact) B.G.duckReact('cheer', 2.6); }
    }
    // the sounds of the dives, catches and goals (crossings of pure times)
    if (live && ST.pt >= 0) {
      const a = ST.pt;
      if (a < sp.t0 + 0.75 && t >= sp.t0 + 0.75) B.SFX.play('whistle', { u: 0.5 });
      for (const e of C.events) {
        if (e.prov) continue;
        const u = uOfX(e.out.D[0], e.out.D[1], GZ);
        if (a < e.h + DIVE_D && t >= e.h + DIVE_D && Math.abs(e.out.D[0] - e.out.g) >= 0.35) B.SFX.play('goalieDive', { u });
        if (a < e.arr && t >= e.arr) { if (e.out.goal) { B.SFX.play('netSwish', { u }); B.SFX.play('crowdCheer', { u: 0.5 }); } else B.SFX.play('goalieCatch', { u }); }
      }
      if (ST.fin >= 0) { const f = ST.fin + FIN_KICK + FIN_F; if (a < ST.fin + FIN_KICK && t >= ST.fin + FIN_KICK) B.SFX.play('ballKick', { u: 0.5 }); if (a < f && t >= f) { B.SFX.play('netSwish', { u: 0.7 }); B.SFX.play('crowdCheer', { u: 0.5, big: 1 }); } }
    }
    ST.pt = t;
    if (!run.practice && t >= last + (ST.fin >= 0 ? FIN_HOLD : 1.0)) { ST.over = true; return true; }
    return false;
  }
}
function makeTarget(sp, run) {
  return sp.kind === 'dir' ? new Director(sp, run) : sp.kind === 'ball' ? new Ball(sp, run) : sp.kind === 'keeper' ? new Keeper(sp, run) : new EndMark(sp);
}
class EndMark extends T.Target { constructor(sp) { super('fx'); this.sp = sp; } meshes() { return []; } update() { return true; } }

// =========================================================================================
// per-frame set step (the sky mesh's onBeforeRender): the goalie rig, the crowd, the flags, the net bulge, the shadows,
// the flip-dot scoreboard, the finale ball
// =========================================================================================
const stageT = () => { const G = B.G, run = G && G.run; return run && run.stage === ID ? { run, t: Math.max(0, run.t) } : { run: null, t: 0 }; };
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _v = new THREE.Vector3(), _s = new THREE.Vector3(), _col = new THREE.Color();
const FINP = {};
function finBall(t, o) {                                            // the finale ball: from the spot into the top-right corner
  const f = clamp(t / FIN_F, 0, 1), D = [2.85, 2.0], S0 = [0, BR, -0.6];
  if (t < 0) { o.vis = true; o.x = 0; o.y = BR; o.z = -0.6; o.sc = 1; return o; }
  if (f < 1) { const u = 1 - f, cx = S0[0] + D[0] * 0.08, cz = (S0[2] + GZ) / 2; o.x = u * u * S0[0] + 2 * u * f * cx + f * f * D[0]; o.z = u * u * S0[2] + 2 * u * f * cz + f * f * GZ; o.y = lerp(S0[1], D[1], f) + 0.8 * 4 * f * (1 - f); o.sc = 1 - 0.28 * f; }
  else { const q = t - FIN_F, a = clamp(q / NET_IN, 0, 1), b = clamp((q - NET_IN) / 0.35, 0, 1); o.x = D[0] * lerp(1, 0.94, a); o.z = lerp(GZ, GZ - NET_D + 0.35, E.outCubic(a)); o.y = b > 0 ? lerp(D[1] * 0.85, BR * 0.72, b * b) : lerp(D[1], D[1] * 0.85, a); o.sc = 0.72; }
  o.vis = true; return o;
}
function textBits(str, out) {                                       // bold text centred into the FD_W x FD_H bitmap (rows 1..7)
  const t = R.bold(str), x0 = Math.floor((FD_W - t.w) / 2);
  for (const [x, y] of t.px) { const c = x0 + x, r = 1 + y; if (c >= 0 && c < FD_W) out[r * FD_W + c] = 1; }
}
function scoreBits(g, s, out) {
  out.fill(0);
  const num = n => R.bold(String(n).replace(/0/g, 'O'));            // a plain zero (the font's 0 is slashed: it read as an A)
  const L = num(g), Rr = num(s), dash = R.bold('-'), mid = Math.floor(FD_W / 2);
  const put = (t, x0) => { for (const [x, y] of t.px) { const c = x0 + x; if (c >= 0 && c < FD_W) out[(1 + y) * FD_W + c] = 1; } };
  put(L, Math.round(mid / 2 - L.w / 2) - 1); put(dash, mid - Math.floor(dash.w / 2)); put(Rr, Math.round(mid + mid / 2 - Rr.w / 2) + 1);
}
function envStep() {
  if (!PARTS) return;
  const { run, t } = stageT(), wall = performance.now() / 1000, D = PARTS;
  SKY_U.uT.value = wall;
  const ST = run ? stOf(run) : null, C = ST && ST.C ? ST.C : null, ft = ST && ST.fin >= 0 ? t - ST.fin : -1;
  // ---- the goalie rig ----
  const o = C ? goaliePose(C, t, POSE) : Object.assign(POSE, { x: 0, y: 0.035 * Math.abs(Math.sin(wall * 6.3)), rot: 0, aL: 0.85, aR: 0.85, fx: 0, thr: 0, face: 0, hold: null });
  let face = o.face, aL = o.aL, aR = o.aR, fx = o.fx, thr = o.thr, gx = o.x, gy = o.y, rot = o.rot;
  if (ft >= 0) {                                                    // the finale: he dives the wrong way, lies there, gets up and claps
    const q = ft - FIN_KICK - 0.08, p = sstep(q / FIN_F), land = sstep((q - FIN_F) / 0.3), up = sstep((q - 2.1) / 0.5);
    if (q > 0) { gx = lerp(o.x, o.x - 1.1, E.outCubic(p)); rot = 1.25 * E.outCubic(p) * (1 - up) + 0.3 * land * (1 - up); gy = 0.3 * Math.sin(Math.PI * Math.min(1, p)) * (1 - land); aL = aR = lerp(2.9, 2.2 + 0.5 * Math.sin(wall * 14), up); face = up > 0.5 ? 1 : 2; fx = 0; thr = 0; }
  }
  const hq = ST ? t - ST.hurt : 99;
  if (hq >= 0 && hq < DAZE && ft < 0) { face = 3; aL = aR = 2.6; fx = -0.6; gy = Math.max(gy, 0.12 * Math.sin(Math.min(1, hq / 0.25) * Math.PI)); rot += 0.12 * Math.sin(hq * 18) * (1 - hq / DAZE); }
  D.gk.position.set(gx, gy, GKZ); D.gk.rotation.set(0, 0, rot);
  D.gBody.geometry = goalieGeo(face);
  D.arms[0].rotation.set(fx, 0, -aL); D.arms[1].rotation.set(fx + thr, 0, aR);
  D.stars.visible = hq >= 0 && hq < DAZE && ft < 0; if (D.stars.visible) D.stars.rotation.y = wall * 8;
  // ---- the net bulge (the latest goal / the finale ball) ----
  let bulge = 0, bp = null;
  if (C) for (const e of C.events) if (e.out.goal && t >= e.arr) { const q = t - e.arr; if (q < 1.2) { const a = q < NET_IN ? q / NET_IN : Math.exp(-(q - NET_IN) * 4) * Math.cos((q - NET_IN) * 14); if (Math.abs(a) >= Math.abs(bulge)) { bulge = a; bp = e.out.D; } } }
  if (ft >= 0) { const q = ft - FIN_KICK - FIN_F; if (q >= 0 && q < 2) { bulge = q < NET_IN ? q / NET_IN : Math.exp(-(q - NET_IN) * 3) * Math.cos((q - NET_IN) * 12); bp = [2.85, 2.0]; } }
  NET_U.uA.value = 0.55 * bulge; if (bp) NET_U.uB.value.set(bp[0] * 0.95, bp[1] * 0.85, GZ - NET_D);
  // ---- the finale ball ----
  if (ft >= 0) { const fb = finBall(ft - FIN_KICK, FINP); D.fball.visible = ft > 0.15; D.fball.position.set(fb.x, fb.y, fb.z); D.fball.scale.setScalar(fb.sc); D.fball.rotation.set(-ft * 8, ft * 6, 0); }
  else D.fball.visible = false;
  // ---- shadows on the pitch: the balls, the goalie, the finale ball ----
  const sh = PITCH_U.uS.value; let ns = 0;
  if (run) for (const tg of run.live) if (tg instanceof Ball && tg.group.visible && ns < 3) { const p = tg.group.position, h = Math.max(0, p.y - BR); sh[ns++].set(p.x, p.z + 0.05, BR * tg.group.scale.x * (1.05 + 0.4 * h) , clamp(0.75 - 0.25 * h, 0.2, 0.75)); }
  if (D.fball.visible && ns < 4) { const p = D.fball.position; sh[ns++].set(p.x, p.z, BR * 0.9, 0.4); }
  sh[ns++].set(gx, GKZ, 0.65 + Math.abs(Math.sin(rot)) * 0.9, 0.55);
  for (let i = ns; i < 5; i++) sh[i].set(0, 99, 0, 0);
  const sp2 = C ? SPOTS[C.dir.spots] : SPOTS[1];
  PITCH_U.uSp.value[0].set(sp2[0][0], sp2[0][1]); PITCH_U.uSp.value[1].set((sp2[1] || sp2[0])[0], (sp2[1] || sp2[0])[1]);
  // ---- the crowd: idle bob; a goal makes them jump (staggered) for 1.4 s; the finale: they jump, the flags wave hard ----
  let lastGoal = -9; if (C) for (const e of C.events) if (e.out.goal && t >= e.arr) lastGoal = Math.max(lastGoal, e.arr);
  if (ft >= 0 && ft >= FIN_KICK + FIN_F) lastGoal = ST.fin + FIN_KICK + FIN_F;
  const gq = run ? t - lastGoal : 99, cheer = ft >= FIN_KICK + FIN_F ? 1 : gq >= 0 && gq < 1.6 ? 1 - gq / 1.6 : 0;
  FANS.forEach((f, i) => {
    const jump = cheer > 0 ? Math.max(0, Math.sin(wall * 9 + f.ph * 3)) * 0.22 * Math.min(1, cheer * 2) : 0, bob = 0.025 * Math.sin(wall * 1.7 + f.ph);
    D.bodies.setMatrixAt(i, _m.compose(_v.set(f.x, f.y + bob + jump, f.z), _q.identity(), _s.set(1, 1, 1)));
    D.heads.setMatrixAt(i, _m.compose(_v.set(f.x, f.y + 0.42 + bob + jump, f.z), _q.setFromEuler(_e.set(0, 0.3 * Math.sin(wall * 0.6 + f.ph), 0)), _s.set(1, 1, 1)));
  });
  D.bodies.instanceMatrix.needsUpdate = true; D.heads.instanceMatrix.needsUpdate = true;
  FLAGS.forEach((f, i) => {
    const hard = f.corner ? 0.4 : 0.35 + 1.1 * cheer, a = Math.sin(wall * (f.corner ? 5 : 4 + 4 * cheer) + f.ph) * hard;
    const up = f.fan != null ? (Math.max(0, Math.sin(wall * 9 + FANS[f.fan].ph * 3)) * 0.22 * Math.min(1, cheer * 2)) : 0;
    D.flags.setMatrixAt(i, _m.compose(_v.set(f.x, f.y + up, f.z), _q.setFromEuler(_e.set(0, (f.corner ? (f.corner > 0 ? Math.PI : 0) : 0) + a, f.corner ? 0 : 0.25 * Math.sin(a))), _s.set(f.corner ? 0.9 : 1, f.corner ? 1.3 : 1, 1)));
  });
  D.flags.instanceMatrix.needsUpdate = true;
  // ---- the flip-dot scoreboard: GOALS - SAVES; the finale flips it to B.L.A.M. (a column wave) ----
  const fin = ft >= FIN_KICK + FIN_F + 0.1, key = fin ? 'BLAM' : (C ? ST.goals + ':' + ST.saves : '0:0'), clk = run ? run.t : wall;   // flips run on the stage clock
  if (key !== FD.key) {
    FD.key = key;
    if (fin) { FD.tgt.fill(0); textBits('B.L.A.M.', FD.tgt); } else { const [g, s] = key.split(':'); scoreBits(+g, +s, FD.tgt); }
    for (let i = 0; i < FD.tgt.length; i++) FD.t0[i] = FD.tgt[i] !== FD.cur[i] ? clk + (i % FD_W) * (fin ? 0.03 : 0.012) + (fin ? ((i / FD_W) | 0) * 0.01 : 0) : -1;
    FD.dirty = true;
  }
  if (FD.dirty) {
    let busy = false;
    const pw = FD_W * SB.pitch, x0 = -pw / 2 + SB.pitch / 2, y0 = SB.py0 + SB.pitch * (FD_H - 0.5);
    for (let i = 0; i < FD.cur.length; i++) {
      const c = i % FD_W, r = (i / FD_W) | 0; let sy = 1, on = FD.cur[i];
      if (FD.t0[i] >= 0) {
        const p = (clk - FD.t0[i]) / 0.16;
        if (p >= 1) { FD.cur[i] = FD.tgt[i]; FD.t0[i] = -1; on = FD.cur[i]; }
        else if (p > 0) { busy = true; sy = Math.max(0.08, Math.abs(Math.cos(Math.PI * p))); on = p >= 0.5 ? FD.tgt[i] : FD.cur[i]; }
        else busy = true;
      }
      D.dots.setMatrixAt(i, _m.compose(_v.set(x0 + c * SB.pitch, y0 - r * SB.pitch, SB.z + 0.07), _q.identity(), _s.set(1, sy, 1)));
      D.dots.setColorAt(i, _col.set(PAL[on ? (fin ? 'lemon' : 'amber') : 'slate']));
    }
    D.dots.instanceMatrix.needsUpdate = true; D.dots.instanceColor.needsUpdate = true;
    FD.dirty = busy;
  }
}

// =========================================================================================
// The dials per tier (variant 0; the variants change the AMMO ONLY; quota share +2 % a variant, cap 90 %)
// spots = balls on the pitch at once | n = balls per spot (the chain) | tb = time per ball s (settled -> lost) | roll = the ball
// rolls ROLL_D m toward you over tb | F = the kick's flight s (lofted x1.12) | reach [low, lofted] m = how far from his
// position he gets to a ball | gR = his shuffle range +-m | hold [lo, hi] s between shuffles | speed m/s | alt = chance the
// next shuffle crosses to the other side | share = quota share of the balls
// =========================================================================================
const TIER_P = [
  { spots: 1, n: 20, tb: 5.0, roll: 0, F: 1.0, reach: [1.6, 1.4], gR: 1.5, hold: [1.0, 1.8], speed: 2.2, alt: 0.6, share: 0.55 },
  { spots: 1, n: 22, tb: 4.2, roll: 1, F: 0.9, reach: [2.3, 2.2], gR: 1.8, hold: [0.7, 1.3], speed: 3.0, alt: 0.7, share: 0.6 },
  { spots: 2, n: 18, tb: 3.6, roll: 1, F: 0.8, reach: [2.75, 2.65], gR: 2.0, hold: [0.6, 1.1], speed: 3.6, alt: 0.75, share: 0.64 },
  { spots: 2, n: 20, tb: 3.0, roll: 1, F: 0.72, reach: [3.0, 2.9], gR: 2.2, hold: [0.5, 1.0], speed: 4.2, alt: 0.8, share: 0.68 }
];
const VARIANT_NAMES = ['KICKOFF', 'PENALTIES', 'EXTRA TIME'];
function config(tier, v) {
  tier = clamp(tier | 0, 0, 3); v = clamp(v | 0, 0, 2);
  const b = TIER_P[tier], c = Object.assign({}, b);
  c.share = Math.min(0.9, b.share + 0.02 * v); c.reach = b.reach.slice(); c.hold = b.hold.slice();
  c.time = 60; c.quota = 10;
  c.ammo = ['unlimited', { mag: 8, autoReload: false }, { mag: 12, autoReload: false }][v];
  c.tier = tier; c.variant = v; c.title = 'SOCCER'; c.subtitle = VARIANT_NAMES[v];
  return c;
}
// ---------- timeline: the ball chains, the goalie's shuffle, the keeper chain. Every spawn from the seeded rng only. ----------
// Spawn fields: dir { gk ([t, x] keyframes, chunk time), reach, F, tb, roll, spots, n, practice, win } (kind 'dir', id 0);
// ball { s (spot), k (index in its chain), ra, readyAt } with t0 = the EARLIEST it could arrive (every earlier ball kicked
// at once and scored) and t1 = the latest it could still be on its spot (every earlier ball lost); keeper { j } (t0 0.05);
// practice adds an 'end' mark at the chunk window so the next chunk waits.
function timeline(c, rng) {
  rng(); rng(); rng();
  const win = c.practice ? c.time : 0, gk = [];
  // the goalie's shuffle: hold, then a move to a new spot (often the other side), speed by tier
  let t = 0, x = 0; gk.push(0, 0);
  const until = (c.practice ? c.time : 400) + 10;
  while (t < until) {
    t += rng.range(c.hold[0], c.hold[1]); gk.push(r3(t), r3(x));
    const cross = rng() < c.alt, side = x === 0 ? (rng() < 0.5 ? -1 : 1) : (cross ? -Math.sign(x) : Math.sign(x));
    let nx = side * c.gR * rng.range(0.35, 1);
    if (Math.abs(nx - x) < 0.5) nx = clamp(x - Math.sign(x || 1) * c.gR * 0.8, -c.gR, c.gR);
    t += Math.max(0.18, Math.abs(nx - x) / c.speed); x = nx; gk.push(r3(t), r3(x));
  }
  const n = c.practice ? Math.ceil(win / 1.6) + 1 : c.n;
  const Fmin = c.F, Fmax = c.F * LOFT_F;
  const dir = { id: 0, t0: 0, t1: 0, kind: 'dir', gk, reach: c.reach.slice(), F: c.F, tb: c.tb, roll: c.roll, spots: c.spots, n, practice: !!c.practice, win };
  const out = [dir];
  let worst = 0;
  for (let s = 0; s < c.spots; s++) {
    let lo = T0 + s * SPOT_OFF, hi = lo;
    for (let k = 0; k < n; k++) {
      const t0 = Math.max(0.02, lo - 0.3), t1 = hi + THROW_T + c.tb + 0.05;
      out.push({ id: 0, t0: r3(t0), t1: r3(t1), kind: 'ball', s, k, ra: 0, readyAt: 0 });
      lo = lo + TOSS_T + Fmin + Math.min(GOAL_NEXT - TOSS_T, HOLD);
      hi = hi + THROW_T + c.tb + Math.max(LOST_GAP, Fmax + HOLD, Fmax + GOAL_NEXT - TOSS_T);
    }
    worst = Math.max(worst, hi);
  }
  for (let j = 0; j < N_KEEP; j++) out.push({ id: 0, t0: 0.05, t1: r3(c.practice ? win : worst + 2), kind: 'keeper', j });
  if (c.practice) out.push({ id: 0, t0: r3(win), t1: r3(win + 0.1), kind: 'end' });
  dir.t1 = r3(c.practice ? win + 6 : worst + FIN_HOLD + 2);
  const ORD = { dir: 0, keeper: 1, ball: 2, end: 3 };
  out.sort((a, b) => a.t0 - b.t0 || ORD[a.kind] - ORD[b.kind] || (a.s || 0) - (b.s || 0) || (a.k || 0) - (b.k || 0) || (a.j || 0) - (b.j || 0));
  out.forEach((s, i) => { s.id = i; TLOF.set(s, out); });
  const balls = c.spots * n;
  c.ballCount = balls; c.worst = r3(worst);
  // the clock: every ball kicked by a slow player (1.4 s after it is there) and its reset; the round normally ends sooner (when
  // the last ball is done); balls still to come when it runs out are never offered
  c.slowCycle = r3((TOSS_T + THROW_T) / 2 + 1.4 + c.F * LOFT_F + HOLD);
  if (!c.practice) { c.time = Math.ceil(T0 + SPOT_OFF * (c.spots - 1) + n * c.slowCycle + FIN_SLOT); c.quota = Math.max(3, Math.round(balls * c.share)); }
  return out;
}
// points: a GOAL 300, +100 TOP CORNER (a lofted side kick); a CATCH 0. points() is the engine's only call on an awarded hit:
// it records the SHARED kick (stage time + zone) that the chain, the goalie and the scoreboard read. countHit: a catch is
// not a hit (the engine's hook). Both pure in (spawn, lt, zone).
function points(sp, lt, zone) {
  if (sp.kind !== 'ball') return 0;
  const st = +(sp.t0 + lt).toFixed(4), z = zoneN(zone), arr = TLOF.get(sp);
  HIT.set(sp, { st, z }); PROV.delete(sp); HITV++;
  const o = outcome(chunkOf(arr).dir, st, z);
  return o.goal ? 300 + (o.top ? 100 : 0) : 0;
}
function countHit(sp, lt, zone) {
  if (sp.kind !== 'ball') return true;
  return outcome(chunkOf(TLOF.get(sp)).dir, sp.t0 + lt, zone).goal;
}
function briefing(c) {
  const HINTS = ['HIT THE BALL LOW TO CHIP IT!', 'THE BALL ROLLS TOWARD YOU. BE QUICK!', 'TWO BALLS. ONE GOALIE!', 'READ HIS FEET. SHOOT THE FAR CORNER!'];
  return { rule: [['SCORE ', 'void'], [c.quota + ' GOALS', 'red'], [' OR MORE!', 'void']], icon: 'goal', unit: 'GOALS',
    dont: 'bystander', tip: 'SHOOT THE SIDE OF THE BALL. IT GOES THE OTHER WAY!', hint: HINTS[clamp(c.tier | 0, 0, 3)] };
}
function practiceConfig(tier) { const c = config(tier, 0); c.window = 40; return c; }

// =========================================================================================
// HUD: the briefing icon (a ball in a net), the don't-shoot sticker (the goalie's face) + the level card
// =========================================================================================
function outlined(key, w, h, f) {                               // pixImg with a 1 px void outline round whatever f draws
  const H = B.HUD;
  return H.pixImg(key, w, h, (x, y) => {
    const c = f(x, y); if (c) return c;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if ((dx || dy) && f(x + dx, y + dy)) return 'void';
    return null;
  });
}
// a ball in pixels, radius r (x, y relative to its centre): bone with void pentagons, a mist rim on the shade side
function ballPix(r) {
  const P = [[0, 0, 0.3], [0, -0.78, 0.22], [0.74, -0.24, 0.22], [0.46, 0.64, 0.22], [-0.46, 0.64, 0.22], [-0.74, -0.24, 0.22]];
  return (x, y) => {
    const nx = x / r, ny = y / r, d = nx * nx + ny * ny; if (d > 1) return null;
    if (r < 5) return Math.abs(nx) < 0.34 && Math.abs(ny) < 0.34 ? 'void' : (nx + ny > 0.7 ? 'mist' : 'bone');   // tiny: one patch
    for (const [px, py, pr] of P) { const dx = nx - px, dy = ny - py; if (Math.max(Math.abs(dx) * 0.95 + Math.abs(dy) * 0.32, Math.abs(dy) * 1.0) < pr * 1.15) return 'void'; }
    if (nx + ny > 0.95 && d > 0.55) return 'haze';
    if (nx + ny > 0.6 && d > 0.7) return 'mist';
    if (nx < -0.25 && ny < -0.35 && d > 0.45) return 'bone';
    return 'bone';
  };
}
// briefing card icon: the goal (a bone frame, a dark mouth, a haze diamond net, a strip of grass) with the ball in it; frame 2
// = the ball a pixel deeper and the net bulging round it
function drawIcon(cx, cy, r, t = 0) {
  const H = B.HUD, f = Math.floor(t * 2.5) & 1, W = Math.round(r * 2.4), Hh = Math.round(r * 1.95), ox = W / 2, br = r * 0.6, bp = ballPix(br);
  const bx = W * 0.64 + (f ? 1 : 0), by = Hh * 0.55 - (f ? 1 : 0), P = Math.max(2, Math.round(r / 7)), G0 = Hh - Math.max(2, Math.round(r / 6));
  const img = outlined('so_icon_' + r + '_' + f, W, Hh, (x, y) => {
    if (x < 0 || y < 0 || x >= W || y >= Hh) return null;
    const bc = bp(x - bx + 0.5, y - by + 0.5); if (bc) return bc;
    if (y < P && x >= 0 && x < W) return y === 0 ? 'bone' : 'mist';                       // the bar
    if (x < P || x >= W - P) return y < G0 ? (x === 0 || x === W - 1 ? 'mist' : 'bone') : null;   // the posts
    if (y >= G0) return y === G0 ? 'bone' : 'green';                                          // the goal line + grass
    const dx = x - bx, dy = y - by, bul = f ? Math.max(0, 1 - Math.hypot(dx, dy) / (r * 1.0)) * 2.5 : 0, k = Math.round(bul);
    const q = ((x + y + k) % 6 === 0) || ((x - y + 600 - k) % 6 === 0);
    return q ? (bul > 0.8 ? 'bone' : 'mist') : 'navy';
  });
  H.draw(img, cx - ox, cy - Hh / 2);
}
// the goalie duck's face (the don't-shoot sticker): a yellow head, the red cap with its brim, an orange bill, worried eyes
function goaliePix(r) {
  return (x, y) => {
    const nx = x / r, ny = y / r;
    if (ny < -0.42 && ny > -0.95 && nx * nx / 0.9 + (ny + 0.45) * (ny + 0.45) / 0.3 <= 1) return ny < -0.8 && Math.abs(nx) < 0.12 ? 'bone' : nx > 0.35 ? 'crimson' : 'red';   // the cap
    if (ny >= -0.5 && ny < -0.36 && nx > -0.95 && nx < 0.95) return 'oxblood';                                                         // the brim
    const d = nx * nx / 0.78 + (ny - 0.05) * (ny - 0.05) / 0.85; if (d > 1) return null;
    if (ny > 0.12 && ny < 0.5 && Math.abs(nx) < 0.42 - (ny - 0.12) * 0.3) return ny < 0.3 ? 'orange' : 'amber';                       // the bill
    for (const s of [-1, 1]) { const ex = nx - s * 0.34, ey = ny + 0.12; if (ex * ex / 0.018 + ey * ey / 0.03 <= 1) return ex * s > 0.02 && ey < -0.02 ? 'bone' : 'void'; }
    return nx > 0.55 || ny > 0.72 ? 'amber' : 'yellow';
  };
}
function drawDont(cx, cy, r) {
  const H = B.HUD, W = Math.round(r * 2.2), Hh = Math.round(r * 2.3), gp = goaliePix(r * 0.95);
  const img = outlined('so_dont_' + r, W, Hh, (x, y) => (x < 0 || y < 0 || x >= W || y >= Hh) ? null : gp(x - W / 2 + 0.5, y - Hh / 2 - r * 0.08 + 0.5));
  H.draw(img, cx - W / 2, cy - Hh / 2);
}
// the level card (56 x 32, centred): a night sky with a floodlight, the stand, the goal with its net, the goalie diving the
// wrong way, the ball in the top corner with a whoosh, the striped pitch with the box line
const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], bay = (x, y) => (BAY[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
function drawCard(cx, cy, t = 0) {
  const H = B.HUD, W = 56, Hc = 32, x0 = Math.round(cx - W / 2), y0 = Math.round(cy - Hc / 2), f = Math.floor(t * 3) & 1;
  const GX0 = 13, GX1 = 43, GY0 = 9, GY1 = 22;
  const bg = H.pixImg('so_card_bg', W, Hc, (x, y) => {
    if (y < 9) {                                                    // night sky, floodlights, the scoreboard
      if ((x >= 3 && x <= 8 && y >= 1 && y <= 3) || (x >= 47 && x <= 52 && y >= 1 && y <= 3)) return (x + y) % 2 ? 'lemon' : 'bone';
      if (x >= 21 && x <= 34 && y >= 1 && y <= 5) return y === 1 ? 'oxblood' : (y >= 3 && y <= 4 && x % 3 !== 0 && x > 22 && x < 33) ? 'amber' : 'midnight';
      if ((x === 5 || x === 50) && y > 3) return 'steel';
      if (y >= 6) return ((x * 3 + y) % 5 === 0) ? ['red', 'bone', 'cyan', 'amber'][(x >> 1) % 4] : (x + y) % 2 ? 'navy' : 'slate';   // the crowd
      const v = y / 6 + bay(x, y) * 0.8 - 0.3; return v < 0.5 ? 'void' : 'midnight';
    }
    if (y === 9) return x % 7 < 4 ? 'crimson' : 'navy';           // ad boards
    if (y >= GY0 + 1 && y < GY1 && x > GX0 && x < GX1) return ((x + y) % 3 === 0 || (x - y + 60) % 3 === 0) ? 'mist' : 'navy';   // the net
    if (y === GY1) return 'bone';                                   // the goal line
    if (y > GY1 && (x === 4 + (y - GY1) * -1 + 0 || x === 51 + (y - GY1))) return 'bone';
    const band = Math.floor((y - 10) / 3) % 2;
    return band ? 'green' : ((x * 7 + y * 3) % 13 === 0 ? 'lime' : 'forest');
  });
  H.draw(bg, x0, y0);
  const frame = H.pixImg('so_card_goal', W, Hc, (x, y) => {
    if (y === GY0 && x >= GX0 && x <= GX1) return 'bone';
    if ((x === GX0 || x === GX1) && y >= GY0 && y <= GY1) return 'bone';
    return null;
  });
  H.draw(frame, x0, y0);
  // the goalie diving left (yellow head, cyan body, red cap, bone gloves), the ball in the top-right corner + whoosh
  const gk = outlined('so_card_gk', 14, 8, (x, y) => {
    if (x < 0 || y < 0 || x >= 14 || y >= 8) return null;
    if (x <= 2 && y >= 1 && y <= 3) return 'bone';                  // gloves
    if (x >= 3 && x <= 4 && y >= 2 && y <= 3) return 'cyan';
    if (x >= 5 && x <= 7 && y >= 1 && y <= 4) return y === 1 ? 'red' : x === 5 && y === 3 ? 'orange' : 'yellow';
    if (x >= 8 && x <= 11 && y >= 2 && y <= 5) return x === 11 ? 'blue' : 'cyan';
    if (x >= 12 && x <= 13 && y >= 3 && y <= 5) return y === 5 ? 'orange' : 'navy';
    return null;
  });
  H.draw(gk, x0 + 15, y0 + 13 + (f ? 0 : 1));
  const bp = ballPix(3.2), ball = outlined('so_card_ball', 8, 8, (x, y) => (x < 0 || y < 0 || x >= 8 || y >= 8) ? null : bp(x - 3.5, y - 3.5));
  H.draw(ball, x0 + 36 + (f ? 0 : -1), y0 + 9 + (f ? 0 : 1));
  const wh = H.pixImg('so_card_whoosh_' + f, W, Hc, (x, y) => {
    const a = (x - 37) / 14, yy = 27 - a * 13 + a * a * 4;
    if (x > 30 && x < 52 && Math.abs(y - yy) < 0.6 && (x + f) % 3 !== 0) return x > 44 ? 'mist' : 'bone';
    return null;
  });
  H.draw(wh, x0, y0);
}

// =========================================================================================
// SOUNDS (recipes defined here with B.SFXKit.def; nothing appended to sfx-stage.js) + the 'pitch' ambience bed
// =========================================================================================
{
  const K = B.SFXKit;
  if (K && K.def) {
    const tone = (v, o) => K.tone(v, o), noise = (v, o) => K.noise(v, o);
    K.def('ballKick', { max: 3, gap: 0.04, pv: 0.8, dv: 0.08, verb: 0.08, pri: 3, gain: 5.0 },
      v => {                                 // a boot meets the ball: a leather THUMP + a slap + a little grass scuff
        tone(v, { type: 'sine', f: 170, f2: 55, ft: 0.1, a: 0.001, d: 0.14, g: 0.3 });
        noise(v, { kind: 'white', ft: 'bandpass', ff: 1700, q: 1.2, a: 0.001, d: 0.035, g: 0.18 });
        noise(v, { kind: 'pink', ft: 'lowpass', ff: 900, at: 0.01, a: 0.002, d: 0.08, g: 0.06 });
        return 0.3;
      });
    K.def('goalieDive', { max: 2, gap: 0.08, pv: 0.8, dv: 0.1, verb: 0.08, pri: 2, gain: 4.0 },
      v => {                                 // the goalie dives: a whoosh + a little "hup!"
        noise(v, { kind: 'pink', ft: 'bandpass', ff: 500, ff2: 2200, fft: 0.25, q: 1.1, a: 0.05, d: 0.2, g: 0.09 });
        K.voice(v, { f: 330, fs: [[0.06, 420], [0.12, 300]], a: 0.01, d: 0.12, g: 0.07, formants: [[650, 6, 1], [1100, 8, 0.6], [2500, 10, 0.25]] });
        return 0.4;
      });
    K.def('goalieCatch', { max: 2, gap: 0.08, pv: 0.6, dv: 0.08, verb: 0.12, pri: 3, gain: 4.5 },
      v => {                                 // a save: a glove SMACK on the ball + a deflated "ohhh" from the crowd
        noise(v, { kind: 'white', ft: 'bandpass', ff: 1100, q: 0.9, a: 0.001, d: 0.06, g: 0.22 });
        tone(v, { type: 'sine', f: 120, f2: 70, ft: 0.08, a: 0.001, d: 0.1, g: 0.18 });
        noise(v, { kind: 'pink', ft: 'bandpass', ff: 520, ff2: 380, fft: 0.9, q: 1.4, at: 0.08, a: 0.15, hold: 0.2, d: 0.6, g: 0.05 });
        return 1.1;
      });
    K.def('netSwish', { max: 2, gap: 0.1, pv: 0.5, dv: 0.1, verb: 0.1, pri: 2, gain: 4.0 },
      v => {                                 // the ball hits the net: a soft swish + the rope rattle of the frame
        noise(v, { kind: 'white', ft: 'highpass', ff: 2500, a: 0.01, d: 0.3, g: 0.08 });
        noise(v, { kind: 'pink', ft: 'bandpass', ff: 900, q: 0.8, a: 0.005, d: 0.18, g: 0.07 });
        K.grains(v, { n: 7, span: 0.3, at: 0.04, f: [1500, 3500], q: 3, d: [0.01, 0.03], g: [0.02, 0.05], fade: true });
        return 0.5;
      });
    K.def('whistle', { max: 1, gap: 0.3, pv: 0.2, dv: 0.04, verb: 0.15, pri: 2, gain: 2.6 },
      v => {                                 // the referee's pea whistle: a trill (opts.long = the full-time blast)
        const L = v.o && v.o.long ? 0.85 : 0.32;
        tone(v, { type: 'sine', f: 2900, a: 0.01, hold: L, d: 0.06, g: 0.09, vib: [34, 0.035], np: true });
        tone(v, { type: 'triangle', f: 2930, a: 0.01, hold: L, d: 0.05, g: 0.03, vib: [31, 0.04], np: true });
        noise(v, { kind: 'white', ft: 'bandpass', ff: 3000, q: 3, a: 0.01, hold: L, d: 0.05, g: 0.015 });
        return L + 0.15;
      });
    K.def('crowdCheer', { max: 2, gap: 0.3, pv: 0.3, dv: 0.1, verb: 0.2, pri: 2, gain: 3.2 },
      v => {                                 // the stand goes up: a roaring swell + whoops (opts.big = the finale: longer)
        const L = v.o && v.o.big ? 1.6 : 0.9;
        noise(v, { kind: 'pink', ft: 'bandpass', ff: 900, q: 0.6, a: 0.12, hold: L, d: 0.9, g: 0.11 });
        noise(v, { kind: 'white', ft: 'bandpass', ff: 2600, q: 0.9, a: 0.1, hold: L * 0.7, d: 0.6, g: 0.03 });
        for (let k = 0; k < 6; k++) { const f = v.r(500, 900); tone(v, { type: 'sawtooth', f, f2: f * v.r(1.3, 1.7), ft: 0.18, at: v.r(0.05, L), a: 0.03, d: 0.22, g: 0.012, lp: 1800 }); }
        return L + 1.0;
      });
    // the pitch bed: the crowd murmuring, a chant swelling now and then, a far whistle, wind in the flags. Hooked into
    // K.beds as 'soccer'.
    K.stageBeds = K.stageBeds || {};
    K.stageBeds.pitch = (ctx, bus) => {
      const now = ctx.currentTime, out = ctx.createGain(), srcs = [];
      out.gain.setValueAtTime(0, now); out.gain.linearRampToValueAtTime(0.6, now + 2.5); out.connect(bus);
      const lfo = (rate, depth, param, base) => { const o = ctx.createOscillator(), gn = K.gain(ctx, depth); o.frequency.value = rate; param.value = base; o.connect(gn).connect(param); o.start(now); srcs.push(o); };
      const loop = (kind, type, f, q, g) => { const s = ctx.createBufferSource(), fl = K.filt(ctx, type, f, q), gn = K.gain(ctx, g); s.buffer = K.noiseBuf(ctx, kind); s.loop = true; s.connect(fl).connect(gn).connect(out); s.start(now, Math.random() * 1.5); srcs.push(s); return { f: fl, g: gn }; };
      const crowd = loop('pink', 'bandpass', 700, 0.7, 0.012); lfo(0.11, 0.006, crowd.g.gain, 0.012); lfo(0.07, 160, crowd.f.frequency, 700);
      const chatter = loop('white', 'bandpass', 1800, 1.2, 0.0025); lfo(0.17, 0.0015, chatter.g.gain, 0.0025);
      const wind = loop('brown', 'lowpass', 380, 0.6, 0.01); lfo(0.05, 0.006, wind.g.gain, 0.01);
      const chant = t => {                   // "o-LE!" a two-note chant from the stand, far away
        for (const [dt, f, d] of [[0, 330, 0.34], [0.38, 440, 0.5]]) {
          const o = ctx.createOscillator(), g = ctx.createGain(), fl = K.filt(ctx, 'bandpass', 800, 1.2);
          o.type = 'sawtooth'; o.frequency.setValueAtTime(f, t + dt);
          g.gain.setValueAtTime(0, t + dt); g.gain.linearRampToValueAtTime(0.006, t + dt + 0.06); g.gain.setValueAtTime(0.006, t + dt + d - 0.08); g.gain.linearRampToValueAtTime(0, t + dt + d);
          o.connect(fl).connect(g).connect(out); o.start(t + dt); o.stop(t + dt + d + 0.05);
        }
      };
      const farWhistle = t => { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = 2700; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.0018, t + 0.02); g.gain.setValueAtTime(0.0018, t + 0.25); g.gain.linearRampToValueAtTime(0, t + 0.3); o.connect(g).connect(out); o.start(t); o.stop(t + 0.32); };
      let stopped = false, nc = now + 4, nw = now + 9;
      return {
        tick(until) {
          if (stopped) return; const c = ctx.currentTime;
          if (nc < c - 0.5) nc = c + 2; if (nw < c - 0.5) nw = c + 3;
          while (nc < until) { try { chant(nc); chant(nc + 1.1); } catch (e) {} nc += 9 + Math.random() * 9; }
          while (nw < until) { try { farWhistle(nw); } catch (e) {} nw += 12 + Math.random() * 14; }
        },
        stop(fade = 1.5) {
          if (stopped) return; stopped = true;
          const t = ctx.currentTime, gp = out.gain;
          gp.cancelScheduledValues(t); gp.setValueAtTime(gp.value, t); gp.linearRampToValueAtTime(0, t + fade);
          for (const x of srcs) { try { x.stop(t + fade + 0.1); } catch (e) {} }
          setTimeout(() => { try { out.disconnect(); } catch (e) {} }, (fade + 1) * 1000);
        }
      };
    };
    if (K.beds && !K.beds.soccer) K.beds.soccer = K.stageBeds.pitch;
  }
}
// the miss ricochet colours (core/fx.js reads B.FX.ricochetColors[stageId]): white paint off the posts, the boards, steel
if (B.FX && B.FX.ricochetColors) B.FX.ricochetColors[ID] = { hot: ['bone', 'lemon', 'mist'], flakes: ['bone', 'mist', 'steel'], pop: 'bone', speed: 1, grav: 1 };
B.Stage.register({ id: ID, name: 'SOCCER', short: 'GOAL', variants: 3, variantNames: VARIANT_NAMES, penalty: -300,
  buildEnv, config, practiceConfig, timeline, makeTarget, points, countHit, briefing, drawIcon, drawDont, drawCard,
  TIER_P, SPOTS, DEST, ZONES, zoneOf, outcome, gAt, chainCalc, chunkOf, infoOf, goaliePose, ballPose, gWorld, scr, flightOf,
  HIT, PROV, TLOF, stOf, FD, GZ, GKZ, BR, HOLD, DIVE_D, FIN_HOLD, FIN_KICK, FIN_F, T0, TOSS_T, THROW_T, parts: () => PARTS });
})(window.BLAM);
