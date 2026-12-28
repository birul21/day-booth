/**
 * Day Booth — Artefak #3: Tiket & Kupon Hubungan
 * Pure Canvas 2D Engine:
 *  - Punched semicircular ticket notches & perforated tear stub
 *  - Real Scratch-to-Reveal foil layer helper (destination-out erasing)
 *  - Stateless URL codec (#coupon=DBCPN1.) + WhatsApp claim message generator
 */

import { formatIdDate, getTodayIso } from './artefak-receipt.js';

export const COUPON_THEMES = [
  {
    id: 'cream',
    name: 'Cinema Cream',
    swatch: '#F3E9D8',
    bg: '#F3E9D8',
    stub: '#E6D6BA',
    ink: '#221A14',
    muted: '#6E5A47',
    accent: '#9E3426',
    border: '#3C2D20',
    foilA: '#C6B9A6',
    foilB: '#8E8272'
  },
  {
    id: 'amber',
    name: 'Amber Gold',
    swatch: '#E5A95C',
    bg: '#E5A95C',
    stub: '#CF8F3E',
    ink: '#17120C',
    muted: '#4B361F',
    accent: '#17120C',
    border: '#2B1F11',
    foilA: '#F5E7CE',
    foilB: '#B89B73'
  },
  {
    id: 'noir',
    name: 'Obsidian Noir',
    swatch: '#15151A',
    bg: '#15151A',
    stub: '#1E1E26',
    ink: '#F2EFE9',
    muted: '#9A968E',
    accent: '#E5A95C',
    border: '#4D4438',
    foilA: '#B8B8C2',
    foilB: '#70707C'
  },
  {
    id: 'rose',
    name: 'Vintage Rose',
    swatch: '#DFC5C0',
    bg: '#DFC5C0',
    stub: '#CEAEA7',
    ink: '#281718',
    muted: '#69474A',
    accent: '#822831',
    border: '#4C2E31',
    foilA: '#E5D3D0',
    foilB: '#A48583'
  }
];

export const COUPON_PRESETS = [
  {
    id: 'ngambek',
    label: 'Bebas Ngambek',
    title: 'BEBAS NGAMBEK 1×',
    desc: 'Satu kali kesempatan untuk langsung dimaafkan & diajak ngobrol baik-baik tanpa gengsi.'
  },
  {
    id: 'makan',
    label: 'Traktir Makan',
    title: 'TRAKTIR MAKAN FAVORIT',
    desc: 'Berlaku untuk seblak, kopi susu, ramen, atau apa pun yang lagi dipengenin hari ini.'
  },
  {
    id: 'film',
    label: 'Bebas Pilih Film',
    title: 'NOBAR BEBAS PILIH',
    desc: 'Pemegang tiket berhak menentukan film & camilan tanpa protes sepanjang malam.'
  },
  {
    id: 'peluk',
    label: 'Peluk 5 Menit',
    title: 'PELUKAN TANPA ALASAN',
    desc: 'Dapat ditukarkan kapan pun saat capek, kangen, atau lagi butuh ditemani.'
  },
  {
    id: 'jalan',
    label: 'Jalan Sore',
    title: 'RIDE & JAJAN SORE',
    desc: 'Satu sesi keliling sore berdua tanpa buru-buru sambil berburu jajanan pinggir jalan.'
  },
  {
    id: 'pijat',
    label: 'Pijat Pundak',
    title: 'PIJAT PUNDAK 15 MENIT',
    desc: 'Layanan spesial penghilang pegal selesai aktivitas panjang seharian.'
  }
];

export function createDefaultCouponData() {
  const p = COUPON_PRESETS[0];
  return {
    v: 1,
    serial: `DB-${String(Math.floor(1000 + Math.random() * 9000))}`,
    title: p.title,
    desc: p.desc,
    from: 'AKU',
    to: 'KAMU',
    validUntil: 'SELAMANYA',
    issuedDate: getTodayIso(),
    theme: 'cream',
    claimed: false,
    useScratch: false
  };
}

function getTheme(id) {
  return COUPON_THEMES.find((t) => t.id === id) || COUPON_THEMES[0];
}

