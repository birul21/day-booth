/**
 * Day Booth — Struk Kenangan (Love Receipt) Canvas 2D Engine
 * Pure client-side module:
 *  - Procedural serrated sawtooth paper, fold crease, thermal roller grain
 *  - Authentic Floyd-Steinberg halftone dithering for thermal photo printing
 *  - Real scannable Code-39 barcode encoder (zero external libraries)
 *  - Timezone-safe relationship stats & Indonesian currency/amount parser
 */

export const RECEIPT_THEMES = [
  {
    id: 'thermal',
    name: 'Thermal White',
    swatch: '#F6F5F0',
    paper: '#F6F5F0',
    paperAlt: '#EBE9E1',
    ink: '#17171B',
    muted: '#5D5B55',
    rule: '#2B2B32',
    accent: '#17171B',
    stamp: '#B42A22',
    ditherInk: '#151519',
    invertPhoto: false,
    storyBg: '#121216',
    storyText: '#F2EFE9',
    storyMuted: '#9B968D'
  },
  {
    id: 'ivory',
    name: 'Cream Café',
    swatch: '#F2E8D5',
    paper: '#F2E8D5',
    paperAlt: '#E5D8BF',
    ink: '#2A2017',
    muted: '#6D5B49',
    rule: '#493829',
    accent: '#8B3E1C',
    stamp: '#9C2D22',
    ditherInk: '#2B2016',
    invertPhoto: false,
    storyBg: '#1B1510',
    storyText: '#F5EDE0',
    storyMuted: '#AE9A84'
  },
  {
    id: 'kraft',
    name: 'Kraft Vintage',
    swatch: '#C9A87D',
    paper: '#C9A87D',
    paperAlt: '#B8956A',
    ink: '#21170F',
    muted: '#4B3A2A',
    rule: '#392A1E',
    accent: '#21170F',
    stamp: '#7A1D19',
    ditherInk: '#1F150E',
    invertPhoto: false,
    storyBg: '#19130E',
    storyText: '#F1E6D6',
    storyMuted: '#B29B80'
  },
  {
    id: 'dark',
    name: 'Darkroom Noir',
    swatch: '#141419',
    paper: '#141419',
    paperAlt: '#1C1C23',
    ink: '#F2EFE9',
    muted: '#9A958B',
    rule: '#4A4640',
    accent: '#E5A95C',
    stamp: '#E5A95C',
    ditherInk: '#EAE5DC',
    invertPhoto: true,
    storyBg: '#09090C',
    storyText: '#F2EFE9',
    storyMuted: '#8E8B84'
  }
];

export const RECEIPT_STAMPS = [
  { id: 'none', name: 'Tanpa' },
  { id: 'lunas', name: 'LUNAS' },
  { id: 'sah', name: 'SAH BERDUA' },
  { id: 'favorit', name: 'FAVORIT' },
  { id: 'secret', name: 'TOP SECRET' },
  { id: 'limited', name: 'LIMITED ED.' }
];

export const RECEIPT_PRESETS = [
  {
    id: 'gemes',
    name: 'Pacaran Gemes',
    storeName: 'TOKO KENANGAN BERDUA',
    tagline: 'Cab. Hati Paling Nyaman · No. 01',
    cashier: 'TAKDIR',
    footerNote: 'Terima kasih sudah memilih pulang ke orang yang sama. Barang yang sudah jatuh cinta tidak dapat ditukar atau dikembalikan.',
    items: [
      { qty: '99', name: 'Sabar nunggu balasan pas sibuk', value: 'GRATIS' },
      { qty: '12', name: 'Debat lucu "mau makan terserah"', value: 'Rp 0' },
      { qty: '48', name: 'Deep talk tengah malam sampai ngantuk', value: 'TAK TERNILAI' },
      { qty: '1', name: 'Foto bareng tanpa pose kaku', value: '15k' },
      { qty: '∞', name: 'Dengerin cerita random tiap hari', value: 'BONUS' }
    ]
  },
  {
    id: 'ldr',
    name: 'Pejuang LDR',
    storeName: 'OUTLET RINDU JARAK JAUH',
    tagline: 'Buka 24 Jam · Beda Kota Satu Tujuan',
    cashier: 'SINYAL KUAT',
    footerNote: 'Simpan struk ini sampai hari ketemu tiba. Jarak cuma jeda, bukan alasan untuk pergi.',
    items: [
      { qty: '∞', name: 'Kangen diam-diam pas sore', value: 'GRATIS' },
      { qty: '30', name: 'Sleep call sampai baterai 3%', value: 'TAK TERNILAI' },
      { qty: '14', name: 'Screenshot VC muka ngantuk', value: 'Rp 0' },
      { qty: '1', name: 'Kiriman makanan kejutan ke kost', value: '35k' },
      { qty: '1', name: 'Pelukan pas akhirnya ketemu', value: 'PENDING' }
    ]
  },
  {
    id: 'kuliner',
    name: 'Kopi & Seblak',
    storeName: 'WARUNG KENCAN MURAH',
    tagline: 'Spesialis Jajan Sore & Pulang Malam',
    cashier: 'KASIR CINTA',
    footerNote: 'Harga bisa berubah sesuai mood. Kalau lapar jangan langsung ngambek, pesan makan dulu.',
    items: [
      { qty: '2', name: 'Es kopi susu gula aren', value: '36k' },
      { qty: '1', name: 'Seblak level 3 (katanya ga pedes)', value: '18k' },
      { qty: '1', name: 'Gorengan pinggir jalan anget', value: '10k' },
      { qty: '2', name: 'Muternya lama cari parkir', value: 'GRATIS' },
      { qty: '1', name: 'Pulang boncengan ketawa terus', value: 'TAK TERNILAI' }
    ]
  },
  {
    id: 'anniv',
    name: 'Anniversary',
    storeName: 'ARSIP HARI JADIAN',
    tagline: 'Edisi Spesial · Perjalanan Berdua',
    cashier: 'SEMESTA',
    footerNote: 'Terima kasih sudah bertahan sejauh ini, belajar saling mengerti, dan memilih tumbuh bersama.',
    items: [
      { qty: '1', name: 'Berhasil melewati ego masing-masing', value: 'TAK TERNILAI' },
      { qty: '365', name: 'Hari penuh tawa & cerita baru', value: 'BONUS' },
      { qty: '1', name: 'Maaf tulus tanpa gengsi', value: 'GRATIS' },
      { qty: '1', name: 'Pelukan di hari spesial ini', value: 'LUNAS' },
      { qty: '∞', name: 'Rencana masa depan bareng', value: 'RESERVED' }
    ]
  }
];

