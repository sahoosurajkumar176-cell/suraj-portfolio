import { PICTURES, buildPictureUrl, getChapterForIndex } from './pictures.js';
import { ZoomRenderer } from './renderer.js';
import { TextureManager } from './loader.js';

const TOTAL = PICTURES.length;
const DRIFT_SPEED = 0.085;
const MAX_SPEED = 3.2;

function mod33(n) {
  return ((n % TOTAL) + TOTAL) % TOTAL;
}

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function buildRulerTicks(container) {
  const frag = document.createDocumentFragment();
  for (let m = 0; m <= 240; m += 10) {
    const isMajor = m % 60 === 0;
    const tick = document.createElement('div');
    tick.className = `ruler__tick ${isMajor ? 'ruler__tick--major' : 'ruler__tick--minor'}`;
    tick.style.bottom = `${(m / 240) * 100}%`;

    if (isMajor) {
      const label = document.createElement('span');
      label.className = 'ruler__tick-label';
      label.textContent = `${m} m`;
      tick.appendChild(label);
    }
    frag.appendChild(tick);
  }
  container.appendChild(frag);
}

async function init() {
  const canvas = document.getElementById('dive-canvas');
  const loaderEl = document.getElementById('loader');
  const loaderFillEl = document.getElementById('loader-fill');
  const chapterLabelRowEl = document.getElementById('chapter-label-row');
  const chapterLabelEl = document.getElementById('chapter-label');
  const line1El = document.getElementById('headline-line-1');
  const line2El = document.getElementById('headline-line-2');
  const nextCardEl = document.getElementById('next-card');
  const nextThumbEl = document.getElementById('next-thumb');
  const nextTextGroupEl = document.getElementById('next-text-group');
  const nextTitleEl = document.getElementById('next-title');
  const nextLineEl = document.getElementById('next-line');
  const heightValueEl = document.getElementById('height-value');
  const rulerTicksEl = document.getElementById('ruler-ticks');
  const rulerDotEl = document.getElementById('ruler-dot');
  const scrollHintEl = document.getElementById('scroll-hint');

  buildRulerTicks(rulerTicksEl);

  const renderer = new ZoomRenderer(canvas);
  const textureManager = new TextureManager(renderer);

  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let prefersReducedMotion = motionQuery.matches;
  motionQuery.addEventListener('change', (e) => {
    prefersReducedMotion = e.matches;
  });

  // State
  let T = 4.1;
  let driftDir = 1;
  let paused = false;
  let velocity = prefersReducedMotion ? 0 : DRIFT_SPEED;
  let hintDismissed = false;

  // Compute initial target height
  const initK = Math.floor(T);
  const initF = T - initK;
  const initS = initF * initF * (3 - 2 * initF);
  let displayHeight =
    PICTURES[mod33(initK)].height +
    (PICTURES[mod33(initK + 1)].height - PICTURES[mod33(initK)].height) * initS;

  let activeChapterId = getChapterForIndex(mod33(Math.round(T))).id;
  let pendingChapterTimer = null;
  let currentNextIdx = mod33(Math.round(T) + 1);
  let pendingCardSwapTimer = null;

  // Set initial UI text & thumbnail
  const initChapter = getChapterForIndex(mod33(Math.round(T)));
  chapterLabelEl.textContent = initChapter.label;
  line1El.textContent = initChapter.line1;
  line2El.textContent = initChapter.line2;

  const initNextPic = PICTURES[currentNextIdx];
  nextThumbEl.src = buildPictureUrl(initNextPic.url, 512);
  nextThumbEl.alt = initNextPic.title;
  nextTitleEl.textContent = initNextPic.title;
  nextLineEl.textContent = initNextPic.line;
  heightValueEl.textContent = `${Math.round(displayHeight)}`;
  rulerDotEl.style.bottom = `${(displayHeight / 240) * 100}%`;

  function dismissHint() {
    if (hintDismissed) return;
    hintDismissed = true;
    scrollHintEl.classList.add('is-dismissed');
  }

  function applyPush(delta) {
    if (!Number.isFinite(delta) || delta === 0) return;
    velocity = clamp(velocity + delta, -MAX_SPEED, MAX_SPEED);
    driftDir = delta > 0 ? 1 : -1;
    dismissHint();
  }

  function switchChapter(nextChapter) {
    if (nextChapter.id === activeChapterId) return;
    activeChapterId = nextChapter.id;

    if (pendingChapterTimer) {
      clearTimeout(pendingChapterTimer);
      pendingChapterTimer = null;
    }

    if (prefersReducedMotion) {
      chapterLabelEl.textContent = nextChapter.label;
      line1El.textContent = nextChapter.line1;
      line2El.textContent = nextChapter.line2;
      return;
    }

    chapterLabelRowEl.classList.add('is-fading');
    line1El.classList.remove('is-below');
    line2El.classList.remove('is-below');
    line1El.classList.add('is-out');
    line2El.classList.add('is-out');

    pendingChapterTimer = setTimeout(() => {
      pendingChapterTimer = null;
      chapterLabelEl.textContent = nextChapter.label;
      line1El.textContent = nextChapter.line1;
      line2El.textContent = nextChapter.line2;

      line1El.classList.remove('is-out');
      line2El.classList.remove('is-out');
      line1El.classList.add('is-below');
      line2El.classList.add('is-below');

      void line1El.offsetWidth;

      line1El.classList.remove('is-below');
      line2El.classList.remove('is-below');
      chapterLabelRowEl.classList.remove('is-fading');
    }, 820);
  }

  function updateNextCard(nextIdx) {
    if (nextIdx === currentNextIdx) return;
    currentNextIdx = nextIdx;
    const pic = PICTURES[nextIdx];

    nextThumbEl.src = buildPictureUrl(pic.url, 512);
    nextThumbEl.alt = pic.title;

    if (pendingCardSwapTimer) {
      clearTimeout(pendingCardSwapTimer);
      pendingCardSwapTimer = null;
    }

    if (prefersReducedMotion) {
      nextTitleEl.textContent = pic.title;
      nextLineEl.textContent = pic.line;
      return;
    }

    nextTextGroupEl.classList.add('is-swapping');
    pendingCardSwapTimer = setTimeout(() => {
      pendingCardSwapTimer = null;
      nextTitleEl.textContent = pic.title;
      nextLineEl.textContent = pic.line;
      nextTextGroupEl.classList.remove('is-swapping');
    }, 140);
  }

  // Input listeners
  window.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      let dy = e.deltaY;
      if (e.deltaMode === 1) {
        dy *= 16;
      } else if (e.deltaMode === 2) {
        dy *= window.innerHeight;
      }
      const clamped = clamp(dy, -240, 240);
      applyPush(clamped * 0.0022);
    },
    { passive: false }
  );

  let isDragging = false;
  let activePointerId = null;
  let lastPointerY = 0;

  canvas.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    isDragging = true;
    activePointerId = e.pointerId;
    lastPointerY = e.clientY;
    canvas.classList.add('is-dragging');
    try {
      canvas.setPointerCapture(e.pointerId);
    } catch (_) {
      // Ignore if pointer capture is unavailable
    }
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!isDragging || e.pointerId !== activePointerId) return;
    const dy = lastPointerY - e.clientY;
    lastPointerY = e.clientY;
    if (dy !== 0) {
      applyPush(dy * 0.008);
    }
  });

  const endDrag = (e) => {
    if (!isDragging || (e && e.pointerId !== activePointerId)) return;
    isDragging = false;
    activePointerId = null;
    canvas.classList.remove('is-dragging');
  };

  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  window.addEventListener('keydown', (e) => {
    if (e.code === 'ArrowDown' || e.code === 'PageDown') {
      e.preventDefault();
      applyPush(0.9);
    } else if (e.code === 'ArrowUp' || e.code === 'PageUp') {
      e.preventDefault();
      applyPush(-0.9);
    } else if (e.code === 'Space') {
      e.preventDefault();
      paused = !paused;
      dismissHint();
    }
  });

  nextCardEl.addEventListener('click', () => {
    applyPush(1.5);
  });

  document.querySelectorAll('.nav-link').forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      link.blur();
    });
  });

  window.addEventListener('resize', () => {
    renderer.resize();
    textureManager.refreshSharpTier();
  });

  // Load all 512px pictures while loader is visible
  await textureManager.loadAll512((progress) => {
    loaderFillEl.style.transform = `scaleX(${progress})`;
  });

  // Render first WebGL frame before revealing
  const startNow = performance.now();
  textureManager.update(mod33(Math.floor(T)), driftDir, Math.abs(velocity), startNow);
  renderer.render(
    Math.floor(T),
    T - Math.floor(T),
    0,
    prefersReducedMotion,
    (idx) => textureManager.getSlotRenderInfo(idx, startNow)
  );

  // Fade out loader over 1 s, then trigger staggered UI entrance
  requestAnimationFrame(() => {
    loaderEl.classList.add('is-hidden');
    setTimeout(() => {
      document.body.classList.add('is-ready');
    }, 900);
  });

  let lastTime = performance.now();
  let avgFrameDt = 1 / 60;
  const t0 = lastTime;

  function frame(now) {
    const rawDt = Math.max(0.0005, (now - lastTime) / 1000);
    lastTime = now;

    // Track refresh rate (60Hz vs 120Hz) for strip upload budget
    avgFrameDt = avgFrameDt * 0.9 + Math.min(rawDt, 0.05) * 0.1;
    const stripsPerFrame = avgFrameDt > 0.012 ? 2 : 1;

    const dt = Math.min(rawDt, 0.05);

    // Update speed and position T
    const targetV = prefersReducedMotion || paused ? 0 : driftDir * DRIFT_SPEED;
    const rate = Math.abs(velocity) > Math.abs(targetV) ? 1.6 : 0.8;
    velocity += (targetV - velocity) * (1 - Math.exp(-rate * dt));
    if (Math.abs(velocity) < 1e-5 && targetV === 0) {
      velocity = 0;
    }

    T += velocity * dt;

    const k = Math.floor(T);
    const f = T - k;
    const currentIdx = mod33(k);
    const dominantIdx = mod33(Math.round(T));
    const nextIdx = mod33(dominantIdx + 1);

    // Stream & upload textures
    const travelDir = Math.abs(velocity) > 0.01 ? (velocity > 0 ? 1 : -1) : driftDir;
    textureManager.update(currentIdx, travelDir, Math.abs(velocity), now);
    renderer.stepUploads(stripsPerFrame);

    // Render WebGL frame
    const elapsedSec = (now - t0) / 1000;
    renderer.render(k, f, elapsedSec, prefersReducedMotion, (idx) =>
      textureManager.getSlotRenderInfo(idx, now)
    );

    // Update UI
    const chapter = getChapterForIndex(dominantIdx);
    switchChapter(chapter);
    updateNextCard(nextIdx);

    const h0 = PICTURES[currentIdx].height;
    const h1 = PICTURES[mod33(currentIdx + 1)].height;
    const smoothF = f * f * (3 - 2 * f);
    const targetHeight = h0 + (h1 - h0) * smoothF;
    displayHeight += (targetHeight - displayHeight) * Math.min(1, dt * 16);

    heightValueEl.textContent = `${Math.round(displayHeight)}`;
    rulerDotEl.style.bottom = `${clamp((displayHeight / 240) * 100, 0, 100)}%`;

    requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);
}

init().catch((err) => {
  console.error('Failed to initialize AERIS Sky Homes:', err);
});
