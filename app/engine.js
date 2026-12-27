// Shared 3D engine: one canvas, one scene per chapter, soft background blur, speed blur and the pixel wipe between chapters.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
export { THREE, RoundedBoxGeometry };
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const C = { red: '#D7212C', deep: '#A9151F', teal: '#007FA3', tealDeep: '#00556D', cream: '#FAF8F5', ink: '#112530', green: '#0B6B4B' };
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t, ss = x => (x = clamp(x), x * x * (3 - 2 * x)), seg = (p, a, b) => clamp((p - a) / (b - a)), damp = (r, dt) => 1 - Math.exp(-r * dt);
export const back = x => { x = clamp(x); const c = 1.6; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
export const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---- materials and small builders ---- */
export const mat = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: .55, ...o });
export const metal = (color = '#c9ced2', r = .28) => new THREE.MeshPhysicalMaterial({ color, metalness: .95, roughness: r });
export const mesh = (g, m, x = 0, y = 0, z = 0, sh = true) => { const k = new THREE.Mesh(g, m); k.position.set(x, y, z); k.castShadow = k.receiveShadow = sh; return k; };
export const box = (w, h, d, m, x, y, z, r = .04) => mesh(r ? new RoundedBoxGeometry(w, h, d, r < .06 ? 1 : r < .13 ? 2 : 3, Math.min(r, w / 2.01, h / 2.01, d / 2.01)) : new THREE.BoxGeometry(w, h, d), m, x, y, z);
export const cyl = (r0, r1, h, m, x, y, z, n = 28) => mesh(new THREE.CylinderGeometry(r0, r1, h, n), m, x, y, z);
export const tube = (pts, r, m, n = 40, closed = false) => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => p.isVector3 ? p : V(...p)), closed), n, r, 8, closed), m);
export const group = (...k) => { const g = new THREE.Group(); g.add(...k); return g; };
export const canvasTex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
export const ground = (S, color = '#5c2a26', opacity = .22) => { const f = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.ShadowMaterial({ color, opacity })); f.rotation.x = -Math.PI / 2; f.receiveShadow = true; S.add(f); return f; };
const SUNS = [], SUN = { size: 2048 }; // every sun, so the quality level can change its shadow
export function sunlight(S, { color = '#fff6ee', i = 2.7, at = [-4, 11, 6], size = 9, target = [0, 0, 0] } = {}) {
  const l = new THREE.DirectionalLight(color, i); l.position.set(...at); l.target.position.set(...target); l.castShadow = true; l.shadow.mapSize.set(SUN.size, SUN.size); SUNS.push(l); Object.assign(l.shadow.camera, { left: -size, right: size, top: size, bottom: -size, near: .5, far: 50 }); l.shadow.radius = 6; l.shadow.bias = -.0004; l.shadow.normalBias = .03; S.add(l, l.target); return l;
}
/* the HTU letters as a pixel grid, no x */
export const LET = { H: ['1..1', '1..1', '1111', '1..1', '1..1'], T: ['1111', '.11.', '.11.', '.11.', '.11.'], U: ['1..1', '1..1', '1..1', '1..1', '1111'] };
export const letterCells = () => { const a = []; let x0 = 0; for (const c of 'HTU') { LET[c].forEach((r, j) => [...r].forEach((b, i) => b === '1' && a.push([x0 + i, 4 - j, 1]))); x0 += 5; } [[-1.2, 3, .7], [-2, 1.2, .7], [1.4, 5.1, .7], [4.2, 4.4, .6], [8.8, 5.3, .7], [12.4, 4.9, .7], [14.2, 5.6, .6]].forEach(q => a.push(q)); return a.map(([x, y, s]) => [x - 6.5, y, s]); };

