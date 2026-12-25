import * as SiteConfigMod from './site-config.js';
import * as TemplatesMod from './templates.js';
import * as GestureMod from './gesture.js';
import * as LdrMod from './ldr.js';
import {
  FILM_STOCKS,
  PAPER_TONES,
  getStock,
  getTone,
  getLayoutSpec,
  buildLiveCssFilter,
  loadImage,
  drawImageCover,
  applyFilmEffects,
  getAnalogDateStamp,
  resolvePalette,
  renderStripCanvas,
  render4RSheet,
  renderStoryCanvas
} from './filters.js';
import { createScrapbookController } from './scrapbook.js';
import { createArtefakController } from './artefak.js';

/* =====================================================================
   1. Konfigurasi Aman & Fallback Adapter Modul
   ===================================================================== */

const SITE_CFG = SiteConfigMod.SITE_CONFIG || SiteConfigMod.default || {};

const DEFAULT_STAMPS = [
  { id: 'none', name: 'Tanpa' },
  { id: 'seal', name: 'Segel' },
  { id: 'date-box', name: 'Tanggal' },
  { id: 'film-badge', name: '35mm' },
  { id: 'heart', name: 'Memories' },
  { id: 'star', name: 'Edition' },
  { id: 'rec', name: 'REC' }
];

const DEFAULT_LEGAL = {
  about: {
    eyebrow: 'TENTANG APLIKASI',
    title: 'Tentang Day Booth',
    updated: 'EDISI V1.3 · 2026',
    sections: [
      {
        h: 'Darkroom Analog di Browser',
        p: 'Day Booth dirancang untuk menangkap potret singkat dengan rasa cetak analog 35mm—lengkap dengan simulasi stok film, grain, light leak, template bingkai, cap analog, dan tanda tangan.'
      },
      {
        h: 'Tanpa Akun, Langsung Pakai',
        p: 'Seluruh sesi foto, pengeditan Darkroom Lab, ekspor HD (Strip, 4R, Story, Moving Strip Video & GIF), dan Film Roll Archive diproses langsung di perangkatmu.'
      }
    ]
  },
  faq: {
    eyebrow: 'BANTUAN CEPAT',
    title: 'Pertanyaan Umum (FAQ)',
    updated: 'PANDUAN PENGGUNA',
    items: [
      {
        q: 'Apakah foto sesi saya diunggah ke server?',
        a: 'Tidak. Foto di mode Kamera, Galeri, Lab, dan Film Roll Archive tetap 100% lokal di perangkatmu. Data hanya dikirim ke database saat kamu sengaja menekan "Buat Link Online" pada fitur Scrapbook 3D.'
      },
      {
        q: 'Kamera tidak terbuka atau tombol unduh macet di TikTok / Instagram.',
        a: 'Browser dalam aplikasi sering membatasi izin kamera dan unduhan file. Ketuk menu titik tiga di pojok lalu pilih "Buka di Browser" (Chrome atau Safari).'
      },
      {
        q: 'Kenapa Peace Sign ✌️ tidak otomatis memotret?',
        a: 'Pastikan pencahayaan cukup, telapak tangan menghadap kamera, dan tahan gesture sekitar 1 detik. Kalau perangkat terasa berat atau tidak mendukung, pakai tombol shutter atau Clap Trigger.'
      },
      {
        q: 'Apa bedanya File HD (.daybooth.json) dan Link #ldr / #book?',
        a: 'File HD menyimpan resolusi cetak lebih tajam dan tidak akan terpotong oleh batas panjang pesan DM. Link lokal praktis untuk dikirim lewat WhatsApp atau Telegram.'
      },
      {
        q: 'Bagaimana cara mencetak hasil 4R di percetakan?',
        a: 'Pilih format "Sheet 4R (2 Strip)" di menu Cetak. File beresolusi 1200×1800 px (rasio 4×6 inci) dengan garis potong tengah siap dicetak di kertas foto 4R.'
      }
    ]
  },
  privacy: {
    eyebrow: 'KEBIJAKAN PRIVASI',
    title: 'Privasi Data',
    updated: 'DIPERBARUI DESEMBER 2026',
    sections: [
      {
        h: '1. Pemrosesan Lokal',
        p: 'Foto dari kamera, galeri, tanda tangan, serta riwayat Film Roll Archive disimpan hanya di memori browser lokal (IndexedDB) perangkatmu. Kamu dapat menghapusnya kapan saja lewat tombol Kosongkan di Film Roll.'
      },
      {
        h: '2. Fitur LDR Surprise Mode',
        p: 'Paket LDR (.daybooth.json atau tautan #ldr=...) dibungkus dan dibuka langsung di browser pengirim serta penerima tanpa melewati server Day Booth.'
      },
      {
        h: '3. Fitur Scrapbook 3D Online (Opsional)',
        p: 'Jika kamu secara sadar menekan "Buat Link Online", halaman dan foto terkompresi scrapbook disimpan di penyimpanan cloud Supabase agar bisa dibuka lewat tautan pendek ?book=kode, dan dapat memiliki masa aktif otomatis.'
      }
    ]
  },
  terms: {
    eyebrow: 'SYARAT PENGGUNAAN',
    title: 'Ketentuan Layanan',
    updated: 'DIPERBARUI DESEMBER 2026',
    sections: [
      {
        h: '1. Penggunaan Bebas & Bertanggung Jawab',
        p: 'Day Booth gratis digunakan untuk keperluan pribadi dan kreatif. Dilarang memanfaatkan tautan online Scrapbook untuk konten melanggar hukum, pelecehan, atau materi berbahaya.'
      },
      {
        h: '2. Ketersediaan Arsip Lokal',
        p: 'Membersihkan cache browser atau memakai mode incognito dapat menghapus draf serta Film Roll Archive. Simpan hasil pentingmu menggunakan tombol Cetak / Unduh PNG.'
      }
    ]
  }
};

function getTemplateCatalog() {
  const raw =
    TemplatesMod.TEMPLATES ||
    TemplatesMod.STRIP_TEMPLATES ||
    TemplatesMod.FRAME_TEMPLATES ||
    (Array.isArray(TemplatesMod.default) ? TemplatesMod.default : []);

  const list = Array.isArray(raw) ? [...raw] : [];
  const hasNone = list.some((t) => t && t.id === 'none');
  if (!hasNone) {
    list.unshift({
      id: 'none',
      name: 'Klasik Polos',
      note: 'Darkroom minimal',
      code: 'STD',
      palette: { bg: '#16161B', border: '#2E2E36', text: '#F2EFE9', accent: '#E5A95C' }
    });
  }
  return list;
}

function getStampCatalog() {
  const raw = TemplatesMod.ANALOG_STAMPS || TemplatesMod.STAMPS;
  if (Array.isArray(raw) && raw.length > 0) {
    return raw.some((s) => s.id === 'none') ? raw : [{ id: 'none', name: 'Tanpa' }, ...raw];
  }
  return DEFAULT_STAMPS;
}

const HTML_ESC = {
  '&': '&' + 'amp;',
  '<': '&' + 'lt;',
  '>': '&' + 'gt;',
  '"': '&' + 'quot;',
  "'": '&' + '#39;'
};

