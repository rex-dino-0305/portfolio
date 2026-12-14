// ===== 픽셀 게임 UI 연출 =====
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- 픽셀 캐릭터 ----------
const HERO = [
  '....kkkkkk....',
  '...khhhhhhk...',
  '..khHHhhhhhk..',
  '..khhhhhhhhk..',
  '..khsssssshk..',
  '..ksessssesk..',
  '..kssssssssk..',
  '...kssRRssk...',
  '....kkkkkk....',
  '...kyyyyyyk...',
  '..kyyYyyYyyk..',
  '..ksyyyyyysk..',
  '...kYyyyyYk...',
  '...kppkkppk...',
  '...kpk..kpk...',
  '..kbbk..kbbk..'
];
const PAL = { k: '#2A1A0C', h: '#6B3A1E', H: '#9A5A2C', s: '#F2C9A0', e: '#2A1A0C', R: '#D9786A', y: '#FFC23A', Y: '#C98A12', p: '#3B2A20', b: '#1E140E' };
function sprite() {
  let r = '';
  HERO.forEach((row, y) => [...row].forEach((c, x) => { if (PAL[c]) r += `<rect x="${x}" y="${y}" width="1" height="1" fill="${PAL[c]}"/>`; }));
  return `<svg viewBox="0 0 14 16" shape-rendering="crispEdges" xmlns="http://www.w3.org/2000/svg">${r}</svg>`;
}
$$('[data-sprite]').forEach(el => el.innerHTML = sprite());

// ---------- 별 ----------
const stars = $('.stars');
for (let i = 0; i < 46; i++) {
  const s = document.createElement('i');
  s.style.left = Math.random() * 100 + '%'; s.style.top = Math.random() * 100 + '%';
  s.style.animationDelay = (Math.random() * 2).toFixed(2) + 's';
  if (Math.random() < .3) { s.style.width = s.style.height = '2px'; }
  stars.appendChild(s);
}

// ---------- 8비트 소리 (기본 꺼짐) ----------
let snd = false, ac;
function beep(f = 660, d = .08, type = 'square', when = 0) {
  if (!snd) return;
  ac = ac || new (window.AudioContext || window.webkitAudioContext)();
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.value = f; g.gain.value = .05;
  o.connect(g); g.connect(ac.destination);
  const t = ac.currentTime + when;
  o.start(t); g.gain.setValueAtTime(.05, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.stop(t + d + .02);
}
const jingle = notes => notes.forEach((f, i) => beep(f, .1, 'square', i * .09));
$('#snd').addEventListener('click', e => {
  snd = !snd; e.currentTarget.setAttribute('aria-pressed', snd); e.currentTarget.textContent = snd ? '♪ ON' : '♪ OFF';
  jingle([523, 659, 784]);
});

// ---------- 업적 · 골드 ----------
const ACH = {
  start: '게임 시작', sena: '세나 리포트 열람', slider: '전후 비교 완료', pdf: '공략집 열람', zoom: '자세히 들여다보기',
  grid: '데이터 검증자', inv: '인벤토리 탐색가', jump: '점프 발견', clear: '엔딩 도달', konami: '숨겨진 업적'
};
const got = new Set();
let gold = 0;
const goldEl = $('#gold');
function addGold(n) {
  const from = gold, to = gold + n; gold = to;
  const t0 = performance.now();
  const step = t => { const k = Math.min(1, (t - t0) / 500); goldEl.textContent = Math.round(from + (to - from) * k).toLocaleString(); if (k < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
  const g = goldEl.parentElement; g.classList.remove('bump'); void g.offsetWidth; g.classList.add('bump');
}
function toast(title, sub) {
  const t = document.createElement('div'); t.className = 'toast';
  t.innerHTML = `<small>${sub}</small>${title}`;
  $('#toasts').appendChild(t); setTimeout(() => t.remove(), 3300);
}
function unlock(id) {
  if (got.has(id) || !ACH[id]) return;
  got.add(id); addGold(100);
  toast(ACH[id], `업적 달성 · +100 G   (${got.size}/${Object.keys(ACH).length})`);
  $('#acount').textContent = `${got.size}/${Object.keys(ACH).length}`;
  jingle([784, 988, 1319]);
}
$('#acount').textContent = `0/${Object.keys(ACH).length}`;
$$('[data-ach]').forEach(a => a.addEventListener('click', () => unlock(a.dataset.ach)));

// ---------- 시작 ----------
let started = false;
function start(target) {
  if (!started) { started = true; document.body.classList.add('started'); document.body.classList.remove('booting'); unlock('start'); }
  if (target) show(target);
}
const menu = $$('.mi'); let sel = 0; menu[0].classList.add('sel');
menu.forEach((m, i) => m.addEventListener('mouseenter', () => { menu[sel].classList.remove('sel'); sel = i; m.classList.add('sel'); beep(440, .04); }));
$$('[data-start]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); beep(880, .1); start(a.getAttribute('href')); }));
document.addEventListener('keydown', e => {
  if (started || e.target.closest?.('input,textarea')) return;
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault(); menu[sel].classList.remove('sel');
    sel = (sel + (e.key === 'ArrowDown' ? 1 : menu.length - 1)) % menu.length;
    menu[sel].classList.add('sel'); menu[sel].focus(); beep(440, .04);
  } else if (e.key === 'Enter' && !e.target.closest('a,button')) { e.preventDefault(); menu[sel].click(); }
});
// 스크롤로 내려가도 게임이 시작된다
// 타이틀에서 휠을 내리면 새 게임으로 들어간다
$('#start').addEventListener('wheel', e => { if (e.deltaY > 30 && $('#start').classList.contains('on')) start('#fit'); }, { passive: true });

// 점프: 게임에는 없지만 여기서는 된다
$('.hero-sprite').addEventListener('click', e => {
  const s = e.currentTarget; s.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-34px)' }, { transform: 'translateY(0)' }], { duration: 420, easing: 'steps(6)' });
  beep(523, .06); beep(1046, .1, 'square', .06);
  if (!got.has('jump')) toast('여기서는 점프가 됩니다', '「아이테리아」에서는 기획 의도로 뺐습니다');
  unlock('jump');
});
$('.hero-sprite').title = '눌러 보세요';
$('.hero-sprite').style.cursor = 'pointer';

// ---------- 대사창 타자 효과 ----------
const typeIO = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  typeIO.unobserve(e.target); typeIt(e.target);
}), { threshold: .5 });
function typeIt(el) {
  const full = el.textContent.trim();
  if (reduce) return;
  el.setAttribute('aria-label', full);
  el.textContent = ''; let i = 0, done = false;
  const box = el.closest('.dlg');
  const finish = () => { done = true; el.textContent = full; };
  box?.addEventListener('click', finish, { once: true });
  const tick = () => {
    if (done) return;
    i += 1; el.textContent = full.slice(0, i);
    if (i % 3 === 0) beep(330 + (i % 5) * 40, .02);
    if (i < full.length) setTimeout(tick, 16); else done = true;
  };
  tick();
}
$$('[data-type]').forEach(el => typeIO.observe(el));

