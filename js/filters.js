import * as Templates from './templates.js';

export const FILM_STOCKS = [
  {
    id: 'natural',
    name: 'Natural',
    code: 'NAT',
    note: 'Clean Digital',
    cssPreview: 'contrast(1.02) saturate(1.0)',
    params: { exp: 1.0, contrast: 1.02, sat: 1.0, r: 1.0, g: 1.0, b: 1.0, sr: 0, sg: 0, sb: 0, hr: 0, hg: 0, hb: 0, bw: false }
  },
  {
    id: 'portra',
    name: 'Portra 400',
    code: 'P400',
    note: 'Warm Skin · Soft',
    cssPreview: 'contrast(1.04) saturate(0.95) sepia(0.1)',
    params: { exp: 1.05, contrast: 1.03, sat: 0.96, r: 1.05, g: 1.02, b: 0.94, sr: 6, sg: 2, sb: -4, hr: 10, hg: 5, hb: -5, bw: false }
  },
  {
    id: 'chrome',
    name: 'Classic Chrome',
    code: 'C-CH',
    note: 'Muted · Documentary',
    cssPreview: 'contrast(1.12) saturate(0.76)',
    params: { exp: 0.99, contrast: 1.12, sat: 0.72, r: 0.98, g: 1.01, b: 1.03, sr: -6, sg: 2, sb: 8, hr: 6, hg: 2, hb: -2, bw: false }
  },
  {
    id: 'cinestill',
    name: 'CineStill 800T',
    code: '800T',
    note: 'Tungsten · Halation',
    cssPreview: 'contrast(1.12) saturate(1.08) hue-rotate(-6deg)',
    params: { exp: 1.02, contrast: 1.14, sat: 1.08, r: 0.94, g: 1.0, b: 1.12, sr: -10, sg: 4, sb: 18, hr: 18, hg: -2, hb: -10, bw: false, halation: true }
  },
  {
    id: 'gold',
    name: 'Kodak Gold',
    code: 'G200',
    note: 'Nostalgic · Amber',
    cssPreview: 'contrast(1.08) saturate(1.1) sepia(0.18)',
    params: { exp: 1.04, contrast: 1.08, sat: 1.08, r: 1.08, g: 1.02, b: 0.86, sr: 8, sg: 3, sb: -10, hr: 14, hg: 8, hb: -12, bw: false }
  },
  {
    id: 'hp5',
    name: 'Ilford HP5',
    code: 'HP5',
    note: 'High-Contrast B&W',
    cssPreview: 'grayscale(1) contrast(1.18)',
    params: { exp: 1.02, contrast: 1.2, sat: 0, r: 1, g: 1, b: 1, sr: 0, sg: 0, sb: 0, hr: 0, hg: 0, hb: 0, bw: true }
  }
];

export const PAPER_TONES = [
  { id: 'obsidian', name: 'Obsidian', bg: '#0E0E11', border: '#2C2C34', text: '#F2EFE9', muted: '#8E8B84', accent: '#E5A95C', slotBg: '#19191E', defaultInk: '#F2EFE9' },
  { id: 'ivory', name: 'Archival', bg: '#F4F1EA', border: '#DDD7CA', text: '#161618', muted: '#7A756C', accent: '#C86D2D', slotBg: '#E6E1D6', defaultInk: '#1A1A1D' },
  { id: 'cream', name: 'Warm Film', bg: '#EAE0CE', border: '#D4C5AE', text: '#241F1A', muted: '#7D6F5D', accent: '#B85420', slotBg: '#DACCB5', defaultInk: '#241F1A' },
  { id: 'chrome', name: 'Silver', bg: '#C9CDD3', border: '#A3A9B3', text: '#121316', muted: '#545861', accent: '#9D4D1A', slotBg: '#B4B9C1', defaultInk: '#121316' },
  { id: 'crimson', name: 'Lab Red', bg: '#2B0D0F', border: '#4A181B', text: '#F5EAE7', muted: '#BA8B88', accent: '#F2B56B', slotBg: '#3A1315', defaultInk: '#F5EAE7' },
  { id: 'slate', name: 'Slate', bg: '#1F2429', border: '#323A42', text: '#EAECEF', muted: '#8B95A1', accent: '#E5A95C', slotBg: '#2A3037', defaultInk: '#EAECEF' }
];

