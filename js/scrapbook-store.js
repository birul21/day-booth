import { SITE_CONFIG, hasDirectSupabase } from './site-config.js';

const DRAFT_DB_NAME = 'daybooth_scrapbook_db';
const DRAFT_STORE = 'drafts';
const DRAFT_KEY = 'current';
const TOKEN_PREFIX = 'DBBOOK1.';
const KEY_LEN = 16;

let cachedWebpSupport = null;

function supportsWebP() {
  if (cachedWebpSupport !== null) return cachedWebpSupport;
  try {
    const c = document.createElement('canvas');
    c.width = 1;
    c.height = 1;
    cachedWebpSupport = c.toDataURL('image/webp', 0.8).startsWith('data:image/webp');
  } catch {
    cachedWebpSupport = false;
  }
  return cachedWebpSupport;
}

function getPreferredMime() {
  return supportsWebP() ? 'image/webp' : 'image/jpeg';
}

function getTodayLabel() {
  const d = new Date();
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
}

export function createDefaultPage(index = 0) {
  return {
    id: `p${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    layout: index === 0 ? 'polaroid' : 'note',
    bg: index % 2 === 0 ? 'paper' : 'blush',
    title: index === 0 ? 'Momen Favorit Kita' : 'Catatan Kecil',
    text: index === 0
      ? 'Satu halaman kecil untuk menyimpan kenangan terbaik hari ini.'
      : 'Tulis pesan manismu di sini...',
    date: getTodayLabel(),
    align: 'center',
    font: 'serif',
    photos: [],
    stickers: []
  };
}

export function createDefaultBook(initialPhotos = []) {
  const pages = [createDefaultPage(0)];
  if (initialPhotos.length > 0) {
    pages[0].photos = initialPhotos.slice(0, 1).map((src) => ({
      src,
      caption: '',
      filter: 'none'
    }));
    if (initialPhotos.length > 1) {
      const p2 = createDefaultPage(1);
      p2.layout = initialPhotos.length >= 3 ? 'split' : 'polaroid';
      p2.title = 'Cerita Berikutnya';
      p2.photos = initialPhotos.slice(1, 3).map((src) => ({
        src,
        caption: '',
        filter: 'none'
      }));
      pages.push(p2);
    }
  } else {
    pages.push(createDefaultPage(1));
  }

  return {
    v: 1,
    title: 'Untuk Kamu',
    subtitle: 'Kumpulan foto & catatan kecil',
    from: '',
    to: '',
    coverColor: 'noir',
    musicNote: '',
    sealText: 'BUKA KADO',
    createdAt: Date.now(),
    pages
  };
}

export function normalizeBook(raw) {
  if (!raw || typeof raw !== 'object') return createDefaultBook();
  const rawPages = Array.isArray(raw.pages) && raw.pages.length > 0
    ? raw.pages
    : [createDefaultPage(0)];

  const pages = rawPages.slice(0, SITE_CONFIG.backend.maxPages || 10).map((p, i) => ({
    id: String(p?.id || `p${i + 1}`).slice(0, 24),
    layout: ['polaroid', 'full', 'split', 'note', 'collage'].includes(p?.layout) ? p.layout : 'polaroid',
    bg: ['paper', 'dark', 'blush', 'sage', 'kraft', 'grid'].includes(p?.bg) ? p.bg : 'paper',
    title: String(p?.title ?? '').slice(0, 56),
    text: String(p?.text ?? '').slice(0, 480),
    date: String(p?.date ?? '').slice(0, 32),
    align: p?.align === 'left' ? 'left' : 'center',
    font: ['serif', 'mono', 'sans'].includes(p?.font) ? p.font : 'serif',
    photos: (Array.isArray(p?.photos) ? p.photos : [])
      .filter((ph) => ph && typeof ph.src === 'string' && (ph.src.startsWith('data:image/') || /^https?:\/\//i.test(ph.src)))
      .slice(0, 2)
      .map((ph) => ({
        src: ph.src,
        caption: String(ph.caption ?? '').slice(0, 60),
        filter: String(ph.filter ?? 'none').slice(0, 24)
      })),
    stickers: (Array.isArray(p?.stickers) ? p.stickers : [])
      .filter((s) => s && typeof s.symbol === 'string')
      .slice(0, 14)
      .map((s, si) => ({
        id: String(s.id || `s${si}`).slice(0, 20),
        symbol: String(s.symbol).slice(0, 12),
        x: Math.min(96, Math.max(4, Number(s.x) || 50)),
        y: Math.min(96, Math.max(4, Number(s.y) || 50)),
        size: Math.min(64, Math.max(14, Number(s.size) || 26)),
        rotate: Math.min(180, Math.max(-180, Number(s.rotate) || 0)),
        color: String(s.color || '#E5A95C').slice(0, 20)
      }))
  }));

  return {
    v: 1,
    id: raw.id ? String(raw.id).slice(0, 24) : undefined,
    title: String(raw.title || 'Untuk Kamu').slice(0, 56),
    subtitle: String(raw.subtitle ?? '').slice(0, 100),
    from: String(raw.from ?? '').slice(0, 28),
    to: String(raw.to ?? '').slice(0, 28),
    coverColor: ['noir', 'cream', 'blush', 'sage', 'amber'].includes(raw.coverColor) ? raw.coverColor : 'noir',
    musicNote: String(raw.musicNote ?? '').slice(0, 60),
    sealText: String(raw.sealText || 'BUKA KADO').slice(0, 24),
    createdAt: Number(raw.createdAt) || Date.now(),
    expiresAt: raw.expiresAt || null,
    pages
  };
}

/* ---------- Kompresi Gambar ---------- */

function loadImg(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    if (/^https?:\/\//i.test(src)) img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Gagal memproses foto scrapbook.'));
    img.src = src;
  });
}

export async function compressImageForBook(src, maxSide = 960, quality = 0.78) {
  if (!src) return '';
  if (/^https?:\/\//i.test(src)) {
    // Jika sudah URL online, langsung pakai untuk menghindari upload ganda
    return src;
  }
  const img = await loadImg(src);
  const iw = img.naturalWidth || img.width;
  const ih = img.naturalHeight || img.height;
  const scale = Math.min(1, maxSide / Math.max(iw, ih));
  const cw = Math.max(2, Math.round(iw * scale));
  const ch = Math.max(2, Math.round(ih * scale));

  const c = document.createElement('canvas');
  c.width = cw;
  c.height = ch;
  c.getContext('2d').drawImage(img, 0, 0, cw, ch);

  const mime = getPreferredMime();
  const out = c.toDataURL(mime, quality);
  if (mime === 'image/webp' && !out.startsWith('data:image/webp')) {
    return c.toDataURL('image/jpeg', quality);
  }
  return out;
}

async function cloneBookWithCompressedImages(book, maxSide, quality, forceDataUrl = false) {
  const norm = normalizeBook(book);
  const pages = [];
  for (const p of norm.pages) {
    const photos = [];
    for (const ph of p.photos) {
      try {
        let nextSrc = ph.src;
        if (forceDataUrl && /^https?:\/\//i.test(ph.src)) {
          const img = await loadImg(ph.src);
          const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
          const c = document.createElement('canvas');
          c.width = Math.max(2, Math.round(img.width * scale));
          c.height = Math.max(2, Math.round(img.height * scale));
          c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
          nextSrc = c.toDataURL(getPreferredMime(), quality);
        } else {
          nextSrc = await compressImageForBook(ph.src, maxSide, quality);
        }
        photos.push({ ...ph, src: nextSrc });
      } catch {
        photos.push({ ...ph });
      }
    }
    pages.push({ ...p, photos });
  }
  return { ...norm, pages };
}

/* ---------- Draft Lokal (IndexedDB) ---------- */

function openDraftDB() {
  return new Promise((resolve, reject) => {
    try {
      const req = indexedDB.open(DRAFT_DB_NAME, 1);
      req.onupgradeneeded = () => {
        if (!req.result.objectStoreNames.contains(DRAFT_STORE)) {
          req.result.createObjectStore(DRAFT_STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    } catch (err) {
      reject(err);
    }
  });
}

export async function saveBookDraft(book) {
  try {
    const db = await openDraftDB();
    const tx = db.transaction(DRAFT_STORE, 'readwrite');
    tx.objectStore(DRAFT_STORE).put(normalizeBook(book), DRAFT_KEY);
  } catch {
    // Abaikan error mode incognito ketat
  }
}

export async function loadBookDraft() {
  try {
    const db = await openDraftDB();
    return await new Promise((resolve) => {
      const tx = db.transaction(DRAFT_STORE, 'readonly');
      const req = tx.objectStore(DRAFT_STORE).get(DRAFT_KEY);
      req.onsuccess = () => resolve(req.result ? normalizeBook(req.result) : null);
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

export async function clearBookDraft() {
  try {
    const db = await openDraftDB();
    const tx = db.transaction(DRAFT_STORE, 'readwrite');
    tx.objectStore(DRAFT_STORE).delete(DRAFT_KEY);
  } catch {
    // Abaikan
  }
}

/* ---------- Helper JSON & Online Backend ---------- */

async function parseJsonSafe(res) {
  const ct = res.headers.get('content-type') || '';
  if (!ct.includes('application/json')) return null;
  try {
    return await res.json();
  } catch {
    return null;
  }
}

function buildShareUrlFromId(id) {
  const base = `${window.location.origin}${window.location.pathname}`;
  return `${base}?book=${encodeURIComponent(id)}`;
}

function randomShortId() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789_-';
  const arr = new Uint8Array(8);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(arr);
  } else {
    for (let i = 0; i < arr.length; i++) arr[i] = Math.floor(Math.random() * 256);
  }
  return Array.from(arr, (b) => chars[b % chars.length]).join('');
}

async function dataUrlToBlob(dataUrl) {
  const res = await fetch(dataUrl);
  return res.blob();
}

async function saveViaDirectSupabase(compressedBook) {
  const b = SITE_CONFIG.backend;
  const supabaseUrl = b.supabaseUrl.replace(/\/+$/, '');
  const anonKey = b.supabaseAnonKey;
  const bookId = randomShortId();

  const uploadedPages = [];
  for (let pi = 0; pi < compressedBook.pages.length; pi++) {
    const p = compressedBook.pages[pi];
    const photos = [];
    for (let ki = 0; ki < p.photos.length; ki++) {
      const ph = p.photos[ki];
      let finalSrc = ph.src;
      if (ph.src.startsWith('data:image/')) {
        const blob = await dataUrlToBlob(ph.src);
        const ext = blob.type === 'image/webp' ? 'webp' : blob.type === 'image/png' ? 'png' : 'jpg';
        const objectPath = `${bookId}/p${pi}-${ki}-${Date.now().toString(36)}.${ext}`;
        const upRes = await fetch(`${supabaseUrl}/storage/v1/object/${encodeURIComponent(b.bucket)}/${objectPath}`, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${anonKey}`,
            apikey: anonKey,
            'Content-Type': blob.type || 'image/webp',
            'x-upsert': 'true'
          },
          body: blob
        });
        if (!upRes.ok) {
          throw new Error('Upload foto langsung ke Supabase ditolak. Pastikan RLS insert aktif atau gunakan /api/book.');
        }
        finalSrc = `${supabaseUrl}/storage/v1/object/public/${b.bucket}/${objectPath}`;
      }
      photos.push({ ...ph, src: finalSrc });
    }
    uploadedPages.push({ ...p, photos });
  }

  const finalBook = { ...compressedBook, pages: uploadedPages };
  const expiresAt = b.maxAgeDays > 0
    ? new Date(Date.now() + b.maxAgeDays * 86400000).toISOString()
    : null;

  const insRes = await fetch(`${supabaseUrl}/rest/v1/${encodeURIComponent(b.table)}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${anonKey}`,
      apikey: anonKey,
      'Content-Type': 'application/json',
      Prefer: 'return=minimal'
    },
    body: JSON.stringify({
      id: bookId,
      title: finalBook.title,
      sender: finalBook.from,
      recipient: finalBook.to,
      cover_theme: finalBook.coverColor,
      data: finalBook,
      expires_at: expiresAt
    })
  });

  if (!insRes.ok) {
    throw new Error('Gagal menyimpan data ke Supabase. Periksa konfigurasi tabel & policy.');
  }

  return {
    ok: true,
    id: bookId,
    url: buildShareUrlFromId(bookId),
    expiresAt,
    provider: 'supabase-direct'
  };
}

