/**
 * Day Booth — Artefak #5: Koran Pasangan (The Couple Times)
 * Pure Canvas 2D Broadsheet Engine (zero external libraries):
 *  - Authentic masthead with ear boxes, breaking banner & dynamic headline sizing
 *  - Floyd-Steinberg halftone newsprint photo dithering (plus gray, sepia & color)
 *  - Two-column editorial body with drop cap & balanced overflow
 *  - Weather forecast box, live day counter, classified ads & fold crease
 *  - Stateless URL codec (#news=DBNWS1.) for sharing front pages without a backend
 */

import { computeRelationshipStats, getTodayIso } from './artefak-receipt.js';

export const NEWSPAPER_THEMES = [
  {
    id: 'classic',
    name: 'Koran Klasik',
    swatch: '#EFE9DC',
    paper: '#EFE9DC',
    paperAlt: '#E5DEC9',
    ink: '#181614',
    muted: '#585046',
    rule: '#2B2723',
    accent: '#8B2323',
    bannerBg: '#181614',
    bannerInk: '#F4EFE4',
    photoInk: '#1A1815',
    invertPhoto: false,
    storyBg: '#141210'
  },
  {
    id: 'ivory',
    name: 'Arsip Krem',
    swatch: '#F5EFE2',
    paper: '#F5EFE2',
    paperAlt: '#EBE2CE',
    ink: '#1E1B17',
    muted: '#61584B',
    rule: '#3B342C',
    accent: '#2D4F3E',
    bannerBg: '#2D4F3E',
    bannerInk: '#F7F3EA',
    photoInk: '#1D1B17',
    invertPhoto: false,
    storyBg: '#101613'
  },
  {
    id: 'sepia',
    name: 'Jadul 1970',
    swatch: '#DFCFAF',
    paper: '#DFCFAF',
    paperAlt: '#D0BD97',
    ink: '#2A1E13',
    muted: '#5C4835',
    rule: '#433020',
    accent: '#7A2518',
    bannerBg: '#362314',
    bannerInk: '#F0E3C7',
    photoInk: '#2B1F13',
    invertPhoto: false,
    storyBg: '#17110B'
  },
  {
    id: 'noir',
    name: 'Edisi Malam',
    swatch: '#131317',
    paper: '#131317',
    paperAlt: '#1B1B22',
    ink: '#F2EFE9',
    muted: '#9C968D',
    rule: '#565047',
    accent: '#E5A95C',
    bannerBg: '#E5A95C',
    bannerInk: '#121215',
    photoInk: '#EDE8DF',
    invertPhoto: true,
    storyBg: '#09090C'
  }
];

export const NEWSPAPER_STAMPS = [
  { id: 'none', name: 'Tanpa' },
  { id: 'edisi', name: 'EDISI SPESIAL' },
  { id: 'resmi', name: 'RESMI BERDUA' },
  { id: 'eksklusif', name: 'EKSKLUSIF' },
  { id: 'bucin', name: 'TERBUKTI BUCIN' }
];

