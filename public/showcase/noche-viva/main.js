(() => {
  'use strict';

  if ('scrollRestoration' in history) {
    history.scrollRestoration = 'manual';
  }
  window.scrollTo(0, 0);

  const ASSETS = {
    day: 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261125_123040_f513c6f7-07d8-410f-a6de-4545268d7e1f.png',
    night: 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261125_123132_feb5ca9b-fc48-4930-80a0-a8f2fb824330.png',
    facade: 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261125_063353_1267b8e6-3e85-4dde-b424-1647f0a4de2e.png',
    band: 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261125_063406_591aa9e3-ad36-4e74-9aa7-01de368920f9.png',
  };

  const WIDTH_BUCKETS = [1280, 1600, 1920, 2496];

  // Lookup tables at 30 fps
  const FACADE_S = [
    0, 0, 1, 2, 3, 6, 10, 15, 22, 30, 40, 51, 64, 79, 95, 112, 129, 148,
    166.5, 185, 203.5, 222, 240.5, 259, 277.5, 296, 314.5, 333, 351.5,
  ].map((v) => v / 664);

  const PIECE_P = [
    0, 0.005, 0.012, 0.019, 0.021, 0.03, 0.043, 0.061, 0.082, 0.109, 0.141,
    0.176, 0.216, 0.261, 0.308, 0.358, 0.41, 0.464, 0.518, 0.573, 0.626, 0.678,
    0.727, 0.773, 0.814, 0.852, 0.885, 0.915, 0.938, 0.958, 0.972, 0.983,
    0.992, 0.996, 0.999, 1,
  ];

  // Frame 113+
  const NIGHT_LUT = [
    0, 0.02, 0.04, 0.05, 0.07, 0.09, 0.11, 0.14, 0.18, 0.21, 0.26, 0.3, 0.36,
    0.41, 0.48, 0.54, 0.6, 0.67, 0.74, 0.79, 0.85, 0.91, 0.98, 1,
  ];

  // Frame 116+
  const PAN_LUT = [
    0, 0.25, 0.5, 1.25, 2.5, 4.25, 6.5, 9.5, 13.25, 17.5, 22.5, 28.25, 34.25,
    40.75, 47.75, 55.25, 62.75, 70.5, 78.5, 86.5, 94.25, 101.5, 108.5, 114.75,
    120.75, 125.75, 130.25, 133.75, 136.5, 138.5, 139.5, 139.75,
  ].map((v) => v / 139.75);

  // Frame 137+
  const LEDGE_LUT = [
    1.02, 0.978, 0.95, 0.921, 0.895, 0.871, 0.851, 0.834, 0.818, 0.807, 0.801,
    0.799,
  ];

  // 8 vertical street pieces: [u0, u1, meshU0, meshU1, side]
  // side: +1 left (moves +x initially), -1 right (moves -x initially), 0 centre
  const PIECES_DEF = [
    { id: 'A', u0: 0, u1: 0.2045, meshU0: -0.09, meshU1: 0.2045, side: 1 },
    { id: 'B', u0: 0.2045, u1: 0.325, meshU0: 0.2045, meshU1: 0.325, side: 1 },
    { id: 'C', u0: 0.325, u1: 0.35, meshU0: 0.325, meshU1: 0.35, side: 1 },
    { id: 'D', u0: 0.35, u1: 0.372, meshU0: 0.35, meshU1: 0.372, side: 1 },
    { id: 'E', u0: 0.372, u1: 0.628, meshU0: 0.372, meshU1: 0.628, side: 0 },
    { id: 'F', u0: 0.628, u1: 0.76, meshU0: 0.628, meshU1: 0.76, side: -1 },
    { id: 'G', u0: 0.76, u1: 0.805, meshU0: 0.76, meshU1: 0.805, side: -1 },
    { id: 'H', u0: 0.805, u1: 1, meshU0: 0.805, meshU1: 1.09, side: -1 },
  ];

  // Draw order: inner pieces first, outer pieces last
  const DRAW_ORDER = [...PIECES_DEF].sort((a, b) => {
    const da = Math.abs((a.u0 + a.u1) * 0.5 - 0.5);
    const db = Math.abs((b.u0 + b.u1) * 0.5 - 0.5);
    return da - db;
  });

  const hero = document.querySelector('.hero');
  const worldEl = document.querySelector('.world');
  const plateDay = document.querySelector('.plate.day');
  const plateNight = document.querySelector('.plate.night');
  const layersEl = document.getElementById('layers');
  const bandEl = document.querySelector('.band');
  const titleEl = document.querySelector('.title');
  const halfLeft = document.querySelector('.half.l');
  const halfRight = document.querySelector('.half.r');
  const facadeImgLeft = halfLeft.querySelector('img');
  const facadeImgRight = halfRight.querySelector('img');

  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let reducedMotion = reducedMotionQuery.matches;

  function proxyUrl(sourceUrl, width) {
    return `https://images.higgs.ai/?default=1&output=webp&url=${encodeURIComponent(sourceUrl)}&q=85&w=${width}`;
  }

  function pickWidth(cssWidth, maxCap = 2496) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const target = cssWidth * dpr;
    let chosen = WIDTH_BUCKETS[WIDTH_BUCKETS.length - 1];
    for (const w of WIDTH_BUCKETS) {
      if (w >= target) {
        chosen = w;
        break;
      }
    }
    return Math.min(chosen, maxCap);
  }

  function sampleLUT(table, idx) {
    if (idx <= 0) return table[0];
    const last = table.length - 1;
    if (idx >= last) return table[last];
    const i = Math.floor(idx);
    const f = idx - i;
    return table[i] + (table[i + 1] - table[i]) * f;
  }

  function computeRise(d) {
    return Math.min(0.32, 0.022 + 1.02 * Math.pow(Math.abs(d), 1.5));
  }

  // Geometry state
  const geom = {
    W: 0,
    H: 0,
    ph: 0,
    pw: 0,
    px: 0,
    fw: 0,
    fh: 0,
    gap: 0,
  };

  // Per-piece computed state
  const pieceState = DRAW_ORDER.map((def) => ({
    ...def,
    travel: 0,
    lead: 0,
    offset: 0,
    centerD: 0,
    div: null,
    dayCanvas: null,
    nightCanvas: null,
  }));

  function updateGeometry() {
    const rect = hero.getBoundingClientRect();
    const W = Math.max(1, rect.width || window.innerWidth);
    const H = Math.max(1, rect.height || window.innerHeight);

    geom.W = W;
    geom.H = H;

    // Street plate box
    const ph = Math.max(W / 1.506, 1.26 * H);
    const pw = 1.506 * ph;
    const px = (W - pw) / 2;
    geom.ph = ph;
    geom.pw = pw;
    geom.px = px;

    // Facade
    const fw = Math.max(W, 1.5 * H);
    const fh = fw / 1.5;
    const gap = (8.5 / 664) * W;
    geom.fw = fw;
    geom.fh = fh;
    geom.gap = gap;

    const halfW = W / 2 - gap;
    const facadeTop = (H - fh) / 2;

    halfLeft.style.width = `${halfW}px`;
    facadeImgLeft.style.width = `${fw}px`;
    facadeImgLeft.style.height = `${fh}px`;
    facadeImgLeft.style.top = `${facadeTop}px`;
    facadeImgLeft.style.left = `${halfW - fw / 2}px`;

    halfRight.style.width = `${halfW}px`;
    facadeImgRight.style.width = `${fw}px`;
    facadeImgRight.style.height = `${fh}px`;
    facadeImgRight.style.top = `${facadeTop}px`;
    facadeImgRight.style.left = `${-fw / 2}px`;

    // Ledge band & title
    const bandH = (1 - 0.799 + 0.03) * H;
    bandEl.style.height = `${bandH}px`;

    const fontSize = Math.min(0.118 * H, 0.105 * W);
    const titleTop = (1 - 0.799) * H * 0.56 - fontSize / 2;
    titleEl.style.fontSize = `${fontSize}px`;
    titleEl.style.top = `${titleTop}px`;

    // Fallback plate dimensions
    plateDay.style.width = `${pw}px`;
    plateDay.style.height = `${ph}px`;
    plateDay.style.left = `${px}px`;
    plateNight.style.width = `${pw}px`;
    plateNight.style.height = `${ph}px`;
    plateNight.style.left = `${px}px`;

    // Piece start offsets ("travel") and leads
    for (const p of pieceState) {
      const rx0 = px + p.u0 * pw;
      const rx1 = px + p.u1 * pw;
      const sx0 = Math.max(0, Math.min(W, rx0));
      const sx1 = Math.max(0, Math.min(W, rx1));
      const c = ((sx0 + sx1) * 0.5) / W;

      if (p.side === 0) {
        p.travel = 0;
        p.lead = 0;
      } else {
        p.travel = 0.93 * Math.abs(c - 0.5) * W;
        p.lead = Math.max(0, 0.25 * (0.41 - p.travel / W));
      }

      const midX = px + ((p.u0 + p.u1) * 0.5) * pw;
      p.centerD = (midX - W / 2) / W;
    }

    if (renderMode === 'webgl2') {
      resizeWebGLCanvas();
    } else if (renderMode === 'canvas2d') {
      layout2DFallback();
    }
  }

  // Rendering modes: 'pending' | 'webgl2' | 'canvas2d' | 'plates'
  let renderMode = 'pending';
  let gl = null;
  let glCanvas = null;
  let glProgram = null;
  let glUniforms = null;
  let glMeshes = [];
  let glTextures = { day: null, night: null };

  const VERT_SRC = `#version 300 es
    precision highp float;
    in vec2 a_uv;
    uniform vec2 u_viewport;
    uniform float u_px;
    uniform float u_pw;
    uniform float u_ph;
    uniform float u_pieceOffset;
    uniform float u_pan;
    out vec2 v_uv;

    void main() {
      float W = u_viewport.x;
      float H = u_viewport.y;
      float xf = u_px + a_uv.x * u_pw;
      float d = (xf - W * 0.5) / W;
      float r = min(0.32, 0.022 + 1.02 * pow(abs(d), 1.5));
      float x = xf + u_pieceOffset;
      float y = a_uv.y * u_ph - u_pan * r * H;

      float clipX = (x / W) * 2.0 - 1.0;
      float clipY = 1.0 - (y / H) * 2.0;
      gl_Position = vec4(clipX, clipY, 0.0, 1.0);
      v_uv = a_uv;
    }
  `;

  const FRAG_SRC = `#version 300 es
    precision highp float;
    in vec2 v_uv;
    uniform sampler2D u_dayTex;
    uniform sampler2D u_nightTex;
    uniform float u_nightAmount;
    out vec4 outColor;

    void main() {
      float u = v_uv.x;
      float mu = u < 0.0 ? -u : (u > 1.0 ? 2.0 - u : u);
      mu = clamp(mu, 0.0, 1.0);
      float v = v_uv.y;

      vec4 dayCol = texture(u_dayTex, vec2(mu, v));
      float nightU = mu + 0.0016 * clamp((0.87 - mu) / 0.37, 0.0, 1.0);
      vec4 nightCol = texture(u_nightTex, vec2(clamp(nightU, 0.0, 1.0), v));

      outColor = mix(dayCol, nightCol, u_nightAmount);
    }
  `;

  function compileShader(context, type, src) {
    const shader = context.createShader(type);
    context.shaderSource(shader, src);
    context.compileShader(shader);
    if (!context.getShaderParameter(shader, context.COMPILE_STATUS)) {
      context.deleteShader(shader);
      return null;
    }
    return shader;
  }

  function createTexture(context, img) {
    const tex = context.createTexture();
    context.bindTexture(context.TEXTURE_2D, tex);
    context.texParameteri(context.TEXTURE_2D, context.TEXTURE_WRAP_S, context.CLAMP_TO_EDGE);
    context.texParameteri(context.TEXTURE_2D, context.TEXTURE_WRAP_T, context.CLAMP_TO_EDGE);
    context.texParameteri(context.TEXTURE_2D, context.TEXTURE_MIN_FILTER, context.LINEAR_MIPMAP_LINEAR);
    context.texParameteri(context.TEXTURE_2D, context.TEXTURE_MAG_FILTER, context.LINEAR);
    context.texImage2D(context.TEXTURE_2D, 0, context.RGBA, context.RGBA, context.UNSIGNED_BYTE, img);
    context.generateMipmap(context.TEXTURE_2D);
    return tex;
  }

  function resizeWebGLCanvas() {
    if (!glCanvas || !gl) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.round(geom.W * dpr));
    const h = Math.max(1, Math.round(geom.H * dpr));
    if (glCanvas.width !== w || glCanvas.height !== h) {
      glCanvas.width = w;
      glCanvas.height = h;
    }
    glCanvas.style.width = `${geom.W}px`;
    glCanvas.style.height = `${geom.H}px`;
    gl.viewport(0, 0, w, h);
  }

  function initWebGL2(dayImg, nightImg) {
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('webgl2', {
      alpha: false,
      antialias: true,
      powerPreference: 'high-performance',
    });
    if (!context) return false;

    const vs = compileShader(context, context.VERTEX_SHADER, VERT_SRC);
    const fs = compileShader(context, context.FRAGMENT_SHADER, FRAG_SRC);
    if (!vs || !fs) return false;

    const prog = context.createProgram();
    context.attachShader(prog, vs);
    context.attachShader(prog, fs);
    context.linkProgram(prog);
    if (!context.getProgramParameter(prog, context.LINK_STATUS)) return false;

    gl = context;
    glCanvas = canvas;
    glProgram = prog;

    const aUv = gl.getAttribLocation(prog, 'a_uv');
    glUniforms = {
      u_viewport: gl.getUniformLocation(prog, 'u_viewport'),
      u_px: gl.getUniformLocation(prog, 'u_px'),
      u_pw: gl.getUniformLocation(prog, 'u_pw'),
      u_ph: gl.getUniformLocation(prog, 'u_ph'),
      u_pieceOffset: gl.getUniformLocation(prog, 'u_pieceOffset'),
      u_pan: gl.getUniformLocation(prog, 'u_pan'),
      u_dayTex: gl.getUniformLocation(prog, 'u_dayTex'),
      u_nightTex: gl.getUniformLocation(prog, 'u_nightTex'),
      u_nightAmount: gl.getUniformLocation(prog, 'u_nightAmount'),
    };

    glTextures.day = createTexture(gl, dayImg);
    glTextures.night = createTexture(gl, nightImg);

    const COLS = 48;
    glMeshes = pieceState.map((p) => {
      const vao = gl.createVertexArray();
      gl.bindVertexArray(vao);
      const verts = new Float32Array((COLS + 1) * 2 * 2);
      let idx = 0;
      for (let i = 0; i <= COLS; i++) {
        const u = p.meshU0 + ((p.meshU1 - p.meshU0) * i) / COLS;
        verts[idx++] = u;
        verts[idx++] = 0;
        verts[idx++] = u;
        verts[idx++] = 1;
      }
      const vbo = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
      gl.bufferData(gl.ARRAY_BUFFER, verts, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(aUv);
      gl.vertexAttribPointer(aUv, 2, gl.FLOAT, false, 0, 0);
      gl.bindVertexArray(null);
      return { vao, count: (COLS + 1) * 2 };
    });

    layersEl.innerHTML = '';
    layersEl.appendChild(glCanvas);
    renderMode = 'webgl2';
    resizeWebGLCanvas();
    return true;
  }

  // Fallback 1: 8-piece 2D canvas divs when WebGL2 is unavailable
  let loadedDayImg = null;
  let loadedNightImg = null;

  function paintPieceSlice(canvas, img, meshU0, meshU1, targetW, targetH, nightShift) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cw = Math.max(1, Math.round(targetW * dpr));
    const ch = Math.max(1, Math.round(targetH * dpr));
    canvas.width = cw;
    canvas.height = ch;
    canvas.style.width = `${targetW}px`;
    canvas.style.height = `${targetH}px`;

    const ctx = canvas.getContext('2d');
    const iw = img.naturalWidth;
    const ih = img.naturalHeight;
    const spanU = meshU1 - meshU0;

    const drawSlice = (uStart, uEnd) => {
      const clU0 = Math.max(0, Math.min(1, uStart));
      const clU1 = Math.max(0, Math.min(1, uEnd));
      if (clU1 <= clU0) return;
      const sx = clU0 * iw;
      const sw = (clU1 - clU0) * iw;
      const dx = ((uStart - meshU0) / spanU) * cw;
      const dw = ((uEnd - uStart) / spanU) * cw;
      ctx.drawImage(img, sx, 0, sw, ih, dx, 0, dw, ch);
    };

    if (meshU0 < 0) {
      // Mirrored left extension
      ctx.save();
      const mirrorW = (-meshU0 / spanU) * cw;
      ctx.translate(mirrorW, 0);
      ctx.scale(-1, 1);
      ctx.drawImage(img, 0, 0, (-meshU0) * iw, ih, 0, 0, mirrorW, ch);
      ctx.restore();
      drawSlice(0, meshU1);
    } else if (meshU1 > 1) {
      drawSlice(meshU0, 1);
      ctx.save();
      const baseW = ((1 - meshU0) / spanU) * cw;
      const mirrorW = ((meshU1 - 1) / spanU) * cw;
      ctx.translate(baseW + mirrorW, 0);
      ctx.scale(-1, 1);
      const srcW = (meshU1 - 1) * iw;
      ctx.drawImage(img, iw - srcW, 0, srcW, ih, 0, 0, mirrorW, ch);
      ctx.restore();
    } else {
      const shift = nightShift ? 0.0016 * Math.max(0, Math.min(1, (0.87 - (meshU0 + meshU1) * 0.5) / 0.37)) : 0;
      const sx = Math.max(0, Math.min(1, meshU0 + shift)) * iw;
      const ex = Math.max(0, Math.min(1, meshU1 + shift)) * iw;
      ctx.drawImage(img, sx, 0, Math.max(1, ex - sx), ih, 0, 0, cw, ch);
    }
  }

  function layout2DFallback() {
    if (!loadedDayImg || !loadedNightImg) return;
    for (const p of pieceState) {
      const leftPx = geom.px + p.meshU0 * geom.pw;
      const widthPx = (p.meshU1 - p.meshU0) * geom.pw;
      p.div.style.left = `${leftPx}px`;
      p.div.style.width = `${widthPx}px`;
      p.div.style.height = `${geom.ph}px`;
      paintPieceSlice(p.dayCanvas, loadedDayImg, p.meshU0, p.meshU1, widthPx, geom.ph, false);
      paintPieceSlice(p.nightCanvas, loadedNightImg, p.meshU0, p.meshU1, widthPx, geom.ph, true);
    }
  }

  function init2DFallback(dayImg, nightImg) {
    loadedDayImg = dayImg;
    loadedNightImg = nightImg;
    layersEl.innerHTML = '';
    for (const p of pieceState) {
      const div = document.createElement('div');
      div.className = 'fallback-piece';
      const dayCanvas = document.createElement('canvas');
      const nightCanvas = document.createElement('canvas');
      nightCanvas.style.opacity = '0';
      div.appendChild(dayCanvas);
      div.appendChild(nightCanvas);
      layersEl.appendChild(div);
      p.div = div;
      p.dayCanvas = dayCanvas;
      p.nightCanvas = nightCanvas;
    }
    renderMode = 'canvas2d';
    layout2DFallback();
  }

  // Fallback 2: direct two-plate fallback if images timeout (> 9s) or fail
  function activatePlatesFallback() {
    if (renderMode !== 'pending') return;
    renderMode = 'plates';
    introDone = true;
    blocksHidden = true;
    halfLeft.style.display = 'none';
    halfRight.style.display = 'none';
    layersEl.style.display = 'none';
    layersEl.style.clipPath = 'none';
    worldEl.hidden = false;
    startLoop();
  }

  function loadImage(url) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.decoding = 'async';
      img.onload = async () => {
        try {
          if (img.decode) await img.decode();
        } catch (_) {
          // Proceed if onload succeeded
        }
        resolve(img);
      };
      img.onerror = () => reject(new Error(`Failed to load ${url}`));
      img.src = url;
    });
  }

  function loadImgIntoElement(imgEl, url) {
    return new Promise((resolve, reject) => {
      imgEl.onload = async () => {
        try {
          if (imgEl.decode) await imgEl.decode();
        } catch (_) {
          // Proceed if onload succeeded
        }
        resolve(imgEl);
      };
      imgEl.onerror = () => reject(new Error(`Failed to load ${url}`));
      imgEl.src = url;
    });
  }

  // Animation state
  let introStartMs = 0;
  let introDone = false;
  let blocksHidden = false;
  let sCur = 0;
  let sVel = 0;
  let lastFrameMs = 0;
  let rafId = 0;

  function getScrollProgress() {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    if (maxScroll <= 0) return 0;
    return Math.max(0, Math.min(1, window.scrollY / maxScroll));
  }

  function renderFrame(now) {
    const sp = getScrollProgress();

    // Intro progression
    let T = 0;
    if (!introDone) {
      if (reducedMotion) {
        introDone = true;
        blocksHidden = true;
        halfLeft.style.display = 'none';
        halfRight.style.display = 'none';
        layersEl.style.clipPath = 'none';
        for (const p of pieceState) p.offset = 0;
      } else {
        T = (now - introStartMs) / 1000 - 0.4;
        const s = sampleLUT(FACADE_S, T * 30);
        const movePx = s * geom.W;

        if (!blocksHidden) {
          if (movePx > geom.W / 2 + 2) {
            blocksHidden = true;
            halfLeft.style.display = 'none';
            halfRight.style.display = 'none';
            layersEl.style.clipPath = 'none';
          } else {
            halfLeft.style.transform = `translate3d(${-movePx}px, 0, 0)`;
            halfRight.style.transform = `translate3d(${movePx}px, 0, 0)`;
            const winHalf = (8.5 / 664 + s - 8 / 664) * geom.W;
            const clipX = Math.max(0, geom.W / 2 - winHalf);
            layersEl.style.clipPath = `inset(0 ${clipX}px 0 ${clipX}px)`;
          }
        }

        let allLanded = blocksHidden && T >= 35 / 30;
        for (const p of pieceState) {
          if (p.side === 0) {
            p.offset = 0;
          } else {
            const pProg = sampleLUT(PIECE_P, (T + p.lead) * 30);
            if (pProg < 1) allLanded = false;
            p.offset = p.side * (1 - pProg) * p.travel;
          }
        }

        if (allLanded) {
          introDone = true;
        }
      }
    } else {
      for (const p of pieceState) {
        p.offset = 0;
      }
    }

    // Spring for scroll progress
    const target = introDone ? sp : 0;
    if (reducedMotion) {
      sCur = target;
      sVel = 0;
    } else {
      const err = target - sCur;
      if (Math.abs(err) < 1e-4 && Math.abs(sVel) < 1e-4) {
        sCur = target;
        sVel = 0;
      } else {
        const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameMs) / 1000));
        const omega = 9;
        const acc = omega * omega * err - 2 * omega * sVel;
        sVel += acc * dt;
        sCur += sVel * dt;
        if (Math.abs(target - sCur) < 1e-4 && Math.abs(sVel) < 1e-4) {
          sCur = target;
          sVel = 0;
        }
      }
    }
    lastFrameMs = now;

    // Frame-indexed curves
    const k = 113 + sCur * 35;
    const nightAmount = sampleLUT(NIGHT_LUT, k - 113);
    const pan = sampleLUT(PAN_LUT, k - 116);
    const ledgeTopFrac = sampleLUT(LEDGE_LUT, k - 137);

    // Ledge band position
    const bandTopPx = ledgeTopFrac * geom.H;
    bandEl.style.transform = `translate3d(0, ${bandTopPx}px, 0)`;

    // Draw street
    if (renderMode === 'webgl2') {
      gl.clearColor(235 / 255, 225 / 255, 215 / 255, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(glProgram);

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, glTextures.day);
      gl.uniform1i(glUniforms.u_dayTex, 0);

      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, glTextures.night);
      gl.uniform1i(glUniforms.u_nightTex, 1);

      gl.uniform2f(glUniforms.u_viewport, geom.W, geom.H);
      gl.uniform1f(glUniforms.u_px, geom.px);
      gl.uniform1f(glUniforms.u_pw, geom.pw);
      gl.uniform1f(glUniforms.u_ph, geom.ph);
      gl.uniform1f(glUniforms.u_pan, pan);
      gl.uniform1f(glUniforms.u_nightAmount, nightAmount);

      for (let i = 0; i < pieceState.length; i++) {
        gl.uniform1f(glUniforms.u_pieceOffset, pieceState[i].offset);
        gl.bindVertexArray(glMeshes[i].vao);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, glMeshes[i].count);
      }
      gl.bindVertexArray(null);
    } else if (renderMode === 'canvas2d') {
      for (const p of pieceState) {
        const r = computeRise(p.centerD);
        const yPx = -pan * r * geom.H;
        p.div.style.transform = `translate3d(${p.offset}px, ${yPx}px, 0)`;
        p.nightCanvas.style.opacity = `${nightAmount}`;
      }
    } else if (renderMode === 'plates') {
      const yPx = -0.2 * pan * geom.H;
      const tr = `translate3d(0, ${yPx}px, 0)`;
      plateDay.style.transform = tr;
      plateNight.style.transform = tr;
      plateNight.style.opacity = `${nightAmount}`;
    }

    const settled = introDone && sCur === target && sVel === 0;
    return !settled;
  }

  function tick(now) {
    rafId = 0;
    const needsMore = renderFrame(now);
    if (needsMore) {
      rafId = requestAnimationFrame(tick);
    }
  }

  function startLoop() {
    if (rafId || renderMode === 'pending') return;
    lastFrameMs = performance.now();
    rafId = requestAnimationFrame(tick);
  }

  // Initialization & asset loading
  function boot() {
    updateGeometry();

    const vw = geom.W;
    const vh = geom.H;
    const streetW = pickWidth(Math.max(vw, vh * 1.26 * 1.506), 2048);
    const facadeW = pickWidth(Math.max(vw, vh * 1.5), 2496);
    const bandW = pickWidth(vw, 2496);

    const dayUrl = proxyUrl(ASSETS.day, streetW);
    const nightUrl = proxyUrl(ASSETS.night, streetW);
    const facadeUrl = proxyUrl(ASSETS.facade, facadeW);
    const bandUrl = proxyUrl(ASSETS.band, bandW);

    // Populate fallback plates & ledge background immediately
    plateDay.src = dayUrl;
    plateNight.src = nightUrl;
    bandEl.style.backgroundImage = `url("${bandUrl}")`;

    const timeoutId = window.setTimeout(() => {
      activatePlatesFallback();
    }, 9000);

    const fontsReady = document.fonts && document.fonts.ready
      ? document.fonts.ready.catch(() => {})
      : Promise.resolve();

    Promise.all([
      loadImage(dayUrl),
      loadImage(nightUrl),
      loadImgIntoElement(facadeImgLeft, facadeUrl),
      loadImgIntoElement(facadeImgRight, facadeUrl),
      loadImage(bandUrl),
      fontsReady,
    ])
      .then(([dayImg, nightImg]) => {
        if (renderMode === 'plates') return;
        window.clearTimeout(timeoutId);

        if (!initWebGL2(dayImg, nightImg)) {
          init2DFallback(dayImg, nightImg);
        }

        updateGeometry();
        introStartMs = performance.now();
        lastFrameMs = introStartMs;
        if (reducedMotion) {
          introDone = true;
          blocksHidden = true;
          halfLeft.style.display = 'none';
          halfRight.style.display = 'none';
          layersEl.style.clipPath = 'none';
        }
        if (renderFrame(introStartMs)) {
          startLoop();
        }
      })
      .catch(() => {
        window.clearTimeout(timeoutId);
        activatePlatesFallback();
      });
  }

  // Debounced resize (120 ms)
  let resizeTimer = 0;
  window.addEventListener('resize', () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      updateGeometry();
      startLoop();
    }, 120);
  });

  window.addEventListener('scroll', startLoop, { passive: true });

  if (reducedMotionQuery.addEventListener) {
    reducedMotionQuery.addEventListener('change', (e) => {
      reducedMotion = e.matches;
      startLoop();
    });
  }

  boot();
})();