/**
 * Menyimpan Flipbook ke backend online (/api/book -> fallback Supabase Direct).
 * Mengembalikan { ok: false, reason: 'unavailable' } bila backend belum disiapkan.
 */
export async function saveBookOnline(book) {
  const compressed = await cloneBookWithCompressedImages(book, 920, 0.78, false);
  const endpoint = SITE_CONFIG.backend.apiEndpoint || '/api/book';

  // Jalur utama: Vercel Serverless API (/api/book)
  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ book: compressed })
    });
    const data = await parseJsonSafe(res);

    if (res.ok && data && data.ok && data.id) {
      return {
        ok: true,
        id: data.id,
        url: buildShareUrlFromId(data.id),
        expiresAt: data.expiresAt || null,
        provider: 'api'
      };
    }

    // Jika endpoint memang ada tapi menolak validasi user (400), teruskan pesannya
    if (res.status === 400 && data && data.message) {
      return { ok: false, reason: 'validation', message: data.message };
    }
  } catch {
    // Lanjut cek direct Supabase atau fallback lokal
  }

  // Jalur alternatif: langsung ke Supabase jika anon key diisi di site-config.js
  if (hasDirectSupabase()) {
    try {
      return await saveViaDirectSupabase(compressed);
    } catch (err) {
      return {
        ok: false,
        reason: 'error',
        message: err?.message || 'Gagal menghubungi Supabase.'
      };
    }
  }

  return {
    ok: false,
    reason: 'unavailable',
    message: 'Link online belum aktif di server ini. Gunakan Link Lokal (#book) atau File HD.'
  };
}

