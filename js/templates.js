/**
 * Day Booth v1.0 — Katalog 10 Preset Template & Cap Analog (Canvas 2D Vector)
 * Semua dimensi dihitung proporsional terhadap lebar kanvas (W) agar tajam
 * dari preview thumbnail hingga cetak 4R 300 DPI.
 */

export const TEMPLATES = [
  {
    id: 'filmstrip',
    name: 'Filmstrip 35mm',
    code: '35MM',
    note: 'Lubang sprocket kiri-kanan & nomor frame.',
    isDark: true,
    bg: '#121215',
    text: '#F2EFE9',
    muted: '#9A968E',
    accent: '#E5A95C',
    defaultInk: '#F2EFE9',
    swatch: 'linear-gradient(135deg, #101013 0%, #1d1d22 100%)',
    metrics: { padX: 0.14, padTop: 0.065, padBottom: 0.155, gap: 0.036, photoRadius: 0.012 }
  },
  {
    id: 'polaroid',
    name: 'Polaroid Classic',
    code: 'PLR',
    note: 'Kertas krem instan dengan margin bawah lebar.',
    isDark: false,
    bg: '#F6F2EA',
    text: '#1C1B19',
    muted: '#777268',
    accent: '#2B2825',
    defaultInk: '#1C1B19',
    swatch: 'linear-gradient(180deg, #faf7f2 0%, #ede6da 100%)',
    metrics: { padX: 0.068, padTop: 0.068, padBottom: 0.245, gap: 0.032, photoRadius: 0.008 }
  },
  {
    id: 'editorial',
    name: 'Editorial Mag',
    code: 'EDT',
    note: 'Header serif majalah & garis arsip bersih.',
    isDark: false,
    bg: '#F5F3EE',
    text: '#161618',
    muted: '#6D6A63',
    accent: '#9E7B47',
    defaultInk: '#161618',
    swatch: 'linear-gradient(180deg, #f8f6f2 0%, #ebe7de 100%)',
    metrics: { padX: 0.072, padTop: 0.14, padBottom: 0.155, gap: 0.034, photoRadius: 0 }
  },
  {
    id: 'receipt',
    name: 'Thermal Receipt',
    code: 'RCP',
    note: 'Struk kasir bergerigi, jam cetak & barcode.',
    isDark: false,
    bg: '#F7F5EF',
    text: '#1E1F1D',
    muted: '#666862',
    accent: '#1E1F1D',
    defaultInk: '#1E1F1D',
    swatch: 'repeating-linear-gradient(180deg, #f8f6f0 0px, #f8f6f0 10px, #ece9e0 11px)',
    metrics: { padX: 0.07, padTop: 0.145, padBottom: 0.275, gap: 0.032, photoRadius: 0 }
  },
  {
    id: 'newspaper',
    name: 'Koran Vintage',
    code: 'NWS',
    note: 'Kertas berita klasik dengan masthead kolom.',
    isDark: false,
    bg: '#EAE2D2',
    text: '#1D1B17',
    muted: '#5E584E',
    accent: '#7A2E26',
    defaultInk: '#1D1B17',
    swatch: 'linear-gradient(160deg, #efe8da 0%, #dfd4bf 100%)',
    metrics: { padX: 0.068, padTop: 0.148, padBottom: 0.158, gap: 0.032, photoRadius: 0 }
  },
  {
    id: 'y2k',
    name: 'Y2K Chrome',
    code: 'Y2K',
    note: 'Metalik silver, grid tipis & bintang retro.',
    isDark: false,
    bg: '#CFD6E0',
    text: '#171C26',
    muted: '#4B566B',
    accent: '#3F6EA8',
    defaultInk: '#171C26',
    swatch: 'linear-gradient(135deg, #e9edf4 0%, #9faabe 48%, #f2f5fa 100%)',
    metrics: { padX: 0.068, padTop: 0.11, padBottom: 0.165, gap: 0.03, photoRadius: 0.032 }
  },
  {
    id: 'lovenote',
    name: 'Cute Love Note',
    code: 'LVN',
    note: 'Sudut membulat, hati kecil & selotip washi.',
    isDark: false,
    bg: '#FBF0ED',
    text: '#472D2B',
    muted: '#8D6966',
    accent: '#C96973',
    defaultInk: '#472D2B',
    swatch: 'linear-gradient(135deg, #fdf5f3 0%, #f5dfd9 100%)',
    metrics: { padX: 0.072, padTop: 0.095, padBottom: 0.19, gap: 0.038, photoRadius: 0.048 }
  },
  {
    id: 'ticket',
    name: 'Cinema Ticket',
    code: 'TKT',
    note: 'Sobekan perforasi tiket & kode kursi.',
    isDark: false,
    bg: '#EFE4CE',
    text: '#2F1F1B',
    muted: '#6E564E',
    accent: '#9E342D',
    defaultInk: '#2F1F1B',
    swatch: 'linear-gradient(180deg, #f3e9d6 0%, #e4d4b7 100%)',
    metrics: { padX: 0.088, padTop: 0.118, padBottom: 0.215, gap: 0.03, photoRadius: 0.01 }
  },
  {
    id: 'diner',
    name: 'Checkered Diner',
    code: 'DNR',
    note: 'Bingkai kotak-kotak monokrom ala retro.',
    isDark: false,
    bg: '#F4F1EA',
    text: '#161618',
    muted: '#5F5B54',
    accent: '#C43B34',
    defaultInk: '#161618',
    swatch: 'conic-gradient(#17171a 90deg, #f4f1ea 90deg 180deg, #17171a 180deg 270deg, #f4f1ea 270deg) 0 0 / 16px 16px',
    metrics: { padX: 0.098, padTop: 0.125, padBottom: 0.18, gap: 0.03, photoRadius: 0.008 }
  },
  {
    id: 'contact',
    name: 'Contact Sheet',
    code: 'CNT',
    note: 'Lembar cetak kontak gelap & crop marks.',
    isDark: true,
    bg: '#0E0E10',
    text: '#F2EFE9',
    muted: '#8F8B82',
    accent: '#E5A95C',
    defaultInk: '#E5A95C',
    swatch: 'linear-gradient(180deg, #141418 0%, #09090b 100%)',
    metrics: { padX: 0.074, padTop: 0.105, padBottom: 0.155, gap: 0.048, photoRadius: 0 }
  }
];