/* ---- confetti made of logo pixels ---- */
export class Confetti {
  constructor(S, n = 160, size = .16) { this.n = n; this.m = new THREE.InstancedMesh(new THREE.BoxGeometry(size, size, size * .25), new THREE.MeshStandardMaterial({ roughness: .5 }), n); this.m.frustumCulled = false; const cs = [C.red, C.teal, '#ffffff', '#ffb3a8', C.ink]; for (let i = 0; i < n; i++) this.m.setColorAt(i, new THREE.Color(cs[i % cs.length])); this.p = Array.from({ length: n }, () => ({ p: V(0, -99, 0), v: V(), r: V(), w: V(), l: 0 })); this.o = new THREE.Object3D(); S.add(this.m); this.live = false; this.draw(); }
  burst(at, power = 7, spread = 1) { this.live = true; for (const q of this.p) { q.p.copy(at).add(V((Math.random() - .5) * spread, Math.random() * .3, (Math.random() - .5) * spread)); const a = Math.random() * 6.28, h = Math.random() * .55; q.v.set(Math.cos(a) * h * power, power * (.7 + Math.random() * .7), Math.sin(a) * h * power); q.w.set(Math.random() * 9 - 4.5, Math.random() * 9 - 4.5, Math.random() * 9 - 4.5); q.l = 3 + Math.random() * 1.6; } }
  draw() { this.p.forEach((q, i) => { this.o.position.copy(q.p); this.o.rotation.set(q.r.x, q.r.y, q.r.z); this.o.scale.setScalar(clamp(q.l * 2)); this.o.updateMatrix(); this.m.setMatrixAt(i, this.o.matrix); }); this.m.instanceMatrix.needsUpdate = true; }
  update(dt) { if (!this.live) return; let any = false; for (const q of this.p) { if (q.l <= 0) continue; any = true; q.l -= dt; q.v.y -= 9 * dt; q.v.multiplyScalar(Math.exp(-1.5 * dt)); q.p.addScaledVector(q.v, dt); if (q.p.y < .05) { q.p.y = .05; q.v.set(0, 0, 0); q.w.set(0, 0, 0); q.r.x = Math.PI / 2; } q.r.addScaledVector(q.w, dt); } this.draw(); this.live = any; }
}

/* ---- how much the picture may cost. The page tests the computer while it loads and picks one; if the computer still struggles it steps down.
   px: picture dots for each screen dot.  aa: smoothing of edges.  taps: background blur.  sun: shadow size.  every: a new shadow each n pictures.  fps: the most pictures in a second. ---- */
export const LEVELS = [{ px: .72, aa: 0, taps: 0, sun: 512, every: 3, fps: 30 }, { px: 1, aa: 2, taps: 0, sun: 1024, every: 2, fps: 60 }, { px: 1.2, aa: 4, taps: 12, sun: 1024, every: 1, fps: 60 }, { px: 1.5, aa: 4, taps: 16, sun: 2048, every: 1, fps: 60 }];
const COC = `uniform sampler2D t, d; uniform vec2 res, nf; uniform float focus, blur; varying vec2 v;
      float lin(vec2 u){ float z = texture2D(d, u).x * 2. - 1.; return 2. * nf.x * nf.y / (nf.y + nf.x - z * (nf.y - nf.x)); }
      float coc(float z){ return clamp((abs(z - focus) - focus * .16) / z, 0., 1.) * blur; }
      float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }`;

