import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { REST } from './lipsync.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), { PI, sin, cos, min, max, abs, exp } = Math;
const clamp = (x, a = 0, b = 1) => min(b, max(a, x)), mix = (a, b, t) => a + (b - a) * t, ss = x => (x = clamp(x), x * x * (3 - 2 * x)), damp = (r, dt) => 1 - exp(-r * dt), wrap = a => Math.atan2(sin(a), cos(a));
const RED = '#D7212C', DEEP = '#A9151F', TEAL = '#007FA3', INK = '#112530';
const std = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: .5, clearcoat: .25, clearcoatRoughness: .5, ...o });
const canvasTex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };

/* ---- skin of the cube ---- */
const LET = { H: ['1..1', '1..1', '1111', '1..1', '1..1'], T: ['1111', '.11.', '.11.', '.11.', '.11.'], U: ['1..1', '1..1', '1..1', '1..1', '1111'] };
const face = (logo, seed) => canvasTex(1024, 1024, (g, w) => {
  g.fillStyle = RED; g.fillRect(0, 0, w, w); g.fillStyle = '#FF9A97'; const n = 46, s = w / n;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const u = x / n - .5, v = y / n - .5, k = clamp((Math.hypot(u, v) - .30 + .10 * sin(u * 7 + seed) * cos(v * 6 - seed)) * 3.0), e = clamp((.5 - max(abs(u), abs(v))) * 7), q = s * .62 * k * e; if (q > 2) g.fillRect(x * s + (s - q) / 2, y * s + (s - q) / 2, q, q); }
  if (logo) { g.fillStyle = '#fff'; const p = 30; let x0 = 290; for (const c of 'HTU') { LET[c].forEach((r, j) => [...r].forEach((b, i) => b === '1' && g.fillRect(x0 + i * p, 210 + j * p, p + .5, p + .5))); x0 += 5 * p; } [[260, 240], [230, 300], [440, 180], [410, 150], [590, 180], [730, 180], [760, 150]].forEach(([a, b]) => g.fillRect(a, b, p * .8, p * .8)); }
});
const rr = (w, h, r) => { const s = new THREE.Shape(), a = w / 2, b = h / 2; s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.quadraticCurveTo(a, -b, a, -b + r); s.lineTo(a, b - r); s.quadraticCurveTo(a, b, a - r, b); s.lineTo(-a + r, b); s.quadraticCurveTo(-a, b, -a, b - r); s.lineTo(-a, -b + r); s.quadraticCurveTo(-a, -b, -a + r, -b); return s; };

/* ---- a limb that bends smoothly at the joint ---- */
class Limb {
  constructor(r0, r1, mat, n = 18, m = 16) {
    this.n = n; this.m = m; this.r0 = r0; this.r1 = r1; const g = this.g = new THREE.BufferGeometry(), N = (n + 1) * (m + 1); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(N * 3), 3));
    const ix = []; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i * (m + 1) + j, b = a + m + 1; ix.push(a, a + 1, b, b, a + 1, b + 1); } g.setIndex(ix); this.mesh = new THREE.Mesh(g, mat); this.mesh.castShadow = this.mesh.receiveShadow = true; this.mesh.frustumCulled = false; this.joint = V();
  }
  // two-bone IK: bones keep their length, the joint points towards `pole`
  solve(a, target, l1, l2, pole) {
    const d = target.clone().sub(a); let L = d.length(); this.stretch = L / (l1 + l2); L = min(L, (l1 + l2) * .9995); d.normalize(); const b = a.clone().addScaledVector(d, L), x = (L * L + l1 * l1 - l2 * l2) / (2 * L), h = Math.sqrt(max(0, l1 * l1 - x * x)), p = pole.clone().addScaledVector(d, -pole.dot(d)).normalize();
    this.joint.copy(a).addScaledVector(d, x).addScaledVector(p, h); this.draw(a, this.joint, b, p); return b;
  }
  draw(a, k, b, side) {
    const { n, m } = this, P = this.g.attributes.position.array, Q = this.g.attributes.normal.array, c = k.clone().multiplyScalar(2).addScaledVector(a, -.5).addScaledVector(b, -.5), p = V(), t = V(), u = V(), w = V(); let o = 0;
    for (let i = 0; i <= n; i++) {
      const s = i / n, q = 1 - s; p.set(0, 0, 0).addScaledVector(a, q * q).addScaledVector(c, 2 * q * s).addScaledVector(b, s * s); t.copy(c).sub(a).multiplyScalar(q).addScaledVector(b, s).addScaledVector(c, -s).normalize(); w.crossVectors(t, side).normalize(); if (w.lengthSq() < .5) w.set(1, 0, 0); u.crossVectors(w, t).normalize(); const r = mix(this.r0, this.r1, s);
      for (let j = 0; j <= m; j++) { const f = j / m * PI * 2, x = cos(f), y = sin(f), nx = u.x * x + w.x * y, ny = u.y * x + w.y * y, nz = u.z * x + w.z * y; P[o] = p.x + nx * r; P[o + 1] = p.y + ny * r; P[o + 2] = p.z + nz * r; Q[o] = nx; Q[o + 1] = ny; Q[o + 2] = nz; o += 3; }
    }
    this.g.attributes.position.needsUpdate = this.g.attributes.normal.needsUpdate = true;
  }
}

