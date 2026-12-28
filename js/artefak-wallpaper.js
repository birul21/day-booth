/**
 * Day Booth — Artefak #2: Lockscreen Wallpaper Duo
 * Pure Canvas 2D Engine:
 *  - Mode 'split': 1 wide couple photo split across 2 screens with bezel compensation
 *  - Mode 'duo':   2 distinct photos styled together with seamless editorial footer
 *  - Preview-only lockscreen clock mockup (never baked into exported PNGs)
 */

import { formatIdDate, getTodayIso } from './artefak-receipt.js';

export const WALLPAPER_RATIOS = [
  { id: 'iphone', name: 'iPhone (19.5:9)', w: 1170, h: 2532 },
  { id: 'android', name: 'Android (20:9)', w: 1080, h: 2400 },
  { id: 'classic', name: 'Klasik (16:9)', w: 1080, h: 1920 }
];

export const WALLPAPER_FILTERS = [
  { id: 'none', name: 'Original', css: 'none' },
  { id: 'warm', name: '35mm Warm', css: 'contrast(1.06) saturate(1.12) sepia(0.14)' },
  { id: 'bw', name: 'Monokrom', css: 'grayscale(1) contrast(1.16)' },
  { id: 'moody', name: 'Darkroom', css: 'contrast(1.12) brightness(0.92) saturate(0.86)' }
];

export function createDefaultWallpaperData() {
  return {
    mode: 'split', // 'split' | 'duo'
    ratio: 'iphone',
    filter: 'warm',
    bezelPx: 90,
    zoom: 1,
    offsetX: 0,
    offsetY: 0,
    partnerA: 'KAMU',
    partnerB: 'PASANGAN',
    dateLabel: getTodayIso(),
    showFooter: true,
    showClockMock: true,
    photoA: null,
    photoB: null
  };
}

function getRatio(id) {
  return WALLPAPER_RATIOS.find((r) => r.id === id) || WALLPAPER_RATIOS[0];
}

function getFilterCss(id) {
  return (WALLPAPER_FILTERS.find((f) => f.id === id) || WALLPAPER_FILTERS[0]).css;
}