export function buildTicketPath(ctx, w, h, stubX = 770, notchR = 24, sideR = 34) {
  ctx.beginPath();
  // Start top-left rounded corner
  ctx.moveTo(16, 0);
  // Top edge to tear notch
  ctx.lineTo(stubX - notchR, 0);
  ctx.arc(stubX, 0, notchR, Math.PI, 0, true);
  ctx.lineTo(w - 16, 0);
  ctx.quadraticCurveTo(w, 0, w, 16);
  // Right edge with punched hole
  ctx.lineTo(w, h / 2 - sideR);
  ctx.arc(w, h / 2, sideR, -Math.PI / 2, Math.PI / 2, true);
  ctx.lineTo(w, h - 16);
  ctx.quadraticCurveTo(w, h, w - 16, h);
  // Bottom edge to tear notch
  ctx.lineTo(stubX + notchR, h);
  ctx.arc(stubX, h, notchR, 0, Math.PI, true);
  ctx.lineTo(16, h);
  ctx.quadraticCurveTo(0, h, 0, h - 16);
  // Left edge with punched hole
  ctx.lineTo(0, h / 2 + sideR);
  ctx.arc(0, h / 2, sideR, Math.PI / 2, -Math.PI / 2, true);
  ctx.lineTo(0, 16);
  ctx.quadraticCurveTo(0, 0, 16, 0);
  ctx.closePath();
}

function wrapLines(ctx, text, maxW) {
  const words = String(text || '').split(/\s+/).filter(Boolean);
  if (!words.length) return [''];
  const out = [];
  let cur = words[0];
  for (let i = 1; i < words.length; i++) {
    const test = `${cur} ${words[i]}`;
    if (ctx.measureText(test).width <= maxW) cur = test;
    else {
      out.push(cur);
      cur = words[i];
    }
  }
  out.push(cur);
  return out;
}