function escapeHtml(str) {
  return String(str ?? '').replace(/[&<>"']/g, (ch) => HTML_ESC[ch]);
}


function safeHref(url) {
  if (typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (/^(https?:\/\/|mailto:)/i.test(trimmed)) return trimmed;
  return '';
}

function slugify(str, fallback = 'daybooth') {
  return String(str || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || fallback;
}

/* =====================================================================
   2. Penyimpanan Lokal (IndexedDB: Sesi & Film Roll Archive)
   ===================================================================== */

const SESSION_DB = 'daybooth_session_db';
const SESSION_STORE = 'session';
const SESSION_KEY = 'latest';

const ARCHIVE_DB = 'daybooth_archive_db';
const ARCHIVE_STORE = 'rolls';
const ARCHIVE_MAX = 24;

function openIdb(name, storeName, keyPath = null) {
  return new Promise((resolve, reject) => {
    try {
      const req = indexedDB.open(name, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(storeName)) {
          db.createObjectStore(storeName, keyPath ? { keyPath } : undefined);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    } catch (err) {
      reject(err);
    }
  });
}

async function saveSessionSnapshot(snap) {
  try {
    const db = await openIdb(SESSION_DB, SESSION_STORE);
    const tx = db.transaction(SESSION_STORE, 'readwrite');
    tx.objectStore(SESSION_STORE).put(snap, SESSION_KEY);
  } catch {
    // Mode privat / storage dibatasi
  }
}

async function loadSessionSnapshot() {
  try {
    const db = await openIdb(SESSION_DB, SESSION_STORE);
    return await new Promise((resolve) => {
      const tx = db.transaction(SESSION_STORE, 'readonly');
      const req = tx.objectStore(SESSION_STORE).get(SESSION_KEY);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

async function clearSessionSnapshot() {
  try {
    const db = await openIdb(SESSION_DB, SESSION_STORE);
    const tx = db.transaction(SESSION_STORE, 'readwrite');
    tx.objectStore(SESSION_STORE).delete(SESSION_KEY);
  } catch {
    // Abaikan
  }
}

async function getAllArchiveItems() {
  try {
    const db = await openIdb(ARCHIVE_DB, ARCHIVE_STORE, 'id');
    const items = await new Promise((resolve) => {
      const tx = db.transaction(ARCHIVE_STORE, 'readonly');
      const req = tx.objectStore(ARCHIVE_STORE).getAll();
      req.onsuccess = () => resolve(Array.isArray(req.result) ? req.result : []);
      req.onerror = () => resolve([]);
    });
    return items.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  } catch {
    return [];
  }
}

async function putArchiveItem(item) {
  const db = await openIdb(ARCHIVE_DB, ARCHIVE_STORE, 'id');
  await new Promise((resolve, reject) => {
    const tx = db.transaction(ARCHIVE_STORE, 'readwrite');
    tx.objectStore(ARCHIVE_STORE).put(item);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });

  // Batasi jumlah arsip agar ruang browser tetap lega
  const all = await getAllArchiveItems();
  if (all.length > ARCHIVE_MAX) {
    const toRemove = all.slice(ARCHIVE_MAX);
    const tx = db.transaction(ARCHIVE_STORE, 'readwrite');
    const store = tx.objectStore(ARCHIVE_STORE);
    toRemove.forEach((r) => store.delete(r.id));
  }
}

async function deleteArchiveItem(id) {
  const db = await openIdb(ARCHIVE_DB, ARCHIVE_STORE, 'id');
  await new Promise((resolve, reject) => {
    const tx = db.transaction(ARCHIVE_STORE, 'readwrite');
    tx.objectStore(ARCHIVE_STORE).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function clearAllArchiveItems() {
  const db = await openIdb(ARCHIVE_DB, ARCHIVE_STORE, 'id');
  await new Promise((resolve, reject) => {
    const tx = db.transaction(ARCHIVE_STORE, 'readwrite');
    tx.objectStore(ARCHIVE_STORE).clear();
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

/* =====================================================================
   3. LDR Surprise Mode — Codec Lokal Mandiri (DBLDR1.)
   ===================================================================== */

const LDR_PREFIX = 'DBLDR1.';
const LDR_KEY_LEN = 16;

function bytesToBase64Url(bytes) {
  const CHUNK = 0x2000;
  const parts = [];
  for (let i = 0; i < bytes.length; i += CHUNK) {
    const sub = bytes.subarray(i, i + CHUNK);
    let s = '';
    for (let j = 0; j < sub.length; j++) s += String.fromCharCode(sub[j]);
    parts.push(s);
  }
  return btoa(parts.join('')).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlToBytes(b64u) {
  const clean = b64u.replace(/-/g, '+').replace(/_/g, '/');
  const pad = clean.length % 4;
  const padded = pad ? clean + '='.repeat(4 - pad) : clean;
  const bin = atob(padded);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

function sealXorBytes(payloadBytes) {
  const key = new Uint8Array(LDR_KEY_LEN);
  if (crypto?.getRandomValues) crypto.getRandomValues(key);
  else for (let i = 0; i < LDR_KEY_LEN; i++) key[i] = Math.floor(Math.random() * 256);
  const out = new Uint8Array(1 + LDR_KEY_LEN + payloadBytes.length);
  out[0] = LDR_KEY_LEN;
  out.set(key, 1);
  for (let i = 0; i < payloadBytes.length; i++) {
    out[1 + LDR_KEY_LEN + i] = payloadBytes[i] ^ key[i % LDR_KEY_LEN] ^ ((i * 37) & 0xff);
  }
  return out;
}

function unsealXorBytes(packed) {
  if (!packed || packed.length < 2) throw new Error('Token LDR tidak valid.');
  const kLen = packed[0];
  if (kLen < 4 || packed.length <= 1 + kLen) throw new Error('Struktur token LDR rusak.');
  const key = packed.subarray(1, 1 + kLen);
  const data = packed.subarray(1 + kLen);
  const out = new Uint8Array(data.length);
  for (let i = 0; i < data.length; i++) {
    out[i] = data[i] ^ key[i % kLen] ^ ((i * 37) & 0xff);
  }
  return out;
}

function extractLdrToken(raw) {
  if (!raw || typeof raw !== 'string') return '';
  const text = raw.trim();
  const hMatch = text.match(/[#&?]ldr=([A-Za-z0-9._-]+)/);
  if (hMatch && hMatch[1]) return hMatch[1];
  const tMatch = text.match(/(DBLDR1\.[A-Za-z0-9_-]+)/);
  if (tMatch && tMatch[1]) return tMatch[1];
  return text.startsWith(LDR_PREFIX) ? text : '';
}

function compressDataUrl(src, maxSide, quality) {
  return new Promise((resolve, reject) => {
    loadImage(src)
      .then((img) => {
        const iw = img.naturalWidth || img.width;
        const ih = img.naturalHeight || img.height;
        const scale = Math.min(1, maxSide / Math.max(iw, ih));
        const c = document.createElement('canvas');
        c.width = Math.max(2, Math.round(iw * scale));
        c.height = Math.max(2, Math.round(ih * scale));
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        const webp = c.toDataURL('image/webp', quality);
        resolve(webp.startsWith('data:image/webp') ? webp : c.toDataURL('image/jpeg', quality));
      })
      .catch(reject);
  });
}

async function encodeLdrPack(packObj, { forFile = false } = {}) {
  const presets = forFile
    ? [{ w: 920, q: 0.82 }]
    : [
        { w: 460, q: 0.62 },
        { w: 360, q: 0.52 },
        { w: 280, q: 0.44 }
      ];

  let token = '';
  for (const preset of presets) {
    const compressedSlots = [];
    for (const s of packObj.slots) {
      if (s && s.src) {
        const cSrc = await compressDataUrl(s.src, preset.w, preset.q);
        compressedSlots.push({ src: cSrc, zoom: s.zoom ?? 1, panX: s.panX ?? 0, panY: s.panY ?? 0 });
      } else {
        compressedSlots.push(null);
      }
    }
    const payload = {
      v: 1,
      stage: packObj.stage || 'part1',
      layout: packObj.layout || '4',
      fromName: String(packObj.fromName || '').slice(0, 20),
      replyName: String(packObj.replyName || '').slice(0, 20),
      note: String(packObj.note || '').slice(0, 80),
      film: packObj.film || 'natural',
      paperTone: packObj.paperTone || 'obsidian',
      template: packObj.template || 'none',
      slots: compressedSlots,
      createdAt: Date.now()
    };
    const bytes = new TextEncoder().encode(JSON.stringify(payload));
    token = LDR_PREFIX + bytesToBase64Url(sealXorBytes(bytes));
    if (forFile || token.length <= 16000) break;
  }

  const baseUrl = window.location.href.split('#')[0];
  return {
    token,
    url: `${baseUrl}#ldr=${token}`,
    approxKB: Math.max(1, Math.round((token.length * 0.75) / 1024)),
    isLong: token.length > 15000
  };
}

function decodeLdrTokenSafe(rawInput) {
  const token = extractLdrToken(rawInput);
  if (token && token.startsWith(LDR_PREFIX)) {
    try {
      const packed = base64UrlToBytes(token.slice(LDR_PREFIX.length));
      const plain = unsealXorBytes(packed);
      const parsed = JSON.parse(new TextDecoder().decode(plain));
      if (parsed && Array.isArray(parsed.slots)) return parsed;
    } catch {
      throw new Error('Kode rahasia rusak atau terpotong. Minta pengirim memakai File HD (.daybooth.json).');
    }
  }

  // Fallback: coba decoder dari ldr.js lama jika masih dipakai untuk tautan terdahulu
  const legacyDecode = LdrMod.decodeLdrToken || LdrMod.decodeToken || LdrMod.unpackLdr;
  if (typeof legacyDecode === 'function') {
    const legacy = legacyDecode(rawInput);
    if (legacy && Array.isArray(legacy.slots)) return legacy;
  }

  throw new Error('Format tautan atau kode LDR tidak dikenali.');
}

function parseLdrFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const text = String(reader.result || '').trim();
        if (text.startsWith('{')) {
          const parsed = JSON.parse(text);
          if (parsed.token) return resolve(decodeLdrTokenSafe(parsed.token));
          if (parsed.pack && Array.isArray(parsed.pack.slots)) return resolve(parsed.pack);
          if (Array.isArray(parsed.slots)) return resolve(parsed);
        }
        resolve(decodeLdrTokenSafe(text));
      } catch (err) {
        reject(err instanceof Error ? err : new Error('File LDR tidak valid.'));
      }
    };
    reader.onerror = () => reject(new Error('Gagal membaca file dari perangkat.'));
    reader.readAsText(file);
  });
}

/* =====================================================================
   4. Encoder GIF89a Mandiri (256 Warna: 6×6×6 RGB + 40 Grayscale)
   ===================================================================== */

function buildGifPalette() {
  const pal = new Uint8Array(256 * 3);
  let idx = 0;
  for (let r = 0; r < 6; r++) {
    for (let g = 0; g < 6; g++) {
      for (let b = 0; b < 6; b++) {
        pal[idx++] = Math.round((r * 255) / 5);
        pal[idx++] = Math.round((g * 255) / 5);
        pal[idx++] = Math.round((b * 255) / 5);
      }
    }
  }
  for (let i = 0; i < 40; i++) {
    const v = Math.round((i * 255) / 39);
    pal[idx++] = v;
    pal[idx++] = v;
    pal[idx++] = v;
  }
  return pal;
}

function quantizeRgbaToGifIndices(rgbaData) {
  const pxCount = rgbaData.length / 4;
  const indices = new Uint8Array(pxCount);
  for (let i = 0, p = 0; i < pxCount; i++, p += 4) {
    const r = rgbaData[p];
    const g = rgbaData[p + 1];
    const b = rgbaData[p + 2];
    const hi = r > g ? (r > b ? r : b) : (g > b ? g : b);
    const lo = r < g ? (r < b ? r : b) : (g < b ? g : b);
    if (hi - lo <= 8) {
      const gray = Math.round((0.299 * r + 0.587 * g + 0.114 * b) * (39 / 255));
      indices[i] = 216 + (gray < 0 ? 0 : gray > 39 ? 39 : gray);
    } else {
      const ri = Math.round((r * 5) / 255);
      const gi = Math.round((g * 5) / 255);
      const bi = Math.round((b * 5) / 255);
      indices[i] = ri * 36 + gi * 6 + bi;
    }
  }
  return indices;
}

function lzwEncodeGif(indices, minCodeSize = 8) {
  const clearCode = 1 << minCodeSize;
  const eoiCode = clearCode + 1;
  let codeSize = minCodeSize + 1;
  let maxCode = 1 << codeSize;
  let nextCode = eoiCode + 1;

  const outBytes = [];
  let bitBuf = 0;
  let bitCount = 0;

  const emitBits = (code, bits) => {
    bitBuf |= code << bitCount;
    bitCount += bits;
    while (bitCount >= 8) {
      outBytes.push(bitBuf & 0xff);
      bitBuf >>>= 8;
      bitCount -= 8;
    }
  };

  const HSIZE = 5003;
  const htab = new Int32Array(HSIZE);
  const codetab = new Int32Array(HSIZE);
  htab.fill(-1);

  const resetTable = () => {
    htab.fill(-1);
    nextCode = eoiCode + 1;
    codeSize = minCodeSize + 1;
    maxCode = 1 << codeSize;
  };

  emitBits(clearCode, codeSize);
  let ent = indices[0];

  for (let i = 1; i < indices.length; i++) {
    const c = indices[i];
    const fcode = (ent << 8) | c;
    let idx = (Math.imul(fcode, 2654435761) >>> 0) % HSIZE;
    let found = false;

    while (htab[idx] !== -1) {
      if (htab[idx] === fcode) {
        ent = codetab[idx];
        found = true;
        break;
      }
      idx++;
      if (idx >= HSIZE) idx = 0;
    }

    if (!found) {
      emitBits(ent, codeSize);
      if (nextCode < 4096) {
        if (nextCode >= maxCode) {
          codeSize++;
          maxCode = 1 << codeSize;
        }
        htab[idx] = fcode;
        codetab[idx] = nextCode++;
      } else {
        emitBits(clearCode, codeSize);
        resetTable();
      }
      ent = c;
    }
  }

  emitBits(ent, codeSize);
  emitBits(eoiCode, codeSize);
  if (bitCount > 0) outBytes.push(bitBuf & 0xff);

  const blocks = [minCodeSize];
  for (let off = 0; off < outBytes.length; off += 255) {
    const len = Math.min(255, outBytes.length - off);
    blocks.push(len);
    for (let j = 0; j < len; j++) blocks.push(outBytes[off + j]);
  }
  blocks.push(0);
  return blocks;
}

function encodeGif89a(width, height, framesRgba, delayCs = 12) {
  const palette = buildGifPalette();
  const chunks = [];
  const push = (arr) => chunks.push(arr instanceof Uint8Array ? arr : new Uint8Array(arr));

  // Header GIF89a + Logical Screen Descriptor
  push([
    0x47, 0x49, 0x46, 0x38, 0x39, 0x61,
    width & 0xff, (width >> 8) & 0xff,
    height & 0xff, (height >> 8) & 0xff,
    0xf7, 0x00, 0x00
  ]);
  push(palette);

  // Netscape 2.0 Infinite Loop Extension
  push([
    0x21, 0xff, 0x0b,
    0x4e, 0x45, 0x54, 0x53, 0x43, 0x41, 0x50, 0x45, 0x32, 0x2e, 0x30,
    0x03, 0x01, 0x00, 0x00, 0x00
  ]);

  const dLo = delayCs & 0xff;
  const dHi = (delayCs >> 8) & 0xff;

  for (let f = 0; f < framesRgba.length; f++) {
    push([0x21, 0xf9, 0x04, 0x04, dLo, dHi, 0x00, 0x00]);
    push([
      0x2c, 0x00, 0x00, 0x00, 0x00,
      width & 0xff, (width >> 8) & 0xff,
      height & 0xff, (height >> 8) & 0xff,
      0x00
    ]);
    const indices = quantizeRgbaToGifIndices(framesRgba[f]);
    push(lzwEncodeGif(indices, 8));
  }

  push([0x3b]);
  return new Blob(chunks, { type: 'image/gif' });
}

/* =====================================================================
   5. State Utama & Helper DOM
   ===================================================================== */

const state = {
  view: 'lobby',
  layout: '4',
  film: 'natural',
  paperTone: 'obsidian',
  template: 'none',
  useTemplatePalette: true,
  stamp: 'none',
  poseGuide: 'off',
  ringLight: 'off',
  timer: 3,
  mirror: true,
  sound: true,
  clap: false,
  peace: false,
  exposure: 0,
  contrast: 0,
  grain: 22,
  leak: 12,
  vignette: 28,
  caption: 'DAY BOOTH',
  dateStamp: true,
  showSignature: true,
  sigInk: 'auto',
  signatureData: null,
  sigStrokes: [],
  customFrame: null,
  slots: [null, null, null, null],
  activeSlotIdx: 0,
  swapSourceIdx: null,
  retakeTargetIdx: null,
  dragMode: false,
  // LDR turn-based state
  ldr: null,
  // Live preview state
  livePlaying: false
};

const el = {};
let mediaStream = null;
let facingMode = 'user';
let isCapturing = false;
let countdownTimer = null;
let audioCtx = null;

// Rolling Live Photo Buffer (untuk Moving Strip langsung tanpa shutter lag)
const liveBuffer = [];
let liveBufferTimer = null;
const LIVE_MAX_FRAMES = 8;

// Clap Trigger audio
let micStream = null;
let clapRaf = null;
let clapCooldownUntil = 0;

// Peace Gesture controller
let peaceCtrl = null;
const PEACE_RING_CIRC = 2 * Math.PI * 28;

// Export / Temp URLs
let currentExportBlob = null;
let currentExportUrl = null;
let currentExportFilename = 'day-booth.png';
let currentExportFormat = 'strip';
let motionOrient = 'strip';
let motionMode = 'boomerang';
let livePreviewRaf = null;
let livePreviewStart = 0;

// LDR temp state
let ldrDraftLayout = '4';
let pendingInvitePack = null;
let ldrPackedLink = '';
let ldrPackedToken = '';
let ldrPackedBlob = null;
let ldrPackedFilename = 'daybooth-ldr.daybooth.json';
let ldrPackedUrl = null;

// Misc timers
let toastTimer = null;
let sessionSaveTimer = null;
let labRenderQueued = false;
let labRenderActive = false;

// Scrapbook controller
let scrapbook = null;
let artefak = null;

function q(id) {
  return document.getElementById(id);
}

function cacheElements() {
  const ids = [
    'ring-light', 'flash-overlay', 'db-toast',
    'inapp-banner', 'btn-copy-link', 'btn-close-inapp',
    'view-lobby', 'view-booth', 'view-lab',
    'btn-start-camera', 'btn-lobby-upload', 'btn-open-ldr', 'btn-open-scrapbook',
    'btn-open-archive', 'archive-count', 'btn-open-artefak', 'btn-open-gift', 'btn-open-faq-lobby',
    'btn-resume-session', 'resume-label',
    'footer-tiktok-link', 'footer-tiktok-handle', 'footer-contact-links', 'footer-copy',
    'btn-back-lobby', 'hud-exp', 'hud-film', 'hud-mic-badge', 'hud-peace-badge', 'btn-goto-lab',
    'viewfinder-box', 'camera-video', 'camera-fallback', 'btn-retry-cam', 'btn-fallback-upload',
    'pose-guide', 'm-btn-peace', 'm-peace-text', 'm-btn-pose', 'm-pose-text',
    'peace-indicator', 'peace-ring-fg', 'peace-label',
    'countdown-overlay', 'countdown-num', 'capture-status',
    'mobile-slot-rail', 'm-btn-flip', 'm-btn-upload', 'm-btn-shutter', 'm-btn-ring', 'm-btn-drawer',
    'booth-dock', 'btn-close-dock', 'booth-film-chips', 'dock-slots',
    'toggle-mirror', 'toggle-sound', 'toggle-clap', 'toggle-peace', 'peace-status-note',
    'btn-clear-slots', 'd-btn-flip', 'd-btn-upload', 'd-btn-shutter', 'd-btn-lab',
    'btn-lab-back', 'btn-new-session', 'btn-open-export',
    'strip-frame-wrap', 'lab-canvas', 'btn-toggle-live', 'live-preview-label',
    'btn-toggle-drag', 'btn-lab-to-scrapbook', 'btn-save-archive',
    'ldr-lab-banner', 'ldr-lab-text', 'btn-ldr-return', 'lab-hint',
    'lab-film-grid', 'slider-exposure', 'val-exposure', 'btn-reset-exposure',
    'slider-contrast', 'val-contrast', 'btn-reset-contrast',
    'slider-grain', 'val-grain', 'slider-leak', 'val-leak', 'slider-vignette', 'val-vignette',
    'template-grid', 'toggle-template-palette', 'paper-tone-grid',
    'btn-upload-frame', 'btn-remove-frame',
    'swap-status', 'lab-slot-thumbs', 'slot-edit-controls',
    'btn-slot-retake', 'btn-slot-replace', 'btn-slot-swap', 'btn-slot-delete',
    'slider-zoom', 'val-zoom', 'slider-pan-x', 'val-pan-x', 'slider-pan-y', 'val-pan-y',
    'input-caption', 'stamp-grid', 'toggle-datestamp', 'toggle-signature',
    'btn-clear-sig', 'sig-pad-wrap', 'sig-canvas', 'sig-placeholder',
    'export-modal', 'modal-backdrop', 'btn-close-export',
    'motion-options', 'motion-static-note', 'btn-render-motion',
    'export-preview-box', 'export-preview-img', 'export-preview-video', 'export-helper',
    'btn-download-file', 'btn-share-file',
    'export-loading', 'motion-live-canvas', 'export-progress-bar', 'export-loading-text',
    'ldr-modal', 'ldr-backdrop', 'btn-close-ldr', 'ldr-tabs',
    'ldr-panel-create', 'ldr-panel-join', 'ldr-my-name', 'ldr-my-note', 'btn-ldr-start-create',
    'ldr-join-form', 'ldr-token-input', 'btn-ldr-decode-token', 'btn-ldr-upload-file', 'ldr-join-error',
    'ldr-invite-card', 'ldr-invite-meta', 'ldr-invite-title', 'ldr-invite-note', 'ldr-invite-slots',
    'btn-ldr-accept', 'btn-ldr-reset-join',
    'ldr-seal-modal', 'ldr-seal-backdrop', 'btn-close-seal',
    'ldr-seal-pre', 'ldr-seal-thumbs', 'ldr-return-name-wrap', 'ldr-return-name', 'ldr-seal-desc',
    'btn-ldr-generate-pack', 'btn-ldr-retake-part', 'ldr-seal-loading', 'ldr-seal-ready',
    'btn-ldr-download-file', 'btn-ldr-share-file', 'ldr-link-size', 'ldr-link-warning',
    'btn-ldr-copy-link', 'btn-ldr-wa', 'btn-ldr-copy-code', 'ldr-share-toast', 'btn-ldr-finish-lobby',
    'ldr-reveal-overlay', 'ldr-reveal-eyebrow', 'ldr-reveal-title', 'ldr-reveal-desc', 'btn-ldr-do-reveal',
    'archive-modal', 'archive-backdrop', 'btn-archive-clear', 'btn-close-archive', 'archive-empty', 'archive-grid',
    'legal-modal', 'legal-backdrop', 'legal-eyebrow', 'legal-title', 'btn-close-legal', 'legal-body',
    'file-multi-input', 'file-single-input', 'file-frame-input', 'file-ldr-input'
  ];
  ids.forEach((id) => {
    el[id.replace(/-([a-z])/g, (_, c) => c.toUpperCase())] = q(id);
  });
}

function showToast(msg) {
  if (!el.dbToast) return;
  el.dbToast.textContent = msg;
  el.dbToast.classList.remove('hidden');
  requestAnimationFrame(() => el.dbToast.classList.add('show'));
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.dbToast.classList.remove('show');
    setTimeout(() => el.dbToast.classList.add('hidden'), 240);
  }, 2600);
}

function getSlotCount() {
  return getLayoutSpec(state.layout).count;
}

function ensureSlotArray() {
  while (state.slots.length < 4) state.slots.push(null);
}

function getFilledCount(limit = getSlotCount()) {
  let count = 0;
  for (let i = 0; i < limit; i++) {
    if (state.slots[i] && state.slots[i].src) count++;
  }
  return count;
}

function getNextTargetSlotIndex() {
  if (state.retakeTargetIdx !== null && state.retakeTargetIdx < getSlotCount()) {
    return state.retakeTargetIdx;
  }
  if (state.ldr && state.ldr.slotRange) {
    for (const idx of state.ldr.slotRange) {
      if (!state.slots[idx] || !state.slots[idx].src) return idx;
    }
    return -1;
  }
  const limit = getSlotCount();
  for (let i = 0; i < limit; i++) {
    if (!state.slots[i] || !state.slots[i].src) return i;
  }
  return -1;
}

function isLdrCompleteReady() {
  if (!state.ldr) return false;
  return state.ldr.slotRange.every((idx) => state.slots[idx] && state.slots[idx].src);
}

function setView(viewName) {
  state.view = viewName;
  el.viewLobby.classList.toggle('active', viewName === 'lobby');
  el.viewBooth.classList.toggle('active', viewName === 'booth');
  el.viewLab.classList.toggle('active', viewName === 'lab');

  if (viewName === 'booth') {
    startCamera();
    if (state.clap) startClapListener();
    if (state.peace) startPeaceDetector();
    syncBoothUI();
    window.scrollTo(0, 0);
  } else {
    stopCamera();
    stopClapListener();
    stopPeaceDetector();
    el.boothDock.classList.remove('open');
  }

  if (viewName === 'lab') {
    syncLabUI();
    scheduleLabRender();
    syncLiveButtonVisibility();
    window.scrollTo(0, 0);
  } else {
    stopLivePreview();
  }
}

/* =====================================================================
   6. Audio Shutter & Flash
   ===================================================================== */

function ensureAudio() {
  if (!audioCtx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (Ctx) audioCtx = new Ctx();
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playShutterSound() {
  if (!state.sound) return;
  const ctx = ensureAudio();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    const len = Math.floor(ctx.sampleRate * 0.08);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.015));
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filt = ctx.createBiquadFilter();
    filt.type = 'highpass';
    filt.frequency.value = 1200;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.32, now);
    gain.gain.exponentialRampToValueAtTime(0.004, now + 0.08);
    src.connect(filt).connect(gain).connect(ctx.destination);
    src.start(now);

    const osc = ctx.createOscillator();
    const g2 = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(190, now);
    osc.frequency.exponentialRampToValueAtTime(65, now + 0.055);
    g2.gain.setValueAtTime(0.16, now);
    g2.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    osc.connect(g2).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.065);
  } catch {
    // Abaikan audio error
  }
}

function triggerFlash() {
  el.flashOverlay.classList.add('active');
  el.flashOverlay.style.opacity = '0.92';
  setTimeout(() => {
    el.flashOverlay.style.opacity = '0';
    el.flashOverlay.classList.remove('active');
  }, 140);
}

/* =====================================================================
   7. Auto-Save Sesi & In-App Browser Shield
   ===================================================================== */

function scheduleSessionSave() {
  if (state.ldr && state.ldr.locked) return;
  if (sessionSaveTimer) clearTimeout(sessionSaveTimer);
  sessionSaveTimer = setTimeout(() => {
    const filled = getFilledCount();
    if (filled === 0) return;
    saveSessionSnapshot({
      layout: state.layout,
      film: state.film,
      paperTone: state.paperTone,
      template: state.template,
      useTemplatePalette: state.useTemplatePalette,
      stamp: state.stamp,
      exposure: state.exposure,
      contrast: state.contrast,
      grain: state.grain,
      leak: state.leak,
      vignette: state.vignette,
      caption: state.caption,
      dateStamp: state.dateStamp,
      showSignature: state.showSignature,
      sigInk: state.sigInk,
      sigStrokes: state.sigStrokes,
      slots: state.slots.map((s) =>
        s && s.src
          ? { src: s.src, zoom: s.zoom ?? 1, panX: s.panX ?? 0, panY: s.panY ?? 0 }
          : null
      ),
      updatedAt: Date.now()
    });
  }, 450);
}

async function checkResumeSession() {
  const saved = await loadSessionSnapshot();
  if (!saved || !Array.isArray(saved.slots)) return;
  const count = saved.slots.filter((s) => s && s.src).length;
  if (count === 0) return;
  const total = getLayoutSpec(saved.layout || '4').count;
  el.resumeLabel.textContent = `Lanjutkan sesi terakhir (${count}/${total} frame)`;
  el.btnResumeSession.classList.remove('hidden');
  el.btnResumeSession.onclick = () => {
    Object.assign(state, {
      layout: saved.layout || '4',
      film: saved.film || 'natural',
      paperTone: saved.paperTone || 'obsidian',
      template: saved.template || 'none',
      useTemplatePalette: saved.useTemplatePalette !== false,
      stamp: saved.stamp || 'none',
      exposure: Number(saved.exposure) || 0,
      contrast: Number(saved.contrast) || 0,
      grain: saved.grain ?? 22,
      leak: saved.leak ?? 12,
      vignette: saved.vignette ?? 28,
      caption: saved.caption || 'DAY BOOTH',
      dateStamp: saved.dateStamp !== false,
      showSignature: saved.showSignature !== false,
      sigInk: saved.sigInk || 'auto',
      sigStrokes: Array.isArray(saved.sigStrokes) ? saved.sigStrokes : [],
      slots: [0, 1, 2, 3].map((i) => saved.slots[i] || null),
      ldr: null
    });
    renderSignatureFromStrokes();
    setView('lab');
  };
}

function detectInAppBrowser() {
  const ua = navigator.userAgent || '';
  const isInApp = /TikTok|BytedanceWebview|Instagram|FBAN|FBAV|Line\/|musical_ly|Snapchat/i.test(ua);
  if (isInApp) {
    el.inappBanner.classList.remove('hidden');
  }
}

/* =====================================================================
   8. Kamera, Live Photo Buffer, Pose Guide & Ring-Light
   ===================================================================== */

async function startCamera() {
  if (mediaStream) {
    applyVideoMirrorAndFilter();
    startLiveBufferSampling();
    return;
  }
  el.cameraFallback.classList.add('hidden');
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    el.cameraFallback.classList.remove('hidden');
    return;
  }
  try {
    mediaStream = await navigator.mediaDevices.getUserMedia({
      video: {
        facingMode: { ideal: facingMode },
        width: { ideal: 1280 },
        height: { ideal: 960 }
      },
      audio: false
    });
    el.cameraVideo.srcObject = mediaStream;
    await el.cameraVideo.play().catch(() => {});
    applyVideoMirrorAndFilter();
    startLiveBufferSampling();
  } catch {
    el.cameraFallback.classList.remove('hidden');
  }
}

function stopCamera() {
  stopLiveBufferSampling();
  if (mediaStream) {
    mediaStream.getTracks().forEach((t) => t.stop());
    mediaStream = null;
  }
  el.cameraVideo.srcObject = null;
}

function applyVideoMirrorAndFilter() {
  el.cameraVideo.style.transform = state.mirror && facingMode === 'user' ? 'scaleX(-1)' : 'none';
  el.cameraVideo.style.filter = buildLiveCssFilter(state.film, state.exposure, state.contrast);
}

function startLiveBufferSampling() {
  stopLiveBufferSampling();
  liveBuffer.length = 0;
  const sampleCanvas = document.createElement('canvas');
  const sCtx = sampleCanvas.getContext('2d');

  liveBufferTimer = setInterval(() => {
    const v = el.cameraVideo;
    if (!mediaStream || !v.videoWidth || !v.videoHeight || isCapturing) return;
    const targetW = 320;
    const targetH = Math.round((v.videoHeight / v.videoWidth) * targetW);
    sampleCanvas.width = targetW;
    sampleCanvas.height = targetH;
    sCtx.save();
    if (state.mirror && facingMode === 'user') {
      sCtx.translate(targetW, 0);
      sCtx.scale(-1, 1);
    }
    sCtx.drawImage(v, 0, 0, targetW, targetH);
    sCtx.restore();
    try {
      const url = sampleCanvas.toDataURL('image/jpeg', 0.58);
      liveBuffer.push(url);
      if (liveBuffer.length > LIVE_MAX_FRAMES) liveBuffer.shift();
    } catch {
      // Abaikan frame error
    }
  }, 150);
}

function stopLiveBufferSampling() {
  if (liveBufferTimer) {
    clearInterval(liveBufferTimer);
    liveBufferTimer = null;
  }
}

function captureStillFromVideo() {
  const v = el.cameraVideo;
  if (!mediaStream || !v.videoWidth || !v.videoHeight) return null;
  const c = document.createElement('canvas');
  c.width = v.videoWidth;
  c.height = v.videoHeight;
  const ctx = c.getContext('2d');
  if (state.mirror && facingMode === 'user') {
    ctx.translate(c.width, 0);
    ctx.scale(-1, 1);
  }
  ctx.drawImage(v, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', 0.9);
}

function applyRingLight(mode) {
  state.ringLight = mode;
  const map = {
    off: '',
    cool: 'inset 0 0 0 26px rgba(226, 240, 255, 0.88), inset 0 0 90px rgba(226, 240, 255, 0.35)',
    golden: 'inset 0 0 0 26px rgba(255, 221, 166, 0.9), inset 0 0 90px rgba(255, 198, 120, 0.35)',
    rose: 'inset 0 0 0 26px rgba(255, 206, 214, 0.88), inset 0 0 90px rgba(255, 170, 190, 0.35)'
  };
  el.ringLight.dataset.ring = mode;
  el.ringLight.style.boxShadow = map[mode] || '';
  el.ringLight.classList.toggle('active', mode !== 'off');
  document.querySelectorAll('#ring-selector .seg-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.ring === mode);
  });
}

function applyPoseGuide(mode) {
  state.poseGuide = mode;
  const pg = el.poseGuide;
  pg.className = 'pose-guide';
  pg.innerHTML = '';

  if (mode === 'off') {
    pg.classList.add('hidden');
  } else if (mode === 'grid') {
  pg.classList.add('mode-grid');
  pg.innerHTML = `
    <svg class="pose-guide-svg" viewBox="0 0 300 300" preserveAspectRatio="none">
      <line x1="100" y1="0" x2="100" y2="300" stroke="rgba(242,239,233,0.38)" stroke-width="1" vector-effect="non-scaling-stroke" />
      <line x1="200" y1="0" x2="200" y2="300" stroke="rgba(242,239,233,0.38)" stroke-width="1" vector-effect="non-scaling-stroke" />
      <line x1="0" y1="100" x2="300" y2="100" stroke="rgba(242,239,233,0.38)" stroke-width="1" vector-effect="non-scaling-stroke" />
      <line x1="0" y1="200" x2="300" y2="200" stroke="rgba(242,239,233,0.38)" stroke-width="1" vector-effect="non-scaling-stroke" />
    </svg>`;
  } else if (mode === 'duo') {
    pg.innerHTML = `
      <svg class="pose-guide-svg" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice">
        <ellipse cx="132" cy="118" rx="44" ry="56" fill="none" stroke="rgba(242,239,233,0.48)" stroke-width="1.5" stroke-dasharray="6 5" />
        <path d="M44 300 C48 228, 86 198, 132 198 C178 198, 202 228, 204 300" fill="none" stroke="rgba(242,239,233,0.38)" stroke-width="1.5" stroke-dasharray="6 5" />
        <ellipse cx="268" cy="118" rx="44" ry="56" fill="none" stroke="rgba(229,169,92,0.52)" stroke-width="1.5" stroke-dasharray="6 5" />
        <path d="M196 300 C198 228, 222 198, 268 198 C314 198, 352 228, 356 300" fill="none" stroke="rgba(229,169,92,0.42)" stroke-width="1.5" stroke-dasharray="6 5" />
      </svg>`;
  }

  document.querySelectorAll('#pose-selector .seg-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.pose === mode);
  });
  const labelMap = { off: 'Guide', grid: 'Grid', solo: 'Solo', duo: 'Duo' };
  el.mPoseText.textContent = labelMap[mode] || 'Guide';
  el.mBtnPose.classList.toggle('active', mode !== 'off');
}

/* =====================================================================
   9. Clap Trigger & Peace Sign Adapter
   ===================================================================== */

async function startClapListener() {
  if (micStream || !navigator.mediaDevices?.getUserMedia) return;
  try {
    micStream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
    const ctx = ensureAudio();
    const src = ctx.createMediaStreamSource(micStream);
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 512;
    src.connect(analyser);
    const buf = new Uint8Array(analyser.fftSize);
    el.hudMicBadge.classList.remove('hidden');

    const loop = () => {
      if (!micStream) return;
      analyser.getByteTimeDomainData(buf);
      let peak = 0;
      for (let i = 0; i < buf.length; i++) {
        const v = Math.abs(buf[i] - 128) / 128;
        if (v > peak) peak = v;
      }
      if (peak > 0.56 && Date.now() > clapCooldownUntil && !isCapturing && state.view === 'booth') {
        clapCooldownUntil = Date.now() + 2600;
        triggerShutterSequence();
      }
      clapRaf = requestAnimationFrame(loop);
    };
    loop();
  } catch {
    state.clap = false;
    el.toggleClap.checked = false;
    el.hudMicBadge.classList.add('hidden');
    showToast('Izin mikrofon ditolak untuk Clap Trigger.');
  }
}

function stopClapListener() {
  if (clapRaf) {
    cancelAnimationFrame(clapRaf);
    clapRaf = null;
  }
  if (micStream) {
    micStream.getTracks().forEach((t) => t.stop());
    micStream = null;
  }
  el.hudMicBadge.classList.add('hidden');
}

function setPeaceRingProgress(progress01) {
  const clamped = Math.max(0, Math.min(1, Number(progress01) || 0));
  el.peaceRingFg.style.strokeDasharray = `${PEACE_RING_CIRC}`;
  el.peaceRingFg.style.strokeDashoffset = `${PEACE_RING_CIRC * (1 - clamped)}`;
  if (clamped > 0.04) {
    el.peaceIndicator.classList.remove('hidden');
    el.peaceLabel.textContent = clamped >= 0.95 ? 'JEPRET!' : 'TAHAN';
  } else {
    el.peaceIndicator.classList.add('hidden');
  }
}

async function startPeaceDetector() {
  stopPeaceDetector();
  const PeaceCls = GestureMod.PeaceGestureController;

  if (typeof PeaceCls !== 'function') {
    el.peaceStatusNote.textContent = '(OFF)';
    showToast('PeaceGestureController tidak ditemukan di js/gesture.js.');
    state.peace = false;
    el.togglePeace.checked = false;
    return;
  }

  if (!mediaStream) {
    el.peaceStatusNote.textContent = '(CAM?)';
    showToast('Aktifkan kamera terlebih dahulu sebelum menyalakan Peace Sign.');
    state.peace = false;
    el.togglePeace.checked = false;
    return;
  }

  let ctrl = null;
  try {
    ctrl = new PeaceCls({
      videoEl: el.cameraVideo,
      isPausedFn: () => isCapturing || state.view !== 'booth' || !mediaStream,
      onStateChange: (status) => {
        const raw = typeof status === 'string' ? status : (status?.state || status?.status || '');
        const labelMap = {
          loading: 'LOAD',
          ready: 'ON',
          active: 'ON',
          detecting: 'ON',
          tracking: 'ON',
          paused: 'PAUSE',
          error: 'ERR',
          off: 'OFF'
        };
        const mapped = labelMap[String(raw).toLowerCase()] || String(raw).toUpperCase().slice(0, 8);
        if (mapped) el.peaceStatusNote.textContent = `(${mapped})`;
      },
      onProgress: (p) => {
        const val = typeof p === 'number' ? p : (p?.progress ?? 0);
        setPeaceRingProgress(val);
      },
      onTrigger: () => {
        setPeaceRingProgress(0);
        if (isCapturing || state.view !== 'booth') return;
        triggerShutterSequence();
      }
    });

    peaceCtrl = ctrl;
    el.hudPeaceBadge.classList.remove('hidden');
    el.mBtnPeace.classList.add('active');
    el.mPeaceText.textContent = 'On';
    el.peaceStatusNote.textContent = '(LOAD)';

    if (typeof ctrl.start === 'function') {
      await ctrl.start();
    }

    if (peaceCtrl !== ctrl || !state.peace || state.view !== 'booth') {
      if (typeof ctrl.stop === 'function') ctrl.stop();
      else if (typeof ctrl.destroy === 'function') ctrl.destroy();
      return;
    }

    if (el.peaceStatusNote.textContent === '(LOAD)') {
      el.peaceStatusNote.textContent = '(ON)';
    }
  } catch (err) {
    console.error('[PeaceGestureController start error]', err);
    if (peaceCtrl === ctrl) {
      stopPeaceDetector();
      state.peace = false;
      el.togglePeace.checked = false;
      el.peaceStatusNote.textContent = '(ERR)';
      showToast('Peace Sign gagal dimulai — cek Console (F12).');
    }
  }
}


function stopPeaceDetector() {
  if (peaceCtrl) {
    try {
      if (typeof peaceCtrl.stop === 'function') peaceCtrl.stop();
      else if (typeof peaceCtrl.destroy === 'function') peaceCtrl.destroy();
    } catch {
      // Abaikan
    }
    peaceCtrl = null;
  }
  setPeaceRingProgress(0);
  el.hudPeaceBadge.classList.add('hidden');
  el.mBtnPeace.classList.remove('active');
  el.mPeaceText.textContent = 'Auto';
  if (!state.peace) el.peaceStatusNote.textContent = '';
}

/* =====================================================================
   10. Shutter Sequence & Slot Rendering (Booth)
   ===================================================================== */

function showCaptureStatus(msg, durationMs = 1500) {
  el.captureStatus.textContent = msg;
  el.captureStatus.classList.remove('hidden');
  if (durationMs > 0) {
    setTimeout(() => el.captureStatus.classList.add('hidden'), durationMs);
  }
}

function waitMs(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function triggerShutterSequence() {
  if (isCapturing) return;
  const targetIdx = getNextTargetSlotIndex();
  if (targetIdx === -1) {
    if (state.ldr && isLdrCompleteReady()) {
      openLdrSealModal();
    } else {
      setView('lab');
    }
    return;
  }

  if (!mediaStream) {
    showToast('Kamera belum aktif. Izinkan kamera atau unggah foto.');
    return;
  }

  isCapturing = true;
  el.dBtnShutter.disabled = true;
  el.mBtnShutter.disabled = true;

  try {
    const sec = Number(state.timer) || 0;
    if (sec > 0) {
      el.countdownOverlay.classList.remove('hidden');
      for (let t = sec; t >= 1; t--) {
        el.countdownNum.textContent = String(t);
        await waitMs(920);
      }
      el.countdownOverlay.classList.add('hidden');
    }

    const src = captureStillFromVideo();
    if (!src) {
      showToast('Gagal mengambil frame kamera.');
      return;
    }

    playShutterSound();
    triggerFlash();
    const liveSnapshot = liveBuffer.length >= 2 ? [...liveBuffer] : [];

    ensureSlotArray();
    state.slots[targetIdx] = {
      src,
      zoom: 1,
      panX: 0,
      panY: 0,
      liveFrames: liveSnapshot
    };

    const wasRetake = state.retakeTargetIdx !== null;
    state.retakeTargetIdx = null;
    showCaptureStatus(`FRAME 0${targetIdx + 1} TERSIMPAN`, 1200);
    syncBoothUI();
    scheduleSessionSave();

    if (wasRetake) {
      await waitMs(480);
      setView('lab');
    } else if (state.ldr && isLdrCompleteReady()) {
      await waitMs(520);
      openLdrSealModal();
    } else if (!state.ldr && getFilledCount() >= getSlotCount()) {
      await waitMs(520);
      setView('lab');
    }
  } finally {
    isCapturing = false;
    el.countdownOverlay.classList.add('hidden');
    el.dBtnShutter.disabled = false;
    el.mBtnShutter.disabled = false;
  }
}

function buildBoothFilmChips() {
  el.boothFilmChips.innerHTML = FILM_STOCKS.map(
    (s) => `<button class="chip-btn ${s.id === state.film ? 'active' : ''}" data-film="${s.id}" type="button">${escapeHtml(s.code)}</button>`
  ).join('');
  el.boothFilmChips.querySelectorAll('.chip-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.film = btn.dataset.film;
      applyVideoMirrorAndFilter();
      syncBoothUI();
      scheduleSessionSave();
    });
  });
}

function renderSlotRails() {
  const limit = getSlotCount();
  const buildSlotsHtml = () => {
    const items = [];
    for (let i = 0; i < limit; i++) {
      const isLockedByLdr = state.ldr && state.ldr.lockedSlots && state.ldr.lockedSlots.includes(i);
      const slot = state.slots[i];
      if (isLockedByLdr) {
        items.push(`<div class="slot-thumb locked" title="Slot terkunci"><span>🔒</span><small>0${i + 1}</small></div>`);
      } else if (slot && slot.src) {
        items.push(`<button class="slot-thumb filled" data-slot="${i}" type="button" title="Retake slot ${i + 1}"><img src="${slot.src}" alt="Slot ${i + 1}" /><small>0${i + 1}</small></button>`);
      } else {
        items.push(`<div class="slot-thumb empty"><span>0${i + 1}</span></div>`);
      }
    }
    return items.join('');
  };

  const html = buildSlotsHtml();
  el.dockSlots.innerHTML = html;
  el.mobileSlotRail.innerHTML = html;

  [el.dockSlots, el.mobileSlotRail].forEach((container) => {
    container.querySelectorAll('.slot-thumb.filled').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.slot);
        state.retakeTargetIdx = idx;
        showCaptureStatus(`MODE RETAKE: SLOT 0${idx + 1}`, 1600);
      });
    });
  });
}