export function getReceiptTheme(id) {
  return RECEIPT_THEMES.find((t) => t.id === id) || RECEIPT_THEMES[0];
}

export function getTodayIso() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function createDefaultReceiptData() {
  const preset = RECEIPT_PRESETS[0];
  const d = new Date();
  d.setMonth(d.getMonth() - 6);
  const startIso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

  return {
    v: 1,
    storeName: preset.storeName,
    tagline: preset.tagline,
    partnerA: 'KAMU',
    partnerB: 'PASANGAN',
    startDate: startIso,
    inclusiveDays: true,
    receiptNo: `DB-${String(Math.floor(1000 + Math.random() * 9000))}`,
    barcodeText: 'DAYBOOTH-LOVE',
    cashier: preset.cashier,
    paymentMethod: 'SETIA & SABAR',
    totalOverride: '',
    footerNote: preset.footerNote,
    theme: 'thermal',
    stamp: 'lunas',
    showCrease: true,
    showBarcode: true,
    showStats: true,
    photoSrc: null,
    photoMode: 'dither', // 'dither' | 'gray' | 'off'
    photoContrast: 15,
    items: preset.items.map((it) => ({ ...it }))
  };
}

/* ---------- 1. Kalkulator Tanggal Hubungan (Timezone-Safe WIB) ---------- */

function parseLocalDate(isoStr) {
  const m = String(isoStr || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return null;
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const d = Number(m[3]);
  if (mo < 1 || mo > 12 || d < 1 || d > 31) return null;
  return new Date(y, mo - 1, d, 0, 0, 0, 0);
}

function daysInMonth(year, monthZeroIndexed) {
  return new Date(year, monthZeroIndexed + 1, 0).getDate();
}

export function formatIdDate(isoStr) {
  const dt = parseLocalDate(isoStr);
  if (!dt) return '-';
  const months = ['JAN', 'FEB', 'MAR', 'APR', 'MEI', 'JUN', 'JUL', 'AGU', 'SEP', 'OKT', 'NOV', 'DES'];
  return `${String(dt.getDate()).padStart(2, '0')} ${months[dt.getMonth()]} ${dt.getFullYear()}`;
}

export function computeRelationshipStats(startDateStr, inclusive = true) {
  const start = parseLocalDate(startDateStr);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);

  if (!start) {
    return {
      valid: false,
      totalDays: 0,
      summary: 'Tanggal belum diisi',
      subSummary: ''
    };
  }

  const diffMs = today.getTime() - start.getTime();
  const rawDays = Math.floor(diffMs / 86400000);

  if (rawDays < 0) {
    const wait = Math.abs(rawDays);
    return {
      valid: true,
      isFuture: true,
      totalDays: wait,
      years: 0,
      months: 0,
      days: wait,
      summary: `H-${wait} HARI LAGI`,
      subSummary: `Menuju ${formatIdDate(startDateStr)}`,
      hoursText: `${(wait * 24).toLocaleString('id-ID')} jam lagi`
    };
  }

  let years = today.getFullYear() - start.getFullYear();
  let months = today.getMonth() - start.getMonth();
  let days = today.getDate() - start.getDate();

  if (days < 0) {
    months--;
    const prevMonth = (today.getMonth() - 1 + 12) % 12;
    const prevYear = prevMonth === 11 ? today.getFullYear() - 1 : today.getFullYear();
    days += daysInMonth(prevYear, prevMonth);
  }
  if (months < 0) {
    years--;
    months += 12;
  }

  const totalDays = rawDays + (inclusive ? 1 : 0);

  // Hitung mensiversary berikutnya (clamp tanggal 29-31 ke akhir bulan)
  let nmYear = today.getFullYear();
  let nmMonth = today.getMonth();
  const anchorDay = start.getDate();
  let targetDay = Math.min(anchorDay, daysInMonth(nmYear, nmMonth));
  let nextMensiv = new Date(nmYear, nmMonth, targetDay);
  if (nextMensiv.getTime() <= today.getTime()) {
    nmMonth++;
    if (nmMonth > 11) {
      nmMonth = 0;
      nmYear++;
    }
    targetDay = Math.min(anchorDay, daysInMonth(nmYear, nmMonth));
    nextMensiv = new Date(nmYear, nmMonth, targetDay);
  }
  const daysToMensiv = Math.round((nextMensiv.getTime() - today.getTime()) / 86400000);
  const totalMonthsNext = (nextMensiv.getFullYear() - start.getFullYear()) * 12 + (nextMensiv.getMonth() - start.getMonth());
  const nextLabel = totalMonthsNext % 12 === 0 && totalMonthsNext > 0
    ? `ANNIV KE-${totalMonthsNext / 12}`
    : `MENSIV KE-${totalMonthsNext}`;

  const parts = [];
  if (years > 0) parts.push(`${years} THN`);
  if (months > 0) parts.push(`${months} BLN`);
  parts.push(`${days} HARI`);

  return {
    valid: true,
    isFuture: false,
    totalDays,
    years,
    months,
    days,
    hoursText: `≈ ${(totalDays * 24).toLocaleString('id-ID')} JAM`,
    summary: `${totalDays.toLocaleString('id-ID')} HARI BERSAMA`,
    breakdown: parts.join(' · '),
    subSummary: `${nextLabel} DALAM ${daysToMensiv} HARI`
  };
}