// ---------- 스크롤: EXP · 레벨 · 퀘스트 · 메뉴 ----------
const xpFill = $('#xpfill'), xpTxt = $('#xptxt');
const secs = $$('main section.sec');
const links = $$('.hud-nav a');
const qItems = $$('.quest li');
let lv = 1;
function setXP(idx) {
  const p = idx / (SCREENS.length - 1);
  xpFill.style.width = (p * 100).toFixed(1) + '%';
  xpTxt.textContent = Math.round(p * 100) + '%';
}
function bossHP() {
  const ab = $('#abrel'), max = ab.scrollHeight - ab.clientHeight;
  const k = max > 0 ? Math.min(1, ab.scrollTop / max) : 1;
  $('#bosshp').style.width = ((1 - k) * 100).toFixed(0) + '%';
}
$('#abrel').addEventListener('scroll', bossHP, { passive: true });

const lvBox = $('#lvup');
function arrive(sec) {
  const id = sec.id;
  links.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + id));
  qItems.forEach(q => q.classList.toggle('cur', q.dataset.q === id && !q.classList.contains('done')));
  const n = +sec.dataset.lv;
  if (n > lv && started) {
    lv = n; $('#lv').textContent = lv;
    lvBox.querySelector('span').textContent = `LV.${lv} · ${sec.dataset.name}`;
    lvBox.classList.remove('go'); void lvBox.offsetWidth; lvBox.classList.add('go');
    jingle([523, 659, 784, 1046]);
  }
  const q = qItems.find(q => q.dataset.q === id);
  if (q && !q.classList.contains('done') && started) {
    setTimeout(() => {
      q.classList.add('done'); q.classList.remove('cur');
      $('#qcount').textContent = `${qItems.filter(x => x.classList.contains('done')).length}/${qItems.length}`;
    }, 1400);
  }
}

