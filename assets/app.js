(() => {
  const body = document.body;

  const drawer = document.querySelector('[data-drawer]');
  const overlay = document.querySelector('[data-overlay]');
  const openBtn = document.querySelector('[data-menu-open]');
  const closeBtn = document.querySelector('[data-menu-close]');
  const modal = document.querySelector('[data-modal]');
  const modalOverlay = document.querySelector('[data-modal-overlay]');
  const openModalBtn = document.querySelectorAll('[data-open-privacy]');
  const closeModalBtns = document.querySelectorAll('[data-close-privacy]');

  let activeTrap = null;

  const getFocusable = (container) => {
    if (!container) return [];
    return Array.from(container.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])'));
  };

  const trapFocus = (container) => {
    const focusable = getFocusable(container);
    if (!focusable.length) return null;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    const handler = (e) => {
      if (e.key !== 'Tab') return;
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    container.addEventListener('keydown', handler);
    first.focus();
    return () => container.removeEventListener('keydown', handler);
  };

  const clearTrap = () => {
    if (typeof activeTrap === 'function') activeTrap();
    activeTrap = null;
  };

  const openDrawer = () => {
    drawer?.classList.add('open');
    overlay?.classList.add('open');
    body.classList.add('lock-scroll');
    clearTrap();
    activeTrap = trapFocus(drawer);
  };

  const closeDrawer = () => {
    drawer?.classList.remove('open');
    overlay?.classList.remove('open');
    body.classList.remove('lock-scroll');
    clearTrap();
    openBtn?.focus();
  };

  openBtn?.addEventListener('click', openDrawer);
  closeBtn?.addEventListener('click', closeDrawer);
  overlay?.addEventListener('click', closeDrawer);

  const openModal = () => {
    modal?.classList.add('open');
    modal?.setAttribute('aria-hidden', 'false');
    body.classList.add('lock-scroll');
    clearTrap();
    activeTrap = trapFocus(modal?.querySelector('.modal-content'));
  };

  const closeModal = () => {
    modal?.classList.remove('open');
    modal?.setAttribute('aria-hidden', 'true');
    body.classList.remove('lock-scroll');
    clearTrap();
  };

  openModalBtn.forEach((btn) => btn.addEventListener('click', (e) => {
    e.preventDefault();
    openModal();
  }));

  closeModalBtns.forEach((btn) => btn.addEventListener('click', closeModal));
  modalOverlay?.addEventListener('click', closeModal);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (drawer?.classList.contains('open')) closeDrawer();
      if (modal?.classList.contains('open')) closeModal();
    }
  });

  document.querySelectorAll('.faq-item').forEach((item) => {
    const btn = item.querySelector('.faq-btn');
    btn?.addEventListener('click', () => {
      document.querySelectorAll('.faq-item').forEach((other) => {
        if (other !== item) {
          other.classList.remove('open');
          const otherBtn = other.querySelector('.faq-btn');
          otherBtn?.setAttribute('aria-expanded', 'false');
        }
      });
      item.classList.toggle('open');
      btn.setAttribute('aria-expanded', String(item.classList.contains('open')));
    });
  });

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) entry.target.classList.add('is-visible');
    });
  }, { threshold: 0.18 });
  document.querySelectorAll('.reveal').forEach((el) => revealObserver.observe(el));

  const barObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.querySelectorAll('.bar-fill').forEach((bar) => {
          const w = bar.getAttribute('data-width') || '70';
          bar.style.width = `${w}%`;
        });
        barObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.25 });
  document.querySelectorAll('[data-bars]').forEach((el) => barObserver.observe(el));

  const animateCounter = (el) => {
    const target = Number(el.getAttribute('data-target') || 0);
    const duration = 1200;
    const start = performance.now();
    const prefix = el.getAttribute('data-prefix') || '';
    const suffix = el.getAttribute('data-suffix') || '';

    const step = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(target * eased);
      el.textContent = `${prefix}${current}${suffix}`;
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        counterObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.45 });

  document.querySelectorAll('[data-target]').forEach((el) => counterObserver.observe(el));
})();