/* ---- glove: palm, three fingers and a thumb, two joints each ---- */
const cap = (r, l, m) => { const g = new THREE.CapsuleGeometry(r, l, 6, 14); g.translate(0, l / 2, 0); const k = new THREE.Mesh(g, m); k.castShadow = true; return k; };
function makeHand(side, mat) {
  const h = new THREE.Group(), palm = new THREE.Mesh(new THREE.SphereGeometry(.2, 28, 20), mat); palm.scale.set(.98, 1.05, .66); palm.position.y = .17; palm.castShadow = true; h.add(palm);
  const cuff = new THREE.Mesh(new THREE.TorusGeometry(.135, .058, 14, 28), mat); cuff.rotation.x = PI / 2; cuff.castShadow = true; h.add(cuff); const F = [];
  [[-.115, .27, .16, .15], [0, .31, 0, .17], [.115, .27, -.16, .14]].forEach(([x, y, z, l]) => { const a = new THREE.Group(), b = new THREE.Group(); a.position.set(x * side, y, .01); a.rotation.z = z * side; a.add(cap(.072, l * .62, mat)); b.position.y = l * .62; b.add(cap(.07, l * .62, mat)); a.add(b); h.add(a); F.push([a, b]); });
  const a = new THREE.Group(), b = new THREE.Group(); a.position.set(-.13 * side, .1, .05); a.rotation.z = .95 * side; a.add(cap(.075, .1, mat)); b.position.y = .1; b.add(cap(.071, .09, mat)); a.add(b); h.add(a); F.push([a, b]);
  h.curl = c => { for (let i = 0; i < 3; i++) { F[i][0].rotation.x = c[i] * 1.55 + .06; F[i][1].rotation.x = c[i] * 1.65 + .1; } F[3][0].rotation.x = c[3] * .95 + .1; F[3][0].rotation.z = side * (.95 - c[3] * 1.15); F[3][1].rotation.x = c[3] * .7; }; return h;
}

/* ---- sneaker; origin is the ankle joint ---- */
export const ANK = .25;
function makeShoe(side) {
  const g = new THREE.Group(), white = std('#F6F3EF', { roughness: .62 }), n = 44, m = 32, P = [], U = [], I = [], hw = z => .215 * Math.pow(max(0, 1 - Math.pow(abs(z - .08) / .43, 3.2)), .42) * (1 + .1 * z), hh = z => mix(.335, .165, ss((z + .02) / .34)) * Math.pow(max(0, 1 - Math.pow(abs(z - .08) / .43, 7)), .5);
  for (let i = 0; i <= n; i++) { const e = i / n, z = .08 - .43 * cos(e * PI); for (let j = 0; j <= m; j++) { const f = j / m, a = PI * f, c = cos(a), s = sin(a); P.push(Math.sign(c) * Math.pow(abs(c), .72) * hw(z), .07 + Math.pow(s, .72) * hh(z), z); U.push((z + .35) / .86, f); } }
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i * (m + 1) + j, b = a + m + 1; I.push(a, a + 1, b, b, a + 1, b + 1); }
  const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); G.setIndex(I); G.computeVertexNormals();
  const tex = canvasTex(1024, 1024, (c, w) => { c.fillStyle = '#F6F3EF'; c.fillRect(0, 0, w, w); for (const f of [0, 1]) { c.save(); if (f) { c.translate(0, w); c.scale(1, -1); } c.fillStyle = TEAL; c.beginPath(); c.moveTo(0, 0); c.lineTo(190, 0); c.quadraticCurveTo(230, 190, 120, 400); c.lineTo(0, 400); c.fill(); c.fillStyle = RED; c.beginPath(); c.moveTo(430, 0); c.lineTo(620, 0); c.quadraticCurveTo(600, 150, 480, 330); c.lineTo(370, 330); c.quadraticCurveTo(440, 160, 430, 0); c.fill(); c.strokeStyle = 'rgba(17,37,48,.16)'; c.lineWidth = 5; c.beginPath(); c.moveTo(690, 0); c.quadraticCurveTo(650, 260, 690, 512); c.stroke(); c.restore(); } });
  const up = new THREE.Mesh(G, new THREE.MeshPhysicalMaterial({ map: tex, roughness: .6, side: THREE.DoubleSide })); up.castShadow = up.receiveShadow = true; g.add(up);
  const sh = new THREE.Shape(); for (let i = 0; i <= 48; i++) { const a = i / 48 * PI * 2, z = .08 + .43 * -cos(a), x = Math.sign(sin(a)) * hw(clamp(z, -.349, .509)) * 1.02; i ? sh.lineTo(x, z) : sh.moveTo(x, z); }
  const sg = new THREE.ExtrudeGeometry(sh, { depth: .055, bevelEnabled: true, bevelSize: .022, bevelThickness: .02, bevelSegments: 4 }); sg.rotateX(PI / 2); sg.translate(0, .078, 0); const sole = new THREE.Mesh(sg, white); sole.castShadow = true; g.add(sole);
  const collar = new THREE.Mesh(new THREE.TorusGeometry(.165, .055, 14, 30), white); collar.rotation.x = PI / 2 - .12; collar.position.set(0, .4, -.1); collar.scale.set(1, 1.08, 1); collar.castShadow = true; g.add(collar);
  const lace = std('#D9D6D2', { roughness: .8 }); for (let i = 0; i < 4; i++) { const z = .06 + i * .068, y = .078 + hh(z) + .012, k = .115 - i * .008; const c = new THREE.QuadraticBezierCurve3(V(-k, y - .035, z + (i % 2 ? .025 : -.025)), V(0, y + .035, z), V(k, y - .035, z + (i % 2 ? -.025 : .025))); g.add(new THREE.Mesh(new THREE.TubeGeometry(c, 12, .017, 8), lace)); }
  g.children.forEach(c => { c.position.y -= ANK; c.position.z += .08; }); return g;
}

