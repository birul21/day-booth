const crypto = require('crypto');

const ID_REGEX = /^[A-Za-z0-9_-]{6,24}$/;
const DATA_URL_REGEX = /^data:image\/(webp|jpeg|jpg|png);base64,([\s\S]+)$/;
const ALLOWED_LAYOUTS = new Set(['polaroid', 'full', 'split', 'note', 'collage']);
const ALLOWED_BGS = new Set(['paper', 'dark', 'blush', 'sage', 'kraft', 'grid']);
const ALLOWED_COVERS = new Set(['noir', 'cream', 'blush', 'sage', 'amber']);
const ALLOWED_FONTS = new Set(['serif', 'mono', 'sans']);

const MAX_IMAGE_BYTES = 900 * 1024; // 900 KB per foto (di bawah batas 1 MB bucket)
const MAX_TOTAL_IMAGES = 20;

function getConfig() {
  const supabaseUrl = String(process.env.SUPABASE_URL || '').trim().replace(/\/+$/, '');
  const serviceKey = String(process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  const anonKey = String(process.env.SUPABASE_ANON_KEY || '').trim();
  const apiKey = serviceKey || anonKey;
  const table = String(process.env.SUPABASE_TABLE || 'daybooth_books').trim();
  const bucket = String(process.env.SUPABASE_BUCKET || 'scrapbooks').trim();
  const maxPages = Math.min(20, Math.max(1, Number(process.env.BOOK_MAX_PAGES) || 10));
  const maxAgeDays = Math.min(365, Math.max(0, Number(process.env.BOOK_MAX_AGE_DAYS) || 90));

  return { supabaseUrl, apiKey, table, bucket, maxPages, maxAgeDays };
}

function sendJson(res, status, payload) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.status(status).end(JSON.stringify(payload));
}

function generateId() {
  return crypto
    .randomBytes(6)
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

function parseBody(req) {
  if (!req.body) return null;
  if (typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') {
    try {
      return JSON.parse(req.body);
    } catch {
      return null;
    }
  }
  return null;
}

function getQueryId(req) {
  if (req.query && req.query.id) return String(req.query.id).trim();
  try {
    const parsed = new URL(req.url, 'http://localhost');
    return String(parsed.searchParams.get('id') || '').trim();
  } catch {
    return '';
  }
}

function cleanStr(val, maxLen, fallback = '') {
  if (val === null || val === undefined) return fallback;
  const s = String(val).trim();
  return s ? s.slice(0, maxLen) : fallback;
}

function isSafeHttpUrl(urlStr) {
  if (typeof urlStr !== 'string') return false;
  try {
    const u = new URL(urlStr);
    return u.protocol === 'https:' || u.protocol === 'http:';
  } catch {
    return false;
  }
}

async function uploadImageToStorage(cfg, bookId, pageIdx, photoIdx, dataUrl) {
  const match = dataUrl.match(DATA_URL_REGEX);
  if (!match) return null;

  const rawSubtype = match[1].toLowerCase();
  const mime = rawSubtype === 'jpg' ? 'image/jpeg' : `image/${rawSubtype}`;
  const ext = rawSubtype === 'jpeg' ? 'jpg' : rawSubtype;
  const b64Clean = match[2].replace(/\s+/g, '');
  const buffer = Buffer.from(b64Clean, 'base64');

  if (!buffer.length) return null;
  if (buffer.length > MAX_IMAGE_BYTES) {
    throw new Error(`Ukuran satu foto melebihi batas ${Math.round(MAX_IMAGE_BYTES / 1024)} KB.`);
  }

  const rand = crypto.randomBytes(3).toString('hex');
  const objectPath = `${bookId}/p${pageIdx}-${photoIdx}-${rand}.${ext}`;
  const uploadUrl = `${cfg.supabaseUrl}/storage/v1/object/${encodeURIComponent(cfg.bucket)}/${objectPath}`;

  const res = await fetch(uploadUrl, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${cfg.apiKey}`,
      apikey: cfg.apiKey,
      'Content-Type': mime,
      'x-upsert': 'true',
      'cache-control': 'public, max-age=31536000, immutable'
    },
    body: buffer
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`Gagal mengunggah foto ke storage (${res.status}): ${errText.slice(0, 120)}`);
  }

  return `${cfg.supabaseUrl}/storage/v1/object/public/${cfg.bucket}/${objectPath}`;
}

async function handleGet(req, res, cfg) {
  const id = getQueryId(req);
  if (!ID_REGEX.test(id)) {
    return sendJson(res, 400, { ok: false, error: 'INVALID_ID', message: 'Kode scrapbook tidak valid.' });
  }

  const url = `${cfg.supabaseUrl}/rest/v1/${encodeURIComponent(cfg.table)}?id=eq.${encodeURIComponent(id)}&select=id,title,sender,recipient,cover_theme,data,created_at,expires_at&limit=1`;
  const resp = await fetch(url, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${cfg.apiKey}`,
      apikey: cfg.apiKey,
      Accept: 'application/json'
    }
  });

  if (!resp.ok) {
    return sendJson(res, 502, { ok: false, error: 'DB_ERROR', message: 'Gagal membaca database scrapbook.' });
  }

  const rows = await resp.json().catch(() => []);
  const row = Array.isArray(rows) ? rows[0] : null;
  if (!row) {
    return sendJson(res, 404, { ok: false, error: 'NOT_FOUND', message: 'Scrapbook tidak ditemukan atau sudah dihapus.' });
  }

  if (row.expires_at && new Date(row.expires_at).getTime() < Date.now()) {
    return sendJson(res, 410, { ok: false, error: 'EXPIRED', message: 'Masa aktif tautan scrapbook ini sudah berakhir.' });
  }

  const bookData = row.data && typeof row.data === 'object' ? row.data : {};
  return sendJson(res, 200, {
    ok: true,
    id: row.id,
    book: {
      ...bookData,
      id: row.id,
      title: bookData.title || row.title || 'Scrapbook Day Booth',
      from: bookData.from ?? row.sender ?? '',
      to: bookData.to ?? row.recipient ?? '',
      coverColor: bookData.coverColor || row.cover_theme || 'noir',
      createdAt: row.created_at ? new Date(row.created_at).getTime() : Date.now(),
      expiresAt: row.expires_at || null
    }
  });
}

