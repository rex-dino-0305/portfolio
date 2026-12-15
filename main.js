// ===== 금민권 · 게임 사업PM 포트폴리오 =====
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- 상단 메뉴 현재 위치 ----------
const nav = $('.hud-nav'), navA = $$('.hud-nav a'), secs = navA.map(a => $(a.getAttribute('href'))).filter(Boolean);
let curId = '';
const spy = () => {
  const y = scrollY + innerHeight * 0.3; let cur = null;
  secs.forEach(s => { if (s.getBoundingClientRect().top + scrollY <= y) cur = s; });
  const id = cur ? cur.id : '';
  if (id === curId) return; curId = id;
  navA.forEach(a => {
    const on = a.getAttribute('href') === '#' + id;
    a.classList.toggle('on', on);
    if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    if (on && nav.scrollWidth > nav.clientWidth) nav.scrollTo({ left: a.offsetLeft - nav.clientWidth / 2 + a.clientWidth / 2, behavior: reduce ? 'auto' : 'smooth' });
  });
};
addEventListener('scroll', spy, { passive: true }); addEventListener('resize', spy); spy();

// ---------- 나타나기 ----------
const rv = $$('.rv');
if (reduce || !('IntersectionObserver' in window)) rv.forEach(el => el.classList.add('in'));
else {
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -40px 0px' });
  rv.forEach(el => io.observe(el));
}

// ---------- 크게 보기 ----------
const lb = $('#lb'), lbImg = lb.querySelector('img');
let lastFocus = null;
const openLb = img => { lastFocus = document.activeElement; lbImg.src = img.dataset.full || img.src; lbImg.alt = img.alt; lb.hidden = false; lb.querySelector('button').focus(); };
const closeLb = () => { if (lb.hidden) return; lb.hidden = true; lbImg.removeAttribute('src'); lastFocus?.focus?.(); };
$$('.zoom img, .strip img').forEach(img => {
  img.tabIndex = 0; img.setAttribute('role', 'button');
  img.addEventListener('click', () => openLb(img));
  img.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLb(img); } });
});
lb.addEventListener('click', closeLb);
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeLb(); });

// ---------- 전후 비교 ----------
const cmp = $('#compare');
if (cmp) {
  const r = cmp.querySelector('input');
  const set = () => cmp.style.setProperty('--x', r.value + '%');
  r.addEventListener('input', set); set();
}

// ---------- 결과물 탭 ----------
const tabs = $$('.tabs [role="tab"]');
const pick = t => {
  tabs.forEach(x => {
    const on = x === t;
    x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1;
    $('#' + x.getAttribute('aria-controls')).hidden = !on;
  });
};
tabs.forEach((t, i) => {
  t.addEventListener('click', () => pick(t));
  t.addEventListener('keydown', e => {
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!d) return; e.preventDefault();
    const n = tabs[(i + d + tabs.length) % tabs.length]; pick(n); n.focus();
  });
});
if (tabs.length) pick(tabs[0]);