export async function loadBookOnline(id) {
  const cleanId = String(id || '').trim();
  if (!/^[A-Za-z0-9_-]{6,24}$/.test(cleanId)) {
    throw new Error('Kode tautan scrapbook tidak valid.');
  }

  const endpoint = SITE_CONFIG.backend.apiEndpoint || '/api/book';
  try {
    const res = await fetch(`${endpoint}?id=${encodeURIComponent(cleanId)}`);
    const data = await parseJsonSafe(res);
    if (res.ok && data && data.ok && data.book) {
      return normalizeBook({ ...data.book, id: data.id || cleanId });
    }
    if ((res.status === 404 || res.status === 410) && data && data.message) {
      throw new Error(data.message);
    }
  } catch (err) {
    if (err && /tidak ditemukan|berakhir|valid/i.test(err.message || '')) throw err;
  }

  if (hasDirectSupabase()) {
    const b = SITE_CONFIG.backend;
    const supabaseUrl = b.supabaseUrl.replace(/\/+$/, '');
    const res = await fetch(
      `${supabaseUrl}/rest/v1/${encodeURIComponent(b.table)}?id=eq.${encodeURIComponent(cleanId)}&select=id,title,sender,recipient,cover_theme,data,created_at,expires_at&limit=1`,
      {
        headers: {
          Authorization: `Bearer ${b.supabaseAnonKey}`,
          apikey: b.supabaseAnonKey,
          Accept: 'application/json'
        }
      }
    );
    const rows = await parseJsonSafe(res);
    const row = Array.isArray(rows) ? rows[0] : null;
    if (!row) throw new Error('Scrapbook tidak ditemukan atau sudah berakhir.');
    return normalizeBook({ ...(row.data || {}), id: row.id, createdAt: row.created_at ? new Date(row.created_at).getTime() : Date.now() });
  }

  throw new Error('Tautan scrapbook online tidak bisa dibuka di server ini.');
}