function syncBoothUI() {
  const limit = getSlotCount();
  const filled = state.ldr
    ? state.ldr.slotRange.filter((i) => state.slots[i] && state.slots[i].src).length +
      (state.ldr.lockedSlots ? state.ldr.lockedSlots.length : 0)
    : getFilledCount(limit);

  el.hudExp.textContent = `EXP ${String(filled).padStart(2, '0')}/0${limit}`;
  el.hudFilm.textContent = getStock(state.film).code;

  document.querySelectorAll('#layout-selector .seg-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.layout === state.layout);
    if (state.ldr) b.disabled = true;
    else b.disabled = false;
  });

  document.querySelectorAll('#booth-film-chips .chip-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.film === state.film);
  });

  const canEnterLab = !state.ldr && getFilledCount(limit) > 0;
  el.btnGotoLab.classList.toggle('hidden', !canEnterLab);
  el.dBtnLab.classList.toggle('hidden', !canEnterLab);
  renderSlotRails();
}

/* =====================================================================
   11. Darkroom Lab UI, Template, Cap Analog, Drag/Pan & Signature
   ===================================================================== */

function buildLabPickers() {
  // Stok Film
  el.labFilmGrid.innerHTML = FILM_STOCKS.map(
    (s) => `
      <button class="film-card ${s.id === state.film ? 'active' : ''}" data-film="${s.id}" type="button">
        <span class="mono-tag">${escapeHtml(s.code)}</span>
        <strong>${escapeHtml(s.name)}</strong>
        <small>${escapeHtml(s.note)}</small>
      </button>`
  ).join('');
  el.labFilmGrid.querySelectorAll('.film-card').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.film = btn.dataset.film;
      syncLabUI();
      scheduleLabRender();
      scheduleSessionSave();
    });
  });

  // Template Gallery (10 preset)
  const templates = getTemplateCatalog();
  el.templateGrid.innerHTML = templates
    .map((t) => {
      const p = t.palette || t.colors || t;
      const bg = t.previewBg || p.bg || '#1a1a1f';
      const accent = p.accent || '#e5a95c';
      const code = t.code || t.badge || String(t.id).toUpperCase().slice(0, 6);
      return `
        <button class="template-card ${t.id === state.template ? 'active' : ''}" data-tpl="${escapeHtml(t.id)}" type="button">
          <div class="tpl-swatch" style="background:${escapeHtml(bg)};border-color:${escapeHtml(accent)}55;">
            <span>${escapeHtml(code)}</span>
          </div>
          <div class="tpl-name">${escapeHtml(t.name || t.id)}</div>
          ${t.note ? `<div class="tpl-note">${escapeHtml(t.note)}</div>` : ''}
        </button>`;
    })
    .join('');

  el.templateGrid.querySelectorAll('.template-card').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.template = btn.dataset.tpl;
      const tpl = templates.find((t) => t.id === state.template);
      if (tpl && tpl.defaultCaption && (state.caption === 'DAY BOOTH' || !state.caption.trim())) {
        state.caption = tpl.defaultCaption;
        el.inputCaption.value = state.caption;
      }
      renderSignatureFromStrokes();
      syncLabUI();
      scheduleLabRender();
      scheduleSessionSave();
    });
  });

  // Warna Kertas Cetak
  el.paperToneGrid.innerHTML = PAPER_TONES.map(
    (t) => `
      <button class="tone-chip ${t.id === state.paperTone ? 'active' : ''}" data-tone="${t.id}" type="button">
        <span class="tone-swatch" style="background:${t.bg};border-color:${t.border}"></span>
        <span>${escapeHtml(t.name)}</span>
      </button>`
  ).join('');
  el.paperToneGrid.querySelectorAll('.tone-chip').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.paperTone = btn.dataset.tone;
      renderSignatureFromStrokes();
      syncLabUI();
      scheduleLabRender();
      scheduleSessionSave();
    });
  });

  // Cap Analog
  const stamps = getStampCatalog();
  el.stampGrid.innerHTML = stamps
    .map(
      (st) => `<button class="stamp-btn ${st.id === state.stamp ? 'active' : ''}" data-stamp="${escapeHtml(st.id)}" type="button">${escapeHtml(st.name || st.id)}</button>`
    )
    .join('');
  el.stampGrid.querySelectorAll('.stamp-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.stamp = btn.dataset.stamp;
      syncLabUI();
      scheduleLabRender();
      scheduleSessionSave();
    });
  });
}