export function renderCouponCanvas(data, opts = {}) {
  const scale = opts.scale || 1;
  const canvas = opts.canvas || document.createElement('canvas');
  const t = getTheme(data.theme);

  const W = 1080;
  const H = 480;
  const stubX = 770;
  canvas.width = Math.round(W * scale);
  canvas.height = Math.round(H * scale);
  const ctx = canvas.getContext('2d');
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.clearRect(0, 0, W, H);

  // Base ticket clip
  ctx.save();
  buildTicketPath(ctx, W, H, stubX, 24, 36);
  ctx.clip();

  ctx.fillStyle = t.bg;
  ctx.fillRect(0, 0, stubX, H);
  ctx.fillStyle = t.stub;
  ctx.fillRect(stubX, 0, W - stubX, H);

  // Paper grain speckles
  let seed = 4242;
  const rnd = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  ctx.fillStyle = t.ink;
  for (let i = 0; i < 650; i++) {
    ctx.globalAlpha = 0.015 + rnd() * 0.025;
    ctx.fillRect(rnd() * W, rnd() * H, 2, 2);
  }
  ctx.globalAlpha = 1;

  // Inner ornamental border on main ticket
  ctx.strokeStyle = t.border;
  ctx.globalAlpha = 0.48;
  ctx.lineWidth = 2;
  ctx.strokeRect(54, 28, stubX - 88, H - 56);
  ctx.lineWidth = 1;
  ctx.strokeRect(62, 36, stubX - 104, H - 72);
  ctx.globalAlpha = 1;

  // Perforated vertical tear line
  ctx.save();
  ctx.strokeStyle = t.border;
  ctx.globalAlpha = 0.6;
  ctx.lineWidth = 3;
  ctx.setLineDash([10, 10]);
  ctx.beginPath();
  ctx.moveTo(stubX, 32);
  ctx.lineTo(stubX, H - 32);
  ctx.stroke();
  ctx.restore();

  // Main Ticket Content
  const mainLeft = 90;
  const mainW = stubX - 150;

  ctx.fillStyle = t.accent;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.font = '600 18px "JetBrains Mono", monospace';
  ctx.fillText('DAY BOOTH  ·  KUPON RESMI HUBUNGAN', mainLeft, 58);

  ctx.fillStyle = t.ink;
  ctx.font = '600 54px "Cormorant Garamond", Georgia, serif';
  const titleLines = wrapLines(ctx, String(data.title || 'KUPON SPESIAL').toUpperCase(), mainW).slice(0, 2);
  let ty = 104;
  for (const ln of titleLines) {
    ctx.fillText(ln, mainLeft, ty);
    ty += 58;
  }

  ctx.fillStyle = t.muted;
  ctx.font = '400 22px "Inter", sans-serif';
  const descLines = wrapLines(ctx, data.desc || '', mainW).slice(0, 3);
  let dy = Math.max(ty + 16, 224);
  for (const ln of descLines) {
    ctx.fillText(ln, mainLeft, dy);
    dy += 31;
  }

  // Bottom metadata row
  ctx.fillStyle = t.muted;
  ctx.font = '500 15px "JetBrains Mono", monospace';
  ctx.fillText('DARI', mainLeft, 360);
  ctx.fillText('UNTUK', mainLeft + 210, 360);
  ctx.fillText('BERLAKU', mainLeft + 420, 360);

  ctx.fillStyle = t.ink;
  ctx.font = '700 22px "JetBrains Mono", monospace';
  ctx.fillText(String(data.from || 'AKU').toUpperCase().slice(0, 12), mainLeft, 384);
  ctx.fillText(String(data.to || 'KAMU').toUpperCase().slice(0, 12), mainLeft + 210, 384);
  ctx.fillText(String(data.validUntil || 'SELAMANYA').toUpperCase().slice(0, 12), mainLeft + 420, 384);

  // Right Stub (Rotated info + barcode lines)
  ctx.save();
  ctx.translate(stubX + (W - stubX) / 2 - 8, H / 2);
  ctx.rotate(-Math.PI / 2);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.fillStyle = t.muted;
  ctx.font = '500 16px "JetBrains Mono", monospace';
  ctx.fillText('ADMIT TWO · TIKET SAH', 0, -90);

  ctx.fillStyle = t.ink;
  ctx.font = '700 34px "JetBrains Mono", monospace';
  ctx.fillText(String(data.serial || 'DB-0001').toUpperCase(), 0, -48);

  // Decorative stub barcode bars
  let bx = -130;
  ctx.fillStyle = t.ink;
  for (let i = 0; i < 40; i++) {
    const bw = (i % 4 === 0 ? 5 : i % 2 === 0 ? 3 : 2);
    ctx.fillRect(bx, -6, bw, 58);
    bx += bw + (i % 3 === 0 ? 4 : 3);
    if (bx > 130) break;
  }

  ctx.fillStyle = t.accent;
  ctx.font = '600 15px "JetBrains Mono", monospace';
  ctx.fillText(formatIdDate(data.issuedDate), 0, 74);
  ctx.restore();

  // Claimed stamp overlay
  if (data.claimed) {
    ctx.save();
    ctx.translate(stubX - 180, 170);
    ctx.rotate(-0.2);
    ctx.strokeStyle = '#B82E26';
    ctx.fillStyle = '#B82E26';
    ctx.lineWidth = 6;
    ctx.globalAlpha = 0.85;
    ctx.strokeRect(-140, -42, 280, 84);
    ctx.lineWidth = 2;
    ctx.strokeRect(-130, -32, 260, 64);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '700 38px "JetBrains Mono", monospace';
    ctx.fillText('TERKLAIM', 0, 2);
    ctx.restore();
  }

  ctx.restore();

  // Outer crisp border
  ctx.save();
  buildTicketPath(ctx, W, H, stubX, 24, 36);
  ctx.strokeStyle = t.border;
  ctx.globalAlpha = 0.45;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();

  return canvas;
}

