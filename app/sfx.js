// Sound effects. Every sound answers something that moves on the screen, sits under Noqta's voice, and stops with it.
// play('snap')            one sound, now.  after: seconds to wait.  A missing file is simply silent.
// loop('motor', .8, 1.1)  called every frame while the thing moves; the first frame without a call fades it out.
const DIR = 'assets/audio/sfx/', NAMES = ['snap', 'thud', 'pop', 'whoosh', 'key', 'motor', 'drone', 'crowd', 'cheer', 'hit', 'sparks', 'bounce', 'strum', 'plane', 'crash', 'drop', 'applause', 'tick', 'cup'];
const HIT = { voice: .42, free: .8 }, LOOP = { voice: .17, free: .36 }; // gains: under her voice, and when she is quiet
let ac = null, out, hits, hums, muted = false, held = true, voice = false; const bufs = {}, hum = {}, live = new Set(), last = {}, log = [];
const to = (p, v, t) => { p.cancelScheduledValues(ac.currentTime); p.setTargetAtTime(v, ac.currentTime, t); };
const get = n => bufs[n] ??= fetch(DIR + n + '.mp3').then(r => r.ok ? r.arrayBuffer() : Promise.reject()).then(b => ac.decodeAudioData(b)).then(b => { const d = b.getChannelData(0); let i = 0; while (i < d.length && Math.abs(d[i]) < .012) i++; b.from = Math.min(.12, Math.max(0, i / b.sampleRate - .004)); return bufs[n] = b; }).catch(() => bufs[n] = null);
export const sfx = {
  log, // what was asked to sound, for checking: [seconds, name, gain]
  start() { if (!ac) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; ac = new A(); out = ac.createGain(); hits = ac.createGain(); hums = ac.createGain(); hits.connect(out); hums.connect(out); out.connect(ac.destination); out.gain.value = 0; NAMES.forEach(get); } ac.state === 'suspended' && ac.resume(); held = false; this.level(); },
  level() { if (ac) to(out.gain, muted || held ? 0 : 1, .03); },
  mute(v) { muted = v; this.level(); },
  hold(v) { if (v !== held) { held = v; if (v) this.clear(); this.level(); } }, // paused, hidden, or no sound wanted
  clear(t = .05) { if (!ac) return; live.forEach(q => { to(q.g.gain, 0, t); q.s.stop(ac.currentTime + t * 5); }); live.clear(); for (const n in hum) { to(hum[n].g.gain, 0, t); hum[n].s.stop(ac.currentTime + t * 5); delete hum[n]; } },
  play(n, { gain = 1, rate = 1, pan = 0, after = 0, every = .03 } = {}) { if (!ac || held || muted || document.hidden) return; const b = bufs[n], t = ac.currentTime; if (!b || b.then || t - (last[n] ?? -9) < every) return; last[n] = t; log.push([+t.toFixed(2), n, gain]); const s = ac.createBufferSource(), g = ac.createGain(), p = ac.createStereoPanner?.(); s.buffer = b; s.playbackRate.value = rate; g.gain.value = gain; s.connect(g); if (p) { p.pan.value = Math.max(-1, Math.min(1, pan)); g.connect(p); p.connect(hits); } else g.connect(hits); s.start(t + after, b.from); const q = { s, g }; live.add(q); s.onended = () => live.delete(q); return q; },
  loop(n, gain = 1, rate = 1) { if (!ac || held || muted || gain < .02) return; const b = bufs[n]; if (!b || b.then) return; let q = hum[n]; if (!q) { const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; s.loop = true; s.loopStart = .05; s.loopEnd = b.duration - .05; g.gain.value = 0; s.connect(g); g.connect(hums); s.start(0, .05); q = hum[n] = { s, g, on: 0 }; log.push([+ac.currentTime.toFixed(2), n + ' loop', gain]); } q.on = 2; to(q.g.gain, gain, .06); to(q.s.playbackRate, rate, .06); },
  tick(talking) { if (!ac) return; if (talking !== voice) { voice = talking; } to(hits.gain, voice ? HIT.voice : HIT.free, .08); to(hums.gain, voice ? LOOP.voice : LOOP.free, .15); for (const n in hum) { const q = hum[n]; if (--q.on < 0) { to(q.g.gain, 0, .07); q.s.stop(ac.currentTime + .4); delete hum[n]; } } },
  get state() { return { on: !!ac && !held && !muted, loops: Object.keys(hum), loaded: NAMES.filter(n => bufs[n] && !bufs[n].then).length }; }
};