function renderLabSlotThumbs() {
  const limit = getSlotCount();
  if (state.activeSlotIdx >= limit) state.activeSlotIdx = limit - 1;
  if (state.activeSlotIdx < 0) state.activeSlotIdx = 0;

  const html = [];
  for (let i = 0; i < limit; i++) {
    const s = state.slots[i];
    const isAct = i === state.activeSlotIdx;
    const isSwap = i === state.swapSourceIdx;
    html.push(`
      <button class="lab-slot-thumb ${isAct ? 'active' : ''} ${isSwap ? 'swap-src' : ''}" data-idx="${i}" type="button">
        ${s && s.src ? `<img src="${s.src}" alt="Slot ${i + 1}" />` : `<span class="mono-tag">0${i + 1}</span>`}
        <small>0${i + 1}</small>
      </button>`);
  }
  el.labSlotThumbs.innerHTML = html.join('');
  el.labSlotThumbs.querySelectorAll('.lab-slot-thumb').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.idx);
      if (state.swapSourceIdx !== null && state.swapSourceIdx !== idx) {
        const tmp = state.slots[state.swapSourceIdx];
        state.slots[state.swapSourceIdx] = state.slots[idx];
        state.slots[idx] = tmp;
        state.swapSourceIdx = null;
        state.activeSlotIdx = idx;
        el.swapStatus.textContent = '';
        showToast('Posisi foto ditukar.');
        scheduleLabRender();
        scheduleSessionSave();
      } else {
        state.activeSlotIdx = idx;
      }
      renderLabSlotThumbs();
      syncSlotSliders();
    });
  });
}

function syncSlotSliders() {
  const slot = state.slots[state.activeSlotIdx];
  const hasPhoto = Boolean(slot && slot.src);
  el.slotEditControls.style.opacity = hasPhoto ? '1' : '0.48';
  el.sliderZoom.value = hasPhoto ? slot.zoom ?? 1 : 1;
  el.valZoom.textContent = `${Number(el.sliderZoom.value).toFixed(2)}×`;
  el.sliderPanX.value = hasPhoto ? slot.panX ?? 0 : 0;
  el.valPanX.textContent = Number(el.sliderPanX.value).toFixed(2);
  el.sliderPanY.value = hasPhoto ? slot.panY ?? 0 : 0;
  el.valPanY.textContent = Number(el.sliderPanY.value).toFixed(2);
  el.btnSlotSwap.classList.toggle('active', state.swapSourceIdx !== null);
}

function syncLabUI() {
  el.labFilmGrid.querySelectorAll('.film-card').forEach((b) => {
    b.classList.toggle('active', b.dataset.film === state.film);
  });
  el.templateGrid.querySelectorAll('.template-card').forEach((b) => {
    b.classList.toggle('active', b.dataset.tpl === state.template);
  });
  el.paperToneGrid.querySelectorAll('.tone-chip').forEach((b) => {
    b.classList.toggle('active', b.dataset.tone === state.paperTone);
  });
  el.stampGrid.querySelectorAll('.stamp-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.stamp === state.stamp);
  });
  document.querySelectorAll('#lab-layout-selector .seg-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.layout === state.layout);
  });

  el.toggleTemplatePalette.checked = state.useTemplatePalette !== false;
  el.sliderExposure.value = state.exposure;
  el.valExposure.textContent = state.exposure > 0 ? `+${state.exposure}` : `${state.exposure}`;
  el.sliderContrast.value = state.contrast;
  el.valContrast.textContent = state.contrast > 0 ? `+${state.contrast}` : `${state.contrast}`;
  el.sliderGrain.value = state.grain;
  el.valGrain.textContent = `${state.grain}%`;
  el.sliderLeak.value = state.leak;
  el.valLeak.textContent = `${state.leak}%`;
  el.sliderVignette.value = state.vignette;
  el.valVignette.textContent = `${state.vignette}%`;
  el.inputCaption.value = state.caption;
  el.toggleDatestamp.checked = state.dateStamp;
  el.toggleSignature.checked = state.showSignature;
  el.btnRemoveFrame.classList.toggle('hidden', !state.customFrame);

  el.btnToggleDrag.classList.toggle('active', state.dragMode);
  el.btnToggleDrag.innerHTML = `<span>Geser Foto: ${state.dragMode ? 'On' : 'Off'}</span>`;
  el.labCanvas.classList.toggle('is-draggable', state.dragMode);

  renderLabSlotThumbs();
  syncSlotSliders();
  syncLdrLabBanner();
}

function syncLdrLabBanner() {
  const showReturn = Boolean(state.ldr && state.ldr.stage === 'revealed-part2');
  el.ldrLabBanner.classList.toggle('hidden', !showReturn);
  if (showReturn) {
    el.ldrLabText.textContent = `HASIL LDR BERSAMA ${String(state.ldr.fromName || 'PASANGAN').toUpperCase()} TERBUKA`;
  }
}

async function flushLabRender() {
  if (labRenderActive) {
    labRenderQueued = true;
    return;
  }
  labRenderActive = true;
  try {
    await renderStripCanvas(state, { scale: 1, canvas: el.labCanvas });
  } finally {
    labRenderActive = false;
    if (labRenderQueued) {
      labRenderQueued = false;
      requestAnimationFrame(flushLabRender);
    }
  }
}

function scheduleLabRender() {
  if (state.view !== 'lab' || state.livePlaying) return;
  if (labRenderActive) {
    labRenderQueued = true;
    return;
  }
  requestAnimationFrame(flushLabRender);
}

/* ---------- Drag / Pan Langsung di Kanvas Lab ---------- */

function bindCanvasDirectPan() {
  let dragging = false;
  let startX = 0;
  let startY = 0;
  let origPanX = 0;
  let origPanY = 0;
  let targetSlotIdx = 0;

  el.labCanvas.addEventListener('pointerdown', (e) => {
    if (!state.dragMode || state.livePlaying) return;
    const rect = el.labCanvas.getBoundingClientRect();
    const spec = getLayoutSpec(state.layout);
    const cy = ((e.clientY - rect.top) / rect.height) * spec.h;

    let hit = -1;
    for (let i = 0; i < spec.count; i++) {
      const top = spec.top + i * (spec.slotH + spec.gap);
      if (cy >= top && cy <= top + spec.slotH) {
        hit = i;
        break;
      }
    }
    if (hit === -1 || !state.slots[hit] || !state.slots[hit].src) return;

    dragging = true;
    targetSlotIdx = hit;
    state.activeSlotIdx = hit;
    startX = e.clientX;
    startY = e.clientY;
    origPanX = state.slots[hit].panX ?? 0;
    origPanY = state.slots[hit].panY ?? 0;
    el.labCanvas.classList.add('is-dragging');
    el.labCanvas.setPointerCapture(e.pointerId);
    renderLabSlotThumbs();
    syncSlotSliders();
    e.preventDefault();
  });

  el.labCanvas.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const slot = state.slots[targetSlotIdx];
    if (!slot) return;
    const rect = el.labCanvas.getBoundingClientRect();
    const dx = (e.clientX - startX) / Math.max(80, rect.width * 0.45);
    const dy = (e.clientY - startY) / Math.max(80, rect.height * 0.16);
    slot.panX = Math.max(-1, Math.min(1, Math.round((origPanX + dx) * 100) / 100));
    slot.panY = Math.max(-1, Math.min(1, Math.round((origPanY + dy) * 100) / 100));
    syncSlotSliders();
    scheduleLabRender();
  });

  const endDrag = () => {
    if (!dragging) return;
    dragging = false;
    el.labCanvas.classList.remove('is-dragging');
    scheduleSessionSave();
  };
  el.labCanvas.addEventListener('pointerup', endDrag);
  el.labCanvas.addEventListener('pointercancel', endDrag);
}

