import {
  getStock,
  getTone,
  getLayoutSpec,
  loadImage,
  drawImageCover,
  applyFilmEffects,
  getAnalogDateStamp
} from './filters.js';

export const LIVE_FRAME_COUNT = 12;
export const LIVE_INTERVAL_MS = 125; // ~8 FPS selama ~1,5 detik terakhir

/**
 * Perekam buffer gerak ringan sebelum shutter berbunyi (ala Live Photo).
 * Disimpan sebagai offscreen canvas kecil di RAM agar nol lag & tidak membebani IndexedDB.
 */
export class LiveClipRecorder {
  constructor(videoEl, isMirroredFn = () => false) {
    this.videoEl = videoEl;
    this.isMirroredFn = isMirroredFn;
    this.timerId = null;
    this.frames = [];
    this.maxFrames = LIVE_FRAME_COUNT;
    this.intervalMs = LIVE_INTERVAL_MS;
    this.recording = false;
  }

  start() {
    if (this.recording) return;
    this.frames = [];
    this.recording = true;
    this.captureSample();
    this.timerId = setInterval(() => this.captureSample(), this.intervalMs);
  }

  captureSample() {
    const v = this.videoEl;
    if (!v || v.readyState < 2 || !v.videoWidth || !v.videoHeight) return;

    const maxSide = 320;
    const scale = Math.min(1, maxSide / Math.max(v.videoWidth, v.videoHeight));
    const cw = Math.max(2, Math.round(v.videoWidth * scale));
    const ch = Math.max(2, Math.round(v.videoHeight * scale));

    const c = document.createElement('canvas');
    c.width = cw;
    c.height = ch;
    const ctx = c.getContext('2d');

    if (this.isMirroredFn()) {
      ctx.translate(cw, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(v, 0, 0, cw, ch);

    this.frames.push(c);
    if (this.frames.length > this.maxFrames) {
      this.frames.shift();
    }
  }

  stopAndTake() {
    this.recording = false;
    if (this.timerId !== null) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
    const taken = this.frames;
    this.frames = [];
    return taken.length >= 2 ? taken : null;
  }

  cancel() {
    this.recording = false;
    if (this.timerId !== null) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
    this.frames = [];
  }
}

export function canRecordVideo() {
  return (
    typeof MediaRecorder !== 'undefined' &&
    typeof HTMLCanvasElement !== 'undefined' &&
    typeof HTMLCanvasElement.prototype.captureStream === 'function'
  );
}

function pickSupportedVideoMime() {
  if (!canRecordVideo()) return '';
  const candidates = [
    'video/mp4;codecs=avc1.42E01E',
    'video/mp4',
    'video/webm;codecs=vp9',
    'video/webm;codecs=vp8',
    'video/webm'
  ];
  for (const m of candidates) {
    try {
      if (MediaRecorder.isTypeSupported(m)) return m;
    } catch {
      // Lanjut cek codec berikutnya
    }
  }
  return '';
}

function getSequenceIndices(frameCount, mode = 'boomerang') {
  if (frameCount <= 1) return [0];
  const seq = [];
  for (let i = 0; i < frameCount; i++) seq.push(i);
  if (mode === 'boomerang' && frameCount > 2) {
    for (let i = frameCount - 2; i >= 1; i--) seq.push(i);
  }
  return seq;
}

function even(n) {
  const v = Math.round(n);
  return v % 2 === 0 ? v : v + 1;
}

/**
 * Pre-bake setiap frame unik satu kali per slot (termasuk zoom/pan/filter film),
 * sehingga proses render preview, video, dan GIF jauh lebih cepat di HP.
 */
async function buildBakedSlots(state, motionClips, scale) {
  const spec = getLayoutSpec(state.layout);
  const bw = Math.max(2, Math.round(spec.slotW * scale));
  const bh = Math.max(2, Math.round(spec.slotH * scale));
  const baked = [];
  let hasLiveClip = false;
  let hasStaticSlot = false;

  for (let i = 0; i < spec.count; i++) {
    const slot = state.slots[i];
    const clip = motionClips && motionClips[i];
    const zoomBase = slot ? slot.zoom ?? 1 : 1;
    const panXBase = slot ? slot.panX ?? 0 : 0;
    const panYBase = slot ? slot.panY ?? 0 : 0;

    if (clip && clip.length >= 2) {
      hasLiveClip = true;
      const frames = [];
      for (let f = 0; f < clip.length; f++) {
        const fc = document.createElement('canvas');
        fc.width = bw;
        fc.height = bh;
        const fctx = fc.getContext('2d');
        drawImageCover(fctx, clip[f], bw, bh, {
          zoom: zoomBase,
          panX: panXBase,
          panY: panYBase
        });
        applyFilmEffects(fctx, bw, bh, state.film, state.grain, state.leak, state.vignette);
        frames.push(fc);
      }
      baked.push({ frames, isLive: true });
    } else if (slot && slot.src) {
      hasStaticSlot = true;
      const frames = [];
      try {
        const img = await loadImage(slot.src);
        const driftCount = 10;
        for (let f = 0; f < driftCount; f++) {
          const t = f / (driftCount - 1);
          const fc = document.createElement('canvas');
          fc.width = bw;
          fc.height = bh;
          const fctx = fc.getContext('2d');
          // Efek gerak analog Ken Burns tipis untuk foto galeri / statis
          drawImageCover(fctx, img, bw, bh, {
            zoom: zoomBase * (1 + t * 0.065),
            panX: Math.max(-1, Math.min(1, panXBase + (t - 0.5) * 0.12)),
            panY: Math.max(-1, Math.min(1, panYBase + (t - 0.5) * 0.06))
          });
          applyFilmEffects(
            fctx,
            bw,
            bh,
            state.film,
            state.grain,
            Math.min(100, state.leak + Math.sin(t * Math.PI) * 14),
            state.vignette
          );
          frames.push(fc);
        }
        baked.push({ frames, isLive: false });
      } catch {
        baked.push(null);
      }
    } else {
      baked.push(null);
    }
  }

  return { baked, hasLiveClip, hasStaticSlot };
}

/**
 * Bangun lapisan statis kertas strip (header, footer, stempel, tanda tangan, frame PNG).
 */
async function buildStripBaseAssets(state, scale) {
  const spec = getLayoutSpec(state.layout);
  const tone = getTone(state.paperTone);
  const w = Math.round(spec.w * scale);
  const h = Math.round(spec.h * scale);

  const bgCanvas = document.createElement('canvas');
  bgCanvas.width = w;
  bgCanvas.height = h;
  const ctx = bgCanvas.getContext('2d');
  ctx.setTransform(scale, 0, 0, scale, 0, 0);

  ctx.fillStyle = tone.bg;
  ctx.fillRect(0, 0, spec.w, spec.h);

  const stock = getStock(state.film);
  ctx.fillStyle = tone.muted;
  ctx.font = `500 ${state.layout === '1' ? 16 : 13}px "JetBrains Mono", monospace`;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillText(`EXP 01—0${spec.count}`, spec.padX, spec.top / 2);
  ctx.textAlign = 'right';
  ctx.fillText(`${stock.code} · 35MM`, spec.w - spec.padX, spec.top / 2);

  // Placeholder slot kosong
  for (let i = 0; i < spec.count; i++) {
    const x = spec.padX;
    const y = spec.top + i * (spec.slotH + spec.gap);
    ctx.fillStyle = tone.slotBg;
    ctx.fillRect(x, y, spec.slotW, spec.slotH);
    ctx.fillStyle = tone.muted;
    ctx.font = '500 18px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`FRAME 0${i + 1}`, x + spec.slotW / 2, y + spec.slotH / 2);
  }

  // Layer overlay (frame kustom + border + tanggal + footer + tanda tangan)
  const ovCanvas = document.createElement('canvas');
  ovCanvas.width = w;
  ovCanvas.height = h;
  const octx = ovCanvas.getContext('2d');
  octx.setTransform(scale, 0, 0, scale, 0, 0);

  const dateStr = getAnalogDateStamp();

  for (let i = 0; i < spec.count; i++) {
    const x = spec.padX;
    const y = spec.top + i * (spec.slotH + spec.gap);
    octx.strokeStyle = tone.border;
    octx.lineWidth = 1;
    octx.strokeRect(x + 0.5, y + 0.5, spec.slotW - 1, spec.slotH - 1);

    if (state.dateStamp && state.slots[i] && state.slots[i].src) {
      octx.save();
      octx.font = `500 ${state.layout === '1' ? 24 : 18}px "JetBrains Mono", monospace`;
      octx.textAlign = 'right';
      octx.textBaseline = 'bottom';
      octx.shadowColor = 'rgba(255, 88, 22, 0.72)';
      octx.shadowBlur = 8;
      octx.fillStyle = '#F58A3D';
      octx.fillText(dateStr, x + spec.slotW - 18, y + spec.slotH - 14);
      octx.restore();
    }
  }

  if (state.customFrame) {
    try {
      const fImg = await loadImage(state.customFrame);
      octx.drawImage(fImg, 0, 0, spec.w, spec.h);
    } catch {
      // Abaikan frame rusak
    }
  }

  const footerTop = spec.top + spec.count * spec.slotH + (spec.count - 1) * spec.gap;
  const footerMid = footerTop + spec.bottom * 0.52;
  const hasSig = state.showSignature && state.signatureData;
  const titleY = hasSig ? footerTop + 56 : footerMid - 12;

  octx.textAlign = 'center';
  octx.textBaseline = 'middle';
  octx.fillStyle = tone.text;
  const caption = (state.caption || 'DAY BOOTH').trim().toUpperCase();
  octx.font = `500 ${state.layout === '1' ? 42 : 30}px "Cormorant Garamond", Georgia, serif`;
  octx.fillText(caption, spec.w / 2, titleY);

  octx.fillStyle = tone.muted;
  octx.font = `400 ${state.layout === '1' ? 14 : 11}px "JetBrains Mono", monospace`;
  octx.fillText(`DAY BOOTH ARCHIVE  ·  ${dateStr}`, spec.w / 2, titleY + (state.layout === '1' ? 36 : 26));

  if (hasSig) {
    try {
      const sigImg = await loadImage(state.signatureData);
      const maxSigW = spec.w * 0.56;
      const maxSigH = state.layout === '1' ? 88 : 96;
      const ratio = Math.min(maxSigW / sigImg.width, maxSigH / sigImg.height);
      const sw = sigImg.width * ratio;
      const sh = sigImg.height * ratio;
      octx.drawImage(sigImg, (spec.w - sw) / 2, titleY + (state.layout === '1' ? 50 : 40), sw, sh);
    } catch {
      // Abaikan tanda tangan rusak
    }
  }

  return { bgCanvas, ovCanvas, spec, w, h };
}

async function buildStoryBackdrop(state, width, height) {
  const bg = document.createElement('canvas');
  bg.width = width;
  bg.height = height;
  const ctx = bg.getContext('2d');

  ctx.fillStyle = '#0D0D0F';
  ctx.fillRect(0, 0, width, height);

  const firstSlot = state.slots.find((s) => s && s.src);
  if (firstSlot) {
    try {
      const img = await loadImage(firstSlot.src);
      const blur = document.createElement('canvas');
      blur.width = 48;
      blur.height = 85;
      drawImageCover(blur.getContext('2d'), img, 48, 85);
      ctx.save();
      ctx.globalAlpha = 0.42;
      ctx.drawImage(blur, 0, 0, width, height);
      ctx.restore();
    } catch {
      // Tetap gunakan latar obsidian
    }
  }

  const grad = ctx.createLinearGradient(0, 0, 0, height);
  grad.addColorStop(0, 'rgba(10, 10, 12, 0.66)');
  grad.addColorStop(0.5, 'rgba(10, 10, 12, 0.42)');
  grad.addColorStop(1, 'rgba(10, 10, 12, 0.78)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  ctx.fillStyle = 'rgba(242, 239, 233, 0.62)';
  ctx.font = `400 ${Math.round(height * 0.0115)}px "JetBrains Mono", monospace`;
  ctx.textAlign = 'center';
  ctx.fillText(`DAY BOOTH  ·  ${getAnalogDateStamp()}`, width / 2, height * 0.955);

  return bg;
}

function drawComposedStrip(ctx, assets, baked, seqPos, motionMode, scale) {
  const { bgCanvas, ovCanvas, spec } = assets;
  ctx.drawImage(bgCanvas, 0, 0);

  for (let i = 0; i < spec.count; i++) {
    const slotData = baked[i];
    if (!slotData || !slotData.frames.length) continue;
    const seq = getSequenceIndices(slotData.frames.length, motionMode);
    const frameIdx = seq[seqPos % seq.length];
    const x = spec.padX * scale;
    const y = (spec.top + i * (spec.slotH + spec.gap)) * scale;
    ctx.drawImage(slotData.frames[frameIdx], x, y, spec.slotW * scale, spec.slotH * scale);
  }

  ctx.drawImage(ovCanvas, 0, 0);
}

/**
 * Player preview bergerak langsung di canvas Darkroom Lab.
 */
export class LiveStripPlayer {
  constructor(canvasEl) {
    this.canvasEl = canvasEl;
    this.rafId = null;
    this.playing = false;
    this.assets = null;
    this.baked = null;
    this.scale = 0.55;
    this.motionMode = 'boomerang';
    this.lastTick = 0;
    this.step = 0;
  }

  async start(state, motionClips, motionMode = 'boomerang') {
    this.stop();
    this.scale = 0.55;
    this.motionMode = motionMode;
    this.assets = await buildStripBaseAssets(state, this.scale);
    const res = await buildBakedSlots(state, motionClips, this.scale);
    this.baked = res.baked;

    this.canvasEl.width = this.assets.w;
    this.canvasEl.height = this.assets.h;
    const ctx = this.canvasEl.getContext('2d');

    this.playing = true;
    this.step = 0;
    this.lastTick = 0;

    const tick = (now) => {
      if (!this.playing) return;
      if (now - this.lastTick >= 115) {
        this.lastTick = now;
        drawComposedStrip(ctx, this.assets, this.baked, this.step++, this.motionMode, this.scale);
      }
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
    return { hasLiveClip: res.hasLiveClip, hasStaticSlot: res.hasStaticSlot };
  }

  stop() {
    this.playing = false;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }
}

/**
 * Export Video 5 detik (MP4 di Safari/iOS, WebM di Chrome/Android).
 */
export async function recordMovingStripVideo(state, motionClips, opts = {}) {
  const {
    orientation = 'strip', // 'strip' | 'story'
    motionMode = 'boomerang', // 'boomerang' | 'loop'
    durationMs = 5000,
    previewCanvas = null,
    onProgress = () => {},
    isAborted = () => false
  } = opts;

  if (!canRecordVideo()) {
    throw new Error('Browser ini tidak mendukung perekaman video otomatis. Gunakan format GIF.');
  }

  onProgress(5, 'Menyiapkan frame film...');
  const isStory = orientation === 'story';
  const spec = getLayoutSpec(state.layout);

  // Pastikan dimensi selalu GENAP agar kompatibel dengan H.264 / MP4
  const outW = isStory ? 720 : even(state.layout === '1' ? 600 : 540);
  const outH = isStory ? 1280 : even(state.layout === '1' ? 800 : 1620);

  const stripScale = isStory
    ? Math.min((outW * 0.78) / spec.w, (outH * 0.8) / spec.h)
    : outW / spec.w;

  const assets = await buildStripBaseAssets(state, stripScale);
  const { baked, hasStaticSlot } = await buildBakedSlots(state, motionClips, stripScale);
  if (isAborted()) return null;

  const storyBg = isStory ? await buildStoryBackdrop(state, outW, outH) : null;
  if (isAborted()) return null;

  const workCanvas = previewCanvas || document.createElement('canvas');
  workCanvas.width = outW;
  workCanvas.height = outH;
  const ctx = workCanvas.getContext('2d');

  const stripCanvas = isStory ? document.createElement('canvas') : null;
  if (stripCanvas) {
    stripCanvas.width = assets.w;
    stripCanvas.height = assets.h;
  }
  const sCtx = stripCanvas ? stripCanvas.getContext('2d') : null;

  const drawAtStep = (step) => {
    if (isStory) {
      ctx.drawImage(storyBg, 0, 0);
      drawComposedStrip(sCtx, assets, baked, step, motionMode, stripScale);
      const dx = Math.round((outW - assets.w) / 2);
      const dy = Math.round((outH - assets.h) / 2) - 16;
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.72)';
      ctx.shadowBlur = 44;
      ctx.shadowOffsetY = 18;
      ctx.drawImage(stripCanvas, dx, dy);
      ctx.restore();
    } else {
      drawComposedStrip(ctx, assets, baked, step, motionMode, stripScale);
    }
  };

  drawAtStep(0);

  const mimeType = pickSupportedVideoMime();
  const stream = workCanvas.captureStream(24);
  const recorder = mimeType
    ? new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 3_200_000 })
    : new MediaRecorder(stream);

  const chunks = [];
  recorder.ondataavailable = (e) => {
    if (e.data && e.data.size > 0) chunks.push(e.data);
  };

  const resultPromise = new Promise((resolve, reject) => {
    recorder.onerror = (e) => reject(e.error || new Error('Gagal merekam video'));
    recorder.onstop = () => {
      stream.getTracks().forEach((t) => t.stop());
      if (isAborted()) {
        resolve(null);
        return;
      }
      const actualType = recorder.mimeType || mimeType || 'video/webm';
      const ext = actualType.includes('mp4') ? 'mp4' : 'webm';
      const blob = new Blob(chunks, { type: actualType });
      const stamp = new Date().toISOString().slice(0, 10);
      resolve({
        blob,
        mimeType: actualType,
        ext,
        fileName: `daybooth-${orientation}-${stamp}.${ext}`,
        hasStaticSlot
      });
    };
  });

  recorder.start(250);
  const startTime = performance.now();
  const frameInterval = 115; // ~8.7 fps gerak analog mulus

  const stepLoop = () => {
    if (isAborted()) {
      try { recorder.stop(); } catch {}
      return;
    }
    const elapsed = performance.now() - startTime;
    const step = Math.floor(elapsed / frameInterval);
    drawAtStep(step);

    const pct = Math.min(98, 10 + Math.round((elapsed / durationMs) * 88));
    onProgress(pct, `Merekam video... ${(Math.min(elapsed, durationMs) / 1000).toFixed(1)}s / ${(durationMs / 1000).toFixed(0)}s`);

    if (elapsed >= durationMs) {
      try { recorder.stop(); } catch {}
      return;
    }
    requestAnimationFrame(stepLoop);
  };
  requestAnimationFrame(stepLoop);

  return resultPromise;
}

/* ==============================
 * Encoder GIF89a + LZW Murni JS
 * (Nol dependency / nol CDN)
 * ============================== */
const BAYER_4X4 = [
  0, 8, 2, 10,
  12, 4, 14, 6,
  3, 11, 1, 9,
  15, 7, 13, 5
];

function buildColorPalette(isBW) {
  const pal = new Uint8Array(256 * 3);
  if (isBW) {
    for (let i = 0; i < 256; i++) {
      pal[i * 3] = i;
      pal[i * 3 + 1] = i;
      pal[i * 3 + 2] = i;
    }
    return pal;
  }
  // Kubus 6 × 7 × 6 = 252 warna + 4 warna aksen darkroom
  let idx = 0;
  for (let r = 0; r < 6; r++) {
    for (let g = 0; g < 7; g++) {
      for (let b = 0; b < 6; b++) {
        pal[idx * 3] = Math.round((r * 255) / 5);
        pal[idx * 3 + 1] = Math.round((g * 255) / 6);
        pal[idx * 3 + 2] = Math.round((b * 255) / 5);
        idx++;
      }
    }
  }
  const extras = [
    [13, 13, 15],
    [242, 239, 233],
    [229, 169, 92],
    [28, 28, 34]
  ];
  for (let i = 0; i < extras.length; i++) {
    pal[idx * 3] = extras[i][0];
    pal[idx * 3 + 1] = extras[i][1];
    pal[idx * 3 + 2] = extras[i][2];
    idx++;
  }
  return pal;
}

function quantizeImageData(imgData, w, h, isBW) {
  const d = imgData.data;
  const out = new Uint8Array(w * h);

  if (isBW) {
    for (let i = 0, p = 0; i < d.length; i += 4, p++) {
      const l = Math.round(0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]);
      out[p] = l < 0 ? 0 : l > 255 ? 255 : l;
    }
    return out;
  }