/* ---------- 2. Parser Harga & Total Otomatis (Support "15k", "Rp 25.000", "∞") ---------- */

export function parseItemAmount(rawVal) {
  const s = String(rawVal ?? '').trim();
  if (!s) return { numeric: 0, isNumeric: false, priceless: false, display: 'GRATIS' };

  const low = s.toLowerCase();
  if (low.includes('∞') || low.includes('tak ter') || low.includes('priceless')) {
    return { numeric: 0, isNumeric: false, priceless: true, display: s.toUpperCase() };
  }

  const kMatch = low.match(/^(?:rp\.?\s*)?(\d+(?:[.,]\d+)?)\s*k$/i);
  if (kMatch) {
    const num = Math.round(parseFloat(kMatch[1].replace(',', '.')) * 1000);
    return {
      numeric: num,
      isNumeric: true,
      priceless: false,
      display: `Rp ${num.toLocaleString('id-ID')}`
    };
  }

  const plainMatch = low.match(/^(?:rp\.?\s*)?([\d.]+)$/);
  if (plainMatch) {
    const num = parseInt(plainMatch[1].replace(/\./g, ''), 10);
    if (Number.isFinite(num)) {
      return {
        numeric: num,
        isNumeric: true,
        priceless: false,
        display: `Rp ${num.toLocaleString('id-ID')}`
      };
    }
  }

  return { numeric: 0, isNumeric: false, priceless: false, display: s.toUpperCase() };
}

export function calculateReceiptTotal(items, totalOverride = '') {
  let subtotal = 0;
  let hasPriceless = false;

  for (const it of items || []) {
    const parsed = parseItemAmount(it.value);
    if (parsed.priceless) hasPriceless = true;
    if (parsed.isNumeric && parsed.numeric > 0) {
      const qNum = parseFloat(String(it.qty || '1').replace(',', '.'));
      const mult = Number.isFinite(qNum) && qNum > 0 ? qNum : 1;
      subtotal += Math.round(parsed.numeric * mult);
    }
  }

  const override = String(totalOverride || '').trim();
  if (override) {
    return { subtotal, hasPriceless, display: override.toUpperCase() };
  }
  if (subtotal > 0 && hasPriceless) {
    return { subtotal, hasPriceless, display: `Rp ${subtotal.toLocaleString('id-ID')} + ∞` };
  }
  if (subtotal > 0) {
    return { subtotal, hasPriceless, display: `Rp ${subtotal.toLocaleString('id-ID')}` };
  }
  return { subtotal: 0, hasPriceless: true, display: 'TAK TERHINGGA' };
}

/* ---------- 3. Encoder Barcode Code-39 Asli (Scannable, Pure JS) ---------- */

const C39_BARS = [
  '10001', '01001', '11000', '00101', '10100',
  '01100', '00011', '10010', '01010', '00110'
];
const C39_CHARS = [
  '1', '2', '3', '4', '5', '6', '7', '8', '9', '0',
  'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J',
  'K', 'L', 'M', 'N', 'O', 'P', 'Q', 'R', 'S', 'T',
  'U', 'V', 'W', 'X', 'Y', 'Z', '-', '.', ' ', '*'
];
const C39_SPACES = ['0100', '0010', '0001', '1000'];

function getCode39Pattern(ch) {
  const idx = C39_CHARS.indexOf(ch);
  if (idx === -1) return null;
  const bars = C39_BARS[idx % 10];
  const spaces = C39_SPACES[Math.floor(idx / 10)];
  let out = '';
  for (let i = 0; i < 5; i++) {
    out += bars[i];
    if (i < 4) out += spaces[i];
  }
  return out;
}

export function sanitizeCode39(raw) {
  const cleaned = String(raw || 'DAYBOOTH')
    .toUpperCase()
    .replace(/[^0-9A-Z\-.\s]/g, '-')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 16);
  return cleaned || 'DAYBOOTH';
}

