// 전후 비교 슬라이더
const cmp = document.getElementById('compare');
if (cmp) {
  const r = cmp.querySelector('input');
  const b = cmp.querySelector('.c-before');
  const set = () => { b.style.clipPath = `inset(0 ${100 - r.value}% 0 0)`; cmp.style.setProperty('--x', r.value + '%'); };
  r.addEventListener('input', set); set();
}

// 이미지 크게 보기
const lb = document.getElementById('lb');
const lbImg = lb.querySelector('img');
document.querySelectorAll('.zoom img, .strip img').forEach(img => {
  img.tabIndex = 0;
  const open = () => { lbImg.src = img.src; lbImg.alt = img.alt; lb.hidden = false; lb.querySelector('button').focus(); };
  img.addEventListener('click', open);
  img.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
});
lb.addEventListener('click', () => { lb.hidden = true; });
document.addEventListener('keydown', e => { if (e.key === 'Escape') lb.hidden = true; });

// 현재 섹션 메뉴 표시
const links = [...document.querySelectorAll('.hud-nav a')];
const io = new IntersectionObserver(es => {
  es.forEach(e => {
    if (e.isIntersecting) links.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id));
  });
}, { rootMargin: '-45% 0px -50% 0px' });
document.querySelectorAll('main section[id]').forEach(s => io.observe(s));

// 스크롤 등장
const rv = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); rv.unobserve(e.target); } }), { threshold: .12 });
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) document.querySelectorAll('.sec > *').forEach(el => { el.classList.add('rv'); rv.observe(el); });