/* ---------- Jalur Statis Pribadi (gifts/<slug>.json -> ?gift=slug) ---------- */

export async function loadStaticGift(slug) {
  const safe = String(slug || '').toLowerCase().replace(/[^a-z0-9_-]/g, '');
  if (!safe) throw new Error('Kode kado statis tidak valid.');
  const res = await fetch(`./gifts/${safe}.json`);
  if (!res.ok) throw new Error(`File kado gifts/${safe}.json tidak ditemukan.`);
  const raw = await res.json();
  return normalizeBook(raw.book || raw);
}

export async function buildStaticGiftBlob(book) {
  const compressed = await cloneBookWithCompressedImages(book, 960, 0.82, true);
  const slug = String(compressed.to || compressed.title || 'kado')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'kado';

  return {
    blob: new Blob([JSON.stringify({ app: 'day-booth', format: 'gift-v1', book: compressed }, null, 2)], {
      type: 'application/json'
    }),
    fileName: `${slug}.json`,
    slug
  };
}

/* ---------- Jalur Lokal Tanpa Server (#book=... & File HD) ---------- */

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

function maskBytes(payloadBytes) {
  const key = new Uint8Array(KEY_LEN);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) crypto.getRandomValues(key);
  else for (let i = 0; i < KEY_LEN; i++) key[i] = Math.floor(Math.random() * 256);

  const out = new Uint8Array(1 + KEY_LEN + payloadBytes.length);
  out[0] = KEY_LEN;
  out.set(key, 1);
  for (let i = 0; i < payloadBytes.length; i++) {
    out[1 + KEY_LEN + i] = payloadBytes[i] ^ key[i % KEY_LEN] ^ ((i * 29) & 0xff);
  }
  return out;
}

