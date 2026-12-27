// Turns a timed list of sounds into mouth shapes. Works for any character: Noqta now, Rana and Omar later.
// w = half width, open = jaw, round = lips forward, teeth, tongue, curve = smile, press = lips squeezed together
const S = {
  _: { w: .50, open: 0,   round: 0,  teeth: 0,  tongue: 0,  curve: 1,   press: 0 },
  M: { w: .44, open: 0,   round: .1, teeth: 0,  tongue: 0,  curve: .25, press: 1 },
  F: { w: .44, open: .16, round: 0,  teeth: 1,  tongue: 0,  curve: .2,  press: 0 },
  A: { w: .50, open: .95, round: 0,  teeth: .5, tongue: .5, curve: .3,  press: 0 },
  E: { w: .58, open: .55, round: 0,  teeth: .8, tongue: .5, curve: .5,  press: 0 },
  I: { w: .66, open: .32, round: 0,  teeth: 1,  tongue: .3, curve: .6,  press: 0 },
  O: { w: .34, open: .70, round: .8, teeth: .1, tongue: .2, curve: 0,   press: 0 },
  U: { w: .24, open: .38, round: 1,  teeth: 0,  tongue: 0,  curve: 0,   press: 0 },
  S: { w: .58, open: .20, round: 0,  teeth: 1,  tongue: 0,  curve: .4,  press: 0 },
  C: { w: .36, open: .32, round: .7, teeth: 1,  tongue: 0,  curve: 0,   press: 0 },
  T: { w: .50, open: .34, round: 0,  teeth: .7, tongue: 1,  curve: .3,  press: 0 },
  K: { w: .50, open: .42, round: 0,  teeth: .4, tongue: .3, curve: .3,  press: 0 },
};
for (const k in S) S[k].fv = k === 'F' ? 1 : 0; // lower lip under the teeth
const KEYS = Object.keys(S._);
export const REST = { ...S._ };
export class LipSync {
  constructor(d) { Object.assign(this, d); }
  energyAt(t) { const x = Math.max(0, t * this.fps), i = Math.floor(x), e = this.energy; const a = e[Math.min(i, e.length - 1)] ?? 0, b = e[Math.min(i + 1, e.length - 1)] ?? 0; return a + (b - a) * (x - i); }
  // Neighbouring sounds overlap, as in real speech; m/b/p always get a full closure.
  at(t) {
    if (t < 0 || t > this.dur) return { ...REST };
    const o = {}; KEYS.forEach(k => o[k] = 0); let W = 0, lips = 0; const c = this.cues, T = t + .035, R = .05;
    for (let i = 0; i < c.length; i++) {
      const a = c[i][0], b = c[i + 1]?.[0] ?? this.dur; if (b < T - .13) continue; if (a > T + .13) break;
      const near = Math.max(a - T, T - b, 0), k = Math.exp(-(near * near) / (2 * R * R * .4)) * Math.min(1, (b - a) / .05), s = S[c[i][1]] || S.K;
      if (c[i][1] === 'M') lips = Math.max(lips, Math.exp(-(near * near) / (2 * .022 * .022)));
      W += k; KEYS.forEach(q => o[q] += s[q] * k);
    }
    KEYS.forEach(q => o[q] /= W || 1);
    o.open *= .55 + .55 * Math.min(1, this.energyAt(t)); o.open *= 1 - lips; o.press = Math.max(o.press, lips);
    return o;
  }
}
