// The site of BODY JACKPOT: languages, living creatures and a small machine.
(() => {
const $ = (q, at = document) => at.querySelector(q), $$ = (q, at = document) => [...at.querySelectorAll(q)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const IMG = 'sito/img/';
let lang = 'it';
const say = (it, en) => lang === 'en' ? en : it;
const L = pair => lang === 'en' ? pair[1] : pair[0];

// Signs of the game.
const sign = (kind, tint) => {
  const [shape, cut] = BJ.icons[kind];
  return `<svg viewBox="-13 -13 26 26" aria-hidden="true"><path d="${shape}" fill="${tint}" stroke="#150c1f" stroke-width="3" paint-order="stroke" stroke-linejoin="round"/>${cut ? `<path d="${cut}" fill="#150c1f"/>` : ''}</svg>`;
};
$$('[data-icon]').forEach(e => e.innerHTML = sign(e.dataset.icon, '#fff1c9'));

// Creatures: body, numbers and organs as the game gives them.
const KINDS = {U: ['Umanoide', 'Humanoid'], V: ['Volante', 'Flying'], Q: ['Quadrupede', 'Quadruped'], I: ['Insettoide', 'Insectoid'], A: ['Acquatica', 'Aquatic'], M: ['Massa molle', 'Soft mass']};
const ALL = [
  [1014, 'Crispino della Lanterna', 'U', [106, 21, 33, 21], ['FANG_MAW', 'SPRINT_TENDON', 'BONE_PLATE'], '#3f9a5c'],
  [1026, 'Clotilde di Porcellana', 'V', [180, 19, 37, 13], ['PARASITE_HEART', 'VENOM_GLAND', 'CARAPACE'], '#b5533f'],
  [1056, 'Morvena della Pioggia Fine', 'U', [95, 27, 9, 37], ['SPRINT_TENDON', 'SPRINT_TENDON', 'SPRINT_TENDON', 'VENOM_GLAND'], '#b8459c'],
  [1047, 'Morvena di Brina', 'U', [140, 24, 30, 15], ['FANG_MAW', 'SPRINT_TENDON', 'PYRITE_CORE', 'BONE_PLATE'], '#7fae3c'],
  [1018, 'Falco dal Cuore Cucito', 'Q', [125, 16, 41, 19], ['CARAPACE', 'CARAPACE', 'SPRINT_TENDON'], '#4d8fc4'],
  [1022, 'Petronilla delle Radici', 'I', [200, 25, 55, 16], ['BONE_PLATE', 'BONE_PLATE', 'REGEN_SAC', 'SPRINT_TENDON', 'SPORE_HEART'], '#c77a2e'],
  [1012, 'Tisbe dai Denti di Latte', 'A', [163, 25, 25, 18], ['SPORE_HEART', 'SPRINT_TENDON', 'BONE_PLATE'], '#d4577f'],
  [1041, 'Gaspare del Ballo Finito', 'M', [266, 29, 15, 22], ['SPRINT_TENDON', 'FANG_MAW'], '#d9731f']];
const STATS = [['Salute', 'Health', 280, '#5fd08a'], ['Attacco', 'Attack', 32, '#f0647a'], ['Difesa', 'Defence', 60, '#6aa8f0'], ['Velocità', 'Speed', 40, '#ffd45c']];
let shown = 0, ready = false;
const poke = $('#poke'), star = $('#star'), hit = $('#hit');
ALL.forEach((c, i) => {
  const b = document.createElement('button');
  b.type = 'button'; b.style.setProperty('--h', c[5]); b.setAttribute('aria-label', c[1]);
  b.innerHTML = `<img src="${IMG}t${c[0]}.webp" width="150" height="150" alt="" loading="lazy">`;
  b.onclick = () => show(i);
  $('#picker').append(b);
});
function show(i, picture = true) {
  const c = ALL[shown = i];
  $$('#picker button').forEach((b, k) => b.setAttribute('aria-pressed', k === i));
  $('#kind').textContent = L(KINDS[c[2]]);
  $('#cname').textContent = c[1];
  $('#stats').innerHTML = STATS.map((s, k) => `<dt>${say(s[0], s[1])}</dt><dd class="bar"><i style="--v:${c[3][k] / s[2] * 100}%;--c:${s[3]}"></i></dd><dd class="n">${c[3][k]}</dd>`).join('');
  const count = {};
  c[4].forEach(o => count[o] = (count[o] || 0) + 1);
  $('#organs').innerHTML = Object.keys(count).map(o => `<li><img src="${IMG}o_${o.toLowerCase()}.webp" width="38" height="38" alt="">${L(BJ.organs[o])}${count[o] > 1 ? ' ×' + count[o] : ''}</li>`).join('');
  if (!picture) return;
  const from = new Image(), url = `${IMG}c${c[0]}.webp`;
  from.onload = () => {
    if (shown !== i) return;
    poke.classList.remove('acting', 'swap'); void poke.offsetWidth;
    star.style.backgroundImage = `url(${url})`; poke.classList.add('swap');
  };
  from.src = url;
}
poke.onclick = () => {
  if (poke.classList.contains('acting')) return;
  const i = shown, url = `${IMG}a${ALL[i][0]}.webp`, from = new Image();
  from.onload = () => { if (shown === i) { hit.style.backgroundImage = `url(${url})`; poke.classList.add('acting'); } };
  from.src = url;
};
hit.onanimationend = () => poke.classList.remove('acting', 'swap');

// The machine: three reels, hold some, spin the others again once.
const IDS = Object.keys(BJ.organs), pick = () => IDS[Math.random() * IDS.length | 0];
const reels = [], holds = [];
let row = ['FANG_MAW', 'PYRITE_CORE', 'FANG_MAW'], kept = [0, 0, 0], step = 0, busy = false, told = null;
const face = id => `<img src="${IMG}o_${id.toLowerCase()}.webp" alt="" width="160" height="160">`;
for (let k = 0; k < 3; k++) {
  const r = document.createElement('div'); r.className = 'reel'; r.innerHTML = `<div>${face(row[k])}</div>`;
  $('#reels').append(r); reels.push(r);
  const b = document.createElement('button'); b.type = 'button'; b.disabled = true;
  b.onclick = () => { kept[k] = +!kept[k]; labels(); };
  $('#holds').append(b); holds.push(b);
}
const spin = $('#spin'), lever = $('#lever'), host = $('#host'), line = $('#line');
function labels() {
  holds.forEach((b, k) => {
    b.disabled = busy || step !== 1; b.setAttribute('aria-pressed', !!kept[k]);
    b.innerHTML = L(BJ.organs[row[k]]) + (step === 1 ? `<small>${kept[k] ? say('Bloccato', 'Held') : say('Blocca', 'Hold')}</small>` : '');
    reels[k].classList.toggle('kept', step === 1 && !!kept[k]);
  });
  const all = step === 1 && kept.every(Boolean);
  spin.disabled = lever.disabled = busy;
  spin.firstElementChild.textContent = all ? say('Lo tengo così', 'Keep them all') : step === 1 ? say('Rigira gli altri', 'Spin the others') : say('Gira i rulli', 'Spin the reels');
  if (told) line.textContent = L(told);
}
function speak(words, mood) {
  told = words; host.src = `${IMG}host_${mood}.webp`;
  host.classList.remove('nod'); void host.offsetWidth; host.classList.add('nod');
}
function turn(k, id, rounds) {
  const inner = reels[k].firstElementChild, strip = [row[k], ...Array.from({length: rounds}, pick), id];
  inner.innerHTML = strip.map(face).join('');
  row[k] = id;
  const far = inner.lastElementChild.offsetTop - inner.firstElementChild.offsetTop, done = () => { inner.innerHTML = face(id); };
  if (calm) { done(); return Promise.resolve(); }
  return inner.animate([{transform: 'none'}, {transform: `translateY(${-far - 9}px)`, offset: .9}, {transform: `translateY(${-far}px)`}], {duration: 520 + rounds * 62, easing: 'cubic-bezier(.3,.1,.3,1)'}).finished.then(done);
}
async function pull() {
  if (busy) return;
  const again = step === 1, all = again && kept.every(Boolean);
  if (!again) kept = [0, 0, 0];
  busy = true; labels(); lever.classList.add('down'); setTimeout(() => lever.classList.remove('down'), 260);
  if (!all) await Promise.all([0, 1, 2].filter(k => !kept[k]).map((k, n) => turn(k, pick(), 8 + n * 5)));
  busy = false;
  const most = row.reduce((a, b) => row.filter(x => x === b).length > row.filter(x => x === a).length ? b : a);
  const same = row.filter(x => x === most).length;
  const words = BJ.lines[most][Math.random() * 2 | 0];
  if (!again && same < 3) {
    step = 1; kept = row.map(x => same === 2 && x === most ? 1 : 0);
    speak(same === 2 ? ['Una coppia! Prendila, o rigira e cerca il terzo.', 'A pair! Take it, or spin again for the third.'] : words, same === 2 ? 'thrilled' : 'smiling');
  } else {
    step = 2;
    const n = BJ.organs[most];
    speak(same === 3 ? [`Tre ${'volte'} ${n[0]}: organo esaltato! ${words[0]}`, `Three times ${n[1]}: an exalted organ! ${words[1]}`] : same === 2 ? [`${n[0]}, più forte del solito. ${words[0]}`, `${n[1]}, stronger than usual. ${words[1]}`] : words, same > 1 ? 'thrilled' : 'disappointed');
    if (same > 1) { const c = $('.cabinet'); c.classList.remove('win'); void c.offsetWidth; c.classList.add('win'); }
  }
  labels();
}
spin.onclick = lever.onclick = pull;

// Enemies.
$('#foes').innerHTML = BJ.foes.map(f => `<li><img src="${IMG}f_${f[0]}.webp" width="300" height="300" alt="" loading="lazy"><p></p></li>`).join('');

// Languages. The page is written in Italian and carries its English beside it.
const italian = new Map();
const title = document.title, about = $('meta[name=description]').content;
function speakIn(to, keep) {
  lang = to; document.documentElement.lang = to;
  for (const [attr, name] of [['data-en', null], ['data-en-label', 'aria-label'], ['data-en-alt', 'alt']])
    $$(`[${attr}]`).forEach(e => {
      const key = attr, own = italian.get(e) || {}; italian.set(e, own);
      if (!(key in own)) own[key] = name ? e.getAttribute(name) : e.textContent;
      const words = to === 'en' ? e.getAttribute(attr) : own[key];
      name ? e.setAttribute(name, words) : e.textContent = words;
    });
  document.title = to === 'en' ? 'BODY JACKPOT · Build creatures, one organ at a time' : title;
  $('meta[name=description]').content = to === 'en' ? 'Spin the reels, choose the organs, build a creature that never existed and send it to fight. Play at once in the browser, free.' : about;
  $$('[data-lang]').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === to));
  $$('#foes li').forEach((e, i) => e.lastElementChild.textContent = L(BJ.foes[i].slice(1)));
  show(shown, false); labels();
  if (keep) try { localStorage.setItem('site_lang', to); } catch {}
}
let first = /^it/i.test(navigator.language || 'it') ? 'it' : 'en';
try { first = localStorage.getItem('site_lang') || first; } catch {}
speakIn(first);
$$('[data-lang]').forEach(b => b.onclick = () => speakIn(b.dataset.lang, true));

// What is far away is fetched when it comes near, and rests when nobody sees it.
const near = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  const bg = e.target.dataset.bg, small = innerWidth < 700 && e.target.classList.contains('sp');
  e.target.style.backgroundImage = `url(${small ? bg.replace('.webp', '_s.webp') : bg})`; near.unobserve(e.target);
}), {rootMargin: '700px'});
$('.story').dataset.bg = IMG + 'torre.webp'; $('.last').dataset.bg = IMG + 'night.webp';
$$('[data-bg]').forEach(e => near.observe(e));
const seen = new IntersectionObserver(es => es.forEach(e => {
  e.target.classList.toggle('still', !e.isIntersecting);
  if (e.isIntersecting && e.target.id === 'creature' && !ready) { ready = true; show(0); }
  if (e.isIntersecting) $$('.top nav a').forEach(a => a.classList.toggle('here', a.hash === '#' + e.target.id));
}), {rootMargin: '-8% 0px -40%'});
$$('main section').forEach(e => seen.observe(e));
const rise = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in-view'); rise.unobserve(e.target); } }), {rootMargin: '0px 0px -9%'});
$$('.rise').forEach(e => rise.observe(e));