export function getStock(id) {
  return FILM_STOCKS.find((f) => f.id === id) || FILM_STOCKS[0];
}

export function getTone(id) {
  return PAPER_TONES.find((t) => t.id === id) || PAPER_TONES[0];
}

export function getLayoutSpec(layout) {
  if (layout === '3') {
    return { count: 3, w: 600, h: 1800, padX: 36, top: 92, bottom: 280, gap: 24, slotW: 528, slotH: 460 };
  }
  if (layout === '1') {
    return { count: 1, w: 900, h: 1200, padX: 54, top: 96, bottom: 224, gap: 0, slotW: 792, slotH: 880 };
  }
  return { count: 4, w: 600, h: 1800, padX: 36, top: 84, bottom: 236, gap: 20, slotW: 528, slotH: 355 };
}

export function clampByte(v) {
  return v < 0 ? 0 : v > 255 ? 255 : v;
}

function clampRange(v, min, max) {
  const n = Number(v);
  if (!Number.isFinite(n)) return min < 0 ? 0 : min;
  return n < min ? min : n > max ? max : n;
}

export function buildLiveCssFilter(stockId, exposurePct = 0, contrastPct = 0) {
  const stock = getStock(stockId);
  const base = stock.cssPreview && stock.cssPreview !== 'none' ? stock.cssPreview : '';
  const exp = clampRange(exposurePct, -50, 50);
  const con = clampRange(contrastPct, -50, 50);
  const parts = [];
  if (base) parts.push(base);
  if (exp !== 0) parts.push(`brightness(${Math.pow(2, exp / 70).toFixed(2)})`);
  if (con !== 0) parts.push(`contrast(${(1 + (con / 100) * 0.85).toFixed(2)})`);
  return parts.join(' ') || 'none';
}

