/* AFP — Main JS: GSAP Animations + Form Logic */

document.addEventListener('DOMContentLoaded', () => {

  /* ===== REDUCED MOTION CHECK ===== */
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ===== MOBILE MENU ===== */
  const toggle = document.getElementById('mobile-toggle');
  const mobileMenu = document.getElementById('mobile-menu');

  if (toggle && mobileMenu) {
    toggle.addEventListener('click', () => {
      const isOpen = toggle.classList.toggle('active');
      mobileMenu.classList.toggle('open');
      toggle.setAttribute('aria-expanded', isOpen);
    });

    mobileMenu.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        toggle.classList.remove('active');
        mobileMenu.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ===== HEADER SCROLL EFFECT ===== */
  const header = document.getElementById('header');

  window.addEventListener('scroll', () => {
    if (window.scrollY > 100) {
      header.style.background = 'rgba(10,10,10,0.95)';
    } else {
      header.style.background = 'rgba(10,10,10,0.85)';
    }
  }, { passive: true });

  /* ===== SMOOTH SCROLL FOR ANCHOR LINKS ===== */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const href = anchor.getAttribute('href');
      if (href === '#') return;
      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        const top = target.getBoundingClientRect().top + window.scrollY - 80;
        window.scrollTo({ top, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      }
    });
  });

  /* ===== SKIP ANIMATIONS IF REDUCED MOTION ===== */
  if (prefersReducedMotion) {
    document.querySelectorAll('.reveal, .reveal-line').forEach(el => {
      el.style.opacity = '1';
      el.style.transform = 'none';
    });
    initCounters();
    return;
  }

  /* ===== GSAP SETUP ===== */
  gsap.registerPlugin(ScrollTrigger);

  /*
   * STRATEGY:
   * - .reveal / .reveal-line elements: CSS sets opacity:0 + translateY.
   *   GSAP animates TO opacity:1, y:0.
   * - Grid children (cards, stats): NO .reveal class.
   *   GSAP uses gsap.fromTo() for clean stagger animations.
   */

  /* --- Generic .reveal elements (section labels, titles, descriptions, etc.) --- */
  document.querySelectorAll('.reveal').forEach((el) => {
    const isHero = el.closest('.hero');
    gsap.to(el, {
      opacity: 1,
      y: 0,
      duration: 0.7,
      ease: 'power3.out',
      scrollTrigger: isHero ? undefined : {
        trigger: el,
        start: 'top 88%',
        once: true,
      },
      delay: isHero ? 0.4 : 0,
    });
  });

  /* --- Hero headline lines (stagger) --- */
  const heroLines = document.querySelectorAll('.reveal-line');
  if (heroLines.length) {
    gsap.to(heroLines, {
      opacity: 1,
      y: 0,
      duration: 0.9,
      ease: 'power3.out',
      stagger: 0.15,
      delay: 0.15,
    });
  }

  /* --- Parallax on hero gradient --- */
  gsap.to('.hero-gradient', {
    yPercent: 30,
    ease: 'none',
    scrollTrigger: {
      trigger: '.hero',
      start: 'top top',
      end: 'bottom top',
      scrub: true,
    },
  });


  /* --- Stagger helper for card groups --- */
  function staggerCards(selector, triggerSelector, options) {
    const cards = document.querySelectorAll(selector);
    if (!cards.length) return;

    const defaults = {
      y: 30,
      x: 0,
      scale: 1,
      duration: 0.6,
      stagger: 0.1,
    };
    const opts = Object.assign({}, defaults, options);

    gsap.fromTo(cards,
      { opacity: 0, y: opts.y, x: opts.x, scale: opts.scale },
      {
        opacity: 1,
        y: 0,
        x: 0,
        scale: 1,
        duration: opts.duration,
        stagger: opts.stagger,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: triggerSelector,
          start: 'top 85%',
          once: true,
        },
      }
    );
  }

  /* Problem cards */
  staggerCards('.problem-card', '.problem-grid');

  /* Solution cards */
  staggerCards('.solution-card', '.solution-grid');

  /* Case study cards (slide in from sides) */
  const caseCards = document.querySelectorAll('.case-card');
  if (caseCards.length) {
    caseCards.forEach((card, i) => {
      gsap.fromTo(card,
        { opacity: 0, x: i === 0 ? -40 : 40 },
        {
          opacity: 1,
          x: 0,
          duration: 0.8,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '.case-comparison',
            start: 'top 85%',
            once: true,
          },
          delay: i * 0.15,
        }
      );
    });
  }

  /* Expertise stats (scale in) */
  staggerCards('.expertise-stat', '.expertise-stats', {
    y: 0,
    scale: 0.9,
    stagger: 0.12,
  });

  /* Offer cards */
  staggerCards('.offer-card', '.offer-grid', { stagger: 0.15 });

  /* ===== COUNTER ANIMATIONS ===== */
  initCounters();

  function initCounters() {
    const counters = document.querySelectorAll('.counter');

    counters.forEach(counter => {
      const target = parseFloat(counter.dataset.target);
      const prefix = counter.dataset.prefix || '';
      const suffix = counter.dataset.suffix || '';
      const decimals = parseInt(counter.dataset.decimals) || 0;

      if (prefersReducedMotion) {
        counter.textContent = prefix + formatNumber(target, decimals) + suffix;
        return;
      }

      ScrollTrigger.create({
        trigger: counter,
        start: 'top 90%',
        once: true,
        onEnter: () => {
          const obj = { val: 0 };
          gsap.to(obj, {
            val: target,
            duration: 1.8,
            ease: 'power2.out',
            onUpdate: () => {
              counter.textContent = prefix + formatNumber(obj.val, decimals) + suffix;
            },
          });
        },
      });
    });
  }

  function formatNumber(num, decimals) {
    if (decimals > 0) {
      return num.toFixed(decimals).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    }
    return Math.round(num).toLocaleString('en-US');
  }

  /* ===== FORM HANDLING ===== */
  const form = document.getElementById('apply-form');
  const submitBtn = document.getElementById('submit-btn');
  const successEl = document.getElementById('form-success');

  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();

      const required = form.querySelectorAll('[required]');
      let valid = true;

      required.forEach(field => {
        field.classList.remove('error');
        if (!field.value.trim()) {
          field.classList.add('error');
          valid = false;
        }
      });

      const niches = form.querySelectorAll('input[name="niches"]:checked');
      const nichesError = document.getElementById('niches-error');
      if (niches.length === 0) {
        valid = false;
        if (nichesError) nichesError.hidden = false;
      } else {
        if (nichesError) nichesError.hidden = true;
      }

      if (!valid) {
        const firstError = form.querySelector('.error') || form.querySelector('input[name="niches"]');
        if (firstError) {
          firstError.focus();
          firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        return;
      }

      submitBtn.classList.add('loading');
      submitBtn.disabled = true;

      const formData = new FormData(form);
      const data = Object.fromEntries(formData.entries());
      data.niches = Array.from(niches).map(cb => cb.value);

      try {
        /* TODO: Replace with actual webhook endpoint */
        await new Promise(resolve => setTimeout(resolve, 1500));

        form.hidden = true;
        successEl.hidden = false;
        successEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      } catch {
        submitBtn.classList.remove('loading');
        submitBtn.disabled = false;
        alert('Something went wrong. Please try again or email us directly.');
      }
    });

    form.querySelectorAll('[required]').forEach(field => {
      field.addEventListener('blur', () => {
        if (!field.value.trim()) {
          field.classList.add('error');
        } else {
          field.classList.remove('error');
        }
      });
    });
  }
});
