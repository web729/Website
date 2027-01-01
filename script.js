(function () {
  'use strict';

  const root = document.documentElement;
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let motionPaused = prefersReduced || localStorage.getItem('motion') === 'paused';

  const motionBtn = document.getElementById('motion-toggle');
  const motionLabel = document.getElementById('motion-label');

  function applyMotionState() {
    root.setAttribute('data-motion', motionPaused ? 'paused' : 'active');
    if (motionBtn) {
      motionBtn.setAttribute('aria-pressed', String(motionPaused));
      if (motionLabel) motionLabel.textContent = motionPaused ? 'Resume motion' : 'Pause motion';
    }
  }
  applyMotionState();

  if (motionBtn) {
    motionBtn.addEventListener('click', () => {
      motionPaused = !motionPaused;
      try { localStorage.setItem('motion', motionPaused ? 'paused' : 'active'); } catch (e) {}
      applyMotionState();
    });
  }

  /* 1. Theme toggle (Light / Dark) */
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  document.querySelectorAll('[data-theme-toggle]').forEach(btn => {
    btn.addEventListener('click', () => {
      const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      if (next === 'dark') {
        root.setAttribute('data-theme', 'dark');
        if (metaTheme) metaTheme.setAttribute('content', '#121317');
      } else {
        root.removeAttribute('data-theme');
        if (metaTheme) metaTheme.setAttribute('content', '#ffffff');
      }
      try { localStorage.setItem('theme', next); } catch (e) {}
    });
  });

  /* 2. Smooth anchor scrolling */
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', event => {
      const id = link.getAttribute('href');
      if (!id || id === '#') return;
      const target = id === '#top' ? document.body : document.querySelector(id);
      if (target) {
        event.preventDefault();
        if (id === '#top') {
          window.scrollTo({ top: 0, behavior: motionPaused ? 'auto' : 'smooth' });
        } else {
          target.scrollIntoView({ behavior: motionPaused ? 'auto' : 'smooth' });
        }
      }
    });
  });

  /* 3. Scroll reveals */
  const revealEls = document.querySelectorAll('.reveal-on-scroll');
  if (!motionPaused && 'IntersectionObserver' in window) {
    root.classList.add('js-ready');
    const revObs = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          revObs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealEls.forEach(el => revObs.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('is-revealed'));
  }

  /* 4. Floating dock active pill indicator */
  const dock = document.getElementById('floating-dock');
  const indicator = document.getElementById('dock-indicator');
  const dockLinks = [...document.querySelectorAll('.dock-item[href^="#"]')];
  const sectionMap = dockLinks
    .map(link => ({ link, el: document.querySelector(link.getAttribute('href')) }))
    .filter(item => item.el);

  function moveIndicator(activeLink) {
    if (!indicator || !dock) return;
    if (!activeLink) {
      indicator.style.opacity = '0';
      return;
    }
    const dockRect = dock.getBoundingClientRect();
    const linkRect = activeLink.getBoundingClientRect();
    indicator.style.width = linkRect.width + 'px';
    indicator.style.transform = `translateX(${linkRect.left - dockRect.left - 6}px)`;
    indicator.style.opacity = '1';
  }

  let currentActive = null;
  function clearDockActive() {
    dockLinks.forEach(l => l.classList.remove('active'));
    currentActive = null;
    moveIndicator(null);
  }
  if ('IntersectionObserver' in window) {
    const navObs = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const found = sectionMap.find(s => s.el === entry.target);
          if (found) {
            dockLinks.forEach(l => l.classList.remove('active'));
            found.link.classList.add('active');
            currentActive = found.link;
            moveIndicator(found.link);
          }
        }
      });
    }, { rootMargin: '-32% 0px -56% 0px' });
    sectionMap.forEach(s => navObs.observe(s.el));
  }
  const topEl = document.getElementById('top');
  window.addEventListener('scroll', () => {
    if (topEl && window.scrollY < topEl.offsetHeight * 0.55) {
      clearDockActive();
    }
  }, { passive: true });
  window.addEventListener('resize', () => moveIndicator(currentActive));

  /* 5. Hero morphing kicker word */
  const morphEl = document.getElementById('hero-morph');
  const morphWords = ['VFX', 'Web', 'Code', 'Design', 'Games'];
  let morphIdx = 0;
  if (morphEl) {
    setInterval(() => {
      if (motionPaused) return;
      morphEl.classList.add('is-morphing');
      setTimeout(() => {
        morphIdx = (morphIdx + 1) % morphWords.length;
        morphEl.textContent = morphWords[morphIdx];
        morphEl.classList.remove('is-morphing');
      }, 260);
    }, 2800);
  }

  /* 6. Hero ambient particle canvas */
  const heroCanvas = document.getElementById('hero-particles');
  const heroSection = document.getElementById('top');
  if (heroCanvas && heroSection) {
    const ctx = heroCanvas.getContext('2d');
    let width = 0, height = 0, dpr = 1;
    const pointer = { x: -999, y: -999, active: false };
    const paletteLight = ['#2c64ed', '#4a7dff', '#7c9bff', '#c3cdf5', '#9aa6d8'];
    const paletteDark = ['#7189ff', '#92a5ff', '#4b68d6', '#ffffff', '#6378c9'];
    const particles = [];

    function resizeHero() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = heroSection.clientWidth;
      height = heroSection.clientHeight;
      heroCanvas.width = width * dpr;
      heroCanvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resizeHero();

    const count = Math.min(110, Math.floor((width * height) / 11000));
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const dist = 120 + Math.random() * Math.max(width, height) * 0.48;
      particles.push({
        angle,
        dist,
        baseDist: dist,
        speed: (0.00025 + Math.random() * 0.00045) * (Math.random() > 0.5 ? 1 : -1),
        size: 1.5 + Math.random() * 2.4,
        dash: Math.random() > 0.45,
        colorIdx: Math.floor(Math.random() * 5),
        alpha: 0.25 + Math.random() * 0.55
      });
    }

    heroSection.addEventListener('pointermove', e => {
      const rect = heroSection.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active = true;
    });
    heroSection.addEventListener('pointerleave', () => { pointer.active = false; });
    window.addEventListener('resize', resizeHero);

    function drawHero() {
      ctx.clearRect(0, 0, width, height);
      const isDark = root.getAttribute('data-theme') === 'dark';
      const pal = isDark ? paletteDark : paletteLight;
      const cx = width * 0.5;
      const cy = height * 0.48;

      particles.forEach(p => {
        if (!motionPaused) p.angle += p.speed;
        let x = cx + Math.cos(p.angle) * p.dist;
        let y = cy + Math.sin(p.angle) * (p.dist * 0.72);

        if (pointer.active) {
          const dx = x - pointer.x;
          const dy = y - pointer.y;
          const d = Math.hypot(dx, dy);
          if (d < 140 && d > 1) {
            const push = (1 - d / 140) * 18;
            x += (dx / d) * push;
            y += (dy / d) * push;
          }
        }

        ctx.save();
        ctx.globalAlpha = isDark ? p.alpha * 0.72 : p.alpha * 0.65;
        ctx.fillStyle = pal[p.colorIdx];
        ctx.translate(x, y);
        ctx.rotate(p.angle + Math.PI / 2);
        if (p.dash) {
          ctx.beginPath();
          ctx.roundRect(-p.size * 1.4, -p.size * 0.45, p.size * 2.8, p.size * 0.9, 2);
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.75, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      });

      requestAnimationFrame(drawHero);
    }
    requestAnimationFrame(drawHero);
  }

  /* 7. Skill bouncer sine wave */
  const discs = [...document.querySelectorAll('#bouncer-track .bouncer-disc')];
  let waveT = 0;
  function animateRibbon() {
    if (!motionPaused) {
      waveT += 0.025;
      discs.forEach((disc, i) => {
        const y = Math.sin(waveT + i * 0.55) * 9;
        disc.style.transform = `translateY(${y.toFixed(2)}px)`;
      });
    } else {
      discs.forEach(disc => { disc.style.transform = ''; });
    }
    requestAnimationFrame(animateRibbon);
  }
  if (discs.length) requestAnimationFrame(animateRibbon);

  /* 8. Elastic string pluck dividers */
  document.querySelectorAll('.elastic-divider').forEach(divider => {
    const path = divider.querySelector('.elastic-path');
    if (!path) return;
    let targetY = 16, currentY = 16, velocity = 0, raf = null;

    function tick() {
      const spring = (targetY - currentY) * 0.16;
      velocity = (velocity + spring) * 0.8;
      currentY += velocity;
      path.setAttribute('d', `M0,16 Q500,${currentY.toFixed(2)} 1000,16`);
      if (Math.abs(targetY - currentY) > 0.08 || Math.abs(velocity) > 0.08) {
        raf = requestAnimationFrame(tick);
      } else {
        currentY = targetY;
        path.setAttribute('d', `M0,16 Q500,${currentY} 1000,16`);
        raf = null;
      }
    }

    divider.addEventListener('pointermove', e => {
      if (motionPaused) return;
      const rect = divider.getBoundingClientRect();
      const rel = (e.clientY - rect.top) / rect.height;
      targetY = 16 + (rel - 0.5) * 26;
      if (!raf) raf = requestAnimationFrame(tick);
    });
    divider.addEventListener('pointerleave', () => {
      targetY = 16;
      if (!raf) raf = requestAnimationFrame(tick);
    });
  });

  /* 9. Experience timeline scroll beam */
  const timeline = document.getElementById('experience-timeline');
  const beam = document.getElementById('timeline-beam');
  const entries = [...document.querySelectorAll('.timeline-card')];

  function updateTimeline() {
    if (!timeline || !beam) return;
    const rect = timeline.getBoundingClientRect();
    const vh = window.innerHeight;
    const start = vh * 0.72;
    const total = rect.height;
    const progress = Math.max(0, Math.min(1, (start - rect.top) / Math.max(1, total)));
    beam.style.height = (progress * 100).toFixed(2) + '%';

    entries.forEach(entry => {
      const er = entry.getBoundingClientRect();
      entry.classList.toggle('is-lit', er.top < start + 10);
    });
  }
  window.addEventListener('scroll', updateTimeline, { passive: true });
  window.addEventListener('resize', updateTimeline);
  updateTimeline();

  /* 10. Projects carousel controls + dot sync */
  const carousel = document.getElementById('projects-carousel');
  const dots = [...document.querySelectorAll('.carousel-dot')];
  const prevBtn = document.getElementById('carousel-prev');
  const nextBtn = document.getElementById('carousel-next');
  const cards = carousel ? [...carousel.querySelectorAll('.project-row')] : [];

  function setActiveDot(index) {
    dots.forEach((d, i) => d.classList.toggle('is-active', i === index));
  }

  function scrollToCard(index) {
    if (!carousel || !cards[index]) return;
    const targetLeft = cards[index].offsetLeft - carousel.offsetLeft;
    carousel.scrollTo({ left: targetLeft, behavior: motionPaused ? 'auto' : 'smooth' });
    setActiveDot(index);
  }

  function getCurrentCardIndex() {
    if (!carousel || !cards.length) return 0;
    let closest = 0, minDist = Infinity;
    cards.forEach((card, i) => {
      const dist = Math.abs(card.offsetLeft - carousel.offsetLeft - carousel.scrollLeft);
      if (dist < minDist) { minDist = dist; closest = i; }
    });
    return closest;
  }

  dots.forEach(dot => {
    dot.addEventListener('click', () => scrollToCard(Number(dot.dataset.slide)));
  });
  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      const idx = getCurrentCardIndex();
      scrollToCard(Math.max(0, idx - 1));
    });
  }
  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      const idx = getCurrentCardIndex();
      scrollToCard(Math.min(cards.length - 1, idx + 1));
    });
  }
  if (carousel) {
    carousel.addEventListener('scroll', () => {
      setActiveDot(getCurrentCardIndex());
    }, { passive: true });
  }

  /* 11. Project preview dialog modal */
  const dialog = document.getElementById('project-preview');
  const dialogClose = document.getElementById('dialog-close');
  const dialogVisual = document.getElementById('dialog-visual');
  const dialogKicker = document.getElementById('dialog-kicker');
  const dialogTitle = document.getElementById('dialog-title');
  const dialogDesc = document.getElementById('dialog-desc');
  const dialogTech = document.getElementById('dialog-tech');
  const dialogLink = document.getElementById('dialog-link');
  const dialogLinkLabel = document.getElementById('dialog-link-label');

  document.querySelectorAll('.project-visual[data-preview]').forEach(btn => {
    btn.addEventListener('click', () => {
      if (!dialog) return;
      const card = btn.closest('.project-row');
      if (!card) return;
      const tintClass = [...btn.classList].find(c => c.startsWith('tint-')) || '';
      dialogVisual.className = 'dialog-visual ' + tintClass;
      dialogVisual.innerHTML = '';
      const frame = btn.querySelector('.preview-frame');
      if (frame) dialogVisual.appendChild(frame.cloneNode(true));

      dialogKicker.textContent = card.dataset.kicker || '';
      dialogTitle.textContent = card.dataset.title || '';
      dialogDesc.textContent = card.dataset.desc || '';
      dialogTech.textContent = card.dataset.tech || '';
      if (card.dataset.link) {
        dialogLink.href = card.dataset.link;
        dialogLinkLabel.textContent = card.dataset.linkLabel || 'Open project';
        dialogLink.style.display = 'inline-flex';
      } else {
        dialogLink.style.display = 'none';
      }
      dialog.showModal();
    });
  });

  if (dialogClose && dialog) {
    dialogClose.addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', e => {
      if (e.target === dialog) dialog.close();
    });
  }

  /* 12. Contact panel interactive water-ripple dot grid */
  const waterCanvas = document.getElementById('water-grid-canvas');
  const contactPanel = waterCanvas ? waterCanvas.parentElement : null;
  if (waterCanvas && contactPanel) {
    const wctx = waterCanvas.getContext('2d');
    let cw = 0, ch = 0, wdpr = 1;
    const ripple = { x: -999, y: -999, active: false };

    function resizeWater() {
      wdpr = Math.min(window.devicePixelRatio || 1, 2);
      cw = contactPanel.clientWidth;
      ch = contactPanel.clientHeight;
      waterCanvas.width = cw * wdpr;
      waterCanvas.height = ch * wdpr;
      wctx.setTransform(wdpr, 0, 0, wdpr, 0, 0);
    }
    resizeWater();

    contactPanel.addEventListener('pointermove', e => {
      const rect = contactPanel.getBoundingClientRect();
      ripple.x = e.clientX - rect.left;
      ripple.y = e.clientY - rect.top;
      ripple.active = true;
    });
    contactPanel.addEventListener('pointerleave', () => { ripple.active = false; });
    window.addEventListener('resize', resizeWater);

    let wt = 0;
    function drawWater() {
      wctx.clearRect(0, 0, cw, ch);
      const isDark = root.getAttribute('data-theme') === 'dark';
      const spacing = 26;
      if (!motionPaused) wt += 0.03;

      for (let y = spacing / 2; y < ch; y += spacing) {
        for (let x = spacing / 2; x < cw; x += spacing) {
          let r = 1.2;
          let alpha = isDark ? 0.14 : 0.18;
          if (ripple.active && !motionPaused) {
            const dist = Math.hypot(x - ripple.x, y - ripple.y);
            if (dist < 180) {
              const wave = Math.sin(dist * 0.08 - wt * 2.2) * (1 - dist / 180);
              r = Math.max(0.8, 1.3 + wave * 1.4);
              alpha += (1 - dist / 180) * 0.28;
            }
          }
          wctx.fillStyle = isDark
            ? `rgba(113, 137, 255, ${alpha.toFixed(3)})`
            : `rgba(44, 100, 237, ${alpha.toFixed(3)})`;
          wctx.beginPath();
          wctx.arc(x, y, r, 0, Math.PI * 2);
          wctx.fill();
        }
      }
      requestAnimationFrame(drawWater);
    }
    requestAnimationFrame(drawWater);
  }
})();