/* ---------- Signature Pad (Disimpan sebagai Stroke agar Ikut Warna Kertas) ---------- */

function resizeSigCanvas() {
  const wrap = el.sigPadWrap;
  const w = wrap.clientWidth || 280;
  const h = wrap.clientHeight || 110;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  if (el.sigCanvas.width === Math.round(w * dpr) && el.sigCanvas.height === Math.round(h * dpr)) {
    return;
  }
  el.sigCanvas.width = Math.round(w * dpr);
  el.sigCanvas.height = Math.round(h * dpr);
  el.sigCanvas.style.width = `${w}px`;
  el.sigCanvas.style.height = `${h}px`;
  renderSignatureFromStrokes();
}

function getEffectiveSigInk() {
  if (state.sigInk && state.sigInk !== 'auto') return state.sigInk;
  return resolvePalette(state).defaultInk || '#F2EFE9';
}

function renderSignatureFromStrokes() {
  const canvas = el.sigCanvas;
  if (!canvas || !canvas.width || !canvas.height) {
    if (!state.sigStrokes || state.sigStrokes.length === 0) state.signatureData = null;
    return;
  }
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (!state.sigStrokes || state.sigStrokes.length === 0) {
    state.signatureData = null;
    el.sigPlaceholder.classList.remove('hidden');
    return;
  }

  el.sigPlaceholder.classList.add('hidden');
  ctx.save();
  ctx.strokeStyle = getEffectiveSigInk();
  ctx.lineWidth = Math.max(2.6, canvas.width * 0.008);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  for (const stroke of state.sigStrokes) {
    if (!stroke.length) continue;
    ctx.beginPath();
    ctx.moveTo(stroke[0].x * canvas.width, stroke[0].y * canvas.height);
    for (let i = 1; i < stroke.length; i++) {
      ctx.lineTo(stroke[i].x * canvas.width, stroke[i].y * canvas.height);
    }
    if (stroke.length === 1) {
      ctx.lineTo(stroke[0].x * canvas.width + 0.5, stroke[0].y * canvas.height + 0.5);
    }
    ctx.stroke();
  }
  ctx.restore();
  state.signatureData = canvas.toDataURL('image/png');
}

function bindSignaturePad() {
  let drawing = false;
  let currentStroke = null;

  el.sigCanvas.addEventListener('pointerdown', (e) => {
    resizeSigCanvas();
    const rect = el.sigCanvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    drawing = true;
    currentStroke = [{ x: (e.clientX - rect.left) / rect.width, y: (e.clientY - rect.top) / rect.height }];
    state.sigStrokes.push(currentStroke);
    el.sigCanvas.setPointerCapture(e.pointerId);
    renderSignatureFromStrokes();
    e.preventDefault();
  });

  el.sigCanvas.addEventListener('pointermove', (e) => {
    if (!drawing || !currentStroke) return;
    const rect = el.sigCanvas.getBoundingClientRect();
    currentStroke.push({ x: (e.clientX - rect.left) / rect.width, y: (e.clientY - rect.top) / rect.height });
    renderSignatureFromStrokes();
  });

  const stopDraw = () => {
    if (!drawing) return;
    drawing = false;
    currentStroke = null;
    scheduleLabRender();
    scheduleSessionSave();
  };
  el.sigCanvas.addEventListener('pointerup', stopDraw);
  el.sigCanvas.addEventListener('pointercancel', stopDraw);

  el.btnClearSig.addEventListener('click', () => {
    state.sigStrokes = [];
    state.signatureData = null;
    renderSignatureFromStrokes();
    scheduleLabRender();
    scheduleSessionSave();
  });

  document.querySelectorAll('.ink-dot').forEach((dot) => {
    dot.addEventListener('click', () => {
      state.sigInk = dot.dataset.ink;
      document.querySelectorAll('.ink-dot').forEach((d) => d.classList.toggle('active', d === dot));
      renderSignatureFromStrokes();
      scheduleLabRender();
      scheduleSessionSave();
    });
  });
}

/* =====================================================================
   12. Live Preview & Moving Strip Exporter (Video WebM/MP4 & GIF89a)
   ===================================================================== */

function hasAnyLiveFrames() {
  const limit = getSlotCount();
  for (let i = 0; i < limit; i++) {
    const s = state.slots[i];
    if (s && Array.isArray(s.liveFrames) && s.liveFrames.length >= 2) return true;
  }
  return false;
}

function syncLiveButtonVisibility() {
  el.btnToggleLive.classList.toggle('hidden', !hasAnyLiveFrames());
}

async function prepareMotionAssets() {
  const spec = getLayoutSpec(state.layout);
  const assets = [];
  for (let i = 0; i < spec.count; i++) {
    const s = state.slots[i];
    if (!s || !s.src) {
      assets.push({ type: 'empty' });
      continue;
    }
    if (Array.isArray(s.liveFrames) && s.liveFrames.length >= 2) {
      const imgs = [];
      for (const fUrl of s.liveFrames) {
        try {
          imgs.push(await loadImage(fUrl));
        } catch {
          // Lewati frame gagal
        }
      }
      if (imgs.length >= 2) {
        assets.push({ type: 'live', imgs, zoom: s.zoom ?? 1, panX: s.panX ?? 0, panY: s.panY ?? 0 });
        continue;
      }
    }
    try {
      const img = await loadImage(s.src);
      assets.push({ type: 'static', img, zoom: s.zoom ?? 1, panX: s.panX ?? 0, panY: s.panY ?? 0 });
    } catch {
      assets.push({ type: 'empty' });
    }
  }
  return assets;
}

function computeMotionFrameIndex(total, phase01, mode) {
  if (total <= 1) return 0;
  if (mode === 'boomerang') {
    const cycle = phase01 < 0.5 ? phase01 * 2 : (1 - phase01) * 2;
    return Math.min(total - 1, Math.floor(cycle * total));
  }
  return Math.min(total - 1, Math.floor(phase01 * total));
}

function drawMotionStripOnCanvas(targetCanvas, baseTemplateCanvas, spec, assets, phase01, mode, offCanvas) {
  const ctx = targetCanvas.getContext('2d');
  ctx.drawImage(baseTemplateCanvas, 0, 0, targetCanvas.width, targetCanvas.height);

  const scaleX = targetCanvas.width / spec.w;
  const scaleY = targetCanvas.height / spec.h;
  const offCtx = offCanvas.getContext('2d');
  const palette = resolvePalette(state);
  const dateStr = getAnalogDateStamp();

  for (let i = 0; i < spec.count; i++) {
    const a = assets[i];
    if (!a || a.type === 'empty') continue;

    const sx = Math.round(spec.padX * scaleX);
    const sy = Math.round((spec.top + i * (spec.slotH + spec.gap)) * scaleY);
    const sw = Math.max(2, Math.round(spec.slotW * scaleX));
    const sh = Math.max(2, Math.round(spec.slotH * scaleY));

    if (offCanvas.width !== sw || offCanvas.height !== sh) {
      offCanvas.width = sw;
      offCanvas.height = sh;
    }
    offCtx.clearRect(0, 0, sw, sh);

    if (a.type === 'live') {
      const idx = computeMotionFrameIndex(a.imgs.length, phase01, mode);
      drawImageCover(offCtx, a.imgs[idx], sw, sh, { zoom: a.zoom, panX: a.panX, panY: a.panY });
    } else {
      // Gerak halus Ken Burns untuk slot statis
      const drift = mode === 'boomerang'
        ? Math.sin(phase01 * Math.PI)
        : phase01;
      const kenZoom = a.zoom * (1 + drift * 0.08);
      const kenPan = Math.max(-1, Math.min(1, a.panX + (drift - 0.5) * 0.14));
      drawImageCover(offCtx, a.img, sw, sh, { zoom: kenZoom, panX: kenPan, panY: a.panY });
    }

    // Untuk kecepatan tinggi video/GIF, pakai efek ringan & hemat CPU
    applyFilmEffects(
      offCtx,
      sw,
      sh,
      state.film,
      Math.min(18, state.grain),
      state.leak,
      state.vignette,
      state.exposure,
      state.contrast
    );
    ctx.drawImage(offCanvas, sx, sy, sw, sh);

    if (state.dateStamp) {
      ctx.save();
      const fs = Math.max(8, Math.round((state.layout === '1' ? 24 : 18) * scaleX));
      ctx.font = `500 ${fs}px "JetBrains Mono", monospace`;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'bottom';
      ctx.shadowColor = 'rgba(255, 88, 22, 0.72)';
      ctx.shadowBlur = Math.round(6 * scaleX);
      ctx.fillStyle = '#F58A3D';
      ctx.fillText(dateStr, sx + sw - Math.round(16 * scaleX), sy + sh - Math.round(12 * scaleY));
      ctx.restore();
    }

    ctx.strokeStyle = palette.border;
    ctx.lineWidth = Math.max(1, scaleX);
    ctx.strokeRect(sx + 0.5, sy + 0.5, sw - 1, sh - 1);
  }
}

async function toggleLivePreview() {
  if (state.livePlaying) {
    stopLivePreview();
    scheduleLabRender();
    return;
  }
  if (!hasAnyLiveFrames()) return;
  state.livePlaying = true;
  el.btnToggleLive.classList.add('active');
  el.livePreviewLabel.textContent = 'Hentikan Gerak';

  const spec = getLayoutSpec(state.layout);
  const baseCanvas = await renderStripCanvas(state, { scale: 1 });
  const assets = await prepareMotionAssets();
  const off = document.createElement('canvas');
  livePreviewStart = performance.now();

  const step = (now) => {
    if (!state.livePlaying) return;
    const phase = ((now - livePreviewStart) % 1800) / 1800;
    drawMotionStripOnCanvas(el.labCanvas, baseCanvas, spec, assets, phase, 'boomerang', off);
    livePreviewRaf = requestAnimationFrame(step);
  };
  livePreviewRaf = requestAnimationFrame(step);
}

function stopLivePreview() {
  state.livePlaying = false;
  if (livePreviewRaf) {
    cancelAnimationFrame(livePreviewRaf);
    livePreviewRaf = null;
  }
  el.btnToggleLive.classList.remove('active');
  el.livePreviewLabel.textContent = 'Putar Gerak';
}

function pickSupportedVideoMime() {
  if (typeof MediaRecorder === 'undefined') return '';
  const candidates = [
    'video/mp4;codecs=avc1.42E01E',
    'video/mp4',
    'video/webm;codecs=vp9',
    'video/webm;codecs=vp8',
    'video/webm'
  ];
  return candidates.find((m) => MediaRecorder.isTypeSupported(m)) || '';
}

async function renderMotionVideoBlob(orient, mode, onProgress) {
  const mime = pickSupportedVideoMime();
  if (!mime) throw new Error('Browser ini belum mendukung rekaman video canvas. Coba format GIF Animasi.');

  const spec = getLayoutSpec(state.layout);
  const outW = orient === 'story' ? 540 : spec.w;
  const outH = orient === 'story' ? 960 : spec.h;

  const stripBase = await renderStripCanvas(state, { scale: 1 });
  const assets = await prepareMotionAssets();

  const stripWork = document.createElement('canvas');
  stripWork.width = spec.w;
  stripWork.height = spec.h;
  const off = document.createElement('canvas');

  const outCanvas = el.motionLiveCanvas;
  outCanvas.width = outW;
  outCanvas.height = outH;
  const outCtx = outCanvas.getContext('2d');
  outCanvas.classList.remove('hidden');

  const drawComposite = (phase) => {
    drawMotionStripOnCanvas(stripWork, stripBase, spec, assets, phase, mode, off);
    if (orient === 'story') {
      outCtx.fillStyle = '#0D0D0F';
      outCtx.fillRect(0, 0, outW, outH);
      const ratio = Math.min((outW * 0.8) / spec.w, (outH * 0.8) / spec.h);
      const dw = Math.round(spec.w * ratio);
      const dh = Math.round(spec.h * ratio);
      outCtx.save();
      outCtx.shadowColor = 'rgba(0,0,0,0.68)';
      outCtx.shadowBlur = 32;
      outCtx.drawImage(stripWork, (outW - dw) / 2, (outH - dh) / 2 - 10, dw, dh);
      outCtx.restore();
      outCtx.fillStyle = 'rgba(242,239,233,0.62)';
      outCtx.font = '400 11px "JetBrains Mono", monospace';
      outCtx.textAlign = 'center';
      outCtx.fillText(`DAY BOOTH  ·  ${getAnalogDateStamp()}`, outW / 2, outH - 42);
    } else {
      outCtx.drawImage(stripWork, 0, 0, outW, outH);
    }
  };

  const stream = outCanvas.captureStream(24);
  const recorder = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 2_600_000 });
  const chunks = [];
  recorder.ondataavailable = (ev) => {
    if (ev.data && ev.data.size > 0) chunks.push(ev.data);
  };

  const stopped = new Promise((resolve) => {
    recorder.onstop = resolve;
  });

  recorder.start();
  const durationMs = 5000;
  const start = performance.now();
  while (performance.now() - start < durationMs) {
    const elapsed = performance.now() - start;
    const phase = ((elapsed % 1667) / 1667);
    drawComposite(phase);
    onProgress(Math.min(98, Math.round((elapsed / durationMs) * 100)));
    await waitMs(42);
  }
  recorder.stop();
  await stopped;
  onProgress(100);
  outCanvas.classList.add('hidden');

  const ext = mime.includes('mp4') ? 'mp4' : 'webm';
  return { blob: new Blob(chunks, { type: mime }), ext };
}

async function renderMotionGifBlob(orient, mode, onProgress) {
  const spec = getLayoutSpec(state.layout);
  const gifW = orient === 'story' ? 270 : (state.layout === '1' ? 300 : 220);
  const gifH = orient === 'story' ? 480 : Math.round((spec.h / spec.w) * gifW);

  const stripBase = await renderStripCanvas(state, { scale: 0.5 });
  const assets = await prepareMotionAssets();

  const stripWork = document.createElement('canvas');
  stripWork.width = stripBase.width;
  stripWork.height = stripBase.height;
  const off = document.createElement('canvas');

  const frameCanvas = el.motionLiveCanvas;
  frameCanvas.width = gifW;
  frameCanvas.height = gifH;
  const fCtx = frameCanvas.getContext('2d', { willReadFrequently: true });
  frameCanvas.classList.remove('hidden');

  const totalFrames = 14;
  const framesRgba = [];
  for (let i = 0; i < totalFrames; i++) {
    const phase = i / totalFrames;
    drawMotionStripOnCanvas(stripWork, stripBase, spec, assets, phase, mode, off);
    if (orient === 'story') {
      fCtx.fillStyle = '#0D0D0F';
      fCtx.fillRect(0, 0, gifW, gifH);
      const ratio = Math.min((gifW * 0.8) / stripWork.width, (gifH * 0.82) / stripWork.height);
      const dw = Math.round(stripWork.width * ratio);
      const dh = Math.round(stripWork.height * ratio);
      fCtx.drawImage(stripWork, (gifW - dw) / 2, (gifH - dh) / 2, dw, dh);
    } else {
      fCtx.drawImage(stripWork, 0, 0, gifW, gifH);
    }
    framesRgba.push(new Uint8ClampedArray(fCtx.getImageData(0, 0, gifW, gifH).data));
    onProgress(Math.round(((i + 1) / totalFrames) * 80));
    await waitMs(0);
  }

  el.exportLoadingText.textContent = 'Mengompres GIF animasi...';
  await waitMs(10);
  const blob = encodeGif89a(gifW, gifH, framesRgba, 12);
  onProgress(100);
  frameCanvas.classList.add('hidden');
  return blob;
}