function drawCode39Barcode(ctx, rawText, centerX, topY, maxWidth, barHeight, inkColor) {
  const payload = sanitizeCode39(rawText);
  const encoded = `*${payload}*`;
  const ratio = 2.5;
  const quietUnits = 10;

  // Hitung lebar total dalam satuan modul sempit
  let totalUnits = quietUnits * 2;
  const patterns = [];
  for (let i = 0; i < encoded.length; i++) {
    const p = getCode39Pattern(encoded[i]);
    if (!p) continue;
    patterns.push(p);
    for (let j = 0; j < p.length; j++) {
      totalUnits += p[j] === '1' ? ratio : 1;
    }
    if (i < encoded.length - 1) totalUnits += 1; // inter-character narrow space
  }

  const unitW = Math.min(3.4, maxWidth / totalUnits);
  const drawnW = totalUnits * unitW;
  let cursorX = centerX - drawnW / 2 + quietUnits * unitW;

  ctx.save();
  ctx.fillStyle = inkColor;
  for (let i = 0; i < patterns.length; i++) {
    const p = patterns[i];
    for (let j = 0; j < p.length; j++) {
      const w = (p[j] === '1' ? ratio : 1) * unitW;
      if (j % 2 === 0) {
        ctx.fillRect(cursorX, topY, Math.max(0.9, w), barHeight);
      }
      cursorX += w;
    }
    cursorX += unitW; // gap
  }
  ctx.restore();

  return payload;
}

/* ---------- 4. Foto Thermal Halftone (Floyd-Steinberg Dithering) ---------- */

function hexToRgb(hex) {
  const clean = String(hex).replace('#', '');
  return {
    r: parseInt(clean.slice(0, 2), 16) || 0,
    g: parseInt(clean.slice(2, 4), 16) || 0,
    b: parseInt(clean.slice(4, 6), 16) || 0
  };
}

function loadImg(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    if (/^https?:\/\//i.test(src)) img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function buildThermalPhotoCanvas(img, targetW, targetH, theme, mode, contrastPct = 15) {
  const c = document.createElement('canvas');
  c.width = targetW;
  c.height = targetH;
  const ctx = c.getContext('2d', { willReadFrequently: true });

  // Cover crop
  const iw = img.naturalWidth || img.width;
  const ih = img.naturalHeight || img.height;
  const scale = Math.max(targetW / iw, targetH / ih);
  const sw = iw * scale;
  const sh = ih * scale;
  ctx.drawImage(img, (targetW - sw) / 2, (targetH - sh) / 2, sw, sh);

  const imgData = ctx.getImageData(0, 0, targetW, targetH);
  const d = imgData.data;
  const lum = new Float32Array(targetW * targetH);
  const cFactor = 1 + (Number(contrastPct) || 0) / 100;

  for (let i = 0, p = 0; i < lum.length; i++, p += 4) {
    let v = 0.299 * d[p] + 0.587 * d[p + 1] + 0.114 * d[p + 2];
    v = (v - 128) * cFactor + 128;
    lum[i] = v < 0 ? 0 : v > 255 ? 255 : v;
  }

  const inkRgb = hexToRgb(theme.ditherInk);
  const paperRgb = hexToRgb(theme.paper);

  if (mode === 'gray') {
    for (let i = 0, p = 0; i < lum.length; i++, p += 4) {
      const t = theme.invertPhoto ? lum[i] / 255 : 1 - lum[i] / 255;
      d[p] = Math.round(paperRgb.r + (inkRgb.r - paperRgb.r) * t);
      d[p + 1] = Math.round(paperRgb.g + (inkRgb.g - paperRgb.g) * t);
      d[p + 2] = Math.round(paperRgb.b + (inkRgb.b - paperRgb.b) * t);
      d[p + 3] = 255;
    }
    ctx.putImageData(imgData, 0, 0);
    return c;
  }

  // Floyd-Steinberg error diffusion dithering
  for (let y = 0; y < targetH; y++) {
    for (let x = 0; x < targetW; x++) {
      const idx = y * targetW + x;
      const oldVal = lum[idx];
      const newVal = oldVal < 128 ? 0 : 255;
      const err = oldVal - newVal;
      lum[idx] = newVal;

      if (x + 1 < targetW) lum[idx + 1] += (err * 7) / 16;
      if (y + 1 < targetH) {
        if (x - 1 >= 0) lum[idx + targetW - 1] += (err * 3) / 16;
        lum[idx + targetW] += (err * 5) / 16;
        if (x + 1 < targetW) lum[idx + targetW + 1] += (err * 1) / 16;
      }

      const p = idx * 4;
      const isInk = theme.invertPhoto ? newVal === 255 : newVal === 0;
      if (isInk) {
        d[p] = inkRgb.r;
        d[p + 1] = inkRgb.g;
        d[p + 2] = inkRgb.b;
        d[p + 3] = 242;
      } else {
        d[p] = paperRgb.r;
        d[p + 1] = paperRgb.g;
        d[p + 2] = paperRgb.b;
        d[p + 3] = 255;
      }
    }
  }
  ctx.putImageData(imgData, 0, 0);
  return c;
}

/* ---------- 5. Helper Wrapping & Sawtooth Paper ---------- */

function wrapTextLines(ctx, text, maxWidth) {
  const words = String(text || '').split(/\s+/).filter(Boolean);
  if (!words.length) return [''];
  const lines = [];
  let line = words[0];

  for (let i = 1; i < words.length; i++) {
    const test = `${line} ${words[i]}`;
    if (ctx.measureText(test).width <= maxWidth) {
      line = test;
    } else {
      lines.push(line);
      line = words[i];
    }
  }
  lines.push(line);
  return lines;
}

function buildSawtoothPath(ctx, x, y, w, h, toothW = 20, toothH = 12) {
  const count = Math.max(8, Math.round(w / toothW));
  const step = w / count;

  ctx.beginPath();
  // Tepi atas (gerigi)
  ctx.moveTo(x, y + toothH);
  for (let i = 0; i < count; i++) {
    const mx = x + (i + 0.5) * step;
    const ex = x + (i + 1) * step;
    ctx.lineTo(mx, y);
    ctx.lineTo(ex, y + toothH);
  }
  // Tepi kanan
  ctx.lineTo(x + w, y + h - toothH);
  // Tepi bawah (gerigi)
  for (let i = count - 1; i >= 0; i--) {
    const mx = x + (i + 0.5) * step;
    const ex = x + i * step;
    ctx.lineTo(mx, y + h);
    ctx.lineTo(ex, y + h - toothH);
  }
  // Tutup tepi kiri
  ctx.closePath();
}

function drawDashedRule(ctx, x, y, w, color) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.6;
  ctx.globalAlpha = 0.55;
  ctx.setLineDash([7, 6]);
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + w, y);
  ctx.stroke();
  ctx.restore();
}