export const ANALOG_STAMPS = [
  { id: 'none', name: 'Tanpa Cap' },
  { id: 'heart', name: 'Hati ♥' },
  { id: 'star', name: 'Bintang ✦' },
  { id: 'approved', name: 'Cap OK' },
  { id: 'roll', name: 'Roll 35mm' },
  { id: 'tape', name: 'Selotip' }
];

const DEFAULT_METRICS = {
  padX: 0.055,
  padTop: 0.045,
  padBottom: 0.16,
  gap: 0.028,
  photoRadius: 0
};

export function getTemplate(id) {
  if (!id || id === 'none') return null;
  return TEMPLATES.find((t) => t.id === id) || null;
}

export function getTemplateLayoutOverrides(id) {
  const tpl = getTemplate(id);
  return tpl ? { ...DEFAULT_METRICS, ...tpl.metrics } : { ...DEFAULT_METRICS };
}

/* ---------- Utility Geometri & Seed Deterministik ---------- */

function hashString(str) {
  let h = 2166136261;
  const s = String(str || 'daybooth');
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function makeRng(seedInput) {
  let a = hashString(seedInput) || 1234567;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function roundRectPath(ctx, x, y, w, h, r) {
  const rad = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

function normalizeMeta(template, meta = {}) {
  const now = new Date();
  const yy = String(now.getFullYear()).slice(-2);
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const hh = String(now.getHours()).padStart(2, '0');
  const min = String(now.getMinutes()).padStart(2, '0');

  return {
    caption: String(meta.caption || 'DAY BOOTH').trim().slice(0, 28) || 'DAY BOOTH',
    dateStr: meta.dateStr || `'${yy} ${mm} ${dd}`,
    fullDate: meta.fullDate || `${dd}/${mm}/${now.getFullYear()}`,
    timeStr: meta.timeStr || `${hh}:${min}`,
    filmCode: String(meta.filmCode || 'NAT').toUpperCase(),
    filmName: String(meta.filmName || 'Portra 400'),
    rollNo: String(meta.rollNo || '042'),
    layout: String(meta.layout || '4'),
    totalSlots: Number(meta.totalSlots) || 4,
    paperBg: meta.paperBg || template?.bg || '#F2EFE9',
    textColor: meta.textColor || template?.text || '#17171A',
    mutedColor: meta.mutedColor || template?.muted || '#6E6B64',
    transparentCutouts: meta.transparentCutouts !== false
  };
}

/**
 * Membangun path kontur luar strip (untuk gerigi struk & sobekan tiket).
 */
export function buildTemplateShapePath(ctx, template, W, H) {
  if (!template) {
    ctx.beginPath();
    ctx.rect(0, 0, W, H);
    ctx.closePath();
    return;
  }

  if (template.id === 'receipt') {
    const toothH = W * 0.018;
    const count = 24;
    const step = W / count;

    ctx.beginPath();
    ctx.moveTo(0, toothH);
    for (let i = 0; i < count; i++) {
      ctx.lineTo(i * step + step / 2, 0);
      ctx.lineTo((i + 1) * step, toothH);
    }
    ctx.lineTo(W, H - toothH);
    for (let i = count; i > 0; i--) {
      ctx.lineTo(i * step - step / 2, H);
      ctx.lineTo((i - 1) * step, H - toothH);
    }
    ctx.closePath();
    return;
  }

  if (template.id === 'ticket') {
    const r = W * 0.036;
    const ny1 = W * 0.098;
    const ny2 = H - W * 0.195;

    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(W, 0);
    ctx.lineTo(W, ny1 - r);
    ctx.arc(W, ny1, r, -Math.PI / 2, Math.PI / 2, true);
    ctx.lineTo(W, ny2 - r);
    ctx.arc(W, ny2, r, -Math.PI / 2, Math.PI / 2, true);
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.lineTo(0, ny2 + r);
    ctx.arc(0, ny2, r, Math.PI / 2, -Math.PI / 2, true);
    ctx.lineTo(0, ny1 + r);
    ctx.arc(0, ny1, r, Math.PI / 2, -Math.PI / 2, true);
    ctx.closePath();
    return;
  }

  if (template.id === 'y2k' || template.id === 'lovenote') {
    roundRectPath(ctx, 0, 0, W, H, W * 0.022);
    return;
  }

  ctx.beginPath();
  ctx.rect(0, 0, W, H);
  ctx.closePath();
}

/* ---------- Helper Elemen Vektor ---------- */

function drawBarcode(ctx, x, y, w, h, seed, color) {
  const rng = makeRng(seed);
  ctx.save();
  ctx.fillStyle = color;
  let cx = x;
  const endX = x + w;
  while (cx < endX) {
    const barW = Math.max(1.2, (rng() < 0.35 ? 0.011 : rng() < 0.72 ? 0.006 : 0.016) * w);
    const gapW = Math.max(1.0, (rng() < 0.4 ? 0.006 : 0.012) * w);
    if (cx + barW <= endX) {
      ctx.fillRect(cx, y, barW, h);
    }
    cx += barW + gapW;
  }
  ctx.restore();
}

function drawFourPointStar(ctx, cx, cy, r, fill, stroke = null) {
  ctx.save();
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const rad = i % 2 === 0 ? r : r * 0.24;
    const angle = (i * Math.PI) / 4;
    const px = cx + Math.cos(angle) * rad;
    const py = cy + Math.sin(angle) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = Math.max(0.8, r * 0.08);
    ctx.stroke();
  }
  ctx.restore();
}

function drawHeartShape(ctx, cx, cy, size, color) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, size * 0.32);
  ctx.bezierCurveTo(-size * 0.55, -size * 0.05, -size * 0.62, -size * 0.62, 0, -size * 0.24);
  ctx.bezierCurveTo(size * 0.62, -size * 0.62, size * 0.55, -size * 0.05, 0, size * 0.32);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawWashiTape(ctx, cx, cy, w, h, angleRad, color) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angleRad);
  ctx.fillStyle = color;

  const teeth = 5;
  const step = h / teeth;
  ctx.beginPath();
  ctx.moveTo(-w / 2, -h / 2);
  ctx.lineTo(w / 2, -h / 2);
  for (let i = 0; i < teeth; i++) {
    ctx.lineTo(w / 2 - (i % 2 === 0 ? w * 0.035 : 0), -h / 2 + (i + 0.5) * step);
    ctx.lineTo(w / 2, -h / 2 + (i + 1) * step);
  }
  ctx.lineTo(-w / 2, h / 2);
  for (let i = teeth; i > 0; i--) {
    ctx.lineTo(-w / 2 + (i % 2 === 0 ? w * 0.035 : 0), -h / 2 + (i - 0.5) * step);
    ctx.lineTo(-w / 2, -h / 2 + (i - 1) * step);
  }
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = 'rgba(255,255,255,0.28)';
  ctx.lineWidth = Math.max(0.6, h * 0.04);
  ctx.stroke();
  ctx.restore();
}

