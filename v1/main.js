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
  $('#toasts').appendChild(t); setTimeout(() => t.remove(), 2200);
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
  else if (e.key === 'PageDown' || e.key === 'ArrowRight' || e.key === ' ') { e.preventDefault(); start('#fit'); }
});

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
    i += 4; el.textContent = full.slice(0, i);
    if (i % 12 === 0) beep(330 + (i % 5) * 40, .02);
    if (i < full.length) setTimeout(tick, 10); else { done = true; el.textContent = full; }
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
  const ab = $('#abrel'), n = ab._pages ? ab._pages.length : 1;
  const k = n > 1 ? ab._pg / (n - 1) : 1;
  $('#bosshp').style.width = ((1 - k) * 100).toFixed(0) + '%';
}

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

// ---------- 화면 전환: 스테이지는 화면 크기의 장으로 나뉘고, 스크롤 대신 장을 넘긴다 ----------
document.documentElement.classList.add('screen');
const SCREENS = [$('#start'), ...secs];
let curIdx = 0;
const PAGED = () => innerWidth > 700 && innerHeight > 480;
const wipe = document.createElement('div'); wipe.className = 'wipe'; wipe.setAttribute('aria-hidden', 'true');
wipe.innerHTML = '<i></i>'.repeat(12) + '<b></b>';
document.body.appendChild(wipe);
$('#about').appendChild($('.foot'));
const pad2 = n => String(n).padStart(2, '0');
secs.forEach((s, i) => {
  const w = document.createElement('div'); w.className = 'scr-in';
  while (s.firstChild) w.appendChild(s.firstChild);
  s.appendChild(w); s._w = w; s._pg = 0; s._pages = [[...w.children]];
  const nav = document.createElement('div'); nav.className = 'stage-nav';
  nav.innerHTML = `<button type="button" class="pbtn" data-step="-1">◀ 이전</button>` +
    `<span class="sn-pos">STAGE ${pad2(i + 1)} · ${s.dataset.name} <b class="sn-pg"></b><span class="sn-dots"></span></span>` +
    `<button type="button" class="pbtn" data-step="1">다음 ▶</button>`;
  s.appendChild(nav); s._nav = nav;
});
$$('[data-step]').forEach(b => b.addEventListener('click', () => step(+b.dataset.step)));

// 장 구성: 화면 크기와 무관하게 고정 (머리말 다음 블록 수, 장 이름)
const PAGES = {
  fit: [[1, '공고 요건 대응표']],
  sena: [[3, '플레이 기록 · 리뷰 분석 결과'], [1, '직접 플레이 화면 10장'], [2, '개선안 3개 · 경쟁작 비교'], [2, '리포트 22쪽 뷰어']],
  aitheria: [[3, '프로젝트 요약 · 테스터'], [2, '패치노트 v0.1 → v1.0'], [2, '테스트 전후 비교'], [4, '화면 · 경제 규칙']],
  abrel: [[2, '공략 요약 · 패턴'], [2, '역기획서 미리보기']],
  data: [[2, '289 / 300 미니게임 · 넷마블에서는'], [1, '검증 사례 4건']],
  player: [[2, '게임 인벤토리']],
  about: [[1, '캐릭터 정보'], [2, '엔딩']]
};
const outerH = el => { const cs = getComputedStyle(el); return el.offsetHeight + parseFloat(cs.marginTop) + parseFloat(cs.marginBottom); };
const availH = s => { const cs = getComputedStyle(s); return s.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom); };
function paginate(s) {
  const w = s._w, kids = [...w.children];
  kids.forEach(k => k.classList.remove('pg-off')); w.style.transform = '';
  if (!PAGED()) { s._pages = [kids]; s._pg = 0; return; }
  const head = kids.find(k => k.classList.contains('sec-head'));
  const body = kids.filter(k => k !== head);
  const pages = []; const cfg = PAGES[s.id];
  if (cfg) { let p = 0; cfg.forEach(([n]) => { pages.push(body.slice(p, p + n)); p += n; }); if (p < body.length) pages[pages.length - 1].push(...body.slice(p)); }
  else {
    const avail = availH(s), hH = head ? outerH(head) : 0; let cur = [], h = hH;
    body.forEach(k => { const kh = outerH(k); if (cur.length && h + kh > avail) { pages.push(cur); cur = []; h = hH; } cur.push(k); h += kh; });
    if (cur.length) pages.push(cur);
  }
  s._pages = pages.map(p => head ? [head, ...p] : p);
  s._pg = Math.max(0, Math.min(s._pg, s._pages.length - 1));
}
function renderPage(s, anim) {
  const w = s._w, on = new Set(s._pages[s._pg]);
  [...w.children].forEach(k => k.classList.toggle('pg-off', !on.has(k)));
  w.querySelector(':scope > .sec-head')?.classList.toggle('mini', PAGED() && s._pg > 0);
  w.style.transform = '';
  if (PAGED()) {
    const avail = availH(s), h = w.scrollHeight;
    if (h > avail) w.style.transform = `scale(${Math.max(.5, avail / h).toFixed(3)})`;
  }
  const n = s._pages.length;
  const nm = PAGES[s.id]?.[s._pg]?.[1];
  s._nav.querySelector('.sn-pg').textContent = (n > 1 ? `${s._pg + 1} / ${n}` : '') + (nm && PAGED() ? ` · ${nm}` : '');
  s._nav.querySelector('.sn-dots').innerHTML = n > 1 ? s._pages.map((_, i) => `<i class="${i === s._pg ? 'on' : ''}"></i>`).join('') : '';
  const i = secs.indexOf(s);
  s._nav.querySelector('[data-step="-1"]').textContent = s._pg > 0 ? '◀ 이전 장' : '◀ ' + (i === 0 ? '타이틀' : secs[i - 1].dataset.name);
  const nb = s._nav.querySelector('[data-step="1"]');
  nb.textContent = s._pg < n - 1 ? '다음 장 ▶' : (secs[i + 1] ? secs[i + 1].dataset.name + ' ▶' : '');
  nb.disabled = !(s._pg < n - 1 || secs[i + 1]);
  if (anim && !reduce) { w.classList.remove('pg-in'); void w.offsetWidth; w.classList.add('pg-in'); }
  if (s.id === 'abrel') bossHP();
  s.style.overflowY = PAGED() ? 'hidden' : '';
  s.scrollTop = 0;
}
function layout(s, anim) { if (s && s._w) { paginate(s); renderPage(s, anim); } }

