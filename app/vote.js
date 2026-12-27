// Voice test at the start of the site: Noqta says the same sentence in four recordings, and people choose a number.
// The choices stay in this browser only (localStorage). To take the test off the site, remove the #vote block in index.html.
import { LipSync } from '../noqta3d/lipsync.js';
const KEY = 'htu-noqta-voice', IDS = [1, 2, 3, 4];
const SAYS = [[0, 'مرحبا! يا هلا فيكم!', 'Hello! Welcome!'], ['أنا', 'أنا نُقطة.', "I'm Noqta."], ['بِدّي', 'بِدّي آخدكم بجولة، وكل إشي هون بتجرّبوه بإيدكم.', "I'll take you on a tour, and you can try everything here yourselves."], ['وهلأ،', 'وهلأ، دوركم!', "And now, it's your turn!"]];
const MOVES = [[0, 'wave', 'rest', 1], ['أنا', 'self', 'rest', 0], ['بِدّي', 'beckon', 'rest'], ['وكل', 'open', 'open'], ['وهلأ،', 'point', 'open'], ['دوركم!', 'up', 'up', 1]];
export function vote({ play, hush, english }) {
  const box = document.getElementById('vote'); if (!box) return null;
  const nums = [...box.querySelectorAll('[data-v]')], pick = box.querySelector('#v-pick'), res = box.querySelector('#v-res'), msg = box.querySelector('#v-msg'), tracks = {};
  let on = 0, now = 0, shown = false; const read = () => { try { const v = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(v) ? v.filter(n => IDS.includes(n)) : []; } catch { return []; } }, write = v => { try { localStorage.setItem(KEY, JSON.stringify(v)); return true; } catch { return false; } };
  for (const n of IDS) fetch(`noqta3d/lipsync/noqta-voice-${n}.json`).then(r => r.json()).then(d => { const at = k => k === 0 ? 0 : d.words.find(w => w[0] === k)[1], set = a => a.map(([k, ...r]) => [at(k), ...r]); tracks[n] = { src: `assets/audio/noqta-voice-${n}.mp3`, lip: new LipSync(d), voice: set(SAYS), gest: set(MOVES) }; });
  const tally = () => { const v = read(), en = english(); if (!v.length) return en ? 'No one has chosen yet.' : 'لسا ما حدا اختار.'; return IDS.map(n => en ? `Voice ${n}: ${v.filter(x => x === n).length}` : `صوت ${n}: ${v.filter(x => x === n).length}`).join(en ? ' | ' : ' | '); };
  const draw = () => { const en = english(); nums.forEach(b => { const n = +b.dataset.v; b.classList.toggle('on', n === on); b.classList.toggle('play', n === now); b.setAttribute('aria-pressed', n === on); b.setAttribute('aria-label', en ? `Listen to voice ${n}` : `اسمعوا صوت ${n}`); }); pick.disabled = !on; pick.textContent = on ? (en ? `Choose voice ${on}` : `بختار صوت ${on}`) : (en ? 'Listen first' : 'اسمعوا أول'); res.textContent = shown ? (en ? 'Hide result' : 'خبّوا النتيجة') : (en ? 'Result' : 'النتيجة'); box.querySelector('#v-zero').hidden = !(shown && read().length); if (shown) msg.textContent = tally(); };
  nums.forEach(b => b.onclick = () => { const n = +b.dataset.v; if (now === n) return hush(); if (!tracks[n]) return; on = n; shown = false; msg.textContent = ''; play(tracks[n]); now = n; draw(); });
  pick.onclick = () => { if (!on) return; const n = on, en = english(), ok = write([...read(), n]); hush(); on = 0; shown = false; draw(); msg.textContent = ok ? (en ? `Thank you! You chose voice ${n}.` : `شكراً! اخترتوا صوت ${n}.`) : (en ? 'This browser did not save the choice.' : 'المتصفّح ما حفظ الاختيار.'); };
  res.onclick = () => { shown = !shown; msg.textContent = ''; draw(); };
  box.querySelector('#v-zero').onclick = () => { write([]); draw(); };
  draw(); return { stop() { now = 0; draw(); }, lang() { msg.textContent = ''; draw(); } };
}
