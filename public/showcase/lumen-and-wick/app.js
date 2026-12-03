(() => {
  const clamp = (v, min = 0, max = 1) => (v < min ? min : v > max ? max : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
  const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

  // Exact cubic-bezier(x1, y1, x2, y2) solver (Newton-Raphson + bisection)
  function makeBezier(x1, y1, x2, y2) {
    const sampleX = (u) => ((1 - 3 * x2 + 3 * x1) * u + (3 * x2 - 6 * x1)) * u * u + 3 * x1 * u;
    const sampleY = (u) => ((1 - 3 * y2 + 3 * y1) * u + (3 * y2 - 6 * y1)) * u * u + 3 * y1 * u;
    const slopeX = (u) => (3 * (1 - 3 * x2 + 3 * x1) * u + 2 * (3 * x2 - 6 * x1)) * u + 3 * x1;

    return (x) => {
      if (x <= 0) return 0;
      if (x >= 1) return 1;
      let u = x;
      for (let i = 0; i < 6; i++) {
        const dx = sampleX(u) - x;
        const d = slopeX(u);
        if (Math.abs(dx) < 1e-6) return sampleY(u);
        if (Math.abs(d) < 1e-6) break;
        u -= dx / d;
      }
      let lo = 0;
      let hi = 1;
      u = clamp(u, 0, 1);
      for (let i = 0; i < 12; i++) {
        const val = sampleX(u);
        if (Math.abs(val - x) < 1e-6) break;
        if (val < x) lo = u;
        else hi = u;
        u = 0.5 * (lo + hi);
      }
      return sampleY(u);
    };
  }

  const bezierGrow = makeBezier(0.88, 0.08, 0.48, 0.84);
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const spacer = document.getElementById('spacer');
  const stage = document.getElementById('stage');
  const glow = stage.querySelector('.glow');
  const caption = stage.querySelector('.caption');
  const vid = stage.querySelector('.vid');
  const video = vid.querySelector('video');

  const heroNote = stage.querySelector('.hero-note');
  const awardCard = stage.querySelector('.award-card');
  const photoCard = stage.querySelector('.photo-card');
  const shots = Array.from(photoCard.querySelectorAll('.shot'));
  const shotInners = shots.map((s) => s.firstElementChild);

  const titleLoaderSlot = stage.querySelector('.title-slot--loader');
  const titleHeroSlot = stage.querySelector('.title-slot--hero');
  const titleBlock = stage.querySelector('.title-block--live');
  const heroDiscover = stage.querySelector('.hero-discover');
  const explore = stage.querySelector('.explore');

  const panel = stage.querySelector('.panel');
  const pTitle = panel.querySelector('.p-title');
  const pCopyC = panel.querySelector('.p-copy-c');
  const pCopyL = panel.querySelector('.p-copy-l');
  const pDiscover = panel.querySelector('.p-discover');
  const tileL = panel.querySelector('.tile-l');
  const tileR = panel.querySelector('.tile-r');
  const textCard = panel.querySelector('.text-card');

  const slotEls = {
    t1: panel.querySelector('.p-slot-title-1'),
    t2: panel.querySelector('.p-slot-title-2'),
    c1: panel.querySelector('.p-slot-copy-1'),
    c2: panel.querySelector('.p-slot-copy-2'),
    d1: panel.querySelector('.p-slot-disc-1'),
    d2: panel.querySelector('.p-slot-disc-2'),
    tl1: panel.querySelector('.p-slot-tl-1'),
    tl2: panel.querySelector('.p-slot-tl-2'),
    tr1: panel.querySelector('.p-slot-tr-1'),
    tr2: panel.querySelector('.p-slot-tr-2'),
    card2: panel.querySelector('.p-slot-card-2')
  };

  let W = window.innerWidth;
  let H = window.innerHeight;
  let isPortrait = W <= H;
  let tileRect = { top: 0, right: 0, bottom: 0, left: 0 };
  let titleLoaderOffset = { x: 0, y: 0 };
  let slots = {};
  let bases = new Map();

  function panelRectOf(el) {
    const pr = panel.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    return {
      left: r.left - pr.left,
      top: r.top - pr.top,
      width: r.width,
      height: r.height
    };
  }

  function measure() {
    W = window.innerWidth;
    H = window.innerHeight;
    isPortrait = window.matchMedia('(max-aspect-ratio: 1/1)').matches;

    spacer.style.height = `${H + 0.91 * H}px`;

    // Loader tile rect: portrait 50vw x 32vh, landscape 18.3vw x 36vh, centered at x 50%, y 60%
    const tw = (isPortrait ? 0.5 : 0.183) * W;
    const th = (isPortrait ? 0.32 : 0.36) * H;
    const cx = 0.5 * W;
    const cy = 0.6 * H;
    tileRect = {
      left: cx - tw / 2,
      right: cx + tw / 2,
      top: cy - th / 2,
      bottom: cy + th / 2
    };

    // Title loader-to-hero offset
    const lr = titleLoaderSlot.getBoundingClientRect();
    const hr = titleHeroSlot.getBoundingClientRect();
    titleLoaderOffset = {
      x: lr.left - hr.left,
      y: lr.top - hr.top
    };

    // Panel-local slots
    slots = {
      t1: panelRectOf(slotEls.t1),
      t2: panelRectOf(slotEls.t2),
      c1: panelRectOf(slotEls.c1),
      c2: panelRectOf(slotEls.c2),
      d1: panelRectOf(slotEls.d1),
      d2: panelRectOf(slotEls.d2),
      tl1: panelRectOf(slotEls.tl1),
      tl2: panelRectOf(slotEls.tl2),
      tr1: panelRectOf(slotEls.tr1),
      tr2: panelRectOf(slotEls.tr2),
      card2: panelRectOf(slotEls.card2)
    };

    // Base geometry for hero foreground fade/blur
    [heroNote, awardCard, photoCard, heroDiscover, explore, titleBlock].forEach((el) => {
      bases.set(el, {
        left: el.offsetLeft,
        top: el.offsetTop,
        width: el.offsetWidth,
        height: el.offsetHeight
      });
    });

    // Position text-card in its grid slot (only horizontal translateX animates)
    textCard.style.left = `${slots.card2.left}px`;
    textCard.style.top = `${slots.card2.top}px`;
    textCard.style.width = `${slots.card2.width}px`;
    textCard.style.height = `${slots.card2.height}px`;
  }

  measure();
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(measure);
  }

  // Lenis setup
  let lenis = null;
  if (!reducedMotion && typeof Lenis !== 'undefined') {
    lenis = new Lenis({
      lerp: 0.06,
      smoothWheel: true,
      syncTouch: true,
      syncTouchLerp: 0.06
    });
    lenis.stop();
  }

  function scrollToTarget(y) {
    if (lenis && introDone) {
      lenis.scrollTo(y);
    } else if (reducedMotion || !lenis) {
      window.scrollTo({ top: y, behavior: reducedMotion ? 'auto' : 'smooth' });
    }
  }

  heroDiscover.addEventListener('click', (e) => {
    e.preventDefault();
    scrollToTarget(0.375 * H);
  });

  pDiscover.addEventListener('click', (e) => {
    e.preventDefault();
    scrollToTarget(0.91 * H);
  });

  // Animation state
  let introStarted = false;
  let introStartMs = 0;
  let introDone = reducedMotion;
  let activeShot = 0;
  let rotL = -12;
  let rotR = 12;
  let kCard = 0;
  let lastNow = performance.now();

  function setShot(idx, k) {
    if (idx !== activeShot) {
      shots[activeShot].classList.remove('active');
      shots[idx].classList.add('active');
      activeShot = idx;
    }
    shotInners[idx].style.setProperty('--k', k.toFixed(4));
  }

  function applyHeroElement(el, introX, introY, introOpacity, s) {
    const b = bases.get(el);
    const center = b.top + b.height / 2;
    const span = Math.min(0.32 * H, Math.max(1, center - 0.1 * H));
    const o = s <= 0 ? 1 : clamp((center - s - 0.1 * H) / span);

    el.style.translate = `${introX}px ${introY - s}px`;
    el.style.opacity = (introOpacity * o).toFixed(4);
    el.style.filter = o < 1 ? `blur(${((1 - o) * 9).toFixed(2)}px)` : 'none';
  }

  function renderFrame(now) {
    const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000));
    lastNow = now;

    // 1. Intro timelines
    let grow = 1;
    let glowOpacity = 0;
    let captionOpacity = 0;
    let titleIntroX = 0;
    let titleIntroY = 0;
    let awardIntroX = 0;
    let photoIntroX = 0;
    let fadeIntroOpacity = 1;
    let fadeIntroY = 0;
    let cardsVisible = true;
    let t = 999;

    if (!reducedMotion) {
      if (!introStarted) {
        t = 0;
      } else {
        t = (now - introStartMs) / 1000;
        if (!introDone && t >= 1.65) {
          introDone = true;
          if (lenis) lenis.start();
        }
      }

      const uClip = clamp((t - 0.592) / (1.488 - 0.592));
      grow = bezierGrow(uClip);
      glowOpacity = clamp(1 - grow * 1.6);
      captionOpacity = 1 - clamp((t - 0.592) / (0.942 - 0.592));

      const pTitle = easeInOutCubic(clamp((t - 0.96) / (1.488 - 0.96)));
      titleIntroX = lerp(titleLoaderOffset.x, 0, pTitle);
      titleIntroY = lerp(titleLoaderOffset.y, 0, pTitle);

      const pCards = easeOutCubic(clamp((t - 1.168) / (1.488 - 1.168)));
      const aBase = bases.get(awardCard);
      const pBase = bases.get(photoCard);
      awardIntroX = lerp(-(aBase.left + aBase.width + 20), 0, pCards);
      photoIntroX = isPortrait
        ? lerp(W - pBase.left + 20, 0, pCards)
        : lerp(-(pBase.left + pBase.width + 20), 0, pCards);
      cardsVisible = t >= 1.168;

      const pFade = easeOutCubic(clamp((t - 1.232) / (1.6 - 1.232)));
      fadeIntroOpacity = pFade;
      fadeIntroY = lerp(12, 0, pFade);

      // Montage: hard cuts every 2.08s from t = 1.168
      if (t >= 1.168) {
        const mt = t - 1.168;
        const shotIdx = Math.floor(mt / 2.08) % 3;
        const shotFrac = (mt % 2.08) / 2.08;
        setShot(shotIdx, 1 + 0.06 * shotFrac);
      } else {
        setShot(0, 1);
      }
    } else {
      setShot(0, 1);
    }

    // Video clip & shading
    const ct = lerp(tileRect.top, 0, grow);
    const cr = lerp(W - tileRect.right, 0, grow);
    const cb = lerp(H - tileRect.bottom, 0, grow);
    const cl = lerp(tileRect.left, 0, grow);
    const cr0 = lerp(4, 0, grow);
    vid.style.setProperty('--ct', `${ct.toFixed(2)}px`);
    vid.style.setProperty('--cr', `${cr.toFixed(2)}px`);
    vid.style.setProperty('--cb', `${cb.toFixed(2)}px`);
    vid.style.setProperty('--cl', `${cl.toFixed(2)}px`);
    vid.style.setProperty('--cr0', `${cr0.toFixed(2)}px`);
    vid.style.setProperty('--shade', grow.toFixed(4));

    glow.style.opacity = glowOpacity.toFixed(4);
    caption.style.opacity = captionOpacity.toFixed(4);

    // Title, nav, Explore colour
    const cMix = clamp(grow * 1.4);
    const rCol = Math.round(lerp(26, 255, cMix));
    const gCol = Math.round(lerp(20, 255, cMix));
    const bCol = Math.round(lerp(12, 255, cMix));
    const navColor = `rgb(${rCol}, ${gCol}, ${bCol})`;
    stage.style.setProperty('--navc', navColor);
    titleBlock.style.color = navColor;

    // 2. Scroll state
    if (lenis && introDone) {
      lenis.raf(now);
    }
    const rawS = reducedMotion || !lenis ? window.scrollY : lenis.scroll;
    const s = introDone ? clamp(rawS, 0, 0.91 * H) : 0;

    // Hero foreground 1:1 scroll + top fade/blur
    applyHeroElement(titleBlock, titleIntroX, titleIntroY, 1, s);
    applyHeroElement(awardCard, awardIntroX, 0, cardsVisible ? 1 : 0, s);
    applyHeroElement(photoCard, photoIntroX, 0, cardsVisible ? 1 : 0, s);
    applyHeroElement(heroNote, 0, fadeIntroY, fadeIntroOpacity, s);
    applyHeroElement(heroDiscover, 0, fadeIntroY, fadeIntroOpacity, s);
    applyHeroElement(explore, 0, 0, 1, s);

    // 3. Panel & Grid
    const panelTop = Math.max(H - s, 0.09 * H);
    panel.style.transform = `translateY(${panelTop.toFixed(2)}px)`;

    const g = clamp((s - 0.375 * H) / (0.535 * H));

    // Panel title
    const tx = lerp(slots.t1.left, slots.t2.left, g);
    const ty = lerp(slots.t1.top, slots.t2.top, g);
    const tScale = lerp(slots.t1.height / slots.t2.height, 1, g);
    pTitle.style.transform = `translate(${tx.toFixed(2)}px, ${ty.toFixed(2)}px) scale(${tScale.toFixed(5)})`;

    // Panel copy (centered -> left cross-fade over g 0.38 -> 0.46)
    const cx = lerp(slots.c1.left, slots.c2.left, g);
    const cy = lerp(slots.c1.top, slots.c2.top, g);
    const copyMix = clamp((g - 0.38) / 0.08);
    pCopyC.style.transform = `translate(${cx.toFixed(2)}px, ${cy.toFixed(2)}px)`;
    pCopyL.style.transform = `translate(${cx.toFixed(2)}px, ${cy.toFixed(2)}px)`;
    pCopyC.style.opacity = (1 - copyMix).toFixed(4);
    pCopyL.style.opacity = copyMix.toFixed(4);

    // Panel discover
    const dx = lerp(slots.d1.left, slots.d2.left, g);
    const dy = lerp(slots.d1.top, slots.d2.top, g);
    pDiscover.style.transform = `translate(${dx.toFixed(2)}px, ${dy.toFixed(2)}px)`;

    // Panel tiles (real size change + trailing rotation)
    const f = reducedMotion ? 1 : 1 - Math.pow(1 - 0.14, dt * 60);
    const targetRotL = -12 * (1 - g);
    const targetRotR = 12 * (1 - g);
    rotL += (targetRotL - rotL) * f;
    rotR += (targetRotR - rotR) * f;

    tileL.style.left = `${lerp(slots.tl1.left, slots.tl2.left, g).toFixed(2)}px`;
    tileL.style.top = `${lerp(slots.tl1.top, slots.tl2.top, g).toFixed(2)}px`;
    tileL.style.width = `${lerp(slots.tl1.width, slots.tl2.width, g).toFixed(2)}px`;
    tileL.style.height = `${lerp(slots.tl1.height, slots.tl2.height, g).toFixed(2)}px`;
    tileL.style.transform = `rotate(${rotL.toFixed(3)}deg)`;

    tileR.style.left = `${lerp(slots.tr1.left, slots.tr2.left, g).toFixed(2)}px`;
    tileR.style.top = `${lerp(slots.tr1.top, slots.tr2.top, g).toFixed(2)}px`;
    tileR.style.width = `${lerp(slots.tr1.width, slots.tr2.width, g).toFixed(2)}px`;
    tileR.style.height = `${lerp(slots.tr1.height, slots.tr2.height, g).toFixed(2)}px`;
    tileR.style.transform = `rotate(${rotR.toFixed(3)}deg)`;

    // Text card trailing slide-in
    const targetK = clamp((g - 0.3) / 0.6);
    kCard += (targetK - kCard) * f;
    const cardTx = (1 - easeOutCubic(kCard)) * (W - slots.card2.left + 30);
    textCard.style.transform = `translateX(${cardTx.toFixed(2)}px)`;

    requestAnimationFrame(renderFrame);
  }

  function startIntro() {
    if (introStarted || reducedMotion) return;
    introStarted = true;
    introStartMs = performance.now();
    renderFrame(introStartMs);
    stage.classList.remove('pre');
    video.play().catch(() => {});
  }

  if (reducedMotion) {
    stage.classList.remove('pre');
    const jumpToLastFrame = () => {
      if (video.duration && Number.isFinite(video.duration)) {
        video.currentTime = Math.max(0, video.duration - 0.04);
      }
      video.pause();
    };
    if (video.readyState >= 1) jumpToLastFrame();
    video.addEventListener('loadedmetadata', jumpToLastFrame, { once: true });
    video.addEventListener('loadeddata', jumpToLastFrame, { once: true });
    requestAnimationFrame(renderFrame);
  } else {
    // Render t=0 frame immediately under .pre, then start on canplay or 2.5s failsafe
    renderFrame(performance.now());
    const failsafe = setTimeout(startIntro, 2500);
    const onReady = () => {
      clearTimeout(failsafe);
      startIntro();
    };
    if (video.readyState >= 3) {
      onReady();
    } else {
      video.addEventListener('canplay', onReady, { once: true });
    }
  }

  window.addEventListener('resize', () => {
    measure();
  });
})();
