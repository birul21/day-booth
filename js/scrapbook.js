import { SITE_CONFIG } from './site-config.js';
import {
  createDefaultPage,
  createDefaultBook,
  normalizeBook,
  compressImageForBook,
  saveBookDraft,
  loadBookDraft,
  clearBookDraft,
  saveBookOnline,
  loadBookOnline,
  loadStaticGift,
  buildStaticGiftBlob,
  encodeBookToken,
  decodeBookToken,
  buildBookFileBlob,
  parseBookFile
} from './scrapbook-store.js';

const COVER_THEMES = [
  { id: 'noir', name: 'Noir' },
  { id: 'cream', name: 'Cream' },
  { id: 'blush', name: 'Blush' },
  { id: 'sage', name: 'Sage' },
  { id: 'amber', name: 'Amber' }
];

const PAGE_LAYOUTS = [
  { id: 'polaroid', name: 'Polaroid' },
  { id: 'full', name: 'Full' },
  { id: 'split', name: '2 Foto' },
  { id: 'collage', name: 'Kolase' },
  { id: 'note', name: 'Surat' }
];

const PAGE_BGS = [
  { id: 'paper', name: 'Kertas' },
  { id: 'blush', name: 'Blush' },
  { id: 'sage', name: 'Sage' },
  { id: 'kraft', name: 'Kraft' },
  { id: 'grid', name: 'Grid' },
  { id: 'dark', name: 'Dark' }
];

const PAGE_FONTS = [
  { id: 'serif', name: 'Serif' },
  { id: 'sans', name: 'Sans' },
  { id: 'mono', name: 'Mono' }
];

const PHOTO_FILTERS = [
  { id: 'none', name: 'Asli', css: 'none' },
  { id: 'warm', name: 'Warm', css: 'sepia(0.18) saturate(1.16) contrast(1.04) brightness(1.02)' },
  { id: 'vintage', name: 'Film', css: 'sepia(0.28) contrast(0.95) brightness(0.98) saturate(0.88)' },
  { id: 'bw', name: 'B&W', css: 'grayscale(1) contrast(1.12)' },
  { id: 'fade', name: 'Fade', css: 'contrast(0.88) brightness(1.06) saturate(0.82)' }
];

const STICKER_PALETTE = [
  '✦', '♥', '♡', '✿', '★', '✧',
  '☾', '♪', '☕', '📸', '🎞️', '💌',
  '🎀', '✨', '🕊️', '🌿', '🦋', '🫶'
];

const STICKER_COLORS = ['#E5A95C', '#F2EFE9', '#17171A', '#C96973', '#6E8F78', '#5E7FA8'];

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


function isSafePhotoSrc(src) {
  if (typeof src !== 'string') return false;
  return src.startsWith('data:image/') || /^https?:\/\//i.test(src);
}

function getFilterCss(filterId) {
  return PHOTO_FILTERS.find((f) => f.id === filterId)?.css || 'none';
}

function maxPhotosForLayout(layout) {
  return layout === 'split' || layout === 'collage' ? 2 : 1;
}

function getMaxPages() {
  return Math.max(2, Number(SITE_CONFIG.backend?.maxPages) || 10);
}

/* ---------- Web Audio: Suara Balik Kertas Halus ---------- */

let sbAudioCtx = null;
function ensureSbAudio() {
  if (!sbAudioCtx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (Ctx) sbAudioCtx = new Ctx();
  }
  if (sbAudioCtx && sbAudioCtx.state === 'suspended') {
    sbAudioCtx.resume().catch(() => {});
  }
  return sbAudioCtx;
}

function playPageFlipSound(muted) {
  if (muted) return;
  const ctx = ensureSbAudio();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    const len = Math.floor(ctx.sampleRate * 0.14);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const env = Math.sin((i / len) * Math.PI);
      data[i] = (Math.random() * 2 - 1) * env * 0.25;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1100, now);
    filter.frequency.exponentialRampToValueAtTime(2100, now + 0.12);
    filter.Q.setValueAtTime(1.1, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.005, now + 0.14);

    src.connect(filter).connect(gain).connect(ctx.destination);
    src.start(now);
  } catch {
    // Abaikan jika browser membatasi audio
  }
}

function playGiftOpenChime(muted) {
  if (muted) return;
  const ctx = ensureSbAudio();
  if (!ctx) return;
  try {
    [440, 554.37, 659.25].forEach((freq, i) => {
      const t = ctx.currentTime + i * 0.085;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.055, t + 0.025);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.42);
      osc.connect(g).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.45);
    });
  } catch {
    // Abaikan
  }
}

/* ---------- Renderer Isi Halaman (Dipakai Bersama Editor & Reader) ---------- */

function buildPhotoHtml(photo, slotIndex, interactive = false) {
  if (!photo || !isSafePhotoSrc(photo.src)) {
    if (!interactive) return '';
    return `
      <div class="sb-photo-empty" data-slot="${slotIndex}">
        <span class="mono-tag">+ FOTO 0${slotIndex + 1}</span>
      </div>
    `;
  }
  const filterCss = getFilterCss(photo.filter);
  const capHtml = photo.caption
    ? `<figcaption class="sb-photo-cap">${escapeHtml(photo.caption)}</figcaption>`
    : '';
  return `
    <figure class="sb-photo-card" data-slot="${slotIndex}">
      <div class="sb-photo-frame">
        <img src="${escapeHtml(photo.src)}" alt="${escapeHtml(photo.caption || `Foto ${slotIndex + 1}`)}" style="filter:${filterCss}" draggable="false" />
      </div>
      ${capHtml}
    </figure>
  `;
}

function buildStickersHtml(stickers, selectedId = null, interactive = false) {
  if (!Array.isArray(stickers) || stickers.length === 0) return '';
  return stickers
    .map((s) => {
      const isSel = interactive && s.id === selectedId;
      return `
        <span
          class="sb-sticker-item ${interactive ? 'is-draggable' : ''} ${isSel ? 'is-selected' : ''}"
          data-sticker-id="${escapeHtml(s.id)}"
          style="left:${Number(s.x)}%;top:${Number(s.y)}%;font-size:${Number(s.size)}px;color:${escapeHtml(s.color || '#E5A95C')};transform:translate(-50%,-50%) rotate(${Number(s.rotate) || 0}deg);"
        >${escapeHtml(s.symbol)}</span>
      `;
    })
    .join('');
}

function buildPageInnerHtml(page, pageNum, totalPages, opts = {}) {
  const { interactive = false, selectedStickerId = null } = opts;
  const maxPh = maxPhotosForLayout(page.layout);
  const photosHtml = [];

  if (page.layout !== 'note') {
    for (let i = 0; i < maxPh; i++) {
      const ph = page.photos && page.photos[i] ? page.photos[i] : null;
      if (ph || interactive) {
        photosHtml.push(buildPhotoHtml(ph, i, interactive));
      }
    }
  }

  const showPhotos = page.layout !== 'note' && photosHtml.length > 0;
  const dateHtml = page.date ? `<span class="sb-page-date mono-tag">${escapeHtml(page.date)}</span>` : '<span></span>';
  const titleHtml = page.title ? `<h3 class="sb-page-title">${escapeHtml(page.title)}</h3>` : '';
  const bodyHtml = page.text ? `<p class="sb-page-text">${escapeHtml(page.text).replace(/\n/g, '<br />')}</p>` : '';

  return `
    <div class="sb-page-head">
      ${dateHtml}
      <span class="sb-page-num mono-tag">${String(pageNum).padStart(2, '0')} / ${String(totalPages).padStart(2, '0')}</span>
    </div>
    <div class="sb-page-body">
      ${showPhotos ? `<div class="sb-photo-zone layout-${page.layout}">${photosHtml.join('')}</div>` : ''}
      <div class="sb-text-zone align-${page.align || 'center'}">
        ${titleHtml}
        ${bodyHtml}
      </div>
    </div>
    <div class="sb-page-stickers">
      ${buildStickersHtml(page.stickers, selectedStickerId, interactive)}
    </div>
  `;
}

