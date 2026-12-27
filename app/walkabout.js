// The visitor's side of the Open Day: four arrows that move Noqta (on the screen and on the keyboard), the row of places, and the sample ticket.
// It builds its own page elements. The 3D place is reached only through X.map.
const TX = {
  app: ['تطبيق بلادور', 'Balador app'], sample: ['تذكرة تجريبية', 'Sample ticket'], turn: ['دوركم', 'Your turn'], why: ['بدل ما تستنوا عالباب، خدوا دوركم من التطبيق.', 'No waiting at the door: take your turn in the app.'],
  guided: ['مشّينا يا نقطة', 'Show us around, Noqta'], lead: ['حرّكوا نقطة بالأسهم', 'Move Noqta with the arrows'],
  up: ['قدّام', 'Forward'], down: ['ورا', 'Back'], left: ['شمال', 'Left'], right: ['يمين', 'Right'], done: ['خلصنا لفّ', 'Done walking'], places: ['الأماكن', 'Places']
};
const PLACES = [['gate', 'Entrance'], ['soft', 'Soft Area'], ['eng', 'Engineering'], ['sci', 'Computing'], ['students', 'Students & Clubs'], ['theater', 'Theater'], ['wc', 'Restrooms'], ['astrolabe', 'Astrolabe'], ['lounge', 'Back lounge']];
const NUM = 27, STICK = 56, AGAIN = 20; // ticket number, stick reach in pixels, seconds away before a place speaks again
const svg = d => `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="${d}"/></svg>`, KEYS = [['ArrowUp', 'up', 'M12 5l9 12H3z'], ['ArrowLeft', 'left', 'M5 12l12-9v18z'], ['ArrowDown', 'down', 'M12 19L3 7h18z'], ['ArrowRight', 'right', 'M19 12L7 21V3z']];
const MOVE = { ArrowUp: [0, 1], KeyW: [0, 1], ArrowDown: [0, -1], KeyS: [0, -1], ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0] };

