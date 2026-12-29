// Open avatars, part 2: how a skeleton stands, walks and runs. One walk for every body: it follows the length of the legs, and `gait` in the character file gives it its manner.
import { JOINTS, PARENT } from './body.js';
export const GAITS = { easy: {}, bouncy: { bounce: 1.7, sway: 1.5, arms: 1.15 }, stiff: { knee: .35, elbow: .25, sway: .3, arms: .8 }, heavy: { bounce: .8, sway: 2.2, arms: .7, pace: .85, lean: 1.3 }, light: { bounce: 1.3, sway: .5, arms: .75, lean: .5 }, blocky: { knee: .5, elbow: .3, sway: 1.2, arms: 1.1 }, windup: { knee: .05, elbow: .1, sway: 2.2, arms: .8, bounce: .5, lean: 0 }, float: { knee: .4, sway: .35, arms: .35, bounce: .4, lean: .6, stride: .45 } };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), sm = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t, PI = Math.PI;
const D = { bounce: 1, sway: 1, arms: 1, knee: 1, elbow: 1, lean: 1, pace: 1, hold: 0, frames: 0, stride: 1, turn: 0, spread: 0, hunch: 0 }; // turn: degrees the whole figure stands sideways; spread: degrees the arms stick out; hunch: degrees it stoops
export const manner = g => ({ ...D, ...GAITS[g?.kind || 'easy'], ...g });
// Turns of every joint (x, y, z in radians, 15 x 3 numbers) and the height of the hips. ph: phase, v: metres per second, t: seconds.
// jump, if there is one: { air: 0..1 off the ground, rise: 1 going up .. -1 coming down, bend: 0..1 the knees giving way on landing }
export function pose(R, g, ph, v, t, out = new Float32Array(45), jump = null) {
  const bend = jump?.bend || 0;
  out.fill(0); const w = sm(0, .9, v), r = sm(3.6, 7.5, v), set = (j, x, y = 0, z = 0) => { out[j * 3] = x; out[j * 3 + 1] = y; out[j * 3 + 2] = z; }, L1 = R[9][1] - R[10][1], L2 = R[10][1] - R[11][1], foot = R[11][1], toe = .16 * (L1 + L2) / .42 * .8 + .03;
  const A = mix(clamp(.24 + v * .16, .24, .56), .82, r) * w * g.stride, K = mix(.95, 1.75, r) * w * g.knee; let low = 1e9; const lean = (r * .24 + w * .03) * g.lean;
  for (const s of [0, 1]) { const p = ph + s * PI, sw = Math.max(0, Math.sin(p - PI + .45)), hip = -A * Math.cos(p) - r * .22 - .12 * w * sw * (1 - r) - bend * .6 * g.knee, kn = (.06 * w + r * .25) * g.knee + K * sw ** 1.4 + .015 + bend * 1.1 * g.knee, flat = 1 - Math.max(0, Math.sin(p - PI)) * .75, ank = -(hip + kn + lean * .4) * flat * .9 - .28 * w * Math.max(0, Math.cos(p)) ** 6 + .25 * r * sw, j = 9 + s * 3; set(j, hip - lean * .3); set(j + 1, kn); set(j + 2, ank);
    const a = hip - lean * .3 + lean * .4, b = a + kn, c = b + ank, y = -Math.cos(a) * L1 - Math.cos(b) * L2; low = Math.min(low, y - Math.cos(c) * foot - Math.sin(c) * toe, y - Math.cos(c) * foot + Math.sin(c) * toe * .4); }
  const c = Math.cos(ph), breath = Math.sin(t * 1.9), idle = 1 - w;
  const up = -low - (L1 + L2 + foot) + r * .11 * Math.abs(Math.sin(ph + .6)) * (L1 + L2) / .42 * .8 + w * (1 - r) * .012 * (1 - Math.cos(2 * ph)) * g.bounce * 1.6;
  set(0, lean * .4, c * .10 * w * g.sway, Math.sin(ph) * .035 * w * g.sway + idle * Math.sin(t * .5) * .02);
  set(1, lean * .6 + breath * .012 * idle, -c * .24 * w * g.sway * mix(1, 1.3, r), -Math.sin(ph) * .05 * w * g.sway);
  set(2, -lean * .75 + Math.sin(ph * 2) * .02 * w - breath * .008, c * .12 * w * g.sway + idle * (Math.sin(t * .37) * .28 * sm(.2, .8, Math.sin(t * .21 + 1))), Math.sin(ph) * .02 * w);
  for (const s of [0, 1]) { const q = s ? -1 : 1, sw = Math.cos(ph) * q * g.arms, j = 3 + s * 3, held = g.hold && (g.hold === 'both' || (g.hold === 'right') === !!s); if (held) { set(j, -.12 + sw * .10 * w, 0, q * .06); set(j + 1, -.35); set(j + 2, 0); continue; }
    set(j, sw * mix(.52, .95, r) * w + r * .25 + breath * .015 * idle, 0, q * (.03 * idle + r * .10)); set(j + 1, -(.10 + .22 * w + .12 * w * Math.max(0, -sw) + r * 1.15) * g.elbow); set(j + 2, 0); }
  if (g.hunch) { const h = g.hunch / 180 * PI; out[3] += h; out[6] -= h * .8; out[9] -= h; out[18] -= h; } if (g.spread) { const a = g.spread / 180 * PI; out[11] += a; out[20] -= a; }
  const air = jump?.air || 0; if (air) { const u = sm(-.6, .7, jump.rise), to = (j, x, z) => { out[j * 3] = mix(out[j * 3], x, air); if (z !== undefined) out[j * 3 + 2] = mix(out[j * 3 + 2], z, air); };
    for (const s of [0, 1]) { const j = 9 + s * 3, q = s ? -1 : 1; to(j, (s ? mix(-.2, .3, u) : mix(-.45, -1, u)) * g.stride); to(j + 1, mix(.35, s ? .7 : 1.35, u) * g.knee); to(j + 2, mix(-.05, .4, u)); if (!(g.hold && (g.hold === 'both' || (g.hold === 'right') === !!s))) { to(3 + s * 3, mix(-.35, s ? .5 : -1, u) * g.arms, q * mix(1, .35, u) * g.arms); to(4 + s * 3, -.5 * g.elbow); } }
    return { turns: out, up: up * (1 - air) }; }
  return { turns: out, up };
}
// how fast the steps follow each other at a speed, so the feet slide as little as they can
export const cadence = (R, g, v) => { const leg = R[9][1] - R[11][1] + .06, r = sm(3.6, 7.5, v), A = mix(clamp(.24 + v * .16, .24, .56), .82, r), step = 2 * leg * Math.sin(A) * mix(1.15, 2.1, r); return Math.min(PI * v / step, 7.5 + v * .95) * g.pace; };
// where every joint is in a pose: 4x3 matrices, for the checker (three.js does the same with its bones)
export function placed(R, { turns, up }, parents = PARENT) { const M = []; for (let j = 0; j < R.length; j++) { const [x, y, z] = [turns[j * 3], turns[j * 3 + 1], turns[j * 3 + 2]], a = Math.cos(x), b = Math.sin(x), c = Math.cos(y), d = Math.sin(y), e = Math.cos(z), f = Math.sin(z), r = [c * e, -c * f, d, a * f + b * e * d, a * e - b * f * d, -b * c, b * f - a * e * d, b * e + a * f * d, a * c], p = parents[j]; if (p < 0) { M.push({ r, o: [R[0][0], R[0][1] + up, R[0][2]] }); continue; } const q = M[p], l = [R[j][0] - R[p][0], R[j][1] - R[p][1], R[j][2] - R[p][2]], o = [0, 1, 2].map(i => q.o[i] + q.r[i * 3] * l[0] + q.r[i * 3 + 1] * l[1] + q.r[i * 3 + 2] * l[2]), m = []; for (let i = 0; i < 3; i++) for (let k = 0; k < 3; k++) m.push(q.r[i * 3] * r[k] + q.r[i * 3 + 1] * r[3 + k] + q.r[i * 3 + 2] * r[6 + k]); M.push({ r: m, o }); } return M; }
