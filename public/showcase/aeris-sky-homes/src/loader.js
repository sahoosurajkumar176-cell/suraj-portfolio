import { PICTURES, buildPictureUrl } from './pictures.js';

const TOTAL = PICTURES.length;
const FADE_DURATION_MS = 450;

function mod33(n) {
  return ((n % TOTAL) + TOTAL) % TOTAL;
}

function getDistances(index, currentK, dir) {
  const raw = mod33(index - currentK);
  const ahead = dir >= 0 ? raw : mod33(-raw);
  const behind = mod33(-ahead);
  const minDist = Math.min(ahead, behind);
  return { ahead, behind, minDist };
}

export class TextureManager {
  constructor(renderer) {
    this.renderer = renderer;
    this.slots = PICTURES.map((pic, index) => ({
      index,
      pic,
      tex512: null,
      tex1024: null,
      texSharp: null,
      sharpSize: 0,
      prevTex: null,
      prevSize: 0,
      currTex: null,
      currSize: 0,
      fadeStart: 0,
      inFlight1024: null, // { abort }
      inFlightSharp: null, // { abort, uploadJob, targetSize }
    }));

    this.active1024Count = 0;
    this.activeSharpCount = 0;
    this.sharpTier = renderer.getSharpTier();
  }

  refreshSharpTier() {
    const nextTier = this.renderer.getSharpTier();
    if (nextTier !== this.sharpTier) {
      if (nextTier === 4096) {
        this.renderer.preallocate4096Pool(5);
      }
      this.sharpTier = nextTier;
    }
  }

  async _fetchBitmap(url, signal) {
    const resp = await fetch(url, { mode: 'cors', signal });
    if (!resp.ok) {
      throw new Error(`HTTP ${resp.status} for ${url}`);
    }
    const blob = await resp.blob();
    if (signal && signal.aborted) {
      throw new DOMException('Aborted', 'AbortError');
    }
    return createImageBitmap(blob, { imageOrientation: 'none' });
  }

  async loadAll512(onProgress) {
    if (this.sharpTier === 4096) {
      this.renderer.preallocate4096Pool(5);
    }

    let loaded = 0;
    const queue = PICTURES.map((_, i) => i);
    // Prioritize around initial view (T = 4.1 -> index 4, 5, 6, 3, ...)
    queue.sort((a, b) => {
      const da = Math.min(mod33(a - 4), mod33(4 - a));
      const db = Math.min(mod33(b - 4), mod33(4 - b));
      return da - db;
    });

    const concurrency = 6;
    const worker = async () => {
      while (queue.length > 0) {
        const idx = queue.shift();
        const slot = this.slots[idx];
        const url = buildPictureUrl(slot.pic.url, 512);
        let attempts = 0;
        while (attempts < 3) {
          attempts++;
          try {
            const bitmap = await this._fetchBitmap(url);
            const tex = this.renderer.uploadImmediate(bitmap, 512);
            slot.tex512 = tex;
            this._promoteBestTexture(slot, 0, false);
            break;
          } catch (err) {
            if (attempts >= 3) {
              console.warn(`Failed to load 512px for #${slot.pic.num}:`, err);
            } else {
              await new Promise((r) => setTimeout(r, 250 * attempts));
            }
          }
        }
        loaded++;
        if (onProgress) onProgress(loaded / TOTAL);
      }
    };

    const workers = [];
    for (let i = 0; i < concurrency; i++) {
      workers.push(worker());
    }
    await Promise.all(workers);
  }