// ---------- 화면 전환 ----------
document.documentElement.classList.add('screen');
const SCREENS = [$('#start'), ...secs];
let curIdx = 0;
const wipe = document.createElement('div'); wipe.className = 'wipe'; wipe.setAttribute('aria-hidden', 'true');
wipe.innerHTML = '<i></i>'.repeat(12) + '<b></b>';
document.body.appendChild(wipe);
$('#about').appendChild($('.foot'));
const hint = document.createElement('p'); hint.className = 'stage-hint';
hint.textContent = '숫자 0~7 · 스테이지 이동   |   PgUp / PgDn · 이전 / 다음';
document.body.appendChild(hint);
secs.forEach((s, i) => {
  const nav = document.createElement('div'); nav.className = 'stage-nav';
  const prev = i === 0 ? '타이틀' : secs[i - 1].dataset.name, next = secs[i + 1]?.dataset.name;
  nav.innerHTML = `<button type="button" class="pbtn" data-go="${i}">◀ ${prev}</button><span class="sn-pos">STAGE ${String(i + 1).padStart(2, '0')} / ${String(secs.length).padStart(2, '0')}</span>` +
    `<button type="button" class="pbtn" data-go="${i + 2}" ${next ? '' : 'disabled'}>${next ? next + ' ▶' : ''}</button>`;
  s.appendChild(nav);
});
$$('[data-go]').forEach(b => b.addEventListener('click', () => go(+b.dataset.go)));
function go(idx) { if (idx >= 0 && idx < SCREENS.length) show('#' + SCREENS[idx].id); }
function show(target) {
  const next = typeof target === 'string' ? $(target) : target;
  const idx = SCREENS.indexOf(next);
  if (idx < 0) return;
  if (idx === curIdx && next.classList.contains('on')) { next.scrollTo({ top: 0 }); return; }
  const back = idx < curIdx, prevEl = SCREENS[curIdx];
  const swap = () => {
    prevEl.classList.remove('on', 'enter');
    next.classList.add('on'); next.scrollTop = 0;
    next.style.setProperty('--dx', back ? '-40px' : '40px');
    next.classList.remove('enter'); void next.offsetWidth; next.classList.add('enter');
    curIdx = idx; setXP(idx);
    history.replaceState(null, '', idx ? '#' + next.id : location.pathname);
    if (next.classList.contains('sec')) arrive(next); else links.forEach(a => a.classList.remove('on'));
    if (next.id === 'abrel') bossHP();
  };
  if (reduce || prevEl === next) { swap(); return; }
  wipe.querySelector('b').textContent = idx ? `STAGE ${String(idx).padStart(2, '0')} · ${next.dataset.name}` : 'TITLE';
  wipe.classList.remove('go'); void wipe.offsetWidth; wipe.classList.add('go');
  beep(back ? 392 : 523, .06); beep(back ? 330 : 784, .08, 'square', .08);
  setTimeout(swap, 260);
}
$('#start').classList.add('on'); setXP(0);
// 페이지 안의 # 링크는 모두 화면 전환으로
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]');
  if (!a || a.hasAttribute('data-start')) return;
  e.preventDefault();
  const h = a.getAttribute('href');
  if (h === '#top' || h === '#start') { show('#start'); return; }
  if (!started) start(h); else show(h);
});
document.addEventListener('keydown', e => {
  if (!started || !lb.hidden || e.target.closest?.('input,textarea') || e.altKey || e.ctrlKey || e.metaKey) return;
  if (/^[0-7]$/.test(e.key)) { e.preventDefault(); go(+e.key); }
  else if (e.key === 'PageDown') { e.preventDefault(); go(curIdx + 1); }
  else if (e.key === 'PageUp') { e.preventDefault(); go(curIdx - 1); }
});
// 주소에 스테이지가 있으면 그 화면으로 바로
if (location.hash && SCREENS.some(s => '#' + s.id === location.hash)) setTimeout(() => start(location.hash), 0);

$('#qbtn').addEventListener('click', e => {
  const o = document.body.classList.toggle('q-open'); e.currentTarget.setAttribute('aria-expanded', o);
});

// ---------- 전후 비교 슬라이더 ----------
const cmp = $('#compare');
if (cmp) {
  const r = cmp.querySelector('input'), b = cmp.querySelector('.c-before');
  let moved = 0;
  const set = () => { b.style.clipPath = `inset(0 ${100 - r.value}% 0 0)`; cmp.style.setProperty('--x', r.value + '%'); };
  r.addEventListener('input', () => { set(); if (++moved > 6) unlock('slider'); }); set();
}

// ---------- 이미지 크게 보기 ----------
const lb = $('#lb'), lbImg = lb.querySelector('img');
$$('.zoom img, .strip img').forEach(img => {
  img.tabIndex = 0;
  const open = () => { lbImg.src = img.src; lbImg.alt = img.alt; lb.hidden = false; lb.querySelector('button').focus(); beep(660, .05); unlock('zoom'); };
  img.addEventListener('click', open);
  img.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
});
lb.addEventListener('click', () => { lb.hidden = true; });
document.addEventListener('keydown', e => { if (e.key === 'Escape') lb.hidden = true; });

