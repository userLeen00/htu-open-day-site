// Noqta's usher jacket: an open ink vest that wraps the back and the sides of the cube, with red piping, the HTU letters and a lanyard badge.
// It hangs on N.body, so it squashes, leans and walks with her. Three draw calls. The cut is our own guess: there is no photo of the real one.
import { THREE, C, canvasTex, letterCells } from './engine.js';
const { sin, cos, PI } = Math, HX = .72, HZ = .595, RO = .425, TOP = 1.77, HEM = .05, INK = '#112530', RED = '#D7212C', YEL = '#FFC21A'; // the cube is 2.1 x 2.1 x 1.85 with .33 corners; the cloth sits .095 outside it
const HOLE = { y: .75, z: .17, a: .29, b: .4 }; // armhole

/* the way round, seen from above: front corner, side, back corner, back, and the same again. [corner x, corner z, angle] */
const ring = () => { const p = [], run = (n, f) => { for (let i = p.length ? 1 : 0; i <= n; i++) p.push(f(i / n)); }, A = 63 / 180 * PI; run(5, u => [HX, HZ, A * (1 - u)]); run(6, u => [HX, HZ * (1 - 2 * u), 0]); run(5, u => [HX, -HZ, -PI / 2 * u]); run(4, u => [HX * (1 - 2 * u), -HZ, -PI / 2]); run(5, u => [-HX, -HZ, -PI / 2 * (1 + u)]); run(6, u => [-HX, HZ * (2 * u - 1), -PI]); run(5, u => [-HX, HZ, -PI - A * u]); return p; };
/* the way up: straight from the hem, over the shoulder, then a small folded collar. [radius, y] */
const rise = () => { const r = [[RO + .02, HEM], [RO, .4], [RO, .9], [RO, 1.4], [RO, TOP]]; for (let i = 1; i <= 4; i++) { const f = i / 4 * .86; r.push([RO * cos(f), TOP + RO * sin(f)]); } const [a, y] = r.at(-1); r.push([a + .015, y + .1], [a + .05, y + .13], [a + .1, y + .1], [a + .15, y + .01]); return r; };