  _promoteBestTexture(slot, now, fade = true) {
    let bestTex = slot.tex512;
    let bestSize = 512;

    if (slot.tex1024 && 1024 > bestSize) {
      bestTex = slot.tex1024;
      bestSize = 1024;
    }
    if (slot.texSharp && slot.sharpSize > bestSize) {
      bestTex = slot.texSharp;
      bestSize = slot.sharpSize;
    }

    if (!bestTex) return;

    if (!slot.currTex) {
      slot.currTex = bestTex;
      slot.currSize = bestSize;
      slot.prevTex = null;
      slot.prevSize = 0;
      slot.fadeStart = 0;
      return;
    }

    if (bestSize > slot.currSize && fade) {
      slot.prevTex = slot.currTex;
      slot.prevSize = slot.currSize;
      slot.currTex = bestTex;
      slot.currSize = bestSize;
      slot.fadeStart = now;
    } else if (bestTex !== slot.currTex) {
      slot.currTex = bestTex;
      slot.currSize = bestSize;
      slot.prevTex = null;
      slot.prevSize = 0;
      slot.fadeStart = 0;
    }
  }

  getSlotRenderInfo(index, now) {
    const slot = this.slots[index];
    if (!slot || !slot.currTex) {
      return { texA: null, texB: null, sizeA: 512, sizeB: 512, fade: 1 };
    }
    if (slot.prevTex && slot.fadeStart > 0) {
      const elapsed = now - slot.fadeStart;
      const t = Math.min(1, elapsed / FADE_DURATION_MS);
      if (t >= 1) {
        slot.prevTex = null;
        slot.prevSize = 0;
        slot.fadeStart = 0;
        return {
          texA: slot.currTex,
          texB: slot.currTex,
          sizeA: slot.currSize,
          sizeB: slot.currSize,
          fade: 1,
        };
      }
      return {
        texA: slot.prevTex,
        texB: slot.currTex,
        sizeA: slot.prevSize,
        sizeB: slot.currSize,
        fade: t,
      };
    }
    return {
      texA: slot.currTex,
      texB: slot.currTex,
      sizeA: slot.currSize,
      sizeB: slot.currSize,
      fade: 1,
    };
  }

  update(currentK, dir, absSpeed, now) {
    // 1. Release out-of-range textures and abort stale sharp downloads
    for (let i = 0; i < TOTAL; i++) {
      const slot = this.slots[i];
      const { ahead, behind, minDist } = getDistances(i, currentK, dir);

      // Release 1024px beyond 13 away
      if (slot.tex1024 && minDist > 13) {
        const tex = slot.tex1024;
        slot.tex1024 = null;
        if (slot.currTex === tex || slot.prevTex === tex) {
          this._promoteBestTexture(slot, now, false);
        }
        this.renderer.releaseTexture(tex, 1024);
      }

      // Abort in-flight 1024 if beyond 13 away
      if (slot.inFlight1024 && minDist > 13) {
        slot.inFlight1024.abort.abort();
        slot.inFlight1024 = null;
      }

      // Abort sharp downloads still on their way if more than 4 pictures behind
      if (slot.inFlightSharp && behind > 4 && ahead > 3) {
        slot.inFlightSharp.abort.abort();
        if (slot.inFlightSharp.uploadJob) {
          this.renderer.cancelUpload(slot.inFlightSharp.uploadJob);
        }
        slot.inFlightSharp = null;
      }

      // Release sharp textures more than 3 away (6 for 2048)
      if (slot.texSharp) {
        const releaseRadius = slot.sharpSize === 2048 ? 6 : 3;
        if (minDist > releaseRadius) {
          const tex = slot.texSharp;
          const size = slot.sharpSize;
          slot.texSharp = null;
          slot.sharpSize = 0;
          if (slot.currTex === tex || slot.prevTex === tex) {
            this._promoteBestTexture(slot, now, false);
          }
          this.renderer.releaseTexture(tex, size);
        }
      }
    }

    // 2. Schedule 1024px downloads (up to 9 ahead and 5 behind, 1 at a time, nearest first)
    if (this.active1024Count < 1) {
      const candidates1024 = [];
      for (let i = 0; i < TOTAL; i++) {
        const slot = this.slots[i];
        if (slot.tex1024 || slot.inFlight1024) continue;
        const { ahead, behind, minDist } = getDistances(i, currentK, dir);
        if (ahead <= 9 || behind <= 5) {
          candidates1024.push({ slot, minDist, ahead });
        }
      }
      if (candidates1024.length > 0) {
        candidates1024.sort((a, b) => a.minDist - b.minDist || a.ahead - b.ahead);
        this._start1024(candidates1024[0].slot);
      }
    }

    // 3. Schedule sharp downloads (current + 3 ahead + 1 behind, max 3 concurrent, paused when |speed| > 1.4)
    if (this.sharpTier > 1024 && absSpeed <= 1.4 && this.activeSharpCount < 3) {
      const candidatesSharp = [];
      for (let i = 0; i < TOTAL; i++) {
        const slot = this.slots[i];
        if ((slot.texSharp && slot.sharpSize === this.sharpTier) || slot.inFlightSharp) continue;
        const { ahead, behind, minDist } = getDistances(i, currentK, dir);
        if (ahead <= 3 || behind <= 1) {
          candidatesSharp.push({ slot, minDist, ahead });
        }
      }
      candidatesSharp.sort((a, b) => a.minDist - b.minDist || a.ahead - b.ahead);

      for (let i = 0; i < candidatesSharp.length && this.activeSharpCount < 3; i++) {
        this._startSharp(candidatesSharp[i].slot, this.sharpTier);
      }
    }
  }

