import { WATER_REGIONS } from './pictures.js';

const VERT_SRC = `#version 300 es
precision highp float;
const vec2 POS[3] = vec2[3](
  vec2(-1.0, -1.0),
  vec2( 3.0, -1.0),
  vec2(-1.0,  3.0)
);
void main() {
  gl_Position = vec4(POS[gl_VertexID], 0.0, 1.0);
}
`;

const FRAG_SRC = `#version 300 es
precision highp float;
precision highp sampler2D;

uniform vec2 uResolution;
uniform float uF;
uniform float uTime;
uniform float uReducedMotion;

uniform sampler2D uTexA0;
uniform sampler2D uTexB0;
uniform sampler2D uTexA1;
uniform sampler2D uTexB1;
uniform sampler2D uTexA2;
uniform sampler2D uTexB2;

uniform float uSizeA[3];
uniform float uSizeB[3];
uniform float uFade[3];
uniform vec4 uWater[3];

out vec4 fragColor;

vec3 sampleSharpened(sampler2D tex, float texSize, vec2 uv, float screenSide) {
  float halfTexel = 0.5 / texSize;
  vec2 clampedUv = clamp(uv, vec2(halfTexel), vec2(1.0 - halfTexel));
  float lod = max(0.0, log2(texSize / screenSide) - 0.5);
  vec3 c = textureLod(tex, clampedUv, lod).rgb;

  float pxPerTexel = screenSide / texSize;
  if (pxPerTexel > 0.7) {
    float strength = clamp((pxPerTexel - 0.7) / 1.3, 0.0, 1.0) * 1.4;
    float t = 1.0 / texSize;
    vec3 n = textureLod(tex, clamp(clampedUv + vec2(0.0, -t), vec2(halfTexel), vec2(1.0 - halfTexel)), lod).rgb;
    vec3 s = textureLod(tex, clamp(clampedUv + vec2(0.0,  t), vec2(halfTexel), vec2(1.0 - halfTexel)), lod).rgb;
    vec3 w = textureLod(tex, clamp(clampedUv + vec2(-t, 0.0), vec2(halfTexel), vec2(1.0 - halfTexel)), lod).rgb;
    vec3 e = textureLod(tex, clamp(clampedUv + vec2( t, 0.0), vec2(halfTexel), vec2(1.0 - halfTexel)), lod).rgb;
    vec3 avg = 0.25 * (n + s + w + e);
    vec3 lo = min(c, min(min(n, s), min(w, e)));
    vec3 hi = max(c, max(max(n, s), max(w, e)));
    c = clamp(c + strength * (c - avg), lo, hi);
  }
  return c;
}

vec3 sampleLayer(
  sampler2D texA,
  sampler2D texB,
  float sizeA,
  float sizeB,
  float fade,
  vec4 water,
  vec2 p,
  float screenSide
) {
  vec2 uv = vec2(0.5 + p.x, 0.5 - p.y);
  float glint = 0.0;

  if (water.x > 0.5 && uReducedMotion < 0.5) {
    float d = max(abs(p.x), abs(p.y));
    float ringFade = smoothstep(0.25, 0.30, d) * (1.0 - smoothstep(0.45, 0.50, d));
    float topFade = smoothstep(water.y, water.y + 0.03, uv.y);
    float hw = water.z + water.w * max(0.0, uv.y - water.y);
    float sideFade = 1.0 - smoothstep(max(0.0, hw - 0.05), hw, abs(uv.x - 0.5));
    float waterMask = ringFade * topFade * sideFade;

    if (waterMask > 0.001) {
      float w1 = sin(uv.y * 260.0 + uTime * 1.15 + sin(uv.x * 18.0 + uTime * 0.45) * 1.4);
      float w2 = sin(uv.y * 440.0 - uTime * 0.85 + uv.x * 11.0);
      float wave = w1 * 0.6 + w2 * 0.4;
      float ripple = wave * waterMask;
      uv += vec2(ripple * (0.45 / screenSide), ripple * (0.22 / screenSide));
      glint = pow(max(0.0, wave), 3.0) * waterMask * 0.045;
    }
  }

  vec3 col;
  if (fade >= 0.999) {
    col = sampleSharpened(texB, sizeB, uv, screenSide);
  } else if (fade <= 0.001) {
    col = sampleSharpened(texA, sizeA, uv, screenSide);
  } else {
    vec3 colA = sampleSharpened(texA, sizeA, uv, screenSide);
    vec3 colB = sampleSharpened(texB, sizeB, uv, screenSide);
    col = mix(colA, colB, fade);
  }

  return col + glint * vec3(1.0, 0.9, 0.72);
}

void main() {
  float S = max(uResolution.x, uResolution.y);
  float scale0 = pow(2.0, uF);
  float side0 = S * scale0;
  float side1 = side0 * 0.5;
  float side2 = side0 * 0.25;

  vec2 p0 = (gl_FragCoord.xy - 0.5 * uResolution) / side0;
  vec2 p1 = p0 * 2.0;
  vec2 p2 = p0 * 4.0;

  float d1 = max(abs(p1.x), abs(p1.y));
  float d2 = max(abs(p2.x), abs(p2.y));

  const float EDGE = 0.03;
  float edge1 = EDGE * (1.0 - smoothstep(0.72, 1.0, uF));

  vec3 color;
  if (d2 <= 0.5 - EDGE) {
    color = sampleLayer(uTexA2, uTexB2, uSizeA[2], uSizeB[2], uFade[2], uWater[2], p2, side2);
  } else if (d2 < 0.5) {
    float w2 = 1.0 - smoothstep(0.5 - EDGE, 0.5, d2);
    vec3 c1 = sampleLayer(uTexA1, uTexB1, uSizeA[1], uSizeB[1], uFade[1], uWater[1], p1, side1);
    vec3 c2 = sampleLayer(uTexA2, uTexB2, uSizeA[2], uSizeB[2], uFade[2], uWater[2], p2, side2);
    color = mix(c1, c2, w2);
  } else if (d1 <= 0.5 - edge1) {
    color = sampleLayer(uTexA1, uTexB1, uSizeA[1], uSizeB[1], uFade[1], uWater[1], p1, side1);
  } else if (d1 < 0.5) {
    float w1 = (edge1 <= 1e-5) ? 1.0 : (1.0 - smoothstep(0.5 - edge1, 0.5, d1));
    vec3 c0 = sampleLayer(uTexA0, uTexB0, uSizeA[0], uSizeB[0], uFade[0], uWater[0], p0, side0);
    vec3 c1 = sampleLayer(uTexA1, uTexB1, uSizeA[1], uSizeB[1], uFade[1], uWater[1], p1, side1);
    color = mix(c0, c1, w1);
  } else {
    color = sampleLayer(uTexA0, uTexB0, uSizeA[0], uSizeB[0], uFade[0], uWater[0], p0, side0);
  }

  fragColor = vec4(color, 1.0);
}
`;