  for (let y = 0; y < h; y++) {
    const rowOff = (y & 3) * 4;
    for (let x = 0; x < w; x++) {
      const p = y * w + x;
      const i = p * 4;
      const bayer = BAYER_4X4[rowOff + (x & 3)] / 16 - 0.5;

      const r = d[i] + bayer * 46;
      const g = d[i + 1] + bayer * 38;
      const b = d[i + 2] + bayer * 46;

      let ri = Math.round(r / 51);
      let gi = Math.round(g / 42.5);
      let bi = Math.round(b / 51);

      if (ri < 0) ri = 0; else if (ri > 5) ri = 5;
      if (gi < 0) gi = 0; else if (gi > 6) gi = 6;
      if (bi < 0) bi = 0; else if (bi > 5) bi = 5;

      out[p] = (ri * 7 + gi) * 6 + bi;
    }
  }
  return out;
}

function lzwEncode(indices, minCodeSize = 8) {
  if (!indices.length) return new Uint8Array([minCodeSize, 0]);
  const clearCode = 1 << minCodeSize;
  const eoiCode = clearCode + 1;

  const out = [minCodeSize];
  const subBlock = [];
  let bitBuf = 0;
  let bitCount = 0;

  const flushSub = () => {
    if (!subBlock.length) return;
    out.push(subBlock.length);
    for (let i = 0; i < subBlock.length; i++) out.push(subBlock[i]);
    subBlock.length = 0;
  };

  const writeCode = (code, size) => {
    bitBuf |= code << bitCount;
    bitCount += size;
    while (bitCount >= 8) {
      subBlock.push(bitBuf & 0xff);
      bitBuf >>>= 8;
      bitCount -= 8;
      if (subBlock.length === 255) flushSub();
    }
  };

  const HASH_SIZE = 8191;
  const hashKeys = new Int32Array(HASH_SIZE);
  const hashVals = new Int32Array(HASH_SIZE);
  hashKeys.fill(-1);

  let codeSize = minCodeSize + 1;
  let maxCode = (1 << codeSize) - 1;
  let nextCode = eoiCode + 1;

  writeCode(clearCode, codeSize);
  let prefix = indices[0];

  for (let i = 1; i < indices.length; i++) {
    const k = indices[i];
    const key = (prefix << 8) | k;
    let slot = (Math.imul(key, 2654435761) >>> 0) % HASH_SIZE;
    let found = -1;

    while (hashKeys[slot] !== -1) {
      if (hashKeys[slot] === key) {
        found = hashVals[slot];
        break;
      }
      slot++;
      if (slot === HASH_SIZE) slot = 0;
    }

    if (found !== -1) {
      prefix = found;
    } else {
      writeCode(prefix, codeSize);
      if (nextCode > maxCode) {
        if (codeSize < 12) {
          codeSize++;
          maxCode = (1 << codeSize) - 1;
        } else {
          writeCode(clearCode, codeSize);
          hashKeys.fill(-1);
          codeSize = minCodeSize + 1;
          maxCode = (1 << codeSize) - 1;
          nextCode = eoiCode + 1;
          prefix = k;
          continue;
        }
      }
      if (nextCode < 4096) {
        hashKeys[slot] = key;
        hashVals[slot] = nextCode++;
      }
      prefix = k;
    }
  }

  writeCode(prefix, codeSize);
  if (nextCode > maxCode && codeSize < 12) codeSize++;
  writeCode(eoiCode, codeSize);
  if (bitCount > 0) subBlock.push(bitBuf & 0xff);
  flushSub();
  out.push(0);

  return new Uint8Array(out);
}