/* ---- renderer: the scene, a small blurred copy of it, then one last step ---- */
export class Engine {
  constructor(canvas) {
    const R = this.R = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: /[?&]test/.test(location.search) }); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; R.shadowMap.autoUpdate = false; R.toneMapping = THREE.NeutralToneMapping;
    this.cam = new THREE.PerspectiveCamera(30, 1, .1, 220); this.focus = 10; this.blur = 0; this.speed = 0; this.cover = 0; this.coverA = new THREE.Color(); this.shift = [0, 0]; this.level = 2; this.n = 0; this.last = null;
    const e = new THREE.Scene(), pl = (c, i, w, h, x, y, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: 2 })); m.position.set(x, y, z); m.lookAt(0, 0, 0); e.add(m); }; e.background = new THREE.Color('#8d8a88'); pl('#fff', 7, 6, 4, -5, 6, 5); pl('#fff', 3, 3, 7, 8, 2, 2); pl('#ffe9e2', 2.5, 10, 3, 0, 4, -8); pl('#d8c9c2', .8, 20, 20, 0, -5, 0); this.env = new THREE.PMREMGenerator(R).fromScene(e, .03).texture;
    const lean = R.extensions.has('EXT_color_buffer_float') ? { type: THREE.UnsignedInt101111Type, format: THREE.RGBFormat, internalFormat: 'R11F_G11F_B10F' } : { type: THREE.HalfFloatType }; // half the memory of the usual kind, same look
    this.rt = new THREE.WebGLRenderTarget(4, 4, { ...lean, samples: 4 }); this.rt.depthTexture = new THREE.DepthTexture(4, 4); this.soft = new THREE.WebGLRenderTarget(4, 4, { ...lean, depthBuffer: false });
    const U = { t: { value: this.rt.texture }, d: { value: this.rt.depthTexture }, b: { value: this.soft.texture }, res: { value: new THREE.Vector2() }, nf: { value: new THREE.Vector2(.1, 220) }, focus: { value: 10 }, blur: { value: 0 }, speed: { value: 0 }, ctr: { value: new THREE.Vector2(.5, .5) }, cover: { value: 0 }, cc: { value: this.coverA }, cell: { value: 60 }, dirn: { value: 1 }, dark: { value: 0 } }, vertexShader = 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }';
    this.haze = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, toneMapped: false, uniforms: U, vertexShader, defines: { TAPS: 16 }, fragmentShader: `${COC}
      void main(){ float z0 = lin(v), c0 = coc(z0), w = 1.; vec3 s = min(texture2D(t, v).rgb, vec3(4.)); float R = blur * res.y * .02, a0 = h(gl_FragCoord.xy) * 6.283;
        for (int i = 1; i < TAPS; i++) { float r = sqrt(float(i) / float(TAPS)), a = float(i) * 2.39996 + a0 * .35; vec2 u = v + vec2(cos(a), sin(a)) * r * R / res; float z = lin(u), k = coc(z); if (z > z0) k = min(k, c0 * 1.2); float m = smoothstep(r * blur - .12 * blur, r * blur + .02, k); s += min(texture2D(t, u).rgb, vec3(4.)) * m; w += m; } gl_FragColor = vec4(s / w, 1.); }` });
    this.post = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: U, vertexShader, fragmentShader: `${COC} uniform sampler2D b; uniform vec2 ctr; uniform float speed, cover, cell, dirn, dark; uniform vec3 cc;
      void main(){
        vec3 c = texture2D(t, v).rgb;
        if (blur > .001) c = mix(c, texture2D(b, v).rgb, smoothstep(.015, .11, coc(lin(v))));
        if (speed > .002) { vec2 q = v - ctr; float e = smoothstep(.10, .75, length(q * vec2(res.x / res.y, 1.))); vec3 s = c; float j = h(gl_FragCoord.xy); for (int i = 1; i <= 6; i++) s += min(texture2D(t, v - q * speed * e * (float(i) - j) / 6.).rgb, vec3(4.)); c = mix(c, s / 7., clamp(e * 3., 0., 1.)); }
        c *= 1. - dark * smoothstep(.35, .95, length(v - .5));
        if (cover > .001) { vec2 g = floor(gl_FragCoord.xy / cell), n = (g + .5) * cell / res; float k = n.x * .35 + (dirn > 0. ? 1. - n.y : n.y) * .4 + h(g) * .25; float o = clamp(cover * 1.9 - k * .9, 0., 1.); vec2 f = abs(fract(gl_FragCoord.xy / cell) - .5) * 2.; if (max(f.x, f.y) <= o * 1.02) c = cc; }
        gl_FragColor = vec4(c, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
    this.fs = new THREE.Scene(); this.fs.add(this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.post)); this.fc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.setLevel(2); addEventListener('resize', () => this.size());
  }
  get L() { return LEVELS[this.level]; }
  setLevel(i) { this.level = clamp(i, 0, LEVELS.length - 1); const L = this.L; SUN.size = L.sun; SUNS.forEach(l => { if (l.shadow.mapSize.x === L.sun) return; l.shadow.mapSize.set(L.sun, L.sun); if (l.shadow.map) { l.shadow.map.dispose(); l.shadow.map = null; } }); if (this.rt.samples !== L.aa) { this.rt.samples = L.aa; this.rt.dispose(); } this.haze.defines.TAPS = Math.max(L.taps, 2); this.haze.needsUpdate = true; this.last = null; this.size(); this.onLevel && this.onLevel(this.level); }
  size() { const W = this.W = innerWidth, H = this.H = innerHeight; this.phone = W < 820; const pr = Math.min(devicePixelRatio, this.L.px * (this.phone ? 1.3 : 1)) * Math.min(1, 1500 / Math.max(W, H * 1.6) + .1); this.R.setPixelRatio(pr); this.R.setSize(W, H, false); const w = Math.round(W * pr), h = Math.round(H * pr); this.rt.setSize(w, h); this.soft.setSize(w >> 1, h >> 1); const u = this.post.uniforms; u.res.value.set(w, h); u.cell.value = Math.ceil(Math.max(w / (this.phone ? 9 : 22), 20)); this.cam.aspect = W / H; }
  // the test while the page loads: the first scene is drawn a few times and the clock says how heavy it is here
  measure(S) { const gl = this.R.getContext(), px = new Uint8Array(4), one = () => { const a = performance.now(); this.last = null; this.render(S); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); return performance.now() - a; }; const x = gl.getExtension('WEBGL_debug_renderer_info'), name = x ? gl.getParameter(x.UNMASKED_RENDERER_WEBGL) : ''; if (/swiftshader|llvmpipe|software|basic render/i.test(name)) return 0; this.setLevel(2); one(); one(); const t0 = performance.now(), a = []; while (a.length < 14 && performance.now() - t0 < 420) a.push(one()); a.sort((p, q) => p - q); this.ms = a[a.length >> 2]; return this.ms < 6.5 ? 3 : this.ms < 11 ? 2 : this.ms < 30 ? 1 : 0; }
  flat() { const R = this.R; R.setRenderTarget(null); R.setClearColor(this.coverA, 1); R.clear(); this.last = null; }
  // slow for more than two seconds: one level down
  pace(dt) { if (dt > .25) return; this.at = (this.at || 0) + dt; this.fr = (this.fr || 0) + 1; if (this.at < 1.1) return; const f = this.at / this.fr, bad = f > 1.35 / this.L.fps; this.at = this.fr = 0; this.good = bad ? 0 : (this.good || 0) + 1; this.up = (this.up || 0) + 1; this.slow = bad ? (this.slow || 0) + (f > 2.2 / this.L.fps ? 2 : 1) : 0; if (this.slow >= 2 && this.level > 0 && !this.lock) { if (this.rose && this.up < 25) this.cap = this.level - 1; this.rose = false; this.slow = this.good = 0; this.home = this.home ?? this.level; this.setLevel(this.level - 1); } }
  // after a short hiccup (another program was busy) the picture gets its sharpness back, one step at a time and only behind a title. If that was too much, it stays down
  rise() { if (this.lock || this.home === undefined || this.level >= Math.min(this.home, this.cap ?? 3) || (this.good || 0) < 9) return; this.good = this.up = 0; this.rose = true; this.setLevel(this.level + 1); }
  render(S) {
    const c = this.cam, u = this.post.uniforms, R = this.R, L = this.L; c.setViewOffset(this.W, this.H, -this.shift[0] * this.W, -this.shift[1] * this.H, this.W, this.H); c.updateProjectionMatrix();
    const bl = calm || !L.taps ? 0 : this.blur; u.focus.value = this.focus; u.blur.value = bl; u.speed.value = calm || this.level < 2 ? 0 : this.speed; u.ctr.value.set(.5 + this.shift[0], .5 - this.shift[1]); u.cover.value = this.cover; u.dark.value = this.dark || 0;
    if (this.last !== S || ++this.n % L.every === 0) { R.shadowMap.needsUpdate = true; this.last = S; } R.setRenderTarget(this.rt); R.render(S, c); if (bl > .001) { this.quad.material = this.haze; R.setRenderTarget(this.soft); R.render(this.fs, this.fc); this.quad.material = this.post; } R.setRenderTarget(null); R.render(this.fs, this.fc);
  }
  project(p) { const q = p.clone().project(this.cam); return { x: (q.x * .5 + .5) * this.W, y: (-q.y * .5 + .5) * this.H, ok: q.z < 1 && q.z > -1 }; }
}
export const newScene = (E, bg, o = {}) => { const S = new THREE.Scene(); S.background = new THREE.Color(bg); if (o.fog) S.fog = new THREE.Fog(o.fogColor || bg, ...o.fog); S.environment = E.env; S.environmentIntensity = o.env ?? .95; return S; };