const MIP_FRAG_SRC = `#version 300 es
precision highp float;
precision highp sampler2D;

uniform sampler2D uSrc;
uniform float uOutSize;

out vec4 fragColor;

void main() {
  vec2 uv = gl_FragCoord.xy / uOutSize;
  fragColor = textureLod(uSrc, uv, 0.0);
}
`;

function compileShader(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const info = gl.getShaderInfoLog(shader);
    gl.deleteShader(shader);
    throw new Error(`Shader compile error: ${info}`);
  }
  return shader;
}

function createProgram(gl, vertSrc, fragSrc) {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vertSrc);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fragSrc);
  const prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    const info = gl.getProgramInfoLog(prog);
    gl.deleteProgram(prog);
    throw new Error(`Program link error: ${info}`);
  }
  return prog;
}

export class ZoomRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    const gl = canvas.getContext('webgl2', {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: false,
    });
    if (!gl) {
      throw new Error('WebGL 2 is not supported in this browser.');
    }
    this.gl = gl;
    this.maxTexSize = gl.getParameter(gl.MAX_TEXTURE_SIZE);

    // Main zoom program
    this.program = createProgram(gl, VERT_SRC, FRAG_SRC);
    this.vao = gl.createVertexArray();
    this.uniforms = {
      uResolution: gl.getUniformLocation(this.program, 'uResolution'),
      uF: gl.getUniformLocation(this.program, 'uF'),
      uTime: gl.getUniformLocation(this.program, 'uTime'),
      uReducedMotion: gl.getUniformLocation(this.program, 'uReducedMotion'),
      uTexA0: gl.getUniformLocation(this.program, 'uTexA0'),
      uTexB0: gl.getUniformLocation(this.program, 'uTexB0'),
      uTexA1: gl.getUniformLocation(this.program, 'uTexA1'),
      uTexB1: gl.getUniformLocation(this.program, 'uTexB1'),
      uTexA2: gl.getUniformLocation(this.program, 'uTexA2'),
      uTexB2: gl.getUniformLocation(this.program, 'uTexB2'),
      uSizeA: gl.getUniformLocation(this.program, 'uSizeA'),
      uSizeB: gl.getUniformLocation(this.program, 'uSizeB'),
      uFade: gl.getUniformLocation(this.program, 'uFade'),
      uWater: gl.getUniformLocation(this.program, 'uWater'),
    };

    // Mipmap downsample program & FBO
    this.mipProgram = createProgram(gl, VERT_SRC, MIP_FRAG_SRC);
    this.mipUniforms = {
      uSrc: gl.getUniformLocation(this.mipProgram, 'uSrc'),
      uOutSize: gl.getUniformLocation(this.mipProgram, 'uOutSize'),
    };
    this.mipFbo = gl.createFramebuffer();

    // Scratch strip canvases for 2048 and 4096 incremental upload
    this.stripCanvases = {
      2048: this._createStripCanvas(2048, 256),
      4096: this._createStripCanvas(4096, 128),
    };

    // Texture pool for 4096px textures (never deleted, handed on to next picture)
    this.pool4096 = [];
    this.activeUploads = [];

    // 1x1 fallback texture
    this.fallbackTex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, this.fallbackTex);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, 1, 1);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([13, 20, 32, 255]));

    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);

    this.resize();
  }

  _createStripCanvas(w, h) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d', { alpha: false });
    return { canvas: c, ctx, width: w, height: h };
  }

  resize() {
    const cssW = window.innerWidth;
    const cssH = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    while (cssW * dpr * cssH * dpr > 9500000 && dpr > 0.25) {
      dpr = Math.max(0.25, dpr - 0.25);
    }
    const width = Math.max(1, Math.round(cssW * dpr));
    const height = Math.max(1, Math.round(cssH * dpr));

    if (this.canvas.width !== width || this.canvas.height !== height) {
      this.canvas.width = width;
      this.canvas.height = height;
    }
    this.dpr = dpr;
    this.width = width;
    this.height = height;
    return { width, height, dpr };
  }

  getSharpTier() {
    const isPhone =
      /iPhone|iPod|Android.*Mobile|Windows Phone/i.test(navigator.userAgent) ||
      (navigator.maxTouchPoints > 0 && Math.min(window.innerWidth, window.innerHeight) < 560);

    if (this.width > 1100 && !isPhone && this.maxTexSize >= 4096) {
      return 4096;
    }
    if (this.width > 560 && this.maxTexSize >= 2048) {
      return 2048;
    }
    return 1024;
  }

  _createStorageTexture(size) {
    const gl = this.gl;
    const levels = Math.floor(Math.log2(size)) + 1;
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texStorage2D(gl.TEXTURE_2D, levels, gl.RGBA8, size, size);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_BASE_LEVEL, 0);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAX_LEVEL, levels - 1);
    return tex;
  }

  preallocate4096Pool(count = 5) {
    if (this.maxTexSize < 4096) return;
    while (this.pool4096.length < count) {
      this.pool4096.push(this._createStorageTexture(4096));
    }
  }

  acquireTexture(size) {
    if (size === 4096 && this.pool4096.length > 0) {
      const tex = this.pool4096.pop();
      const gl = this.gl;
      const levels = Math.floor(Math.log2(4096)) + 1;
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_BASE_LEVEL, 0);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAX_LEVEL, levels - 1);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      return tex;
    }
    return this._createStorageTexture(size);
  }

  releaseTexture(tex, size) {
    if (!tex) return;
    if (size === 4096) {
      // 4096px textures are never thrown away, handed on to the next picture
      this.pool4096.push(tex);
    } else {
      this.gl.deleteTexture(tex);
    }
  }

  uploadImmediate(bitmap, size) {
    const gl = this.gl;
    const tex = this.acquireTexture(size);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, size, size, gl.RGBA, gl.UNSIGNED_BYTE, bitmap);
    gl.generateMipmap(gl.TEXTURE_2D);
    if (typeof bitmap.close === 'function') {
      bitmap.close();
    }
    return tex;
  }

  enqueueIncrementalUpload(bitmap, size, onComplete, onCancel) {
    const tex = this.acquireTexture(size);
    const stripHeight = size === 4096 ? 128 : 256;
    const totalStrips = size / stripHeight;
    const job = {
      bitmap,
      size,
      tex,
      stripHeight,
      totalStrips,
      nextStrip: 0,
      phase: 'strips', // 'strips' -> 'mip1' -> 'mipRest' -> 'done'
      mip1Band: 0,
      cancelled: false,
      onComplete,
      onCancel,
    };
    this.activeUploads.push(job);
    return job;
  }

  cancelUpload(job) {
    if (!job || job.cancelled || job.phase === 'done') return;
    job.cancelled = true;
    if (job.bitmap && typeof job.bitmap.close === 'function') {
      job.bitmap.close();
      job.bitmap = null;
    }
    this.releaseTexture(job.tex, job.size);
    job.tex = null;
    const idx = this.activeUploads.indexOf(job);
    if (idx !== -1) this.activeUploads.splice(idx, 1);
    if (job.onCancel) job.onCancel();
  }

  stepUploads(stripsPerFrame) {
    if (this.activeUploads.length === 0) return;
    const job = this.activeUploads[0];
    if (job.cancelled) {
      this.activeUploads.shift();
      return;
    }

    const gl = this.gl;

    if (job.phase === 'strips') {
      const stripObj = this.stripCanvases[job.size];
      const count = Math.min(stripsPerFrame, job.totalStrips - job.nextStrip);
      gl.bindTexture(gl.TEXTURE_2D, job.tex);
      for (let i = 0; i < count; i++) {
        const y = job.nextStrip * job.stripHeight;
        stripObj.ctx.drawImage(
          job.bitmap,
          0, y, job.size, job.stripHeight,
          0, 0, job.size, job.stripHeight
        );
        gl.texSubImage2D(
          gl.TEXTURE_2D,
          0,
          0,
          y,
          job.size,
          job.stripHeight,
          gl.RGBA,
          gl.UNSIGNED_BYTE,
          stripObj.canvas
        );
        job.nextStrip++;
      }

      if (job.nextStrip >= job.totalStrips) {
        if (typeof job.bitmap.close === 'function') {
          job.bitmap.close();
          job.bitmap = null;
        }
        job.phase = 'mip1';
        job.mip1Band = 0;
      }
    } else if (job.phase === 'mip1') {
      const halfSize = job.size >> 1;
      const bandHeight = halfSize >> 2; // 4 bands
      const yStart = job.mip1Band * bandHeight;

      this._buildMipBand(job.tex, 1, halfSize, 0, yStart, halfSize, bandHeight);
      job.mip1Band++;

      if (job.mip1Band >= 4) {
        job.phase = 'mipRest';
      }
    } else if (job.phase === 'mipRest') {
      const maxLevel = Math.floor(Math.log2(job.size));
      for (let level = 2; level <= maxLevel; level++) {
        const mipSize = job.size >> level;
        this._buildMipBand(job.tex, level, mipSize, 0, 0, mipSize, mipSize);
      }

      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.bindTexture(gl.TEXTURE_2D, job.tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_BASE_LEVEL, 0);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAX_LEVEL, maxLevel);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

      job.phase = 'done';
      this.activeUploads.shift();
      job.onComplete(job.tex, job.size);
    }
  }

  _buildMipBand(tex, targetLevel, outSize, x, y, w, h) {
    const gl = this.gl;
    gl.useProgram(this.mipProgram);
    gl.bindVertexArray(this.vao);

    gl.bindFramebuffer(gl.FRAMEBUFFER, this.mipFbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, targetLevel);

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_BASE_LEVEL, targetLevel - 1);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAX_LEVEL, targetLevel - 1);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

    gl.uniform1i(this.mipUniforms.uSrc, 0);
    gl.uniform1f(this.mipUniforms.uOutSize, outSize);

    gl.enable(gl.SCISSOR_TEST);
    gl.viewport(0, 0, outSize, outSize);
    gl.scissor(x, y, w, h);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.disable(gl.SCISSOR_TEST);

    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, null, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }

  render(k, f, timeSec, reducedMotion, getSlotRenderInfo) {
    const gl = this.gl;
    gl.viewport(0, 0, this.width, this.height);
    gl.useProgram(this.program);
    gl.bindVertexArray(this.vao);

    gl.uniform2f(this.uniforms.uResolution, this.width, this.height);
    gl.uniform1f(this.uniforms.uF, f);
    gl.uniform1f(this.uniforms.uTime, timeSec);
    gl.uniform1f(this.uniforms.uReducedMotion, reducedMotion ? 1.0 : 0.0);

    const sizeA = new Float32Array(3);
    const sizeB = new Float32Array(3);
    const fade = new Float32Array(3);
    const water = new Float32Array(12);

    const texUnitPairs = [
      [this.uniforms.uTexA0, this.uniforms.uTexB0],
      [this.uniforms.uTexA1, this.uniforms.uTexB1],
      [this.uniforms.uTexA2, this.uniforms.uTexB2],
    ];

    for (let layer = 0; layer < 3; layer++) {
      const picIndex = ((k + layer) % 33 + 33) % 33;
      const info = getSlotRenderInfo(picIndex);
      const texA = info.texA || this.fallbackTex;
      const texB = info.texB || this.fallbackTex;

      const unitA = layer * 2;
      const unitB = layer * 2 + 1;

      gl.activeTexture(gl.TEXTURE0 + unitA);
      gl.bindTexture(gl.TEXTURE_2D, texA);
      gl.uniform1i(texUnitPairs[layer][0], unitA);

      gl.activeTexture(gl.TEXTURE0 + unitB);
      gl.bindTexture(gl.TEXTURE_2D, texB);
      gl.uniform1i(texUnitPairs[layer][1], unitB);

      sizeA[layer] = info.sizeA || 512;
      sizeB[layer] = info.sizeB || 512;
      fade[layer] = info.fade;

      const wr = WATER_REGIONS[picIndex];
      if (wr) {
        water[layer * 4 + 0] = 1.0;
        water[layer * 4 + 1] = wr.top;
        water[layer * 4 + 2] = wr.halfWidth;
        water[layer * 4 + 3] = wr.widening;
      } else {
        water[layer * 4 + 0] = 0.0;
      }
    }

    gl.uniform1fv(this.uniforms.uSizeA, sizeA);
    gl.uniform1fv(this.uniforms.uSizeB, sizeB);
    gl.uniform1fv(this.uniforms.uFade, fade);
    gl.uniform4fv(this.uniforms.uWater, water);

    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
}
