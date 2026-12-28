/**
 * Day Booth — Artefak #4: ID Card / Paspor Duo
 * Pure Canvas 2D Engine:
 *  - Procedural sine-wave guilloche security pattern
 *  - Standard CR80 card ratio (1012x638 @ 2x print = 2024x1276 PNG)
 *  - Authentic ICAO Doc 9303 style 2-line MRZ with mod-10 (7-3-1) check digits
 */

import { computeRelationshipStats, formatIdDate, getTodayIso } from './artefak-receipt.js';

export const IDCARD_THEMES = [
  {
    id: 'obsidian',
    name: 'Darkroom Gold',
    swatch: '#141419',
    bgA: '#18181F',
    bgB: '#0E0E13',
    ink: '#F2EFE9',
    muted: '#9A968E',
    accent: '#E5A95C',
    wave: 'rgba(229, 169, 92, 0.10)',
    mrzBg: 'rgba(255, 255, 255, 0.06)'
  },
  {
    id: 'navy',
    name: 'Passport Navy',
    swatch: '#172338',
    bgA: '#1D2D49',
    bgB: '#0E1726',
    ink: '#F4F1EA',
    muted: '#9EB0C9',
    accent: '#E5C37C',
    wave: 'rgba(229, 195, 124, 0.11)',
    mrzBg: 'rgba(255, 255, 255, 0.07)'
  },
  {
    id: 'archival',
    name: 'Cream Archival',
    swatch: '#F2ECE1',
    bgA: '#F5EFE4',
    bgB: '#E7DEC9',
    ink: '#1E1A16',
    muted: '#6A5F52',
    accent: '#8E3524',
    wave: 'rgba(142, 53, 36, 0.09)',
    mrzBg: 'rgba(30, 26, 22, 0.06)'
  },
  {
    id: 'emerald',
    name: 'British Green',
    swatch: '#183329',
    bgA: '#1E3E33',
    bgB: '#10221C',
    ink: '#F3EFE7',
    muted: '#9CB8AC',
    accent: '#E4C47D',
    wave: 'rgba(228, 196, 125, 0.10)',
    mrzBg: 'rgba(255, 255, 255, 0.06)'
  }
];

export const IDCARD_STATUSES = [
  'PACARAN RESMI',
  'PEJUANG LDR',
  'PARTNER JAJAN',
  'SOULMATE',
  'TUNANGAN'
];

export function createDefaultIdCardData() {
  const d = new Date();
  d.setFullYear(d.getFullYear() - 1);
  const start = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  return {
    header: 'REPUBLIK KENANGAN BERDUA',
    city: 'KOTA KITA',
    partnerA: 'KAMU',
    partnerB: 'PASANGAN',
    status: 'PACARAN RESMI',
    startDate: start,
    docNo: `DB${String(Math.floor(100000 + Math.random() * 899999))}`,
    theme: 'navy',
    photoA: null,
    photoB: null
  };
}

function getTheme(id) {
  return IDCARD_THEMES.find((t) => t.id === id) || IDCARD_THEMES[0];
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

function cleanMrzToken(str, len) {
  const cleaned = String(str || '')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '<');
  return cleaned.padEnd(len, '<').slice(0, len);
}

function mrzCheckDigit(str) {
  const weights = [7, 3, 1];
  let sum = 0;
  for (let i = 0; i < str.length; i++) {
    const ch = str[i];
    let val = 0;
    if (ch >= '0' && ch <= '9') val = ch.charCodeAt(0) - 48;
    else if (ch >= 'A' && ch <= 'Z') val = ch.charCodeAt(0) - 55;
    sum += val * weights[i % 3];
  }
  return String(sum % 10);
}

