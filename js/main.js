/* JJB à Mafate : animations au défilement, carrousel et copie de l'adresse */
{
  const root = document.documentElement;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  root.classList.add('js');

  /* Barre de navigation : fine bordure après le haut de page */
  const nav = document.getElementById('nav');
  const onNav = () => nav.classList.toggle('scrolled', window.scrollY > 8);

  /* Apparition des blocs */
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduce) {
    const revealObs = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('in-view');
          revealObs.unobserve(e.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    reveals.forEach((el, i) => {
      el.style.transitionDelay = (el.closest('.pillars, .team, .hero-txt') ? (i % 4) * 90 : 0) + 'ms';
      revealObs.observe(el);
    });
  } else {
    reveals.forEach((el) => el.classList.add('in-view'));
  }

  /* Phrase révélée mot par mot */
  const words = document.getElementById('words');
  const accents = ['Mafate,', 'pied,', 'respecter.'];
  if (words) {
    const parts = words.textContent.trim().split(/\s+/);
    words.innerHTML = parts.map((w) => {
      const safe = w.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      return '<span class="w' + (accents.includes(w) ? ' accent' : '') + '">' + safe + '</span>';
    }).join(' ');
  }
  const spans = words ? words.querySelectorAll('.w') : [];
  const lightWords = () => {
    if (!words) return;
    if (reduce) { spans.forEach((s) => s.classList.add('lit')); return; }
    const r = words.getBoundingClientRect();
    const vh = window.innerHeight;
    const progress = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (r.height + vh * 0.35)));
    const n = Math.round(progress * spans.length);
    spans.forEach((s, i) => s.classList.toggle('lit', i < n));
  };

  /* Parallaxe des montagnes */
  const layers = document.querySelectorAll('.layer');
  const parallax = () => {
    if (reduce) return;
    const y = window.scrollY;
    if (y > window.innerHeight * 1.2) return;
    layers.forEach((l) => {
      const s = parseFloat(l.dataset.speed || '0');
      const base = l.classList.contains('kaz') ? 'translate(960 330) ' : '';
      l.setAttribute('transform', base + 'translate(0 ' + (y * s).toFixed(1) + ')');
    });
  };

  /* Lien de navigation actif */
  const links = document.querySelectorAll('.links a');
  const sections = [...links].map((a) => document.querySelector(a.getAttribute('href')));
  const activeLink = () => {
    const mid = window.innerHeight * 0.4;
    let current = -1;
    sections.forEach((s, i) => { if (s && s.getBoundingClientRect().top < mid) current = i; });
    links.forEach((a, i) => a.classList.toggle('on', i === current));
  };

  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      onNav(); lightWords(); parallax(); activeLink();
      ticking = false;
    });
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  /* Carrousel du week-end */
  const rail = document.getElementById('rail');
  const prev = document.getElementById('prev');
  const next = document.getElementById('next');
  if (rail && prev && next) {
    const step = () => {
      const card = rail.querySelector('.card');
      return card ? card.getBoundingClientRect().width + 20 : 300;
    };
    const update = () => {
      prev.disabled = rail.scrollLeft < 8;
      next.disabled = rail.scrollLeft + rail.clientWidth > rail.scrollWidth - 8;
    };
    prev.addEventListener('click', () => rail.scrollBy({ left: -step(), behavior: reduce ? 'auto' : 'smooth' }));
    next.addEventListener('click', () => rail.scrollBy({ left: step(), behavior: reduce ? 'auto' : 'smooth' }));
    rail.addEventListener('scroll', update, { passive: true });
    rail.tabIndex = 0;
    rail.setAttribute('aria-label', 'Les moments du week-end');
    rail.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { e.preventDefault(); next.click(); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); prev.click(); }
    });
    update();
  }

  /* Copier l'adresse de contact */
  const copy = document.getElementById('copy');
  if (copy) {
    const label = copy.innerHTML;
    copy.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText('laure.rcht@gmail.com');
        copy.textContent = 'Adresse copiée';
      } catch (err) {
        copy.textContent = 'laure.rcht@gmail.com';
      }
      setTimeout(() => { copy.innerHTML = label; }, 2500);
    });
  }
}