export function walkabout({ X, en, phone, sfx, onGuided, onFree, onExit, say, talking, cut }) {
  const T = k => TX[k][en() ? 1 : 0], play = (n, g = .6, o) => { try { sfx && sfx.play(n, { gain: g, ...o }); } catch { /* sound is never needed */ } }, calm = matchMedia('(prefers-reduced-motion:reduce)').matches, isPhone = () => typeof phone === 'function' ? phone() : phone ?? X.phone;
  const mk = (cls, tag = 'div') => { const d = document.createElement(tag); d.className = cls; d.hidden = true; document.body.appendChild(d); return d; }, card = mk('wa-ask'), pad = mk('wa-pad'), ui = mk('wa-ui'), root = document.documentElement;
  card.setAttribute('role', 'dialog'); pad.innerHTML = '<i class="wa-stick"><b></b></i>'; pad.setAttribute('aria-hidden', 'true'); const stick = pad.firstChild, knob = stick.firstChild;
  let on = false, walking = false, touch = matchMedia('(pointer:coarse)').matches, tear = 0, last = '', nearT = 0, gone = 0, spoke = '', onChip = null, pick = false; const down = new Set(), away = {};

  /* ---- the sample ticket: it prints when he talks about the turn, and tears off by itself ---- */
  const hide = () => { clearTimeout(tear); tear = 0; card.hidden = true; card.classList.remove('torn'); root.classList.remove('wa-asking'); };
  const ticket = () => { hide(); card.setAttribute('role', 'img'); card.setAttribute('aria-label', T('app')); card.innerHTML = `<div class="wa-tick"><div class="wa-top pix"><small>${T('sample')}</small><h2>${T('app')}</h2></div><div class="wa-stub pix"><span>${T('turn')}</span><strong>${NUM}</strong><p>${T('why')}</p></div></div>`; card.hidden = false; root.classList.add('wa-asking'); play('tick', .5);
    tear = setTimeout(() => { play('snap', .6); card.classList.add('torn'); tear = setTimeout(hide, calm ? 0 : 620); }, 3600); };

  /* ---- arrows, places and buttons ---- */
  const draw = () => { ui.innerHTML = `<div class="wa-bar"${walking ? '' : ' hidden'}><nav class="wa-chips pix" aria-label="${T('places')}">${PLACES.map(([id, n]) => `<button type="button" data-p="${id}" lang="en" dir="ltr">${n}</button>`).join('')}</nav><button type="button" class="btn k pix wa-done">${T('done')}</button></div>
    <div class="wa-keys"><button type="button" class="btn pix wa-guide${pick ? ' fill' : ''}"${walking || pick ? '' : ' hidden'}><span>${T('guided')}</span></button><div class="wa-arrows" dir="ltr" role="group" aria-label="${T('lead')}">${KEYS.map(([c, k, d]) => `<button type="button" class="pix k-${k}" data-k="${c}" aria-label="${T(k)}">${svg(d)}</button>`).join('')}</div><p class="pix">${T('lead')}</p></div>`; onChip = null; mark(last, true); place(); lit(); };
  const place = () => { const h = document.querySelector('header'); ui.style.setProperty('--top', Math.round((h ? h.getBoundingClientRect().bottom : 62) + 2) + 'px'); }; // the row of places sits right under the page header
  const lit = () => ui.querySelectorAll('[data-k]').forEach(b => { const m = MOVE[b.dataset.k]; b.classList.toggle('on', [...down].some(k => MOVE[k][0] === m[0] && MOVE[k][1] === m[1])); });
  const mark = (id, quiet) => { onChip && onChip.removeAttribute('aria-current'); onChip = id ? ui.querySelector(`[data-p="${id}"]`) : null; if (!onChip) return; onChip.setAttribute('aria-current', 'true'); const c = onChip.parentNode; if (!quiet && c.scrollWidth > c.clientWidth + 2) { const a = c.getBoundingClientRect(), b = onChip.getBoundingClientRect(); c.scrollBy({ left: b.left + b.width / 2 - a.left - a.width / 2, behavior: calm ? 'auto' : 'smooth' }); } };
  const press = c => { down.add(c); lit(); if (!walking) { start(); onFree && onFree(); } }, let_ = c => { down.delete(c); lit(); };
  const exit = () => { play('pop'); stop(); onExit && onExit(); }, guided = () => { play('pop'); pick = false; stop(); draw(); onGuided && onGuided(); };
  ui.addEventListener('pointerdown', e => { const b = e.target.closest('[data-k]'); if (!b || e.button > 0) return; e.preventDefault(); const c = b.dataset.k; press(c); const up = () => { let_(c); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); }; addEventListener('pointerup', up); addEventListener('pointercancel', up); });
  ui.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.k) { if (!e.detail) { press(b.dataset.k); setTimeout(() => let_(b.dataset.k), 450); } } else if (b.dataset.p) { if (talking()) cut(); if (X.map.goTo(b.dataset.p)) play('pop', .5); } else if (b.classList.contains('wa-done')) exit(); else if (b.classList.contains('wa-guide')) guided(); });
  ui.addEventListener('animationend', e => { if (e.animationName === 'wa-fill' && pick) guided(); }); // nobody chose: he goes on showing them around
  const choose = v => { if (pick === v) return; pick = v; if (on) draw(); };

  const key = e => { if (e.metaKey || e.ctrlKey || e.altKey) return; if (e.code === 'Escape' && e.type === 'keydown' && walking) { e.preventDefault(); e.stopPropagation(); return exit(); } if (!MOVE[e.code]) return; e.preventDefault(); e.stopPropagation(); if (e.type === 'keyup') let_(e.code); else if (!down.has(e.code)) press(e.code); };
  const noScroll = e => { if (walking && drag && e.cancelable) e.preventDefault(); }, blur = () => { down.clear(); lit(); lift(); };
  let pid = -1, sx = 0, sy = 0, vx = 0, vy = 0, st = 0, drag = false; const lift = () => { pid = -1; vx = vy = 0; drag = false; stick.classList.remove('on'); };
  pad.addEventListener('pointerdown', e => { if (pid >= 0 || e.button > 0) return; pid = e.pointerId; sx = e.clientX; sy = e.clientY; st = performance.now(); drag = false; try { pad.setPointerCapture(pid); } catch { /* the finger is already up */ } });
  pad.addEventListener('pointermove', e => { if (e.pointerId !== pid || e.pointerType === 'mouse') return; let x = e.clientX - sx, y = e.clientY - sy; const l = Math.hypot(x, y); if (!drag) { if (l < 9) return; drag = true; stick.style.transform = `translate(${sx}px,${sy}px)`; stick.classList.add('on'); } if (l > STICK) { x *= STICK / l; y *= STICK / l; } vx = x / STICK; vy = -y / STICK; knob.style.transform = `translate(${x}px,${y}px)`; });
  pad.addEventListener('pointerup', e => { if (e.pointerId !== pid) return; const quick = !drag && performance.now() - st < 600; lift(); if (quick && X.map.tap(e.clientX, e.clientY)) play('tick', .5); }); pad.addEventListener('pointercancel', e => { if (e.pointerId === pid) lift(); });
  const ears = f => { window[f]('keydown', key, true); window[f]('keyup', key, true); window[f]('touchmove', noScroll, { passive: false }); window[f]('blur', blur); window[f]('resize', place); };

  function enter() { if (on) return; on = true; last = spoke = ''; pick = false; draw(); ui.hidden = false; ears('addEventListener'); }
  function leave() { if (!on) return; stop(); on = pick = false; hide(); ears('removeEventListener'); ui.hidden = true; }
  function start() { if (walking) return; enter(); hide(); walking = true; pick = false; last = spoke = ''; nearT = 0; for (const k in away) delete away[k]; pad.hidden = false; root.classList.add('wa-on'); X.map.free(true); draw(); }
  function stop() { if (!walking) return; walking = false; down.clear(); lift(); X.map.move(0, 0); X.map.free(false); pad.hidden = true; root.classList.remove('wa-on'); draw(); }
  function tick(dt) { if (!walking) return; let x = vx, z = vy; for (const k of down) { x += MOVE[k][0]; z += MOVE[k][1]; }
    if ((x || z) && talking()) { if (cut() < .6 && spoke) { away[spoke] = 1e9; gone = 1e9; spoke = ''; } nearT = 0; X.map.move(0, 0); return; } // first he stops talking, then he walks
    X.map.move(Math.max(-1, Math.min(1, x)), Math.max(-1, Math.min(1, z)));
    for (const k in away) away[k] += dt; const n = X.map.near(); if (n !== last) { last = n; nearT = 0; spoke = ''; gone = n ? away[n] ?? 1e9 : 0; mark(n); } else if (n) { nearT = X.map.idle() ? nearT + dt : 0; if (nearT > .3 && spoke !== n && !talking()) { spoke = n; if (gone > AGAIN) say && say(n); } if (spoke === n) away[n] = 0; } }
  const lang = () => { if (on) draw(); if (!card.hidden) hide(); };
  return { ticket, choose, hide, lang, tick, enter, leave, start, stop, get walking() { return walking; }, get on() { return on; } };
}
