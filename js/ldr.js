const TOKEN_PREFIX = 'DBLDR1.';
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

export function getLdrFirstCount(layout) {
  // 4-Shot -> 2 + 2 | 3-Shot -> 2 + 1
  return layout === '3' ? 2 : 2;
}

function bytesToBase64Url(bytes) {
  const CHUNK = 0x2000;
  const parts = [];
  for (let i = 0; i < bytes.length; i += CHUNK) {
    const sub = bytes.subarray(i, i + CHUNK);
    let s = '';
    for (let j = 0; j < sub.length; j++) {
      s += String.fromCharCode(sub[j]);
    }
    parts.push(s);
  }
  return btoa(parts.join(''))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

function base64UrlToBytes(b64u) {
  const clean = b64u.replace(/-/g, '+').replace(/_/g, '/');
  const pad = clean.length % 4;
  const padded = pad ? clean + '='.repeat(4 - pad) : clean;
  const bin = atob(padded);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    bytes[i] = bin.charCodeAt(i);
  }
  return bytes;
}

function maskBytes(payloadBytes) {
  const key = new Uint8Array(KEY_LEN);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(key);
  } else {
    for (let i = 0; i < KEY_LEN; i++) key[i] = Math.floor(Math.random() * 256);
  }

  const out = new Uint8Array(1 + KEY_LEN + payloadBytes.length);
  out[0] = KEY_LEN;
  out.set(key, 1);
  for (let i = 0; i < payloadBytes.length; i++) {
    out[1 + KEY_LEN + i] = payloadBytes[i] ^ key[i % KEY_LEN] ^ ((i * 31) & 0xff);
  }
  return out;
}

function unmaskBytes(packed) {
  if (!packed || packed.length < 2) throw new Error('Token LDR tidak valid.');
  const keyLen = packed[0];
  if (keyLen < 4 || packed.length <= 1 + keyLen) {
    throw new Error('Struktur segel LDR rusak.');
  }
  const key = packed.subarray(1, 1 + keyLen);
  const data = packed.subarray(1 + keyLen);
  const out = new Uint8Array(data.length);
  for (let i = 0; i < data.length; i++) {
    out[i] = data[i] ^ key[i % keyLen] ^ ((i * 31) & 0xff);
  }
  return out;
}

function loadImg(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Gagal membaca foto untuk disegel.'));
    img.src = src;
  });
}

async function compressDataUrl(src, maxWidth, quality, mime) {
  const img = await loadImg(src);
  const iw = img.naturalWidth || img.width;
  const ih = img.naturalHeight || img.height;
  const scale = Math.min(1, maxWidth / Math.max(iw, ih));
  const cw = Math.max(2, Math.round(iw * scale));
  const ch = Math.max(2, Math.round(ih * scale));

  const c = document.createElement('canvas');
  c.width = cw;
  c.height = ch;
  c.getContext('2d').drawImage(img, 0, 0, cw, ch);

  const out = c.toDataURL(mime, quality);
  if (mime === 'image/webp' && !out.startsWith('data:image/webp')) {
    return c.toDataURL('image/jpeg', quality);
  }
  return out;
}

function sealPayloadObject(obj) {
  const json = JSON.stringify(obj);
  const utf8 = new TextEncoder().encode(json);
  const masked = maskBytes(utf8);
  return TOKEN_PREFIX + bytesToBase64Url(masked);
}

