(() => {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const root = document.documentElement;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Theme (keeps Bootstrap's data-bs-theme in sync) */
  const themeBtn = $('#theme');
  const icons = {
    dark: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
    light: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>'
  };
  const paintTheme = () => {
    const t = root.dataset.theme;
    root.dataset.bsTheme = t;
    themeBtn.innerHTML = icons[t];
    themeBtn.setAttribute('aria-label', t === 'light' ? 'Switch to dark theme' : 'Switch to light theme');
    $('meta[name=theme-color]').content = t === 'light' ? '#f6f5f1' : '#14161c';
  };
  themeBtn.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light';
    try { localStorage.setItem('theme', root.dataset.theme); } catch (e) {}
    paintTheme();
  });
  paintTheme();

  /* Navbar: scrolled state */
  const nav = $('#nav');
  const onScroll = () => nav.classList.toggle('is-scrolled', scrollY > 8);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* Navbar: close the Bootstrap collapse after choosing a link or pressing Escape */
  const menu = $('#menu');
  const closeMenu = () => {
    if (menu.classList.contains('show') && window.bootstrap) bootstrap.Collapse.getOrCreateInstance(menu, { toggle: false }).hide();
  };
  $$('a', menu).forEach(a => a.addEventListener('click', closeMenu));
  addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });

  /* Active link while scrolling */
  const links = new Map($$('.nav-link[href^="#"]').map(a => [a.getAttribute('href').slice(1), a]));
  const spy = new IntersectionObserver(entries => entries.forEach(en => {
    if (!en.isIntersecting) return;
    links.forEach(a => a.classList.remove('active'));
    const a = links.get(en.target.id);
    if (a) a.classList.add('active');
  }), { rootMargin: '-45% 0px -50% 0px' });
  $$('main section[id]').forEach(s => spy.observe(s));

  /* Hero: design / code toggle */
  const frame = $('#frame');
  const seg = $$('.seg button');
  seg.forEach(b => b.addEventListener('click', () => {
    frame.dataset.mode = b.dataset.mode;
    seg.forEach(x => x.setAttribute('aria-pressed', x === b));
  }));

  /* Copy email */
  const copy = $('#copy'), live = $('#copy-live');
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText('luckytiwari.stnt@gmail.com');
      copy.textContent = 'Copied';
      live.textContent = 'Email copied to clipboard';
    } catch (e) {
      copy.textContent = 'Copy failed';
      live.textContent = 'Copy failed. Use the email link instead.';
    }
    setTimeout(() => { copy.textContent = 'Copy email'; }, 2000);
  });

  /* Scroll reveal, skill bars, count-up */
  const targets = $$('.sec__t, .big, .prose, .photo, .sk, .proj, .tl li, .ach > *, .contact .actions, .links, .note');
  targets.forEach(el => {
    el.classList.add('reveal');
    const idx = el.parentElement ? [...el.parentElement.children].indexOf(el) : 0;
    el.style.setProperty('--d', Math.min(idx, 5) * 0.08 + 's');
  });
  $$('.sk').forEach(card => $$('.bar__track i', card).forEach((b, i) => b.style.setProperty('--d', 0.25 + i * 0.1 + 's')));
  const countUp = el => {
    if (still) return;
    const to = +el.dataset.count, t0 = performance.now();
    const step = t => {
      const p = Math.min((t - t0) / 1200, 1);
      el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))) + '%';
      if (p < 1) requestAnimationFrame(step);
    };
    el.textContent = '0%';
    requestAnimationFrame(step);
  };
  const reveal = new IntersectionObserver(entries => entries.forEach(en => {
    if (!en.isIntersecting) return;
    en.target.classList.add('is-in');
    $$('[data-count]', en.target).forEach(countUp);
    reveal.unobserve(en.target);
  }), { threshold: 0.15, rootMargin: '0px 0px -5% 0px' });
  targets.forEach(el => reveal.observe(el));

  /* Photo tilt (mouse devices only) */
  const photo = $('.photo__img');
  if (photo && !still && matchMedia('(hover:hover)').matches) {
    const box = photo.parentElement;
    box.addEventListener('pointermove', e => {
      const r = box.getBoundingClientRect();
      photo.style.setProperty('--ry', ((e.clientX - r.left) / r.width - .5) * 8 + 'deg');
      photo.style.setProperty('--rx', (.5 - (e.clientY - r.top) / r.height) * 8 + 'deg');
    });
    box.addEventListener('pointerleave', () => { photo.style.setProperty('--rx', '0deg'); photo.style.setProperty('--ry', '0deg'); });
  }

  $('#yr').textContent = new Date().getFullYear();
})();