/* ---------- Template Modal Editor & Flipbook Reader ---------- */

function createEditorMarkup() {
  return `
    <div id="sb-editor-modal" class="modal hidden" role="dialog" aria-modal="true" aria-labelledby="sb-editor-title">
      <div class="modal-backdrop" id="sb-editor-backdrop"></div>
      <div class="modal-card sb-editor-card">
        <div class="modal-head">
          <div>
            <span class="mono-tag muted">HADIAH INTERAKTIF · FLIPBOOK 3D</span>
            <h2 id="sb-editor-title">Scrapbook Studio</h2>
          </div>
          <div class="sb-head-actions">
            <button id="sb-btn-preview-flip" class="btn-secondary-sm" type="button">Preview 3D</button>
            <button id="sb-btn-close-editor" class="btn-icon-sm" type="button" aria-label="Tutup">×</button>
          </div>
        </div>

        <div class="sb-editor-grid">
          <!-- Kolom Preview Halaman Aktif -->
          <div class="sb-preview-col">
            <div class="sb-page-rail" id="sb-page-rail"></div>
            <div class="sb-page-toolbar">
              <button id="sb-btn-add-page" class="btn-secondary-sm" type="button">+ Halaman</button>
              <button id="sb-btn-move-left" class="btn-ghost-sm" type="button" title="Geser ke kiri">←</button>
              <button id="sb-btn-move-right" class="btn-ghost-sm" type="button" title="Geser ke kanan">→</button>
              <button id="sb-btn-dup-page" class="btn-ghost-sm" type="button">Duplikat</button>
              <button id="sb-btn-del-page" class="btn-ghost-sm danger" type="button">Hapus</button>
            </div>
            <div class="sb-live-wrap">
              <div id="sb-live-page" class="sb-page-surface"></div>
            </div>
            <p class="helper-copy center" id="sb-live-hint">Tip: Geser stiker langsung di atas kertas, atau ketuk tab <strong>Bagikan</strong> untuk buat link hadiah.</p>
          </div>

          <!-- Kolom Kontrol Tab -->
          <div class="sb-controls-col">
            <div class="sb-tabs" role="tablist">
              <button class="sb-tab active" data-sb-tab="cover" type="button">Sampul</button>
              <button class="sb-tab" data-sb-tab="page" type="button">Halaman</button>
              <button class="sb-tab" data-sb-tab="sticker" type="button">Stiker</button>
              <button class="sb-tab" data-sb-tab="share" type="button">Bagikan</button>
            </div>

            <!-- Tab: Sampul -->
            <div class="sb-panel active" id="sb-panel-cover">
              <div class="field-group">
                <label class="dock-label" for="sb-book-title">JUDUL BUKU</label>
                <input id="sb-book-title" class="text-input plain" type="text" maxlength="56" placeholder="Contoh: Untuk Kamu" />
              </div>
              <div class="field-group">
                <label class="dock-label" for="sb-book-subtitle">SUBJUDUL</label>
                <input id="sb-book-subtitle" class="text-input plain" type="text" maxlength="100" placeholder="Kumpulan foto & catatan kecil" />
              </div>
              <div class="sb-two-col">
                <div class="field-group">
                  <label class="dock-label" for="sb-book-to">UNTUK</label>
                  <input id="sb-book-to" class="text-input plain" type="text" maxlength="28" placeholder="Nama penerima" />
                </div>
                <div class="field-group">
                  <label class="dock-label" for="sb-book-from">DARI</label>
                  <input id="sb-book-from" class="text-input plain" type="text" maxlength="28" placeholder="Nama kamu" />
                </div>
              </div>
              <div class="sb-two-col">
                <div class="field-group">
                  <label class="dock-label" for="sb-book-seal">TEKS TOMBOL BUKA</label>
                  <input id="sb-book-seal" class="text-input" type="text" maxlength="24" placeholder="BUKA KADO" />
                </div>
                <div class="field-group">
                  <label class="dock-label" for="sb-book-music">CATATAN LAGU (OPSIONAL)</label>
                  <input id="sb-book-music" class="text-input plain" type="text" maxlength="60" placeholder="Contoh: Putar Lagu Favorit" />
                </div>
              </div>
              <div class="field-group">
                <span class="dock-label">TEMA WARNA SAMPUL</span>
                <div class="sb-swatch-row" id="sb-cover-themes"></div>
              </div>
            </div>

            <!-- Tab: Halaman -->
            <div class="sb-panel" id="sb-panel-page">
              <div class="field-group">
                <span class="dock-label">LAYOUT HALAMAN</span>
                <div class="seg-group sb-seg-wrap" id="sb-page-layouts"></div>
              </div>
              <div class="field-group">
                <span class="dock-label">KERTAS</span>
                <div class="sb-swatch-row" id="sb-page-bgs"></div>
              </div>
              <div class="sb-two-col">
                <div class="field-group">
                  <span class="dock-label">FONT</span>
                  <div class="seg-group compact" id="sb-page-fonts"></div>
                </div>
                <div class="field-group">
                  <span class="dock-label">RATA TEKS</span>
                  <div class="seg-group compact" id="sb-page-align">
                    <button class="seg-btn" data-align="center" type="button">Tengah</button>
                    <button class="seg-btn" data-align="left" type="button">Kiri</button>
                  </div>
                </div>
              </div>
              <div class="field-group">
                <label class="dock-label" for="sb-page-title">JUDUL HALAMAN</label>
                <input id="sb-page-title" class="text-input plain" type="text" maxlength="56" />
              </div>
              <div class="field-group">
                <label class="dock-label" for="sb-page-date">TANGGAL / LABEL</label>
                <input id="sb-page-date" class="text-input plain" type="text" maxlength="32" placeholder="25 Des 2026" />
              </div>
              <div class="field-group">
                <label class="dock-label" for="sb-page-text">CATATAN / SURAT</label>
                <textarea id="sb-page-text" class="text-area sb-plain-area" rows="3" maxlength="480" placeholder="Tulis pesan untuk halaman ini..."></textarea>
              </div>
              <div class="field-group" id="sb-photos-section">
                <span class="dock-label">FOTO HALAMAN</span>
                <div id="sb-photo-editors" class="sb-photo-editors"></div>
              </div>
            </div>

            <!-- Tab: Stiker -->
            <div class="sb-panel" id="sb-panel-sticker">
              <p class="helper-copy">Ketuk stiker untuk menempel ke halaman aktif, lalu geser langsung di preview sebelah.</p>
              <div id="sb-sticker-palette" class="sb-sticker-palette"></div>
              <div id="sb-sticker-inspector" class="sb-sticker-inspector hidden">
                <div class="label-row">
                  <span class="dock-label">STIKER TERPILIH</span>
                  <button id="sb-btn-del-sticker" class="link-subtle danger-text" type="button">Hapus</button>
                </div>
                <div class="slider-group">
                  <div class="slider-row">
                    <label for="sb-sticker-size">Ukuran</label>
                    <span class="mono-tag" id="sb-val-st-size">26px</span>
                  </div>
                  <input type="range" id="sb-sticker-size" min="14" max="64" step="1" value="26" />
                </div>
                <div class="slider-group">
                  <div class="slider-row">
                    <label for="sb-sticker-rot">Putar</label>
                    <span class="mono-tag" id="sb-val-st-rot">0°</span>
                  </div>
                  <input type="range" id="sb-sticker-rot" min="-180" max="180" step="2" value="0" />
                </div>
                <div class="field-group">
                  <span class="dock-label">WARNA (SIMBOL TEKS)</span>
                  <div class="sb-color-dots" id="sb-sticker-colors"></div>
                </div>
              </div>
            </div>

            <!-- Tab: Bagikan -->
            <div class="sb-panel" id="sb-panel-share">
              <div class="sb-share-card">
                <div class="label-row">
                  <span class="dock-label">1 · LINK PENDEK ONLINE (?BOOK=)</span>
                  <span class="mono-tag amber-text">SUPABASE</span>
                </div>
                <p class="helper-copy">Paling rapi & foto tajam. Tersedia otomatis saat proyek sudah di-deploy di Vercel dengan Supabase.</p>
                <div class="inline-actions wrap">
                  <button id="sb-btn-publish-online" class="btn-primary-sm" type="button">Buat Link Online</button>
                </div>
                <div id="sb-online-result" class="sb-result-box hidden">
                  <input id="sb-online-url" class="text-input" type="text" readonly />
                  <div class="inline-actions wrap">
                    <button id="sb-btn-copy-online" class="btn-secondary-sm" type="button">Salin Link</button>
                    <button id="sb-btn-wa-online" class="btn-secondary-sm" type="button">Kirim WA</button>
                  </div>
                  <span id="sb-online-meta" class="mono-tag muted"></span>
                </div>
                <p id="sb-online-msg" class="helper-copy hidden"></p>
              </div>

              <div class="sb-share-card">
                <div class="label-row">
                  <span class="dock-label">2 · FILE HD & LINK LOKAL (TANPA SERVER)</span>
                  <span id="sb-local-size" class="mono-tag muted"></span>
                </div>
                <p class="helper-copy">Aman dikirim kapan saja walau server belum aktif.</p>
                <div class="inline-actions wrap">
                  <button id="sb-btn-dl-file" class="btn-secondary-sm" type="button">Unduh File HD</button>
                  <button id="sb-btn-share-file" class="btn-secondary-sm hidden" type="button">Bagikan File</button>
                  <button id="sb-btn-make-hash" class="btn-secondary-sm" type="button">Buat Link #book</button>
                </div>
                <div id="sb-hash-result" class="sb-result-box hidden">
                  <div class="inline-actions wrap">
                    <button id="sb-btn-copy-hash" class="btn-secondary-sm" type="button">Salin Link #book</button>
                    <button id="sb-btn-wa-hash" class="btn-secondary-sm" type="button">Kirim WA</button>
                  </div>
                  <span id="sb-hash-meta" class="helper-copy"></span>
                </div>
              </div>

              <div class="sb-share-card">
                <span class="dock-label">3 · EXPORT STATIS PRIBADI (GITHUB)</span>
                <p class="helper-copy">Unduh JSON bersih untuk disimpan ke folder <code>gifts/</code> di repo GitHub agar menjadi link <code>?gift=nama</code>.</p>
                <button id="sb-btn-dl-static" class="btn-ghost-sm" type="button">Unduh JSON Statis</button>
              </div>

              <div class="sb-share-card">
                <span class="dock-label">BUKA KADO SCRAPBOOK</span>
                <textarea id="sb-open-input" class="text-area" rows="2" placeholder="Tempel link ?book=..., #book=..., atau kode DBBOOK1..."></textarea>
                <div class="inline-actions wrap">
                  <button id="sb-btn-open-code" class="btn-secondary-sm" type="button">Buka Link/Kode</button>
                  <button id="sb-btn-open-file" class="btn-ghost-sm" type="button">Pilih File Kado</button>
                </div>
                <p id="sb-open-err" class="helper-copy danger-text hidden"></p>
              </div>

              <div class="inline-actions wrap">
                <button id="sb-btn-reset-book" class="btn-ghost-sm danger" type="button">Buat Draf Baru (Reset)</button>
              </div>
              <p id="sb-share-toast" class="mono-tag amber-text hidden"></p>
            </div>
          </div>
        </div>
      </div>

      <input id="sb-file-photo" type="file" accept="image/*" hidden />
      <input id="sb-file-open-book" type="file" accept=".json,application/json,text/plain" hidden />
    </div>
  `;
}