function drawDashedRule(ctx, x1, x2, y, color, widthPx) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(1, widthPx);
  ctx.setLineDash([widthPx * 3.8, widthPx * 2.8]);
  ctx.beginPath();
  ctx.moveTo(x1, y);
  ctx.lineTo(x2, y);
  ctx.stroke();
  ctx.restore();
}

function drawPaperSpeckles(ctx, W, H, seed, count, lightTone = true) {
  const rng = makeRng(seed);
  ctx.save();
  for (let i = 0; i < count; i++) {
    const px = rng() * W;
    const py = rng() * H;
    const sz = Math.max(0.8, rng() * W * 0.004);
    const alpha = 0.03 + rng() * 0.06;
    ctx.fillStyle = lightTone
      ? `rgba(60, 48, 32, ${alpha})`
      : `rgba(255, 248, 232, ${alpha * 0.7})`;
    ctx.fillRect(px, py, sz, sz);
  }
  ctx.restore();
}

/* ---------- 1. Latar Belakang & Header Template ---------- */

export function drawTemplateBase(ctx, template, W, H, meta = {}) {
  if (!template) return;
  const m = normalizeMeta(template, meta);

  ctx.save();
  buildTemplateShapePath(ctx, template, W, H);
  ctx.clip();

  // Fill background dasar
  if (template.id === 'y2k') {
    const g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, '#E8ECF2');
    g.addColorStop(0.28, '#BDC6D4');
    g.addColorStop(0.55, '#F3F6FA');
    g.addColorStop(0.78, '#9DA8BA');
    g.addColorStop(1, '#DCE2EC');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  } else {
    ctx.fillStyle = template.bg;
    ctx.fillRect(0, 0, W, H);
  }

  switch (template.id) {
    case 'filmstrip': {
      // Jalur emulsion tepi kiri-kanan
      const stripW = W * 0.115;
      ctx.fillStyle = '#0D0D10';
      ctx.fillRect(0, 0, stripW, H);
      ctx.fillRect(W - stripW, 0, stripW, H);

      ctx.strokeStyle = 'rgba(229, 169, 92, 0.22)';
      ctx.lineWidth = Math.max(1, W * 0.002);
      ctx.beginPath();
      ctx.moveTo(stripW, 0);
      ctx.lineTo(stripW, H);
      ctx.moveTo(W - stripW, 0);
      ctx.lineTo(W - stripW, H);
      ctx.stroke();

      // Lubang sprocket 35mm kiri & kanan
      const holeW = W * 0.052;
      const holeH = W * 0.068;
      const holeStep = W * 0.118;
      const leftX = (stripW - holeW) / 2;
      const rightX = W - stripW + (stripW - holeW) / 2;
      const startY = W * 0.04;

      const holes = [];
      for (let hy = startY; hy + holeH < H - W * 0.03; hy += holeStep) {
        holes.push({ x: leftX, y: hy });
        holes.push({ x: rightX, y: hy });
      }

      if (m.transparentCutouts) {
        ctx.save();
        ctx.globalCompositeOperation = 'destination-out';
        holes.forEach(({ x, y }) => {
          roundRectPath(ctx, x, y, holeW, holeH, W * 0.012);
          ctx.fill();
        });
        ctx.restore();
      } else {
        ctx.fillStyle = '#060608';
        holes.forEach(({ x, y }) => {
          roundRectPath(ctx, x, y, holeW, holeH, W * 0.012);
          ctx.fill();
        });
      }

      // Bevel tipis di sekeliling lubang agar terbaca di latar gelap
      ctx.strokeStyle = 'rgba(242, 239, 233, 0.18)';
      ctx.lineWidth = Math.max(0.8, W * 0.0018);
      holes.forEach(({ x, y }) => {
        roundRectPath(ctx, x, y, holeW, holeH, W * 0.012);
        ctx.stroke();
      });

      // Header kode film halus di atas
      ctx.fillStyle = 'rgba(229, 169, 92, 0.78)';
      ctx.font = `500 ${Math.round(W * 0.022)}px "JetBrains Mono", monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`SAFETY FILM  ·  ${m.filmCode} 400`, W / 2, W * 0.034);
      break;
    }

    case 'polaroid': {
      // Vignette tepi kertas instan yang lembut
      const g = ctx.createRadialGradient(W / 2, H * 0.45, W * 0.25, W / 2, H * 0.5, H * 0.72);
      g.addColorStop(0, 'rgba(255,255,255,0.22)');
      g.addColorStop(1, 'rgba(130,115,92,0.08)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      drawPaperSpeckles(ctx, W, H, 'polaroid', 120, true);

      // Bingkai garis tipis luar
      ctx.strokeStyle = 'rgba(28,27,25,0.08)';
      ctx.lineWidth = Math.max(1, W * 0.003);
      ctx.strokeRect(W * 0.0015, W * 0.0015, W - W * 0.003, H - W * 0.003);
      break;
    }

    case 'editorial': {
      const padX = W * 0.072;
      ctx.fillStyle = template.muted;
      ctx.font = `500 ${Math.round(W * 0.019)}px "JetBrains Mono", monospace`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(`ED. 01 · ${m.filmCode}`, padX, W * 0.042);

      ctx.textAlign = 'right';
      ctx.fillText(m.fullDate, W - padX, W * 0.042);

      ctx.strokeStyle = 'rgba(22,22,24,0.28)';
      ctx.lineWidth = Math.max(0.8, W * 0.002);
      ctx.beginPath();
      ctx.moveTo(padX, W * 0.06);
      ctx.lineTo(W - padX, W * 0.06);
      ctx.stroke();

      ctx.fillStyle = template.text;
      ctx.font = `italic 500 ${Math.round(W * 0.066)}px "Cormorant Garamond", Georgia, serif`;
      ctx.textAlign = 'center';
      ctx.fillText('Day Booth', W / 2, W * 0.095);

      ctx.strokeStyle = 'rgba(22,22,24,0.85)';
      ctx.lineWidth = Math.max(1, W * 0.0025);
      ctx.beginPath();
      ctx.moveTo(padX, W * 0.125);
      ctx.lineTo(W - padX, W * 0.125);
      ctx.stroke();
      break;
    }

    case 'receipt': {
      drawPaperSpeckles(ctx, W, H, 'receipt', 160, true);
      const padX = W * 0.07;

      ctx.fillStyle = template.text;
      ctx.font = `600 ${Math.round(W * 0.04)}px "JetBrains Mono", monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('DAY BOOTH', W / 2, W * 0.056);

      ctx.fillStyle = template.muted;
      ctx.font = `400 ${Math.round(W * 0.019)}px "JetBrains Mono", monospace`;
      ctx.fillText('ANALOG DIGITAL DARKROOM', W / 2, W * 0.084);

      drawDashedRule(ctx, padX, W - padX, W * 0.104, 'rgba(30,31,29,0.45)', W * 0.0022);

      ctx.textAlign = 'left';
      ctx.fillText(`ORD #${m.rollNo}`, padX, W * 0.124);
      ctx.textAlign = 'right';
      ctx.fillText(`${m.fullDate} ${m.timeStr}`, W - padX, W * 0.124);
      break;
    }

    case 'newspaper': {
      drawPaperSpeckles(ctx, W, H, 'newsprint', 240, true);
      const padX = W * 0.068;

      ctx.strokeStyle = template.text;
      ctx.lineWidth = Math.max(1.2, W * 0.004);
      ctx.beginPath();
      ctx.moveTo(padX, W * 0.032);
      ctx.lineTo(W - padX, W * 0.032);
      ctx.stroke();

      ctx.fillStyle = template.text;
      ctx.font = `600 ${Math.round(W * 0.068)}px "Cormorant Garamond", Georgia, serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('THE DAY TIMES', W / 2, W * 0.072);

      ctx.lineWidth = Math.max(0.8, W * 0.002);
      ctx.beginPath();
      ctx.moveTo(padX, W * 0.104);
      ctx.lineTo(W - padX, W * 0.104);
      ctx.moveTo(padX, W * 0.13);
      ctx.lineTo(W - padX, W * 0.13);
      ctx.stroke();

      ctx.fillStyle = template.muted;
      ctx.font = `500 ${Math.round(W * 0.018)}px "JetBrains Mono", monospace`;
      ctx.textAlign = 'left';
      ctx.fillText(`VOL. 01 · ${m.filmCode}`, padX, W * 0.117);
      ctx.textAlign = 'right';
      ctx.fillText(m.fullDate, W - padX, W * 0.117);
      break;
    }

    case 'y2k': {
      // Grid teknis halus
      ctx.strokeStyle = 'rgba(255,255,255,0.4)';
      ctx.lineWidth = Math.max(0.7, W * 0.0016);
      const gridStep = W * 0.06;
      for (let gx = 0; gx < W; gx += gridStep) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, H);
        ctx.stroke();
      }
      for (let gy = 0; gy < H; gy += gridStep) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(W, gy);
        ctx.stroke();
      }

      // Garis chrome luar
      ctx.strokeStyle = 'rgba(255,255,255,0.85)';
      ctx.lineWidth = Math.max(2, W * 0.012);
      roundRectPath(ctx, W * 0.006, W * 0.006, W - W * 0.012, H - W * 0.012, W * 0.02);
      ctx.stroke();

      // Pill badge atas
      const pillW = W * 0.48;
      const pillH = W * 0.056;
      const pillX = (W - pillW) / 2;
      const pillY = W * 0.032;
      ctx.fillStyle = '#171C26';
      roundRectPath(ctx, pillX, pillY, pillW, pillH, pillH / 2);
      ctx.fill();

      ctx.fillStyle = '#F2F5FA';
      ctx.font = `500 ${Math.round(W * 0.024)}px "JetBrains Mono", monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('DAYBOOTH.2K ●', W / 2, pillY + pillH / 2);

      // Bintang retro chrome kiri & kanan
      drawFourPointStar(ctx, W * 0.14, W * 0.06, W * 0.036, '#FFFFFF', '#4B566B');
      drawFourPointStar(ctx, W * 0.86, W * 0.06, W * 0.03, '#FFFFFF', '#4B566B');
      break;
    }

    case 'lovenote': {
      drawPaperSpeckles(ctx, W, H, 'lovenote', 90, true);
      // Garis tepi surat manis
      ctx.strokeStyle = 'rgba(201, 105, 115, 0.35)';
      ctx.lineWidth = Math.max(1, W * 0.0028);
      roundRectPath(ctx, W * 0.028, W * 0.028, W - W * 0.056, H - W * 0.056, W * 0.024);
      ctx.stroke();

      drawHeartShape(ctx, W * 0.18, W * 0.056, W * 0.028, '#C96973');
      drawHeartShape(ctx, W * 0.82, W * 0.056, W * 0.028, '#C96973');

      ctx.fillStyle = template.accent;
      ctx.font = `italic 500 ${Math.round(W * 0.044)}px "Cormorant Garamond", Georgia, serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('little memories', W / 2, W * 0.056);
      break;
    }

    case 'ticket': {
      drawPaperSpeckles(ctx, W, H, 'ticket', 180, true);
      const inset = W * 0.048;

      ctx.strokeStyle = 'rgba(47,31,27,0.55)';
      ctx.lineWidth = Math.max(1, W * 0.0028);
      ctx.strokeRect(inset, inset * 0.65, W - inset * 2, H - inset * 1.3);

      // Garis perforasi atas & bawah sejajar sobekan
      drawDashedRule(ctx, W * 0.05, W * 0.95, W * 0.098, 'rgba(47,31,27,0.45)', W * 0.0022);
      drawDashedRule(ctx, W * 0.05, W * 0.95, H - W * 0.195, 'rgba(47,31,27,0.45)', W * 0.0022);

      ctx.fillStyle = template.accent;
      ctx.font = `600 ${Math.round(W * 0.026)}px "JetBrains Mono", monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('★  ADMIT ONE · CINEMA  ★', W / 2, W * 0.062);
      break;
    }

    case 'diner': {
      // Motif papan catur monokrom di pinggir
      const sq = W * 0.045;
      const cols = Math.ceil(W / sq);
      const rows = Math.ceil(H / sq);
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          ctx.fillStyle = (r + c) % 2 === 0 ? '#161618' : '#F4F1EA';
          ctx.fillRect(c * sq, r * sq, sq + 0.5, sq + 0.5);
        }
      }

      // Mat dalam polos krem agar foto & teks bersih terbaca
      const borderX = W * 0.068;
      const borderY = W * 0.058;
      ctx.fillStyle = '#F4F1EA';
      ctx.fillRect(borderX, borderY, W - borderX * 2, H - borderY * 2);

      ctx.strokeStyle = template.accent;
      ctx.lineWidth = Math.max(1.5, W * 0.0045);
      ctx.strokeRect(borderX + W * 0.012, borderY + W * 0.012, W - (borderX + W * 0.012) * 2, H - (borderY + W * 0.012) * 2);

      ctx.fillStyle = template.accent;
      ctx.font = `600 ${Math.round(W * 0.032)}px "JetBrains Mono", monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('◆ DAY BOOTH DINER ◆', W / 2, W * 0.095);
      break;
    }

    case 'contact': {
      // Lembar contact sheet darkroom
      ctx.fillStyle = '#141418';
      ctx.fillRect(W * 0.025, W * 0.025, W - W * 0.05, H - W * 0.05);

      ctx.strokeStyle = 'rgba(229, 169, 92, 0.25)';
      ctx.lineWidth = Math.max(0.8, W * 0.002);
      ctx.strokeRect(W * 0.025, W * 0.025, W - W * 0.05, H - W * 0.05);

      // 3 lubang binder kecil di atas
      [W * 0.25, W * 0.5, W * 0.75].forEach((hx) => {
        ctx.fillStyle = '#070709';
        ctx.beginPath();
        ctx.arc(hx, W * 0.044, W * 0.012, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.16)';
        ctx.stroke();
      });

      ctx.fillStyle = template.accent;
      ctx.font = `500 ${Math.round(W * 0.021)}px "JetBrains Mono", monospace`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(`CONTACT SHEET // #${m.rollNo}`, W * 0.074, W * 0.079);

      ctx.textAlign = 'right';
      ctx.fillStyle = template.muted;
      ctx.fillText(`${m.filmCode} 400`, W - W * 0.074, W * 0.079);
      break;
    }
  }

  ctx.restore();
}