async function handlePost(req, res, cfg) {
  const payload = parseBody(req);
  const rawBook = payload && payload.book ? payload.book : payload;

  if (!rawBook || typeof rawBook !== 'object' || !Array.isArray(rawBook.pages) || rawBook.pages.length === 0) {
    return sendJson(res, 400, { ok: false, error: 'INVALID_BOOK', message: 'Isi halaman scrapbook tidak lengkap.' });
  }

  if (rawBook.pages.length > cfg.maxPages) {
    return sendJson(res, 400, {
      ok: false,
      error: 'TOO_MANY_PAGES',
      message: `Maksimal ${cfg.maxPages} halaman untuk tautan online.`
    });
  }

  const storageFolderId = generateId();
  let uploadedCount = 0;
  const cleanPages = [];

  for (let pi = 0; pi < rawBook.pages.length; pi++) {
    const p = rawBook.pages[pi] || {};
    const rawPhotos = Array.isArray(p.photos) ? p.photos.slice(0, 2) : [];
    const cleanPhotos = [];

    for (let ki = 0; ki < rawPhotos.length; ki++) {
      const ph = rawPhotos[ki];
      if (!ph || typeof ph.src !== 'string') continue;

      let finalSrc = '';
      if (ph.src.startsWith('data:image/')) {
        if (uploadedCount >= MAX_TOTAL_IMAGES) {
          return sendJson(res, 400, {
            ok: false,
            error: 'TOO_MANY_IMAGES',
            message: `Maksimal ${MAX_TOTAL_IMAGES} foto dalam satu scrapbook online.`
          });
        }
        finalSrc = await uploadImageToStorage(cfg, storageFolderId, pi, ki, ph.src);
        if (finalSrc) uploadedCount++;
      } else if (isSafeHttpUrl(ph.src)) {
        finalSrc = ph.src;
      }

      if (finalSrc) {
        cleanPhotos.push({
          src: finalSrc,
          caption: cleanStr(ph.caption, 60, ''),
          filter: cleanStr(ph.filter, 24, 'none')
        });
      }
    }

    const rawStickers = Array.isArray(p.stickers) ? p.stickers.slice(0, 14) : [];
    const cleanStickers = rawStickers
      .filter((s) => s && typeof s.symbol === 'string')
      .map((s, si) => ({
        id: cleanStr(s.id, 20, `s${si}`),
        symbol: cleanStr(s.symbol, 12, '✦'),
        x: Math.min(96, Math.max(4, Number(s.x) || 50)),
        y: Math.min(96, Math.max(4, Number(s.y) || 50)),
        size: Math.min(64, Math.max(14, Number(s.size) || 26)),
        rotate: Math.min(180, Math.max(-180, Number(s.rotate) || 0)),
        color: cleanStr(s.color, 20, '#E5A95C')
      }));

    cleanPages.push({
      id: cleanStr(p.id, 20, `p${pi + 1}`),
      layout: ALLOWED_LAYOUTS.has(p.layout) ? p.layout : 'polaroid',
      bg: ALLOWED_BGS.has(p.bg) ? p.bg : 'paper',
      title: cleanStr(p.title, 56, ''),
      text: cleanStr(p.text, 480, ''),
      date: cleanStr(p.date, 32, ''),
      align: p.align === 'left' ? 'left' : 'center',
      font: ALLOWED_FONTS.has(p.font) ? p.font : 'serif',
      photos: cleanPhotos,
      stickers: cleanStickers
    });
  }

  const normalizedBook = {
    v: 1,
    title: cleanStr(rawBook.title, 56, 'Untuk Kamu'),
    subtitle: cleanStr(rawBook.subtitle, 100, ''),
    from: cleanStr(rawBook.from, 28, ''),
    to: cleanStr(rawBook.to, 28, ''),
    coverColor: ALLOWED_COVERS.has(rawBook.coverColor) ? rawBook.coverColor : 'noir',
    musicNote: cleanStr(rawBook.musicNote, 60, ''),
    sealText: cleanStr(rawBook.sealText, 24, 'BUKA KADO'),
    pages: cleanPages
  };

  const expiresAt = cfg.maxAgeDays > 0
    ? new Date(Date.now() + cfg.maxAgeDays * 86400000).toISOString()
    : null;

  let finalId = storageFolderId;
  let inserted = false;

  for (let attempt = 0; attempt < 2; attempt++) {
    const insertResp = await fetch(`${cfg.supabaseUrl}/rest/v1/${encodeURIComponent(cfg.table)}`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${cfg.apiKey}`,
        apikey: cfg.apiKey,
        'Content-Type': 'application/json',
        Prefer: 'return=minimal'
      },
      body: JSON.stringify({
        id: finalId,
        title: normalizedBook.title,
        sender: normalizedBook.from,
        recipient: normalizedBook.to,
        cover_theme: normalizedBook.coverColor,
        data: normalizedBook,
        expires_at: expiresAt
      })
    });

    if (insertResp.ok) {
      inserted = true;
      break;
    }

    const errText = await insertResp.text().catch(() => '');
    if ((insertResp.status === 409 || errText.includes('23505')) && attempt === 0) {
      finalId = generateId();
      continue;
    }

    return sendJson(res, 502, {
      ok: false,
      error: 'DB_INSERT_FAILED',
      message: 'Gagal menyimpan scrapbook ke database.'
    });
  }

  if (!inserted) {
    return sendJson(res, 500, { ok: false, error: 'ID_COLLISION', message: 'Gagal membuat kode unik, coba ulangi.' });
  }

  const proto = req.headers['x-forwarded-proto'] || 'https';
  const host = req.headers['x-forwarded-host'] || req.headers.host || '';
  const shareUrl = host ? `${proto}://${host}/?book=${finalId}` : `/?book=${finalId}`;

  return sendJson(res, 201, {
    ok: true,
    id: finalId,
    url: shareUrl,
    expiresAt
  });
}

module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }

  const cfg = getConfig();
  if (!cfg.supabaseUrl || !cfg.apiKey) {
    return sendJson(res, 503, {
      ok: false,
      error: 'BACKEND_NOT_CONFIGURED',
      message: 'Server database belum dikonfigurasi. Gunakan Link Lokal (#book) atau File HD.'
    });
  }

  try {
    if (req.method === 'GET') {
      return await handleGet(req, res, cfg);
    }
    if (req.method === 'POST') {
      return await handlePost(req, res, cfg);
    }
    return sendJson(res, 405, { ok: false, error: 'METHOD_NOT_ALLOWED', message: 'Metode tidak didukung.' });
  } catch (err) {
    return sendJson(res, 500, {
      ok: false,
      error: 'SERVER_ERROR',
      message: err && err.message ? err.message : 'Terjadi kesalahan pada server.'
    });
  }
};