// 다음·이전 스테이지의 그림을 쉬는 시간에 미리 풀어 둔다 (넘길 때 멈춤 방지)
const warmed = new Set();
function warm(i) {
  const s = SCREENS[i]; if (!s || warmed.has(s)) return; warmed.add(s);
  const imgs = [...s.querySelectorAll('img')].filter(im => !im.closest('.strip, .sv-strip'));
  const run = () => imgs.forEach(im => { im.loading = 'eager'; im.decode?.().catch(() => {}); });
  (window.requestIdleCallback || setTimeout)(run, { timeout: 1200 });
}
function go(idx, last) { if (idx >= 0 && idx < SCREENS.length) show(SCREENS[idx], last); }
function show(target, last) {
  const next = typeof target === 'string' ? $(target) : target;
  const idx = SCREENS.indexOf(next);
  if (idx < 0) return;
  if (idx === curIdx && next.classList.contains('on')) { if (next._w) { next._pg = typeof last === 'number' ? Math.min(last, next._pages.length - 1) : 0; renderPage(next, true); } return; }
  const back = idx < curIdx, prevEl = SCREENS[curIdx];
  const swap = () => {
    prevEl.classList.remove('on', 'enter');
    next.classList.add('on');
    if (next._w) { next._pg = last === true ? 1e9 : (typeof last === 'number' ? last : 0); layout(next); }
    next.style.setProperty('--dx', back ? '-40px' : '40px');
    next.classList.remove('enter'); void next.offsetWidth; next.classList.add('enter');
    curIdx = idx; setXP(idx); warm(idx + 1); warm(idx - 1);
    history.replaceState(null, '', location.pathname + location.search + (idx ? '#' + next.id : ''));
    if (next.classList.contains('sec')) arrive(next); else links.forEach(a => a.classList.remove('on'));
  };
  if (reduce || prevEl === next) { swap(); return; }
  wipe.querySelector('b').textContent = idx ? `STAGE ${pad2(idx)} · ${next.dataset.name}` : 'TITLE';
  wipe.classList.remove('go'); void wipe.offsetWidth; wipe.classList.add('go');
  beep(back ? 392 : 523, .06); beep(back ? 330 : 784, .08, 'square', .08);
  setTimeout(swap, 260);
}
function step(dir) {
  if (!started) { if (dir > 0) start('#fit'); return; }
  const s = SCREENS[curIdx];
  if (s._pages) {
    const n = s._pg + dir;
    if (n >= 0 && n < s._pages.length) { s._pg = n; renderPage(s, true); beep(dir > 0 ? 587 : 494, .04); return; }
  }
  go(curIdx + dir, dir < 0);
}
$('#start').classList.add('on'); setXP(0);
// 타이틀 화면도 한 화면에 맞춘다
function fitStart() {
  const si = $('.start-in'); si.style.transform = '';
  if (!PAGED()) return;
  const h = si.offsetHeight, av = innerHeight - 70;
  if (h > av) si.style.transform = `scale(${Math.max(.6, av / h).toFixed(3)})`;
}
fitStart();
// ---------- 목차: 모든 스테이지와 장을 한눈에 ----------
const tocBox = document.createElement('div'); tocBox.className = 'toc'; tocBox.hidden = true;
tocBox.setAttribute('role', 'dialog'); tocBox.setAttribute('aria-label', '목차');
tocBox.innerHTML = `<div class="toc-in win"><p class="win-t">목차 · 원하는 장을 누르면 바로 이동합니다</p><ol>` +
  secs.map((s, i) => `<li><span class="toc-s">STAGE ${pad2(i + 1)} · ${s.dataset.name}</span>` +
    (PAGES[s.id] || [[0, '']]).map(([, nm], k) => `<button type="button" data-toc="${i + 1}:${k}">${k + 1}. ${nm}</button>`).join('') + '</li>').join('') +
  `</ol><button type="button" class="pbtn toc-x">닫기 (Esc)</button></div>`;
