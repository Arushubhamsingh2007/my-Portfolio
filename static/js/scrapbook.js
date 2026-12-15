(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  function initScrollReveals() {
    const items = Array.from(document.querySelectorAll('[data-reveal]'));
    if (!items.length) return;

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('is-revealed'));
      return;
    }

    document.documentElement.classList.add('scrapbook-ready');

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );

    items.forEach((el) => observer.observe(el));
  }

  function initScrapbookCursor() {
    if (!isFinePointer || prefersReducedMotion) return;

    const canvas = document.getElementById('confetti-canvas');
    const cursorEl = document.getElementById('pencil-cursor');
    if (!canvas || !cursorEl) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    document.documentElement.classList.add('has-pencil-cursor');

    let vw = window.innerWidth;
    let vh = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let mouseX = -100;
    let mouseY = -100;
    let curX = -100;
    let curY = -100;
    let tiltDeg = 0;
    let visible = false;
    let dirty = false;

    const particles = [];
    const COLORS = ['#f4c552', '#f28c7d', '#8cc49e', '#7ec4cf', '#c5a3d6', '#2b2623'];
    const INTERACTIVE =
      'a, button, input, textarea, .sticker, .polaroid-card, .project-card, .skill-note, .cert-card, .chip-link, .skill-pill, .nav-pill, .nav-cta';

    function resize() {
      vw = window.innerWidth;
      vh = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(vw * dpr);
      canvas.height = Math.floor(vh * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function spawnBurst(x, y) {
      for (let i = 0; i < 18; i += 1) {
        if (particles.length > 160) particles.shift();
        const angle = (Math.PI * 2 * i) / 18 + (Math.random() - 0.5) * 0.4;
        const speed = 0.08 + Math.random() * 0.24;
        particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.12,
          rot: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.015,
          size: 3.5 + Math.random() * 4.5,
          age: 0,
          life: 480 + Math.random() * 260,
          color: COLORS[i % COLORS.length],
          shape: i % 3, // 0: ink dot, 1: paper square, 2: triangle confetti
        });
      }
    }

    document.addEventListener('pointermove', (e) => {
      if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      const dx = e.clientX - mouseX;
      mouseX = e.clientX;
      mouseY = e.clientY;

      if (!visible) {
        visible = true;
        curX = mouseX;
        curY = mouseY;
        cursorEl.classList.add('is-visible');
      }
      tiltDeg = Math.max(-18, Math.min(18, dx * 0.6));
    });

    document.addEventListener('mouseover', (e) => {
      if (e.target && e.target.closest && e.target.closest(INTERACTIVE)) {
        cursorEl.classList.add('is-hover');
      }
    });

    document.addEventListener('mouseout', (e) => {
      if (e.target && e.target.closest && e.target.closest(INTERACTIVE)) {
        const rel = e.relatedTarget;
        if (!rel || !rel.closest || !rel.closest(INTERACTIVE)) {
          cursorEl.classList.remove('is-hover');
        }
      }
    });

    document.addEventListener('mouseleave', () => {
      visible = false;
      cursorEl.classList.remove('is-visible', 'is-hover');
    });

    document.addEventListener('pointerdown', (e) => {
      if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      cursorEl.classList.add('is-clicking');
      spawnBurst(e.clientX, e.clientY);
      setTimeout(() => cursorEl.classList.remove('is-clicking'), 140);
    });

    let last = performance.now();
    function tick(now) {
      const dt = Math.min(48, Math.max(4, now - last));
      last = now;

      if (visible) {
        const ease = 1 - Math.pow(0.001, dt / 120);
        curX += (mouseX - curX) * Math.min(1, ease * 0.65);
        curY += (mouseY - curY) * Math.min(1, ease * 0.65);
        tiltDeg *= Math.pow(0.05, dt / 180);
        cursorEl.style.transform = `translate3d(${curX}px, ${curY}px, 0) rotate(${tiltDeg.toFixed(1)}deg)`;
      }

      if (particles.length > 0) {
        dirty = true;
        ctx.clearRect(0, 0, vw, vh);
        for (let i = particles.length - 1; i >= 0; i -= 1) {
          const p = particles[i];
          p.age += dt;
          if (p.age >= p.life) {
            particles.splice(i, 1);
            continue;
          }
          p.vy += 0.00055 * dt;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.rot += p.vRot * dt;

          const alpha = 1 - p.age / p.life;
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = p.color;

          if (p.shape === 0) {
            ctx.beginPath();
            ctx.arc(0, 0, p.size * 0.45, 0, Math.PI * 2);
            ctx.fill();
          } else if (p.shape === 1) {
            ctx.fillRect(-p.size * 0.5, -p.size * 0.35, p.size, p.size * 0.7);
          } else {
            ctx.beginPath();
            ctx.moveTo(0, -p.size * 0.55);
            ctx.lineTo(p.size * 0.5, p.size * 0.45);
            ctx.lineTo(-p.size * 0.5, p.size * 0.45);
            ctx.closePath();
            ctx.fill();
          }
          ctx.restore();
        }
      } else if (dirty) {
        dirty = false;
        ctx.clearRect(0, 0, vw, vh);
      }

      requestAnimationFrame(tick);
    }

    resize();
    window.addEventListener('resize', resize);
    requestAnimationFrame(tick);
  }

  initScrollReveals();
  initScrapbookCursor();
})();