function createReaderMarkup() {
  return `
    <div id="sb-reader-overlay" class="sb-reader-overlay hidden" role="dialog" aria-modal="true" aria-label="Flipbook Scrapbook">
      <div class="sb-reader-top">
        <div class="sb-reader-brand">
          <span class="brand-dot"></span>
          <span id="sb-reader-head-title" class="mono-tag">SCRAPBOOK</span>
        </div>
        <div class="sb-reader-top-actions">
          <button id="sb-reader-sound" class="hud-pill" type="button" title="Suara balik kertas">♪ On</button>
          <button id="sb-reader-close" class="hud-pill" type="button">Tutup ×</button>
        </div>
      </div>

      <div class="sb-reader-stage" id="sb-reader-stage">
        <div class="sb-reader-loading hidden" id="sb-reader-loading">
          <span class="mono-tag amber-text">Membuka kado scrapbook...</span>
        </div>
        <div class="sb-reader-error hidden" id="sb-reader-error">
          <h3>Scrapbook Tidak Dapat Dibuka</h3>
          <p id="sb-reader-error-msg" class="helper-copy center"></p>
          <button id="sb-reader-err-close" class="btn-primary-sm" type="button">Kembali ke Day Booth</button>
        </div>
        <div class="sb-book-viewport" id="sb-book-viewport">
          <div class="sb-book-stack" id="sb-book-stack"></div>
        </div>
      </div>

      <div class="sb-reader-nav" id="sb-reader-nav">
        <button id="sb-nav-prev" class="hud-pill" type="button">← Sebelumnya</button>
        <div class="sb-nav-center">
          <div id="sb-nav-dots" class="sb-nav-dots"></div>
          <span id="sb-nav-label" class="mono-tag muted">SAMPUL</span>
        </div>
        <button id="sb-nav-next" class="hud-pill accent" type="button">Buka →</button>
      </div>
    </div>
  `;
}

/* ---------- Controller Utama ---------- */