/* =====================================================================
   13. Export Modal & Download / Share
   ===================================================================== */

function cleanupExportUrl() {
  if (currentExportUrl) {
    URL.revokeObjectURL(currentExportUrl);
    currentExportUrl = null;
  }
  currentExportBlob = null;
}

function canvasToBlob(canvas, type = 'image/png', quality = 0.94) {
  return new Promise((resolve) => canvas.toBlob(resolve, type, quality));
}

function setExportProgress(pct, text) {
  el.exportProgressBar.style.width = `${pct}%`;
  if (text) el.exportLoadingText.textContent = text;
}

function openExportModal() {
  stopLivePreview();
  cleanupExportUrl();
  el.exportPreviewBox.classList.add('hidden');
  el.exportLoading.classList.add('hidden');
  el.motionOptions.classList.add('hidden');
  el.exportModal.classList.remove('hidden');
  document.querySelectorAll('.format-card').forEach((c) => c.classList.remove('active'));
}

function closeExportModal() {
  el.exportModal.classList.add('hidden');
  el.exportPreviewVideo.pause();
  el.exportPreviewVideo.removeAttribute('src');
  cleanupExportUrl();
}

function showExportResult(blob, filename, { isVideo = false, label = 'Unduh PNG' } = {}) {
  cleanupExportUrl();
  currentExportBlob = blob;
  currentExportFilename = filename;
  currentExportUrl = URL.createObjectURL(blob);

  el.exportLoading.classList.add('hidden');
  el.exportPreviewBox.classList.remove('hidden');

  if (isVideo) {
    el.exportPreviewImg.classList.add('hidden');
    el.exportPreviewVideo.classList.remove('hidden');
    el.exportPreviewVideo.src = currentExportUrl;
    el.exportHelper.textContent = 'Ketuk Unduh untuk menyimpan video Moving Strip ke galeri.';
  } else {
    el.exportPreviewVideo.pause();
    el.exportPreviewVideo.classList.add('hidden');
    el.exportPreviewImg.classList.remove('hidden');
    el.exportPreviewImg.src = currentExportUrl;
    el.exportHelper.textContent = 'Jika unduhan terblokir di browser dalam aplikasi, tekan-tahan gambar di atas untuk menyimpan.';
  }

  el.btnDownloadFile.textContent = label;
  let canShare = false;
  try {
    canShare = navigator.canShare && navigator.canShare({
      files: [new File([blob], filename, { type: blob.type || 'image/png' })]
    });
  } catch {
    canShare = false;
  }
  el.btnShareFile.classList.toggle('hidden', !canShare);
}

async function handleExportFormat(fmt) {
  currentExportFormat = fmt;
  document.querySelectorAll('.format-card').forEach((c) => c.classList.toggle('active', c.dataset.format === fmt));
  el.exportPreviewBox.classList.add('hidden');

  if (fmt === 'video' || fmt === 'gif') {
    el.exportLoading.classList.add('hidden');
    el.motionOptions.classList.remove('hidden');
    el.motionStaticNote.classList.toggle('hidden', hasAnyLiveFrames());
    el.btnRenderMotion.textContent = fmt === 'gif' ? 'Buat GIF Animasi' : 'Buat Video 5 Detik';
    return;
  }

  el.motionOptions.classList.add('hidden');
  el.exportLoading.classList.remove('hidden');
  setExportProgress(25, 'Mencetak resolusi penuh...');

  try {
    let canvas;
    let filename;
    const base = slugify(state.caption, 'daybooth');
    if (fmt === '4r') {
      canvas = await render4RSheet(state);
      filename = `${base}-4r-sheet.png`;
    } else if (fmt === 'story') {
      canvas = await renderStoryCanvas(state);
      filename = `${base}-story.png`;
    } else {
      canvas = await renderStripCanvas(state, { scale: 2 });
      filename = `${base}-strip-hd.png`;
    }

    setExportProgress(85, 'Mengemas PNG HD...');
    const blob = await canvasToBlob(canvas, 'image/png');
    if (!blob) throw new Error('Gagal membuat file gambar.');
    setExportProgress(100, 'Selesai!');
    showExportResult(blob, filename, { isVideo: false, label: 'Unduh PNG' });
    // Simpan otomatis salinan kecil ke Film Roll Archive saat berhasil dicetak
    saveCurrentToArchive({ silent: true }).catch(() => {});
  } catch (err) {
    el.exportLoading.classList.add('hidden');
    showToast(err?.message || 'Gagal mencetak gambar.');
  }
}

/* =====================================================================
   14. Film Roll Archive (IndexedDB)
   ===================================================================== */

async function updateArchiveBadge() {
  const items = await getAllArchiveItems();
  el.archiveCount.textContent = String(items.length);
}

async function saveCurrentToArchive({ silent = false } = {}) {
  if (getFilledCount() === 0) {
    if (!silent) showToast('Belum ada foto untuk disimpan ke Roll.');
    return;
  }
  const fullCanvas = await renderStripCanvas(state, { scale: 0.65 });
  const thumb = fullCanvas.toDataURL('image/jpeg', 0.8);
  const compactSlots = [];
  for (let i = 0; i < 4; i++) {
    const s = state.slots[i];
    if (s && s.src) {
      const cSrc = await compressDataUrl(s.src, 720, 0.78).catch(() => s.src);
      compactSlots.push({ src: cSrc, zoom: s.zoom ?? 1, panX: s.panX ?? 0, panY: s.panY ?? 0 });
    } else {
      compactSlots.push(null);
    }
  }

  await putArchiveItem({
    id: `roll-${Date.now()}-${Math.floor(Math.random() * 999)}`,
    title: state.caption || 'DAY BOOTH',
    dateStr: getAnalogDateStamp(),
    thumb,
    createdAt: Date.now(),
    snapshot: {
      layout: state.layout,
      film: state.film,
      paperTone: state.paperTone,
      template: state.template,
      useTemplatePalette: state.useTemplatePalette,
      stamp: state.stamp,
      exposure: state.exposure,
      contrast: state.contrast,
      grain: state.grain,
      leak: state.leak,
      vignette: state.vignette,
      caption: state.caption,
      dateStamp: state.dateStamp,
      showSignature: state.showSignature,
      sigInk: state.sigInk,
      sigStrokes: state.sigStrokes,
      slots: compactSlots
    }
  });
  await updateArchiveBadge();
  if (!silent) showToast('Tersimpan ke Film Roll Archive.');
}

async function openArchiveModal() {
  el.archiveModal.classList.remove('hidden');
  await renderArchiveGrid();
}

async function renderArchiveGrid() {
  const items = await getAllArchiveItems();
  el.archiveCount.textContent = String(items.length);
  el.archiveEmpty.classList.toggle('hidden', items.length > 0);
  el.btnArchiveClear.classList.toggle('hidden', items.length === 0);

  el.archiveGrid.innerHTML = items
    .map(
      (it) => `
      <div class="archive-card" data-roll-id="${escapeHtml(it.id)}">
        <div class="archive-thumb">
          <img src="${it.thumb}" alt="${escapeHtml(it.title)}" />
        </div>
        <div class="archive-meta">
          <span class="archive-title">${escapeHtml(it.title)}</span>
          <span class="archive-date">${escapeHtml(it.dateStr)}</span>
        </div>
        <div class="archive-actions">
          <button class="btn-secondary-sm" data-act="open" type="button">Buka</button>
          <button class="btn-ghost-sm danger" data-act="del" type="button" title="Hapus">×</button>
        </div>
      </div>`
    )
    .join('');

  el.archiveGrid.querySelectorAll('.archive-card').forEach((card) => {
    const id = card.dataset.rollId;
    const item = items.find((x) => x.id === id);
    if (!item) return;

    card.querySelector('[data-act="open"]').addEventListener('click', () => {
      if (!item.snapshot) return;
      Object.assign(state, {
        ...item.snapshot,
        slots: [0, 1, 2, 3].map((i) => item.snapshot.slots[i] || null),
        ldr: null,
        customFrame: null
      });
      renderSignatureFromStrokes();
      el.archiveModal.classList.add('hidden');
      setView('lab');
      showToast('Roll dibuka kembali di Darkroom Lab.');
    });

    card.querySelector('[data-act="del"]').addEventListener('click', async () => {
      await deleteArchiveItem(id);
      await renderArchiveGrid();
    });
  });
}

/* =====================================================================
   15. LDR Surprise Mode UI & Flow
   ===================================================================== */

function openLdrModal(initialTab = 'create') {
  setLdrTab(initialTab);
  el.ldrJoinError.classList.add('hidden');
  el.ldrModal.classList.remove('hidden');
}

function setLdrTab(tab) {
  document.querySelectorAll('.ldr-tab').forEach((b) => b.classList.toggle('active', b.dataset.ldrTab === tab));
  el.ldrPanelCreate.classList.toggle('hidden', tab !== 'create');
  el.ldrPanelJoin.classList.toggle('hidden', tab !== 'join');
}

function renderLdrSlotsBadge(container, total, lockedIndices, filledIndices = []) {
  const html = [];
  for (let i = 0; i < total; i++) {
    if (lockedIndices.includes(i)) {
      html.push(`<div class="ldr-slot-chip locked">🔒 0${i + 1}</div>`);
    } else if (filledIndices.includes(i)) {
      html.push(`<div class="ldr-slot-chip ready">✓ 0${i + 1}</div>`);
    } else {
      html.push(`<div class="ldr-slot-chip open">0${i + 1}</div>`);
    }
  }
  container.innerHTML = html.join('');
}

function presentLdrInvite(pack) {
  pendingInvitePack = pack;
  const total = getLayoutSpec(pack.layout || '4').count;

  // Jika paket sudah lengkap (balasan dari pasangan), langsung tampilkan layar Reveal!
  if (pack.stage === 'complete') {
    el.ldrModal.classList.add('hidden');
    state.layout = pack.layout || '4';
    state.film = pack.film || state.film;
    state.paperTone = pack.paperTone || state.paperTone;
    state.template = pack.template || 'none';
    state.slots = [0, 1, 2, 3].map((i) => pack.slots[i] || null);
    state.ldr = {
      stage: 'complete',
      fromName: pack.replyName || pack.fromName || 'Pasangan',
      slotRange: [],
      lockedSlots: []
    };
    el.ldrRevealEyebrow.textContent = 'KARTU BALASAN TIBA';
    el.ldrRevealTitle.textContent = `Hasil Bersama ${state.ldr.fromName}`;
    el.ldrRevealDesc.textContent = 'Seluruh slot sudah lengkap. Ketuk tombol di bawah untuk membuka hasil foto bersama.';
    el.ldrRevealOverlay.classList.remove('hidden');
    return;
  }

  // Stage part1: kunci foto pengirim agar tidak bisa diintip
  el.ldrJoinForm.classList.add('hidden');
  el.ldrInviteCard.classList.remove('hidden');
  const sender = String(pack.fromName || 'ANONIM').toUpperCase();
  el.ldrInviteMeta.textContent = `PAKET RAHASIA · ${total}-SHOT`;
  el.ldrInviteTitle.textContent = `Foto dari ${sender} sudah terkunci`;
  if (pack.note) {
    el.ldrInviteNote.textContent = `"${pack.note}"`;
    el.ldrInviteNote.classList.remove('hidden');
  } else {
    el.ldrInviteNote.classList.add('hidden');
  }
  const lockedIndices = total === 3 ? [0, 1] : [0, 1];
  renderLdrSlotsBadge(el.ldrInviteSlots, total, lockedIndices, []);
}

function openLdrSealModal() {
  if (!state.ldr) return;
  const isPart2 = state.ldr.stage === 'part2';
  el.ldrSealPre.classList.remove('hidden');
  el.ldrSealLoading.classList.add('hidden');
  el.ldrSealReady.classList.add('hidden');
  el.ldrShareToast.classList.add('hidden');
  el.ldrReturnNameWrap.classList.toggle('hidden', !isPart2);

  if (isPart2) {
    el.ldrSealEyebrow.textContent = 'BAGIAN 2 SELESAI';
    el.ldrSealTitle.textContent = 'Buka Segel Bersama?';
    el.ldrSealDesc.textContent = 'Kamu bisa membuka hasilnya sekarang di Lab, lalu mengirim kartu balasan lengkap ke pasangan.';
    el.btnLdrGeneratePack.textContent = 'Buka Segel Sekarang ✦';
  } else {
    el.ldrSealEyebrow.textContent = 'BAGIAN 1 SIAP DISEGEL';
    el.ldrSealTitle.textContent = 'Kirim Kejutan ke Pasangan';
    el.ldrSealDesc.textContent = 'Saat disegel, foto kamu akan tersembunyi di balik layar kunci sampai pasangan selesai mengisi slot sisanya.';
    el.btnLdrGeneratePack.textContent = 'Segel & Buat Paket';
  }

  const total = getSlotCount();
  const filled = state.ldr.slotRange.filter((i) => state.slots[i] && state.slots[i].src);
  renderLdrSlotsBadge(el.ldrSealThumbs, total, state.ldr.lockedSlots || [], filled);
  el.ldrSealModal.classList.remove('hidden');
}

async function generateAndShowLdrShare(stageToPack) {
  el.ldrSealPre.classList.add('hidden');
  el.ldrSealLoading.classList.remove('hidden');

  try {
    const packObj = {
      stage: stageToPack,
      layout: state.layout,
      fromName: state.ldr.fromName || '',
      replyName: stageToPack === 'complete' ? (el.ldrReturnName.value.trim() || state.ldr.replyName || '') : '',
      note: state.ldr.note || '',
      film: state.film,
      paperTone: state.paperTone,
      template: state.template,
      slots: state.slots.map((s) => (s && s.src ? s : null))
    };

    const [linkRes, fileRes] = await Promise.all([
      encodeLdrPack(packObj, { forFile: false }),
      encodeLdrPack(packObj, { forFile: true })
    ]);

    ldrPackedLink = linkRes.url;
    ldrPackedToken = linkRes.token;
    el.ldrLinkSize.textContent = `~${linkRes.approxKB} KB`;
    el.ldrLinkWarning.textContent = linkRes.isLong
      ? 'Link agak panjang untuk DM IG/TikTok — disarankan kirim File HD (.daybooth.json).'
      : 'Salin lalu kirim ke WhatsApp/Telegram. Untuk kualitas paling tajam, gunakan File HD.';

    if (ldrPackedUrl) URL.revokeObjectURL(ldrPackedUrl);
    ldrPackedBlob = new Blob(
      [JSON.stringify({ app: 'day-booth', format: 'ldr-v1', token: fileRes.token })],
      { type: 'application/json' }
    );
    ldrPackedFilename = `daybooth-ldr-${slugify(packObj.fromName || 'surprise')}.daybooth.json`;
    ldrPackedUrl = URL.createObjectURL(ldrPackedBlob);

    let canShare = false;
    try {
      canShare = navigator.canShare && navigator.canShare({
        files: [new File([ldrPackedBlob], ldrPackedFilename, { type: 'application/json' })]
      });
    } catch {
      canShare = false;
    }
    el.btnLdrShareFile.classList.toggle('hidden', !canShare);

    el.ldrSealLoading.classList.add('hidden');
    el.ldrSealReady.classList.remove('hidden');
  } catch (err) {
    el.ldrSealLoading.classList.add('hidden');
    el.ldrSealPre.classList.remove('hidden');
    showToast(err?.message || 'Gagal menyegel paket LDR.');
  }
}

/* =====================================================================
   16. Footer Otomatis dari site-config.js & Modal Legal / FAQ
   ===================================================================== */