export const NEWSPAPER_PRESETS = [
  {
    id: 'breaking',
    name: 'Sepakat Makan',
    masthead: 'HARIAN BERDUA',
    kicker: 'BREAKING NEWS · LAPORAN UTAMA',
    headline: 'Dua Manusia Akhirnya Sepakat Mau Makan Apa',
    subheadline: 'Setelah 47 menit perdebatan "terserah" yang menegangkan, keduanya resmi memilih seblak level sedang dan es kopi susu.',
    byline: 'Oleh: Redaksi Lapar',
    article: 'Setelah melewati proses negosiasi panjang sejak sore hari, pasangan ini dilaporkan berhasil mencapai kesepakatan bersejarah tanpa ada pihak yang ngambek.\n\nMenurut saksi mata, keduanya sempat saling melempar jawaban legendaris sebelum akhirnya meluncur membeli jajan favorit. Momen kecil ini dinilai pengamat sebagai bukti bahwa kebahagiaan ternyata sesederhana pulang bareng dengan perut kenyang.',
    caption: 'Dok. Redaksi — Bukti nyata keduanya masih terlihat akur meski sempat lapar.',
    weatherTitle: 'PRAKIRAAN HATI',
    weatherBody: '80% Kangen\n20% Debat Makan\nPeluk: Sangat Tinggi',
    ad1: 'DICARI: Waktu libur bareng tanpa tugas numpuk.',
    ad2: 'DITEMUKAN: Orang paling nyaman buat cerita random.',
    ad3: 'PENGUMUMAN: Hati resmi tutup untuk pelamar lain.'
  },
  {
    id: 'anniv',
    name: 'Edisi Anniversary',
    masthead: 'THE COUPLE TIMES',
    kicker: 'EDISI KHUSUS · PERAYAAN RESMI',
    headline: 'Resmi Bertahan Bersama, Publik Ikut Terharu',
    subheadline: 'Di tengah padatnya rutinitas dan ego masing-masing, keduanya memilih tetap saling menggenggam dan tumbuh bareng.',
    byline: 'Oleh: Arsip Kenangan',
    article: 'Sebuah pencapaian membanggakan kembali tercatat pada hari ini. Dua kepala yang berbeda sifat itu terbukti mampu melewati hari-hari mudah maupun sulit sambil tetap belajar saling mengerti.\n\nBerbagai sumber terdekat menyebut rahasia awetnya hubungan ini terletak pada permintaan maaf tanpa gengsi, tawa receh di tengah malam, serta komitmen sederhana untuk terus memilih orang yang sama setiap pagi.',
    caption: 'Dok. Pribadi — Potret dua pemeran utama yang sukses menamatkan satu babak baru.',
    weatherTitle: 'RAMALAN TAHUN DEPAN',
    weatherBody: '95% Tawa Bareng\n5% Ngambek Sebentar\nStatus: Makin Solid',
    ad1: 'TERIMA KASIH: Sudah sabar selama ini tanpa pergi.',
    ad2: 'AGENDA: Tambah destinasi baru & foto bareng lagi.',
    ad3: 'STATUS: Masih jatuh cinta dengan orang yang sama.'
  },
  {
    id: 'ldr',
    name: 'Pejuang LDR',
    masthead: 'WARTA RINDU',
    kicker: 'LAPORAN KHUSUS · LINTAS KOTA',
    headline: 'Jarak Ratusan Kilometer Gagal Halangi Rindu',
    subheadline: 'Modal sinyal stabil dan sleep call sampai baterai sekarat, keduanya membuktikan beda kota bukan akhir cerita.',
    byline: 'Oleh: Koresponden Jarak',
    article: 'Laporan terbaru menunjukkan tingkat kangen di antara kedua kota mencapai rekor tertinggi pekan ini. Meskipun belum bisa bertemu setiap hari, komunikasi hangat tetap terjaga lewat pesan singkat dan cerita random sebelum tidur.\n\nKedua belah pihak mengonfirmasi akan segera mengakhiri status rindu jarak jauh ini begitu jadwal bertemu akhirnya tiba. Sebuah pelukan panjang kabarnya sudah masuk daftar prioritas nomor satu.',
    caption: 'Dok. Pribadi — Sinyal boleh putus-nyambung, perasaan tetap tersambung penuh.',
    weatherTitle: 'CUACA DUA KOTA',
    weatherBody: 'Sore: Rindu Deras\nMalam: Sleep Call\nPeluang Ketemu: Naik',
    ad1: 'PENDING: 1x pelukan erat begitu turun dari kereta.',
    ad2: 'WAJIB: Kabari kalau sudah sampai rumah dengan aman.',
    ad3: 'CATATAN: Jarak cuma jeda sampai hari ketemu tiba.'
  },
  {
    id: 'viral',
    name: 'Skandal Bucin',
    masthead: 'POS CINTA',
    kicker: 'HOT ISSUE · EDISI VIRAL',
    headline: 'Kepergok Senyum Sendiri di Depan Layar HP',
    subheadline: 'Tersangka awalnya mengelak hanya melihat meme, namun penyelidikan membuktikan ada notifikasi nama favorit di layar.',
    byline: 'Oleh: Biro Gosip Hati',
    article: 'Warga sekitar dibuat penasaran setelah melihat seseorang tiba-tiba salah tingkah dan senyum sendiri sepanjang sore. Hasil penelusuran redaksi mengungkap penyebab utamanya hanyalah satu pesan singkat dari orang tersayang.\n\nKasus menggemaskan ini kabarnya bukan pertama kali terjadi dan diperkirakan akan terus berulang selama keduanya masih saling mengirim kabar, foto random, dan candaan kecil tiap hari.',
    caption: 'Dok. CCTV Hati — Ekspresi bahagia gagal disembunyikan saat notifikasi masuk.',
    weatherTitle: 'INDEKS KEBAPERAN',
    weatherBody: 'Level Bucin: 99%\nEfek Senyum: Kronis\nObat: Ketemu Langsung',
    ad1: 'PERINGATAN: Notifikasi dia bikin mood auto naik.',
    ad2: 'LELANG: 0 Rupiah, tidak dijual untuk siapa pun.',
    ad3: 'BREAKING: Resmi menjadi favorit nomor satu.'
  }
];

export function createDefaultNewspaperData() {
  const p = NEWSPAPER_PRESETS[0];
  const d = new Date();
  d.setMonth(d.getMonth() - 6);
  const startIso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

  return {
    v: 1,
    masthead: p.masthead,
    issueNo: 'NO. 001',
    priceTag: '1 PELUKAN',
    city: 'KOTA KITA',
    publishDate: getTodayIso(),
    startDate: startIso,
    kicker: p.kicker,
    headline: p.headline,
    subheadline: p.subheadline,
    byline: p.byline,
    article: p.article,
    caption: p.caption,
    weatherTitle: p.weatherTitle,
    weatherBody: p.weatherBody,
    ad1: p.ad1,
    ad2: p.ad2,
    ad3: p.ad3,
    theme: 'classic',
    stamp: 'edisi',
    photoSrc: null,
    photoMode: 'halftone', // 'halftone' | 'gray' | 'sepia' | 'color'
    photoContrast: 14,
    showCrease: true,
    showDropCap: true,
    showDaysBadge: true
  };
}