function unmaskBytes(packed) {
  if (!packed || packed.length < 2) throw new Error('Token scrapbook tidak valid.');
  const keyLen = packed[0];
  if (keyLen < 4 || packed.length <= 1 + keyLen) throw new Error('Struktur token scrapbook rusak.');
  const key = packed.subarray(1, 1 + keyLen);
  const data = packed.subarray(1 + keyLen);
  const out = new Uint8Array(data.length);
  for (let i = 0; i < data.length; i++) {
    out[i] = data[i] ^ key[i % keyLen] ^ ((i * 29) & 0xff);
  }
  return out;
}

function sealBookObject(bookObj) {
  const utf8 = new TextEncoder().encode(JSON.stringify(bookObj));
  return TOKEN_PREFIX + bytesToBase64Url(maskBytes(utf8));
}

export function extractBookToken(rawInput) {
  if (!rawInput || typeof rawInput !== 'string') return '';
  let text = rawInput.trim();
  const match = text.match(/[#&?]book=([A-Za-z0-9._-]+)/);
  if (match && match[1]) text = match[1];
  else {
    const tMatch = text.match(/(DBBOOK1\.[A-Za-z0-9_-]+)/);
    if (tMatch && tMatch[1]) text = tMatch[1];
  }
  return text.startsWith(TOKEN_PREFIX) ? text : '';
}

export async function encodeBookToken(book) {
  const presets = [
    { w: 420, q: 0.6 },
    { w: 340, q: 0.52 },
    { w: 280, q: 0.44 },
    { w: 220, q: 0.36 }
  ];
  let best = '';
  for (const preset of presets) {
    const compressed = await cloneBookWithCompressedImages(book, preset.w, preset.q, true);
    best = sealBookObject(compressed);
    if (best.length <= 22000) break;
  }
  const baseUrl = window.location.href.split('#')[0];
  return {
    token: best,
    url: `${baseUrl}#book=${best}`,
    charLen: best.length,
    approxKB: Math.max(1, Math.round((best.length * 0.75) / 1024)),
    isLong: best.length > 20000
  };
}

export function decodeBookToken(rawInput) {
  const token = extractBookToken(rawInput);
  if (!token) throw new Error('Tautan atau kode scrapbook tidak dikenali.');
  try {
    const packed = base64UrlToBytes(token.slice(TOKEN_PREFIX.length));
    const plain = unmaskBytes(packed);
    const parsed = JSON.parse(new TextDecoder().decode(plain));
    return normalizeBook(parsed);
  } catch {
    throw new Error('Data scrapbook rusak atau tautan terpotong. Coba gunakan File HD (.daybooth-book.json).');
  }
}

export async function buildBookFileBlob(book) {
  const compressed = await cloneBookWithCompressedImages(book, 960, 0.82, true);
  const token = sealBookObject(compressed);
  const wrapper = JSON.stringify({
    app: 'day-booth',
    format: 'book-v1',
    title: compressed.title,
    from: compressed.from,
    to: compressed.to,
    token
  });
  const slug = String(compressed.title || 'scrapbook')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'scrapbook';

  return {
    blob: new Blob([wrapper], { type: 'application/json' }),
    fileName: `daybooth-book-${slug}.daybooth-book.json`,
    token
  };
}

export function parseBookFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const text = String(reader.result || '').trim();
        if (text.startsWith('{')) {
          const parsed = JSON.parse(text);
          if (parsed.token) return resolve(decodeBookToken(parsed.token));
          if (parsed.book) return resolve(normalizeBook(parsed.book));
          if (Array.isArray(parsed.pages)) return resolve(normalizeBook(parsed));
        }
        resolve(decodeBookToken(text));
      } catch (err) {
        reject(err instanceof Error ? err : new Error('File scrapbook tidak valid.'));
      }
    };
    reader.onerror = () => reject(new Error('Gagal membaca file scrapbook dari perangkat.'));
    reader.readAsText(file);
  });
}