/* ---- arm poses: wrist position, finger direction, palm direction, finger curls. Written for the left arm, mirrored for the right ---- */
const O = [0, 0, 0, 0], FIST = [1, 1, 1, 1];
const POSE = {
  rest: { p: [1.30, -.10, .22], d: [.12, -1, .18], n: [-1, 0, .1], c: [.35, .4, .45, .3] },
  hold: { p: [1.62, .84, .62], d: [.55, .12, .8], n: [-.1, 1, .1], c: [.22, .18, .22, .1] },
  open: { p: [1.60, .72, .74], d: [.62, .2, .75], n: [-.15, 1, .35], c: [.12, .1, .14, .05] },
  self: { p: [.86, .52, 1.20], d: [-.95, .3, -.05], n: [0, 0, -1], c: [.15, .18, .25, .1] },
  side: { p: [1.86, .98, .4], d: [.9, .35, .25], n: [-.1, .55, .85], c: [.05, .08, .12, .1] },
  think: { p: [1.32, 1.38, .72], d: [-.55, .75, -.1], n: [-.2, 0, -1], c: [0, 1, 1, .8] },
  point: { p: [1.35, .88, 1.02], d: [-.1, .12, 1], n: [-.3, -1, 0], c: [0, 1, 1, .8] },
  up: { p: [1.50, 1.72, .3], d: [.2, 1, .1], n: [-.1, 0, 1], c: O }, fist: { p: [1.48, 1.28, .5], d: [0, 1, .1], n: [-.8, 0, .4], c: FIST },
  wave: { p: [1.62, 1.42, .42], d: [.1, 1, 0], n: [0, 0, 1], c: [.04, .02, .06, .05] }, beckon: { p: [1.30, .95, .98], d: [-.05, .75, .65], n: [-.1, .65, -.75], c: [.1, .1, .1, .1] },
};
[[0, 1, 1, .95], [0, 0, 1, .95], [0, 0, 0, .95], O].forEach((c, i) => POSE['n' + (i + 1)] = { p: [1.46, 1.22, .78], d: [.03, 1, .05], n: [0, .05, 1], c });