function buildContactIcon(type) {
  if (type === 'email') {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>';
  }
  if (type === 'instagram') {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="0.8" fill="currentColor"/></svg>';
  }
  if (type === 'whatsapp') {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M21 11.5a8.5 8.5 0 0 1-12.5 7.5L3 20.5l1.6-5.2A8.5 8.5 0 1 1 21 11.5z"/></svg>';
  }
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg>';
}

function hydrateFooterFromConfig() {
  const creator = SITE_CFG.creator || SITE_CFG.author || {};
  const ttUrl = safeHref(creator.tiktokUrl || SITE_CFG.tiktokUrl || 'https://www.tiktok.com/');
  const ttHandle = creator.tiktokHandle || SITE_CFG.tiktokHandle || '@daybooth';
  el.footerTiktokLink.href = ttUrl || 'https://www.tiktok.com/';
  el.footerTiktokHandle.textContent = ttHandle.startsWith('@') ? ttHandle : `@${ttHandle}`;

  const contact = SITE_CFG.contact || {};
  const links = [];
  const email = contact.email || SITE_CFG.email;
  if (email) {
    const href = email.startsWith('mailto:') ? email : `mailto:${email}`;
    links.push({ label: email.replace(/^mailto:/, ''), href, type: 'email' });
  }
  const ig = contact.instagramUrl || contact.instagram || SITE_CFG.instagramUrl;
  if (ig) {
    const href = safeHref(ig.startsWith('http') ? ig : `https://instagram.com/${ig.replace(/^@/, '')}`);
    if (href) links.push({ label: ig.startsWith('http') ? 'Instagram' : ig, href, type: 'instagram' });
  }
  const wa = contact.whatsappUrl || SITE_CFG.whatsappUrl;
  if (wa && safeHref(wa)) {
    links.push({ label: 'WhatsApp', href: safeHref(wa), type: 'whatsapp' });
  }
  const web = contact.websiteUrl || SITE_CFG.websiteUrl || SITE_CFG.githubUrl;
  if (web && safeHref(web)) {
    links.push({ label: 'Website', href: safeHref(web), type: 'web' });
  }

  if (links.length === 0) {
    el.footerContactLinks.innerHTML = `<span class="mono-tag muted">Atur kontak di js/site-config.js</span>`;
  } else {
    el.footerContactLinks.innerHTML = links
      .map(
        (l) => `<a class="contact-link" href="${escapeHtml(l.href)}" ${l.href.startsWith('mailto:') ? '' : 'target="_blank" rel="noopener noreferrer"'}>${buildContactIcon(l.type)}<span>${escapeHtml(l.label)}</span></a>`
      )
      .join('');
  }

  const yr = SITE_CFG.copyrightYear || new Date().getFullYear();
  const brand = (SITE_CFG.brandName || SITE_CFG.name || 'DAY BOOTH').toUpperCase();
  el.footerCopy.textContent = `© ${yr} ${brand} · FOTO SESI TETAP 100% LOKAL DI PERANGKAT`;
}

function openLegalModal(key) {
  const custom = (SITE_CFG.legal && SITE_CFG.legal[key]) || (key === 'faq' && SITE_CFG.faq ? { ...DEFAULT_LEGAL.faq, items: SITE_CFG.faq } : null);
  const doc = custom || DEFAULT_LEGAL[key] || DEFAULT_LEGAL.faq;

  el.legalEyebrow.textContent = doc.eyebrow || 'INFORMASI';
  el.legalTitle.textContent = doc.title || 'Day Booth';

  const parts = [];
  if (doc.updated) parts.push(`<span class="legal-updated">${escapeHtml(doc.updated)}</span>`);
  if (Array.isArray(doc.items)) {
    doc.items.forEach((it) => {
      parts.push(`<div class="faq-item"><div class="faq-q">${escapeHtml(it.q)}</div><div class="faq-a">${escapeHtml(it.a)}</div></div>`);
    });
  }
  if (Array.isArray(doc.sections)) {
    doc.sections.forEach((s) => {
      parts.push(`<div class="legal-section"><h3>${escapeHtml(s.h || s.title)}</h3><p>${escapeHtml(s.p || s.body)}</p></div>`);
    });
  }
  el.legalBody.innerHTML = parts.join('');
  el.legalModal.classList.remove('hidden');
}

/* =====================================================================
   17. Event Binding Utama & Bootstrap
   ===================================================================== */

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.readAsDataURL(file);
  });
}