/* ==========================================================================
   VFX Effects: Scroll Beam, Cursor Glow, 3D Card Tilt & Click Shockwaves
   ========================================================================== */
(function () {
  'use strict';

  const root = document.documentElement;
  const isPaused = () => root.getAttribute('data-motion') === 'paused';
  const isFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* 1. Top neon scroll progress bar */
  const progressBar = document.getElementById('scroll-progress');
  function updateProgress() {
    if (!progressBar) return;
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const pct = Math.min(100, Math.max(0, (window.scrollY / max) * 100));
    progressBar.style.width = pct.toFixed(2) + '%';
  }
  window.addEventListener('scroll', updateProgress, { passive: true });
  window.addEventListener('resize', updateProgress);
  updateProgress();

  /* 2. Smooth trailing cursor glow */
  const glow = document.getElementById('vfx-cursor-glow');
  if (glow && isFinePointer) {
    let gx = window.innerWidth / 2, gy = window.innerHeight / 2;
    let tx = gx, ty = gy;
    let active = false;

    window.addEventListener('pointermove', e => {
      tx = e.clientX;
      ty = e.clientY;
      if (!active && !isPaused()) {
        active = true;
        glow.classList.add('is-active');
      }
    }, { passive: true });

    document.addEventListener('pointerleave', () => {
      active = false;
      glow.classList.remove('is-active');
    });

    function tickGlow() {
      if (!isPaused() && active) {
        gx += (tx - gx) * 0.12;
        gy += (ty - gy) * 0.12;
        glow.style.transform = `translate(${gx.toFixed(1)}px, ${gy.toFixed(1)}px) translate(-50%, -50%)`;
      }
      requestAnimationFrame(tickGlow);
    }
    requestAnimationFrame(tickGlow);
  }

  /* 3. 3D perspective tilt + specular glare on project cards */
  if (isFinePointer) {
    document.querySelectorAll('.project-row').forEach(card => {
      card.addEventListener('pointermove', e => {
        if (isPaused()) return;
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        const rx = (0.5 - py) * 9;
        const ry = (px - 0.5) * 9;
        card.style.setProperty('--glare-x', (px * 100).toFixed(1) + '%');
        card.style.setProperty('--glare-y', (py * 100).toFixed(1) + '%');
        card.style.transform = `perspective(1000px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-6px)`;
      });
      card.addEventListener('pointerleave', () => {
        card.style.transform = '';
      });
    });
  }

  /* 4. Click spark burst + energy shockwave ring */
  const sparkColors = ['#2c64ed', '#8b5cf6', '#06b6d4', '#7189ff', '#ec4899'];
  function spawnBurst(x, y) {
    if (isPaused()) return;

    const ring = document.createElement('div');
    ring.className = 'vfx-shockwave';
    ring.style.left = x + 'px';
    ring.style.top = y + 'px';
    document.body.appendChild(ring);
    setTimeout(() => ring.remove(), 680);

    const count = 14;
    for (let i = 0; i < count; i++) {
      const spark = document.createElement('span');
      spark.className = 'vfx-spark';
      const color = sparkColors[i % sparkColors.length];
      spark.style.backgroundColor = color;
      spark.style.color = color;
      spark.style.left = x + 'px';
      spark.style.top = y + 'px';
      document.body.appendChild(spark);

      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const dist = 42 + Math.random() * 58;
      const dx = Math.cos(angle) * dist;
      const dy = Math.sin(angle) * dist;
      const size = 0.55 + Math.random() * 0.85;

      const anim = spark.animate([
        { transform: `translate(-50%, -50%) scale(${size})`, opacity: 1 },
        { transform: `translate(calc(-50% + ${dx.toFixed(1)}px), calc(-50% + ${dy.toFixed(1)}px)) scale(0.1)`, opacity: 0 }
      ], {
        duration: 480 + Math.random() * 240,
        easing: 'cubic-bezier(0.16, 1, 0.3, 1)'
      });
      anim.onfinish = () => spark.remove();
    }
  }

  document.addEventListener('pointerdown', e => {
    if (e.target.closest('.hero, .contact-panel, .primary-cta, .brand-mark')) {
      spawnBurst(e.clientX, e.clientY);
    }
  });
})();