function loadImg(src) {
  return new Promise((resolve, reject) => {
    if (!src) return resolve(null);
    const img = new Image();
    if (/^https?:\/\//i.test(src)) img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function drawPlaceholderBackdrop(ctx, w, h, side) {
  const g = ctx.createLinearGradient(0, 0, w, h);
  if (side === 'left') {
    g.addColorStop(0, '#221C18');
    g.addColorStop(0.55, '#17161B');
    g.addColorStop(1, '#0E0E12');
  } else {
    g.addColorStop(0, '#18181F');
    g.addColorStop(0.55, '#1D1814');
    g.addColorStop(1, '#0D0D10');
  }
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  // Subtle decorative editorial frame lines
  ctx.save();
  ctx.strokeStyle = 'rgba(229, 169, 92, 0.22)';
  ctx.lineWidth = Math.max(2, Math.round(w * 0.002));
  ctx.strokeRect(w * 0.08, h * 0.14, w * 0.84, h * 0.72);
  ctx.fillStyle = 'rgba(242, 239, 233, 0.32)';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `500 ${Math.round(w * 0.036)}px "JetBrains Mono", monospace`;
  ctx.fillText(side === 'left' ? 'UNGGAH FOTO KIRI' : 'UNGGAH FOTO KANAN', w / 2, h / 2);
  ctx.restore();
}

function drawCoverImage(ctx, img, destX, destY, destW, destH, zoom = 1, offX = 0, offY = 0, filterCss = 'none') {
  const iw = img.naturalWidth || img.width;
  const ih = img.naturalHeight || img.height;
  const baseScale = Math.max(destW / iw, destH / ih);
  const s = baseScale * Math.max(0.5, Math.min(3, zoom));
  const dw = iw * s;
  const dh = ih * s;
  const maxShiftX = Math.max(0, (dw - destW) / 2);
  const maxShiftY = Math.max(0, (dh - destH) / 2);
  const cx = destX + (destW - dw) / 2 + (offX / 100) * (maxShiftX + destW * 0.2);
  const cy = destY + (destH - dh) / 2 + (offY / 100) * (maxShiftY + destH * 0.2);

  ctx.save();
  ctx.beginPath();
  ctx.rect(destX, destY, destW, destH);
  ctx.clip();
  ctx.filter = filterCss;
  ctx.drawImage(img, cx, cy, dw, dh);
  ctx.filter = 'none';
  ctx.restore();
}

function drawFooterOverlay(ctx, w, h, data, side) {
  if (!data.showFooter) return;
  const grad = ctx.createLinearGradient(0, h * 0.78, 0, h);
  grad.addColorStop(0, 'rgba(0,0,0,0)');
  grad.addColorStop(1, 'rgba(0,0,0,0.68)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, h * 0.78, w, h * 0.22);

  const label = side === 'left'
    ? (data.partnerA || 'KAMU').toUpperCase()
    : (data.partnerB || 'PASANGAN').toUpperCase();
  const sub = side === 'left'
    ? formatIdDate(data.dateLabel)
    : 'DAY BOOTH · DUO';

  ctx.save();
  ctx.fillStyle = 'rgba(242, 239, 233, 0.92)';
  ctx.textBaseline = 'bottom';
  const align = side === 'left' ? 'right' : 'left';
  const xPos = side === 'left' ? w - w * 0.06 : w * 0.06;
  ctx.textAlign = align;
  ctx.font = `500 ${Math.round(w * 0.052)}px "Cormorant Garamond", Georgia, serif`;
  ctx.fillText(label, xPos, h * 0.91);

  ctx.fillStyle = 'rgba(229, 169, 92, 0.88)';
  ctx.font = `400 ${Math.round(w * 0.025)}px "JetBrains Mono", monospace`;
  ctx.fillText(sub, xPos, h * 0.935);
  ctx.restore();
}

export async function renderWallpaperPair(data, scale = 1) {
  const ratio = getRatio(data.ratio);
  const w = Math.round(ratio.w * scale);
  const h = Math.round(ratio.h * scale);
  const bezel = Math.round((Number(data.bezelPx) || 0) * scale);
  const filterCss = getFilterCss(data.filter);

  const left = document.createElement('canvas');
  left.width = w;
  left.height = h;
  const lCtx = left.getContext('2d');

  const right = document.createElement('canvas');
  right.width = w;
  right.height = h;
  const rCtx = right.getContext('2d');

  const imgA = await loadImg(data.photoA).catch(() => null);
  const imgB = data.mode === 'duo'
    ? await loadImg(data.photoB).catch(() => null)
    : imgA;

  if (data.mode === 'split') {
    if (imgA) {
      const virtualW = w * 2 + bezel;
      // Draw Left half (0 .. w)
      drawCoverImage(lCtx, imgA, 0, 0, virtualW, h, data.zoom, data.offsetX, data.offsetY, filterCss);
      // Draw Right half shifted left by (w + bezel)
      drawCoverImage(rCtx, imgA, -(w + bezel), 0, virtualW, h, data.zoom, data.offsetX, data.offsetY, filterCss);
    } else {
      drawPlaceholderBackdrop(lCtx, w, h, 'left');
      drawPlaceholderBackdrop(rCtx, w, h, 'right');
    }
  } else {
    if (imgA) drawCoverImage(lCtx, imgA, 0, 0, w, h, data.zoom, data.offsetX, data.offsetY, filterCss);
    else drawPlaceholderBackdrop(lCtx, w, h, 'left');

    if (imgB) drawCoverImage(rCtx, imgB, 0, 0, w, h, data.zoom, data.offsetX, data.offsetY, filterCss);
    else drawPlaceholderBackdrop(rCtx, w, h, 'right');
  }

  drawFooterOverlay(lCtx, w, h, data, 'left');
  drawFooterOverlay(rCtx, w, h, data, 'right');

  return { left, right };
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function drawMockClock(ctx, px, py, pw, ph, side) {
  ctx.save();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 12;
  ctx.textAlign = 'center';
  ctx.font = `500 ${Math.round(pw * 0.052)}px "Inter", sans-serif`;
  ctx.fillText('Senin, 28 Des', px + pw / 2, py + ph * 0.145);
  ctx.font = `600 ${Math.round(pw * 0.22)}px "Inter", sans-serif`;
  ctx.fillText('09:41', px + pw / 2, py + ph * 0.245);

  // Subtle dynamic island / notch
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#050506';
  const nw = pw * 0.3;
  const nh = ph * 0.032;
  drawRoundedRect(ctx, px + (pw - nw) / 2, py + ph * 0.022, nw, nh, nh / 2);
  ctx.fill();

  // Phone label below screen
  ctx.fillStyle = 'rgba(229, 169, 92, 0.85)';
  ctx.font = `500 ${Math.round(pw * 0.048)}px "JetBrains Mono", monospace`;
  ctx.fillText(side === 'left' ? 'HP 1 · KIRI' : 'HP 2 · KANAN', px + pw / 2, py + ph + 28);
  ctx.restore();
}

export async function renderWallpaperPreviewCanvas(data, targetCanvas) {
  const pw = 250;
  const ratio = getRatio(data.ratio);
  const ph = Math.round(pw * (ratio.h / ratio.w));
  const gap = 22;
  const padX = 28;
  const padTop = 26;
  const padBottom = 50;

  const totalW = padX * 2 + pw * 2 + gap;
  const totalH = padTop + ph + padBottom;
  targetCanvas.width = totalW * 2;
  targetCanvas.height = totalH * 2;
  const ctx = targetCanvas.getContext('2d');
  ctx.setTransform(2, 0, 0, 2, 0, 0);
  ctx.clearRect(0, 0, totalW, totalH);

  const pair = await renderWallpaperPair(data, 0.38);

  const phones = [
    { x: padX, y: padTop, canvas: pair.left, side: 'left' },
    { x: padX + pw + gap, y: padTop, canvas: pair.right, side: 'right' }
  ];

  for (const p of phones) {
    // Frame casing
    ctx.save();
    drawRoundedRect(ctx, p.x - 5, p.y - 5, pw + 10, ph + 10, 32);
    ctx.fillStyle = '#18181F';
    ctx.fill();
    ctx.strokeStyle = '#3C3C48';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();

    // Screen image
    ctx.save();
    drawRoundedRect(ctx, p.x, p.y, pw, ph, 27);
    ctx.clip();
    ctx.drawImage(p.canvas, p.x, p.y, pw, ph);
    if (data.showClockMock) {
      drawMockClock(ctx, p.x, p.y, pw, ph, p.side);
    }
    ctx.restore();

    if (!data.showClockMock) {
      ctx.save();
      ctx.fillStyle = 'rgba(229, 169, 92, 0.85)';
      ctx.textAlign = 'center';
      ctx.font = '500 12px "JetBrains Mono", monospace';
      ctx.fillText(p.side === 'left' ? 'HP 1 · KIRI' : 'HP 2 · KANAN', p.x + pw / 2, p.y + ph + 26);
      ctx.restore();
    }
  }

  // Seam indicator dashed guide line in the center
  ctx.save();
  ctx.strokeStyle = 'rgba(229, 169, 92, 0.45)';
  ctx.setLineDash([5, 5]);
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(totalW / 2, padTop + 8);
  ctx.lineTo(totalW / 2, padTop + ph - 8);
  ctx.stroke();
  ctx.restore();

  return targetCanvas;
}
