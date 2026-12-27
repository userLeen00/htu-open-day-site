/* Runs right after <body> opens, so the name is the first thing anybody sees. Add data-foot to the script tag for the footer signature. */
(() => {
  const me = document.currentScript, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const o = document.createElement('div'); o.id = 'leen-open'; o.setAttribute('aria-hidden', 'true');
  let i = 0; ['Leen', 'Shannak'].forEach(w => { const d = document.createElement('div'); [...w].forEach(c => { const s = document.createElement('span'); s.textContent = c; s.style.setProperty('--i', i++); d.append(s); }); o.append(d); });
  document.body.prepend(o);
  let gone = false; const close = () => { if (gone) return; gone = true; o.classList.add('off'); setTimeout(() => o.remove(), 800); };
  o.addEventListener('click', close); addEventListener('keydown', close, { once: true }); addEventListener('wheel', close, { once: true, passive: true });
  /* clicking from one page to the next gets the shorter version */
  const inside = document.referrer.startsWith(location.origin + '/') && performance.getEntriesByType('navigation')[0]?.type === 'navigate';
  const go = () => setTimeout(close, inside ? 1500 : 2700); let on = false; const once = () => { if (!on) { on = true; go(); } };
  document.fonts.load("800 40px 'Leen Fraunces'").then(once, once); setTimeout(once, 1500);
  if (me.dataset.foot === undefined) return;
  addEventListener('DOMContentLoaded', () => {
    const f = document.createElement('div'); f.className = 'leen-foot'; f.innerHTML = '<p>Website built by Leen Shannak</p><div aria-hidden="true">Leen Shannak</div>'; document.body.append(f);
    const n = f.lastChild; if (still || !('IntersectionObserver' in window)) return; n.classList.add('wait');
    new IntersectionObserver((es, ob) => { if (es.some(e => e.isIntersecting)) { n.classList.replace('wait', 'in'); ob.disconnect(); } }, { threshold: .08 }).observe(f);
  });
})();
