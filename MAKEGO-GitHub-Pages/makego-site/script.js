(() => {
  'use strict';

  const header = document.getElementById('header');
  const menuButton = document.querySelector('.menu-toggle');
  const nav = document.getElementById('primary-nav');
  const copyButton = document.getElementById('copy-domain');
  const toast = document.getElementById('toast');
  const year = document.getElementById('year');
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let toastTimer;

  if (year) year.textContent = String(new Date().getFullYear());

  // Шапка меняется только после прокрутки.
  const updateHeader = () => {
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 24);
  };
  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });

  // Мобильная навигация.
  const closeMenu = () => {
    if (!menuButton || !nav) return;
    nav.classList.remove('is-open');
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.setAttribute('aria-label', 'Открыть меню');
  };

  if (menuButton && nav) {
    menuButton.addEventListener('click', () => {
      const isOpen = menuButton.getAttribute('aria-expanded') !== 'true';
      menuButton.setAttribute('aria-expanded', String(isOpen));
      menuButton.setAttribute('aria-label', isOpen ? 'Закрыть меню' : 'Открыть меню');
      nav.classList.toggle('is-open', isOpen);
    });

    nav.querySelectorAll('a[href^="#"]').forEach((link) => {
      link.addEventListener('click', closeMenu);
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') closeMenu();
    });

    document.addEventListener('click', (event) => {
      if (!nav.contains(event.target) && !menuButton.contains(event.target)) closeMenu();
    });
  }

  // Появление блоков при прокрутке. Контент виден по умолчанию;
  // скрытое состояние включается только когда IntersectionObserver доступен.
  const revealItems = document.querySelectorAll('.reveal');

  if ('IntersectionObserver' in window && !reduceMotion && revealItems.length) {
    try {
      const observer = new IntersectionObserver((entries, currentObserver) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            currentObserver.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -35px 0px' });

      revealItems.forEach((item) => observer.observe(item));
      document.documentElement.classList.add('has-reveal-motion');
    } catch (error) {
      document.documentElement.classList.remove('has-reveal-motion');
      revealItems.forEach((item) => item.classList.add('is-visible'));
    }
  } else {
    revealItems.forEach((item) => item.classList.add('is-visible'));
  }

  // Текстовая «перетасовка» символов при наведении на словесный знак.
  const shuffleGlyphs = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ#%&*+·—';
  document.querySelectorAll('[data-shuffle]').forEach((el) => {
    const original = el.textContent;
    let frame = 0;
    let rafId = 0;

    const run = () => {
      frame += 1;
      const settled = Math.floor(frame / 2.4);
      let out = '';
      for (let i = 0; i < original.length; i += 1) {
        const ch = original[i];
        if (ch === ' ' || ch === '.') { out += ch; continue; }
        out += i < settled ? ch : shuffleGlyphs[Math.floor(Math.random() * shuffleGlyphs.length)];
      }
      el.textContent = out;
      if (settled < original.length) {
        rafId = window.requestAnimationFrame(run);
      } else {
        el.textContent = original;
      }
    };

    el.addEventListener('mouseenter', () => {
      if (reduceMotion) return;
      window.cancelAnimationFrame(rafId);
      frame = 0;
      rafId = window.requestAnimationFrame(run);
    });
  });

  // Копирование домена в буфер обмена.
  const showToast = (message) => {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove('is-visible'), 2600);
  };

  const fallbackCopy = (value) => {
    const field = document.createElement('textarea');
    field.value = value;
    field.setAttribute('readonly', '');
    field.style.position = 'fixed';
    field.style.opacity = '0';
    field.style.pointerEvents = 'none';
    document.body.appendChild(field);
    field.select();
    let copied = false;
    try {
      copied = document.execCommand('copy');
    } catch (error) {
      copied = false;
    }
    field.remove();
    return copied;
  };

  if (copyButton) {
    copyButton.addEventListener('click', async () => {
      const domain = 'MAKEGO.RU';
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(domain);
          showToast('MAKEGO.RU скопирован');
          return;
        }
        if (fallbackCopy(domain)) {
          showToast('MAKEGO.RU скопирован');
        } else {
          showToast('Скопируйте домен вручную: MAKEGO.RU');
        }
      } catch (error) {
        if (!fallbackCopy(domain)) showToast('Скопируйте домен вручную: MAKEGO.RU');
        else showToast('MAKEGO.RU скопирован');
      }
    });
  }
})();