const BW = 2.1, BD = 1.85, L1 = .45, L2 = .45, A1 = .57, A2 = .57, HIP = .98, FX = .43, STANCE = .6;
export class Noqta {
  constructor() {
    this.root = new THREE.Group(); const red = std(RED), glove = std('#F4F1ED', { roughness: .7, clearcoat: 0 });
    this.body = new THREE.Group(); this.root.add(this.body); const box = new THREE.Mesh(new RoundedBoxGeometry(BW, BW, BD, 10, .33), [1, 0, 0, 0, 0, 0].map((l, i) => new THREE.MeshPhysicalMaterial({ map: face(l, i * 1.7), roughness: .46, clearcoat: .35, clearcoatRoughness: .45 }))); box.position.y = BW / 2; box.castShadow = box.receiveShadow = true; this.body.add(box);
    const ring = rr(1.66, 1.66, .4); ring.holes.push(rr(1.5, 1.5, .34)); const rg = new THREE.Mesh(new THREE.ExtrudeGeometry(ring, { depth: .03, bevelEnabled: true, bevelSize: .035, bevelThickness: .045, bevelSegments: 8, curveSegments: 20 }), red); rg.position.set(0, 1.06, BD / 2 - .01); rg.castShadow = true; this.body.add(rg);
    const sg = new THREE.ShapeGeometry(rr(1.56, 1.56, .36), 24), uv = sg.attributes.uv, ps = sg.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, ps.getX(i) / 1.56 + .5, ps.getY(i) / 1.56 + .5);
    this.cv = document.createElement('canvas'); this.cv.width = this.cv.height = 1024; this.cx = this.cv.getContext('2d'); this.tex = new THREE.CanvasTexture(this.cv); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 8;
    const scr = new THREE.Mesh(sg, new THREE.MeshPhysicalMaterial({ color: '#000', emissive: '#fff', emissiveMap: this.tex, roughness: .12, clearcoat: 1, clearcoatRoughness: .04, envMapIntensity: .55 })); scr.position.set(0, 1.06, BD / 2 + .012); this.body.add(scr);
    this.legs = [1, -1].map(s => { const l = new Limb(.175, .15, red), f = makeShoe(s); this.root.add(l.mesh, f); return { s, l, f, w: V(s * FX, 0, 0), yaw: 0, from: V(), fy: 0, swing: false, pitch: 0, h: 0 }; });
    this.arms = [1, -1].map(s => { const l = new Limb(.135, .115, red), h = makeHand(s, glove); this.root.add(l.mesh, h); return { s, l, h, pose: 'rest', p: V(...POSE.rest.p), v: V(), q: new THREE.Quaternion(), c: [...POSE.rest.c], prop: 0 }; });
    const sock = std(DEEP); this.arms.forEach(a => { const t = new THREE.Mesh(new THREE.TorusGeometry(.15, .045, 12, 28), sock); t.rotation.y = PI / 2; t.position.set(a.s * BW / 2, .84, .2); this.body.add(t); });
    this.gear = this.makeGear(); this.code = this.makeCode(); this.root.add(this.gear, this.code);
    this.pace = 1; this.pos = V(); this.yaw = 0; this.vel = 0; this.path = []; this.faceYaw = 0; this.ph = 0; this.walk = 0; this.T = 0; this.jumpT = -1; this.jy = 0; this.sq = 0; this.sqv = 0; this.mouth = { ...REST }; this.look = V(); this.lookT = V(); this.nextLook = 1; this.blinkAt = 1.4; this.happy = 0; this.lean = 0; this.leanV = 0; this.nod = 0; this.tilt = 0; this.tiltT = 0; this.gest = []; this.slip = 0; this.prevVel = 0; this.dance = 0; this.talkE = 0; this.twist = 0; this.twistTo = 0; this.stats = { slip: 0, stretch: 0, under: 0 };
  }
  makeGear() { const s = new THREE.Shape(), n = 9; for (let i = 0; i < n; i++) for (const [k, r] of [[0, .2], [.22, .2], [.32, .27], [.68, .27], [.78, .2]]) { const a = (i + k) / n * PI * 2, x = cos(a) * r, y = sin(a) * r; i || k ? s.lineTo(x, y) : s.moveTo(x, y); } const h = new THREE.Path(); h.absarc(0, 0, .085, 0, PI * 2, true); s.holes.push(h); const g = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: .07, bevelEnabled: true, bevelSize: .014, bevelThickness: .014, bevelSegments: 3 }), new THREE.MeshPhysicalMaterial({ color: '#B9BDC1', metalness: .85, roughness: .32 })); g.castShadow = true; return g; }
  makeCode() { const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: '#0AA6C9', emissive: '#3FE3F5', emissiveIntensity: .85, roughness: .3 }), bar = (x0, y0, x1, y1) => { const a = V(x0, y0), b = V(x1, y1), k = new THREE.Mesh(new THREE.CapsuleGeometry(.036, a.distanceTo(b), 6, 12), m); k.position.copy(a).add(b).multiplyScalar(.5); k.quaternion.setFromUnitVectors(V(0, 1, 0), b.sub(a).normalize()); g.add(k); }; bar(-.17, .14, -.33, 0); bar(-.33, 0, -.17, -.14); bar(-.06, -.2, .06, .2); bar(.17, .14, .33, 0); bar(.33, 0, .17, -.14); return g; }

  /* ---- what the page can ask for ---- */
  /* lock: he is telling something, so nothing in the page can make him take a step, turn or jump */
  go(points, faceYaw = 0) { if (this.lock) return; this.track = null; this.path = points.map(p => V(p[0], 0, p[1])); this.faceYaw = faceYaw; }
  halt() { this.path.length = 0; this.track = null; this.faceYaw = this.yaw; }
  follow(x, z, v, most) { if (this.lock) return; this.track = { x, z, v, most }; this.path.length = 0; } // walk along with a point that moves: v is its speed, so she neither stops nor runs
  place(x, z, yaw) { this.track = null; this.pos.set(x, 0, z); this.yaw = yaw; for (const l of this.legs) { l.w.copy(this.footHome(l.s)); l.yaw = yaw; l.swing = false; } }
  crisp(size, gap = 1) { this.gap = gap; if (this.cv.width === size) return; this.cv.width = this.cv.height = size; this.tex.dispose(); } // the picture of her face: size in dots, and a new one each gap pictures
  pose(right, left = right) { this.arms[1].pose = right; this.arms[0].pose = left; }
  jump() { if (this.jumpT < 0 && !this.lock) this.jumpT = 0; }
  get busy() { return this.path.length > 0 || !!this.track && abs(this.track.v) > .12 || this.vel > .05; }
  /* both feet on the floor, looking where he should look */
  get settled() { return !this.busy && this.jumpT < 0 && abs(wrap(this.faceYaw - this.yaw)) < .1 && this.legs.every(l => !l.swing) && !(this.off > .09); }
  footHome(s) { return V(s * FX, 0, 0).applyAxisAngle(V(0, 1, 0), this.yaw).add(this.pos); }

  update(dt, talk) {
    const t = this.T += dt; const up = V(0, 1, 0);
    /* where the body goes */
    let want = 0, tyaw = this.lock ? this.yaw : this.faceYaw;
    if (this.path.length) { const d = this.path[0].clone().sub(this.pos), D = d.length(), last = this.path.length === 1; if (D < (last ? .03 + Math.max(0, this.pace - 1) * .07 : .35)) this.path.shift(); else { const h = Math.atan2(d.x, d.z), e = wrap(h - this.yaw); tyaw = D > .12 || !last ? h : this.yaw; want = 1.15 * this.pace * clamp(1.15 - abs(e) / .8) * (last ? clamp(D / .55, .12) : 1); } }
    if (this.track) { const k = this.track, e = k.x - this.pos.x, w = k.v + e * 1.5, there = abs(k.v) < .3 && e < .1 && e > -.9; if (!there && (abs(w) > .12 || abs(e) > .3)) { const back = w < 0 && (k.v < -.1 || e < -.9), h = back ? -PI / 2 : PI / 2, tz = clamp((k.z - this.pos.z) * .8, -.6, .6) * (back ? 1 : -1); tyaw = h + tz; this.pace = clamp(abs(w) / 1.15, .75, 3.4); want = back || w > 0 ? min(k.most, abs(w)) * clamp(1.15 - abs(wrap(h - this.yaw)) / .8) : 0; } }
    this.vel += clamp(want - this.vel, -2.6 * this.pace * dt, 1.9 * this.pace * dt); const dy = wrap(tyaw - this.yaw), quick = this.path.length || this.track ? 4.4 : 3, turn = clamp(dy * 6, -quick, quick); this.yaw += turn * dt; this.pos.x += sin(this.yaw) * this.vel * dt; this.pos.z += cos(this.yaw) * this.vel * dt;
    /* feet: a planted foot stays exactly where it landed, the other one steps to where the body will be */
    const off = this.off = max(...this.legs.map(l => l.w.distanceTo(this.footHome(l.s)) + abs(wrap(l.yaw - this.yaw)) * .3)), both = this.legs.every(l => !l.swing), stepping = this.jumpT < 0 && (this.vel > .06 || !both || off > .09);
    this.walk += (clamp(this.vel / .8) - this.walk) * damp(7, dt); const cyc = mix(.72, .98, this.walk) / Math.pow(max(1, this.pace), .62); if (stepping) this.ph = (this.ph + dt / cyc) % 1; const w = this.walk;
    this.legs.forEach((l, i) => {
      const p = (this.ph + i * .5) % 1, sw = stepping && p >= STANCE;
      if (sw && !l.swing) { l.from.copy(l.w); l.fy = l.yaw; } if (!sw && l.swing) { l.h = 0; this.sqv -= .35 * (.4 + w); } l.swing = sw;
      if (sw) { const u = (p - STANCE) / (1 - STANCE), left = (1 - u) * (1 - STANCE) * cyc, fut = this.vel * (left + STANCE * cyc * .5), ey = this.yaw + turn * left * .7, tg = V(l.s * mix(FX, FX * .82, w), 0, 0).applyAxisAngle(up, ey).add(this.pos).add(V(sin(ey), 0, cos(ey)).multiplyScalar(fut)), k = ss(u); l.w.lerpVectors(l.from, tg, k); l.yaw = l.fy + wrap(ey - l.fy) * k; l.h = sin(PI * Math.pow(u, .8)) * mix(.1, .17, w); l.pitch = mix(-.75, .38, ss(u * 1.1)) * w; }
      else { const b = p; l.h = 0; l.pitch = !stepping ? l.pitch * (1 - damp(14, dt)) : w * (b < .1 ? .38 * (1 - ss(b / .1)) : b > .36 ? -.75 * ss((b - .36) / .24) : 0); }
    });
    /* jump: crouch, stretch, tuck, land */
    let crouch = 0, tuck = 0; this.jy = 0; if (this.jumpT >= 0) { const j = this.jumpT += dt; if (j < .24) crouch = ss(j / .24); else if (j < .3) crouch = 1 - ss((j - .24) / .06); else if (j < .86) { const u = (j - .3) / .56; this.jy = 4 * .85 * u * (1 - u); tuck = sin(PI * u); if (j + dt >= .86) this.sqv -= 3.4; } else if (j > 1.1) this.jumpT = -1; }
    this.sqv += (-this.sq * 150 - this.sqv * 13) * dt; this.sq += this.sqv * dt; const acc = (this.vel - this.prevVel) / dt; this.prevVel = this.vel; this.leanV += ((clamp(acc * .05, -.33, .33) + w * .055 - this.lean) * 60 - this.leanV * 9) * dt; this.lean += this.leanV * dt;
    /* talking moves the whole body a little, on the stressed sounds */
    const E = talk ? talk.energy : 0; this.talkE += (E - this.talkE) * damp(9, dt); if (talk && t > (this.nextTilt || 0)) { this.tiltT = (Math.random() - .5) * .16; this.nextTilt = t + .9 + Math.random() * 1.3; } if (!talk) this.tiltT = 0; this.tilt += (this.tiltT - this.tilt) * damp(3.5, dt); this.nod += ((talk ? (this.talkE - .55) * .13 : 0) - this.nod) * damp(12, dt);
    const D = this.dance, bt = t * 2.1 * PI, A = this.ph * PI * 2, sway = cos(A - .6 * PI), idle = 1 - w, br = sin(t * 1.9);
    const bob = -cos(2 * (A - .1 * PI)) * .042 * w - .05 * w + br * .012 * idle - crouch * .3 + abs(sin(bt)) * -.1 * D, bx = sway * .085 * w + sin(t * .8) * .035 * idle * (1 - D) + sin(bt) * .17 * D;
    this.twist += (this.twistTo - this.twist) * damp(6, dt); /* the body can turn to the visitor while the feet keep walking */
    const R = this.root; R.position.copy(this.pos); R.rotation.y = this.yaw; const inv = -this.yaw, B = this.body; B.position.set(bx, HIP - .05 + bob + this.jy, 0); B.rotation.set(this.lean + this.nod + crouch * .16 + br * .006, -sin(A - .1 * PI) * .10 * w + this.look.x * .16 * idle + this.twist, -sway * .055 * w - this.tilt - sin(t * .8) * .014 * idle + sin(bt) * .12 * D, 'YXZ'); const q = clamp(1 + this.sq * .55 - crouch * .1 + br * .006 + tuck * .05 + this.nod * .12, .7, 1.25); B.scale.set(1 / Math.sqrt(q), q, 1 / Math.sqrt(q)); B.updateMatrix();
    const toBody = v => v.applyMatrix4(B.matrix), dir = v => v.applyQuaternion(B.quaternion);
    for (const l of this.legs) {
      const th = -l.pitch, L = l.w.clone().sub(this.pos).applyAxisAngle(up, inv), yaw = l.yaw - this.yaw, piv = V(0, -ANK, l.pitch < 0 ? .3 : -.2), a = piv.clone().negate().applyAxisAngle(V(1, 0, 0), th).add(piv).applyAxisAngle(up, yaw); const ank = L.clone().add(a); ank.y += ANK + l.h + this.jy + tuck * .2;
      const hip = toBody(V(l.s * .42, .1, 0)), k = V(l.s * .25 * (1 - w), 0, 1).applyAxisAngle(up, yaw * .5), e = l.l.solve(hip, ank, L1, L2, k); l.f.position.copy(e); l.f.rotation.set(th + tuck * .35, yaw + l.s * .13 * (1 - w), 0, 'YXZ'); this.stats.stretch = max(this.stats.stretch, l.l.stretch);
      if (!l.swing && this.jumpT < 0) { const wx = l.w.x, wz = l.w.z; if (l.lx !== undefined && l.ls) this.stats.slip = max(this.stats.slip, Math.hypot(wx - l.lx, wz - l.lz)); l.lx = wx; l.lz = wz; l.ls = true; } else l.ls = false;
    }
    /* arms: walking swing opposite to the legs, or the asked pose; the hand trails a little behind */
    for (const a of this.arms) {
      const P = POSE[a.pose] || POSE.rest, s = a.s; let p = [...P.p], d = [...P.d], n = [...P.n], c = [...P.c];
      if (a.pose === 'rest') { const g = sin(A - .1 * PI + (s > 0 ? 0 : PI) - .35 + PI * 0) , k = -cos(A + (s > 0 ? 0 : PI) - .35) * w; p = [mix(1.30, 1.40, w), -.10 + w * (.26 + .20 * max(0, k)) + br * .01, .24 + k * .52 + w * .1]; d = [.12, -1 + .55 * max(0, k), .18 + k * .75 - g * .08 * w]; c = c.map(x => mix(x, .62, w)); if (this.jumpT >= .24) { p = [1.62, 1.1, .3]; d = [.7, .7, .1]; c = O; } }
      if (a.pose === 'wave') { const o = sin(t * 9.5); p[0] += o * .1; p[1] += -abs(o) * .02; d = [o * .55 + .1, 1, 0]; } if (a.pose === 'beckon') { const o = .5 + .5 * sin(t * 8); c = [o, o, o, .15]; p[1] += o * .06; } if (a.pose === 'up') p[1] += sin(bt * 2) * .06 * D; if (a.pose === 'fist') { p[1] += sin(bt + (s > 0 ? 0 : PI)) * .3; p[2] += cos(bt + (s > 0 ? 0 : PI)) * .12; } if (talk && a.pose !== 'rest') p[1] += (this.talkE - .5) * .11; if (a.pose === 'hold') p[1] += sin(t * 1.9 + s) * .025;
      const tp = V(p[0] * s, p[1], p[2]), st = 115, dm = 15.5; a.v.addScaledVector(tp.sub(a.p), st * dt).multiplyScalar(exp(-dm * dt)); a.p.addScaledVector(a.v, dt);
      const y = V(d[0] * s, d[1], d[2]).addScaledVector(V(a.v.x, a.v.y, a.v.z), -.05).normalize(), z = V(n[0] * s, n[1], n[2]); z.addScaledVector(y, -z.dot(y)).normalize(); const x = V().crossVectors(y, z), Q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)); a.q.slerp(Q, damp(15, dt)); a.c = a.c.map((v, i) => v + (c[i] - v) * damp(16, dt));
      const sh = toBody(V(s * (BW / 2 - .05), .84, .2)), e = a.l.solve(sh, toBody(a.p.clone()), A1, A2, dir(V(s * 1, -.75, -.25))); a.h.position.copy(e); a.h.quaternion.copy(B.quaternion).multiply(a.q); a.h.curl(a.c); a.prop += ((a.pose === 'hold' ? 1 : 0) - a.prop) * damp(9, dt);
      const pr = s > 0 ? this.code : this.gear; pr.visible = a.prop > .02; pr.scale.setScalar(max(.001, a.prop * 1.25)); pr.position.copy(V(0, .24, .42).applyQuaternion(a.h.quaternion)).add(e); pr.rotation.set(0, s > 0 ? -.12 : .25 + sin(t * .9) * .35, s > 0 ? 0 : t * .9);
    }
    this.faceUpdate(dt, t, talk);
  }

  /* ---- face ---- */
  faceUpdate(dt, t, talk) {
    if (t > this.nextLook) { const r = Math.random(); this.lookT.set(r < .5 ? 0 : (Math.random() - .5) * 1.1, r < .5 ? 0 : (Math.random() - .5) * .6, 0); this.nextLook = t + .7 + Math.random() * 1.9; } const L = this.busy ? V(clamp(wrap(this.path[0] ? Math.atan2(this.path[0].x - this.pos.x, this.path[0].z - this.pos.z) - this.yaw : 0) * .7, -1, 1), 0) : this.lookT.clone().multiplyScalar(talk ? .45 : 1); this.look.lerp(L, damp(16, dt));
    let bl = 0; if (t > this.blinkAt) { const u = (t - this.blinkAt) / .17; bl = u < 1 ? sin(PI * u) : 0; if (u >= 1) this.blinkAt = t + (Math.random() < .2 ? .12 : 1.6 + Math.random() * 2.8); }
    const M = talk ? talk.mouth : REST, k = damp(talk ? 48 : 12, dt); for (const q in M) this.mouth[q] += (M[q] - this.mouth[q]) * k; this.happy += ((this.happyT || 0) - this.happy) * damp(8, dt); this.fn = (this.fn || 0) + 1; if (this.fn % (this.gap || 1) === 0) this.drawFace(bl);
  }
  drawFace(bl) {
    const g = this.cx, m = this.mouth, H = this.happy, K = this.cv.width / 1024; g.setTransform(K, 0, 0, K, 0, 0); let q = g.createLinearGradient(0, 0, 200, 1024); q.addColorStop(0, '#0B4A60'); q.addColorStop(.45, '#0E7E98'); q.addColorStop(1, '#0A3F54'); g.globalAlpha = 1; g.fillStyle = q; g.fillRect(0, 0, 1024, 1024); q = g.createRadialGradient(512, 520, 60, 512, 520, 620); q.addColorStop(0, 'rgba(70,205,225,.38)'); q.addColorStop(1, 'rgba(6,30,44,.62)'); g.fillStyle = q; g.fillRect(0, 0, 1024, 1024);
    g.strokeStyle = '#0A2433'; g.lineWidth = 46; g.beginPath(); g.roundRect(8, 8, 1008, 1008, 236); g.stroke();
    const ox = this.look.x * 44, oy = -this.look.y * 40, lid = clamp(bl), lift = this.talkE * 10;
    for (const s of [-1, 1]) { const x = 512 + s * 208 + ox * .55, y = 420 + oy * .5 - lift; g.save(); g.translate(x, y); g.shadowColor = '#56F2FF'; g.shadowBlur = 46 * K; const sy = max(.05, 1 - lid * .96);
      if (H > .5) { g.strokeStyle = '#D9FFFF'; g.lineWidth = 34; g.lineCap = 'round'; g.beginPath(); g.arc(0, 44, 92, PI * 1.13, PI * 1.87); g.stroke(); g.restore(); continue; }
      g.scale(1 + lid * .06, sy); g.fillStyle = '#D9FFFF'; g.beginPath(); g.ellipse(0, 0, 112, 138, 0, 0, 7); g.fill(); g.shadowBlur = 0; g.fillStyle = '#148CA3'; g.beginPath(); g.ellipse(ox * .75, 6 + oy * .75, 78, 98, 0, 0, 7); g.fill(); g.fillStyle = '#0B2530'; g.beginPath(); g.ellipse(ox * .85, 4 + oy * .85, 60, 78, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(ox * .7 - 24, oy * .7 - 38, 24, 28, 0, 0, 7); g.fill(); g.globalAlpha = .75; g.beginPath(); g.ellipse(ox * .7 + 26, oy * .7 + 38, 11, 13, 0, 0, 7); g.fill(); g.restore(); }
    /* lips: upper lip nearly fixed, lower lip follows the jaw */
    const W = m.w * 262, jaw = m.open * 214, cy = 668 + oy * .3 - lift * .4, cv = m.curve * 46 * (1 - m.open * .55), r = m.round, lw = 27 + r * 13 + m.press * 7, topY = cy + cv * .55 - jaw * .16, botY = cy + cv * 1.25 + jaw * .92, cornerY = cy - cv * .4 + jaw * .30, kx = mix(.62, .80, r);
    const mouth = () => { g.beginPath(); g.moveTo(512 - W, cornerY); g.bezierCurveTo(512 - W * kx, topY - r * 16, 512 + W * kx, topY - r * 16, 512 + W, cornerY); g.bezierCurveTo(512 + W * kx, botY + r * 12, 512 - W * kx, botY + r * 12, 512 - W, cornerY); g.closePath(); };
    g.save(); g.lineJoin = g.lineCap = 'round'; if (jaw > 5) { mouth(); g.fillStyle = '#07202B'; g.fill(); g.save(); mouth(); g.clip(); const ty = (topY + cornerY) / 2; if (m.tongue > .05) { g.fillStyle = '#E8545C'; g.beginPath(); g.ellipse(512, botY - jaw * mix(.02, .26, m.tongue), W * .62, jaw * .34 + 8, 0, 0, 7); g.fill(); } if (m.teeth > .05) { g.globalAlpha = clamp(m.teeth * 1.5); g.fillStyle = '#F4FFFF'; g.beginPath(); g.roundRect(512 - W * .78, topY - 30, W * 1.56, 30 + (ty - topY) * .6 + 22 + m.teeth * 10, 16); g.fill(); } g.restore(); }
    g.shadowColor = '#56F2FF'; g.shadowBlur = 30 * K; g.strokeStyle = '#D9FFFF'; g.lineWidth = lw; mouth(); g.stroke(); g.restore();
    g.save(); g.globalAlpha = .13; q = g.createLinearGradient(80, 60, 520, 420); q.addColorStop(0, '#fff'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.beginPath(); g.moveTo(90, 330); g.quadraticCurveTo(84, 92, 330, 84); g.lineTo(720, 84); g.quadraticCurveTo(420, 190, 90, 330); g.fill(); g.restore(); this.tex.needsUpdate = true;
  }
}