/* ---------- 2. Dekorasi Per-Slot Foto ---------- */

export function drawTemplateSlotFrame(ctx, template, rect, slotIndex, totalSlots, meta = {}) {
  if (!template) return;
  const { x, y, w, h } = rect;
  const r = (template.metrics?.photoRadius || 0) * (ctx.canvas.width || w);
  const frameNo = String(slotIndex + 1).padStart(2, '0');
  const m = normalizeMeta(template, meta);

  ctx.save();

  switch (template.id) {
    case 'filmstrip': {
      // Edge mark angka exposure di margin luar kiri & kanan
      const W = x * 2 + w;
      const fs = Math.round(W * 0.02);
      ctx.fillStyle = 'rgba(229, 169, 92, 0.85)';
      ctx.font = `500 ${fs}px "JetBrains Mono", monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${frameNo}A`, x + w * 0.5, y + h + W * 0.018);

      ctx.strokeStyle = 'rgba(255,255,255,0.1)';
      ctx.lineWidth = Math.max(0.8, w * 0.002);
      roundRectPath(ctx, x, y, w, h, Math.min(r, w * 0.02));
      ctx.stroke();
      break;
    }

    case 'polaroid': {
      // Efek cekungan bingkai foto instan
      ctx.strokeStyle = 'rgba(28, 27, 25, 0.16)';
      ctx.lineWidth = Math.max(1, w * 0.0035);
      ctx.strokeRect(x, y, w, h);

      ctx.strokeStyle = 'rgba(255,255,255,0.45)';
      ctx.lineWidth = Math.max(0.8, w * 0.002);
      ctx.beginPath();
      ctx.moveTo(x, y + h + 1);
      ctx.lineTo(x + w + 1, y + h + 1);
      ctx.lineTo(x + w + 1, y);
      ctx.stroke();
      break;
    }

    case 'editorial': {
      ctx.strokeStyle = 'rgba(22,22,24,0.32)';
      ctx.lineWidth = Math.max(0.8, w * 0.002);
      ctx.strokeRect(x, y, w, h);

      ctx.fillStyle = template.muted;
      ctx.font = `500 ${Math.round(w * 0.022)}px "JetBrains Mono", monospace`;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'top';
      ctx.fillText(`FIG. ${frameNo}`, x + w, y + h + w * 0.008);
      break;
    }

    case 'receipt': {
      ctx.strokeStyle = 'rgba(30,31,29,0.28)';
      ctx.lineWidth = Math.max(0.8, w * 0.0025);
      ctx.setLineDash([4, 3]);
      ctx.strokeRect(x, y, w, h);
      ctx.setLineDash([]);
      break;
    }

    case 'newspaper': {
      ctx.strokeStyle = 'rgba(29,27,23,0.75)';
      ctx.lineWidth = Math.max(1, w * 0.003);
      ctx.strokeRect(x, y, w, h);
      break;
    }

    case 'y2k': {
      // Specular bevel highlight chrome
      ctx.strokeStyle = 'rgba(255,255,255,0.92)';
      ctx.lineWidth = Math.max(1.5, w * 0.006);
      roundRectPath(ctx, x, y, w, h, Math.min(w * 0.036, 22));
      ctx.stroke();

      ctx.strokeStyle = 'rgba(63,110,168,0.45)';
      ctx.lineWidth = Math.max(0.8, w * 0.002);
      roundRectPath(ctx, x + 2, y + 2, w - 4, h - 4, Math.min(w * 0.032, 20));
      ctx.stroke();
      break;
    }

    case 'lovenote': {
      const isLeft = slotIndex % 2 === 0;
      const tapeW = w * 0.2;
      const tapeH = w * 0.055;
      const tx = isLeft ? x + w * 0.08 : x + w * 0.92;
      const ty = y + w * 0.008;
      const angle = isLeft ? -0.24 : 0.24;
      const color = slotIndex % 2 === 0 ? 'rgba(229, 169, 92, 0.45)' : 'rgba(201, 105, 115, 0.34)';
      drawWashiTape(ctx, tx, ty, tapeW, tapeH, angle, color);
      break;
    }

    case 'ticket': {
      ctx.strokeStyle = 'rgba(47,31,27,0.5)';
      ctx.lineWidth = Math.max(0.9, w * 0.0026);
      ctx.strokeRect(x, y, w, h);
      break;
    }

    case 'diner': {
      ctx.strokeStyle = '#161618';
      ctx.lineWidth = Math.max(1.4, w * 0.005);
      ctx.strokeRect(x, y, w, h);
      break;
    }

    case 'contact': {
      // Crop marks 4 sudut
      const mark = Math.max(5, w * 0.032);
      const off = w * 0.008;
      ctx.strokeStyle = 'rgba(242, 239, 233, 0.65)';
      ctx.lineWidth = Math.max(1, w * 0.0025);

      const corners = [
        [x - off, y - off, 1, 1],
        [x + w + off, y - off, -1, 1],
        [x - off, y + h + off, 1, -1],
        [x + w + off, y + h + off, -1, -1]
      ];
      corners.forEach(([cx, cy, dx, dy]) => {
        ctx.beginPath();
        ctx.moveTo(cx + dx * mark, cy);
        ctx.lineTo(cx, cy);
        ctx.lineTo(cx, cy + dy * mark);
        ctx.stroke();
      });

      // Nomor eksposur di bawah slot
      ctx.fillStyle = template.accent;
      ctx.font = `500 ${Math.round(w * 0.024)}px "JetBrains Mono", monospace`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText(`▲ ${frameNo}`, x, y + h + w * 0.01);

      ctx.fillStyle = template.muted;
      ctx.textAlign = 'right';
      ctx.fillText(`${slotIndex + 1}/${totalSlots} · ${m.filmCode}`, x + w, y + h + w * 0.01);
      break;
    }
  }

  ctx.restore();
}

