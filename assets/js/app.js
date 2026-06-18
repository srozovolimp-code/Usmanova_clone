(() => {
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];

  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: .12, rootMargin: '0px 0px -40px' });
  $$('.reveal').forEach(el => revealObserver.observe(el));

  const topbar = $('#topbar');
  const mobileCta = $('.mobile-cta');
  const onScroll = () => {
    const show = window.scrollY > 540;
    topbar?.classList.toggle('visible', show);
    mobileCta?.classList.toggle('visible', show && window.innerWidth < 701);
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  $$('a[href^="#"], .js-scroll-form').forEach(el => el.addEventListener('click', e => {
    const href = el.classList.contains('js-scroll-form') ? '#programs' : el.getAttribute('href');
    const target = href && $(href);
    if (target) { e.preventDefault(); target.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  }));

  const deadlineKey = 'gymteam-demo-deadline';
  let deadline = Number(localStorage.getItem(deadlineKey));
  if (!deadline || deadline < Date.now()) {
    deadline = Date.now() + 10 * 60 * 60 * 1000;
    localStorage.setItem(deadlineKey, String(deadline));
  }
  const pad = n => String(n).padStart(2, '0');
  const updateCountdown = () => {
    const diff = Math.max(0, deadline - Date.now());
    const total = Math.floor(diff / 1000);
    const d = Math.floor(total / 86400), h = Math.floor(total % 86400 / 3600), m = Math.floor(total % 3600 / 60), s = total % 60;
    $('[data-days]') && ($('[data-days]').textContent = pad(d));
    $('[data-hours]') && ($('[data-hours]').textContent = pad(h));
    $('[data-minutes]') && ($('[data-minutes]').textContent = pad(m));
    $('[data-seconds]') && ($('[data-seconds]').textContent = pad(s));
    $('[data-mini-countdown]') && ($('[data-mini-countdown]').textContent = `${pad(h + d * 24)}:${pad(m)}:${pad(s)}`);
  };
  updateCountdown(); setInterval(updateCountdown, 1000);

  $$('[data-slider]').forEach(slider => {
    const track = $('[data-track]', slider);
    $('[data-prev]', slider)?.addEventListener('click', () => track.scrollBy({ left: -track.clientWidth * .72, behavior: 'smooth' }));
    $('[data-next]', slider)?.addEventListener('click', () => track.scrollBy({ left: track.clientWidth * .72, behavior: 'smooth' }));
  });
  $$('.program-more').forEach(btn => btn.addEventListener('click', () => {
    const details = btn.nextElementSibling;
    details.classList.toggle('open');
    btn.textContent = details.classList.contains('open') ? 'Скрыть детали' : 'Как всё устроено';
  }));

  const resultsTrack = $('[data-results-track]');
  if (resultsTrack) {
    let index = 0;
    const slides = $$('figure', resultsTrack);
    const perView = () => innerWidth <= 700 ? 1 : 3;
    const render = () => {
      const viewport = resultsTrack.parentElement.clientWidth;
      const gap = 18;
      const slideWidth = (viewport - gap * (perView() - 1)) / perView();
      const max = Math.max(0, slides.length - perView());
      index = Math.min(Math.max(0, index), max);
      resultsTrack.style.transform = `translateX(-${index * (slideWidth + gap)}px)`;
    };
    $('[data-results-prev]')?.addEventListener('click', () => { index--; render(); });
    $('[data-results-next]')?.addEventListener('click', () => { index++; render(); });
    addEventListener('resize', render); render();
    let startX = 0;
    resultsTrack.addEventListener('pointerdown', e => startX = e.clientX);
    resultsTrack.addEventListener('pointerup', e => { const d = e.clientX - startX; if (Math.abs(d) > 35) { index += d < 0 ? 1 : -1; render(); } });
  }

  const modal = $('#checkoutModal');
  const support = $('#supportModal');
  const openLayer = el => { el.classList.add('open'); el.setAttribute('aria-hidden', 'false'); document.body.style.overflow = 'hidden'; };
  const closeLayer = el => { el.classList.remove('open'); el.setAttribute('aria-hidden', 'true'); document.body.style.overflow = ''; };
  $$('.js-open-checkout').forEach(btn => btn.addEventListener('click', () => openLayer(modal)));
  $$('[data-close-modal]').forEach(btn => btn.addEventListener('click', () => closeLayer(modal)));
  $$('[data-support]').forEach(btn => btn.addEventListener('click', () => openLayer(support)));
  $$('[data-close-support]').forEach(btn => btn.addEventListener('click', () => closeLayer(support)));
  addEventListener('keydown', e => { if (e.key === 'Escape') { closeLayer(modal); closeLayer(support); } });

  $('#demoForm')?.addEventListener('submit', e => {
    e.preventDefault();
    e.currentTarget.hidden = true;
    $('#formSuccess').hidden = false;
  });

  const cookie = $('#cookieBanner');
  if (localStorage.getItem('gymteam-demo-cookie') === 'accepted') cookie?.classList.add('hide');
  $('#cookieAccept')?.addEventListener('click', () => { localStorage.setItem('gymteam-demo-cookie', 'accepted'); cookie.classList.add('hide'); });

  const people = [
    ['НВ', 'Наталья В.', '5 минут назад · Москва'], ['АК', 'Анна К.', '11 минут назад · Казань'], ['МС', 'Мария С.', '3 минуты назад · Санкт-Петербург'], ['ОП', 'Ольга П.', '8 минут назад · Самара']
  ];
  let person = 0;
  const toast = $('#purchaseToast');
  const showToast = () => {
    const p = people[person++ % people.length];
    $('.purchase-avatar', toast).textContent = p[0]; $('#purchaseName').textContent = p[1]; $('#purchaseMeta').textContent = p[2];
    toast.classList.add('show'); setTimeout(() => toast.classList.remove('show'), 4200);
  };
  setTimeout(showToast, 1800); setInterval(showToast, 14500);
})();
