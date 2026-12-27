// Noqta's narration, one line at a time. Two ways to hear it, one engine:
//   auto  she leads: a line ends, a short breath, the page glides to the next one.
//   hand  the visitor scrolls: she tells the line that belongs to the place where they stopped. The page is never moved for them.
// The words are app/script.json. A recording is assets/audio/tour2/<id>.mp3 with its timing in noqta3d/lipsync/noqta-tour2.json; any line
// that has one is spoken, any line that does not is shown as a caption for as long as it would take to say. Nothing here changes when they arrive.
import { LipSync, REST } from '../noqta3d/lipsync.js';
import { PLAN, INTRO } from './data.js';
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = x => (x = clamp(x), x * x * (3 - 2 * x)), cruise = (x, r = .2) => (x = clamp(x), (x < r ? x * x / (2 * r) : x > 1 - r ? 1 - r - (1 - x) * (1 - x) / (2 * r) : x - r / 2) / (1 - r)), clean = s => s.replace(/[\u064B-\u065F\u0670.,،!؟?:;"']/g, '').replace(/[أإآ]/g, 'ا').toLowerCase();
const json = f => fetch(f).then(r => r.ok ? r.json() : {}).catch(() => ({}));
export const loadLines = async () => { const [script, old, fresh] = await Promise.all([json('app/script.json'), json('noqta3d/lipsync/noqta-tour.json'), json('noqta3d/lipsync/noqta-tour2.json')]); return { script, old, fresh }; };

/* ---- reading a line: words, the time of each word, and captions of one sentence ---- */
const PER = 14, MAX = 100; // letters a second when there is no recording; letters in one bubble
const weigh = w => w.replace(/[\u064B-\u065F]/g, '').length + 1 + (/[.!؟?]$/.test(w) ? 6 : /[،,:]$/.test(w) ? 3 : 0);
const clock = (text, dur, words) => { const tk = text.split(/\s+/), W = tk.map(weigh), sum = W.reduce((a, b) => a + b, 0); let acc = 0; const t = W.map(w => { const q = acc / sum * dur; acc += w; return q; });
  if (words && words.length) { let k = 0; const hit = tk.map(w => { const c = clean(w); if (!c) return null; for (let j = k; j < Math.min(words.length, k + 5); j++) if (clean(words[j][0]) === c) { k = j + 1; return words[j][1]; } return null; }), at = i => i < 0 ? [-1, 0] : i >= tk.length ? [tk.length, dur] : null; hit.forEach((h, i) => { if (h !== null) { t[i] = h; return; } let a = i - 1, b = i + 1; while (a >= 0 && hit[a] === null) a--; while (b < tk.length && hit[b] === null) b++; const [x0, y0] = at(a) || [a, hit[a]], [x1, y1] = at(b) || [b, hit[b]]; t[i] = y0 + (y1 - y0) * (i - x0) / (x1 - x0); }); }
  return { tk, t }; };
const captions = text => { const tk = text.split(/\s+/), out = []; let a = 0; const len = (i, j) => tk.slice(i, j).join(' ').length; const push = (i, j) => { if (len(i, j) <= MAX) return out.push([i, j]); let best = -1; for (let k = i + 1; k < j; k++) if (/[،,:]$/.test(tk[k - 1]) && (best < 0 || Math.abs(len(i, k) - len(i, j) / 2) < Math.abs(len(i, best) - len(i, j) / 2))) best = k; if (best < 0) best = Math.ceil((i + j) / 2); push(i, best); push(best, j); };
  tk.forEach((w, i) => { if (/[.!؟?]$/.test(w) || i === tk.length - 1) { push(a, i + 1); a = i + 1; } });
  for (let i = 1; i < out.length; i++) { const A = out[i - 1], B = out[i]; if (len(A[0], B[1]) <= 72 || len(...B) < 15 && len(A[0], B[1]) <= MAX + 12 || len(...A) < 15 && len(A[0], B[1]) <= MAX + 12) { A[1] = B[1]; out.splice(i--, 1); } }
  return out.map(([i, j]) => [i, tk.slice(i, j).join(' ')]); };
const find = ({ tk, t }, w) => { const [q, n = 1] = String(w).split('#'), c = clean(q); let k = 0; for (let i = 0; i < tk.length; i++) if (clean(tk[i]) === c && ++k === +n) return t[i]; return null; };
// a smooth line through the points that never turns back. flow: she is already walking when it starts and still walking when it ends
const smooth = (K, flow) => { const k = []; K.sort((a, b) => a[0] - b[0]).forEach(q => { if (!k.length || q[0] - k.at(-1)[0] > .04) k.push(q); }); if (k.length < 2) return () => k[0][1];
  const d = k.slice(1).map((q, i) => (q[1] - k[i][1]) / (q[0] - k[i][0])), m = k.map((_, i) => i === 0 ? flow ? d[0] : 0 : i === k.length - 1 ? flow ? d.at(-1) : 0 : d[i - 1] * d[i] <= 0 ? 0 : 2 / (1 / d[i - 1] + 1 / d[i]));
  return t => { if (t <= k[0][0]) return k[0][1]; if (t >= k.at(-1)[0]) return k.at(-1)[1] + (flow ? m.at(-1) * Math.min(1.2, t - k.at(-1)[0]) : 0); let i = 0; while (t > k[i + 1][0]) i++; const h = k[i + 1][0] - k[i][0], u = (t - k[i][0]) / h, v = 1 - u; return k[i][1] * (1 + 2 * u) * v * v + m[i] * h * u * v * v + k[i + 1][1] * u * u * (3 - 2 * u) - m[i + 1] * h * u * u * v; }; };
// how she moves her hands when a line has no moves of its own
const HANDS = [['open', 'rest', 0], ['open', 'open', 1], ['side', 'rest', 0], ['point', 'rest', 0], ['rest', 'open', 1], ['open', 'side', 0]];

/* h = what the page lends: ids, calm, en(), name(id), write(el, s), where(), len(c), scroll(c, p), jump(id, p), moving(), speak(track, at), hush(), load(src), time(), volume(v), cue(name, value), marks(id), sound(on), quiet(on), walk() */
export function guide({ script, old, fresh }, h) {
  const $ = i => document.getElementById(i), bar = $('tourbar'), LN = []; h.ids.forEach((ch, c) => (script[ch] || []).forEach((s, k, a) => LN.push({ ...PLAN[s.id], ...s, ch, c, k, n: a.length })));
  const N = h.ids.length, dots = h.ids.map(() => { const b = document.createElement('i'); $('b-dots').append(b); return b; }), first = c => LN.findIndex(l => l.c === c), lineAt = (c, p) => { let j = first(c); for (let i = j; i < LN.length && LN[i].c === c; i++) if (p >= LN[i].at[0]) j = i; return j; };
  let st = 'off', g = -1, P = null, part = 0, T = 0, phase = '', off = 0, glide = 1, age = 0, held = 0, restT = 0, exp = null, stuck = 0, wakeT = 0, still = 0, ly = 0, fade = null, pin = null, sounding = false, away = false; const heard = new Set();

  /* ---- everything about one line, ready to run ---- */
  const plan = (j, cut = {}) => {
    const l = LN[j], f = fresh[l.id]; cut = { ...l.cut, ...cut }; const o = !f && !cut.only && old[l.ch] && INTRO[l.ch] && (INTRO[l.ch].on ? INTRO[l.ch].on === l.id : l.k === 0) && INTRO[l.ch], parts = [];
    if (l.pre && !cut.only && fresh[l.pre.id]) { const q = l.pre, r = fresh[q.id], c = clock(q.ar, q.to, r.words), A = captions(q.ar), B = captions(q.en), at = w => typeof w === 'number' ? w * q.to : find(c, w) ?? 0; parts.push({ track: { src: r.src, lip: new LipSync(r) }, from: 0, to: q.to, voice: A.map(([i, t]) => [c.t[i], t]), eng: A.length === B.length ? B.map(([, t], k) => [c.t[A[k][0]], t]) : [[0, q.en]], gest: q.move.map(([w, ...m]) => [at(w), ...m]), cues: [], intro: true }); } // a greeting from another recording comes first
    if (o) { const c = old[l.ch], dur = o.cut ? c.dur * o.cut : c.dur, at = (w, q) => { const k = w && c.words.find(x => clean(x[0]) === clean(w)); return k ? k[1] : q * c.dur; }, rows = a => a.map(([w, q, ...r]) => [at(w, q), ...r]).filter(q => q[0] < dur); parts.push({ track: { src: c.src, lip: new LipSync(c) }, from: 0, to: dur, voice: rows(o.say), gest: rows(o.move), cues: [], intro: true }); }
    const dur = f ? f.dur : Math.max(2.5, l.ar.length / PER), ck = clock(l.ar, dur, f && f.words), at = w => typeof w === 'number' ? w * dur : w[0] === '@' ? (+w.slice(1) < 0 ? dur : 0) + +w.slice(1) : find(ck, w) ?? 0, ar = captions(l.ar), en = captions(l.en), ek = clock(l.en, dur), eq = ar.length === en.length;
    const voice = ar.map(([i, s]) => [ck.t[i], s]), eng = en.map(([i, s], k) => [eq ? voice[k][0] : ek.t[i], s]), gest = (l.move || []).map(([w, ...r]) => [at(w), ...r]); if (!gest.length) voice.forEach(([t, s], k) => { const m = HANDS[(j + k) % HANDS.length]; gest.push([t, m[0], m[1], /!/.test(s) ? 1 : m[2]]); });
    const cues = [...(l.cue || []), ...h.marks(l.id).map(([w, el]) => [w, 'word', el])].map(([w, n, v]) => ({ t: at(w), n, v: Array.isArray(v) ? at(v[0]) - at(w) : v })).sort((a, b) => a.t - b.t), from = cut.from ? at(cut.from) : 0, to = cut.to ? at(cut.to) - .05 : dur;
    parts.push({ track: f ? { src: f.src, lip: new LipSync(f) } : null, from, to, voice, eng, gest, cues: cues.filter(q => q.t >= from - .01) });
    const Q = { l, j, parts, keys: [[0, l.way[0]], ...l.way.slice(1).map(([w, p]) => [at(w), p])], start: l.way[0], total: parts.reduce((a, q) => a + q.to - q.from, 0) }; if (l.flow && o) { const a = l.way[0], b = a + (l.way.at(-1)[1] - a) * .3; Q.slow = smooth([[0, a], [parts[0].to, b]], true); Q.keys = [[0, b], ...Q.keys.slice(1).filter(k => k[1] > b)]; } Q.way = smooth(Q.keys, l.flow); return Q;
  };
  const main = () => part === P.parts.length - 1, now = () => P.parts[part], spoken = () => P.parts.slice(0, part).reduce((a, q) => a + q.to - q.from, 0) + clamp(T - now().from, 0, now().to - now().from), talking = () => (st === 'auto' || st === 'hand') && phase === 'talk';
  const from = p => { P.slow = null; const t = main() && phase !== 'lead' ? Math.max(0, T) : 0, K = [[t, p], ...P.keys.filter(k => k[0] > t + .3 && k[1] > p + .001)]; P.way = K.length > 1 ? smooth(K, true) : () => p; off = held = 0; }; // a walk she joins in the middle: from where the visitor is, on to the next word
  const pos = (dT = 0) => { const w = P.slow && !main() ? P.slow(T) : P.way(main() && phase !== 'lead' ? Math.max(0, T + (P.l.flow && phase === 'rest' ? restT : 0) + dT) : 0), u = glide > 3 ? cruise((age + dT) / glide) : ease((age + dT) / glide); let q = Math.max(held, w + off * (1 - u)); if (phase === 'rest' && P.l.out) q = Math.max(q, q + (P.l.out[0] - q) * ease((restT + dT) / P.l.out[1])); return clamp(q, 0, 1); };

  /* ---- running a line ---- */
  const wait = () => { phase = 'lead'; restT = -.01; }; // he speaks only when he stands (h.ready)
  const say = () => { const q = now(); stuck = 0; phase = 'talk'; sounding = !!q.track; if (sounding) h.speak(q.track, Math.max(q.from, T)); };
  const open = (j, cut) => { P = plan(j, cut); g = j; part = 0; T = P.parts[0].from; restT = 0; off = held = age = 0; glide = 1; heard.add(j); h.cue('line', P.l.id); const n = LN[j + 1], f = n && fresh[n.id]; f && fetch(f.src).catch(() => 0); };
  const quick = then => { if (!talking() || !sounding) { h.hush(); return then(); } fade = { t: 0, then }; }; // the old line goes down softly before the new one starts
  const lead = (j, how) => { // auto: the page takes us to line j
    const p = h.where()[1]; h.hush(); open(j); if (how === 'jump') { phase = 'go'; h.jump(P.l.ch, h.calm ? P.l.still ?? P.start : P.start); } else if (P.l.flow && !h.calm) { phase = 'lead'; from(Math.max(p, 0)); restT = -.02; } else { phase = 'lead'; off = h.calm ? 0 : p - P.start; const far = Math.abs(off) * h.len(P.l.c); glide = P.l.glide && off < 0 ? P.l.glide : clamp(far * 1.2, .9, 2.4); T = P.parts[0].from; restT = P.l.arrive ? -.05 : -glide; if (h.calm) h.scroll(P.l.c, P.l.still ?? P.start); } exp = null; draw(); };
  const join = () => { exp = null; if (P.l.flow && !h.calm && main()) { age = 9; return from(h.where()[1]); } const p = h.where()[1], w = P.way(main() ? T : 0); age = 0; glide = 1.4; off = Math.min(0, p - w); held = Math.max(0, p > w ? p : 0); exp = null; };
  const wake = () => { wakeT = performance.now() + 200; exp = null; h.sound(true); };
  const follow = () => { const [c, p] = h.where(), j = lineAt(c, p); if (j === g && P && phase !== 'over' && phase !== 'go' && phase !== 'lead') { join(); if (phase === 'talk') say(); else if (phase === 'rest') restT = 0; } else { open(j); join(); wait(); } };

  /* ---- the buttons ---- */
  const start = () => { st = 'auto'; wake(); const [c, p] = h.where(); if (c === 0 && p < .3) { open(0); join(); wait(); } else lead(0, 'jump'); draw(); };
  const resume = () => { if (st === 'done') return more() ? (st = 'auto', wake(), lead(first(P.l.c + 1), 'jump')) : start(); const was = st; st = 'auto'; wake(); if (h.moving()) { phase = 'land'; } else if (was === 'hand' && talking()) join(); else if (was === 'hand' && P && phase === 'over' && LN[g] && LN[g + 1] && lineAt(...h.where()) === g && LN[g].c === h.where()[0]) lead(g + 1, LN[g + 1].c === LN[g].c ? 'glide' : 'jump'); else follow(); draw(); };
  const hand = () => { if (st !== 'auto') return; st = 'hand'; exp = null; still = 0; if (phase !== 'talk') { phase = 'over'; if (P && P.parts[part].from === T) { heard.delete(g); g = -1; } } draw(); };
  const pause = () => { if (st !== 'auto' && st !== 'hand') return; if (phase === 'talk' && sounding) T = Math.max(T, h.time()); fade = null; h.volume(1); st = 'pause'; h.hush(); h.quiet(true); draw(); };
  const free = () => { st = 'hand'; phase = 'over'; g = -1; still = 0; fade = pin = null; h.cue('clear'); draw(); }; // the tour is over and they go on by themselves: every page still has its own words
  const finish = () => { st = 'done'; phase = ''; h.hush(); h.cue('end'); draw(); };
  const more = () => !!P && P.l.c < N - 1, door = c => h.ids[c] === 'openday';
  const next = () => { { const c = h.where()[0], j = P && P.l.c === c ? g : lineAt(...h.where()); if (door(c) && LN[j + 1] && LN[j + 1].c === c) { st = 'auto'; wake(); return lead(j + 1, 'glide'); } } const c = h.where()[0] + 1; if (c >= N) { const j = st === 'hand' || !P || P.l.c !== N - 1 ? lineAt(...h.where()) : g; if (j + 1 >= LN.length) return finish(); st = 'auto'; wake(); return lead(j + 1, 'glide'); } st = 'auto'; wake(); lead(first(c), 'jump'); };
  const tell = (id, cut) => { if (st === 'off' || st === 'pause') return; const j = LN.findIndex(l => l.id === id); st = 'hand'; quick(() => { open(j, { ...cut, only: true }); pin = scrollY; wait(); }); draw(); };
  const cut = () => { if (fade || !talking() && phase !== 'lead') return 1; const f = phase === 'lead' ? 0 : spoken() / P.total; quick(() => { phase = 'over'; h.cue('clear'); draw(); }); return f; }; // the visitor walks on: he stops talking, softly // the map asks for one line, wherever the page is

  /* ---- every frame ---- */
  const tick = dt => {
    const [c, p] = h.where(), v = Math.abs(scrollY - ly) / Math.max(dt, .001); ly = scrollY; still = v < 120 ? still + dt : 0;
    if (st === 'done') { if (c !== P.l.c || c === N - 1 && p > .995) free(); return; }
    if (fade) { fade.t += dt; h.volume(1 - clamp(fade.t / .16)); if (fade.t >= .18) { const f = fade.then; fade = null; h.hush(); h.volume(1); f(); } return; }
    if (st === 'hand') { if (pin !== null && Math.abs(scrollY - pin) > 60) { pin = null; g = P && P.l.c !== c ? -1 : lineAt(c, p); /* another page: its own words are still to come */ }
      if (pin === null) { if (P && P.l.c !== c && phase === 'talk' && !h.moving()) { quick(() => { phase = 'over'; h.cue('clear'); }); if (fade) return; }
        const j = lineAt(c, p); if (j !== g && still > .25 && !h.moving() && !h.free(c)) { const l = LN[j], cur = LN[g], L = l.at[1] - l.at[0], deep = !cur || cur.c !== c ? 1 : (j > g ? p - l.at[0] : l.at[1] - p) / L; if (deep > (heard.has(j) ? .2 : .04)) quick(() => { open(j); wait(); draw(); }); } } }
    if (st !== 'auto' && st !== 'hand' || !P) return;
    if (phase === 'land') { if (h.moving()) return; follow(); }
    if (phase === 'go') { if (h.moving()) return; phase = 'lead'; restT = -.05; off = 0; age = 0; }
    if (st === 'auto' && !h.calm) { if (exp !== null && Math.abs(scrollY - exp) > 3) return hand(); age += dt; }
    if (phase === 'lead' && (restT += dt) >= 0 && (st === 'auto' || pin !== null || P.l.c === c) && h.ready(P.start, P.l, dt)) say(); // in another room of the chapter she waits until the door is open, and in the Open Day until she is nearly there
    if (phase === 'talk') { const q = now(); if (sounding) { const s = h.time(); if (s > T) { T = s; stuck = 0; } else if ((stuck += dt) > 4) { h.hush(); sounding = false; } } else T += dt; q.cues.forEach(k => { if (!k.done && T >= k.t) { k.done = true; h.cue(k.n, k.v); } }); if (T >= q.to) { if (sounding) h.hush(); sounding = false; if (!main()) { part++; T = now().from - .3; phase = 'gap'; } else { phase = st === 'auto' ? 'rest' : 'over'; restT = 0; } } }
    if (phase === 'gap' && (T += dt) >= now().from) say();
    if (st !== 'auto') return;
    if (!h.calm) exp = h.scroll(P.l.c, pos());
    bars(P.l.c, phase === 'rest' ? 1 : spoken() / P.total);
    if (phase === 'rest' && (restT += dt) >= Math.max(P.l.rest ?? .5, P.l.out ? P.l.out[1] : 0)) { const n = g + 1; if (n >= LN.length || P.l.end) finish(); else lead(n, LN[n].c === P.l.c ? 'glide' : 'jump'); }
  };

  /* ---- the visitor always wins ---- */
  const ours = e => e.target instanceof Element && e.target.closest('#tourbar,#lang,#gate,#leen-open,#card,.wa-ui,.wa-pad'), took = e => { if (!ours(e)) hand(); };
  addEventListener('wheel', e => { if (performance.now() > wakeT && Math.abs(e.deltaY) + Math.abs(e.deltaX) > 1) hand(); }, { passive: true }); addEventListener('touchstart', took, { passive: true }); addEventListener('pointerdown', took, true); addEventListener('click', took, true);
  addEventListener('keydown', e => { if (e.defaultPrevented) return; const b = e.target.closest && e.target.closest('button,a'); if (e.key === 'Escape') pause(); else if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End'].includes(e.key) || e.key === ' ' && !b) hand(); });
  addEventListener('resize', () => exp = null); document.addEventListener('visibilitychange', () => { if (!document.hidden) { if (away && st === 'pause') resume(); away = false; return; } if (st === 'auto') { pause(); away = true; } else if (st === 'hand') { fade = null; h.volume(1); h.hush(); phase = 'over'; } });

  /* ---- the bar ---- */
  const bars = (c, u) => { const mine = P && P.l.c === c, inn = door(c), at = inn ? (mine ? P.l.k : 0) : c; dots.forEach((b, k) => { b.style.setProperty('--f', st === 'done' || k < at ? 1 : k > at || !mine ? 0 : clamp(inn ? u : (P.l.k + u) / P.l.n)); b.classList.toggle('now', k === at && st !== 'done'); }); }; // inside the Open Day every small bar is one place; after that, one chapter
  const draw = () => {
    const en = h.en(), t = (a, b) => en ? b : a, set = (b, s) => { $(b).setAttribute('aria-label', s); $(b).title = s; }, c = st === 'hand' || !P ? h.where()[0] : P.l.c, on = st !== 'off', run = st === 'auto';
    bar.hidden = false; document.body.classList.toggle('touring', on); document.body.classList.toggle('arrived', st === 'done'); bar.dataset.st = { auto: 'run', hand: 'hand', pause: 'pause', done: 'done', off: 'off' }[st]; bar.setAttribute('aria-label', t('الجولة مع نقطة', 'The tour with Noqta'));
    $('b-play').querySelector('span').textContent = run ? t('وقّفوا', 'Pause') : st === 'pause' ? t('كمّلوا', 'Continue') : h.phone() ? t('مع نقطة', 'Follow') : t('كمّلوا مع نقطة', 'Follow Noqta'); h.write($('b-name'), c ? `${t('محطة', 'Stop')} ${c}/${N - 1}: ${h.name(c)}` : h.name(c)); set('b-next', t('تخطّوا هالمحطة', 'Skip this stop')); $('b-next').querySelector('span').textContent = t('تخطّوا', 'Skip'); $('b-next').disabled = st === 'done'; if (door(c)) set('b-next', t('المكان الجاي', 'Next place')); const on_ = st === 'done' && door(c); $('b-walk').hidden = st === 'done' && !on_; if (st === 'done' && more()) $('b-play').querySelector('span').textContent = t('شوفوا شو بندرس وشو بنبني', 'See what we study and build'); $('b-play').hidden = st === 'done' && !more();
    $('b-end').textContent = on_ ? t('خلصت جولة الـ Open Day!', 'That was Open Day!') : t('خلصت الجولة كلها. بنستنّاكم!', 'That was the whole tour. See you there!'); $('b-walk').textContent = t('لفّوا بالمبنى', 'Walk around'); $('b-again').textContent = t('الجولة من الأول', 'Start over');
    bars(c, P ? spoken() / P.total : 0);
  };
  $('b-play').onclick = () => st === 'auto' ? pause() : resume(); $('b-next').onclick = next; $('b-again').onclick = start; $('b-walk').onclick = () => { st = 'hand'; phase = 'over'; h.sound(true); h.walk(); draw(); };
  return { start, go(id) { const j = LN.findIndex(l => l.id === id); if (j < 0) return; st = 'auto'; wake(); lead(j, LN[j].c === h.where()[0] && !h.moving() ? 'glide' : 'jump'); }, stroll() { if (st === 'auto') { st = 'hand'; pin = scrollY; } quick(() => { st = 'hand'; phase = 'over'; exp = null; pin = scrollY; h.sound(true); draw(); }); }, pause, resume, next, tick, draw, tell, hand, chapter() { draw(); }, cut,
    get on() { return st !== 'off'; }, get flow() { return st === 'auto' && !!P && !!P.l.flow; }, get resting() { return st === 'auto' && phase === 'rest'; }, get caps() { return talking() ? (now().voice.findLastIndex(k => k[0] <= T)) : -1; }, get run() { return st === 'auto'; }, get done() { return st === 'done'; }, get talking() { return talking(); }, get voice() { return talking() && sounding; }, get lines() { return LN; }, get st() { return st; }, lineAt, get told() { return P && (phase === 'over' || phase === 'rest'); },
    ahead: s => st === 'auto' && P && !h.calm ? clamp(pos(s) - pos(), 0, .2) : 0, get state() { return { on: st !== 'off', st, run: st === 'auto', done: st === 'done', id: P ? P.l.ch : '', line: P ? P.l.id : '', part: P && now().intro ? 'intro' : 'main', mode: phase === 'talk' ? sounding ? 'voice' : 'quiet' : phase, T, k: g }; },
    ended() { if (phase === 'talk' && sounding) { T = now().to; sounding = false; stuck = 0; } }, blocked() { if (talking()) { sounding = false; stuck = 0; } }, // no sound allowed: the caption goes on
    // what her face and hands do right now
    face() { if (!talking()) return null; const q = now(), s = sounding ? h.time() : T, m = q.gest.findLast(k => k[0] <= s + .12) || q.gest[0]; if (sounding && s >= 0) return { mouth: q.track.lip.at(s), energy: q.track.lip.energyAt(s), m }; const i = q.voice.findLastIndex(k => k[0] <= s), end = q.voice[i + 1]?.[0] ?? q.to, u = end - s < .3 ? 0 : clamp((s - (q.voice[i]?.[0] ?? 0)) * 5), o = Math.pow(Math.abs(Math.sin(s * 11.3) * Math.sin(s * 5.1 + 1)), .8) * u; return { mouth: { ...REST, w: .5 - .1 * Math.sin(s * 7), open: o * .42, round: clamp(Math.sin(s * 4.7)) * .5 * u, teeth: .5 * u, tongue: .2 * u, curve: 1 - .6 * u }, energy: .35 + o * .45, m }; },
    caption() { if (!talking()) return null; const q = now(), e = h.en() ? q.eng || q.voice : q.voice, s = (sounding ? h.time() : T) + .08, r = e.findLast(k => k[0] <= s) || e.findLast(k => k[0] <= q.from + .1) || e[0]; return h.en() && !q.eng ? r[2] : r[1]; } };
}