/* ---------- 3. Elemen Tambahan Footer Template ---------- */

export function drawTemplateFooter(ctx, template, W, H, footerY, meta = {}) {
  if (!template) return;
  const m = normalizeMeta(template, meta);
  const padX = W * (template.metrics?.padX || 0.068);

  ctx.save();

  switch (template.id) {
    case 'receipt': {
      drawDashedRule(ctx, padX, W - padX, footerY - W * 0.01, 'rgba(30,31,29,0.45)', W * 0.0022);
      ctx.fillStyle = template.muted;
      ctx.font = `400 ${Math.round(W * 0.018)}px "JetBrains Mono", monospace`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(`ITEMS: ${m.totalSlots} FRAMES`, padX, footerY + W * 0.016);
      ctx.textAlign = 'right';
      ctx.fillText('TOTAL: PRICELESS', W - padX, footerY + W * 0.016);

      // Barcode deterministik di dasar struk
      drawBarcode(ctx, padX + W * 0.06, H - W * 0.115, W - (padX + W * 0.06) * 2, W * 0.056, `${m.caption}-${m.fullDate}`, template.text);

      ctx.fillStyle = template.muted;
      ctx.textAlign = 'center';
      ctx.font = `400 ${Math.round(W * 0.017)}px "JetBrains Mono", monospace`;
      ctx.fillText('* THANK YOU FOR VISITING *', W / 2, H - W * 0.038);
      break;
    }

    case 'ticket': {
      const stubTop = H - W * 0.195;
      ctx.fillStyle = template.muted;
      ctx.font = `500 ${Math.round(W * 0.018)}px "JetBrains Mono", monospace`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(`ROW 01 · SEAT 0${m.totalSlots}`, padX, stubTop + W * 0.03);
      ctx.textAlign = 'right';
      ctx.fillText(`${m.fullDate}`, W - padX, stubTop + W * 0.03);

      drawBarcode(ctx, padX + W * 0.08, H - W * 0.105, W - (padX + W * 0.08) * 2, W * 0.048, `TKT-${m.rollNo}-${m.fullDate}`, template.text);
      break;
    }

    case 'y2k': {
      drawFourPointStar(ctx, padX + W * 0.025, H - W * 0.055, W * 0.024, '#FFFFFF', '#4B566B');
      drawFourPointStar(ctx, W - padX - W * 0.025, H - W * 0.055, W * 0.024, '#FFFFFF', '#4B566B');
      ctx.fillStyle = template.muted;
      ctx.font = `500 ${Math.round(W * 0.017)}px "JetBrains Mono", monospace`;
      ctx.textAlign = 'center';
      ctx.fillText(`© ${new Date().getFullYear()} · DIGITAL ARCHIVE`, W / 2, H - W * 0.028);
      break;
    }

    case 'lovenote': {
      // Garis catatan halus untuk tanda tangan/caption
      drawDashedRule(ctx, padX + W * 0.04, W - padX - W * 0.04, H - W * 0.052, 'rgba(201,105,115,0.35)', W * 0.0018);
      drawHeartShape(ctx, W / 2, H - W * 0.032, W * 0.024, '#C96973');
      break;
    }

    case 'diner': {
      ctx.fillStyle = template.accent;
      ctx.font = `600 ${Math.round(W * 0.018)}px "JetBrains Mono", monospace`;
      ctx.textAlign = 'center';
      ctx.fillText('★ GOOD VIBES ONLY ★', W / 2, H - W * 0.082);
      break;
    }

    case 'editorial': {
      ctx.strokeStyle = 'rgba(22,22,24,0.22)';
      ctx.lineWidth = Math.max(0.8, W * 0.002);
      ctx.beginPath();
      ctx.moveTo(padX, H - W * 0.036);
      ctx.lineTo(W - padX, H - W * 0.036);
      ctx.stroke();
      break;
    }

    case 'newspaper': {
      ctx.strokeStyle = 'rgba(29,27,23,0.45)';
      ctx.lineWidth = Math.max(0.8, W * 0.002);
      ctx.beginPath();
      ctx.moveTo(padX, H - W * 0.038);
      ctx.lineTo(W - padX, H - W * 0.038);
      ctx.stroke();
      break;
    }

    case 'contact': {
      ctx.fillStyle = template.muted;
      ctx.font = `500 ${Math.round(W * 0.017)}px "JetBrains Mono", monospace`;
      ctx.textAlign = 'center';
      ctx.fillText(`LAB PRINT // ${m.filmName.toUpperCase()}`, W / 2, H - W * 0.04);
      break;
    }
  }

  ctx.restore();
}

