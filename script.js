/* ==========================================================================
   MRGAUTAMSKR — portfolio interactions
   Vanilla JS, no dependencies. Everything runs in the browser.
   ========================================================================== */
(function () {
  'use strict';

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const html = document.documentElement;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const EMAIL = 'qgautam0z@gmail.com';
  const icon = (name, cls = 'ico') => `<svg class="${cls}" aria-hidden="true"><use href="#i-${name}"></use></svg>`;
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const pad2 = (value) => String(value).padStart(2, '0');

  /* ---------- Theme ---------- */
  const themeToggle = $('#themeToggle');
  const themeMeta = $('meta[name="theme-color"]');

  function applyTheme(theme, persist = true) {
    const next = theme === 'light' ? 'light' : 'dark';
    html.dataset.theme = next;
    if (persist) {
      try { localStorage.setItem('mrgs-theme', next); } catch (e) {}
    }
    if (themeMeta) themeMeta.setAttribute('content', next === 'light' ? '#F3EEE3' : '#080C09');
    if (themeToggle) {
      const target = next === 'dark' ? 'light' : 'dark';
      themeToggle.setAttribute('aria-label', `Switch to ${target} theme`);
      themeToggle.title = `Switch to ${target} theme`;
    }
    if (typeof window.__refreshHeroCanvas === 'function') window.__refreshHeroCanvas();
  }

  applyTheme(html.dataset.theme || 'dark', false);

  themeToggle?.addEventListener('click', () => {
    const next = html.dataset.theme === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    showToast(next === 'light' ? 'Lights on — light theme active' : 'Lights off — dark theme active');
  });

  /* ---------- Toast ---------- */
  let toastTimer = 0;
  function showToast(message) {
    const toast = $('#toast');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove('is-visible'), 2600);
  }

  /* ---------- Copy email ---------- */
  async function copyText(text) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (e) {}
    try {
      const area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0';
      document.body.appendChild(area);
      area.select();
      const ok = document.execCommand('copy');
      area.remove();
      return ok;
    } catch (e) {
      return false;
    }
  }

  document.addEventListener('click', async (event) => {
    const trigger = event.target.closest('[data-copy]');
    if (!trigger) return;
    const text = trigger.dataset.copy || EMAIL;
    const ok = await copyText(text);
    if (ok) showToast('Email copied — talk soon ✦');
    else showToast(`Email: ${text}`);
  });

  /* ---------- Header, scroll progress, active nav ---------- */
  const header = $('#siteHeader');
  const progressBar = $('#scrollProgress');
  const navLinks = $$('.nav-links a');
  const navSections = navLinks.map((link) => $(link.getAttribute('href'))).filter(Boolean);
  let scrollTicking = false;

  function onScroll() {
    const y = window.scrollY || window.pageYOffset || 0;
    header?.classList.toggle('is-scrolled', y > 16);
    if (progressBar) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      progressBar.style.transform = `scaleX(${max > 0 ? clamp(y / max, 0, 1) : 0})`;
    }
    if (navSections.length) {
      let current = navSections[0].id;
      const marker = window.innerHeight * 0.38;
      for (const section of navSections) {
        if (section.getBoundingClientRect().top <= marker) current = section.id;
      }
      const atBottom = window.innerHeight + y >= document.documentElement.scrollHeight - 2;
      if (atBottom) current = navSections[navSections.length - 1].id;
      navLinks.forEach((link) => link.classList.toggle('is-active', link.getAttribute('href') === `#${current}`));
    }
  }

  window.addEventListener('scroll', () => {
    if (scrollTicking) return;
    scrollTicking = true;
    window.requestAnimationFrame(() => {
      onScroll();
      scrollTicking = false;
    });
  }, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile menu ---------- */
  const menuBtn = $('#menuBtn');
  const mobileMenu = $('#mobileMenu');

  function openMenu() {
    if (!menuBtn || !mobileMenu) return;
    mobileMenu.hidden = false;
    window.requestAnimationFrame(() => mobileMenu.classList.add('is-open'));
    menuBtn.setAttribute('aria-expanded', 'true');
    menuBtn.setAttribute('aria-label', 'Close menu');
    header?.classList.add('menu-open');
    document.body.classList.add('menu-open');
    window.setTimeout(() => mobileMenu.querySelector('a')?.focus(), 60);
  }

  function closeMenu(returnFocus = false) {
    if (!menuBtn || !mobileMenu || mobileMenu.hidden) return;
    const hadFocus = mobileMenu.contains(document.activeElement);
    mobileMenu.classList.remove('is-open');
    menuBtn.setAttribute('aria-expanded', 'false');
    menuBtn.setAttribute('aria-label', 'Open menu');
    header?.classList.remove('menu-open');
    document.body.classList.remove('menu-open');
    const finish = () => {
      if (menuBtn.getAttribute('aria-expanded') === 'false') mobileMenu.hidden = true;
    };
    if (reduceMotion.matches) finish();
    else window.setTimeout(finish, 200);
    if (returnFocus || hadFocus) menuBtn.focus({ preventScroll: true });
  }

  menuBtn?.addEventListener('click', () => {
    if (menuBtn.getAttribute('aria-expanded') === 'true') closeMenu(true);
    else openMenu();
  });
  mobileMenu?.addEventListener('click', (event) => {
    if (event.target.closest('a')) closeMenu(false);
  });
  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menuBtn?.getAttribute('aria-expanded') === 'true') closeMenu(true);
  });
  window.addEventListener('resize', () => {
    if (window.innerWidth > 1080) closeMenu(false);
  }, { passive: true });

  /* ---------- Reveal on scroll ---------- */
  const revealEls = $$('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion.matches) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  /* ---------- Animated counters ---------- */
  const counters = $$('[data-count]');
  let countersPlayed = false;

  function playCounters() {
    if (countersPlayed) return;
    countersPlayed = true;
    counters.forEach((el) => {
      const target = parseInt(el.dataset.count, 10) || 0;
      const pad = parseInt(el.dataset.pad, 10) || 0;
      if (reduceMotion.matches) {
        el.textContent = pad ? String(target).padStart(pad, '0') : String(target);
        return;
      }
      const duration = 1500;
      const start = performance.now();
      const tick = (now) => {
        const progress = clamp((now - start) / duration, 0, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const value = Math.round(target * eased);
        el.textContent = pad ? String(value).padStart(pad, '0') : String(value);
        if (progress < 1) window.requestAnimationFrame(tick);
      };
      window.requestAnimationFrame(tick);
    });
  }

  const statsEl = $('.stats');
  if (statsEl && 'IntersectionObserver' in window && !reduceMotion.matches) {
    const statsObserver = new IntersectionObserver((entries, observer) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        playCounters();
        observer.disconnect();
      }
    }, { threshold: 0.35 });
    statsObserver.observe(statsEl);
  } else {
    playCounters();
  }

  /* ---------- Tool card spotlight ---------- */
  $$('.tool-card').forEach((card) => {
    card.addEventListener('pointermove', (event) => {
      if (event.pointerType === 'touch') return;
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${event.clientX - rect.left}px`);
      card.style.setProperty('--my', `${event.clientY - rect.top}px`);
    });
  });

  /* ---------- Hero parallax ---------- */
  const heroArt = $('#heroArt');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  if (heroArt && finePointer.matches && !reduceMotion.matches) {
    const layers = $$('[data-depth]', heroArt);
    let parallaxRaf = 0;
    heroArt.addEventListener('pointermove', (event) => {
      const rect = heroArt.getBoundingClientRect();
      const nx = clamp((event.clientX - rect.left) / rect.width - 0.5, -0.5, 0.5) * 2;
      const ny = clamp((event.clientY - rect.top) / rect.height - 0.5, -0.5, 0.5) * 2;
      if (parallaxRaf) cancelAnimationFrame(parallaxRaf);
      parallaxRaf = window.requestAnimationFrame(() => {
        layers.forEach((layer) => {
          const depth = parseFloat(layer.dataset.depth) || 0;
          layer.style.setProperty('--tx', `${(nx * depth * 150).toFixed(2)}px`);
          layer.style.setProperty('--ty', `${(ny * depth * 150).toFixed(2)}px`);
        });
      });
    });
    heroArt.addEventListener('pointerleave', () => {
      layers.forEach((layer) => {
        layer.style.setProperty('--tx', '0px');
        layer.style.setProperty('--ty', '0px');
      });
    });
  }

  /* ---------- Footer year & IST clock ---------- */
  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
  const istEl = $('#istTime');
  function updateClock() {
    if (!istEl) return;
    try {
      istEl.textContent = new Intl.DateTimeFormat('en-IN', {
        timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hour12: false
      }).format(new Date());
    } catch (e) {
      istEl.textContent = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
    }
  }
  updateClock();
  window.setInterval(updateClock, 30000);

  /* ---------- Contact form (composes a mailto:) ---------- */
  const contactForm = $('#contactForm');
  const formNote = $('#formNote');
  if (contactForm && formNote) {
    const defaultNote = formNote.textContent;
    const fields = [
      { el: $('#cfName'), validate: (value) => value.trim().length >= 2, message: 'Please tell me your name.' },
      { el: $('#cfEmail'), validate: (value) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim()), message: 'Please enter a valid email address.' },
      { el: $('#cfMessage'), validate: (value) => value.trim().length >= 10, message: 'Tell me a little more — at least 10 characters.' }
    ].filter((field) => field.el);

    const resetNote = () => {
      formNote.classList.remove('is-error', 'is-ok');
      formNote.textContent = defaultNote;
    };

    fields.forEach((field) => {
      field.el.addEventListener('input', () => {
        field.el.closest('.field')?.classList.remove('has-error');
        resetNote();
      });
    });

    contactForm.addEventListener('submit', (event) => {
      event.preventDefault();
      let firstInvalid = null;
      let errorMessage = '';
      fields.forEach((field) => {
        const valid = field.validate(field.el.value);
        field.el.closest('.field')?.classList.toggle('has-error', !valid);
        if (!valid && !firstInvalid) {
          firstInvalid = field.el;
          errorMessage = field.message;
        }
      });
      if (firstInvalid) {
        formNote.textContent = errorMessage;
        formNote.classList.remove('is-ok');
        formNote.classList.add('is-error');
        firstInvalid.focus();
        return;
      }
      const name = $('#cfName').value.trim();
      const email = $('#cfEmail').value.trim();
      const message = $('#cfMessage').value.trim();
      const subject = `Hello Gautam — from ${name}`;
      const body = `Hi Gautam,\n\n${message}\n\n— ${name}\n${email}`;
      formNote.textContent = 'Opening your mail app… if nothing happens, email me directly at qgautam0z@gmail.com.';
      formNote.classList.remove('is-error');
      formNote.classList.add('is-ok');
      window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    });
  }

  /* ---------- Hero particle garden (Canvas 2D) ---------- */
  const heroCanvas = $('#gardenCanvas');
  if (heroCanvas) {
    const host = heroCanvas.parentElement;
    const ctx = heroCanvas.getContext('2d');
    const pointer = { x: -9999, y: -9999, active: false };
    let hw = 0, hh = 0, hdpr = 1, particles = [], heroRaf = 0, heroLast = 0, heroVisible = true;
    let palette = { colors: ['#C8F169', '#FF9C7A', '#B9A7FF', '#E9F5C9'], line: '244,240,230' };

    function readPalette() {
      palette = html.dataset.theme === 'light'
        ? { colors: ['#315F1C', '#B64E2D', '#5D45C9', '#5E8A2A'], line: '14,20,15' }
        : { colors: ['#C8F169', '#FF9C7A', '#B9A7FF', '#E9F5C9'], line: '244,240,230' };
    }

    function seedParticles() {
      const count = Math.round(clamp((hw * hh) / 14500, 24, 78));
      particles = Array.from({ length: count }, (_, i) => {
        const leaf = i % 4 === 0;
        const spark = !leaf && i % 9 === 4;
        return {
          x: Math.random() * hw,
          y: Math.random() * hh,
          r: leaf ? 4.2 + Math.random() * 5.2 : spark ? 2.2 + Math.random() * 1.8 : 1.1 + Math.random() * 2.1,
          vx: (Math.random() - 0.5) * 0.22,
          vy: -(0.06 + Math.random() * 0.22),
          rot: Math.random() * Math.PI * 2,
          vr: (Math.random() - 0.5) * 0.008,
          kind: leaf ? 'leaf' : spark ? 'spark' : 'dot',
          ci: i % 4,
          alpha: leaf ? 0.2 + Math.random() * 0.2 : 0.34 + Math.random() * 0.38,
          phase: Math.random() * Math.PI * 2
        };
      });
    }

    function drawHero(now, still = false) {
      if (!hw || !hh) return;
      const dt = still ? 0 : clamp((now - heroLast) / 16.667, 0, 2.4) || 1;
      heroLast = now;
      const t = now * 0.001;
      ctx.setTransform(hdpr, 0, 0, hdpr, 0, 0);
      ctx.clearRect(0, 0, hw, hh);

      // Advance and gently repel from the cursor.
      for (const p of particles) {
        if (still) break;
        p.x += (p.vx + Math.sin(t * 0.35 + p.phase) * 0.09) * dt;
        p.y += p.vy * dt;
        p.rot += p.vr * dt;
        if (p.y < -26) { p.y = hh + 20; p.x = Math.random() * hw; }
        if (p.x < -28) p.x = hw + 24;
        else if (p.x > hw + 28) p.x = -24;
        if (pointer.active) {
          const dx = p.x - pointer.x, dy = p.y - pointer.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 150 && dist > 0.1) {
            const push = (1 - dist / 150) * 0.6 * dt;
            p.x += (dx / dist) * push;
            p.y += (dy / dist) * push;
          }
        }
      }

      // Fine connecting threads, like mycelium in the dark.
      for (let i = 0; i < particles.length; i++) {
        const a = particles[i];
        for (let j = i + 1; j < particles.length; j++) {
          const b = particles[j];
          const dx = a.x - b.x, dy = a.y - b.y;
          const d2 = dx * dx + dy * dy;
          if (d2 > 14400) continue;
          const d = Math.sqrt(d2);
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.lineWidth = 0.8;
          ctx.strokeStyle = `rgba(${palette.line}, ${((1 - d / 120) * 0.12).toFixed(3)})`;
          ctx.stroke();
        }
      }

      for (const p of particles) {
        const color = palette.colors[p.ci];
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot + Math.sin(t * 0.4 + p.phase) * 0.18);
        if (p.kind === 'leaf') {
          ctx.globalAlpha = p.alpha;
          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.ellipse(0, 0, p.r * 1.7, p.r * 0.68, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = p.alpha * 0.55;
          ctx.strokeStyle = palette.colors[3];
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.moveTo(-p.r * 1.35, 0);
          ctx.lineTo(p.r * 1.35, 0);
          ctx.stroke();
        } else if (p.kind === 'spark') {
          ctx.globalAlpha = p.alpha + Math.sin(t * 1.6 + p.phase) * 0.12;
          ctx.strokeStyle = color;
          ctx.lineWidth = 1.25;
          ctx.lineCap = 'round';
          const r = p.r * 1.5;
          ctx.beginPath();
          ctx.moveTo(-r, 0); ctx.lineTo(r, 0);
          ctx.moveTo(0, -r); ctx.lineTo(0, r);
          ctx.stroke();
        } else {
          ctx.globalAlpha = p.alpha * 0.13;
          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.arc(0, 0, p.r * 3.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = p.alpha;
          ctx.beginPath();
          ctx.arc(0, 0, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
      ctx.globalAlpha = 1;
    }

    function heroFrame(now) {
      drawHero(now, false);
      if (heroVisible && !reduceMotion.matches && !document.hidden) {
        heroRaf = window.requestAnimationFrame(heroFrame);
      } else {
        heroRaf = 0;
      }
    }
    function heroStart() {
      if (heroRaf || reduceMotion.matches || !heroVisible || document.hidden) return;
      heroLast = performance.now();
      heroRaf = window.requestAnimationFrame(heroFrame);
    }
    function heroStop() {
      if (heroRaf) window.cancelAnimationFrame(heroRaf);
      heroRaf = 0;
    }
    function heroResize() {
      const rect = host.getBoundingClientRect();
      hw = Math.max(1, rect.width);
      hh = Math.max(1, rect.height);
      hdpr = Math.min(window.devicePixelRatio || 1, 2);
      heroCanvas.width = Math.round(hw * hdpr);
      heroCanvas.height = Math.round(hh * hdpr);
      seedParticles();
      drawHero(performance.now(), true);
    }

    window.__refreshHeroCanvas = function () {
      readPalette();
      if (reduceMotion.matches) drawHero(performance.now(), true);
    };

    host.addEventListener('pointermove', (event) => {
      if (event.pointerType === 'touch') return;
      const rect = host.getBoundingClientRect();
      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
      pointer.active = true;
    }, { passive: true });
    host.addEventListener('pointerleave', () => { pointer.active = false; });

    readPalette();
    heroResize();
    if ('ResizeObserver' in window) {
      new ResizeObserver(() => heroResize()).observe(host);
    } else {
      window.addEventListener('resize', heroResize, { passive: true });
    }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((entries) => {
        heroVisible = entries[0].isIntersecting;
        if (heroVisible) heroStart(); else heroStop();
      }, { threshold: 0.02 }).observe(host);
    }
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) heroStop(); else heroStart();
    });
    const onHeroMotionChange = () => {
      heroStop();
      if (reduceMotion.matches) drawHero(performance.now(), true);
      else heroStart();
    };
    if (reduceMotion.addEventListener) reduceMotion.addEventListener('change', onHeroMotionChange);
    else if (reduceMotion.addListener) reduceMotion.addListener(onHeroMotionChange);
    heroStart();
  }

  /* ---------- Playground: canvas garden ---------- */
  const gardenStage = $('#gardenStage');
  const gardenCanvas = $('#gardenPlay');
  if (gardenStage && gardenCanvas) {
    const gctx = gardenCanvas.getContext('2d');
    const countEl = $('#flowerCount');
    const hintEl = $('#gardenHint');
    const randomBtn = $('#plantRandom');
    const clearBtn = $('#clearGarden');
    const MAX_FLOWERS = 24;
    const PALETTES = [
      { petal: '#F7F1E3', petalDark: '#D3C4AC', center: '#F6C453', centerDark: '#CE8A24', rgb: '247,241,227' },
      { petal: '#FFA184', petalDark: '#DD6A4F', center: '#FFE08A', centerDark: '#D49B35', rgb: '255,161,132' },
      { petal: '#F6A6C1', petalDark: '#D46C96', center: '#FFE8AC', centerDark: '#D4A13A', rgb: '246,166,193' },
      { petal: '#D7F78B', petalDark: '#9CCB52', center: '#FFF4D0', centerDark: '#D3B45B', rgb: '215,247,139' },
      { petal: '#C3B1FF', petalDark: '#8A73DF', center: '#F6C453', centerDark: '#CE8A24', rgb: '195,177,255' },
      { petal: '#FFD166', petalDark: '#DE9F2D', center: '#B64E2D', centerDark: '#7E2F1A', rgb: '255,209,102' },
      { petal: '#9AD8FF', petalDark: '#5AA6DC', center: '#FFF0B8', centerDark: '#D3B45B', rgb: '154,216,255' },
      { petal: '#FFB199', petalDark: '#DD795E', center: '#FFE08A', centerDark: '#D49B35', rgb: '255,177,153' }
    ];

    let gw = 0, gh = 0, gdpr = 1, gRaf = 0, gardenVisible = true, lastRenderTime = 0;
    const flowers = [];
    const sparkles = [];
    const pollen = [];
    const blades = [];

    const easeOutBack = (t) => {
      const c1 = 1.70158, c3 = c1 + 1;
      return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
    };

    function seededRandom(seed) {
      let s = seed >>> 0;
      return () => {
        s = (s + 0x6D2B79F5) >>> 0;
        let t = s;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    }

    (function seedScenery() {
      const rand = seededRandom(202606);
      for (let i = 0; i < 44; i++) {
        blades.push({ x: rand(), h: 0.035 + rand() * 0.07, lean: (rand() - 0.5) * 0.9, shade: rand(), phase: rand() * Math.PI * 2 });
      }
      for (let i = 0; i < 24; i++) {
        pollen.push({ x: 0.04 + rand() * 0.92, y: 0.16 + rand() * 0.68, phase: rand() * Math.PI * 2, speed: 0.0004 + rand() * 0.0007, amp: 10 + rand() * 26, r: 0.9 + rand() * 1.8, gold: i % 3 === 0 });
      }
    })();

    function updateGardenCount() {
      if (countEl) countEl.textContent = pad2(flowers.length);
    }

    function setHint(visible) {
      if (!hintEl) return;
      hintEl.classList.toggle('is-hidden', !visible);
      hintEl.setAttribute('aria-hidden', visible ? 'false' : 'true');
    }

    function makeFlower(nx, ny, overrides = {}) {
      const r = Math.random;
      const roll = r();
      const type = roll < 0.5 ? 'daisy' : roll < 0.78 ? 'poppy' : 'tulip';
      const base = {
        nx, ny,
        pi: Math.floor(r() * PALETTES.length),
        type,
        size: 0.82 + r() * 0.36,
        petals: type === 'daisy' ? 6 + Math.floor(r() * 3) : type === 'poppy' ? 4 + Math.floor(r() * 2) : 3,
        lean: (r() - 0.5) * 0.24,
        tall: 0.15 + r() * 0.7,
        phase: r() * Math.PI * 2,
        speed: 0.72 + r() * 0.45,
        leafSide: r() > 0.5 ? 1 : -1,
        born: -1e9
      };
      return Object.assign(base, overrides);
    }

    function plantFlower(nx, ny, overrides = {}, fromUser = false) {
      const flower = makeFlower(nx, ny, overrides);
      if (fromUser && !overrides.born) flower.born = reduceMotion.matches ? -1e9 : performance.now();
      flowers.push(flower);
      if (flowers.length > MAX_FLOWERS) flowers.shift();
      if (fromUser) {
        setHint(false);
        if (!reduceMotion.matches) {
          const pal = PALETTES[flower.pi];
          const baseR = clamp(gh * 0.094, 35, 49) * flower.size;
          const tipX = nx * gw + flower.lean * baseR;
          const tipY = ny * gh - baseR * (2.15 + flower.tall * 1.15);
          for (let i = 0; i < 10; i++) {
            const angle = (Math.PI * 2 * i) / 10 + Math.random() * 0.5;
            const speed = 22 + Math.random() * 62;
            sparkles.push({
              x: tipX + Math.cos(angle) * baseR * 0.4,
              y: tipY + Math.sin(angle) * baseR * 0.4,
              vx: Math.cos(angle) * speed,
              vy: Math.sin(angle) * speed - 18,
              born: flower.born,
              life: 520 + Math.random() * 380,
              size: 1.2 + Math.random() * 1.9,
              color: i % 3 === 0 ? '#F6F0DC' : pal.petal
            });
          }
        }
      }
      updateGardenCount();
      if (reduceMotion.matches) renderGarden(performance.now(), true);
    }

    function plantRandom() {
      let best = null, bestScore = -1;
      for (let attempt = 0; attempt < 9; attempt++) {
        const cand = { nx: 0.09 + Math.random() * 0.82, ny: 0.61 + Math.random() * 0.22 };
        let nearest = 9;
        for (const f of flowers) {
          nearest = Math.min(nearest, Math.hypot((cand.nx - f.nx) * 1.55, cand.ny - f.ny));
        }
        if (nearest > bestScore) { bestScore = nearest; best = cand; }
      }
      plantFlower(best.nx, best.ny, {}, true);
    }

    function clearGarden() {
      flowers.length = 0;
      sparkles.length = 0;
      updateGardenCount();
      setHint(true);
      renderGarden(performance.now(), true);
    }

    function petalPath(r, w) {
      gctx.beginPath();
      gctx.moveTo(0, -r * 0.1);
      gctx.bezierCurveTo(-w, -r * 0.3, -w * 0.86, -r * 0.82, 0, -r);
      gctx.bezierCurveTo(w * 0.86, -r * 0.82, w, -r * 0.3, 0, -r * 0.1);
      gctx.closePath();
    }

    function drawPetal(r, w, pal, alpha = 1) {
      const grad = gctx.createLinearGradient(0, 0, 0, -r);
      grad.addColorStop(0, pal.petalDark);
      grad.addColorStop(0.55, pal.petal);
      grad.addColorStop(1, pal.petal);
      gctx.globalAlpha = alpha;
      gctx.fillStyle = grad;
      petalPath(r, w);
      gctx.fill();
      gctx.globalAlpha = alpha * 0.5;
      gctx.strokeStyle = 'rgba(8,20,12,.3)';
      gctx.lineWidth = 0.9;
      gctx.stroke();
      gctx.globalAlpha = alpha * 0.4;
      gctx.strokeStyle = '#FFFFFF';
      gctx.lineWidth = Math.max(1, r * 0.022);
      gctx.lineCap = 'round';
      gctx.beginPath();
      gctx.moveTo(0, -r * 0.24);
      gctx.lineTo(0, -r * 0.68);
      gctx.stroke();
      gctx.globalAlpha = 1;
    }

    function drawHead(f, R) {
      const pal = PALETTES[f.pi];
      const twoPi = Math.PI * 2;
      if (f.type === 'tulip') {
        // side petals, then the overlapping centre one
        [[-0.6, 0.92], [0.6, 0.92], [0, 1]].forEach(([angle, k], index) => {
          gctx.save();
          gctx.rotate(angle + f.tilt * 0.4);
          drawPetal(R * 1.1 * k, R * 0.48 * (index === 2 ? 1 : 0.92), pal, index === 2 ? 1 : 0.94);
          gctx.restore();
        });
        gctx.globalAlpha = 0.55;
        gctx.fillStyle = '#FFF4D0';
        gctx.beginPath();
        gctx.ellipse(0, -R * 0.22, R * 0.1, R * 0.22, 0, 0, twoPi);
        gctx.fill();
        gctx.globalAlpha = 1;
        return;
      }

      if (f.type === 'poppy') {
        const n = f.petals;
        gctx.save();
        gctx.rotate(f.tilt + Math.PI / n);
        for (let i = 0; i < n; i++) {
          gctx.save();
          gctx.rotate((i * twoPi) / n);
          drawPetal(R * 0.9, R * 0.58, pal, 0.5);
          gctx.restore();
        }
        gctx.restore();
        for (let i = 0; i < n; i++) {
          gctx.save();
          gctx.rotate(f.tilt + (i * twoPi) / n);
          drawPetal(R, R * 0.64, pal, 1);
          gctx.restore();
        }
        const cg = gctx.createRadialGradient(-R * 0.07, -R * 0.08, R * 0.02, 0, 0, R * 0.31);
        cg.addColorStop(0, pal.center);
        cg.addColorStop(0.65, pal.center);
        cg.addColorStop(1, pal.centerDark);
        gctx.fillStyle = cg;
        gctx.beginPath();
        gctx.arc(0, 0, R * 0.3, 0, twoPi);
        gctx.fill();
        gctx.strokeStyle = 'rgba(8,18,10,.35)';
        gctx.lineWidth = Math.max(1, R * 0.025);
        gctx.beginPath();
        gctx.arc(0, 0, R * 0.31, 0, twoPi);
        gctx.stroke();
        gctx.fillStyle = 'rgba(8,18,10,.45)';
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * twoPi + 0.3;
          gctx.beginPath();
          gctx.arc(Math.cos(a) * R * 0.19, Math.sin(a) * R * 0.19, Math.max(1, R * 0.028), 0, twoPi);
          gctx.fill();
        }
        return;
      }

      // Daisy
      const n = f.petals;
      gctx.save();
      gctx.rotate(f.tilt + Math.PI / n);
      for (let i = 0; i < n; i++) {
        gctx.save();
        gctx.rotate((i * twoPi) / n);
        drawPetal(R * 0.9, R * 0.2, pal, 0.62);
        gctx.restore();
      }
      gctx.restore();
      for (let i = 0; i < n; i++) {
        gctx.save();
        gctx.rotate(f.tilt + (i * twoPi) / n);
        drawPetal(R, R * 0.22, pal, 1);
        gctx.restore();
      }
      const dg = gctx.createRadialGradient(-R * 0.06, -R * 0.07, R * 0.02, 0, 0, R * 0.28);
      dg.addColorStop(0, '#FFF3C4');
      dg.addColorStop(0.45, pal.center);
      dg.addColorStop(1, pal.centerDark);
      gctx.fillStyle = dg;
      gctx.beginPath();
      gctx.arc(0, 0, R * 0.27, 0, twoPi);
      gctx.fill();
      gctx.strokeStyle = 'rgba(8,18,10,.3)';
      gctx.lineWidth = Math.max(1, R * 0.022);
      gctx.stroke();
      gctx.fillStyle = 'rgba(8,18,10,.35)';
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * twoPi + f.phase;
        gctx.beginPath();
        gctx.arc(Math.cos(a) * R * 0.15, Math.sin(a) * R * 0.15, Math.max(0.9, R * 0.026), 0, twoPi);
        gctx.fill();
      }
    }

    function drawFlower(f, now, still) {
      const bx = f.nx * gw, by = f.ny * gh;
      const baseR = clamp(gh * 0.094, 35, 49);
      const R = baseR * f.size;
      const stemProgress = still ? 1 : clamp((now - f.born) / 760, 0, 1);
      const grow = 1 - Math.pow(1 - stemProgress, 3);
      if (grow <= 0.001) return;
      const bloomT = still ? 1 : clamp((now - f.born - 260) / 640, 0, 1);
      const bloom = bloomT <= 0 ? 0 : easeOutBack(bloomT);
      const swayAmp = R * 0.11 * grow;
      const sway = still ? 0
        : Math.sin(now * 0.00105 * f.speed + f.phase) * swayAmp
          + Math.sin(now * 0.002 + f.phase * 1.7) * swayAmp * 0.32;
      const stemH = R * (2.15 + f.tall * 1.15) * grow;
      const tipX = bx + f.lean * R * grow + sway;
      const tipY = by - stemH;
      const ctrlX = bx + f.lean * R * 0.22 * grow + sway * 0.35;
      const ctrlY = by - stemH * 0.56;
      const pal = PALETTES[f.pi];

      // Soft ground shadow
      gctx.save();
      gctx.globalAlpha = grow * 0.4;
      gctx.fillStyle = '#020604';
      gctx.beginPath();
      gctx.ellipse(bx, by + 3, R * 0.62, R * 0.17, 0, 0, Math.PI * 2);
      gctx.fill();
      gctx.restore();

      // Stem
      const stemGrad = gctx.createLinearGradient(bx, by, tipX, tipY);
      stemGrad.addColorStop(0, '#235A36');
      stemGrad.addColorStop(0.5, '#4B9752');
      stemGrad.addColorStop(1, '#7DC56A');
      gctx.save();
      gctx.strokeStyle = stemGrad;
      gctx.lineWidth = Math.max(2.1, R * 0.078);
      gctx.lineCap = 'round';
      gctx.beginPath();
      gctx.moveTo(bx, by);
      gctx.quadraticCurveTo(ctrlX, ctrlY, tipX, tipY);
      gctx.stroke();
      // gentle highlight along the stem
      gctx.globalAlpha = 0.25;
      gctx.strokeStyle = '#DDF5C0';
      gctx.lineWidth = Math.max(0.9, R * 0.025);
      gctx.beginPath();
      gctx.moveTo(bx - R * 0.03, by - stemH * 0.12);
      gctx.quadraticCurveTo(ctrlX - R * 0.03, ctrlY, tipX - R * 0.02, tipY + stemH * 0.1);
      gctx.stroke();
      gctx.restore();

      // Leaves
      const leafT = [0.3, 0.56];
      for (let i = 0; i < 2; i++) {
        const t = leafT[i];
        const leafProgress = clamp((stemProgress - t * 0.7) / 0.34, 0, 1);
        if (leafProgress <= 0.01) continue;
        const px = (1 - t) * (1 - t) * bx + 2 * (1 - t) * t * ctrlX + t * t * tipX;
        const py = (1 - t) * (1 - t) * by + 2 * (1 - t) * t * ctrlY + t * t * tipY;
        const tx = 2 * (1 - t) * (ctrlX - bx) + 2 * t * (tipX - ctrlX);
        const ty = 2 * (1 - t) * (ctrlY - by) + 2 * t * (tipY - ctrlY);
        const tangent = Math.atan2(ty, tx);
        const side = f.leafSide * (i === 0 ? 1 : -1);
        const len = R * (i === 0 ? 0.86 : 0.68) * (0.35 + 0.65 * leafProgress);
        gctx.save();
        gctx.translate(px, py);
        gctx.rotate(tangent + side * 0.86);
        gctx.globalAlpha = leafProgress;
        const lgrad = gctx.createLinearGradient(0, 0, len, 0);
        lgrad.addColorStop(0, '#2F6B3E');
        lgrad.addColorStop(0.6, '#4C9952');
        lgrad.addColorStop(1, '#86CE70');
        gctx.fillStyle = lgrad;
        gctx.beginPath();
        gctx.moveTo(0, 0);
        gctx.bezierCurveTo(len * 0.28, -len * 0.42, len * 0.72, -len * 0.36, len, 0);
        gctx.bezierCurveTo(len * 0.72, len * 0.36, len * 0.28, len * 0.42, 0, 0);
        gctx.closePath();
        gctx.fill();
        gctx.globalAlpha = leafProgress * 0.45;
        gctx.strokeStyle = '#DDF5C0';
        gctx.lineWidth = Math.max(0.8, len * 0.035);
        gctx.beginPath();
        gctx.moveTo(len * 0.08, 0);
        gctx.quadraticCurveTo(len * 0.5, -len * 0.05, len * 0.86, 0);
        gctx.stroke();
        gctx.restore();
      }

      if (bloom > 0.01) {
        // Halo behind the bloom
        const glowR = R * 2.15 * Math.max(bloom, 0.2);
        const glow = gctx.createRadialGradient(tipX, tipY, 0, tipX, tipY, glowR);
        glow.addColorStop(0, `rgba(${pal.rgb}, .16)`);
        glow.addColorStop(1, `rgba(${pal.rgb}, 0)`);
        gctx.fillStyle = glow;
        gctx.beginPath();
        gctx.arc(tipX, tipY, glowR, 0, Math.PI * 2);
        gctx.fill();

        gctx.save();
        gctx.translate(tipX, tipY);
        gctx.rotate(f.lean * 0.16 + (still ? 0 : Math.sin(now * 0.00105 * f.speed + f.phase + 0.8) * 0.055));
        gctx.scale(bloom, bloom);
        drawHead(f, R);
        gctx.restore();
      }
    }

    function drawScenery(now, still) {
      const t = still ? 0 : now * 0.001;
      const ground = gctx.createLinearGradient(0, gh * 0.56, 0, gh);
      ground.addColorStop(0, 'rgba(5,14,9,0)');
      ground.addColorStop(0.7, 'rgba(5,14,9,.42)');
      ground.addColorStop(1, 'rgba(3,9,6,.86)');
      gctx.fillStyle = ground;
      gctx.fillRect(0, gh * 0.56, gw, gh * 0.44);

      // Grass blades along the bottom edge
      gctx.lineCap = 'round';
      for (const b of blades) {
        const baseX = b.x * gw;
        const bladeH = b.h * gh;
        const sway = still ? 0 : Math.sin(t * 0.7 + b.phase) * 6 + Math.sin(t * 1.3 + b.phase) * 2;
        gctx.globalAlpha = 0.2 + b.shade * 0.26;
        gctx.strokeStyle = b.shade > 0.62 ? '#9AD37A' : '#3D8050';
        gctx.lineWidth = 1 + b.shade * 1.3;
        gctx.beginPath();
        gctx.moveTo(baseX, gh + 4);
        gctx.quadraticCurveTo(baseX + b.lean * bladeH * 0.4, gh - bladeH * 0.55, baseX + b.lean * bladeH + sway, gh - bladeH);
        gctx.stroke();
      }
      gctx.globalAlpha = 1;
    }

    function drawPollen(now, still) {
      const t = still ? 0 : now;
      for (const p of pollen) {
        const x = p.x * gw + Math.sin(t * p.speed + p.phase) * p.amp;
        const y = p.y * gh + Math.cos(t * p.speed * 0.8 + p.phase) * p.amp * 0.4;
        const twinkle = 0.35 + 0.35 * Math.sin(t * 0.0014 + p.phase * 2);
        const alpha = still ? 0.4 : twinkle;
        const col = p.gold ? '246,196,83' : '200,241,105';
        gctx.fillStyle = `rgba(${col}, ${(alpha * 0.16).toFixed(3)})`;
        gctx.beginPath();
        gctx.arc(x, y, p.r * 4.2, 0, Math.PI * 2);
        gctx.fill();
        gctx.fillStyle = `rgba(${col}, ${alpha.toFixed(3)})`;
        gctx.beginPath();
        gctx.arc(x, y, p.r, 0, Math.PI * 2);
        gctx.fill();
      }
    }

    function drawSparkles(now) {
      for (let i = sparkles.length - 1; i >= 0; i--) {
        const s = sparkles[i];
        const age = (now - s.born) / s.life;
        if (age >= 1) { sparkles.splice(i, 1); continue; }
        if (age < 0) continue;
        const sec = (now - s.born) / 1000;
        const x = s.x + s.vx * sec;
        const y = s.y + s.vy * sec + 46 * sec * sec;
        const alpha = 1 - age;
        const r = s.size * (0.6 + alpha * 0.8);
        gctx.save();
        gctx.translate(x, y);
        gctx.globalAlpha = alpha;
        gctx.strokeStyle = s.color;
        gctx.lineWidth = 1.3;
        gctx.lineCap = 'round';
        gctx.beginPath();
        gctx.moveTo(-r * 2, 0); gctx.lineTo(r * 2, 0);
        gctx.moveTo(0, -r * 2); gctx.lineTo(0, r * 2);
        gctx.stroke();
        gctx.restore();
      }
    }

    function renderGarden(now, still = false) {
      if (!gw || !gh) return;
      lastRenderTime = now;
      gctx.setTransform(gdpr, 0, 0, gdpr, 0, 0);
      gctx.clearRect(0, 0, gw, gh);
      drawScenery(now, still);
      drawPollen(now, still);
      const ordered = flowers.slice().sort((a, b) => a.ny - b.ny);
      for (const f of ordered) drawFlower(f, now, still);
      if (!still) drawSparkles(now);
    }

    function gardenFrame(now) {
      renderGarden(now, false);
      if (gardenVisible && !reduceMotion.matches && !document.hidden) {
        gRaf = window.requestAnimationFrame(gardenFrame);
      } else {
        gRaf = 0;
      }
    }
    function gardenStart() {
      if (gRaf || reduceMotion.matches || !gardenVisible || document.hidden) return;
      gRaf = window.requestAnimationFrame(gardenFrame);
    }
    function gardenStop() {
      if (gRaf) window.cancelAnimationFrame(gRaf);
      gRaf = 0;
    }
    function gardenResize() {
      const rect = gardenStage.getBoundingClientRect();
      gw = Math.max(1, rect.width);
      gh = Math.max(1, rect.height);
      gdpr = Math.min(window.devicePixelRatio || 1, 2);
      gardenCanvas.width = Math.round(gw * gdpr);
      gardenCanvas.height = Math.round(gh * gdpr);
      sparkles.length = 0;
      renderGarden(performance.now(), reduceMotion.matches);
    }

    // A hand-picked opening bouquet so the garden looks composed on first paint.
    [
      { nx: 0.1, ny: 0.81, pi: 2, type: 'daisy', petals: 7, size: 0.95, tall: 0.52, lean: 0.04, leafSide: 1, phase: 0.4 },
      { nx: 0.29, ny: 0.86, pi: 5, type: 'poppy', petals: 5, size: 1.02, tall: 0.3, lean: -0.07, leafSide: -1, phase: 2.1 },
      { nx: 0.47, ny: 0.82, pi: 4, type: 'tulip', size: 0.98, tall: 0.5, lean: 0.06, leafSide: 1, phase: 4.2 },
      { nx: 0.67, ny: 0.86, pi: 0, type: 'daisy', petals: 6, size: 0.9, tall: 0.34, lean: -0.05, leafSide: -1, phase: 1.3 },
      { nx: 0.89, ny: 0.82, pi: 1, type: 'poppy', petals: 4, size: 1, tall: 0.56, lean: 0.09, leafSide: 1, phase: 3.3 }
    ].forEach((item) => flowers.push(makeFlower(item.nx, item.ny, item)));
    updateGardenCount();

    gardenCanvas.addEventListener('pointerdown', (event) => {
      if (event.pointerType === 'mouse' && event.button !== 0) return;
      const rect = gardenCanvas.getBoundingClientRect();
      const nx = clamp((event.clientX - rect.left) / rect.width, 0.06, 0.94);
      const ny = clamp((event.clientY - rect.top) / rect.height, 0.56, 0.86);
      plantFlower(nx, ny, {}, true);
    });
    randomBtn?.addEventListener('click', () => plantRandom());
    clearBtn?.addEventListener('click', () => clearGarden());

    if ('ResizeObserver' in window) {
      new ResizeObserver(() => gardenResize()).observe(gardenStage);
    } else {
      window.addEventListener('resize', gardenResize, { passive: true });
    }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((entries) => {
        gardenVisible = entries[0].isIntersecting;
        if (gardenVisible) {
          gardenResize();
          gardenStart();
        } else {
          gardenStop();
        }
      }, { threshold: 0.05 }).observe(gardenStage);
    }
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) gardenStop(); else gardenStart();
    });
    const onGardenMotionChange = () => {
      gardenStop();
      if (reduceMotion.matches) {
        flowers.forEach((f) => { f.born = -1e9; });
        renderGarden(performance.now(), true);
      } else {
        gardenStart();
      }
    };
    if (reduceMotion.addEventListener) reduceMotion.addEventListener('change', onGardenMotionChange);
    else if (reduceMotion.addListener) reduceMotion.addListener(onGardenMotionChange);

    gardenResize();
    gardenStart();
  }

  /* ---------- Case study dialog ---------- */
  const CASE_STUDIES = {
    'walora': {
      tag: 'Full-stack product',
      tagClass: 'pill-lime',
      title: 'Walora',
      tagline: 'Every rupee, accounted for.',
      img: 'assets/shots/walora-dashboard.jpg',
      alt: 'Walora expense tracker dashboard with spending trends and category breakdown',
      caption: 'Walora — dashboard with demo data',
      url: 'walora-rho.vercel.app',
      meta: [
        ['My role', 'Design, frontend, API & data'],
        ['Type', 'Personal finance web app'],
        ['Status', 'Live on Vercel']
      ],
      summary: 'Walora is a personal expense tracker built to answer one everyday question without spreadsheet fatigue: where did my money actually go? It pairs a calm, readable dashboard with the practical tools needed to plan a month and stick to it.',
      points: [
        'JWT authentication with bcrypt-hashed passwords and protected routes.',
        'Expense, budget, report and analytics flows backed by an Express 5 REST API.',
        'Supabase PostgreSQL in production, with a zero-config SQLite fallback for local development.',
        'CSV export and clear category breakdowns so monthly spending is easy to read and act on.'
      ],
      tech: ['React 18', 'Vite 6', 'Express 5', 'Supabase', 'PostgreSQL', 'SQLite', 'JWT', 'bcrypt'],
      links: [
        { label: 'Visit live site', href: 'https://walora-rho.vercel.app', icon: 'arrow', primary: true, external: true },
        { label: 'Source on GitHub', href: 'https://github.com/mrgautamskr2/walora', icon: 'github', external: true }
      ]
    },
    'caption-studio': {
      tag: 'AI-powered tool',
      tagClass: 'pill-lilac',
      title: 'Caption Studio',
      tagline: 'Captions that move with the voice.',
      img: 'assets/shots/caption-studio.jpg',
      alt: 'Caption Studio interface with caption style controls and a Hindi live preview',
      caption: 'Caption Studio — Hindi caption preview',
      url: 'Runs locally · no public URL',
      meta: [
        ['My role', 'Full-stack & caption pipeline'],
        ['Type', 'Local-first AI tool'],
        ['Status', 'Walkthrough on request']
      ],
      summary: 'Caption Studio turns raw audio into ready-to-post captioned videos without sending a single file to the cloud. It is built for creators working in Hindi, Bengali and English, including Hinglish and Banglish captions.',
      points: [
        'faster-whisper transcribes audio with word-level timestamps, and smart cue building keeps captions readable on screen.',
        '20 fonts and 20 burn-in animations powered by FFmpeg and libass, with per-word highlighting.',
        'Audio uploads can become green (#00C853) 1:1 videos ready for Reels, Shorts and similar feeds.',
        'Exports MP4, SRT, VTT, ASS and TXT from a Python + FastAPI backend and a plain JavaScript front end — no API keys, no uploads.'
      ],
      tech: ['Python', 'FastAPI', 'faster-whisper', 'FFmpeg', 'libass', 'JavaScript', 'HTML/CSS'],
      links: [
        { label: 'Ask for a walkthrough', href: 'mailto:qgautam0z@gmail.com?subject=Caption%20Studio%20walkthrough', icon: 'mail', primary: true }
      ]
    },
    'love-words': {
      tag: 'Creative code',
      tagClass: 'pill-lilac',
      title: 'Love-Words',
      tagline: 'A rose made of 117 languages.',
      img: 'assets/shots/love-words.jpg',
      alt: 'Love-Words 3D rose blooming from thousands of sentences in many languages on a black background',
      caption: 'Love-Words — the 20-second bloom',
      url: 'love-words-zeta.vercel.app',
      meta: [
        ['My role', 'Concept, shaders & build'],
        ['Type', 'Generative 3D web experience'],
        ['Status', 'Live on Vercel']
      ],
      summary: 'About 23,000 ways to say “I love you” — in 117 languages — drift through a dark void and gather into a blooming peony-rose. There are no image textures and no imported 3D models: every petal exists because of code.',
      points: [
        'Geometry and motion are built with React Three Fiber and custom GLSL shaders.',
        'Roughly 23,000 “I love you” sentences across 117 languages feed the formation and the bloom.',
        'Drag to orbit and zoom in to explore the rose from any angle, right in the browser.',
        'Bundled as a standalone production build and deployed on Vercel.'
      ],
      tech: ['React', 'React Three Fiber', 'Three.js', 'GLSL', 'Vite'],
      links: [
        { label: 'Visit live site', href: 'https://love-words-zeta.vercel.app', icon: 'arrow', primary: true, external: true },
        { label: 'Source on GitHub', href: 'https://github.com/mrgautamskr2/Love-Words', icon: 'github', external: true }
      ]
    },
    'new-year': {
      tag: 'Interactive experience',
      tagClass: 'pill-peach',
      title: 'New Year — Fireworks Wish',
      tagline: 'Wishes that arrive with fireworks.',
      img: 'assets/shots/new-year.jpg',
      alt: 'New Year Fireworks Wish page with a glowing Happy New Year headline, countdown and wish form',
      caption: 'Fireworks Wish — night-sky canvas',
      url: 'mrgautamskr2.github.io/New-year',
      meta: [
        ['My role', 'Design & development'],
        ['Type', 'Shareable interactive experience'],
        ['Status', 'Live on GitHub Pages']
      ],
      summary: 'A shareable New Year wish builder: pick a vibe, write a message, send a link — and the recipient opens an envelope reveal and a personalised canvas fireworks show in their night sky.',
      points: [
        'Canvas 2D fireworks simulation with multiple bursts and a Web Audio soundtrack.',
        'Personalised share links encode the wish so friends receive a one-of-a-kind page.',
        'Envelope reveal, countdown, WhatsApp/share and copy-link actions complete the flow.',
        'Built with vanilla JavaScript and CSS, and hosted on GitHub Pages — no framework required.'
      ],
      tech: ['JavaScript', 'Canvas 2D', 'Web Audio API', 'CSS', 'GitHub Pages'],
      links: [
        { label: 'Visit live site', href: 'https://mrgautamskr2.github.io/New-year/', icon: 'arrow', primary: true, external: true },
        { label: 'Source on GitHub', href: 'https://github.com/mrgautamskr2/New-year', icon: 'github', external: true }
      ]
    }
  };

  const caseDialog = $('#caseDialog');
  if (caseDialog && typeof caseDialog.showModal === 'function') {
    const caseScroll = $('#caseScroll');
    let lastCaseTrigger = null;

    function fillCase(key) {
      const c = CASE_STUDIES[key];
      if (!c) return false;
      const keyIndex = Object.keys(CASE_STUDIES).indexOf(key) + 1;
      $('#caseKicker').textContent = `${pad2(keyIndex)} · Case study`;
      const tag = $('#caseTag');
      tag.className = `pill ${c.tagClass}`;
      tag.textContent = c.tag;
      $('#caseTitle').textContent = c.title;
      $('#caseTagline').textContent = c.tagline;
      const img = $('#caseImg');
      img.src = c.img;
      img.alt = c.alt;
      $('#caseCaption').textContent = c.caption;
      $('#caseUrl').textContent = c.url;
      $('#caseMeta').innerHTML = c.meta
        .map(([label, value]) => `<div><dt>${label}</dt><dd>${value}</dd></div>`)
        .join('');
      $('#caseSummary').textContent = c.summary;
      $('#casePoints').innerHTML = c.points.map((point) => `<li>${point}</li>`).join('');
      $('#caseTech').innerHTML = c.tech.map((item) => `<li>${item}</li>`).join('');
      $('#caseLinks').innerHTML = c.links.map((link) => {
        const ext = link.external ? ' target="_blank" rel="noopener"' : '';
        const cls = link.primary ? 'btn btn-primary' : 'btn btn-outline';
        return `<a class="${cls} btn-small" href="${link.href}"${ext}>${link.label} ${icon(link.icon)}</a>`;
      }).join('');
      return true;
    }

    function openCase(key, trigger) {
      if (!fillCase(key)) return;
      lastCaseTrigger = trigger || document.activeElement;
      if (caseScroll) caseScroll.scrollTop = 0;
      if (!caseDialog.open) caseDialog.showModal();
      html.classList.add('modal-open');
    }

    document.addEventListener('click', (event) => {
      const trigger = event.target.closest('[data-case]');
      if (!trigger) return;
      event.preventDefault();
      openCase(trigger.dataset.case, trigger);
    });

    $('#caseClose')?.addEventListener('click', () => caseDialog.close());
    caseDialog.addEventListener('click', (event) => {
      if (event.target === caseDialog) caseDialog.close();
    });
    caseDialog.addEventListener('close', () => {
      html.classList.remove('modal-open');
      if (lastCaseTrigger && document.contains(lastCaseTrigger)) {
        lastCaseTrigger.focus({ preventScroll: true });
      }
    });
  }

})();