// ---------- 세나 리포트 뷰어 ----------
const CAPS = ["표지 · 세븐나이츠 리버스 · 소환의 재미를 다음 목표로 잇는 신규 유저 정착 전략", "소환과 육성은 재미있었지만, 강화한 덱으로 다음에 무엇을 할지는 잡기 어려웠습니다", "선배 사업 PM 인터뷰에서 읽은 다섯 가지 기대에 이 문서의 근거를 하나씩 붙였습니다", "장르마다 무엇이 재미있었고 무엇이 불편했는지 계정 기록과 함께 남겨 왔습니다", "추가 정보 없이 11-10까지 플레이하며 재미가 오른 순간과 멈춘 순간을 기록했습니다", "중복 영웅은 먼저 쌓였고, 그것을 초월에 쓰는 법은 나중에 알았습니다", "상성이 맞지 않자 진행이 늦어졌고, 덱의 무엇을 바꿀지는 스스로 찾아야 했습니다", "쫄작은 열쇠만 충분하면 근무 중에도 육성에 도움이 되는 콘텐츠였습니다", "리포트를 쓴 뒤에도 결제 없이 12-10까지 진행했고, 결투장까지 해 봤습니다", "9월 개편부터 1.5주년 앙코르까지, 신규·복귀 지원이 단계적으로 이어졌습니다", "경쟁작은 신규·복귀 지원을 접속 직후의 첫 행동으로 연결합니다", "저장한 리뷰 250건은 명령 한 번으로 분류부터 보고서까지 다시 만들 수 있습니다", "어느 분류로 봐도 부정이 가장 많지만, 비율은 분류 방식에 따라 달라집니다", "운영 리뷰 74건 중 접속(37건)과 업데이트(21건) 문제가 가장 많았습니다", "잠긴 기능은 조건을, 중복 영웅은 쓰임새를 얻는 순간에 알려 줍니다", "같은 단계에서 두 번 지면, 다음 PvE 목표 하나와 필요한 덱 역할을 보여 줍니다", "월정액의 ‘확률 +10%’가 어떻게 계산되는지 화면에 밝힙니다", "접속 장애는 30분 안에 재현하고 공지합니다. 부서별 확인 항목은 배포 전에 맞춥니다", "제안마다 성공 지표와 함께 볼 조건을 정했습니다", "팀에서는 일의 흐름을 나누고 검증 기준을 세우는 역할을 맡았습니다", "AI는 사실 추출과 분류 초안까지 맡고, 점수와 최종 판단은 규칙과 사람이 맡았습니다", "공식 출처, 직접 관찰, 아직 확인하지 못한 것을 나눠 적었습니다"];
const sv = $('#sv');
if (sv) {
  const img = $('#svimg'), cap = $('#svcap'), num = $('#svn'), strip = $('#svstrip');
  const pad = n => String(n).padStart(2, '0');
  strip.innerHTML = CAPS.map((c, i) => `<button type="button" class="sv-t" data-i="${i}" aria-label="${i + 1}쪽: ${c.replace(/"/g, '&quot;')}"><img src="img/th/sena_p${pad(i + 1)}.jpg" alt="" loading="lazy" decoding="async"><span>${pad(i + 1)}</span></button>`).join('');
  const th = $$('.sv-t', strip); let cur = 0;
  const go = (i, scroll = true) => {
    cur = (i + CAPS.length) % CAPS.length;
    img.src = `img/sena_p${pad(cur + 1)}.jpg`; img.alt = CAPS[cur];
    cap.textContent = CAPS[cur]; num.textContent = `${pad(cur + 1)} / ${CAPS.length}`;
    th.forEach((t, k) => t.setAttribute('aria-current', k === cur));
    if (scroll) strip.scrollTo({ left: th[cur].offsetLeft - strip.clientWidth / 2 + 64, behavior: reduce ? 'auto' : 'smooth' });
  };
  th.forEach(t => t.addEventListener('click', () => go(+t.dataset.i)));
  $('#svprev').addEventListener('click', () => go(cur - 1));
  $('#svnext').addEventListener('click', () => go(cur + 1));
  document.addEventListener('keydown', e => {
    if (!lb.hidden || e.target.closest?.('input,textarea,video,[role="tab"]')) return;
    const r = sv.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); go(cur + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(cur - 1); }
  });
  img.addEventListener('click', () => openLb(img));
  go(0, false);
}

// ---------- 작업 카드 04 표지: 300칸 중 289칸 ----------
const mini = $('#mini');
if (mini) {
  let s = 7; const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  const ok = new Set(); while (ok.size < 11) ok.add(Math.floor(rnd() * 300));
  mini.innerHTML = Array.from({ length: 300 }, (_, i) => ok.has(i) ? '<i></i>' : '<i class="b"></i>').join('');
}

// ---------- 거래 300건 ----------
const gg = $('#gg'), ggOut = $('#ggout'), ggBtn = $('#ggbtn');
if (gg) {
  gg.innerHTML = '<i></i>'.repeat(300);
  const cells = $$('i', gg); let running = false;
  ggBtn.addEventListener('click', () => {
    if (running) return; running = true;
    cells.forEach(c => c.classList.remove('bad'));
    const order = cells.map((_, i) => i).sort(() => Math.random() - .5).slice(0, 289);
    let n = 0; ggBtn.disabled = true;
    const step = () => {
      for (let k = 0; k < 7 && n < 289; k++, n++) cells[order[n]].classList.add('bad');
      ggOut.innerHTML = `계좌 개설 <b>전</b> 거래 <b>${n}</b> / 300`;
      if (n < 289) setTimeout(step, reduce ? 0 : 28);
      else {
        ggOut.innerHTML = `<b>289 / 300</b> 거래가 계좌를 만들기 전에 일어났습니다. 그래서 분석을 멈추고 "데이터가 말이 되는가"를 발표 주제로 바꿨습니다.`;
        ggBtn.disabled = false; ggBtn.textContent = '다시'; running = false;
      }
    };
    step();
  });
}