function bindEvents() {
  // In-app banner
  el.btnCopyLink.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      showToast('Link disalin — buka di Chrome atau Safari.');
    } catch {
      showToast('Salin alamat halaman secara manual.');
    }
  });
  el.btnCloseInapp.addEventListener('click', () => el.inappBanner.classList.add('hidden'));

  // Lobby CTA
  el.btnStartCamera.addEventListener('click', () => {
    state.ldr = null;
    setView('booth');
  });
  el.btnLobbyUpload.addEventListener('click', () => {
    state.ldr = null;
    el.fileMultiInput.click();
  });
  el.btnOpenLdr.addEventListener('click', () => openLdrModal('create'));
  el.btnOpenScrapbook.addEventListener('click', () => scrapbook.openEditor({ initialTab: 'cover' }));
  el.btnOpenGift.addEventListener('click', () => scrapbook.openEditor({ initialTab: 'share' }));
  el.btnOpenArchive.addEventListener('click', openArchiveModal);
  el.btnOpenFaqLobby.addEventListener('click', () => openLegalModal('faq'));

  // Footer legal links
  document.querySelectorAll('.footer-nav-link[data-legal]').forEach((btn) => {
    btn.addEventListener('click', () => openLegalModal(btn.dataset.legal));
  });
  el.btnCloseLegal.addEventListener('click', () => el.legalModal.classList.add('hidden'));
  el.legalBackdrop.addEventListener('click', () => el.legalModal.classList.add('hidden'));

  // Archive modal
  el.btnCloseArchive.addEventListener('click', () => el.archiveModal.classList.add('hidden'));
  el.archiveBackdrop.addEventListener('click', () => el.archiveModal.classList.add('hidden'));
  el.btnArchiveClear.addEventListener('click', async () => {
    await clearAllArchiveItems();
    await renderArchiveGrid();
    showToast('Film Roll Archive dikosongkan.');
  });

  // Booth controls
  el.btnBackLobby.addEventListener('click', () => setView('lobby'));
  el.btnGotoLab.addEventListener('click', () => setView('lab'));
  el.btnRetryCam.addEventListener('click', startCamera);
  el.btnFallbackUpload.addEventListener('click', () => el.fileMultiInput.click());

  el.mBtnDrawer.addEventListener('click', () => el.boothDock.classList.add('open'));
  el.btnCloseDock.addEventListener('click', () => el.boothDock.classList.remove('open'));

  const flipCam = () => {
    facingMode = facingMode === 'user' ? 'environment' : 'user';
    stopCamera();
    startCamera();
  };
  el.mBtnFlip.addEventListener('click', flipCam);
  el.dBtnFlip.addEventListener('click', flipCam);
  el.mBtnUpload.addEventListener('click', () => el.fileMultiInput.click());
  el.dBtnUpload.addEventListener('click', () => el.fileMultiInput.click());
  el.mBtnShutter.addEventListener('click', triggerShutterSequence);
  el.dBtnShutter.addEventListener('click', triggerShutterSequence);
  el.dBtnLab.addEventListener('click', () => setView('lab'));

  el.mBtnRing.addEventListener('click', () => {
    const order = ['off', 'cool', 'golden', 'rose'];
    const next = order[(order.indexOf(state.ringLight) + 1) % order.length];
    applyRingLight(next);
  });

  el.mBtnPose.addEventListener('click', () => {
    const order = ['off', 'grid', 'solo', 'duo'];
    const next = order[(order.indexOf(state.poseGuide) + 1) % order.length];
    applyPoseGuide(next);
  });

  el.mBtnPeace.addEventListener('click', () => {
    state.peace = !state.peace;
    el.togglePeace.checked = state.peace;
    if (state.peace) startPeaceDetector();
    else stopPeaceDetector();
  });

  document.querySelectorAll('#layout-selector .seg-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (state.ldr) return;
      state.layout = btn.dataset.layout;
      syncBoothUI();
      scheduleSessionSave();
    });
  });

  document.querySelectorAll('#pose-selector .seg-btn').forEach((btn) => {
    btn.addEventListener('click', () => applyPoseGuide(btn.dataset.pose));
  });

  document.querySelectorAll('#ring-selector .seg-btn').forEach((btn) => {
    btn.addEventListener('click', () => applyRingLight(btn.dataset.ring));
  });

  document.querySelectorAll('#timer-selector .seg-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.timer = Number(btn.dataset.timer);
      document.querySelectorAll('#timer-selector .seg-btn').forEach((b) => b.classList.toggle('active', b === btn));
    });
  });

  el.toggleMirror.addEventListener('change', () => {
    state.mirror = el.toggleMirror.checked;
    applyVideoMirrorAndFilter();
  });
  el.toggleSound.addEventListener('change', () => {
    state.sound = el.toggleSound.checked;
  });
  el.toggleClap.addEventListener('change', () => {
    state.clap = el.toggleClap.checked;
    if (state.clap && state.view === 'booth') startClapListener();
    else stopClapListener();
  });
  el.togglePeace.addEventListener('change', () => {
    state.peace = el.togglePeace.checked;
    if (state.peace && state.view === 'booth') startPeaceDetector();
    else stopPeaceDetector();
  });

  el.btnClearSlots.addEventListener('click', () => {
    if (state.ldr && state.ldr.slotRange) {
      state.ldr.slotRange.forEach((i) => {
        state.slots[i] = null;
      });
    } else {
      state.slots = [null, null, null, null];
      clearSessionSnapshot();
      el.btnResumeSession.classList.add('hidden');
    }
    state.retakeTargetIdx = null;
    syncBoothUI();
    showToast('Slot direset.');
  });

  // Lab navigation & actions
  el.btnLabBack.addEventListener('click', () => setView('booth'));
  el.btnNewSession.addEventListener('click', () => {
    state.slots = [null, null, null, null];
    state.ldr = null;
    state.retakeTargetIdx = null;
    state.swapSourceIdx = null;
    state.sigStrokes = [];
    state.signatureData = null;
    state.customFrame = null;
    renderSignatureFromStrokes();
    clearSessionSnapshot();
    el.btnResumeSession.classList.add('hidden');
    setView('booth');
  });
  el.btnOpenExport.addEventListener('click', openExportModal);
  el.btnToggleLive.addEventListener('click', toggleLivePreview);
  el.btnToggleDrag.addEventListener('click', () => {
    state.dragMode = !state.dragMode;
    syncLabUI();
    if (state.dragMode) showToast('Geser foto langsung di dalam slot pada kanvas.');
  });
  el.btnLabToScrapbook.addEventListener('click', () => {
    const photos = state.slots.filter((s) => s && s.src).map((s) => s.src);
    scrapbook.openEditor({
      initialTab: 'page',
      importPhotos: photos,
      importTitle: state.caption || 'Strip Day Booth'
    });
  });
  el.btnSaveArchive.addEventListener('click', () => saveCurrentToArchive({ silent: false }));
  el.btnLdrReturn.addEventListener('click', () => {
    if (!state.ldr) return;
    el.ldrSealPre.classList.remove('hidden');
    el.ldrSealLoading.classList.add('hidden');
    el.ldrSealReady.classList.add('hidden');
    el.ldrReturnNameWrap.classList.remove('hidden');
    el.ldrSealEyebrow.textContent = 'KARTU BALASAN LENGKAP';
    el.ldrSealTitle.textContent = 'Kirim Balik Hasil ke Pasangan';
    el.ldrSealDesc.textContent = 'Paket balasan berisi seluruh foto kalian berdua dengan layar buka segel rahasia.';
    el.btnLdrGeneratePack.textContent = 'Buat Paket Balasan';
    const total = getSlotCount();
    renderLdrSlotsBadge(el.ldrSealThumbs, total, [], Array.from({ length: total }, (_, i) => i));
    state.ldr.packingReturn = true;
    el.ldrSealModal.classList.remove('hidden');
  });

  // Lab tabs
  document.querySelectorAll('.lab-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.tab;
      document.querySelectorAll('.lab-tab').forEach((t) => t.classList.toggle('active', t === tab));
      document.querySelectorAll('.tab-panel').forEach((p) => p.classList.toggle('active', p.id === `tab-${target}`));
      if (target === 'detail') {
        requestAnimationFrame(resizeSigCanvas);
      }
    });
  });

  // Lab Film sliders
  el.sliderExposure.addEventListener('input', () => {
    state.exposure = Number(el.sliderExposure.value);
    el.valExposure.textContent = state.exposure > 0 ? `+${state.exposure}` : `${state.exposure}`;
    scheduleLabRender();
    scheduleSessionSave();
  });
  el.btnResetExposure.addEventListener('click', () => {
    state.exposure = 0;
    el.sliderExposure.value = 0;
    el.valExposure.textContent = '0';
    scheduleLabRender();
    scheduleSessionSave();
  });

  el.sliderContrast.addEventListener('input', () => {
    state.contrast = Number(el.sliderContrast.value);
    el.valContrast.textContent = state.contrast > 0 ? `+${state.contrast}` : `${state.contrast}`;
    scheduleLabRender();
    scheduleSessionSave();
  });
  el.btnResetContrast.addEventListener('click', () => {
    state.contrast = 0;
    el.sliderContrast.value = 0;
    el.valContrast.textContent = '0';
    scheduleLabRender();
    scheduleSessionSave();
  });

  el.sliderGrain.addEventListener('input', () => {
    state.grain = Number(el.sliderGrain.value);
    el.valGrain.textContent = `${state.grain}%`;
    scheduleLabRender();
    scheduleSessionSave();
  });
  el.sliderLeak.addEventListener('input', () => {
    state.leak = Number(el.sliderLeak.value);
    el.valLeak.textContent = `${state.leak}%`;
    scheduleLabRender();
    scheduleSessionSave();
  });
  el.sliderVignette.addEventListener('input', () => {
    state.vignette = Number(el.sliderVignette.value);
    el.valVignette.textContent = `${state.vignette}%`;
    scheduleLabRender();
    scheduleSessionSave();
  });

  // Lab Frame controls
  el.toggleTemplatePalette.addEventListener('change', () => {
    state.useTemplatePalette = el.toggleTemplatePalette.checked;
    renderSignatureFromStrokes();
    scheduleLabRender();
    scheduleSessionSave();
  });

  document.querySelectorAll('#lab-layout-selector .seg-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.layout = btn.dataset.layout;
      syncLabUI();
      scheduleLabRender();
      scheduleSessionSave();
    });
  });

  el.btnUploadFrame.addEventListener('click', () => el.fileFrameInput.click());
  el.btnRemoveFrame.addEventListener('click', () => {
    state.customFrame = null;
    syncLabUI();
    scheduleLabRender();
  });

  // Lab Slot controls
  el.btnSlotRetake.addEventListener('click', () => {
    state.retakeTargetIdx = state.activeSlotIdx;
    setView('booth');
    showCaptureStatus(`MODE RETAKE: SLOT 0${state.activeSlotIdx + 1}`, 1800);
  });
  el.btnSlotReplace.addEventListener('click', () => el.fileSingleInput.click());
  el.btnSlotSwap.addEventListener('click', () => {
    if (state.swapSourceIdx === null) {
      state.swapSourceIdx = state.activeSlotIdx;
      el.swapStatus.textContent = `PILIH SLOT TUJUAN DARI 0${state.swapSourceIdx + 1}`;
    } else {
      state.swapSourceIdx = null;
      el.swapStatus.textContent = '';
    }
    renderLabSlotThumbs();
    syncSlotSliders();
  });
  el.btnSlotDelete.addEventListener('click', () => {
    state.slots[state.activeSlotIdx] = null;
    renderLabSlotThumbs();
    syncSlotSliders();
    scheduleLabRender();
    scheduleSessionSave();
  });

  el.sliderZoom.addEventListener('input', () => {
    const slot = state.slots[state.activeSlotIdx];
    if (!slot) return;
    slot.zoom = Number(el.sliderZoom.value);
    el.valZoom.textContent = `${slot.zoom.toFixed(2)}×`;
    scheduleLabRender();
  });
  el.sliderPanX.addEventListener('input', () => {
    const slot = state.slots[state.activeSlotIdx];
    if (!slot) return;
    slot.panX = Number(el.sliderPanX.value);
    el.valPanX.textContent = slot.panX.toFixed(2);
    scheduleLabRender();
  });
  el.sliderPanY.addEventListener('input', () => {
    const slot = state.slots[state.activeSlotIdx];
    if (!slot) return;
    slot.panY = Number(el.sliderPanY.value);
    el.valPanY.textContent = slot.panY.toFixed(2);
    scheduleLabRender();
  });

  // Lab Detail controls
  el.inputCaption.addEventListener('input', () => {
    state.caption = el.inputCaption.value;
    scheduleLabRender();
    scheduleSessionSave();
  });
  el.toggleDatestamp.addEventListener('change', () => {
    state.dateStamp = el.toggleDatestamp.checked;
    scheduleLabRender();
    scheduleSessionSave();
  });
  el.toggleSignature.addEventListener('change', () => {
    state.showSignature = el.toggleSignature.checked;
    scheduleLabRender();
    scheduleSessionSave();
  });

  // Export modal
  el.btnCloseExport.addEventListener('click', closeExportModal);
  el.modalBackdrop.addEventListener('click', closeExportModal);
  document.querySelectorAll('.format-card').forEach((card) => {
    card.addEventListener('click', () => handleExportFormat(card.dataset.format));
  });
  document.querySelectorAll('#motion-orient-group .seg-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      motionOrient = btn.dataset.orient;
      document.querySelectorAll('#motion-orient-group .seg-btn').forEach((b) => b.classList.toggle('active', b === btn));
    });
  });
  document.querySelectorAll('#motion-mode-group .seg-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      motionMode = btn.dataset.mode;
      document.querySelectorAll('#motion-mode-group .seg-btn').forEach((b) => b.classList.toggle('active', b === btn));
    });
  });
  el.btnRenderMotion.addEventListener('click', async () => {
    el.motionOptions.classList.add('hidden');
    el.exportLoading.classList.remove('hidden');
    const base = slugify(state.caption, 'daybooth');

    try {
      if (currentExportFormat === 'gif') {
        setExportProgress(10, 'Menyusun frame GIF...');
        const blob = await renderMotionGifBlob(motionOrient, motionMode, (p) => setExportProgress(p));
        showExportResult(blob, `${base}-moving.gif`, { isVideo: false, label: 'Unduh GIF' });
      } else {
        setExportProgress(10, 'Merekam Moving Strip 5 detik...');
        const { blob, ext } = await renderMotionVideoBlob(motionOrient, motionMode, (p) => setExportProgress(p));
        showExportResult(blob, `${base}-moving.${ext}`, { isVideo: true, label: `Unduh ${ext.toUpperCase()}` });
      }
    } catch (err) {
      el.exportLoading.classList.add('hidden');
      el.motionOptions.classList.remove('hidden');
      showToast(err?.message || 'Gagal merender Moving Strip.');
    }
  });

  el.btnDownloadFile.addEventListener('click', () => {
    if (!currentExportUrl) return;
    const a = document.createElement('a');
    a.href = currentExportUrl;
    a.download = currentExportFilename;
    document.body.appendChild(a);
    a.click();
    a.remove();
  });
  el.btnShareFile.addEventListener('click', async () => {
    if (!currentExportBlob || !navigator.canShare) return;
    try {
      await navigator.share({
        files: [new File([currentExportBlob], currentExportFilename, { type: currentExportBlob.type || 'image/png' })],
        title: state.caption || 'Day Booth'
      });
    } catch {
      // Dibatalkan
    }
  });

  // LDR Modal events
  el.btnCloseLdr.addEventListener('click', () => el.ldrModal.classList.add('hidden'));
  el.ldrBackdrop.addEventListener('click', () => el.ldrModal.classList.add('hidden'));
  document.querySelectorAll('.ldr-tab').forEach((t) => t.addEventListener('click', () => setLdrTab(t.dataset.ldrTab)));
  document.querySelectorAll('#ldr-layout-group .seg-btn').forEach((b) => {
    b.addEventListener('click', () => {
      ldrDraftLayout = b.dataset.ldrLayout;
      document.querySelectorAll('#ldr-layout-group .seg-btn').forEach((x) => x.classList.toggle('active', x === b));
    });
  });

  el.btnLdrStartCreate.addEventListener('click', () => {
    state.layout = ldrDraftLayout;
    state.slots = [null, null, null, null];
    state.ldr = {
      stage: 'part1',
      fromName: el.ldrMyName.value.trim(),
      note: el.ldrMyNote.value.trim(),
      slotRange: [0, 1],
      lockedSlots: []
    };
    el.ldrModal.classList.add('hidden');
    setView('booth');
    showCaptureStatus('LDR BAGIAN 1: AMBIL 2 FOTO', 2200);
  });

  el.btnLdrDecodeToken.addEventListener('click', () => {
    el.ldrJoinError.classList.add('hidden');
    try {
      const pack = decodeLdrTokenSafe(el.ldrTokenInput.value);
      presentLdrInvite(pack);
    } catch (err) {
      el.ldrJoinError.textContent = err?.message || 'Kode LDR tidak valid.';
      el.ldrJoinError.classList.remove('hidden');
    }
  });
  el.btnLdrUploadFile.addEventListener('click', () => el.fileLdrInput.click());
  el.fileLdrInput.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    el.ldrJoinError.classList.add('hidden');
    try {
      const pack = await parseLdrFile(file);
      presentLdrInvite(pack);
    } catch (err) {
      el.ldrJoinError.textContent = err?.message || 'File LDR tidak valid.';
      el.ldrJoinError.classList.remove('hidden');
    }
    e.target.value = '';
  });

  el.btnLdrResetJoin.addEventListener('click', () => {
    pendingInvitePack = null;
    el.ldrInviteCard.classList.add('hidden');
    el.ldrJoinForm.classList.remove('hidden');
    el.ldrTokenInput.value = '';
  });

  el.btnLdrAccept.addEventListener('click', () => {
    if (!pendingInvitePack) return;
    const total = getLayoutSpec(pendingInvitePack.layout || '4').count;
    const range = total === 3 ? [2] : [2, 3];
    state.layout = pendingInvitePack.layout || '4';
    state.film = pendingInvitePack.film || 'natural';
    state.paperTone = pendingInvitePack.paperTone || 'obsidian';
    state.template = pendingInvitePack.template || 'none';
    state.slots = [0, 1, 2, 3].map((i) => pendingInvitePack.slots[i] || null);
    state.ldr = {
      stage: 'part2',
      fromName: pendingInvitePack.fromName || 'Anonim',
      note: pendingInvitePack.note || '',
      slotRange: range,
      lockedSlots: [0, 1],
      locked: true
    };
    pendingInvitePack = null;
    el.ldrModal.classList.add('hidden');
    setView('booth');
    showCaptureStatus(`LDR BAGIAN 2: AMBIL ${range.length} FOTO`, 2400);
  });

  // LDR Seal Modal
  el.btnCloseSeal.addEventListener('click', () => el.ldrSealModal.classList.add('hidden'));
  el.ldrSealBackdrop.addEventListener('click', () => el.ldrSealModal.classList.add('hidden'));
  el.btnLdrRetakePart.addEventListener('click', () => {
    if (state.ldr && state.ldr.slotRange) {
      state.ldr.slotRange.forEach((i) => {
        state.slots[i] = null;
      });
    }
    el.ldrSealModal.classList.add('hidden');
    syncBoothUI();
  });

  el.btnLdrGeneratePack.addEventListener('click', async () => {
    if (!state.ldr) return;
    if (state.ldr.stage === 'part2' && !state.ldr.packingReturn) {
      el.ldrSealModal.classList.add('hidden');
      state.ldr.replyName = el.ldrReturnName.value.trim();
      el.ldrRevealEyebrow.textContent = 'SESI LENGKAP';
      el.ldrRevealTitle.textContent = 'Segel Siap Dibuka';
      el.ldrRevealDesc.textContent = `Semua slot sudah terisi bersama ${state.ldr.fromName}. Ketuk untuk membuka hasil bersamaan.`;
      el.ldrRevealOverlay.classList.remove('hidden');
      return;
    }
    const targetStage = state.ldr.packingReturn ? 'complete' : 'part1';
    state.ldr.packingReturn = false;
    await generateAndShowLdrShare(targetStage);
  });

  el.btnLdrDownloadFile.addEventListener('click', () => {
    if (!ldrPackedUrl) return;
    const a = document.createElement('a');
    a.href = ldrPackedUrl;
    a.download = ldrPackedFilename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    el.ldrShareToast.textContent = 'FILE HD DIUNDUH';
    el.ldrShareToast.classList.remove('hidden');
  });

  el.btnLdrShareFile.addEventListener('click', async () => {
    if (!ldrPackedBlob || !navigator.canShare) return;
    try {
      await navigator.share({
        files: [new File([ldrPackedBlob], ldrPackedFilename, { type: 'application/json' })],
        title: 'Day Booth LDR Surprise',
        text: 'Buka file ini di Day Booth → LDR Surprise → Buka Kode / File.'
      });
    } catch {
      // Dibatalkan
    }
  });

  el.btnLdrCopyLink.addEventListener('click', async () => {
    if (!ldrPackedLink) return;
    try {
      await navigator.clipboard.writeText(ldrPackedLink);
      el.ldrShareToast.textContent = 'LINK #LDR TERSALIN';
      el.ldrShareToast.classList.remove('hidden');
    } catch {
      el.ldrShareToast.textContent = 'GAGAL SALIN — PAKAI FILE HD';
      el.ldrShareToast.classList.remove('hidden');
    }
  });

  el.btnLdrCopyCode.addEventListener('click', async () => {
    if (!ldrPackedToken) return;
    try {
      await navigator.clipboard.writeText(ldrPackedToken);
      el.ldrShareToast.textContent = 'KODE DBLDR1 TERSALIN';
      el.ldrShareToast.classList.remove('hidden');
    } catch {
      el.ldrShareToast.textContent = 'GAGAL SALIN KODE';
      el.ldrShareToast.classList.remove('hidden');
    }
  });

  el.btnLdrWa.addEventListener('click', () => {
    if (!ldrPackedLink) return;
    const msg = `Aku bikin foto kejutan LDR di Day Booth 🔒 Buka tanpa mengintip di sini: ${ldrPackedLink}`;
    if (ldrPackedLink.length <= 4000) {
      window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
    } else {
      navigator.clipboard?.writeText(msg).catch(() => {});
      el.ldrShareToast.textContent = 'LINK TERLALU PANJANG UNTUK WA.ME — GUNAKAN FILE HD';
      el.ldrShareToast.classList.remove('hidden');
    }
  });

  el.btnLdrFinishLobby.addEventListener('click', () => {
    el.ldrSealModal.classList.add('hidden');
    state.ldr = null;
    if (ldrPackedUrl) {
      URL.revokeObjectURL(ldrPackedUrl);
      ldrPackedUrl = null;
    }
    setView('lobby');
  });

  el.btnLdrDoReveal.addEventListener('click', () => {
    el.ldrRevealOverlay.classList.add('hidden');
    if (state.ldr && state.ldr.stage === 'part2') {
      state.ldr.stage = 'revealed-part2';
      state.ldr.locked = false;
    }
    setView('lab');
    try {
      if (window.location.hash.includes('ldr=')) {
        history.replaceState(null, '', window.location.pathname + window.location.search);
      }
    } catch {
      // Abaikan
    }
  });

  // Hidden file inputs
  el.fileMultiInput.addEventListener('change', async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    const limit = getSlotCount();
    let idx = state.ldr?.slotRange ? 0 : getFilledCount(limit) >= limit ? 0 : -1;

    for (const file of files) {
      try {
        const src = await readFileAsDataUrl(file);
        let slotIdx;
        if (state.ldr && state.ldr.slotRange) {
          slotIdx = getNextTargetSlotIndex();
        } else if (idx >= 0) {
          slotIdx = idx < limit ? idx++ : -1;
        } else {
          slotIdx = getNextTargetSlotIndex();
        }
        if (slotIdx === -1) break;
        state.slots[slotIdx] = { src, zoom: 1, panX: 0, panY: 0, liveFrames: [] };
      } catch {
        // Lewati file bermasalah
      }
    }
    e.target.value = '';
    syncBoothUI();
    scheduleSessionSave();

    if (state.ldr && isLdrCompleteReady()) {
      openLdrSealModal();
    } else if (!state.ldr && getFilledCount(limit) > 0) {
      setView('lab');
    }
  });

  el.fileSingleInput.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const src = await readFileAsDataUrl(file);
      state.slots[state.activeSlotIdx] = { src, zoom: 1, panX: 0, panY: 0, liveFrames: [] };
      renderLabSlotThumbs();
      syncSlotSliders();
      scheduleLabRender();
      scheduleSessionSave();
    } catch {
      showToast('Gagal memuat foto pengganti.');
    }
    e.target.value = '';
  });

  el.fileFrameInput.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      state.customFrame = await readFileAsDataUrl(file);
      syncLabUI();
      scheduleLabRender();
      showToast('Frame PNG kustom dipasang.');
    } catch {
      showToast('Gagal memasang frame PNG.');
    }
    e.target.value = '';
  });

  // Keyboard shortcuts
  document.addEventListener('keydown', (e) => {
    const tag = (e.target?.tagName || '').toLowerCase();
    const isTyping = tag === 'input' || tag === 'textarea' || tag === 'select';
    const anyModalOpen =
      !el.exportModal.classList.contains('hidden') ||
      !el.ldrModal.classList.contains('hidden') ||
      !el.ldrSealModal.classList.contains('hidden') ||
      !el.archiveModal.classList.contains('hidden') ||
      !el.legalModal.classList.contains('hidden');

    if (e.key === 'Escape' && anyModalOpen) {
      closeExportModal();
      el.ldrModal.classList.add('hidden');
      el.ldrSealModal.classList.add('hidden');
      el.archiveModal.classList.add('hidden');
      el.legalModal.classList.add('hidden');
      return;
    }

    if (el.btnOpenArtefak) {

  el.btnOpenArtefak.addEventListener('click', () => artefak.openHub());

}

    if (e.code === 'Space' && !isTyping && !anyModalOpen && state.view === 'booth') {
      e.preventDefault();
      triggerShutterSequence();
    }
  });
}

function checkLdrUrlOnBoot() {
  if (!window.location.hash || !window.location.hash.includes('ldr=')) return;
  try {
    const pack = decodeLdrTokenSafe(window.location.hash);
    openLdrModal('join');
    presentLdrInvite(pack);
  } catch (err) {
    openLdrModal('join');
    el.ldrJoinError.textContent = err?.message || 'Tautan LDR rusak atau terpotong.';
    el.ldrJoinError.classList.remove('hidden');
  }
}

function registerServiceWorker() {
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
}

async function init() {
  cacheElements();
  hydrateFooterFromConfig();
  buildBoothFilmChips();
  buildLabPickers();
  bindCanvasDirectPan();
  bindSignaturePad();
  bindEvents();
  detectInAppBrowser();
  applyRingLight('off');
  applyPoseGuide('off');

  scrapbook = createScrapbookController({
    getBoothPhotos: () => state.slots.filter((s) => s && s.src).map((s) => s.src),
    onToast: showToast
  });

  artefak = createArtefakController({
  getBoothPhotos: () => state.slots.filter((s) => s && s.src).map((s) => s.src),
  isSoundEnabled: () => state.sound,
  onToast: showToast
});

  await Promise.all([checkResumeSession(), updateArchiveBadge()]);
  registerServiceWorker();

  // Cek link Scrapbook terlebih dahulu (?book=, ?gift=, #book=), lalu #ldr=
  const openedBook = await scrapbook.openReaderFromUrlParams();
const openedArtefak = !openedBook && artefak.openFromUrlHash();
if (!openedBook && !openedArtefak) {
  checkLdrUrlOnBoot();
}

}

init();