/* ---------- 4. Cap Analog Minimalis (Tab Detail) ---------- */

export function drawAnalogStamp(ctx, stampId, x, y, size, color = '#E5A95C') {
  if (!stampId || stampId === 'none') return;
  ctx.save();
  ctx.translate(x, y);

  switch (stampId) {
    case 'heart':
      drawHeartShape(ctx, 0, 0, size * 0.9, color);
      break;

    case 'star':
      drawFourPointStar(ctx, 0, 0, size * 0.55, color);
      break;

    case 'approved': {
      ctx.rotate(-0.18);
      ctx.strokeStyle = color;
      ctx.lineWidth = Math.max(1.4, size * 0.07);
      roundRectPath(ctx, -size * 0.72, -size * 0.34, size * 1.44, size * 0.68, size * 0.12);
      ctx.stroke();
      ctx.fillStyle = color;
      ctx.font = `700 ${Math.round(size * 0.34)}px "JetBrains Mono", monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('OK!', 0, 1);
      break;
    }

    case 'roll': {
      ctx.strokeStyle = color;
      ctx.lineWidth = Math.max(1.2, size * 0.055);
      ctx.beginPath();
      ctx.arc(0, 0, size * 0.48, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = color;
      ctx.font = `600 ${Math.round(size * 0.24)}px "JetBrains Mono", monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('35', 0, -size * 0.08);
      ctx.fillText('MM', 0, size * 0.17);
      break;
    }

    case 'tape':
      drawWashiTape(ctx, 0, 0, size * 1.6, size * 0.42, -0.14, 'rgba(229, 169, 92, 0.55)');
      break;
  }

  ctx.restore();
}
