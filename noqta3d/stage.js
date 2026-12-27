import * as THREE from 'three';
import { Noqta } from './noqta.js';
import { LipSync } from './lipsync.js';
const $ = i => document.getElementById(i), cv = $('gl'), au = $('au'), q = new URLSearchParams(location.search); if (q.has('clean')) document.body.classList.add('clean');
const R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, preserveDrawingBuffer: q.has('test') }); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; R.toneMapping = THREE.NeutralToneMapping; R.toneMappingExposure = 1.0;
const S = new THREE.Scene(); S.background = new THREE.Color('#FAF8F5'); S.fog = new THREE.Fog('#FAF8F5', 15, 30);
{ const e = new THREE.Scene(), box = (c, i, w, h, x, y, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: 2 })); m.position.set(x, y, z); m.lookAt(0, 0, 0); e.add(m); }; e.background = new THREE.Color('#8d8a88'); box('#fff', 7, 6, 4, -5, 6, 5); box('#fff', 3, 3, 7, 8, 2, 2); box('#ffe9e2', 2.5, 10, 3, 0, 4, -8); box('#d8c9c2', .8, 20, 20, 0, -5, 0); S.environment = new THREE.PMREMGenerator(R).fromScene(e, .03).texture; S.environmentIntensity = .95; }
const sun = new THREE.DirectionalLight('#fff6ee', 2.7); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 1, far: 26 }); sun.shadow.radius = 7; sun.shadow.bias = -.0004; sun.shadow.normalBias = .03; S.add(sun, sun.target);
const floor = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.ShadowMaterial({ color: '#5c2a26', opacity: .2 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; S.add(floor);
const cam = new THREE.PerspectiveCamera(28, 1, .1, 60), N = new Noqta(); S.add(N.root);
let orb = .28, orbT = .28, el = .12, elT = .12, close = 0, closeT = 0, W = 0, H = 0; const tgt = new THREE.Vector3(0, 1.5, 0);
const size = () => { W = innerWidth; H = innerHeight; R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); }; size(); addEventListener('resize', size);
let drag = null; cv.addEventListener('pointerdown', e => { drag = [e.clientX, e.clientY, orbT, elT]; cv.setPointerCapture(e.pointerId); }); cv.addEventListener('pointermove', e => { if (drag) { orbT = drag[2] - (e.clientX - drag[0]) * .008; elT = Math.min(.9, Math.max(.02, drag[3] + (e.clientY - drag[1]) * .005)); } }); for (const k of ['pointerup', 'pointercancel']) cv.addEventListener(k, () => drag = null);

/* gestures are tied to the words Noqta says: [second, right hand, left hand, happy eyes] */
const SCRIPT = [[0, 'wave', 'rest', 1], [.46, 'self', 'rest', 0], [1.6, 'open', 'rest'], [2.5, 'open', 'open'], [4.3, 'self', 'side'], [5.1, 'open', 'side'], [6.2, 'open', 'open'], [7.0, 'think', 'rest'], [8.0, 'open', 'open'], [9.4, 'n4', 'rest', 0], [10.7, 'n1', 'rest'], [12.0, 'n2', 'rest'], [13.5, 'n3', 'rest'], [15.2, 'n4', 'rest'], [16.6, 'n4', 'open'], [17.35, 'beckon', 'open', 1], [18.3, 'up', 'up', 1], [19.6, 'rest', 'rest', 0]];
let lip = null, talkT = -1, mode = 'intro', modeT = 0, idleAt = 0; const HOME = [0, 0];
fetch('./lipsync/noqta-jo.json').then(r => r.json()).then(d => lip = new LipSync(d));
const stopTalk = () => { au.pause(); talkT = -1; $('talk').textContent = 'احكي'; N.pose('rest'); N.happyT = 0; };
const set = m => { if (m !== 'talk' && talkT >= 0) stopTalk(); mode = m; modeT = 0; N.dance = 0; N.happyT = 0; if (m !== 'talk') N.pose('rest'); };
const home = () => Math.hypot(N.pos.x, N.pos.z) > .15 && N.go([HOME], 0);
const talk = () => { if (talkT >= 0) { stopTalk(); mode = 'idle'; modeT = 0; return; } set('talk'); home(); talkT = 0; au.currentTime = 0; au.play().catch(() => stopTalk()); $('talk').textContent = 'وقّف'; };
const ACT = { talk, walk: () => { set('walk'); orbT = .1; N.go([[2.3, .5], [2.5, -1.9], [0, -2.8], [-2.5, -1.9], [-2.3, .5], HOME], 0); }, wave: () => { set('wave'); home(); }, jump: () => { set('jump'); N.jump(); }, dance: () => { set('dance'); home(); }, close: () => { closeT = closeT ? 0 : 1; $('close').setAttribute('aria-pressed', !!closeT); } }; for (const k in ACT) $(k).onclick = ACT[k]; au.onended = () => { stopTalk(); mode = 'idle'; modeT = 0; };
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches; if (calm) { mode = 'idle'; } else { N.place(-5.2, -.6, Math.PI / 2); N.go([[-1.4, -.4], HOME], 0); }

function step(dt, fixed) {
  modeT += dt; let tk = null;
  if (mode === 'talk' && lip) { talkT = fixed !== undefined ? fixed : au.currentTime; const g = SCRIPT.findLast(x => x[0] <= talkT + .12) || SCRIPT[0]; if (!N.busy) N.pose(g[1], g[2]); N.happyT = g[3] || 0; tk = { mouth: lip.at(talkT), energy: lip.energyAt(talkT) }; }
  else if (mode === 'intro' && !N.busy) { set('wave'); }
  else if (mode === 'wave' && !N.busy) { N.pose(modeT < 2.3 ? 'wave' : 'rest', 'rest'); N.happyT = modeT < 1.9 ? 1 : 0; if (modeT > 2.6) { mode = 'idle'; modeT = 0; } }
  else if (mode === 'jump') { N.happyT = 1; if (modeT > 1.3) { mode = 'idle'; modeT = 0; N.happyT = 0; } }
  else if (mode === 'dance' && !N.busy) { N.dance += (1 - N.dance) * Math.min(1, dt * 5); N.happyT = 1; const k = Math.floor(modeT / 1.9) % 3; N.pose(['fist', 'up', 'fist'][k]); if (modeT > 7.6) set('idle'); }
  else if (mode === 'walk' && !N.busy) { mode = 'idle'; modeT = 0; }
  else if (mode === 'idle') N.pose(modeT > .5 ? 'hold' : 'rest');
  N.update(dt, tk);
  orb += (orbT - orb) * Math.min(1, dt * 7); el += (elT - el) * Math.min(1, dt * 7); close += (closeT - close) * Math.min(1, dt * 4); const narrow = Math.max(1, 1.12 / cam.aspect), D = 10.2 * narrow * (1 - close) + 5.4 * Math.max(1, .8 / cam.aspect) * close, foc = N.pos.clone().multiplyScalar(close + (1 - close) * .35); foc.y = 1.42 * (1 - close) + 2.0 * close; tgt.lerp(foc, Math.min(1, dt * 3.5));
  cam.position.set(tgt.x + Math.sin(orb) * Math.cos(el) * D, tgt.y + Math.sin(el) * D, tgt.z + Math.cos(orb) * Math.cos(el) * D); cam.lookAt(tgt); S.fog.near = D + 6; S.fog.far = D + 24; sun.position.set(N.pos.x - 3, 11, N.pos.z + 5.5); sun.target.position.copy(N.pos); R.render(S, cam);
}
window.noqta = { N, step, ACT, set manual(v) { manual = v; }, get mode() { return mode; }, get lip() { return lip; }, cam: (o, e) => { orb = orbT = o; el = elT = e; } }; let manual = false, last = performance.now();
R.setAnimationLoop(n => { const dt = Math.min(.05, (n - last) / 1000); last = n; if (!manual && dt > 0) step(dt); });