function getTheme(id) {
  return NEWSPAPER_THEMES.find((t) => t.id === id) || NEWSPAPER_THEMES[0];
}

function formatLongIdDate(isoStr) {
  const m = String(isoStr || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return 'EDISI SPESIAL';
  const dt = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  const hari = ['MINGGU', 'SENIN', 'SELASA', 'RABU', 'KAMIS', 'JUMAT', 'SABTU'];
  const bulan = ['JANUARI', 'FEBRUARI', 'MARET', 'APRIL', 'MEI', 'JUNI', 'JULI', 'AGUSTUS', 'SEPTEMBER', 'OKTOBER', 'NOVEMBER', 'DESEMBER'];
  return `${hari[dt.getDay()]}, ${dt.getDate()} ${bulan[dt.getMonth()]} ${dt.getFullYear()}`;
}

function hexToRgb(hex) {
  const c = String(hex).replace('#', '');
  return {
    r: parseInt(c.slice(0, 2), 16) || 0,
    g: parseInt(c.slice(2, 4), 16) || 0,
    b: parseInt(c.slice(4, 6), 16) || 0
  };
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

function wrapTextLines(ctx, text, maxW) {
  const out = [];
  const paragraphs = String(text || '').split(/\n+/);
  for (const para of paragraphs) {
    const words = para.trim().split(/\s+/).filter(Boolean);
    if (!words.length) continue;
    let line = '';
    for (const word of words) {
      const test = line ? `${line} ${word}` : word;
      if (ctx.measureText(test).width <= maxW) {
        line = test;
      } else {
        if (line) out.push(line);
        // Handle single very long word
        if (ctx.measureText(word).width > maxW) {
          let chunk = '';
          for (const ch of word) {
            if (ctx.measureText(chunk + ch).width <= maxW) chunk += ch;
            else {
              if (chunk) out.push(chunk);
              chunk = ch;
            }
          }
          line = chunk;
        } else {
          line = word;
        }
      }
    }
    if (line) out.push(line);
  }
  return out;
}

function buildNewsprintPhotoCanvas(img, targetW, targetH, theme, mode, contrastPct = 14) {
  const c = document.createElement('canvas');
  c.width = targetW;
  c.height = targetH;
  const ctx = c.getContext('2d', { willReadFrequently: true });

  const iw = img.naturalWidth || img.width;
  const ih = img.naturalHeight || img.height;
  const scale = Math.max(targetW / iw, targetH / ih);
  const sw = iw * scale;
  const sh = ih * scale;
  ctx.drawImage(img, (targetW - sw) / 2, (targetH - sh) / 2, sw, sh);

  if (mode === 'color') {
    // Subtle editorial print fade
    ctx.fillStyle = theme.invertPhoto ? 'rgba(0,0,0,0.08)' : 'rgba(235, 224, 200, 0.12)';
    ctx.fillRect(0, 0, targetW, targetH);
    return c;
  }

  const imgData = ctx.getImageData(0, 0, targetW, targetH);
  const d = imgData.data;
  const lum = new Float32Array(targetW * targetH);
  const cFactor = 1 + (Number(contrastPct) || 0) / 100;

  for (let i = 0, p = 0; i < lum.length; i++, p += 4) {
    let v = 0.299 * d[p] + 0.587 * d[p + 1] + 0.114 * d[p + 2];
    v = (v - 128) * cFactor + 128;
    lum[i] = v < 0 ? 0 : v > 255 ? 255 : v;
  }

  const inkRgb = hexToRgb(mode === 'sepia' ? '#2F1F12' : theme.photoInk);
  const paperRgb = hexToRgb(mode === 'sepia' ? '#EFE1C2' : theme.paper);

  if (mode === 'gray' || mode === 'sepia') {
    for (let i = 0, p = 0; i < lum.length; i++, p += 4) {
      const t = (mode === 'gray' && theme.invertPhoto) ? lum[i] / 255 : 1 - lum[i] / 255;
      d[p] = Math.round(paperRgb.r + (inkRgb.r - paperRgb.r) * t);
      d[p + 1] = Math.round(paperRgb.g + (inkRgb.g - paperRgb.g) * t);
      d[p + 2] = Math.round(paperRgb.b + (inkRgb.b - paperRgb.b) * t);
      d[p + 3] = 255;
    }
    ctx.putImageData(imgData, 0, 0);
    return c;
  }

  // Floyd-Steinberg halftone newsprint dithering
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
      const useInk = theme.invertPhoto ? newVal === 255 : newVal === 0;
      if (useInk) {
        d[p] = inkRgb.r;
        d[p + 1] = inkRgb.g;
        d[p + 2] = inkRgb.b;
        d[p + 3] = 246;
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

function drawNewsprintTexture(ctx, w, h, theme, showCrease) {
  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, theme.paper);
  grad.addColorStop(0.5, theme.paperAlt);
  grad.addColorStop(1, theme.paper);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Subtle deterministic paper fiber noise
  ctx.save();
  let seed = 9001;
  const rnd = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  ctx.fillStyle = theme.ink;
  for (let i = 0; i < 1600; i++) {
    ctx.globalAlpha = 0.012 + rnd() * 0.025;
    ctx.fillRect(rnd() * w, rnd() * h, 1.8, 1.8);
  }
  for (let i = 0; i < 24; i++) {
    ctx.globalAlpha = 0.018;
    ctx.fillRect(0, rnd() * h, w, 1);
  }

  // Subtle vintage edge vignette
  ctx.globalAlpha = 1;
  const vig = ctx.createRadialGradient(w / 2, h / 2, w * 0.36, w / 2, h / 2, h * 0.72);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, theme.invertPhoto ? 'rgba(0,0,0,0.34)' : 'rgba(60,40,20,0.13)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, w, h);

  // Broadsheet fold crease (horizontal & subtle vertical center)
  if (showCrease) {
    const midY = h * 0.505;
    const gY = ctx.createLinearGradient(0, midY - 16, 0, midY + 16);
    gY.addColorStop(0, 'rgba(0,0,0,0)');
    gY.addColorStop(0.46, theme.invertPhoto ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.06)');
    gY.addColorStop(0.54, theme.invertPhoto ? 'rgba(0,0,0,0.28)' : 'rgba(255,255,255,0.28)');
    gY.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = gY;
    ctx.fillRect(0, midY - 16, w, 32);

    const midX = w * 0.5;
    const gX = ctx.createLinearGradient(midX - 10, 0, midX + 10, 0);
    gX.addColorStop(0, 'rgba(0,0,0,0)');
    gX.addColorStop(0.5, theme.invertPhoto ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.03)');
    gX.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = gX;
    ctx.fillRect(midX - 10, 0, 20, h);
  }
  ctx.restore();
}

function drawNewsStamp(ctx, stampId, cx, cy, theme) {
  if (!stampId || stampId === 'none') return;
  const labels = {
    edisi: 'EDISI SPESIAL',
    resmi: 'RESMI BERDUA',
    eksklusif: 'EKSKLUSIF',
    bucin: 'TERBUKTI BUCIN'
  };
  const label = labels[stampId];
  if (!label) return;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.14);
  ctx.globalAlpha = 0.72;
  ctx.strokeStyle = theme.accent;
  ctx.fillStyle = theme.accent;
  ctx.lineWidth = 3;
  ctx.font = '700 18px "JetBrains Mono", monospace';
  const tw = ctx.measureText(label).width;
  const bw = Math.max(150, tw + 28);
  const bh = 40;
  ctx.strokeRect(-bw / 2, -bh / 2, bw, bh);
  ctx.lineWidth = 1.2;
  ctx.strokeRect(-bw / 2 + 4, -bh / 2 + 4, bw - 8, bh - 8);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 0, 1);
  ctx.restore();
}

function layoutTwoColumnArticle(ctx, rawText, startX, startY, colW, colGap, maxH, lineH, useDropCap, theme) {
  const paras = String(rawText || '').split(/\n+/).map((s) => s.trim()).filter(Boolean);
  if (!paras.length) return;

  const fontBody = '400 16px Georgia, "Cormorant Garamond", serif';
  ctx.font = fontBody;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';

  const maxLinesPerCol = Math.max(4, Math.floor(maxH / lineH));
  const dropW = 46;
  const dropGap = 9;
  const dropLines = 2;

  let linesQueue = []; // { text, indentX, gapBefore }
  paras.forEach((para, pIdx) => {
    const isFirstDrop = pIdx === 0 && useDropCap && para.length >= 2 && /[A-Za-z0-9]/.test(para[0]);
    if (isFirstDrop) {
      const capChar = para[0].toUpperCase();
      const restWords = para.slice(1).trim().split(/\s+/).filter(Boolean);
      // Draw drop cap inside col 1 top-left
      ctx.save();
      ctx.fillStyle = theme.accent;
      ctx.font = '700 50px "Cormorant Garamond", Georgia, serif';
      ctx.textBaseline = 'top';
      ctx.fillText(capChar, startX, startY - 6);
      ctx.restore();

      ctx.font = fontBody;
      let wordIdx = 0;
      for (let ln = 0; ln < dropLines && wordIdx < restWords.length; ln++) {
        const availW = colW - dropW - dropGap;
        let line = '';
        while (wordIdx < restWords.length) {
          const test = line ? `${line} ${restWords[wordIdx]}` : restWords[wordIdx];
          if (ctx.measureText(test).width <= availW || !line) {
            line = test;
            wordIdx++;
          } else {
            break;
          }
        }
        if (line) linesQueue.push({ text: line, indentX: dropW + dropGap, gapAfter: false });
      }
      if (wordIdx < restWords.length) {
        const remLines = wrapTextLines(ctx, restWords.slice(wordIdx).join(' '), colW);
        remLines.forEach((l) => linesQueue.push({ text: l, indentX: 0, gapAfter: false }));
      }
    } else {
      const wrapped = wrapTextLines(ctx, para, colW);
      wrapped.forEach((l) => linesQueue.push({ text: l, indentX: 0, gapAfter: false }));
    }
    if (pIdx < paras.length - 1) {
      linesQueue.push({ text: '', indentX: 0, gapAfter: true });
    }
  });

  // Render across 2 columns
  ctx.fillStyle = theme.ink;
  ctx.font = fontBody;
  let col = 0;
  let row = 0;
  let idx = 0;
  while (idx < linesQueue.length && col < 2) {
    const item = linesQueue[idx];
    if (row === 0 && item.text === '') {
      idx++;
      continue;
    }
    if (row >= maxLinesPerCol) {
      col++;
      row = 0;
      continue;
    }
    const drawX = startX + col * (colW + colGap) + item.indentX;
    const drawY = startY + row * lineH;
    if (item.text) {
      let out = item.text;
      // Add ellipsis if hitting absolute end of col 2
      if (col === 1 && row === maxLinesPerCol - 1 && idx < linesQueue.length - 1) {
        out = out.replace(/\s+\S*$/, '') + '...';
      }
      ctx.fillText(out, drawX, drawY);
    }
    row += item.gapAfter ? 0.65 : 1;
    idx++;
  }
}

export async function renderNewspaperCanvas(data, opts = {}) {
  const scale = opts.scale || 1;
  const canvas = opts.canvas || document.createElement('canvas');
  const t = getTheme(data.theme);

  const W = 960;
  const H = 1360;
  const mx = 46;
  const iw = W - mx * 2; // 868
  const cx = W / 2;

  canvas.width = Math.round(W * scale);
  canvas.height = Math.round(H * scale);
  const ctx = canvas.getContext('2d');
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.clearRect(0, 0, W, H);

  drawNewsprintTexture(ctx, W, H, t, data.showCrease !== false);

  const loadedImg = await loadImg(data.photoSrc).catch(() => null);
  const stats = computeRelationshipStats(data.startDate, true);

  // Outer frame lines
  ctx.fillStyle = t.rule;
  ctx.fillRect(mx, 36, iw, 3.5);
  ctx.fillRect(mx, 43, iw, 1.2);

  // Masthead left & right ear boxes
  const earW = 148;
  const earH = 72;
  const earY = 58;
  ctx.save();
  ctx.strokeStyle = t.rule;
  ctx.lineWidth = 1.4;
  ctx.strokeRect(mx, earY, earW, earH);
  ctx.strokeRect(W - mx - earW, earY, earW, earH);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = t.muted;
  ctx.font = '600 10.5px "JetBrains Mono", monospace';
  ctx.fillText('EDISI KHUSUS', mx + earW / 2, earY + 23);
  ctx.fillStyle = t.ink;
  ctx.font = '700 15px "JetBrains Mono", monospace';
  ctx.fillText(String(data.issueNo || 'NO. 001').toUpperCase().slice(0, 11), mx + earW / 2, earY + 47);

  ctx.fillStyle = t.muted;
  ctx.font = '600 10.5px "JetBrains Mono", monospace';
  ctx.fillText('HARGA ECERAN', W - mx - earW / 2, earY + 23);
  ctx.fillStyle = t.accent;
  ctx.font = '700 14px "JetBrains Mono", monospace';
  ctx.fillText(String(data.priceTag || '1 PELUKAN').toUpperCase().slice(0, 12), W - mx - earW / 2, earY + 47);
  ctx.restore();

  // Center Masthead title (auto-fit width)
  const mastText = String(data.masthead || 'HARIAN BERDUA').toUpperCase().slice(0, 26);
  const mastMaxW = iw - earW * 2 - 36;
  let mastSize = 58;
  ctx.font = `700 ${mastSize}px "Cormorant Garamond", Georgia, serif`;
  while (ctx.measureText(mastText).width > mastMaxW && mastSize > 30) {
    mastSize -= 2;
    ctx.font = `700 ${mastSize}px "Cormorant Garamond", Georgia, serif`;
  }
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = t.ink;
  ctx.fillText(mastText, cx, earY + earH / 2 + 2);

  // Rule below masthead
  ctx.fillStyle = t.rule;
  ctx.fillRect(mx, 146, iw, 1.5);
  ctx.fillRect(mx, 151, iw, 3);

  // Meta bar (Date, City, Days counter)
  ctx.font = '500 12px "JetBrains Mono", monospace';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = t.muted;
  ctx.textAlign = 'left';
  ctx.fillText(String(data.city || 'KOTA KITA').toUpperCase().slice(0, 18), mx, 173);

  ctx.textAlign = 'center';
  ctx.fillStyle = t.ink;
  ctx.fillText(formatLongIdDate(data.publishDate), cx, 173);

  ctx.textAlign = 'right';
  ctx.fillStyle = t.accent;
  const rightMeta = (data.showDaysBadge !== false && stats.valid && !stats.isFuture)
    ? `HARI KE-${stats.totalDays}`
    : 'ARSIP CINTA';
  ctx.fillText(rightMeta, W - mx, 173);

  ctx.fillStyle = t.rule;
  ctx.fillRect(mx, 193, iw, 1.2);

  // Breaking News Banner
  let y = 208;
  ctx.fillStyle = t.bannerBg;
  ctx.fillRect(mx, y, iw, 34);
  ctx.fillStyle = t.bannerInk;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '700 13px "JetBrains Mono", monospace';
  ctx.fillText(`★  ${String(data.kicker || 'BREAKING NEWS · LAPORAN UTAMA').toUpperCase().slice(0, 52)}  ★`, cx, y + 17.5);
  y += 50;

  // Dynamic Main Headline
  const hlRaw = String(data.headline || 'JUDUL UTAMA EDISI SPESIAL').trim();
  let hlSize = 54;
  let hlLines = [];
  while (hlSize >= 32) {
    ctx.font = `700 ${hlSize}px "Cormorant Garamond", Georgia, serif`;
    hlLines = wrapTextLines(ctx, hlRaw, iw - 12);
    if (hlLines.length <= 2 || hlSize <= 34) break;
    hlSize -= 2;
  }
  hlLines = hlLines.slice(0, 3);
  const hlLH = Math.round(hlSize * 1.04);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillStyle = t.ink;
  for (const ln of hlLines) {
    ctx.fillText(ln, cx, y);
    y += hlLH;
  }
  y += 10;

  // Subheadline / deck
  if (data.subheadline) {
    ctx.font = 'italic 500 19px "Cormorant Garamond", Georgia, serif';
    ctx.fillStyle = t.muted;
    const shLines = wrapTextLines(ctx, data.subheadline, iw - 56).slice(0, 2);
    for (const ln of shLines) {
      ctx.fillText(ln, cx, y);
      y += 24;
    }
    y += 10;
  }

  // Thin double hairline before photo
  ctx.fillStyle = t.rule;
  ctx.fillRect(mx, y, iw, 1.2);
  y += 16;

  // Calculate adaptive photo height so lower article + classifieds ALWAYS fit cleanly
  const classifiedsTop = 1168;
  const minBodySpace = 304;
  const availForPhotoAndCap = classifiedsTop - minBodySpace - y - 24;
  const photoH = Math.max(255, Math.min(358, availForPhotoAndCap - 34));
  const photoW = iw;

  // Photo frame
  ctx.save();
  if (loadedImg) {
    const mode = data.photoMode || 'halftone';
    const pw = mode === 'halftone' ? 380 : 720;
    const ph = Math.round((photoH / photoW) * pw);
    const pCanvas = buildNewsprintPhotoCanvas(loadedImg, pw, ph, t, mode, data.photoContrast ?? 14);
    ctx.imageSmoothingEnabled = mode !== 'halftone';
    ctx.drawImage(pCanvas, mx, y, photoW, photoH);
  } else {
    ctx.fillStyle = t.invertPhoto ? 'rgba(255,255,255,0.05)' : 'rgba(40,30,20,0.06)';
    ctx.fillRect(mx, y, photoW, photoH);
    ctx.strokeStyle = t.rule;
    ctx.globalAlpha = 0.35;
    ctx.setLineDash([8, 8]);
    ctx.strokeRect(mx + 14, y + 14, photoW - 28, photoH - 28);
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;
    ctx.fillStyle = t.muted;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '600 15px "JetBrains Mono", monospace';
    ctx.fillText('LAMPIRKAN FOTO UTAMA', cx, y + photoH / 2 - 12);
    ctx.font = '400 12px "JetBrains Mono", monospace';
    ctx.fillText('Tab Gaya → Unggah Foto atau Ambil dari Day Booth', cx, y + photoH / 2 + 16);
  }
  ctx.strokeStyle = t.rule;
  ctx.lineWidth = 2;
  ctx.strokeRect(mx, y, photoW, photoH);
  ctx.restore();

  // Stamp tucked stylishly on bottom-right corner of photo frame
  drawNewsStamp(ctx, data.stamp, mx + photoW - 108, y + photoH - 42, t);

  y += photoH + 10;

  // Caption line
  if (data.caption) {
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillStyle = t.muted;
    ctx.font = 'italic 500 13px "Inter", sans-serif';
    ctx.fillText(String(data.caption).slice(0, 106), mx, y);
  }
  y += 28;

  // Horizontal rule above article + sidebar
  ctx.fillStyle = t.rule;
  ctx.fillRect(mx, y, iw, 1.5);
  y += 16;

  // Lower body: 2-column lead story on left (580px) + sidebar boxes on right (252px)
  const bodyTop = y;
  const bodyBottom = classifiedsTop - 16;
  const bodyH = Math.max(180, bodyBottom - bodyTop);
  const articleAreaW = 582;
  const sideDivX = mx + articleAreaW + 18;
  const sideX = sideDivX + 18;
  const sideW = W - mx - sideX;

  // Byline
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillStyle = t.accent;
  ctx.font = '700 12px "JetBrains Mono", monospace';
  ctx.fillText(String(data.byline || 'Oleh: Redaksi Hati').toUpperCase().slice(0, 42), mx, bodyTop);

  // Two-column article text with drop cap
  layoutTwoColumnArticle(
    ctx,
    data.article,
    mx,
    bodyTop + 26,
    277,
    28,
    bodyH - 26,
    22,
    data.showDropCap !== false,
    t
  );

  // Column hairline divider inside article
  ctx.fillStyle = t.rule;
  ctx.save();
  ctx.globalAlpha = 0.28;
  ctx.fillRect(mx + 290, bodyTop + 26, 1, bodyH - 32);
  ctx.restore();

  // Vertical divider between article & sidebar
  ctx.fillStyle = t.rule;
  ctx.fillRect(sideDivX, bodyTop, 1.2, bodyH);

  // Sidebar Box 1: Weather Forecast
  const wBoxH = Math.min(142, Math.floor(bodyH * 0.52));
  ctx.save();
  ctx.strokeStyle = t.rule;
  ctx.lineWidth = 1.6;
  ctx.strokeRect(sideX, bodyTop, sideW, wBoxH);
  ctx.fillStyle = t.ink;
  ctx.fillRect(sideX, bodyTop, sideW, 28);
  ctx.fillStyle = t.paper;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '700 11px "JetBrains Mono", monospace';
  ctx.fillText(String(data.weatherTitle || 'PRAKIRAAN HATI').toUpperCase().slice(0, 22), sideX + sideW / 2, bodyTop + 14.5);

  ctx.fillStyle = t.ink;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.font = '500 14px "JetBrains Mono", monospace';
  const wLines = String(data.weatherBody || '').split('\n').map((s) => s.trim()).filter(Boolean).slice(0, 4);
  let wy = bodyTop + 42;
  for (const wl of wLines) {
    ctx.fillText(wl.slice(0, 24), sideX + sideW / 2, wy);
    wy += 23;
  }
  ctx.restore();

  // Sidebar Box 2: Couple Stats Edition Box
  const sBoxY = bodyTop + wBoxH + 14;
  const sBoxH = Math.max(82, bodyBottom - sBoxY);
  ctx.save();
  ctx.strokeStyle = t.accent;
  ctx.lineWidth = 1.6;
  ctx.strokeRect(sideX, sBoxY, sideW, sBoxH);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = t.muted;
  ctx.font = '600 10.5px "JetBrains Mono", monospace';
  ctx.fillText('CATATAN ARSIP HUBUNGAN', sideX + sideW / 2, sBoxY + 22);

  if (stats.valid && !stats.isFuture) {
    ctx.fillStyle = t.accent;
    ctx.font = '700 30px "Cormorant Garamond", Georgia, serif';
    ctx.fillText(`${stats.totalDays.toLocaleString('id-ID')} HARI`, sideX + sideW / 2, sBoxY + 54);
    ctx.fillStyle = t.ink;
    ctx.font = '500 11px "JetBrains Mono", monospace';
    ctx.fillText(stats.breakdown.slice(0, 24), sideX + sideW / 2, sBoxY + 80);
    if (sBoxH >= 112) {
      ctx.fillStyle = t.muted;
      ctx.font = '400 10.5px "JetBrains Mono", monospace';
      ctx.fillText(stats.subSummary.slice(0, 26), sideX + sideW / 2, sBoxY + 100);
    }
  } else if (stats.valid && stats.isFuture) {
    ctx.fillStyle = t.accent;
    ctx.font = '700 28px "Cormorant Garamond", Georgia, serif';
    ctx.fillText(stats.summary, sideX + sideW / 2, sBoxY + 56);
    ctx.fillStyle = t.muted;
    ctx.font = '400 11px "JetBrains Mono", monospace';
    ctx.fillText(stats.subSummary.slice(0, 26), sideX + sideW / 2, sBoxY + 82);
  } else {
    ctx.fillStyle = t.ink;
    ctx.font = '600 16px "Cormorant Garamond", Georgia, serif';
    ctx.fillText('Edisi Tak Terbatas', sideX + sideW / 2, sBoxY + 58);
  }
  ctx.restore();

  // Bottom Classified Ads Section
  ctx.fillStyle = t.rule;
  ctx.fillRect(mx, classifiedsTop, iw, 2.5);
  ctx.fillRect(mx, classifiedsTop + 5, iw, 1);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillStyle = t.ink;
  ctx.font = '700 12px "JetBrains Mono", monospace';
  ctx.fillText('IKLAN BARIS & PENGUMUMAN REDAKSI', cx, classifiedsTop + 16);

  const ads = [data.ad1, data.ad2, data.ad3];
  const adColW = (iw - 48) / 3;
  const adTop = classifiedsTop + 42;
  ctx.font = '400 12.5px Georgia, serif';
  ctx.fillStyle = t.muted;
  ctx.textAlign = 'left';

  ads.forEach((adText, idx) => {
    const ax = mx + idx * (adColW + 24);
    const lines = wrapTextLines(ctx, String(adText || '').trim(), adColW).slice(0, 3);
    lines.forEach((ln, li) => ctx.fillText(ln, ax, adTop + li * 18));
    if (idx < 2) {
      ctx.save();
      ctx.fillStyle = t.rule;
      ctx.globalAlpha = 0.35;
      ctx.fillRect(ax + adColW + 12, adTop, 1, 56);
      ctx.restore();
    }
  });

  // Bottom Colophon
  ctx.fillStyle = t.rule;
  ctx.fillRect(mx, 1300, iw, 1.5);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = t.muted;
  ctx.font = '500 11px "JetBrains Mono", monospace';
  ctx.fillText('DICETAK OLEH DAY BOOTH  ·  STUDIO ARTEFAK  ·  KORAN PASANGAN', cx, 1324);

  return canvas;
}

export async function renderNewspaperStoryCanvas(data) {
  const story = document.createElement('canvas');
  story.width = 1080;
  story.height = 1920;
  const ctx = story.getContext('2d');
  const t = getTheme(data.theme);

  ctx.fillStyle = t.storyBg;
  ctx.fillRect(0, 0, 1080, 1920);
  const glow = ctx.createRadialGradient(540, 960, 40, 540, 960, 860);
  glow.addColorStop(0, 'rgba(229, 169, 92, 0.14)');
  glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 1080, 1920);

  const paper = await renderNewspaperCanvas(data, { scale: 1.5 });
  const maxW = 920;
  const maxH = 1480;
  const r = Math.min(maxW / paper.width, maxH / paper.height);
  const dw = Math.round(paper.width * r);
  const dh = Math.round(paper.height * r);

  ctx.save();
  ctx.translate(540, 965);
  ctx.rotate(-0.018);
  ctx.shadowColor = 'rgba(0,0,0,0.72)';
  ctx.shadowBlur = 58;
  ctx.shadowOffsetY = 24;
  ctx.drawImage(paper, -dw / 2, -dh / 2, dw, dh);
  ctx.restore();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#F2EFE9';
  ctx.font = '500 32px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(String(data.masthead || 'HARIAN BERDUA').toUpperCase(), 540, 145);

  ctx.fillStyle = '#E5A95C';
  ctx.font = '500 17px "JetBrains Mono", monospace';
  ctx.fillText(`EDISI ${String(data.issueNo || 'NO. 001').toUpperCase()}  ·  DAY BOOTH`, 540, 1790);

  return story;
}