function build() {
  const W = ring(), H = rise(), at = ([cx, cz, a], [r, y]) => [cx + r * cos(a), y, cz + r * sin(a)], dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  const U = [0], T = [0]; for (let i = 1; i < W.length; i++) U.push(U[i - 1] + dist(at(W[i - 1], H[2]), at(W[i], H[2]))); for (let j = 1; j < H.length; j++) T.push(T[j - 1] + Math.hypot(H[j][0] - H[j - 1][0], H[j][1] - H[j - 1][1])); const L = U.at(-1), K = T.at(-1), P = [], uv = [], ix = [], n = H.length;
  W.forEach((w, i) => H.forEach((h, j) => { P.push(...at(w, h)); uv.push(U[i] / L, T[j] / K); if (i && j) { const a = (i - 1) * n + j - 1, b = a + n; ix.push(a, b, a + 1, b, b + 1, a + 1); } }));
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals();
  /* the cloth, drawn flat: s pixels for one unit; side(z) is where a point of the left side falls */
  const s = 2048 / L, hc = Math.round(K * s), c0 = U[5], c1 = U[11], side = z => c0 + (HZ - z), other = z => L - side(z), Y = y => hc - (y - HEM) * s, shoulder = hc - T[8] * s;
  const map = canvasTex(2048, hc, c => {
    c.fillStyle = INK; c.fillRect(0, 0, 2048, hc); const band = (x, y, w, h, q) => { c.fillStyle = q; c.fillRect(x, y, w, h); };
    band(0, Y(1.42) - 2, 2048, 4, '#2b4a5a'); for (const x of [c1 + .3, L - c1 - .3]) band(x * s - 2, Y(1.42), 4, hc, '#2b4a5a'); // seams
    band(0, 0, 2048, .055 * s, RED); band(0, hc - .06 * s, 2048, .06 * s, RED); band(0, 0, .06 * s, hc, RED); band(2048 - .06 * s, 0, .06 * s, hc, RED); band(0, shoulder - 3, 2048, 6, RED); // piping
    const letters = (x, y, k, flip) => { c.fillStyle = '#fff'; letterCells().forEach(([a, b, q]) => c.fillRect((x + (a - .5) * k) * s, Y(y) - (b + q) * k * s, q * k * s + .7, q * k * s + .7)); };
    letters(L / 2, .72, .088); band((L / 2 - .6) * s, Y(.56), 1.2 * s, .035 * s, RED); letters(side(.2), 1.34, .034);
    c.globalCompositeOperation = 'destination-out'; for (const x of [side(HOLE.z), other(HOLE.z)]) { c.beginPath(); c.ellipse(x * s, Y(HOLE.y), HOLE.a * s, HOLE.b * s, 0, 0, 7); c.fill(); }
  });
  const cloth = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map, alphaTest: .5, side: THREE.DoubleSide, roughness: .72 })); cloth.receiveShadow = true;
  /* the two armhole rims are one piece */
  const t = new THREE.TorusGeometry(1, .1, 6, 30), q = t.toNonIndexed(), a = q.attributes.position, nn = q.attributes.normal, RP = [], RN = []; for (const sd of [1, -1]) for (let i = 0; i < a.count; i++) { const f = Math.atan2(a.getY(i), a.getX(i)), r = Math.hypot(a.getX(i), a.getY(i)) - 1, k = sd > 0 ? i : i - i % 3 + 2 - i % 3; const F = Math.atan2(a.getY(k), a.getX(k)), Rr = Math.hypot(a.getX(k), a.getY(k)) - 1; RP.push(sd * (HX + RO + a.getZ(k) * .32), HOLE.y + sin(F) * (HOLE.b + Rr * .32), HOLE.z + cos(F) * (HOLE.a + Rr * .32)); RN.push(sd * nn.getZ(k), nn.getY(k), nn.getX(k)); }
  const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.Float32BufferAttribute(RP, 3)); rg.setAttribute('normal', new THREE.Float32BufferAttribute(RN, 3)); const rims = new THREE.Mesh(rg, new THREE.MeshStandardMaterial({ color: RED, roughness: .5, side: THREE.DoubleSide })); rims.receiveShadow = true;
  /* lanyard and badge: one piece, one picture. The badge hangs under the screen, so the face stays free */
  const bt = canvasTex(512, 512, c => { c.fillStyle = YEL; c.fillRect(0, 0, 512, 512); c.fillStyle = '#fff'; c.fillRect(0, 0, 512, 400); c.fillStyle = RED; c.fillRect(0, 0, 512, 150); c.fillStyle = '#fff'; letterCells().slice(0, -7).forEach(([x, y, k]) => c.fillRect(246 + x * 21, 106 - y * 21, 21.6, 21.6)); c.fillStyle = INK; c.font = '700 150px "Readex Pro",Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('Usher', 256, 282, 470); c.strokeStyle = INK; c.lineWidth = 14; c.strokeRect(7, 7, 498, 386); });
  const BP = [], BU = [], quad = (p, u) => { for (const i of [0, 1, 2, 0, 2, 3]) { BP.push(...p[i]); BU.push(...u[i]); } }, yel = [[.5, .1], [.5, .1], [.5, .1], [.5, .1]], strap = [[.915, 1.72, .905], [.915, .5, .945], [.8, .26, 1.0], [.42, .115, 1.03], [0, .05, 1.035]];
  for (const sd of [1, -1]) for (let i = 1; i < strap.length; i++) { const [a0, b0] = [strap[i - 1], strap[i]], w = .036, f = Math.atan2(b0[1] - a0[1], b0[0] - a0[0]), nx = -sin(f) * w, ny = cos(f) * w; quad([[a0[0] + nx, a0[1] + ny, a0[2]], [a0[0] - nx, a0[1] - ny, a0[2]], [b0[0] - nx, b0[1] - ny, b0[2]], [b0[0] + nx, b0[1] + ny, b0[2]]].map(([x, y, z]) => [x * sd, y, z]), yel); }
  const w = .3, y1 = .03, y0 = -.42, z = 1.04; quad([[-w, y0, z], [w, y0, z], [w, y1, z], [-w, y1, z]], [[0, .22], [1, .22], [1, 1], [0, 1]]);
  const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute(BP, 3)); bg.setAttribute('uv', new THREE.Float32BufferAttribute(BU, 2)); bg.setAttribute('normal', new THREE.Float32BufferAttribute(BP.map((_, i) => i % 3 === 2 ? 1 : 0), 3)); const badge = new THREE.Mesh(bg, new THREE.MeshStandardMaterial({ map: bt, roughness: .5, side: THREE.DoubleSide }));
  const J = new THREE.Group(); J.add(cloth, rims, badge); return J;
}
export function wearJacket(N, on) { if (on) N.body.add(N.jacket ||= build()); else if (N.jacket) N.body.remove(N.jacket); }