export function extractLdrToken(rawInput) {
  if (!rawInput || typeof rawInput !== 'string') return '';
  let text = rawInput.trim();

  // Tangani jika user menempel URL lengkap (#ldr=... atau ?ldr=...)
  const hashMatch = text.match(/[#&?]ldr=([A-Za-z0-9._-]+)/);
  if (hashMatch && hashMatch[1]) {
    text = hashMatch[1];
  } else {
    const tokenMatch = text.match(/(DBLDR1\.[A-Za-z0-9_-]+)/);
    if (tokenMatch && tokenMatch[1]) {
      text = tokenMatch[1];
    }
  }

  return text.startsWith(TOKEN_PREFIX) ? text : '';
}

export function decodeLdrToken(rawInput) {
  const token = extractLdrToken(rawInput);
  if (!token) {
    throw new Error('Kode atau tautan LDR Day Booth tidak dikenali.');
  }

  const body = token.slice(TOKEN_PREFIX.length);
  let obj;
  try {
    const packed = base64UrlToBytes(body);
    const plain = unmaskBytes(packed);
    const jsonStr = new TextDecoder().decode(plain);
    obj = JSON.parse(jsonStr);
  } catch {
    throw new Error('Segel rusak atau tautan terpotong. Coba gunakan File HD (.daybooth.json).');
  }

  if (!obj || obj.v !== 1 || !Array.isArray(obj.photos) || obj.photos.length === 0) {
    throw new Error('Isi paket LDR tidak lengkap.');
  }

  const layout = obj.layout === '3' ? '3' : '4';
  const expectedFirst = getLdrFirstCount(layout);

  return {
    v: 1,
    stage: obj.stage === 'complete' ? 'complete' : 'invite',
    layout,
    firstCount: Number(obj.firstCount) || expectedFirst,
    from: String(obj.from || 'ANONIM').slice(0, 20),
    note: String(obj.note || '').slice(0, 80),
    film: String(obj.film || 'portra'),
    paperTone: String(obj.paperTone || 'obsidian'),
    caption: String(obj.caption || 'DAY BOOTH').slice(0, 28),
    createdAt: Number(obj.createdAt) || Date.now(),
    photos: obj.photos.filter((p) => typeof p === 'string' && p.startsWith('data:image/')),
    rawToken: token
  };
}

export function estimateLinkTier(charLen) {
  if (charLen <= 6000) return 'short';
  if (charLen <= 18000) return 'medium';
  return 'long';
}

/**
 * Buat Link Token terkompresi adaptif (ideal untuk salin-tempel WA/Telegram).
 */
export async function encodeLdrToken(payload) {
  const mime = getPreferredMime();
  const isComplete = payload.stage === 'complete';
  const targetLen = isComplete ? 28000 : 21000;

  const presets = isComplete
    ? [
        { w: 260, q: 0.56 },
        { w: 220, q: 0.48 },
        { w: 190, q: 0.42 },
        { w: 164, q: 0.36 }
      ]
    : [
        { w: 340, q: 0.6 },
        { w: 300, q: 0.54 },
        { w: 260, q: 0.48 },
        { w: 220, q: 0.42 },
        { w: 185, q: 0.36 }
      ];

  let bestToken = '';
  for (let i = 0; i < presets.length; i++) {
    const { w, q } = presets[i];
    const photos = [];
    for (const src of payload.photos) {
      photos.push(await compressDataUrl(src, w, q, mime));
    }
    const token = sealPayloadObject({
      v: 1,
      stage: payload.stage || 'invite',
      layout: payload.layout || '4',
      firstCount: payload.firstCount || getLdrFirstCount(payload.layout || '4'),
      from: (payload.from || 'ANONIM').trim().slice(0, 20),
      note: (payload.note || '').trim().slice(0, 80),
      film: payload.film || 'portra',
      paperTone: payload.paperTone || 'obsidian',
      caption: (payload.caption || 'DAY BOOTH').trim().slice(0, 28),
      createdAt: Date.now(),
      photos
    });
    bestToken = token;
    if (token.length <= targetLen) break;
  }

  const baseUrl = window.location.href.split('#')[0];
  const url = `${baseUrl}#ldr=${bestToken}`;
  const approxKB = Math.max(1, Math.round((bestToken.length * 0.75) / 1024));

  return {
    token: bestToken,
    url,
    charLen: bestToken.length,
    approxKB,
    tier: estimateLinkTier(bestToken.length)
  };
}

/**
 * Buat File Paket Rahasia HD (.daybooth.json) tanpa batas panjang URL.
 */
export async function buildSealedFileBlob(payload) {
  const mime = getPreferredMime();
  const isComplete = payload.stage === 'complete';
  const maxWidth = isComplete ? 820 : 960;
  const quality = 0.82;

  const photos = [];
  for (const src of payload.photos) {
    photos.push(await compressDataUrl(src, maxWidth, quality, mime));
  }

  const token = sealPayloadObject({
    v: 1,
    stage: payload.stage || 'invite',
    layout: payload.layout || '4',
    firstCount: payload.firstCount || getLdrFirstCount(payload.layout || '4'),
    from: (payload.from || 'ANONIM').trim().slice(0, 20),
    note: (payload.note || '').trim().slice(0, 80),
    film: payload.film || 'portra',
    paperTone: payload.paperTone || 'obsidian',
    caption: (payload.caption || 'DAY BOOTH').trim().slice(0, 28),
    createdAt: Date.now(),
    photos
  });

  const wrapper = JSON.stringify({
    app: 'day-booth',
    format: 'ldr-v1',
    stage: payload.stage || 'invite',
    from: (payload.from || 'ANONIM').trim().slice(0, 20),
    token
  });

  const safeSlug = String(payload.from || 'anonim')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'session';
  const suffix = isComplete ? 'lengkap' : 'rahasia';

  return {
    blob: new Blob([wrapper], { type: 'application/json' }),
    fileName: `daybooth-${suffix}-${safeSlug}.daybooth.json`,
    token
  };
}

export function parseSealedFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const text = String(reader.result || '').trim();
        let rawToken = text;
        if (text.startsWith('{')) {
          const parsed = JSON.parse(text);
          rawToken = parsed.token || '';
        }
        resolve(decodeLdrToken(rawToken));
      } catch (err) {
        reject(err instanceof Error ? err : new Error('File paket LDR tidak valid.'));
      }
    };
    reader.onerror = () => reject(new Error('Gagal membaca file dari perangkat.'));
    reader.readAsText(file);
  });
}