/* ---------- URL Hash Codec (#news=DBNWS1.) ---------- */

const NWS_PREFIX = 'DBNWS1.';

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

export function encodeNewspaperToken(data) {
  const compact = {
    v: 1,
    mh: data.masthead,
    no: data.issueNo,
    pr: data.priceTag,
    ct: data.city,
    dt: data.publishDate,
    sd: data.startDate,
    kk: data.kicker,
    hl: data.headline,
    sh: data.subheadline,
    bl: data.byline,
    ar: data.article,
    cp: data.caption,
    wt: data.weatherTitle,
    wb: data.weatherBody,
    a1: data.ad1,
    a2: data.ad2,
    a3: data.ad3,
    th: data.theme,
    st: data.stamp,
    cr: data.showCrease !== false ? 1 : 0,
    dc: data.showDropCap !== false ? 1 : 0,
    dy: data.showDaysBadge !== false ? 1 : 0
  };
  return NWS_PREFIX + b64uEnc(new TextEncoder().encode(JSON.stringify(compact)));
}

export function decodeNewspaperToken(raw) {
  const text = String(raw || '').trim();
  const m = text.match(/[#&?]news=([A-Za-z0-9._-]+)/);
  const token = m ? m[1] : (text.startsWith(NWS_PREFIX) ? text : '');
  if (!token || !token.startsWith(NWS_PREFIX)) return null;

  const c = JSON.parse(new TextDecoder().decode(b64uDec(token.slice(NWS_PREFIX.length))));
  if (!c || typeof c !== 'object') return null;

  const base = createDefaultNewspaperData();
  return {
    ...base,
    masthead: String(c.mh ?? base.masthead).slice(0, 26),
    issueNo: String(c.no ?? base.issueNo).slice(0, 12),
    priceTag: String(c.pr ?? base.priceTag).slice(0, 14),
    city: String(c.ct ?? base.city).slice(0, 20),
    publishDate: String(c.dt ?? base.publishDate),
    startDate: String(c.sd ?? base.startDate),
    kicker: String(c.kk ?? base.kicker).slice(0, 56),
    headline: String(c.hl ?? base.headline).slice(0, 96),
    subheadline: String(c.sh ?? '').slice(0, 180),
    byline: String(c.bl ?? base.byline).slice(0, 46),
    article: String(c.ar ?? base.article).slice(0, 750),
    caption: String(c.cp ?? '').slice(0, 120),
    weatherTitle: String(c.wt ?? base.weatherTitle).slice(0, 26),
    weatherBody: String(c.wb ?? base.weatherBody).slice(0, 120),
    ad1: String(c.a1 ?? '').slice(0, 90),
    ad2: String(c.a2 ?? '').slice(0, 90),
    ad3: String(c.a3 ?? '').slice(0, 90),
    theme: NEWSPAPER_THEMES.some((x) => x.id === c.th) ? c.th : 'classic',
    stamp: NEWSPAPER_STAMPS.some((x) => x.id === c.st) ? c.st : 'edisi',
    photoSrc: null,
    showCrease: c.cr !== 0,
    showDropCap: c.dc !== 0,
    showDaysBadge: c.dy !== 0
  };
}