export function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    if (typeof src === 'string' && /^https?:\/\//i.test(src)) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

export function drawImageCover(ctx, img, w, h, opts = {}) {
  const { zoom = 1, panX = 0, panY = 0 } = opts;
  const iw = img.naturalWidth || img.width;
  const ih = img.naturalHeight || img.height;
  if (!iw || !ih) return;

  const scale = Math.max(w / iw, h / ih) * zoom;
  const sw = iw * scale;
  const sh = ih * scale;
  const maxOffsetX = Math.max(0, (sw - w) / 2);
  const maxOffsetY = Math.max(0, (sh - h) / 2);

  const dx = (w - sw) / 2 + panX * maxOffsetX;
  const dy = (h - sh) / 2 + panY * maxOffsetY;
  ctx.drawImage(img, dx, dy, sw, sh);
}

/**
 * Menerapkan simulasi film, grain, light leak, vignette, exposure (-50..50),
 * dan kontras (-50..50). Argumen exposurePct & contrastPct bersifat opsional
 * agar panggilan lama tetap kompatibel.
 */
export function applyFilmEffects(
  ctx,
  w,
  h,
  stockId,
  grainPct,
  leakPct,
  vignettePct,
  exposurePct = 0,
  contrastPct = 0
) {
  const stock = getStock(stockId);
  const p = stock.params;
  const expPct = clampRange(exposurePct, -50, 50);
  const conPct = clampRange(contrastPct, -50, 50);

  const needsPixelPass =
    stockId !== 'natural' ||
    grainPct > 0 ||
    expPct !== 0 ||
    conPct !== 0;

  if (needsPixelPass) {
    const imgData = ctx.getImageData(0, 0, w, h);
    const d = imgData.data;
    const grainAmp = (grainPct / 100) * 58;
    const totalExp = p.exp * Math.pow(2, expPct / 65);
    const userContrast = 1 + (conPct / 100) * 0.9;
    const cFactor = p.contrast * userContrast;

    for (let i = 0; i < d.length; i += 4) {
      let r = d[i] * totalExp;
      let g = d[i + 1] * totalExp;
      let b = d[i + 2] * totalExp;

      const luma = 0.299 * r + 0.587 * g + 0.114 * b;

      if (p.bw) {
        r = g = b = luma;
      } else {
        r = luma + (r - luma) * p.sat;
        g = luma + (g - luma) * p.sat;
        b = luma + (b - luma) * p.sat;

        r *= p.r;
        g *= p.g;
        b *= p.b;

        const norm = clampByte(luma) / 255;
        const shWeight = Math.pow(1 - norm, 1.4);
        const hiWeight = Math.pow(norm, 1.6);

        r += p.sr * shWeight + p.hr * hiWeight;
        g += p.sg * shWeight + p.hg * hiWeight;
        b += p.sb * shWeight + p.hb * hiWeight;
      }

      r = (r - 128) * cFactor + 128;
      g = (g - 128) * cFactor + 128;
      b = (b - 128) * cFactor + 128;

      if (grainAmp > 0) {
        const noise = (Math.random() - 0.5) * grainAmp;
        r += noise;
        g += noise;
        b += noise;
      }

      d[i] = clampByte(r);
      d[i + 1] = clampByte(g);
      d[i + 2] = clampByte(b);
    }
    ctx.putImageData(imgData, 0, 0);
  }

  // Subtle CineStill 800T halation
  if (p.halation) {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const hal = ctx.createRadialGradient(w * 0.2, h * 0.18, 0, w * 0.2, h * 0.18, Math.max(w, h) * 0.65);
    hal.addColorStop(0, 'rgba(255, 86, 48, 0.20)');
    hal.addColorStop(0.5, 'rgba(255, 58, 32, 0.06)');
    hal.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = hal;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  // Film Light Leak
  if (leakPct > 0) {
    const a = (leakPct / 100) * 0.42;
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const leak = ctx.createLinearGradient(0, 0, w * 0.72, h * 0.65);
    leak.addColorStop(0, `rgba(255, 110, 42, ${a.toFixed(3)})`);
    leak.addColorStop(0.32, `rgba(235, 158, 68, ${(a * 0.48).toFixed(3)})`);
    leak.addColorStop(0.72, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = leak;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  // Darkroom Vignette
  if (vignettePct > 0) {
    const va = (vignettePct / 100) * 0.62;
    ctx.save();
    const vig = ctx.createRadialGradient(
      w * 0.5, h * 0.5, Math.min(w, h) * 0.34,
      w * 0.5, h * 0.5, Math.max(w, h) * 0.78
    );
    vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
    vig.addColorStop(1, `rgba(8, 8, 10, ${va.toFixed(3)})`);
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }
}

export function getAnalogDateStamp() {
  const now = new Date();
  const yy = String(now.getFullYear()).slice(-2);
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  return `'${yy} ${mm} ${dd}`;
}

/* ---------- Adapter Aman untuk Template & Cap Analog ---------- */

function resolveTemplate(templateId) {
  if (!templateId || templateId === 'none') return null;

  if (typeof Templates.getTemplate === 'function') {
    const tpl = Templates.getTemplate(templateId);
    return tpl && tpl.id !== 'none' ? tpl : null;
  }

  const list =
    Templates.TEMPLATES ||
    Templates.STRIP_TEMPLATES ||
    Templates.FRAME_TEMPLATES ||
    null;

  if (Array.isArray(list)) {
    return list.find((t) => t && t.id === templateId && t.id !== 'none') || null;
  }
  return null;
}

export function resolvePalette(state) {
  const baseTone = getTone(state.paperTone);
  const tpl = resolveTemplate(state.template);
  if (!tpl || state.useTemplatePalette === false) return baseTone;

  const src = tpl.palette || tpl.colors || tpl;
  return {
    ...baseTone,
    bg: src.bg || baseTone.bg,
    border: src.border || src.slotBorder || baseTone.border,
    text: src.text || src.ink || baseTone.text,
    muted: src.muted || src.sub || baseTone.muted,
    accent: src.accent || baseTone.accent,
    slotBg: src.slotBg || baseTone.slotBg,
    defaultInk: src.defaultInk || src.text || src.ink || baseTone.defaultInk
  };
}

function invokeFirstModuleFn(names, ...args) {
  for (const name of names) {
    if (typeof Templates[name] === 'function') {
      Templates[name](...args);
      return true;
    }
  }
  return false;
}

function drawFallbackTemplatePattern(ctx, spec, pattern, palette) {
  ctx.save();
  ctx.strokeStyle = palette.border;
  ctx.fillStyle = palette.border;

  if (pattern === 'grid') {
    ctx.globalAlpha = 0.35;
    ctx.lineWidth = 1;
    const step = 30;
    for (let x = 0; x <= spec.w; x += step) {
      ctx.beginPath();
      ctx.moveTo(x + 0.5, 0);
      ctx.lineTo(x + 0.5, spec.h);
      ctx.stroke();
    }
    for (let y = 0; y <= spec.h; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(spec.w, y + 0.5);
      ctx.stroke();
    }
  } else if (pattern === 'dots') {
    ctx.globalAlpha = 0.4;
    const step = 28;
    for (let x = step / 2; x < spec.w; x += step) {
      for (let y = step / 2; y < spec.h; y += step) {
        ctx.beginPath();
        ctx.arc(x, y, 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (pattern === 'sprocket' || pattern === 'film') {
    ctx.globalAlpha = 0.55;
    const holeW = 12;
    const holeH = 22;
    for (let y = 26; y < spec.h - 26; y += 52) {
      ctx.fillRect(10, y, holeW, holeH);
      ctx.fillRect(spec.w - 10 - holeW, y, holeW, holeH);
    }
  } else if (pattern === 'stripe') {
    ctx.globalAlpha = 0.16;
    ctx.lineWidth = 14;
    for (let i = -spec.h; i < spec.w + spec.h; i += 44) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i - spec.h * 0.4, spec.h);
      ctx.stroke();
    }
  } else if (pattern === 'frame' || pattern === 'double-border') {
    ctx.globalAlpha = 0.65;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(14.5, 14.5, spec.w - 29, spec.h - 29);
    ctx.lineWidth = 0.75;
    ctx.strokeRect(20.5, 20.5, spec.w - 41, spec.h - 41);
  }

  ctx.restore();
}

function drawTemplateBackdropSafe(ctx, spec, tpl, palette, state) {
  if (!tpl) return;
  if (typeof tpl.drawBackdrop === 'function') {
    tpl.drawBackdrop(ctx, spec, palette, state);
    return;
  }
  if (typeof tpl.drawBg === 'function') {
    tpl.drawBg(ctx, spec, palette, state);
    return;
  }
  const called = invokeFirstModuleFn(
    ['drawTemplateBackdrop', 'drawTemplateBackground', 'renderTemplateBackdrop'],
    ctx,
    spec,
    tpl,
    palette,
    state
  );
  if (!called && tpl.pattern) {
    drawFallbackTemplatePattern(ctx, spec, tpl.pattern, palette);
  }
}

function drawTemplateOverlaySafe(ctx, spec, tpl, palette, state) {
  if (!tpl) return;
  if (typeof tpl.drawOverlay === 'function') {
    tpl.drawOverlay(ctx, spec, palette, state);
    return;
  }
  if (typeof tpl.drawDecor === 'function') {
    tpl.drawDecor(ctx, spec, palette, state);
    return;
  }
  invokeFirstModuleFn(
    ['drawTemplateOverlay', 'drawTemplateDecor', 'renderTemplateOverlay'],
    ctx,
    spec,
    tpl,
    palette,
    state
  );
}

function drawBuiltInAnalogStamp(ctx, stampId, cx, cy, scale, palette, stock, dateStr, spec) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.rotate(-0.14);
  ctx.globalAlpha = 0.84;

  const ink = palette.accent || palette.text;
  ctx.strokeStyle = ink;
  ctx.fillStyle = ink;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  if (stampId === 'seal' || stampId === 'daybooth' || stampId === 'verified') {
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 34, 0, Math.PI * 2);
    ctx.stroke();

    ctx.save();
    ctx.setLineDash([4, 3]);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(0, 0, 27, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    ctx.font = '600 8px "JetBrains Mono", monospace';
    ctx.fillText('DAY BOOTH', 0, -9);
    ctx.font = '500 7px "JetBrains Mono", monospace';
    ctx.fillText(stock.code + ' LAB', 0, 2);
    ctx.fillText(dateStr, 0, 12);
  } else if (stampId === 'date-box' || stampId === 'date') {
    ctx.lineWidth = 1.6;
    ctx.strokeRect(-42, -16, 84, 32);
    ctx.lineWidth = 0.8;
    ctx.strokeRect(-39, -13, 78, 26);
    ctx.font = '600 7px "JetBrains Mono", monospace';
    ctx.fillText('ARCHIVED', 0, -5);
    ctx.font = '600 9.5px "JetBrains Mono", monospace';
    ctx.fillText(dateStr, 0, 6);
  } else if (stampId === 'film-badge' || stampId === 'film' || stampId === 'kodak') {
    ctx.lineWidth = 1.6;
    ctx.strokeRect(-40, -15, 80, 30);
    ctx.fillRect(-40, -15, 80, 11);
    ctx.fillStyle = palette.bg;
    ctx.font = '600 7.5px "JetBrains Mono", monospace';
    ctx.fillText('35MM FILM', 0, -9.5);
    ctx.fillStyle = ink;
    ctx.font = '600 10px "JetBrains Mono", monospace';
    ctx.fillText(`${stock.code} · 0${spec.count}`, 0, 6);
  } else if (stampId === 'heart' || stampId === 'love') {
    ctx.beginPath();
    ctx.moveTo(0, 14);
    ctx.bezierCurveTo(-24, -2, -26, -22, 0, -8);
    ctx.bezierCurveTo(26, -22, 24, -2, 0, 14);
    ctx.closePath();
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ctx.font = '500 7.5px "JetBrains Mono", monospace';
    ctx.fillText('MEMORIES', 0, 23);
  } else if (stampId === 'star' || stampId === 'sparkle') {
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const r = i % 2 === 0 ? 22 : 6;
      const a = (i * Math.PI) / 4;
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.font = '600 7px "JetBrains Mono", monospace';
    ctx.fillText('EDITION', 0, 28);
  } else if (stampId === 'rec' || stampId === 'cam') {
    ctx.lineWidth = 1.5;
    ctx.strokeRect(-34, -13, 68, 26);
    ctx.fillStyle = '#D94B43';
    ctx.beginPath();
    ctx.arc(-18, 0, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = ink;
    ctx.font = '600 10px "JetBrains Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillText('REC', -9, 0.5);
  }

  ctx.restore();
}

function drawAnalogStampSafe(ctx, spec, palette, state, stock, dateStr, hasSig, footerTop) {
  const stampId = state.stamp || state.analogStamp || 'none';
  if (!stampId || stampId === 'none') return;

  const isSingle = state.layout === '1';
  const cx = spec.w - spec.padX - (isSingle ? 68 : 48);
  const cy = hasSig
    ? footerTop + (isSingle ? 64 : 52)
    : footerTop + spec.bottom * 0.5;
  const scale = isSingle ? 1.24 : 0.94;

  const called = invokeFirstModuleFn(
    ['drawAnalogStamp', 'drawStamp', 'renderAnalogStamp'],
    ctx,
    stampId,
    cx,
    cy,
    scale,
    palette,
    { stock, dateStr, spec, state }
  );

  if (!called) {
    drawBuiltInAnalogStamp(ctx, stampId, cx, cy, scale, palette, stock, dateStr, spec);
  }
}

/* ---------- Renderer Strip, 4R & Story ---------- */

export async function renderStripCanvas(state, opts = {}) {
  const scale = opts.scale || 1;
  const targetCanvas = opts.canvas || document.createElement('canvas');
  const spec = getLayoutSpec(state.layout);
  const tpl = resolveTemplate(state.template);
  const palette = resolvePalette(state);
  const stock = getStock(state.film);
  const dateStr = getAnalogDateStamp();

  targetCanvas.width = Math.round(spec.w * scale);
  targetCanvas.height = Math.round(spec.h * scale);

  const ctx = targetCanvas.getContext('2d');
  ctx.setTransform(scale, 0, 0, scale, 0, 0);

  // Paper base + optional template backdrop
  ctx.fillStyle = palette.bg;
  ctx.fillRect(0, 0, spec.w, spec.h);
  drawTemplateBackdropSafe(ctx, spec, tpl, palette, state);

  // Top hairline header
  const hideHeader = tpl && tpl.hideDefaultHeader;
  if (!hideHeader) {
    const leftHeader = (tpl && tpl.topLeft) || `EXP 01—0${spec.count}`;
    const rightHeader = (tpl && tpl.topRight) || `${stock.code} · 35MM`;
    ctx.fillStyle = palette.muted;
    ctx.font = `500 ${state.layout === '1' ? 16 : 13}px "JetBrains Mono", monospace`;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.fillText(leftHeader, spec.padX, spec.top / 2);

    ctx.textAlign = 'right';
    ctx.fillText(rightHeader, spec.w - spec.padX, spec.top / 2);
  }

  // Draw slots
  const off = document.createElement('canvas');
  off.width = Math.max(1, Math.round(spec.slotW * scale));
  off.height = Math.max(1, Math.round(spec.slotH * scale));
  const offCtx = off.getContext('2d');

  for (let i = 0; i < spec.count; i++) {
    const x = spec.padX;
    const y = spec.top + i * (spec.slotH + spec.gap);
    const slot = state.slots[i];

    ctx.fillStyle = palette.slotBg;
    ctx.fillRect(x, y, spec.slotW, spec.slotH);

    if (slot && slot.src) {
      try {
        const img = await loadImage(slot.src);
        offCtx.clearRect(0, 0, off.width, off.height);
        drawImageCover(offCtx, img, off.width, off.height, {
          zoom: slot.zoom ?? 1,
          panX: slot.panX ?? 0,
          panY: slot.panY ?? 0
        });
        applyFilmEffects(
          offCtx,
          off.width,
          off.height,
          state.film,
          state.grain,
          state.leak,
          state.vignette,
          state.exposure ?? 0,
          state.contrast ?? 0
        );
        ctx.drawImage(off, x, y, spec.slotW, spec.slotH);

        if (state.dateStamp) {
          ctx.save();
          ctx.font = `500 ${state.layout === '1' ? 24 : 18}px "JetBrains Mono", monospace`;
          ctx.textAlign = 'right';
          ctx.textBaseline = 'bottom';
          ctx.shadowColor = 'rgba(255, 88, 22, 0.72)';
          ctx.shadowBlur = 8;
          ctx.fillStyle = '#F58A3D';
          ctx.fillText(dateStr, x + spec.slotW - 18, y + spec.slotH - 14);
          ctx.restore();
        }
      } catch {
        drawEmptySlotPlaceholder(ctx, x, y, spec.slotW, spec.slotH, i + 1, palette);
      }
    } else {
      drawEmptySlotPlaceholder(ctx, x, y, spec.slotW, spec.slotH, i + 1, palette);
    }

    // Fine border around frame
    ctx.strokeStyle = palette.border;
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 0.5, y + 0.5, spec.slotW - 1, spec.slotH - 1);
  }

  // Optional template decorative overlay
  drawTemplateOverlaySafe(ctx, spec, tpl, palette, state);

  // Optional custom PNG overlay frame (user upload selalu di atas template)
  if (state.customFrame) {
    try {
      const frameImg = await loadImage(state.customFrame);
      ctx.drawImage(frameImg, 0, 0, spec.w, spec.h);
    } catch {
      // Ignore invalid frame
    }
  }

  // Footer Typography
  const footerTop = spec.top + spec.count * spec.slotH + (spec.count - 1) * spec.gap;
  const footerMid = footerTop + spec.bottom * 0.52;
  const hasSig = state.showSignature && state.signatureData;
  const titleY = hasSig ? footerTop + 56 : footerMid - 12;

  if (!(tpl && tpl.hideDefaultFooter)) {
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.fillStyle = palette.text;
    const caption = (state.caption || (tpl && tpl.defaultCaption) || 'DAY BOOTH').trim().toUpperCase();
    ctx.font = `500 ${state.layout === '1' ? 42 : 30}px "Cormorant Garamond", Georgia, serif`;
    ctx.fillText(caption, spec.w / 2, titleY);

    ctx.fillStyle = palette.muted;
    ctx.font = `400 ${state.layout === '1' ? 14 : 11}px "JetBrains Mono", monospace`;
    const footerLabel = (tpl && tpl.footerLabel) || 'DAY BOOTH ARCHIVE';
    ctx.fillText(`${footerLabel}  ·  ${dateStr}`, spec.w / 2, titleY + (state.layout === '1' ? 36 : 26));
  }

  if (hasSig) {
    try {
      const sigImg = await loadImage(state.signatureData);
      const maxSigW = spec.w * 0.56;
      const maxSigH = state.layout === '1' ? 88 : 96;
      const ratio = Math.min(maxSigW / sigImg.width, maxSigH / sigImg.height);
      const sw = sigImg.width * ratio;
      const sh = sigImg.height * ratio;
      const sx = (spec.w - sw) / 2;
      const sy = titleY + (state.layout === '1' ? 50 : 40);
      ctx.drawImage(sigImg, sx, sy, sw, sh);
    } catch {
      // Ignore broken signature
    }
  }

  // Optional Analog Stamp di pojok kanan footer
  drawAnalogStampSafe(ctx, spec, palette, state, stock, dateStr, hasSig, footerTop);

  return targetCanvas;
}

function drawEmptySlotPlaceholder(ctx, x, y, w, h, num, tone) {
  ctx.fillStyle = tone.muted;
  ctx.font = '500 18px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`FRAME 0${num}`, x + w / 2, y + h / 2);
}

export async function render4RSheet(state) {
  const sheet = document.createElement('canvas');
  sheet.width = 1200;
  sheet.height = 1800;
  const ctx = sheet.getContext('2d');

  if (state.layout === '1') {
    const palette = resolvePalette(state);
    ctx.fillStyle = '#0E0E11';
    ctx.fillRect(0, 0, 1200, 1800);
    const single = await renderStripCanvas(state, { scale: 1 });
    const targetW = 1020;
    const targetH = Math.round((single.height / single.width) * targetW);
    const dx = (1200 - targetW) / 2;
    const dy = (1800 - targetH) / 2;
    ctx.shadowColor = 'rgba(0,0,0,0.55)';
    ctx.shadowBlur = 40;
    ctx.drawImage(single, dx, dy, targetW, targetH);
    ctx.shadowBlur = 0;
    ctx.fillStyle = palette.muted;
    ctx.font = '400 16px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('DAY BOOTH  ·  4×6" PRINT', 600, 1745);
    return sheet;
  }

  const strip = await renderStripCanvas(state, { scale: 1 });
  ctx.drawImage(strip, 0, 0, 600, 1800);
  ctx.drawImage(strip, 600, 0, 600, 1800);

  // Dashed cut line between twin strips
  ctx.save();
  ctx.strokeStyle = 'rgba(128, 128, 128, 0.55)';
  ctx.lineWidth = 2;
  ctx.setLineDash([12, 10]);
  ctx.beginPath();
  ctx.moveTo(600, 0);
  ctx.lineTo(600, 1800);
  ctx.stroke();
  ctx.restore();

  return sheet;
}

export async function renderStoryCanvas(state) {
  const story = document.createElement('canvas');
  story.width = 1080;
  story.height = 1920;
  const ctx = story.getContext('2d');

  ctx.fillStyle = '#0D0D0F';
  ctx.fillRect(0, 0, 1080, 1920);

  // Blurred photo backdrop from first filled slot
  const firstSlot = state.slots.find((s) => s && s.src);
  if (firstSlot) {
    try {
      const bgImg = await loadImage(firstSlot.src);
      ctx.save();
      // Low-res downsample blur trick (cross-browser safe incl. Safari)
      const blurCanvas = document.createElement('canvas');
      blurCanvas.width = 48;
      blurCanvas.height = 85;
      const bCtx = blurCanvas.getContext('2d');
      drawImageCover(bCtx, bgImg, 48, 85);
      ctx.globalAlpha = 0.42;
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(blurCanvas, 0, 0, 1080, 1920);
      ctx.restore();
    } catch {
      // Keep obsidian backdrop
    }
  }

  // Dark moody gradient wash
  const grad = ctx.createLinearGradient(0, 0, 0, 1920);
  grad.addColorStop(0, 'rgba(10, 10, 12, 0.65)');
  grad.addColorStop(0.5, 'rgba(10, 10, 12, 0.42)');
  grad.addColorStop(1, 'rgba(10, 10, 12, 0.78)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1080, 1920);

  const strip = await renderStripCanvas(state, { scale: 1 });
  const maxH = 1520;
  const maxW = 860;
  const ratio = Math.min(maxW / strip.width, maxH / strip.height);
  const drawW = Math.round(strip.width * ratio);
  const drawH = Math.round(strip.height * ratio);
  const dx = Math.round((1080 - drawW) / 2);
  const dy = Math.round((1920 - drawH) / 2) - 20;

  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.72)';
  ctx.shadowBlur = 70;
  ctx.shadowOffsetY = 28;
  ctx.drawImage(strip, dx, dy, drawW, drawH);
  ctx.restore();

  ctx.fillStyle = 'rgba(242, 239, 233, 0.62)';
  ctx.font = '400 18px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(`DAY BOOTH  ·  ${getAnalogDateStamp()}`, 540, 1835);

  return story;
}