function drawPaperTexture(ctx, x, y, w, h, theme, showCrease) {
  // Subtle gradient depth
  const grad = ctx.createLinearGradient(x, y, x + w, y + h);
  grad.addColorStop(0, theme.paper);
  grad.addColorStop(0.52, theme.paperAlt);
  grad.addColorStop(1, theme.paper);
  ctx.fillStyle = grad;
  ctx.fillRect(x, y, w, h);

  // Faint roller horizontal streaks & speckles (deterministik agar tidak kedip)
  ctx.save();
  let seed = 1337;
  const rnd = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  ctx.fillStyle = theme.ink;
  const dots = Math.min(900, Math.round((w * h) / 760));
  for (let i = 0; i < dots; i++) {
    ctx.globalAlpha = 0.015 + rnd() * 0.025;
    const dx = x + rnd() * w;
    const dy = y + rnd() * h;
    ctx.fillRect(dx, dy, 1.5, 1.5);
  }
  for (let i = 0; i < 16; i++) {
    ctx.globalAlpha = 0.02;
    const sy = y + rnd() * h;
    ctx.fillRect(x, sy, w, 1);
  }

  // Crease / lipatan kertas tengah
  if (showCrease) {
    const cy1 = y + h * 0.36;
    const cy2 = y + h * 0.68;
    [cy1, cy2].forEach((cy) => {
      const cGrad = ctx.createLinearGradient(0, cy - 12, 0, cy + 12);
      cGrad.addColorStop(0, 'rgba(0,0,0,0)');
      cGrad.addColorStop(0.45, theme.invertPhoto ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.045)');
      cGrad.addColorStop(0.55, theme.invertPhoto ? 'rgba(0,0,0,0.22)' : 'rgba(255,255,255,0.22)');
      cGrad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalAlpha = 1;
      ctx.fillStyle = cGrad;
      ctx.fillRect(x, cy - 12, w, 24);
    });
  }
  ctx.restore();
}

function drawReceiptStamp(ctx, stampId, cx, cy, theme) {
  if (!stampId || stampId === 'none') return;
  const labelMap = {
    lunas: 'LUNAS ♥',
    sah: 'SAH BERDUA',
    favorit: 'FAVORIT',
    secret: 'TOP SECRET',
    limited: 'LIMITED ED.'
  };
  const label = labelMap[stampId];
  if (!label) return;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.18);
  ctx.globalAlpha = 0.72;
  ctx.strokeStyle = theme.stamp;
  ctx.fillStyle = theme.stamp;
  ctx.lineWidth = 3.2;

  ctx.font = '700 22px "JetBrains Mono", monospace';
  const tw = ctx.measureText(label).width;
  const bw = Math.max(150, tw + 34);
  const bh = 46;

  ctx.strokeRect(-bw / 2, -bh / 2, bw, bh);
  ctx.lineWidth = 1.2;
  ctx.strokeRect(-bw / 2 + 5, -bh / 2 + 5, bw - 10, bh - 10);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 0, 1);
  ctx.restore();
}

/* ---------- 6. Main Renderer (Struk HD & Story 9:16) ---------- */