  _start1024(slot) {
    const abort = new AbortController();
    const record = { abort };
    slot.inFlight1024 = record;
    this.active1024Count++;

    const url = buildPictureUrl(slot.pic.url, 1024);
    this._fetchBitmap(url, abort.signal)
      .then((bitmap) => {
        if (slot.inFlight1024 !== record || abort.signal.aborted) {
          if (typeof bitmap.close === 'function') bitmap.close();
          return;
        }
        const tex = this.renderer.uploadImmediate(bitmap, 1024);
        slot.tex1024 = tex;
        slot.inFlight1024 = null;
        this._promoteBestTexture(slot, performance.now(), true);
      })
      .catch((err) => {
        if (err && err.name !== 'AbortError') {
          console.warn(`1024px failed for #${slot.pic.num}:`, err);
        }
        if (slot.inFlight1024 === record) {
          slot.inFlight1024 = null;
        }
      })
      .finally(() => {
        this.active1024Count = Math.max(0, this.active1024Count - 1);
      });
  }

  _startSharp(slot, targetSize) {
    const abort = new AbortController();
    const record = { abort, uploadJob: null, targetSize };
    slot.inFlightSharp = record;
    this.activeSharpCount++;

    const url = buildPictureUrl(slot.pic.url, targetSize);
    this._fetchBitmap(url, abort.signal)
      .then((bitmap) => {
        if (slot.inFlightSharp !== record || abort.signal.aborted) {
          if (typeof bitmap.close === 'function') bitmap.close();
          if (slot.inFlightSharp === record) {
            slot.inFlightSharp = null;
          }
          this.activeSharpCount = Math.max(0, this.activeSharpCount - 1);
          return;
        }
        record.uploadJob = this.renderer.enqueueIncrementalUpload(
          bitmap,
          targetSize,
          (tex, size) => {
            if (slot.inFlightSharp !== record) {
              this.renderer.releaseTexture(tex, size);
              return;
            }
            if (slot.texSharp) {
              this.renderer.releaseTexture(slot.texSharp, slot.sharpSize);
            }
            slot.texSharp = tex;
            slot.sharpSize = size;
            slot.inFlightSharp = null;
            this.activeSharpCount = Math.max(0, this.activeSharpCount - 1);
            this._promoteBestTexture(slot, performance.now(), true);
          },
          () => {
            if (slot.inFlightSharp === record) {
              slot.inFlightSharp = null;
            }
            this.activeSharpCount = Math.max(0, this.activeSharpCount - 1);
          }
        );
      })
      .catch((err) => {
        if (err && err.name !== 'AbortError') {
          console.warn(`${targetSize}px failed for #${slot.pic.num}:`, err);
        }
        if (slot.inFlightSharp === record) {
          slot.inFlightSharp = null;
        }
        this.activeSharpCount = Math.max(0, this.activeSharpCount - 1);
      });
  }
}
