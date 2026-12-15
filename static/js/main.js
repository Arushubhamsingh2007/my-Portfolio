(() => {
  'use strict';

  const DURATION_MS = 7400;
  const FAILSAFE_MS = 5000;
  const READY_PAUSE_MS = 120;
  const RAIN_LOOP_END_S = 3.6;
  const RAIN_CROSSFADE_LEAD_S = 0.75;
  const RAIN_PAUSE_DELAY_MS = 800;

  // Exact media source URLs (Section 1)
  const SOURCE_IMAGES = {
    doors: 'https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261117_063048_97fd9a70-adbe-46bd-bfce-ec1004f6c7d8.png',
    aerial: 'https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261117_063055_ee1debcd-d200-484f-b94f-fad6dcffd4eb.png',
    back: 'https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261117_063251_24fbd7cc-00df-49ec-8fbf-d8a0349b1e98.png',
    mid: 'https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261117_063252_b9f2fecf-9be0-485f-842f-3aa6bbc251f2.png',
    front: 'https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261117_063151_7804d758-a2eb-4499-9b56-8f493edbb206.png',
  };

  const VIDEO_URLS = {
    tilt: 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261117_063355_a600befc-45d6-4a32-9db6-9d6565a89609.mp4',
    rain: 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261117_063703_04e54df7-2236-4dff-b95b-a9a34c1f78ec.mp4',
  };

  const hero = document.getElementById('top');
  const stage = document.getElementById('stage');
  const nav = document.getElementById('site-nav');
  const navDock = document.getElementById('nav-dock');

  const backLayer = document.getElementById('layer-back');
  const midLayer = document.getElementById('layer-mid');
  const frontLayer = document.getElementById('layer-front');
  const topShade = document.getElementById('top-shade');

  const headlineBlock = document.getElementById('headline-block');
  const headlineKicker = document.getElementById('headline-kicker');
  const headlineWord = document.getElementById('headline-word');
  const headlineLetters = Array.from(document.querySelectorAll('.headline-letter'));
  const wingLeft = document.getElementById('wing-left');
  const wingRight = document.getElementById('wing-right');

  const backImg = document.getElementById('back-img');
  const midImg = document.getElementById('mid-img');
  const frontImg = document.getElementById('front-img');

  const openingBox = document.getElementById('opening');
  const aerialImg = document.getElementById('aerial-img');
  const tiltVideo = document.getElementById('tilt-video');

  const doorsBox = document.getElementById('doors');
  const doorLeft = document.getElementById('door-left');
  const doorRight = document.getElementById('door-right');

  const rainA = document.getElementById('rain-a');
  const rainB = document.getElementById('rain-b');
  const scrollCue = document.getElementById('scroll-cue');

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function clamp(val, min, max) {
    return Math.min(max, Math.max(min, val));
  }

  function getResizedWidth(stageW) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const needed = dpr > 1 ? Math.max(2000, stageW * 1.25) : stageW;
    return clamp(Math.ceil(needed / 100) * 100, 800, 2600);
  }

  function buildHiggsUrl(encodedUrl, width) {
    return `https://images.higgs.ai/?default=1&output=webp&url=${encodedUrl}&w=${width}&q=85`;
  }

  // Offscreen measurement element for headline word & wing widths per em
  let metricsCache = null;
  function measureHeadlineMetrics() {
    if (metricsCache !== null) return metricsCache;
    const probe = document.createElement('span');
    probe.style.cssText = [
      'position:fixed',
      'left:-9999px',
      'top:-9999px',
      'visibility:hidden',
      'font-family:Inter, sans-serif',
      'font-weight:700',
      'font-size:100px',
      'letter-spacing:-0.045em',
      'line-height:1',
      'white-space:nowrap',
    ].join(';');
    document.body.appendChild(probe);

    const measure = (text, fallback) => {
      if (!text) return fallback;
      probe.textContent = text;
      const w = probe.getBoundingClientRect().width;
      return w > 0 ? w / 100 : fallback;
    };

    const centerText = headlineLetters.map((el) => el.textContent).join('');
    const leftText = wingLeft ? wingLeft.textContent.trim() : '';
    const rightText = wingRight ? wingRight.textContent.trim() : '';

    const wCenter = measure(centerText, 3.9);
    const wLeft = measure(leftText, 1.6);
    const wRight = measure(rightText, 2.5);
    probe.remove();

    const gapEm = 0.24;
    const totalEm = wLeft + gapEm + wCenter + gapEm + wRight;
    const maxHalfEm = wCenter / 2 + gapEm + Math.max(wLeft, wRight);
    metricsCache = { wCenter, totalEm, maxHalfEm };
    return metricsCache;
  }

  function layout() {
    const vw = document.documentElement.clientWidth || window.innerWidth;
    const vh = window.innerHeight;
    const heroRect = hero.getBoundingClientRect();
    const heroW = heroRect.width || vw;
    const heroH = heroRect.height || Math.max(vh, 520);

    const stageW = Math.max(heroW, heroH * (16 / 9));
    const stageH = stageW * (9 / 16);

    stage.style.setProperty('--stage-w', `${stageW}px`);
    stage.style.setProperty('--stage-h', `${stageH}px`);
    stage.style.setProperty('--hero-w', `${heroW}px`);
    stage.style.setProperty('--hero-h', `${heroH}px`);

    const { totalEm, maxHalfEm } = measureHeadlineMetrics();
    const topMargin = Math.max(34, 0.055 * vh);

    const isPortrait = vh > 1.2 * vw;
    const baselineInStage = (isPortrait ? 0.31 : 0.33) * stageH;
    const stageTopInHero = (heroH - stageH) / 2;
    const baselineInHero = stageTopInHero + baselineInStage;
    const gap = baselineInHero - topMargin;

    const fsA = ((vw > 900 ? 0.7 : 0.88) * Math.min(stageW, vw)) / totalEm;
    const fsB = ((vw > 900 ? 0.35 : 0.44) * vw) / maxHalfEm;
    const fsC = gap / 1.05;
    const wordSize = Math.max(26, Math.min(fsA, fsB, fsC));

    headlineWord.style.fontSize = `${wordSize}px`;
    // Inter alphabetic baseline sits at ~0.80em from the top of a line-height: 1 box
    headlineWord.style.top = `${baselineInStage - 0.8 * wordSize}px`;

    const kickerSize = Math.max(10.5, 0.115 * wordSize);
    headlineKicker.style.fontSize = `${kickerSize}px`;
    // Rest cleanly above the cap line with room for the eyebrow pill padding
    const kickerGap = Math.max(14, 0.14 * wordSize);
    const kickerBottom = baselineInStage - 0.727 * wordSize - kickerGap;
    headlineKicker.style.top = `${kickerBottom - kickerSize * 2.1}px`;
    headlineKicker.style.marginLeft = '0px';
    headlineKicker.style.transform = 'translateX(-50%)';

    return stageW;
  }

  // Dual-video seamless rain crossfade loop (Section 9)
  let rainStarted = false;
  function startRainLoop() {
    if (rainStarted || prefersReducedMotion) return;
    rainStarted = true;

    let active = rainA;
    let standby = rainB;
    let isSwapping = false;
    let pauseTimer = null;

    [rainA, rainB].forEach((vid) => {
      vid.muted = true;
      vid.playsInline = true;
    });

    function onTimeUpdate() {
      if (isSwapping) return;
      if (active.currentTime >= RAIN_LOOP_END_S - RAIN_CROSSFADE_LEAD_S) {
        isSwapping = true;
        const outgoing = active;
        const incoming = standby;

        incoming.currentTime = 0;
        incoming.play().catch(() => {});
        incoming.classList.add('is-on');
        outgoing.classList.remove('is-on');

        outgoing.removeEventListener('timeupdate', onTimeUpdate);
        active = incoming;
        standby = outgoing;
        active.addEventListener('timeupdate', onTimeUpdate);

        clearTimeout(pauseTimer);
        pauseTimer = setTimeout(() => {
          outgoing.pause();
          isSwapping = false;
        }, RAIN_PAUSE_DELAY_MS);
      }
    }

    active.currentTime = 0;
    active.classList.add('is-on');
    active.addEventListener('timeupdate', onTimeUpdate);
    active.play().catch(() => {});
  }

  // Offset helper for 7.4 s timeline
  function off(seconds) {
    return clamp(seconds / 7.4, 0, 1);
  }

  function createTimelineAnimations() {
    const opts = { duration: DURATION_MS, fill: 'both' };
    const anims = [];

    // Left door: 0.02 -> 1.13
    anims.push(
      doorLeft.animate(
        [
          { offset: 0, transform: 'translateX(0%)' },
          { offset: off(0.02), transform: 'translateX(0%)', easing: 'cubic-bezier(0.1, 0.2, 0.8, 1)' },
          { offset: off(1.13), transform: 'translateX(-101%)' },
          { offset: 1, transform: 'translateX(-101%)' },
        ],
        opts
      )
    );

    // Right door: 0.02 -> 1.24
    anims.push(
      doorRight.animate(
        [
          { offset: 0, transform: 'translateX(0%)' },
          { offset: off(0.02), transform: 'translateX(0%)', easing: 'cubic-bezier(0.4, 0.6, 0.9, 1)' },
          { offset: off(1.24), transform: 'translateX(101%)' },
          { offset: 1, transform: 'translateX(101%)' },
        ],
        opts
      )
    );

    // Tilt video opacity: 1.19 -> 1.47
    anims.push(
      tiltVideo.animate(
        [
          { offset: 0, opacity: 0 },
          { offset: off(1.19), opacity: 0, easing: 'ease-in-out' },
          { offset: off(1.47), opacity: 1 },
          { offset: 1, opacity: 1 },
        ],
        opts
      )
    );

    // Opening box fade out: 2.45 -> 2.95
    anims.push(
      openingBox.animate(
        [
          { offset: 0, opacity: 1 },
          { offset: off(2.45), opacity: 1, easing: 'cubic-bezier(0.45, 0, 0.55, 1)' },
          { offset: off(2.95), opacity: 0 },
          { offset: 1, opacity: 0 },
        ],
        opts
      )
    );

    // Nav dock fade & slide in: 2.45 -> 2.85
    const navTarget = navDock || nav;
    const isMobileNav = window.innerWidth <= 900;
    const navFromTransform = isMobileNav ? 'translateY(14px)' : 'translateX(16px)';
    anims.push(
      navTarget.animate(
        [
          { offset: 0, opacity: 0, transform: navFromTransform },
          { offset: off(2.45), opacity: 0, transform: navFromTransform, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
          { offset: off(2.85), opacity: 1, transform: 'translate3d(0, 0, 0)' },
          { offset: 1, opacity: 1, transform: 'translate3d(0, 0, 0)' },
        ],
        opts
      )
    );

    // Kicker reveal: 2.45 -> 3.10
    anims.push(
      headlineKicker.animate(
        [
          { offset: 0, opacity: 0, transform: 'translateX(-50%) translateY(0.5em)' },
          {
            offset: off(2.45),
            opacity: 0,
            transform: 'translateX(-50%) translateY(0.5em)',
            easing: 'cubic-bezier(0.2, 0.65, 0.3, 1)',
          },
          { offset: off(3.1), opacity: 1, transform: 'translateX(-50%) translateY(0em)' },
          { offset: 1, opacity: 1, transform: 'translateX(-50%) translateY(0em)' },
        ],
        opts
      )
    );

    // Letters reveal left to right across 0.27s window
    const count = headlineLetters.length;
    const step = count > 1 ? 0.27 / (count - 1) : 0;
    headlineLetters.forEach((letter, i) => {
      const start = 2.45 + i * step;
      const end = start + 0.7;
      anims.push(
        letter.animate(
          [
            { offset: 0, opacity: 0, transform: 'translateY(0.14em)' },
            {
              offset: off(start),
              opacity: 0,
              transform: 'translateY(0.14em)',
              easing: 'cubic-bezier(0.2, 0.65, 0.3, 1)',
            },
            { offset: off(end), opacity: 1, transform: 'translateY(0em)' },
            { offset: 1, opacity: 1, transform: 'translateY(0em)' },
          ],
          opts
        )
      );
    });

    // Top shade: 2.90 -> 3.70
    anims.push(
      topShade.animate(
        [
          { offset: 0, opacity: 0 },
          { offset: off(2.9), opacity: 0, easing: 'ease-in-out' },
          { offset: off(3.7), opacity: 1 },
          { offset: 1, opacity: 1 },
        ],
        opts
      )
    );

    // Back layer parallax: 2.90 -> 4.30
    anims.push(
      backLayer.animate(
        [
          { offset: 0, transform: 'translateY(0%)' },
          { offset: off(2.9), transform: 'translateY(0%)', easing: 'cubic-bezier(0.45, 0, 0.35, 1)' },
          { offset: off(4.3), transform: 'translateY(-1.5%)' },
          { offset: 1, transform: 'translateY(-1.5%)' },
        ],
        opts
      )
    );

    // Mid layer rise & settle: 2.90 -> 4.30 -> 4.60 -> 6.90
    anims.push(
      midLayer.animate(
        [
          { offset: 0, transform: 'translateY(0%)' },
          { offset: off(2.9), transform: 'translateY(0%)', easing: 'cubic-bezier(0.45, 0, 0.3, 1)' },
          { offset: off(4.3), transform: 'translateY(-4%)', easing: 'linear' },
          { offset: off(4.6), transform: 'translateY(-4%)', easing: 'cubic-bezier(0.45, 0, 0.55, 1)' },
          { offset: off(6.9), transform: 'translateY(0%)' },
          { offset: 1, transform: 'translateY(0%)' },
        ],
        opts
      )
    );

    // Headline block drift up: 3.00 -> 4.80
    anims.push(
      headlineBlock.animate(
        [
          { offset: 0, transform: 'translateY(6%)' },
          { offset: off(3.0), transform: 'translateY(6%)', easing: 'cubic-bezier(0.3, 0, 0.4, 1)' },
          { offset: off(4.8), transform: 'translateY(0%)' },
          { offset: 1, transform: 'translateY(0%)' },
        ],
        opts
      )
    );

    // Front layer rise & bob settle: 3.35 -> 6.00 -> 7.30
    anims.push(
      frontLayer.animate(
        [
          { offset: 0, transform: 'translateY(66%)' },
          { offset: off(3.35), transform: 'translateY(66%)', easing: 'cubic-bezier(0.2, 0.5, 0.2, 1)' },
          { offset: off(6.0), transform: 'translateY(-2.5%)', easing: 'cubic-bezier(0.45, 0, 0.55, 1)' },
          { offset: off(7.3), transform: 'translateY(0%)' },
          { offset: 1, transform: 'translateY(0%)' },
        ],
        opts
      )
    );

    anims.forEach((a) => {
      a.pause();
      a.currentTime = 0;
    });

    return anims;
  }

  function finishIntro() {
    hero.classList.remove('intro');
    document.body.classList.remove('intro-active');
    openingBox.style.display = 'none';
    doorsBox.style.display = 'none';
    if (scrollCue) scrollCue.classList.add('is-visible');

    // Silently reveal "Aru" and "Singh" from both sides once front layer completes
    if (!prefersReducedMotion && wingLeft && wingRight) {
      const wingTiming = {
        duration: 1150,
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
        fill: 'both',
      };
      wingLeft.animate(
        [
          { opacity: 0, transform: 'translateX(-0.35em)' },
          { opacity: 1, transform: 'translateX(0)' },
        ],
        wingTiming
      );
      wingRight.animate(
        [
          { opacity: 0, transform: 'translateX(0.35em)' },
          { opacity: 1, transform: 'translateX(0)' },
        ],
        wingTiming
      );
    }
  }

  function startIntroClock() {
    const anims = createTimelineAnimations();
    const startTime = performance.now();
    let tiltStarted = false;
    let tiltFinished = false;

    function tick(now) {
      const elapsedMs = Math.min(now - startTime, DURATION_MS);
      const t = elapsedMs / 1000;

      for (let i = 0; i < anims.length; i += 1) {
        anims[i].currentTime = elapsedMs;
      }

      // Tilt video playback synced across 1.25s -> 2.85s
      if (t >= 1.25 && t < 2.85) {
        const clipLen = Number.isFinite(tiltVideo.duration) && tiltVideo.duration > 0 ? tiltVideo.duration : 5.04;
        const baseRate = clipLen / 1.6;
        if (!tiltStarted) {
          tiltStarted = true;
          tiltVideo.muted = true;
          tiltVideo.playsInline = true;
          tiltVideo.currentTime = 0;
          tiltVideo.playbackRate = baseRate;
          tiltVideo.play().catch(() => {});
        }
        const targetTime = ((t - 1.25) / 1.6) * clipLen;
        const drift = targetTime - tiltVideo.currentTime;
        tiltVideo.playbackRate = clamp(baseRate + drift * 2.5, baseRate * 0.85, baseRate * 1.2);
      } else if (t >= 2.85 && !tiltFinished) {
        tiltFinished = true;
        const clipLen = Number.isFinite(tiltVideo.duration) && tiltVideo.duration > 0 ? tiltVideo.duration : 5.04;
        tiltVideo.pause();
        try {
          tiltVideo.currentTime = clipLen;
        } catch (_) {
          // Ignore seek error if metadata unavailable
        }
      }

      // Rain starts at 2.40s
      if (t >= 2.4) {
        startRainLoop();
      }

      if (elapsedMs < DURATION_MS) {
        requestAnimationFrame(tick);
      } else {
        finishIntro();
      }
    }

    requestAnimationFrame(tick);
  }

  function loadImagePromise(imgEl, url) {
    return new Promise((resolve) => {
      const done = () => resolve();
      imgEl.addEventListener('load', done, { once: true });
      imgEl.addEventListener('error', done, { once: true });
      imgEl.src = url;
      if (imgEl.complete) resolve();
    });
  }

  function loadBgImagePromise(el, url) {
    return new Promise((resolve) => {
      const probe = new Image();
      const apply = () => {
        el.style.backgroundImage = `url("${url}")`;
        resolve();
      };
      probe.addEventListener('load', apply, { once: true });
      probe.addEventListener('error', apply, { once: true });
      probe.src = url;
    });
  }

  function loadVideoReadyPromise(videoEl, url) {
    return new Promise((resolve) => {
      const done = () => resolve();
      videoEl.muted = true;
      videoEl.playsInline = true;
      videoEl.addEventListener('canplay', done, { once: true });
      videoEl.addEventListener('error', done, { once: true });
      videoEl.src = url;
      videoEl.load();
      if (videoEl.readyState >= 3) resolve();
    });
  }

  function initHero() {
    const stageW = layout();
    const imgWidth = getResizedWidth(stageW);

    const backUrl = buildHiggsUrl(SOURCE_IMAGES.back, imgWidth);
    const midUrl = buildHiggsUrl(SOURCE_IMAGES.mid, imgWidth);

    if (prefersReducedMotion) {
      backImg.src = backUrl;
      midImg.src = midUrl;
      finishIntro();
      return;
    }

    document.body.classList.add('intro-active');

    const doorsUrl = buildHiggsUrl(SOURCE_IMAGES.doors, imgWidth);
    const aerialUrl = buildHiggsUrl(SOURCE_IMAGES.aerial, imgWidth);

    // Preload rain clips without blocking intro start
    rainA.src = VIDEO_URLS.rain;
    rainB.src = VIDEO_URLS.rain;
    rainA.load();
    rainB.load();

    let started = false;
    const triggerStart = () => {
      if (started) return;
      started = true;
      startIntroClock();
    };

    const failsafe = setTimeout(triggerStart, FAILSAFE_MS);

    Promise.all([
      loadBgImagePromise(doorLeft, doorsUrl).then(() => {
        doorRight.style.backgroundImage = `url("${doorsUrl}")`;
      }),
      loadImagePromise(aerialImg, aerialUrl),
      loadImagePromise(backImg, backUrl),
      loadImagePromise(midImg, midUrl),
      frontImg ? loadImagePromise(frontImg, frontImg.getAttribute('src')) : Promise.resolve(),
      loadVideoReadyPromise(tiltVideo, VIDEO_URLS.tilt),
    ]).then(() => {
      setTimeout(() => {
        clearTimeout(failsafe);
        triggerStart();
      }, READY_PAUSE_MS);
    });
  }

  // Re-measure font & layout when Inter finishes loading and on resize
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      metricsCache = null;
      layout();
    });
  }

  let resizeRaf = 0;
  window.addEventListener('resize', () => {
    cancelAnimationFrame(resizeRaf);
    resizeRaf = requestAnimationFrame(() => {
      layout();
    });
  });

  // Active nav pill tracking, rail indicator, and scroll progress
  function initNavObserver() {
    const pills = Array.from(document.querySelectorAll('.nav-pill'));
    const rail = document.querySelector('.nav-rail');
    const progressFill = document.getElementById('nav-progress-fill');
    const activeIndicator = document.getElementById('nav-active-indicator');
    const entries = pills
      .map((pill) => {
        const section = document.getElementById(pill.dataset.section);
        return section ? { pill, section, id: pill.dataset.section } : null;
      })
      .filter(Boolean);

    if (entries.length === 0) return;

    let currentId = '';
    let rafId = 0;

    function syncIndicator(activePill) {
      if (!activeIndicator || !rail || !activePill || window.innerWidth <= 900) return;
      const railRect = rail.getBoundingClientRect();
      const pillRect = activePill.getBoundingClientRect();
      const indicatorHeight = Math.max(14, Math.round(pillRect.height * 0.56));
      const offset = pillRect.top - railRect.top + (pillRect.height - indicatorHeight) / 2;
      activeIndicator.style.height = `${indicatorHeight}px`;
      activeIndicator.style.setProperty('--indicator-offset', `${Math.max(0, offset).toFixed(1)}px`);
    }

    function setActive(id) {
      if (currentId === id) return;
      currentId = id;
      let activePill = null;
      entries.forEach(({ pill, id: itemId }) => {
        const isMatch = itemId === id;
        pill.classList.toggle('is-active', isMatch);
        if (isMatch) {
          pill.setAttribute('aria-current', 'true');
          activePill = pill;
        } else {
          pill.removeAttribute('aria-current');
        }
      });
      syncIndicator(activePill);
    }

    function updateNavState() {
      rafId = 0;
      const scrollY = window.scrollY || window.pageYOffset;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const progress = clamp(scrollY / maxScroll, 0, 1);

      if (nav && hero) {
        const heroBottom = hero.getBoundingClientRect().bottom;
        const threshold = window.innerWidth <= 900 ? window.innerHeight * 0.85 : window.innerHeight * 0.52;
        nav.classList.toggle('is-paper', heroBottom < threshold);
      }

      if (progressFill) {
        progressFill.style.transform =
          window.innerWidth <= 900 ? `scaleX(${progress.toFixed(4)})` : `scaleY(${progress.toFixed(4)})`;
      }

      if (scrollY + window.innerHeight >= document.documentElement.scrollHeight - 24) {
        setActive(entries[entries.length - 1].id);
        return;
      }

      const probeY = scrollY + window.innerHeight * 0.36;
      let matched = entries[0].id;
      for (let i = 0; i < entries.length; i += 1) {
        const top = entries[i].section.getBoundingClientRect().top + scrollY;
        if (top <= probeY) {
          matched = entries[i].id;
        }
      }
      setActive(matched);
    }

    function scheduleUpdate() {
      if (!rafId) rafId = requestAnimationFrame(updateNavState);
    }

    pills.forEach((pill) => {
      pill.addEventListener('click', () => {
        setActive(pill.dataset.section);
      });
    });

    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', () => {
      scheduleUpdate();
      const activePill = pills.find((p) => p.classList.contains('is-active'));
      syncIndicator(activePill);
    }, { passive: true });

    updateNavState();
  }

  // Open a prefilled email because Streamlit does not expose Flask routes.
  function initContactForm() {
    const form = document.getElementById('contact-form');
    const status = document.getElementById('form-status');
    if (!form || !status) return;

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      status.classList.remove('is-error');

      const payload = {
        name: form.elements.name.value.trim(),
        email: form.elements.email.value.trim(),
        message: form.elements.message.value.trim(),
      };

      if (!form.reportValidity()) return;

      const subject = encodeURIComponent(`Portfolio message from ${payload.name}`);
      const body = encodeURIComponent(
        `From: ${payload.name}\nEmail: ${payload.email}\n\n${payload.message}`,
      );
      const mailtoUrl = `mailto:ashubham701080@gmail.com?subject=${subject}&body=${body}`;
      const mailLink = document.createElement('a');
      mailLink.href = mailtoUrl;
      mailLink.target = '_top';
      mailLink.rel = 'noopener noreferrer';
      document.body.appendChild(mailLink);
      mailLink.click();
      mailLink.remove();
      status.textContent = 'Your email app should open with this message. You can also email ashubham701080@gmail.com directly.';
    });
  }

  function initProjectFlips() {
    const projectButtons = Array.from(document.querySelectorAll('.project-flip'));

    projectButtons.forEach((button) => {
      const front = button.querySelector('.project-front');
      const back = button.querySelector('.project-back');
      const title = button.dataset.title || 'project';

      button.addEventListener('click', () => {
        const isExpanded = button.getAttribute('aria-expanded') === 'true';
        const showBack = !isExpanded;

        button.setAttribute('aria-expanded', String(showBack));
        button.setAttribute('aria-label', `${showBack ? 'Show cover for' : 'Show details for'} ${title}`);
        front.setAttribute('aria-hidden', String(showBack));
        back.setAttribute('aria-hidden', String(!showBack));
      });
    });
  }

  function initSnapshotViewer() {
    const dialog = document.getElementById('photo-viewer');
    const image = document.getElementById('photo-viewer-image');
    const caption = document.getElementById('photo-viewer-caption');
    const closeButton = dialog?.querySelector('.photo-viewer-close');
    if (!dialog || !image || !caption || typeof dialog.showModal !== 'function') return;

    document.querySelectorAll('.snapshot-open').forEach((button) => {
      button.addEventListener('click', () => {
        const figure = button.closest('.snapshot');
        const editableCaption = figure?.querySelector('figcaption');
        image.src = button.dataset.lightboxSrc || '';
        image.alt = button.dataset.lightboxAlt || '';
        caption.textContent = editableCaption?.textContent.trim() || image.alt;
        dialog.showModal();
      });
    });

    closeButton?.addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) dialog.close();
    });
    dialog.addEventListener('close', () => {
      image.removeAttribute('src');
    });
  }

  function initStoryPath() {
    const main = document.querySelector('.portfolio-main');
    const svg = document.getElementById('story-path');
    const guide = document.getElementById('story-path-guide');
    const trace = document.getElementById('story-path-trace');
    const head = document.getElementById('story-path-head');
    const markers = Array.from(document.querySelectorAll('.path-anchor'));
    if (!main || !svg || !guide || !trace || markers.length < 2) return;

    let pathLength = 0;
    let pathTop = 0;
    let markerEntries = [];
    let scrollFrame = 0;
    let resizeFrame = 0;

    function updateProgress() {
      if (!pathLength) return;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const scrollProgress = clamp(window.scrollY / maxScroll, 0, 1);
      const progress = prefersReducedMotion ? 1 : clamp(0.015 + scrollProgress * 0.985, 0, 1);
      const drawLen = pathLength * progress;
      trace.style.strokeDasharray = `${drawLen} ${pathLength}`;
      trace.style.strokeDashoffset = '0';

      if (head && typeof trace.getPointAtLength === 'function') {
        const pt = trace.getPointAtLength(drawLen);
        head.setAttribute('transform', `translate(${pt.x.toFixed(1)}, ${pt.y.toFixed(1)})`);
        head.classList.toggle('is-active', scrollProgress > 0.005 || prefersReducedMotion);

        markerEntries.forEach(({ card, y }) => {
          if (card) {
            card.classList.toggle('is-reached', pt.y >= y - 10);
          }
        });
      }
    }

    function scheduleProgress() {
      if (scrollFrame) return;
      scrollFrame = requestAnimationFrame(() => {
        scrollFrame = 0;
        updateProgress();
      });
    }

    function buildPath() {
      const heroHeight = hero.getBoundingClientRect().height;
      const mainTop = window.scrollY + main.getBoundingClientRect().top;
      pathTop = mainTop - heroHeight;
      const width = document.documentElement.clientWidth;
      const height = heroHeight + main.scrollHeight;
      const points = markers.map((marker) => {
        const rect = marker.getBoundingClientRect();
        return {
          x: clamp(rect.left + rect.width / 2 + window.scrollX, 26, width - 26),
          y: clamp(rect.top + rect.height / 2 + window.scrollY - pathTop, 12, height - 12),
          card: marker.closest('.travel-stop'),
        };
      });

      markerEntries = points;
      svg.style.top = `${-heroHeight}px`;
      svg.style.height = `${height}px`;
      svg.setAttribute('viewBox', `0 0 ${width} ${height}`);

      let pathData = `M ${points[0].x} ${points[0].y}`;
      for (let index = 1; index < points.length; index += 1) {
        const previous = points[index - 1];
        const current = points[index];
        const direction = current.x >= previous.x ? 1 : -1;
        const bend = Math.min(180, Math.max(64, Math.abs(current.x - previous.x) * 0.45));
        const deltaY = current.y - previous.y;
        pathData += ` C ${previous.x + bend * direction} ${previous.y + deltaY * 0.42}, ${current.x - bend * direction} ${current.y - deltaY * 0.42}, ${current.x} ${current.y}`;
      }

      guide.setAttribute('d', pathData);
      trace.setAttribute('d', pathData);
      pathLength = trace.getTotalLength();
      guide.style.strokeDasharray = '8 10';
      trace.style.strokeDasharray = `0 ${pathLength}`;
      updateProgress();
    }

    function onResize() {
      cancelAnimationFrame(resizeFrame);
      resizeFrame = requestAnimationFrame(buildPath);
    }

    buildPath();
    window.addEventListener('scroll', scheduleProgress, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('load', onResize, { once: true });
    if ('ResizeObserver' in window) {
      const ro = new ResizeObserver(onResize);
      ro.observe(main);
    }
  }

  function initParallaxDoodles() {
    const doodles = Array.from(document.querySelectorAll('[data-parallax]'));
    if (prefersReducedMotion || doodles.length === 0) return;

    let frame = 0;
    function updateDoodles() {
      frame = 0;
      doodles.forEach((doodle) => {
        const offset = window.scrollY * 0.12;
        doodle.style.setProperty('--parallax-offset', `${offset}px`);
      });
    }

    function scheduleUpdate() {
      if (!frame) frame = requestAnimationFrame(updateDoodles);
    }

    scheduleUpdate();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });
  }

  function initScrollReveal() {
    const revealItems = Array.from(document.querySelectorAll('[data-reveal]'));
    if (revealItems.length === 0) return;

    document.documentElement.classList.add('storm-ready');

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      revealItems.forEach((item) => item.classList.add('is-revealed'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries, activeObserver) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            activeObserver.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -6% 0px', threshold: 0.08 }
    );

    revealItems.forEach((item) => observer.observe(item));
  }

  function initScrapbookCursor() {
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const cursor = document.getElementById('pencil-cursor');
    const canvas = document.getElementById('cursor-canvas');
    const context = canvas?.getContext('2d');
    if (!finePointer || !cursor || !context) return;

    document.documentElement.classList.add('has-custom-cursor');

    const particles = [];
    const colors = ['#d76552', '#e7bf4f', '#83b9bd', '#9ebd8d', '#fffaf0'];
    let pixelRatio = 1;
    let animationFrame = 0;

    function resizeCanvas() {
      pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(window.innerWidth * pixelRatio);
      canvas.height = Math.round(window.innerHeight * pixelRatio);
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    }

    function drawParticles(now) {
      context.clearRect(0, 0, window.innerWidth, window.innerHeight);
      for (let index = particles.length - 1; index >= 0; index -= 1) {
        const particle = particles[index];
        const progress = (now - particle.start) / 480;
        if (progress >= 1) {
          particles.splice(index, 1);
          continue;
        }

        context.globalAlpha = 1 - progress;
        context.fillStyle = particle.color;
        context.beginPath();
        context.arc(
          particle.x + particle.vx * progress,
          particle.y + particle.vy * progress + 22 * progress * progress,
          particle.size * (1 - progress * 0.45),
          0,
          Math.PI * 2
        );
        context.fill();
      }
      context.globalAlpha = 1;

      if (particles.length > 0) {
        animationFrame = requestAnimationFrame(drawParticles);
      } else {
        animationFrame = 0;
      }
    }

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas, { passive: true });
    window.addEventListener('pointermove', (event) => {
      cursor.style.opacity = '1';
      cursor.style.transform = `translate3d(${event.clientX - 2}px, ${event.clientY - 4}px, 0) rotate(-42deg)`;
    }, { passive: true });
    window.addEventListener('pointerleave', () => {
      cursor.style.opacity = '0';
    });
    window.addEventListener('click', (event) => {
      if (prefersReducedMotion) return;
      for (let index = 0; index < 7; index += 1) {
        const angle = (Math.PI * 2 * index) / 7 + Math.random() * 0.35;
        const speed = 16 + Math.random() * 24;
        particles.push({
          x: event.clientX,
          y: event.clientY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 5,
          size: 2 + Math.random() * 2,
          color: colors[index % colors.length],
          start: performance.now(),
        });
      }
      if (!animationFrame) animationFrame = requestAnimationFrame(drawParticles);
    });
  }

  initHero();
  initNavObserver();
  initContactForm();
  initProjectFlips();
  initSnapshotViewer();
  initStoryPath();
  initParallaxDoodles();
  initScrollReveal();
  initScrapbookCursor();
})();