export async function renderReceiptCanvas(data, opts = {}) {
  const scale = opts.scale || 1;
  const targetCanvas = opts.canvas || document.createElement('canvas');
  const theme = getReceiptTheme(data.theme);
  const mono = '"JetBrains Mono", monospace';

  const W = 720;
  const paperX = 24;
  const paperW = W - paperX * 2; // 672
  const padX = 46;
  const innerX = paperX + padX;
  const innerW = paperW - padX * 2; // 580
  const toothH = 14;
  const topPad = 48;

  // Siapkan pengukuran teks menggunakan scratch context
  const mCanvas = document.createElement('canvas');
  const mCtx = mCanvas.getContext('2d');

  const items = Array.isArray(data.items) && data.items.length > 0
    ? data.items
    : [{ qty: '1', name: 'Kenangan pertama', value: 'GRATIS' }];

  const showPhoto = Boolean(data.photoSrc && data.photoMode && data.photoMode !== 'off');
  const photoW = innerW - 40;
  const photoH = 300;
  let loadedImg = null;
  if (showPhoto) {
    try {
      loadedImg = await loadImg(data.photoSrc);
    } catch {
      loadedImg = null;
    }
  }

  // Hitung tinggi konten secara dinamis (zero cut-off!)
  let y = topPad;
  // Store Header
  mCtx.font = `700 30px ${mono}`;
  const storeLines = wrapTextLines(mCtx, (data.storeName || 'TOKO KENANGAN').toUpperCase(), innerW);
  y += storeLines.length * 36 + 8;

  mCtx.font = `400 17px ${mono}`;
  const tagLines = wrapTextLines(mCtx, data.tagline || '', innerW);
  y += (data.tagline ? tagLines.length * 24 : 0) + 22;

  // Rule + Meta (Order, Date, Pair, Cashier)
  y += 22;
  y += 4 * 26 + 10;

  // Optional Stats box
  const stats = computeRelationshipStats(data.startDate, data.inclusiveDays !== false);
  if (data.showStats && stats.valid) {
    y += 16 + 76 + 16;
  }

  // Optional Thermal Photo
  if (loadedImg) {
    y += 12 + photoH + 28 + 14;
  }

  // Items Header
  y += 20 + 28 + 16;

  // Measured Items
  mCtx.font = `500 19px ${mono}`;
  const nameMaxW = innerW - 228;
  const measuredItems = items.map((it) => {
    const amt = parseItemAmount(it.value);
    const nameLines = wrapTextLines(mCtx, String(it.name || '').trim() || '-', nameMaxW);
    return {
      qty: String(it.qty || '1').slice(0, 4),
      nameLines,
      valueText: amt.display
    };
  });

  for (const mi of measuredItems) {
    y += Math.max(1, mi.nameLines.length) * 26 + 12;
  }

  // Totals block
  y += 18 + 30 + 38 + 26 + 24;

  // Footer note
  mCtx.font = `400 16px ${mono}`;
  const footLines = wrapTextLines(mCtx, data.footerNote || '', innerW - 18);
  y += (data.footerNote ? footLines.length * 23 + 16 : 0);

  // Barcode
  if (data.showBarcode !== false) {
    y += 22 + 78 + 26 + 16;
  }

  // Bottom stamp & tagline
  y += 32 + 44;
  const totalH = Math.ceil(y);

  // Set ukuran kanvas final
  targetCanvas.width = Math.round(W * scale);
  targetCanvas.height = Math.round(totalH * scale);
  const ctx = targetCanvas.getContext('2d');
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.clearRect(0, 0, W, totalH);

  // Gambar kertas bergerigi
  ctx.save();
  buildSawtoothPath(ctx, paperX, 0, paperW, totalH, 20, toothH);
  ctx.clip();
  drawPaperTexture(ctx, paperX, 0, paperW, totalH, theme, data.showCrease !== false);
  ctx.restore();

  // Outline sangat tipis agar tepi putih tegas saat dicetak
  ctx.save();
  buildSawtoothPath(ctx, paperX, 0, paperW, totalH, 20, toothH);
  ctx.strokeStyle = theme.invertPhoto ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.08)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();

  // --- Draw Content ---
  let cy = topPad;
  const cx = W / 2;

  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillStyle = theme.ink;
  ctx.font = `700 30px ${mono}`;
  for (const ln of storeLines) {
    ctx.fillText(ln, cx, cy);
    cy += 36;
  }
  cy += 6;

  if (data.tagline) {
    ctx.fillStyle = theme.muted;
    ctx.font = `400 17px ${mono}`;
    for (const ln of tagLines) {
      ctx.fillText(ln, cx, cy);
      cy += 24;
    }
  }
  cy += 20;

  drawDashedRule(ctx, innerX, cy, innerW, theme.rule);
  cy += 20;

  // Metadata rows
  const now = new Date();
  const cetakStr = `${String(now.getDate()).padStart(2, '0')}/${String(now.getMonth() + 1).padStart(2, '0')}/${now.getFullYear()} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  const pairStr = `${(data.partnerA || 'KAMU').toUpperCase()} & ${(data.partnerB || 'PASANGAN').toUpperCase()}`;

  const metaRows = [
    ['NO. STRUK', (data.receiptNo || 'DB-0001').toUpperCase()],
    ['TGL CETAK', cetakStr],
    ['PASANGAN', pairStr],
    ['KASIR', (data.cashier || 'TAKDIR').toUpperCase()]
  ];

  ctx.font = `400 17px ${mono}`;
  for (const [k, v] of metaRows) {
    ctx.textAlign = 'left';
    ctx.fillStyle = theme.muted;
    ctx.fillText(k, innerX, cy);
    ctx.textAlign = 'right';
    ctx.fillStyle = theme.ink;
    ctx.fillText(v.slice(0, 26), innerX + innerW, cy);
    cy += 26;
  }
  cy += 10;

  // Live Relationship Counter Box
  if (data.showStats && stats.valid) {
    cy += 8;
    ctx.save();
    ctx.strokeStyle = theme.rule;
    ctx.lineWidth = 1.5;
    ctx.globalAlpha = 0.65;
    ctx.strokeRect(innerX, cy, innerW, 74);
    ctx.restore();

    ctx.textAlign = 'center';
    ctx.fillStyle = theme.ink;
    ctx.font = `700 21px ${mono}`;
    ctx.fillText(stats.summary, cx, cy + 14);

    ctx.fillStyle = theme.muted;
    ctx.font = `400 14px ${mono}`;
    const line2 = stats.isFuture
      ? `${stats.subSummary}  ·  ${stats.hoursText}`
      : `${stats.breakdown}  ·  ${stats.subSummary}`;
    ctx.fillText(line2.slice(0, 48), cx, cy + 44);
    cy += 74 + 18;
  }

  // Optional Halftone Thermal Photo
  if (loadedImg) {
    cy += 8;
    const ditherW = 240;
    const ditherH = Math.round((photoH / photoW) * ditherW);
    const thermalCanvas = buildThermalPhotoCanvas(
      loadedImg,
      ditherW,
      ditherH,
      theme,
      data.photoMode === 'gray' ? 'gray' : 'dither',
      data.photoContrast ?? 15
    );
    const px = Math.round(cx - photoW / 2);
    ctx.save();
    ctx.imageSmoothingEnabled = data.photoMode === 'gray';
    ctx.drawImage(thermalCanvas, px, cy, photoW, photoH);
    ctx.strokeStyle = theme.rule;
    ctx.lineWidth = 1.5;
    ctx.globalAlpha = 0.55;
    ctx.strokeRect(px, cy, photoW, photoH);
    ctx.restore();

    cy += photoH + 8;
    ctx.textAlign = 'center';
    ctx.fillStyle = theme.muted;
    ctx.font = `400 13px ${mono}`;
    ctx.fillText(
      data.photoMode === 'gray' ? 'MONO ARCHIVE PRINT' : 'THERMAL HALFTONE · 203 DPI',
      cx,
      cy
    );
    cy += 30;
  }

  drawDashedRule(ctx, innerX, cy, innerW, theme.rule);
  cy += 18;

  // Table header
  ctx.font = `700 16px ${mono}`;
  ctx.fillStyle = theme.muted;
  ctx.textAlign = 'left';
  ctx.fillText('QTY', innerX, cy);
  ctx.fillText('ITEM KENANGAN', innerX + 58, cy);
  ctx.textAlign = 'right';
  ctx.fillText('HARGA', innerX + innerW, cy);
  cy += 26;
  drawDashedRule(ctx, innerX, cy, innerW, theme.rule);
  cy += 16;

  // Line items
  ctx.font = `500 19px ${mono}`;
  for (const mi of measuredItems) {
    ctx.textAlign = 'left';
    ctx.fillStyle = theme.ink;
    ctx.fillText(mi.qty, innerX, cy);
    for (let i = 0; i < mi.nameLines.length; i++) {
      ctx.fillText(mi.nameLines[i], innerX + 58, cy + i * 26);
    }
    ctx.textAlign = 'right';
    ctx.fillText(mi.valueText.slice(0, 16), innerX + innerW, cy);
    cy += Math.max(1, mi.nameLines.length) * 26 + 12;
  }

  drawDashedRule(ctx, innerX, cy, innerW, theme.rule);
  cy += 20;

  // Totals
  const totalInfo = calculateReceiptTotal(items, data.totalOverride);
  ctx.font = `400 17px ${mono}`;
  ctx.fillStyle = theme.muted;
  ctx.textAlign = 'left';
  ctx.fillText(`TOTAL ITEM (${items.length})`, innerX, cy);
  ctx.textAlign = 'right';
  ctx.fillText(formatIdDate(data.startDate), innerX + innerW, cy);
  cy += 30;

  ctx.font = `700 26px ${mono}`;
  ctx.fillStyle = theme.accent;
  ctx.textAlign = 'left';
  ctx.fillText('TOTAL', innerX, cy);
  ctx.textAlign = 'right';
  ctx.fillText(totalInfo.display.slice(0, 20), innerX + innerW, cy);
  cy += 38;

  ctx.font = `400 16px ${mono}`;
  ctx.fillStyle = theme.muted;
  ctx.textAlign = 'left';
  ctx.fillText('PEMBAYARAN', innerX, cy);
  ctx.textAlign = 'right';
  ctx.fillStyle = theme.ink;
  ctx.fillText((data.paymentMethod || 'SETIA & SABAR').toUpperCase().slice(0, 24), innerX + innerW, cy);
  cy += 28;

  // Stamp overlay (di area kanan bawah total agar dramatis namun teks tetap terbaca)
  drawReceiptStamp(ctx, data.stamp, innerX + innerW - 110, cy - 64, theme);

  drawDashedRule(ctx, innerX, cy, innerW, theme.rule);
  cy += 22;

  // Footer note
  if (data.footerNote) {
    ctx.textAlign = 'center';
    ctx.fillStyle = theme.muted;
    ctx.font = `400 16px ${mono}`;
    for (const ln of footLines) {
      ctx.fillText(ln, cx, cy);
      cy += 23;
    }
    cy += 12;
  }

  // Scannable Code-39 Barcode
  if (data.showBarcode !== false) {
    cy += 12;
    const printedCode = drawCode39Barcode(
      ctx,
      data.barcodeText || data.receiptNo || 'DAYBOOTH',
      cx,
      cy,
      innerW - 24,
      74,
      theme.ink
    );
    cy += 82;
    ctx.textAlign = 'center';
    ctx.fillStyle = theme.ink;
    ctx.font = `500 15px ${mono}`;
    ctx.fillText(`*${printedCode}*`, cx, cy);
    cy += 28;
  }

  ctx.textAlign = 'center';
  ctx.fillStyle = theme.muted;
  ctx.font = `500 13px ${mono}`;
  ctx.fillText('DICETAK OLEH DAY BOOTH · STUDIO ARTEFAK', cx, cy + 4);

  return targetCanvas;
}

export async function renderReceiptStoryCanvas(data) {
  const story = document.createElement('canvas');
  story.width = 1080;
  story.height = 1920;
  const ctx = story.getContext('2d');
  const theme = getReceiptTheme(data.theme);

  ctx.fillStyle = theme.storyBg;
  ctx.fillRect(0, 0, 1080, 1920);

  // Subtle ambient glow
  const glow = ctx.createRadialGradient(540, 820, 40, 540, 820, 920);
  glow.addColorStop(0, 'rgba(229, 169, 92, 0.14)');
  glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 1080, 1920);

  const receipt = await renderReceiptCanvas(data, { scale: 2 });
  const maxW = 820;
  const maxH = 1520;
  const ratio = Math.min(maxW / receipt.width, maxH / receipt.height);
  const dw = Math.round(receipt.width * ratio);
  const dh = Math.round(receipt.height * ratio);

  ctx.save();
  ctx.translate(540, 945);
  ctx.rotate(-0.022);
  ctx.shadowColor = 'rgba(0, 0, 0, 0.65)';
  ctx.shadowBlur = 64;
  ctx.shadowOffsetY = 26;
  ctx.drawImage(receipt, -dw / 2, -dh / 2, dw, dh);
  ctx.restore();

  ctx.textAlign = 'center';
  ctx.fillStyle = theme.storyText;
  ctx.font = '500 26px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('STRUK KENANGAN BERDUA', 540, 105);

  ctx.fillStyle = theme.storyMuted;
  ctx.font = '400 18px "JetBrains Mono", monospace';
  ctx.fillText(`DAY BOOTH  ·  ${formatIdDate(getTodayIso())}`, 540, 1835);

  return story;
}

/* ---------- 7. URL Hash Codec (#receipt=DBREC1.) ---------- */

const REC_PREFIX = 'DBREC1.';

function bytesToB64u(bytes) {
  let s = '';
  for (let i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function b64uToBytes(b64u) {
  const clean = b64u.replace(/-/g, '+').replace(/_/g, '/');
  const pad = clean.length % 4;
  const bin = atob(pad ? clean + '='.repeat(4 - pad) : clean);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

export function encodeReceiptToken(data) {
  // Foto base64 tidak dimasukkan ke URL agar link tetap pendek & aman untuk WA/DM
  const compact = {
    v: 1,
    sn: data.storeName,
    tg: data.tagline,
    a: data.partnerA,
    b: data.partnerB,
    sd: data.startDate,
    inc: data.inclusiveDays !== false ? 1 : 0,
    no: data.receiptNo,
    bc: data.barcodeText,
    cs: data.cashier,
    pm: data.paymentMethod,
    to: data.totalOverride,
    fn: data.footerNote,
    th: data.theme,
    st: data.stamp,
    cr: data.showCrease !== false ? 1 : 0,
    sb: data.showBarcode !== false ? 1 : 0,
    ss: data.showStats !== false ? 1 : 0,
    it: (data.items || []).slice(0, 15).map((x) => [x.qty, x.name, x.value])
  };
  const bytes = new TextEncoder().encode(JSON.stringify(compact));
  return REC_PREFIX + bytesToB64u(bytes);
}

export function decodeReceiptToken(raw) {
  const text = String(raw || '').trim();
  const hMatch = text.match(/[#&?]receipt=([A-Za-z0-9._-]+)/);
  const token = hMatch ? hMatch[1] : (text.startsWith(REC_PREFIX) ? text : '');
  if (!token || !token.startsWith(REC_PREFIX)) return null;

  const jsonStr = new TextDecoder().decode(b64uToBytes(token.slice(REC_PREFIX.length)));
  const c = JSON.parse(jsonStr);
  if (!c || typeof c !== 'object') return null;

  const base = createDefaultReceiptData();
  return {
    ...base,
    storeName: String(c.sn ?? base.storeName).slice(0, 48),
    tagline: String(c.tg ?? '').slice(0, 64),
    partnerA: String(c.a ?? 'KAMU').slice(0, 20),
    partnerB: String(c.b ?? 'PASANGAN').slice(0, 20),
    startDate: String(c.sd ?? base.startDate),
    inclusiveDays: c.inc !== 0,
    receiptNo: String(c.no ?? base.receiptNo).slice(0, 18),
    barcodeText: String(c.bc ?? base.barcodeText).slice(0, 16),
    cashier: String(c.cs ?? base.cashier).slice(0, 22),
    paymentMethod: String(c.pm ?? base.paymentMethod).slice(0, 28),
    totalOverride: String(c.to ?? '').slice(0, 24),
    footerNote: String(c.fn ?? '').slice(0, 220),
    theme: RECEIPT_THEMES.some((t) => t.id === c.th) ? c.th : 'thermal',
    stamp: RECEIPT_STAMPS.some((s) => s.id === c.st) ? c.st : 'lunas',
    showCrease: c.cr !== 0,
    showBarcode: c.sb !== 0,
    showStats: c.ss !== 0,
    photoSrc: null,
    items: Array.isArray(c.it) && c.it.length > 0
      ? c.it.map((row) => ({
          qty: String(row[0] ?? '1').slice(0, 4),
          name: String(row[1] ?? '').slice(0, 80),
          value: String(row[2] ?? '').slice(0, 20)
        }))
      : base.items
  };
}