// The fight plays only while it is looked at.
const clip = $('#clip'); let stopped = calm;
new IntersectionObserver(([e]) => { if (e.isIntersecting && !stopped) clip.play().catch(() => {}); else clip.pause(); }, {threshold: .3}).observe(clip);
$('#pause').onclick = () => { stopped = !clip.paused; stopped ? clip.pause() : clip.play(); };
const paint = () => { $('#pause').firstElementChild.innerHTML = sign(clip.paused ? 'slow' : 'pause', '#fff1c9'); };
clip.onplay = clip.onpause = paint; paint();

// Top bar, depth of the opening, way into the game.
const top = $('.top'), hero = $('.hero'), hall = $('.hall'), eye = $('.eye');
const scrolled = () => {
  const y = scrollY;
  top.classList.toggle('solid', y > hero.offsetHeight * .55);
  if (!calm && y < hero.offsetHeight) hall.style.transform = `translateY(${y * .22}px)`;
};
addEventListener('scroll', () => requestAnimationFrame(scrolled), {passive: true}); scrolled();
// The eye of the logo follows who looks at it.
const glance = (x, y) => {
  const a = eye.getBoundingClientRect(), dx = x - a.x - a.width / 2, dy = y - a.y - a.height / 2, far = Math.hypot(dx, dy) || 1, r = Math.min(far / 12, a.width * .16);
  eye.style.setProperty('--lx', dx / far * r); eye.style.setProperty('--ly', dy / far * r);
};
if (!calm) {
  addEventListener('pointermove', e => scrollY < hero.offsetHeight && glance(e.clientX, e.clientY), {passive: true});
  if (!matchMedia('(hover: hover)').matches) setInterval(() => scrollY < hero.offsetHeight && glance(Math.random() * innerWidth, Math.random() * innerHeight), 2300);
}
$$('a.play').forEach(a => a.addEventListener('click', e => {
  if (calm || e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;
  e.preventDefault(); $('#iris').classList.add('shut'); setTimeout(() => location.href = a.href, 430);
}));
// Who reads the page finds the game already fetched, unless it would cost them data.
addEventListener('load', () => setTimeout(() => {
  const net = navigator.connection || {};
  if (net.saveData || net.type === 'cellular' || /2g|3g/.test(net.effectiveType || '')) return;
  for (const f of ['index.js', 'index.wasm', 'index.pck']) {
    const l = document.createElement('link'); l.rel = 'prefetch'; l.href = `gioca/${f}?v=${document.documentElement.dataset.game}`; document.head.append(l);
  }
}, 2500));
addEventListener('pageshow', () => $('#iris').classList.remove('shut'));
})();