// ---------- 미니게임: 거래 300건 ----------
const gg = $('#gg'), ggOut = $('#ggout'), ggBtn = $('#ggbtn');
for (let i = 0; i < 300; i++) gg.appendChild(document.createElement('i'));
const cells = $$('i', gg);
let running = false;
ggBtn.addEventListener('click', () => {
  if (running) return; running = true;
  cells.forEach(c => c.classList.remove('bad'));
  const order = cells.map((_, i) => i).sort(() => Math.random() - .5).slice(0, 289);
  let n = 0; ggBtn.disabled = true;
  const step = () => {
    for (let k = 0; k < 7 && n < 289; k++, n++) cells[order[n]].classList.add('bad');
    ggOut.innerHTML = `계좌 개설 <b>전</b> 거래 <b>${n}</b> / 300`;
    if (n % 21 === 0) beep(200 + n, .03);
    if (n < 289) setTimeout(step, reduce ? 0 : 28);
    else {
      ggOut.innerHTML = `<b>289 / 300</b> 거래가 계좌를 만들기 전에 일어났습니다. 그래서 분석을 멈추고 "데이터가 말이 되는가"를 발표 주제로 바꿨습니다.`;
      ggBtn.disabled = false; ggBtn.textContent = '▶ 다시'; running = false;
      document.querySelector('.grid-game').animate([{ transform: 'translateX(-4px)' }, { transform: 'translateX(4px)' }, { transform: 'none' }], { duration: 240, easing: 'steps(4)' });
      jingle([392, 330, 262]); unlock('grid');
    }
  };
  step();
});

// ---------- 인벤토리 ----------
const seen = new Set();
$$('.slot[data-g]').forEach(s => s.addEventListener('click', () => {
  $$('.slot[data-g]').forEach(x => x.setAttribute('aria-selected', x === s));
  $$('.tips .tip').forEach(t => t.hidden = t.id !== 'g-' + s.dataset.g);
  beep(587, .05); seen.add(s.dataset.g); if (seen.size >= 3) unlock('inv');
}));

// ---------- 엔딩: CONTINUE 카운트다운 ----------
let cdDone = false;
new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting || cdDone) return; cdDone = true; unlock('clear');
  let n = 10; const cd = $('#cd');
  const t = setInterval(() => { n--; cd.textContent = n; beep(n ? 440 : 880, .06); if (n <= 0) { clearInterval(t); cd.textContent = '면접에서 이어서!'; } }, 700);
}), { threshold: .6 }).observe($('#clear'));

// ---------- 숨겨진 업적 ----------
const KC = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
let kc = 0;
document.addEventListener('keydown', e => {
  kc = (e.key.toLowerCase() === KC[kc].toLowerCase()) ? kc + 1 : (e.key === KC[0] ? 1 : 0);
  if (kc === KC.length) { kc = 0; document.body.classList.toggle('konami'); unlock('konami'); jingle([659, 784, 1046, 1318, 1568]); }
});

// ---------- 등장 연출 ----------
if (!reduce) {
  const rv = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); rv.unobserve(e.target); } }), { threshold: .1 });
  $$('.sec > *').forEach(el => { el.classList.add('rv'); rv.observe(el); });
}

// ---------- 세나 리포트 뷰어 ----------
const sv = $('#sv');
if (sv) {
  const caps = JSON.parse(sv.dataset.caps), img = $('#svimg'), cap = $('#svcap'), num = $('#svn');
  const th = $$('.sv-t', sv); let cur = 0; const seenP = new Set([0]);
  const pad = n => String(n).padStart(2, '0');
  const go = i => {
    cur = (i + caps.length) % caps.length;
    img.src = `img/sena_p${pad(cur + 1)}.jpg`; img.alt = caps[cur];
    cap.textContent = caps[cur]; num.textContent = `${pad(cur + 1)} / ${caps.length}`;
    th.forEach((t, k) => t.setAttribute('aria-current', k === cur));
    beep(587, .04); seenP.add(cur); if (seenP.size >= 6) unlock('sena');
  };
  th.forEach(t => t.addEventListener('click', () => go(+t.dataset.i)));
  $('#svprev').addEventListener('click', () => go(cur - 1));
  $('#svnext').addEventListener('click', () => go(cur + 1));
  document.addEventListener('keydown', e => {
    if (!started || !lb.hidden || e.target.closest?.('input,textarea')) return;
    if (!$('#sena').classList.contains('on')) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); go(cur + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(cur - 1); }
  });
  img.addEventListener('click', () => { lbImg.src = img.src; lbImg.alt = img.alt; lb.hidden = false; lb.querySelector('button').focus(); unlock('zoom'); });
  th[0].setAttribute('aria-current', 'true');
}