export function createScrapbookController(options = {}) {
  const getBoothPhotos = typeof options.getBoothPhotos === 'function' ? options.getBoothPhotos : () => [];
  const onToast = typeof options.onToast === 'function' ? options.onToast : () => {};

  let mounted = false;
  let draftLoaded = false;
  let book = createDefaultBook();
  let activePageIdx = 0;
  let selectedStickerId = null;
  let pendingPhotoSlot = 0;
  let saveTimer = null;

  // State share temporary URLs
  let lastOnlineUrl = '';
  let lastHashUrl = '';
  let lastBookFile = null;
  let lastBookFileUrl = null;
  let lastStaticUrl = null;

  // State Flipbook Reader
  let readerBook = null;
  let readerIndex = 0; // 0 = sampul, 1..N = halaman, N+1 = penutup
  let readerIsPreview = false;
  let readerMuted = false;
  let readerSwipeStartX = null;
  let readerKeyBound = false;

  const q = (id) => document.getElementById(id);

  function ensureMounted() {
    if (mounted) return;
    document.body.insertAdjacentHTML('beforeend', createEditorMarkup());
    document.body.insertAdjacentHTML('beforeend', createReaderMarkup());
    buildStaticOptionButtons();
    bindEditorEvents();
    bindReaderEvents();
    mounted = true;
  }

  function scheduleDraftSave() {
    if (saveTimer) clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      saveBookDraft(book);
    }, 350);
  }

  function showShareToast(msg) {
    const el = q('sb-share-toast');
    if (el) {
      el.textContent = msg;
      el.classList.remove('hidden');
      setTimeout(() => el.classList.add('hidden'), 3200);
    }
    onToast(msg);
  }

  function clearTempUrls() {
    if (lastBookFileUrl) {
      URL.revokeObjectURL(lastBookFileUrl);
      lastBookFileUrl = null;
    }
    if (lastStaticUrl) {
      URL.revokeObjectURL(lastStaticUrl);
      lastStaticUrl = null;
    }
  }

  function clearBookUrlParams() {
    try {
      const url = new URL(window.location.href);
      let changed = false;
      if (url.searchParams.has('book')) {
        url.searchParams.delete('book');
        changed = true;
      }
      if (url.searchParams.has('gift')) {
        url.searchParams.delete('gift');
        changed = true;
      }
      if (url.hash && url.hash.includes('book=')) {
        url.hash = '';
        changed = true;
      }
      if (changed) {
        history.replaceState(null, '', url.pathname + url.search + url.hash);
      }
    } catch {
      // Abaikan jika replaceState dibatasi
    }
  }

  function getActivePage() {
    if (!book.pages.length) book.pages.push(createDefaultPage(0));
    if (activePageIdx >= book.pages.length) activePageIdx = book.pages.length - 1;
    if (activePageIdx < 0) activePageIdx = 0;
    return book.pages[activePageIdx];
  }

  /* ---------- Build Tombol Opsi Statis ---------- */

  function buildStaticOptionButtons() {
    q('sb-cover-themes').innerHTML = COVER_THEMES.map(
      (t) => `<button class="sb-swatch cover-${t.id}" data-cover="${t.id}" type="button" title="${t.name}"><span>${t.name}</span></button>`
    ).join('');

    q('sb-page-layouts').innerHTML = PAGE_LAYOUTS.map(
      (l) => `<button class="seg-btn" data-layout="${l.id}" type="button">${l.name}</button>`
    ).join('');

    q('sb-page-bgs').innerHTML = PAGE_BGS.map(
      (b) => `<button class="sb-swatch bg-${b.id}" data-bg="${b.id}" type="button" title="${b.name}"><span>${b.name}</span></button>`
    ).join('');

    q('sb-page-fonts').innerHTML = PAGE_FONTS.map(
      (f) => `<button class="seg-btn" data-font="${f.id}" type="button">${f.name}</button>`
    ).join('');

    q('sb-sticker-palette').innerHTML = STICKER_PALETTE.map(
      (sym) => `<button class="sb-palette-btn" data-sym="${escapeHtml(sym)}" type="button" aria-label="Tambah stiker ${escapeHtml(sym)}">${escapeHtml(sym)}</button>`
    ).join('');

    q('sb-sticker-colors').innerHTML = STICKER_COLORS.map(
      (c) => `<button class="sb-color-dot" data-color="${c}" style="background:${c}" type="button" aria-label="Warna ${c}"></button>`
    ).join('');
  }

  /* ---------- Render Editor ---------- */

  function setEditorTab(tabName) {
    document.querySelectorAll('.sb-tab').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.sbTab === tabName);
    });
    document.querySelectorAll('.sb-panel').forEach((panel) => {
      panel.classList.toggle('active', panel.id === `sb-panel-${tabName}`);
    });
  }

  function renderPageRail() {
    const rail = q('sb-page-rail');
    rail.innerHTML = book.pages
      .map(
        (_, i) =>
          `<button class="sb-rail-btn ${i === activePageIdx ? 'active' : ''}" data-pidx="${i}" type="button">Hal ${i + 1}</button>`
      )
      .join('');

    rail.querySelectorAll('.sb-rail-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        activePageIdx = Number(btn.dataset.pidx);
        selectedStickerId = null;
        renderEditorAll();
      });
    });

    q('sb-btn-add-page').disabled = book.pages.length >= getMaxPages();
    q('sb-btn-dup-page').disabled = book.pages.length >= getMaxPages();
    q('sb-btn-del-page').disabled = book.pages.length <= 1;
    q('sb-btn-move-left').disabled = activePageIdx <= 0;
    q('sb-btn-move-right').disabled = activePageIdx >= book.pages.length - 1;
  }

  function renderLivePreview() {
    const page = getActivePage();
    const surface = q('sb-live-page');
    surface.className = `sb-page-surface bg-${page.bg} font-${page.font}`;
    surface.innerHTML = buildPageInnerHtml(page, activePageIdx + 1, book.pages.length, {
      interactive: true,
      selectedStickerId
    });

    // Klik slot kosong di preview langsung memicu upload foto
    surface.querySelectorAll('.sb-photo-empty').forEach((box) => {
      box.addEventListener('click', () => {
        pendingPhotoSlot = Number(box.dataset.slot) || 0;
        q('sb-file-photo').click();
      });
    });

    // Drag & Drop Stiker (Pointer Events untuk HP & Desktop)
    surface.querySelectorAll('.sb-sticker-item').forEach((stEl) => {
      stEl.addEventListener('pointerdown', (e) => {
        e.stopPropagation();
        e.preventDefault();
        const sid = stEl.dataset.stickerId;
        selectedStickerId = sid;
        renderStickerInspector();
        surface.querySelectorAll('.sb-sticker-item').forEach((el) => {
          el.classList.toggle('is-selected', el.dataset.stickerId === sid);
        });

        const stObj = (page.stickers || []).find((s) => s.id === sid);
        if (!stObj) return;

        stEl.setPointerCapture(e.pointerId);
        const onMove = (ev) => {
          const rect = surface.getBoundingClientRect();
          if (!rect.width || !rect.height) return;
          const px = ((ev.clientX - rect.left) / rect.width) * 100;
          const py = ((ev.clientY - rect.top) / rect.height) * 100;
          stObj.x = Math.round(Math.min(96, Math.max(4, px)) * 10) / 10;
          stObj.y = Math.round(Math.min(96, Math.max(4, py)) * 10) / 10;
          stEl.style.left = `${stObj.x}%`;
          stEl.style.top = `${stObj.y}%`;
        };
        const onUp = () => {
          stEl.removeEventListener('pointermove', onMove);
          stEl.removeEventListener('pointerup', onUp);
          stEl.removeEventListener('pointercancel', onUp);
          scheduleDraftSave();
        };
        stEl.addEventListener('pointermove', onMove);
        stEl.addEventListener('pointerup', onUp);
        stEl.addEventListener('pointercancel', onUp);
      });
    });
  }

  function renderCoverFields() {
    q('sb-book-title').value = book.title || '';
    q('sb-book-subtitle').value = book.subtitle || '';
    q('sb-book-to').value = book.to || '';
    q('sb-book-from').value = book.from || '';
    q('sb-book-seal').value = book.sealText || 'BUKA KADO';
    q('sb-book-music').value = book.musicNote || '';
    document.querySelectorAll('#sb-cover-themes .sb-swatch').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.cover === book.coverColor);
    });
  }

  function renderPageFields() {
    const page = getActivePage();
    document.querySelectorAll('#sb-page-layouts .seg-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.layout === page.layout);
    });
    document.querySelectorAll('#sb-page-bgs .sb-swatch').forEach((b) => {
      b.classList.toggle('active', b.dataset.bg === page.bg);
    });
    document.querySelectorAll('#sb-page-fonts .seg-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.font === page.font);
    });
    document.querySelectorAll('#sb-page-align .seg-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.align === (page.align || 'center'));
    });

    q('sb-page-title').value = page.title || '';
    q('sb-page-date').value = page.date || '';
    q('sb-page-text').value = page.text || '';

    const photosSection = q('sb-photos-section');
    const maxPh = maxPhotosForLayout(page.layout);
    photosSection.classList.toggle('hidden', page.layout === 'note');
    if (page.layout === 'note') return;

    const editors = q('sb-photo-editors');
    const boothShots = getBoothPhotos();
    const canPullBooth = Array.isArray(boothShots) && boothShots.length > 0;

    editors.innerHTML = '';
    for (let i = 0; i < maxPh; i++) {
      const ph = page.photos[i] || null;
      const card = document.createElement('div');
      card.className = 'sb-photo-editor-item';

      const thumbHtml = ph && isSafePhotoSrc(ph.src)
        ? `<img class="sb-ph-thumb" src="${escapeHtml(ph.src)}" alt="Foto ${i + 1}" />`
        : `<div class="sb-ph-thumb empty mono-tag">0${i + 1}</div>`;

      const filterOpts = PHOTO_FILTERS.map(
        (f) => `<option value="${f.id}" ${ph && ph.filter === f.id ? 'selected' : ''}>${f.name}</option>`
      ).join('');

      card.innerHTML = `
        <div class="sb-ph-top">
          ${thumbHtml}
          <div class="sb-ph-actions">
            <div class="inline-actions wrap">
              <button class="btn-secondary-sm" data-act="upload" type="button">${ph ? 'Ganti Foto' : 'Pilih Foto'}</button>
              ${canPullBooth ? `<button class="btn-ghost-sm" data-act="booth" type="button">Pakai Sesi</button>` : ''}
              ${ph ? `<button class="btn-ghost-sm danger" data-act="remove" type="button">Hapus</button>` : ''}
            </div>
            ${ph ? `
              <div class="sb-ph-meta">
                <input class="text-input plain" data-act="caption" type="text" maxlength="60" placeholder="Caption foto (opsional)" value="${escapeHtml(ph.caption || '')}" />
                <select class="sb-select" data-act="filter">${filterOpts}</select>
              </div>
            ` : ''}
          </div>
        </div>
      `;

      card.querySelector('[data-act="upload"]').addEventListener('click', () => {
        pendingPhotoSlot = i;
        q('sb-file-photo').click();
      });

      const boothBtn = card.querySelector('[data-act="booth"]');
      if (boothBtn) {
        boothBtn.addEventListener('click', async () => {
          const shots = getBoothPhotos();
          const chosen = shots[Math.min(i, shots.length - 1)] || shots[0];
          if (!chosen) return;
          try {
            const compressed = await compressImageForBook(chosen, 960, 0.8);
            page.photos[i] = {
              src: compressed,
              caption: ph ? ph.caption : '',
              filter: ph ? ph.filter : 'none'
            };
            scheduleDraftSave();
            renderPageFields();
            renderLivePreview();
          } catch {
            showShareToast('GAGAL MEMASUKKAN FOTO SESI');
          }
        });
      }

      const remBtn = card.querySelector('[data-act="remove"]');
      if (remBtn) {
        remBtn.addEventListener('click', () => {
          page.photos[i] = null;
          // Rapikan trailing null
          while (page.photos.length && !page.photos[page.photos.length - 1]) {
            page.photos.pop();
          }
          scheduleDraftSave();
          renderPageFields();
          renderLivePreview();
        });
      }

      const capInput = card.querySelector('[data-act="caption"]');
      if (capInput) {
        capInput.addEventListener('input', (e) => {
          if (!page.photos[i]) return;
          page.photos[i].caption = e.target.value;
          scheduleDraftSave();
          renderLivePreview();
        });
      }

      const fltSel = card.querySelector('[data-act="filter"]');
      if (fltSel) {
        fltSel.addEventListener('change', (e) => {
          if (!page.photos[i]) return;
          page.photos[i].filter = e.target.value;
          scheduleDraftSave();
          renderLivePreview();
        });
      }

      editors.appendChild(card);
    }
  }

  function renderStickerInspector() {
    const page = getActivePage();
    const wrap = q('sb-sticker-inspector');
    const st = (page.stickers || []).find((s) => s.id === selectedStickerId);
    if (!st) {
      wrap.classList.add('hidden');
      return;
    }
    wrap.classList.remove('hidden');
    q('sb-sticker-size').value = st.size || 26;
    q('sb-val-st-size').textContent = `${st.size || 26}px`;
    q('sb-sticker-rot').value = st.rotate || 0;
    q('sb-val-st-rot').textContent = `${st.rotate || 0}°`;
    document.querySelectorAll('#sb-sticker-colors .sb-color-dot').forEach((d) => {
      d.classList.toggle('active', d.dataset.color === st.color);
    });
  }

  function renderEditorAll() {
    renderPageRail();
    renderCoverFields();
    renderPageFields();
    renderStickerInspector();
    renderLivePreview();
  }

  /* ---------- Event Binding Editor ---------- */

  function bindEditorEvents() {
    q('sb-btn-close-editor').addEventListener('click', closeEditor);
    q('sb-editor-backdrop').addEventListener('click', closeEditor);
    q('sb-btn-preview-flip').addEventListener('click', () => {
      openReader(normalizeBook(book), { isPreview: true });
    });

    document.querySelectorAll('.sb-tab').forEach((tab) => {
      tab.addEventListener('click', () => setEditorTab(tab.dataset.sbTab));
    });

    // Page Rail actions
    q('sb-btn-add-page').addEventListener('click', () => {
      if (book.pages.length >= getMaxPages()) return;
      book.pages.push(createDefaultPage(book.pages.length));
      activePageIdx = book.pages.length - 1;
      selectedStickerId = null;
      scheduleDraftSave();
      renderEditorAll();
    });

    q('sb-btn-dup-page').addEventListener('click', () => {
      if (book.pages.length >= getMaxPages()) return;
      const copy = JSON.parse(JSON.stringify(getActivePage()));
      copy.id = `p${Date.now()}-${Math.floor(Math.random() * 1000)}`;
      book.pages.splice(activePageIdx + 1, 0, copy);
      activePageIdx++;
      selectedStickerId = null;
      scheduleDraftSave();
      renderEditorAll();
    });

    q('sb-btn-del-page').addEventListener('click', () => {
      if (book.pages.length <= 1) return;
      book.pages.splice(activePageIdx, 1);
      if (activePageIdx >= book.pages.length) activePageIdx = book.pages.length - 1;
      selectedStickerId = null;
      scheduleDraftSave();
      renderEditorAll();
    });

    q('sb-btn-move-left').addEventListener('click', () => {
      if (activePageIdx <= 0) return;
      const tmp = book.pages[activePageIdx - 1];
      book.pages[activePageIdx - 1] = book.pages[activePageIdx];
      book.pages[activePageIdx] = tmp;
      activePageIdx--;
      scheduleDraftSave();
      renderEditorAll();
    });

    q('sb-btn-move-right').addEventListener('click', () => {
      if (activePageIdx >= book.pages.length - 1) return;
      const tmp = book.pages[activePageIdx + 1];
      book.pages[activePageIdx + 1] = book.pages[activePageIdx];
      book.pages[activePageIdx] = tmp;
      activePageIdx++;
      scheduleDraftSave();
      renderEditorAll();
    });

    // Cover bindings
    const bindCoverText = (id, key) => {
      q(id).addEventListener('input', (e) => {
        book[key] = e.target.value;
        scheduleDraftSave();
      });
    };
    bindCoverText('sb-book-title', 'title');
    bindCoverText('sb-book-subtitle', 'subtitle');
    bindCoverText('sb-book-to', 'to');
    bindCoverText('sb-book-from', 'from');
    bindCoverText('sb-book-seal', 'sealText');
    bindCoverText('sb-book-music', 'musicNote');

    document.querySelectorAll('#sb-cover-themes .sb-swatch').forEach((btn) => {
      btn.addEventListener('click', () => {
        book.coverColor = btn.dataset.cover;
        renderCoverFields();
        scheduleDraftSave();
      });
    });

    // Page bindings
    document.querySelectorAll('#sb-page-layouts .seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        getActivePage().layout = btn.dataset.layout;
        scheduleDraftSave();
        renderPageFields();
        renderLivePreview();
      });
    });

    document.querySelectorAll('#sb-page-bgs .sb-swatch').forEach((btn) => {
      btn.addEventListener('click', () => {
        getActivePage().bg = btn.dataset.bg;
        scheduleDraftSave();
        renderPageFields();
        renderLivePreview();
      });
    });

    document.querySelectorAll('#sb-page-fonts .seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        getActivePage().font = btn.dataset.font;
        scheduleDraftSave();
        renderPageFields();
        renderLivePreview();
      });
    });

    document.querySelectorAll('#sb-page-align .seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        getActivePage().align = btn.dataset.align;
        scheduleDraftSave();
        renderPageFields();
        renderLivePreview();
      });
    });

    q('sb-page-title').addEventListener('input', (e) => {
      getActivePage().title = e.target.value;
      scheduleDraftSave();
      renderLivePreview();
    });
    q('sb-page-date').addEventListener('input', (e) => {
      getActivePage().date = e.target.value;
      scheduleDraftSave();
      renderLivePreview();
    });
    q('sb-page-text').addEventListener('input', (e) => {
      getActivePage().text = e.target.value;
      scheduleDraftSave();
      renderLivePreview();
    });

    // Photo file upload
    q('sb-file-photo').addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = async () => {
        try {
          const compressed = await compressImageForBook(String(reader.result || ''), 960, 0.8);
          const page = getActivePage();
          const prev = page.photos[pendingPhotoSlot];
          page.photos[pendingPhotoSlot] = {
            src: compressed,
            caption: prev ? prev.caption : '',
            filter: prev ? prev.filter : 'none'
          };
          scheduleDraftSave();
          renderPageFields();
          renderLivePreview();
        } catch {
          showShareToast('GAGAL MEMPROSES FOTO');
        }
      };
      reader.readAsDataURL(file);
      e.target.value = '';
    });

    // Sticker palette & inspector
    document.querySelectorAll('#sb-sticker-palette .sb-palette-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const page = getActivePage();
        if (!Array.isArray(page.stickers)) page.stickers = [];
        if (page.stickers.length >= 14) {
          showShareToast('MAKSIMAL 14 STIKER PER HALAMAN');
          return;
        }
        const offset = (page.stickers.length % 5) * 6 - 12;
        const st = {
          id: `st${Date.now()}-${Math.floor(Math.random() * 999)}`,
          symbol: btn.dataset.sym,
          x: Math.min(86, Math.max(14, 50 + offset)),
          y: Math.min(84, Math.max(18, 30 + (page.stickers.length % 4) * 10)),
          size: 28,
          rotate: (page.stickers.length % 2 === 0 ? -1 : 1) * 8,
          color: page.bg === 'dark' ? '#E5A95C' : '#C96973'
        };
        page.stickers.push(st);
        selectedStickerId = st.id;
        scheduleDraftSave();
        renderStickerInspector();
        renderLivePreview();
      });
    });

    q('sb-sticker-size').addEventListener('input', (e) => {
      const st = (getActivePage().stickers || []).find((s) => s.id === selectedStickerId);
      if (!st) return;
      st.size = Number(e.target.value);
      q('sb-val-st-size').textContent = `${st.size}px`;
      scheduleDraftSave();
      renderLivePreview();
    });

    q('sb-sticker-rot').addEventListener('input', (e) => {
      const st = (getActivePage().stickers || []).find((s) => s.id === selectedStickerId);
      if (!st) return;
      st.rotate = Number(e.target.value);
      q('sb-val-st-rot').textContent = `${st.rotate}°`;
      scheduleDraftSave();
      renderLivePreview();
    });

    document.querySelectorAll('#sb-sticker-colors .sb-color-dot').forEach((dot) => {
      dot.addEventListener('click', () => {
        const st = (getActivePage().stickers || []).find((s) => s.id === selectedStickerId);
        if (!st) return;
        st.color = dot.dataset.color;
        scheduleDraftSave();
        renderStickerInspector();
        renderLivePreview();
      });
    });

    q('sb-btn-del-sticker').addEventListener('click', () => {
      const page = getActivePage();
      page.stickers = (page.stickers || []).filter((s) => s.id !== selectedStickerId);
      selectedStickerId = null;
      scheduleDraftSave();
      renderStickerInspector();
      renderLivePreview();
    });

    // Share 1: Link Online Supabase
    q('sb-btn-publish-online').addEventListener('click', async () => {
      const btn = q('sb-btn-publish-online');
      const msg = q('sb-online-msg');
      const resBox = q('sb-online-result');
      msg.classList.add('hidden');
      resBox.classList.add('hidden');
      btn.disabled = true;
      btn.textContent = 'Mengunggah...';

      try {
        const res = await saveBookOnline(book);
        if (res.ok && res.url) {
          lastOnlineUrl = res.url;
          q('sb-online-url').value = res.url;
          const days = Number(SITE_CONFIG.backend?.maxAgeDays) || 90;
          q('sb-online-meta').textContent = res.expiresAt
            ? `AKTIF ±${days} HARI · KODE ${res.id}`
            : `KODE ${res.id}`;
          resBox.classList.remove('hidden');
          showShareToast('LINK ONLINE SIAP DIBAGIKAN');
        } else {
          msg.textContent = res.message || 'Backend online belum aktif. Gunakan File HD atau Link #book.';
          msg.classList.remove('hidden');
        }
      } catch (err) {
        msg.textContent = err?.message || 'Gagal membuat link online.';
        msg.classList.remove('hidden');
      } finally {
        btn.disabled = false;
        btn.textContent = 'Buat Link Online';
      }
    });

    q('sb-btn-copy-online').addEventListener('click', async () => {
      if (!lastOnlineUrl) return;
      try {
        await navigator.clipboard.writeText(lastOnlineUrl);
        showShareToast('LINK ONLINE TERSALIN');
      } catch {
        q('sb-online-url').select();
        showShareToast('TEKAN CTRL+C UNTUK MENYALIN');
      }
    });

    q('sb-btn-wa-online').addEventListener('click', () => {
      if (!lastOnlineUrl) return;
      const recipient = book.to ? ` untuk ${book.to}` : '';
      const text = `Aku bikin Flipbook Scrapbook${recipient} di Day Booth 💌 Buka kado link-nya di sini: ${lastOnlineUrl}`;
      window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
    });

    // Share 2: File HD & Link #book
    q('sb-btn-dl-file').addEventListener('click', async () => {
      const btn = q('sb-btn-dl-file');
      btn.disabled = true;
      btn.textContent = 'Menyiapkan...';
      try {
        const res = await buildBookFileBlob(book);
        lastBookFile = res;
        if (lastBookFileUrl) URL.revokeObjectURL(lastBookFileUrl);
        lastBookFileUrl = URL.createObjectURL(res.blob);

        const a = document.createElement('a');
        a.href = lastBookFileUrl;
        a.download = res.fileName;
        document.body.appendChild(a);
        a.click();
        a.remove();

        const shareBtn = q('sb-btn-share-file');
        let canShare = false;
        try {
          canShare = navigator.canShare && navigator.canShare({
            files: [new File([res.blob], res.fileName, { type: 'application/json' })]
          });
        } catch {}
        shareBtn.classList.toggle('hidden', !canShare);
        showShareToast('FILE HD DIUNDUH');
      } catch (err) {
        showShareToast(err?.message || 'GAGAL MEMBUAT FILE HD');
      } finally {
        btn.disabled = false;
        btn.textContent = 'Unduh File HD';
      }
    });

    q('sb-btn-share-file').addEventListener('click', async () => {
      if (!lastBookFile || !navigator.canShare) return;
      const file = new File([lastBookFile.blob], lastBookFile.fileName, { type: 'application/json' });
      try {
        await navigator.share({
          files: [file],
          title: book.title || 'Day Booth Scrapbook',
          text: 'Buka file ini di Day Booth (menu Scrapbook → Bagikan → Pilih File Kado).'
        });
      } catch {
        // Share dibatalkan
      }
    });

    q('sb-btn-make-hash').addEventListener('click', async () => {
      const btn = q('sb-btn-make-hash');
      btn.disabled = true;
      btn.textContent = 'Mengemas...';
      try {
        const res = await encodeBookToken(book);
        lastHashUrl = res.url;
        q('sb-local-size').textContent = `~${res.approxKB} KB`;
        q('sb-hash-meta').textContent = res.isLong
          ? 'Link agak panjang dan berisiko terpotong di DM IG/TikTok. Disarankan pakai Link Online atau File HD.'
          : 'Link lokal siap disalin dan dikirim via WhatsApp / Telegram.';
        q('sb-hash-result').classList.remove('hidden');
        showShareToast('LINK #BOOK SIAP');
      } catch (err) {
        showShareToast(err?.message || 'GAGAL MENGEMAS LINK');
      } finally {
        btn.disabled = false;
        btn.textContent = 'Buat Link #book';
      }
    });

    q('sb-btn-copy-hash').addEventListener('click', async () => {
      if (!lastHashUrl) return;
      try {
        await navigator.clipboard.writeText(lastHashUrl);
        showShareToast('LINK #BOOK TERSALIN');
      } catch {
        showShareToast('GAGAL SALIN OTOMATIS — PAKAI FILE HD');
      }
    });

    q('sb-btn-wa-hash').addEventListener('click', async () => {
      if (!lastHashUrl) return;
      const msg = `Aku bikin Scrapbook Day Booth untukmu! Buka di sini: ${lastHashUrl}`;
      if (lastHashUrl.length <= 4000) {
        window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
      } else {
        try {
          await navigator.clipboard.writeText(msg);
          showShareToast('LINK DISALIN — TEMPEL DI WA ATAU PAKAI FILE HD');
        } catch {
          showShareToast('TERLALU PANJANG UNTUK WA.ME — PAKAI FILE HD');
        }
      }
    });

    // Share 3: Export Statis GitHub
    q('sb-btn-dl-static').addEventListener('click', async () => {
      try {
        const res = await buildStaticGiftBlob(book);
        if (lastStaticUrl) URL.revokeObjectURL(lastStaticUrl);
        lastStaticUrl = URL.createObjectURL(res.blob);
        const a = document.createElement('a');
        a.href = lastStaticUrl;
        a.download = res.fileName;
        document.body.appendChild(a);
        a.click();
        a.remove();
        showShareToast(`SIMPAN KE gifts/${res.fileName} -> ?gift=${res.slug}`);
      } catch {
        showShareToast('GAGAL MEMBUAT JSON STATIS');
      }
    });

    // Buka Kado dari Kode / Link / File
    q('sb-btn-open-code').addEventListener('click', async () => {
      const errEl = q('sb-open-err');
      errEl.classList.add('hidden');
      const raw = q('sb-open-input').value.trim();
      if (!raw) {
        errEl.textContent = 'Tempel link atau kode scrapbook terlebih dahulu.';
        errEl.classList.remove('hidden');
        return;
      }
      try {
        await openFromTokenOrUrl(raw);
      } catch (err) {
        errEl.textContent = err?.message || 'Gagal membuka scrapbook.';
        errEl.classList.remove('hidden');
      }
    });

    q('sb-btn-open-file').addEventListener('click', () => q('sb-file-open-book').click());
    q('sb-file-open-book').addEventListener('change', async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const errEl = q('sb-open-err');
      errEl.classList.add('hidden');
      try {
        await openFromFile(file);
      } catch (err) {
        errEl.textContent = err?.message || 'File scrapbook tidak valid.';
        errEl.classList.remove('hidden');
      }
      e.target.value = '';
    });

    // Reset Draf
    q('sb-btn-reset-book').addEventListener('click', async () => {
      book = createDefaultBook();
      activePageIdx = 0;
      selectedStickerId = null;
      lastOnlineUrl = '';
      lastHashUrl = '';
      q('sb-online-result').classList.add('hidden');
      q('sb-hash-result').classList.add('hidden');
      q('sb-local-size').textContent = '';
      await clearBookDraft();
      renderEditorAll();
      showShareToast('DRAF BARU DIBUAT');
    });
  }

  /* ---------- Flipbook 3D Reader ---------- */

  function totalReaderSlides() {
    return readerBook ? readerBook.pages.length + 2 : 0; // Cover + Pages + Closing
  }

  function renderReaderDeck() {
    const stack = q('sb-book-stack');
    if (!readerBook) {
      stack.innerHTML = '';
      return;
    }

    const totalPages = readerBook.pages.length;
    const sheets = [];

    // Slide 0: Cover Kado
    const toFrom = (readerBook.to || readerBook.from)
      ? `<div class="sb-cover-meta mono-tag">
           ${readerBook.to ? `<span>UNTUK: ${escapeHtml(readerBook.to.toUpperCase())}</span>` : ''}
           ${readerBook.from ? `<span>DARI: ${escapeHtml(readerBook.from.toUpperCase())}</span>` : ''}
         </div>`
      : '';

    const musicBadge = readerBook.musicNote
      ? `<div class="sb-cover-music mono-tag">♪ ${escapeHtml(readerBook.musicNote)}</div>`
      : '';

    sheets.push(`
      <article class="sb-sheet sb-cover-sheet cover-${escapeHtml(readerBook.coverColor || 'noir')}" data-slide="0">
        <div class="sb-cover-frame">
          <span class="mono-tag sb-cover-eyebrow">DAY BOOTH · SCRAPBOOK</span>
          <h2 class="sb-cover-title">${escapeHtml(readerBook.title || 'Untuk Kamu')}</h2>
          ${readerBook.subtitle ? `<p class="sb-cover-sub">${escapeHtml(readerBook.subtitle)}</p>` : ''}
          ${toFrom}
          ${musicBadge}
          <button class="sb-open-seal-btn" data-open-book="1" type="button">
            <span>${escapeHtml(readerBook.sealText || 'BUKA KADO')}</span>
            <span>→</span>
          </button>
          <span class="mono-tag sb-cover-count">${totalPages} HALAMAN</span>
        </div>
      </article>
    `);

    // Slide 1..N: Halaman Scrapbook
    readerBook.pages.forEach((p, idx) => {
      sheets.push(`
        <article class="sb-sheet sb-page-surface bg-${escapeHtml(p.bg)} font-${escapeHtml(p.font)}" data-slide="${idx + 1}">
          ${buildPageInnerHtml(p, idx + 1, totalPages, { interactive: false })}
        </article>
      `);
    });

    // Slide N+1: Halaman Penutup
    const closingLine = readerBook.from
      ? `Dibuat khusus oleh ${escapeHtml(readerBook.from)}`
      : 'Dibuat dengan Day Booth';

    sheets.push(`
      <article class="sb-sheet sb-cover-sheet sb-closing-sheet cover-${escapeHtml(readerBook.coverColor || 'noir')}" data-slide="${totalPages + 1}">
        <div class="sb-cover-frame">
          <span class="sb-closing-mark" aria-hidden="true">✦</span>
          <h2 class="sb-cover-title">Terima Kasih</h2>
          <p class="sb-cover-sub">${closingLine}</p>
          <div class="inline-actions wrap center-actions">
            <button class="btn-secondary-sm" data-reread="1" type="button">Baca Ulang</button>
            ${readerIsPreview ? '' : `<button class="btn-primary-sm" data-make-own="1" type="button">Buat Scrapbook</button>`}
          </div>
        </div>
      </article>
    `);

    stack.innerHTML = sheets.join('');

    const openBtn = stack.querySelector('[data-open-book]');
    if (openBtn) {
      openBtn.addEventListener('click', () => {
        playGiftOpenChime(readerMuted);
        goToSlide(1);
      });
    }
    const rereadBtn = stack.querySelector('[data-reread]');
    if (rereadBtn) {
      rereadBtn.addEventListener('click', () => goToSlide(0));
    }
    const makeOwnBtn = stack.querySelector('[data-make-own]');
    if (makeOwnBtn) {
      makeOwnBtn.addEventListener('click', () => {
        closeReader(true);
        openEditor({ initialTab: 'cover' });
      });
    }

    syncReaderSlides();
  }

  function syncReaderSlides() {
    const total = totalReaderSlides();
    const sheets = document.querySelectorAll('#sb-book-stack .sb-sheet');
    sheets.forEach((sheet, idx) => {
      sheet.classList.remove('is-flipped', 'is-active', 'is-next', 'is-hidden-back');
      sheet.style.zIndex = String(total - idx);
      if (idx < readerIndex) {
        sheet.classList.add('is-flipped');
      } else if (idx === readerIndex) {
        sheet.classList.add('is-active');
      } else if (idx === readerIndex + 1) {
        sheet.classList.add('is-next');
      } else {
        sheet.classList.add('is-hidden-back');
      }
    });

    const dotsWrap = q('sb-nav-dots');
    dotsWrap.innerHTML = Array.from({ length: total }, (_, i) =>
      `<button class="sb-dot ${i === readerIndex ? 'active' : ''}" data-dot="${i}" type="button" aria-label="Halaman ${i + 1}"></button>`
    ).join('');
    dotsWrap.querySelectorAll('.sb-dot').forEach((d) => {
      d.addEventListener('click', () => goToSlide(Number(d.dataset.dot)));
    });

    const prevBtn = q('sb-nav-prev');
    const nextBtn = q('sb-nav-next');
    const label = q('sb-nav-label');
    prevBtn.disabled = readerIndex <= 0;
    nextBtn.disabled = readerIndex >= total - 1;

    if (readerIndex === 0) {
      label.textContent = 'SAMPUL';
      nextBtn.textContent = 'Buka →';
    } else if (readerIndex >= total - 1) {
      label.textContent = 'SELESAI';
      nextBtn.textContent = 'Akhir';
    } else {
      label.textContent = `HAL ${String(readerIndex).padStart(2, '0')} / ${String(total - 2).padStart(2, '0')}`;
      nextBtn.textContent = readerIndex === total - 2 ? 'Penutup →' : 'Berikutnya →';
    }
  }

  function goToSlide(nextIdx) {
    const total = totalReaderSlides();
    if (!total) return;
    const clamped = Math.max(0, Math.min(total - 1, nextIdx));
    if (clamped === readerIndex) return;
    if (clamped > 0 && readerIndex === 0) {
      playGiftOpenChime(readerMuted);
    } else {
      playPageFlipSound(readerMuted);
    }
    readerIndex = clamped;
    syncReaderSlides();
  }

  function handleReaderKey(e) {
    const ov = q('sb-reader-overlay');
    if (!ov || ov.classList.contains('hidden')) return;
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      goToSlide(readerIndex + 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goToSlide(readerIndex - 1);
    } else if (e.key === 'Escape') {
      closeReader(false);
    }
  }

  function bindReaderEvents() {
    q('sb-reader-close').addEventListener('click', () => closeReader(!readerIsPreview));
    q('sb-reader-err-close').addEventListener('click', () => closeReader(true));

    q('sb-reader-sound').addEventListener('click', () => {
      readerMuted = !readerMuted;
      q('sb-reader-sound').textContent = readerMuted ? '♪ Off' : '♪ On';
    });

    q('sb-nav-prev').addEventListener('click', () => goToSlide(readerIndex - 1));
    q('sb-nav-next').addEventListener('click', () => goToSlide(readerIndex + 1));

    const stage = q('sb-reader-stage');
    stage.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button')) return;
      readerSwipeStartX = e.clientX;
    });
    stage.addEventListener('pointerup', (e) => {
      if (readerSwipeStartX === null) return;
      const dx = e.clientX - readerSwipeStartX;
      readerSwipeStartX = null;
      if (Math.abs(dx) > 52) {
        if (dx < 0) goToSlide(readerIndex + 1);
        else goToSlide(readerIndex - 1);
      }
    });
    stage.addEventListener('pointercancel', () => {
      readerSwipeStartX = null;
    });

    if (!readerKeyBound) {
      document.addEventListener('keydown', handleReaderKey);
      readerKeyBound = true;
    }
  }

  /* ---------- API Publik ---------- */

  async function ensureDraftLoaded() {
    if (draftLoaded) return;
    draftLoaded = true;
    const saved = await loadBookDraft();
    if (saved) {
      book = saved;
      activePageIdx = 0;
    }
  }

  async function openEditor(opts = {}) {
    ensureMounted();
    await ensureDraftLoaded();

    if (Array.isArray(opts.importPhotos) && opts.importPhotos.length > 0) {
      const targetList = [];
      for (const src of opts.importPhotos.slice(0, 2)) {
        try {
          targetList.push({
            src: await compressImageForBook(src, 960, 0.8),
            caption: '',
            filter: 'none'
          });
        } catch {}
      }
      if (targetList.length > 0) {
        if (book.pages.length < getMaxPages()) {
          const newPage = createDefaultPage(book.pages.length);
          newPage.layout = targetList.length >= 2 ? 'split' : 'polaroid';
          newPage.title = opts.importTitle || 'Strip Day Booth';
          newPage.photos = targetList;
          book.pages.push(newPage);
          activePageIdx = book.pages.length - 1;
        } else {
          const p = getActivePage();
          p.layout = targetList.length >= 2 ? 'split' : 'polaroid';
          p.photos = targetList;
        }
        scheduleDraftSave();
      }
    }

    selectedStickerId = null;
    setEditorTab(opts.initialTab || 'cover');
    renderEditorAll();
    q('sb-editor-modal').classList.remove('hidden');
  }

  function closeEditor() {
    if (!mounted) return;
    q('sb-editor-modal').classList.add('hidden');
    clearTempUrls();
  }

  function openReader(nextBook, opts = {}) {
    ensureMounted();
    readerBook = normalizeBook(nextBook);
    readerIsPreview = opts.isPreview === true;
    readerIndex = 0;

    q('sb-reader-loading').classList.add('hidden');
    q('sb-reader-error').classList.add('hidden');
    q('sb-book-viewport').classList.remove('hidden');
    q('sb-reader-nav').classList.remove('hidden');
    q('sb-reader-head-title').textContent = (readerBook.title || 'SCRAPBOOK').toUpperCase();

    renderReaderDeck();
    q('sb-reader-overlay').classList.remove('hidden');
  }

  function closeReader(cleanUrl = false) {
    if (!mounted) return;
    q('sb-reader-overlay').classList.add('hidden');
    if (cleanUrl) clearBookUrlParams();
  }

  function showReaderLoading() {
    ensureMounted();
    q('sb-reader-error').classList.add('hidden');
    q('sb-book-viewport').classList.add('hidden');
    q('sb-reader-nav').classList.add('hidden');
    q('sb-reader-loading').classList.remove('hidden');
    q('sb-reader-overlay').classList.remove('hidden');
  }

  function showReaderError(message) {
    ensureMounted();
    q('sb-reader-loading').classList.add('hidden');
    q('sb-book-viewport').classList.add('hidden');
    q('sb-reader-nav').classList.add('hidden');
    q('sb-reader-error-msg').textContent = message || 'Gagal membuka scrapbook.';
    q('sb-reader-error').classList.remove('hidden');
    q('sb-reader-overlay').classList.remove('hidden');
  }

  async function openFromFile(file) {
    const decoded = await parseBookFile(file);
    closeEditor();
    openReader(decoded, { isPreview: false });
  }

  async function openFromTokenOrUrl(rawInput) {
    const text = String(rawInput || '').trim();
    // Cek jika user menempel URL online ?book=kode
    const onlineMatch = text.match(/[?&]book=([A-Za-z0-9_-]{6,24})(?:$|&|#)/);
    if (onlineMatch && !text.includes('DBBOOK1.')) {
      showReaderLoading();
      try {
        const loaded = await loadBookOnline(onlineMatch[1]);
        closeEditor();
        openReader(loaded, { isPreview: false });
      } catch (err) {
        showReaderError(err?.message || 'Tautan scrapbook online tidak ditemukan.');
        throw err;
      }
      return;
    }

    const decoded = decodeBookToken(text);
    closeEditor();
    openReader(decoded, { isPreview: false });
  }

  async function openReaderFromUrlParams() {
    try {
      const url = new URL(window.location.href);
      const onlineId = url.searchParams.get('book');
      const giftSlug = url.searchParams.get('gift');

      if (onlineId) {
        showReaderLoading();
        try {
          const loaded = await loadBookOnline(onlineId);
          openReader(loaded, { isPreview: false });
        } catch (err) {
          showReaderError(err?.message || 'Tautan scrapbook online gagal dimuat.');
        }
        return true;
      }

      if (giftSlug) {
        showReaderLoading();
        try {
          const loaded = await loadStaticGift(giftSlug);
          openReader(loaded, { isPreview: false });
        } catch (err) {
          showReaderError(err?.message || 'File kado statis tidak ditemukan.');
        }
        return true;
      }

      if (window.location.hash && window.location.hash.includes('book=')) {
        try {
          const decoded = decodeBookToken(window.location.hash);
          openReader(decoded, { isPreview: false });
        } catch (err) {
          showReaderError(err?.message || 'Link scrapbook lokal rusak atau terpotong.');
        }
        return true;
      }
    } catch {
      return false;
    }
    return false;
  }

  return {
    openEditor,
    closeEditor,
    openReader,
    closeReader,
    openFromFile,
    openFromTokenOrUrl,
    openReaderFromUrlParams
  };
}