export function renderCouponStoryCanvas(data) {
  const story = document.createElement('canvas');
  story.width = 1080;
  story.height = 1920;
  const ctx = story.getContext('2d');

  ctx.fillStyle = '#0D0D10';
  ctx.fillRect(0, 0, 1080, 1920);
  const glow = ctx.createRadialGradient(540, 940, 40, 540, 940, 760);
  glow.addColorStop(0, 'rgba(229, 169, 92, 0.16)');
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 1080, 1920);

  const ticket = renderCouponCanvas(data, { scale: 2 });
  const dw = 960;
  const dh = Math.round((ticket.height / ticket.width) * dw);

  ctx.save();
  ctx.translate(540, 960);
  ctx.rotate(-0.04);
  ctx.shadowColor = 'rgba(0,0,0,0.68)';
  ctx.shadowBlur = 55;
  ctx.shadowOffsetY = 24;
  ctx.drawImage(ticket, -dw / 2, -dh / 2, dw, dh);
  ctx.restore();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#F2EFE9';
  ctx.font = '500 34px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('TIKET & KUPON HUBUNGAN', 540, 220);

  ctx.fillStyle = '#E5A95C';
  ctx.font = '500 20px "JetBrains Mono", monospace';
  ctx.fillText(`SERI ${String(data.serial || 'DB-0001').toUpperCase()}  ·  DAY BOOTH`, 540, 1740);

  return story;
}

export function drawScratchFoil(canvas, themeId) {
  const t = getTheme(themeId);
  const W = 1080;
  const H = 480;
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  ctx.globalCompositeOperation = 'source-over';
  ctx.clearRect(0, 0, W, H);

  ctx.save();
  buildTicketPath(ctx, W, H, 770, 24, 36);
  ctx.clip();

  const grad = ctx.createLinearGradient(0, 0, W, H);
  grad.addColorStop(0, t.foilA);
  grad.addColorStop(0.5, t.foilB);
  grad.addColorStop(1, t.foilA);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // Diagonal metallic sheen stripes
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 14;
  for (let x = -H; x < W + H; x += 48) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + H * 0.55, H);
    ctx.stroke();
  }

  ctx.fillStyle = 'rgba(18, 16, 14, 0.72)';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '700 32px "JetBrains Mono", monospace';
  ctx.fillText('GOSOK UNTUK BUKA KUPON', W / 2, H / 2 - 16);
  ctx.font = '500 20px "JetBrains Mono", monospace';
  ctx.fillText('GESER JARI / CURSOR DI LAYAR INI', W / 2, H / 2 + 28);
  ctx.restore();
}

/* ---------- URL Hash Codec (#coupon=DBCPN1.) ---------- */

const CPN_PREFIX = 'DBCPN1.';

function b64uEnc(bytes) {
  let s = '';
  for (let i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function b64uDec(b64u) {
  const clean = b64u.replace(/-/g, '+').replace(/_/g, '/');
  const pad = clean.length % 4;
  const bin = atob(pad ? clean + '='.repeat(4 - pad) : clean);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

export function encodeCouponToken(data) {
  const compact = {
    v: 1,
    s: data.serial,
    t: data.title,
    d: data.desc,
    f: data.from,
    o: data.to,
    vu: data.validUntil,
    id: data.issuedDate,
    th: data.theme,
    cl: data.claimed ? 1 : 0
  };
  return CPN_PREFIX + b64uEnc(new TextEncoder().encode(JSON.stringify(compact)));
}

export function decodeCouponToken(raw) {
  const text = String(raw || '').trim();
  const m = text.match(/[#&?]coupon=([A-Za-z0-9._-]+)/);
  const token = m ? m[1] : (text.startsWith(CPN_PREFIX) ? text : '');
  if (!token || !token.startsWith(CPN_PREFIX)) return null;

  const c = JSON.parse(new TextDecoder().decode(b64uDec(token.slice(CPN_PREFIX.length))));
  if (!c || typeof c !== 'object') return null;

  const base = createDefaultCouponData();
  return {
    ...base,
    serial: String(c.s ?? base.serial).slice(0, 16),
    title: String(c.t ?? base.title).slice(0, 60),
    desc: String(c.d ?? '').slice(0, 180),
    from: String(c.f ?? 'AKU').slice(0, 20),
    to: String(c.o ?? 'KAMU').slice(0, 20),
    validUntil: String(c.vu ?? 'SELAMANYA').slice(0, 20),
    issuedDate: String(c.id ?? base.issuedDate),
    theme: COUPON_THEMES.some((x) => x.id === c.th) ? c.th : 'cream',
    claimed: c.cl === 1,
    useScratch: true
  };
}