document.body.appendChild(tocBox);
const tocBtn = document.createElement('button'); tocBtn.type = 'button'; tocBtn.className = 'pbtn sm'; tocBtn.textContent = '목차';
$('#qbtn').before(tocBtn);
const tocOpen = o => { tocBox.hidden = !o; if (o) tocBox.querySelector('button').focus(); };
tocBtn.addEventListener('click', () => tocOpen(tocBox.hidden));
tocBox.addEventListener('click', e => {
  const b = e.target.closest('[data-toc]');
  if (b) { const [si, pi] = b.dataset.toc.split(':').map(Number); tocOpen(false); if (!started) started || start(); go(si, pi); return; }
  if (e.target === tocBox || e.target.closest('.toc-x')) tocOpen(false);
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !tocBox.hidden) tocOpen(false); });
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
  if (!started || !lb.hidden || !tocBox.hidden || e.target.closest?.('input,textarea') || e.altKey || e.ctrlKey || e.metaKey) return;
  if (/^[0-7]$/.test(e.key)) { e.preventDefault(); go(+e.key); }
  else if (e.key === 'PageDown' || e.key === 'ArrowDown' || (e.key === ' ' && !e.target.closest?.('a,button'))) { e.preventDefault(); step(1); }
  else if (e.key === 'PageUp' || e.key === 'ArrowUp') { e.preventDefault(); step(-1); }
});
// 휠 한 번 = 한 장
// 한 제스처(관성 스크롤 포함)는 한 장만 넘긴다: 휠 입력이 0.25초 끊긴 뒤에야 다음 장
let wheelLast = 0, wheelAcc = 0, wheelUsed = false, wheelT0 = 0;
addEventListener('wheel', e => {
  if (!PAGED() || !lb.hidden || e.ctrlKey || !tocBox.hidden) return;
  e.preventDefault();
  const now = Date.now();
  if (now - wheelLast > 250) { wheelUsed = false; wheelAcc = 0; wheelT0 = now; }
  wheelLast = now;
  if (wheelUsed || now - wheelT0 > 600) return;
  wheelAcc += e.deltaY;
  if (Math.abs(wheelAcc) < 30) return;
  wheelUsed = true; step(wheelAcc > 0 ? 1 : -1);
}, { passive: false });
// 터치: 위아래로 밀어 장 넘기기
let ty = null;
addEventListener('touchstart', e => { ty = e.touches[0].clientY; }, { passive: true });
addEventListener('touchend', e => {
  if (ty === null || !PAGED()) return;
  const d = ty - e.changedTouches[0].clientY; ty = null;
  if (Math.abs(d) > 60) step(d > 0 ? 1 : -1);
}, { passive: true });
// 창 크기·그림 로딩이 바뀌면 다시 나눈다
let rzT;
const relayout = () => { clearTimeout(rzT); rzT = setTimeout(() => { fitStart(); layout(SCREENS[curIdx]); }, 120); };
addEventListener('resize', relayout);
$$('main img').forEach(im => { if (!im.complete) im.addEventListener('load', () => { if (im.closest('section.on')) relayout(); }, { once: true }); });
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
  const open = () => { lbImg.src = img.dataset.full || img.src; lbImg.alt = img.alt; lb.hidden = false; lb.querySelector('button').focus(); beep(660, .05); unlock('zoom'); };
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