export function buildMrzLines(data) {
  const doc8 = cleanMrzToken(data.docNo || 'DB000001', 8);
  const a15 = cleanMrzToken(data.partnerA || 'KAMU', 15);
  const b15 = cleanMrzToken(data.partnerB || 'PASANGAN', 15);
  const line1 = `IDDBH${a15}<${b15}`; // 5+15+1+15 = 36

  const dateMatch = String(data.startDate || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
  const yymmdd = dateMatch
    ? `${dateMatch[1].slice(2)}${dateMatch[2]}${dateMatch[3]}`
    : '250101';
  const st = computeRelationshipStats(data.startDate, true);
  const days6 = String(Math.max(0, Math.min(999999, st.totalDays || 0))).padStart(6, '0');

  const docChk = mrzCheckDigit(doc8);
  const dobChk = mrzCheckDigit(yymmdd);
  const dayChk = mrzCheckDigit(days6);
  const line2 = `${doc8}${docChk}IDN${yymmdd}${dobChk}D${days6}${dayChk}<<<<<<<<<`; // 36
  return [line1, line2];
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawGuillocheWaves(ctx, w, h, color) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.6;
  for (let row = 0; row < 12; row++) {
    const baseY = 50 + row * 44;
    ctx.beginPath();
    for (let x = 0; x <= w; x += 12) {
      const y = baseY + Math.sin(x * 0.011 + row * 0.7) * 18 + Math.cos(x * 0.023 - row * 0.4) * 8;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  ctx.restore();
}

function drawPhotoSlot(ctx, img, x, y, w, h, label, theme) {
  ctx.save();
  roundRect(ctx, x, y, w, h, 14);
  ctx.clip();
  ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
  ctx.fillRect(x, y, w, h);

  if (img) {
    const iw = img.naturalWidth || img.width;
    const ih = img.naturalHeight || img.height;
    const s = Math.max(w / iw, h / ih);
    const dw = iw * s;
    const dh = ih * s;
    ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
  } else {
    ctx.fillStyle = theme.muted;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '500 18px "JetBrains Mono", monospace';
    ctx.fillText(label, x + w / 2, y + h / 2);
  }
  ctx.restore();

  ctx.save();
  roundRect(ctx, x, y, w, h, 14);
  ctx.strokeStyle = theme.accent;
  ctx.globalAlpha = 0.65;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.restore();
}

export async function renderIdCardCanvas(data, opts = {}) {
  const scale = opts.scale || 1;
  const canvas = opts.canvas || document.createElement('canvas');
  const t = getTheme(data.theme);

  const W = 1012;
  const H = 638;
  canvas.width = Math.round(W * scale);
  canvas.height = Math.round(H * scale);
  const ctx = canvas.getContext('2d');
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.clearRect(0, 0, W, H);

  const [imgA, imgB] = await Promise.all([
    loadImg(data.photoA).catch(() => null),
    loadImg(data.photoB).catch(() => null)
  ]);

  // Card silhouette clip
  ctx.save();
  roundRect(ctx, 0, 0, W, H, 34);
  ctx.clip();

  const grad = ctx.createLinearGradient(0, 0, W, H);
  grad.addColorStop(0, t.bgA);
  grad.addColorStop(1, t.bgB);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  drawGuillocheWaves(ctx, W, H, t.wave);

  // Subtle corner sheen
  const sheen = ctx.createRadialGradient(W * 0.2, H * 0.15, 20, W * 0.2, H * 0.15, 580);
  sheen.addColorStop(0, 'rgba(255,255,255,0.08)');
  sheen.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, W, H);

  // Header band
  ctx.fillStyle = t.accent;
  ctx.fillRect(48, 42, 46, 4);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.font = '700 18px "JetBrains Mono", monospace';
  ctx.fillText(String(data.header || 'REPUBLIK KENANGAN BERDUA').toUpperCase().slice(0, 34), 48, 56);

  ctx.fillStyle = t.ink;
  ctx.font = '600 32px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('Kartu Identitas & Paspor Duo', 48, 80);

  ctx.textAlign = 'right';
  ctx.fillStyle = t.muted;
  ctx.font = '500 15px "JetBrains Mono", monospace';
  ctx.fillText('NO. DOKUMEN', W - 48, 56);
  ctx.fillStyle = t.accent;
  ctx.font = '700 22px "JetBrains Mono", monospace';
  ctx.fillText(String(data.docNo || 'DB000001').toUpperCase().slice(0, 12), W - 48, 80);

  // Header rule
  ctx.strokeStyle = t.accent;
  ctx.globalAlpha = 0.35;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(48, 128);
  ctx.lineTo(W - 48, 128);
  ctx.stroke();
  ctx.globalAlpha = 1;

  // Photo slots (left side)
  drawPhotoSlot(ctx, imgA, 48, 158, 185, 250, 'FOTO 1', t);
  drawPhotoSlot(ctx, imgB, 248, 158, 185, 250, 'FOTO 2', t);

  // Right data grid
  const rx = 472;
  const st = computeRelationshipStats(data.startDate, true);
  const fields = [
    ['PEMEGANG KARTU', `${String(data.partnerA || 'KAMU').toUpperCase()} & ${String(data.partnerB || 'PASANGAN').toUpperCase()}`],
    ['STATUS HUBUNGAN', String(data.status || 'PACARAN RESMI').toUpperCase()],
    ['TANGGAL MULAI', `${formatIdDate(data.startDate)}  (${st.valid ? st.summary : '-'})`],
    ['DITERBITKAN DI', String(data.city || 'KOTA KITA').toUpperCase()]
  ];

  let fy = 160;
  for (const [k, v] of fields) {
    ctx.textAlign = 'left';
    ctx.fillStyle = t.muted;
    ctx.font = '500 14px "JetBrains Mono", monospace';
    ctx.fillText(k, rx, fy);

    ctx.fillStyle = t.ink;
    ctx.font = '600 23px "Inter", sans-serif';
    ctx.fillText(v.slice(0, 32), rx, fy + 20);
    fy += 66;
  }

  // Circular Inked Stamp on bottom right
  ctx.save();
  ctx.translate(W - 135, 382);
  ctx.rotate(-0.18);
  ctx.strokeStyle = t.accent;
  ctx.fillStyle = t.accent;
  ctx.globalAlpha = 0.72;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, 58, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(0, 0, 48, 0, Math.PI * 2);
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '700 13px "JetBrains Mono", monospace';
  ctx.fillText('VERIFIED', 0, -14);
  ctx.font = '700 15px "JetBrains Mono", monospace';
  ctx.fillText(String(data.city || 'KITA').toUpperCase().slice(0, 9), 0, 4);
  ctx.font = '500 11px "JetBrains Mono", monospace';
  ctx.fillText('SEUMUR HIDUP', 0, 22);
  ctx.restore();

  // Bottom MRZ zone (authentic ICAO Doc 9303 style)
  ctx.fillStyle = t.mrzBg;
  ctx.fillRect(0, 492, W, H - 492);
  ctx.strokeStyle = t.accent;
  ctx.globalAlpha = 0.25;
  ctx.beginPath();
  ctx.moveTo(0, 492);
  ctx.lineTo(W, 492);
  ctx.stroke();
  ctx.globalAlpha = 1;

  const [mrz1, mrz2] = buildMrzLines(data);
  ctx.fillStyle = t.ink;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '600 32px "JetBrains Mono", monospace';
  ctx.fillText(mrz1, W / 2, 540);
  ctx.fillText(mrz2, W / 2, 588);

  ctx.restore();

  // Outer card rim
  ctx.save();
  roundRect(ctx, 1, 1, W - 2, H - 2, 34);
  ctx.strokeStyle = t.accent;
  ctx.globalAlpha = 0.45;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();

  return canvas;
}

export async function renderIdCardStoryCanvas(data) {
  const story = document.createElement('canvas');
  story.width = 1080;
  story.height = 1920;
  const ctx = story.getContext('2d');

  ctx.fillStyle = '#09090D';
  ctx.fillRect(0, 0, 1080, 1920);
  const glow = ctx.createRadialGradient(540, 950, 30, 540, 950, 820);
  glow.addColorStop(0, 'rgba(229, 169, 92, 0.16)');
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 1080, 1920);

  const card = await renderIdCardCanvas(data, { scale: 2 });
  const dw = 940;
  const dh = Math.round((card.height / card.width) * dw);

  ctx.save();
  ctx.translate(540, 960);
  ctx.rotate(-0.025);
  ctx.shadowColor = 'rgba(0,0,0,0.72)';
  ctx.shadowBlur = 58;
  ctx.shadowOffsetY = 26;
  ctx.drawImage(card, -dw / 2, -dh / 2, dw, dh);
  ctx.restore();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#F2EFE9';
  ctx.font = '500 34px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('PASPOR & ID PASANGAN', 540, 220);

  ctx.fillStyle = '#E5A95C';
  ctx.font = '500 18px "JetBrains Mono", monospace';
  ctx.fillText(`DAY BOOTH  ·  ${formatIdDate(getTodayIso())}`, 540, 1740);
  return story;
}