function u16(v) {
  return [v & 0xff, (v >> 8) & 0xff];
}

const nextPaint = () => new Promise((r) => setTimeout(r, 0));

/**
 * Export GIF Animasi looping selamanya.
 */
export async function exportMovingStripGif(state, motionClips, opts = {}) {
  const {
    orientation = 'strip',
    motionMode = 'boomerang',
    onProgress = () => {},
    isAborted = () => false
  } = opts;

  onProgress(5, 'Menyiapkan frame GIF...');
  const isStory = orientation === 'story';
  const spec = getLayoutSpec(state.layout);
  const stock = getStock(state.film);
  const isBW = !!stock.params.bw;

  const outW = isStory ? 360 : even(state.layout === '1' ? 360 : 280);
  const outH = isStory ? 640 : even(state.layout === '1' ? 480 : 840);
  const stripScale = isStory
    ? Math.min((outW * 0.78) / spec.w, (outH * 0.8) / spec.h)
    : outW / spec.w;

  const assets = await buildStripBaseAssets(state, stripScale);
  const { baked, hasStaticSlot } = await buildBakedSlots(state, motionClips, stripScale);
  if (isAborted()) return null;

  const storyBg = isStory ? await buildStoryBackdrop(state, outW, outH) : null;
  if (isAborted()) return null;

  // Tentukan panjang siklus berdasarkan slot dengan frame terbanyak
  let maxFrames = 1;
  baked.forEach((b) => {
    if (b && b.frames.length > maxFrames) maxFrames = b.frames.length;
  });
  const totalSteps = getSequenceIndices(maxFrames, motionMode).length;
  const delayCs = 11; // 110 ms/frame (~9 FPS)

  const parts = [];
  // Header GIF89a + Logical Screen Descriptor
  parts.push(new Uint8Array([
    0x47, 0x49, 0x46, 0x38, 0x39, 0x61,
    ...u16(outW), ...u16(outH),
    0xf7, 0x00, 0x00
  ]));
  // Global Color Table (256 warna)
  parts.push(buildColorPalette(isBW));
  // Netscape 2.0 loop forever
  parts.push(new Uint8Array([
    0x21, 0xff, 0x0b,
    0x4e, 0x45, 0x54, 0x53, 0x43, 0x41, 0x50, 0x45, 0x32, 0x2e, 0x30,
    0x03, 0x01, 0x00, 0x00, 0x00
  ]));

  const work = document.createElement('canvas');
  work.width = outW;
  work.height = outH;
  const ctx = work.getContext('2d', { willReadFrequently: true });

  const stripC = isStory ? document.createElement('canvas') : null;
  if (stripC) {
    stripC.width = assets.w;
    stripC.height = assets.h;
  }
  const sCtx = stripC ? stripC.getContext('2d') : null;

  for (let step = 0; step < totalSteps; step++) {
    if (isAborted()) return null;

    if (isStory) {
      ctx.drawImage(storyBg, 0, 0);
      drawComposedStrip(sCtx, assets, baked, step, motionMode, stripScale);
      const dx = Math.round((outW - assets.w) / 2);
      const dy = Math.round((outH - assets.h) / 2) - 8;
      ctx.drawImage(stripC, dx, dy);
    } else {
      drawComposedStrip(ctx, assets, baked, step, motionMode, stripScale);
    }

    const imgData = ctx.getImageData(0, 0, outW, outH);
    const indices = quantizeImageData(imgData, outW, outH, isBW);

    // Graphic Control Extension
    parts.push(new Uint8Array([0x21, 0xf9, 0x04, 0x04, ...u16(delayCs), 0x00, 0x00]));
    // Image Descriptor
    parts.push(new Uint8Array([0x2c, 0x00, 0x00, 0x00, 0x00, ...u16(outW), ...u16(outH), 0x00]));
    // LZW Data
    parts.push(lzwEncode(indices, 8));

    const pct = 10 + Math.round(((step + 1) / totalSteps) * 88);
    onProgress(pct, `Merender GIF frame ${step + 1}/${totalSteps}...`);
    await nextPaint();
  }

  parts.push(new Uint8Array([0x3b])); // GIF Trailer

  const blob = new Blob(parts, { type: 'image/gif' });
  const stamp = new Date().toISOString().slice(0, 10);
  return {
    blob,
    mimeType: 'image/gif',
    ext: 'gif',
    fileName: `daybooth-${orientation}-${stamp}.gif`,
    hasStaticSlot
  };
}
