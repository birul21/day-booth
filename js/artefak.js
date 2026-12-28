/**
 * Day Booth — Studio Artefak Hub & Unified Controller
 * Active (5):
 *  1. Struk Kenangan       (./artefak-receipt.js)
 *  2. Wallpaper Duo        (./artefak-wallpaper.js)
 *  3. Tiket & Kupon        (./artefak-coupon.js)
 *  4. ID / Paspor Duo      (./artefak-idcard.js)
 *  5. Koran Pasangan       (./artefak-newspaper.js)  — #news= + Halftone + 2-Col Drop Cap
 * Coming Soon (7, locked / disabled):
 *  Toples Bintang, Peta Malam Jadian, Kaset & Vinyl Mixtape,
 *  Amplop Open When, Stiker WA Pasangan, Word Search Rahasia, Lilin Tiup Kejutan
 */

import {
  RECEIPT_THEMES,
  RECEIPT_STAMPS,
  RECEIPT_PRESETS,
  createDefaultReceiptData,
  computeRelationshipStats,
  renderReceiptCanvas,
  renderReceiptStoryCanvas,
  encodeReceiptToken,
  decodeReceiptToken
} from './artefak-receipt.js';

import {
  WALLPAPER_RATIOS,
  WALLPAPER_FILTERS,
  createDefaultWallpaperData,
  renderWallpaperPair,
  renderWallpaperPreviewCanvas
} from './artefak-wallpaper.js';

import {
  COUPON_THEMES,
  COUPON_PRESETS,
  createDefaultCouponData,
  renderCouponCanvas,
  renderCouponStoryCanvas,
  drawScratchFoil,
  encodeCouponToken,
  decodeCouponToken
} from './artefak-coupon.js';

import {
  IDCARD_THEMES,
  IDCARD_STATUSES,
  createDefaultIdCardData,
  renderIdCardCanvas,
  renderIdCardStoryCanvas
} from './artefak-idcard.js';

import {
  NEWSPAPER_THEMES,
  NEWSPAPER_PRESETS,
  NEWSPAPER_STAMPS,
  createDefaultNewspaperData,
  renderNewspaperCanvas,
  renderNewspaperStoryCanvas,
  encodeNewspaperToken,
  decodeNewspaperToken
} from './artefak-newspaper.js';

const STORAGE_KEY_RECEIPT = 'daybooth_receipt_draft_v1';
const STORAGE_KEY_COUPON = 'daybooth_coupon_draft_v1';
const STORAGE_KEY_IDCARD = 'daybooth_idcard_draft_v1';
const STORAGE_KEY_NEWSPAPER = 'daybooth_newspaper_draft_v1';

const HTML_ESC = {
  '&': '&' + 'amp;',
  '<': '&' + 'lt;',
  '>': '&' + 'gt;',
  '"': '&' + 'quot;',
  "'": '&' + '#39;'
};

function esc(str) {
  return String(str ?? '').replace(/[&<>"']/g, (ch) => HTML_ESC[ch]);
}

const ARTEFAK_REGISTRY = [
  {
    id: 'receipt',
    icon: '🧾',
    title: 'Struk Kenangan',
    badge: 'AKTIF',
    live: true,
    desc: 'Struk thermal ala kasir lengkap dengan foto halftone, kalkulator hari jadian, stempel, dan barcode Code-39 asli.',
    cta: 'Buka Mesin Struk →'
  },
  {
    id: 'wallpaper',
    icon: '📱',
    title: 'Wallpaper Duo',
    badge: 'AKTIF',
    live: true,
    desc: 'Belah 1 foto dengan kompensasi bezel atau pasangkan 2 foto kiri–kanan untuk lockscreen iPhone/Android yang nyambung.',
    cta: 'Buat Wallpaper →'
  },
  {
    id: 'coupon',
    icon: '🎟️',
    title: 'Tiket & Kupon',
    badge: 'AKTIF',
    live: true,
    desc: 'Tiket bioskop berlubang lengkap dengan fitur Scratch-to-Reveal (gosok kartu), link rahasia, dan klaim via WhatsApp.',
    cta: 'Cetak Kupon →'
  },
  {
    id: 'idcard',
    icon: '🪪',
    title: 'ID / Paspor Duo',
    badge: 'AKTIF',
    live: true,
    desc: 'Kartu identitas pasangan rasio CR80 dengan pola guilloche keamanan, stempel kota, dan kode MRZ ala paspor asli.',
    cta: 'Terbitkan Kartu →'
  },
  {
    id: 'newspaper',
    icon: '📰',
    title: 'Koran Pasangan',
    badge: 'BARU',
    live: true,
    desc: 'Halaman depan koran vintage lengkap foto halftone, headline breaking news, drop cap 2 kolom, cuaca hati, dan iklan baris.',
    cta: 'Cetak Koran →'
  },
  // --- Coming Soon (terkunci & belum bisa dibuka) ---
  {
    id: 'jar',
    icon: '✨',
    title: 'Toples Bintang',
    badge: 'COMING SOON',
    live: false,
    desc: 'Toples kaca berisi puluhan catatan manis & candaan kecil. Pasangan bisa mengocok toples untuk membuka 1 pesan tiap hari.',
    cta: 'Belum bisa dibuka'
  },
  {
    id: 'starmap',
    icon: '🌌',
    title: 'Peta Malam Jadian',
    badge: 'COMING SOON',
    live: false,
    desc: 'Poster rasi bintang persis di malam tanggal jadian kalian lengkap dengan koordinat kota dan kutipan manis.',
    cta: 'Belum bisa dibuka'
  },
  {
    id: 'mixtape',
    icon: '📼',
    title: 'Kaset Mixtape',
    badge: 'COMING SOON',
    live: false,
    desc: 'Kaset C-90 & piringan vinyl berputar berisi playlist lagu berdua lengkap dengan efek crackle dan link lagu.',
    cta: 'Belum bisa dibuka'
  },
  {
    id: 'openwhen',
    icon: '💌',
    title: 'Amplop Open When',
    badge: 'COMING SOON',
    live: false,
    desc: 'Kumpulan amplop segel lilin untuk dibuka saat kangen, capek, atau habis salah paham—lengkap tombol peluk virtual.',
    cta: 'Belum bisa dibuka'
  },
  {
    id: 'wasticker',
    icon: '😍',
    title: 'Stiker WA Pasangan',
    badge: 'COMING SOON',
    live: false,
    desc: 'Ubah foto Day Booth jadi stiker PNG transparan 512×512 bergaris putih tebal dengan teks kocak siap kirim ke WA.',
    cta: 'Belum bisa dibuka'
  },
  {
    id: 'wordsearch',
    icon: '🔎',
    title: 'Word Search Rahasia',
    badge: 'COMING SOON',
    live: false,
    desc: 'Teka-teki cari kata dari istilah unik hubungan kalian—pesan tersembunyi terbuka saat semua kata berhasil ditemukan.',
    cta: 'Belum bisa dibuka'
  },
  {
    id: 'candle',
    icon: '🎂',
    title: 'Lilin Tiup Kejutan',
    badge: 'COMING SOON',
    live: false,
    desc: 'Kue & lilin animasi untuk ultah atau anniv yang apinya benar-benar bisa ditiup lewat mikrofon HP.',
    cta: 'Belum bisa dibuka'
  }
];

function playPrinterFeedSound() {
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return;
  try {
    const ctx = new Ctx();
    const now = ctx.currentTime;
    for (let i = 0; i < 14; i++) {
      const t = now + i * 0.068;
      const len = Math.floor(ctx.sampleRate * 0.025);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const ch = buf.getChannelData(0);
      for (let k = 0; k < len; k++) {
        ch[k] = (Math.random() * 2 - 1) * Math.exp(-k / (ctx.sampleRate * 0.006));
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const filt = ctx.createBiquadFilter();
      filt.type = 'bandpass';
      filt.frequency.value = 1800 + (i % 3) * 260;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.065, t);
      gain.gain.exponentialRampToValueAtTime(0.002, t + 0.024);
      src.connect(filt).connect(gain).connect(ctx.destination);
      src.start(t);
    }
    setTimeout(() => ctx.close().catch(() => {}), 1400);
  } catch {
    // Abaikan jika Web Audio diblokir browser
  }
}

function loadJson(key, fallbackFn) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallbackFn();
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? { ...fallbackFn(), ...parsed } : fallbackFn();
  } catch {
    return fallbackFn();
  }
}

function saveJson(key, obj, stripKeys = []) {
  try {
    localStorage.setItem(key, JSON.stringify(obj));
  } catch {
    try {
      const copy = { ...obj };
      stripKeys.forEach((k) => { copy[k] = null; });
      localStorage.setItem(key, JSON.stringify(copy));
    } catch {
      // Abaikan jika storage penuh
    }
  }
}

function downscaleFileToDataUrl(file, maxSide = 1440) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const iw = img.naturalWidth || img.width;
        const ih = img.naturalHeight || img.height;
        const scale = Math.min(1, maxSide / Math.max(iw, ih));
        const c = document.createElement('canvas');
        c.width = Math.max(2, Math.round(iw * scale));
        c.height = Math.max(2, Math.round(ih * scale));
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        resolve(c.toDataURL('image/jpeg', 0.9));
      };
      img.onerror = reject;
      img.src = String(reader.result || '');
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

async function downloadCanvasPng(canvas, filename) {
  const blob = await new Promise((res) => canvas.toBlob(res, 'image/png'));
  if (!blob) throw new Error('Gagal membuat PNG.');
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export function createArtefakController({
  getBoothPhotos = () => [],
  isSoundEnabled = () => true,
  onToast = () => {}
} = {}) {
  const existing = document.getElementById('artefak-overlay');
  if (existing) existing.remove();

  let receiptData = loadJson(STORAGE_KEY_RECEIPT, createDefaultReceiptData);
  if (!Array.isArray(receiptData.items) || !receiptData.items.length) {
    receiptData = createDefaultReceiptData();
  }
  const wpData = createDefaultWallpaperData();
  let couponData = loadJson(STORAGE_KEY_COUPON, createDefaultCouponData);
  const idData = loadJson(STORAGE_KEY_IDCARD, createDefaultIdCardData);
  let newsData = loadJson(STORAGE_KEY_NEWSPAPER, createDefaultNewspaperData);

  let currentSub = 'hub';
  let receiptRenderActive = false;
  let receiptRenderQueued = false;
  let newsRenderActive = false;
  let newsRenderQueued = false;
  let saveTimer = null;
  let newsSaveTimer = null;
  let boothCycleIdx = 0;
  let activeUploadTarget = null;
  let backdropPointerDown = false;
  let scratching = false;
  let scratchMoves = 0;

  const overlay = document.createElement('div');
  overlay.id = 'artefak-overlay';
  overlay.className = 'artefak-overlay hidden';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.innerHTML = `
    <div class="artefak-shell">
      <header class="artefak-head">
        <div class="artefak-head-left">
          <button id="af-btn-back" class="hud-pill hidden" type="button">← Menu</button>
          <div class="artefak-head-title">
            <span id="af-eyebrow" class="mono-tag">STUDIO ARTEFAK</span>
            <h2 id="af-title">Studio Artefak</h2>
          </div>
        </div>
        <button id="af-btn-close" class="btn-icon-sm" type="button" aria-label="Tutup">×</button>
      </header>

      <div class="artefak-body">
        <!-- 0. HUB -->
        <div id="af-view-hub" class="artefak-hub">
          <div class="artefak-hub-intro">
            <span class="mono-tag" style="color:#E5A95C;">KOLEKSI CETAK PASANGAN · DAY BOOTH</span>
            <h3>Lebih dari sekadar photo strip.</h3>
            <p>Cetak kenangan dalam berbagai format analog yang seru & lucu untuk pasangan, IG Story, atau TikTok. Semuanya gratis dan diproses langsung di browser tanpa server.</p>
          </div>
          <div class="af-hub-section-label first">Sudah Aktif · 5 Menu</div>
          <div class="artefak-cards" id="af-hub-cards-live"></div>
          <div class="af-hub-section-label soon">Coming Soon · Segera Hadir (7 Menu)</div>
          <div class="artefak-cards" id="af-hub-cards-soon"></div>
        </div>

        <!-- 1. STRUK KENANGAN -->
        <div id="af-view-receipt" class="receipt-workspace hidden">
          <div class="receipt-stage">
            <div class="printer-slot-wrap">
              <div class="printer-head-bar" aria-hidden="true"></div>
              <div class="printer-paper-clip">
                <div id="receipt-canvas-holder" class="receipt-canvas-holder">
                  <canvas id="receipt-preview-canvas"></canvas>
                </div>
              </div>
            </div>
            <div class="receipt-stage-actions">
              <button id="af-btn-eject" class="btn-secondary-sm" type="button">Cetak Ulang 🖨️</button>
              <button id="af-btn-dl-png" class="btn-primary-sm" type="button">Unduh HD</button>
              <button id="af-btn-dl-story" class="btn-secondary-sm" type="button">Story 9:16</button>
            </div>
          </div>

          <aside class="receipt-inspector">
            <nav class="artefak-tabs" role="tablist">
              <button class="artefak-tab active" data-aftab="info" type="button">Isi</button>
              <button class="artefak-tab" data-aftab="items" type="button">Item</button>
              <button class="artefak-tab" data-aftab="style" type="button">Gaya</button>
              <button class="artefak-tab" data-aftab="share" type="button">Kirim</button>
            </nav>

            <div class="artefak-tab-panel active" id="aftab-info">
              <div class="af-stat-banner">
                <strong id="af-stat-main">—</strong>
                <span id="af-stat-sub">—</span>
              </div>
              <div class="af-field">
                <label class="af-label" for="af-store-name">Nama Toko / Judul Struk</label>
                <input id="af-store-name" class="af-input af-mono" maxlength="48" />
              </div>
              <div class="af-field">
                <label class="af-label" for="af-tagline">Subjudul / Cabang</label>
                <input id="af-tagline" class="af-input" maxlength="64" />
              </div>
              <div class="af-row-2">
                <div class="af-field">
                  <label class="af-label" for="af-partner-a">Nama 1</label>
                  <input id="af-partner-a" class="af-input af-mono" maxlength="20" />
                </div>
                <div class="af-field">
                  <label class="af-label" for="af-partner-b">Nama 2</label>
                  <input id="af-partner-b" class="af-input af-mono" maxlength="20" />
                </div>
              </div>
              <div class="af-row-2">
                <div class="af-field">
                  <label class="af-label" for="af-start-date">Tanggal Jadian</label>
                  <input id="af-start-date" class="af-input" type="date" />
                </div>
                <div class="af-field">
                  <label class="af-label" for="af-cashier">Nama Kasir</label>
                  <input id="af-cashier" class="af-input af-mono" maxlength="22" />
                </div>
              </div>
              <div class="af-row-2">
                <div class="af-field">
                  <label class="af-label" for="af-payment">Pembayaran</label>
                  <input id="af-payment" class="af-input af-mono" maxlength="28" />
                </div>
                <div class="af-field">
                  <label class="af-label" for="af-total-override">Total Kustom (Opsional)</label>
                  <input id="af-total-override" class="af-input af-mono" maxlength="24" placeholder="Otomatis" />
                </div>
              </div>
              <div class="af-field">
                <label class="af-label" for="af-footer-note">Catatan Bawah Struk</label>
                <textarea id="af-footer-note" class="af-textarea" maxlength="220"></textarea>
              </div>
            </div>

            <div class="artefak-tab-panel" id="aftab-items">
              <div class="af-field">
                <span class="af-label">Muat Cepat Preset Indonesia</span>
                <div class="af-preset-row" id="af-preset-row"></div>
              </div>
              <div class="af-divider"></div>
              <div class="af-row-2" style="align-items:center;">
                <span class="af-label">Daftar Item (15k, 25.000, ∞)</span>
                <button id="af-btn-add-item" class="btn-secondary-sm" type="button" style="justify-self:end;">+ Tambah Item</button>
              </div>
              <div class="af-items-list" id="af-items-list"></div>
            </div>

            <div class="artefak-tab-panel" id="aftab-style">
              <div class="af-field">
                <span class="af-label">Warna Kertas</span>
                <div class="af-theme-grid" id="af-theme-grid"></div>
              </div>
              <div class="af-divider"></div>
              <div class="af-field">
                <span class="af-label">Foto Thermal (Halftone 203 DPI)</span>
                <div class="af-photo-bar">
                  <button id="af-btn-photo-upload" class="btn-secondary-sm" type="button">Unggah Foto</button>
                  <button id="af-btn-photo-booth" class="btn-secondary-sm" type="button">Dari Day Booth</button>
                  <button id="af-btn-photo-clear" class="btn-ghost-sm danger" type="button">Hapus</button>
                </div>
                <div class="af-pill-grid" id="af-photo-mode-grid" style="margin-top:4px;">
                  <button class="af-pill" data-pmode="dither" type="button">Halftone Dither</button>
                  <button class="af-pill" data-pmode="gray" type="button">Grayscale</button>
                  <button class="af-pill" data-pmode="off" type="button">Sembunyikan</button>
                </div>
                <div class="af-slider-row">
                  <span>Kontras Cetak Foto</span>
                  <span class="mono-tag" id="af-val-contrast">+15</span>
                </div>
                <input id="af-photo-contrast" class="af-range" type="range" min="-20" max="60" step="1" value="15" />
              </div>
              <div class="af-divider"></div>
              <div class="af-field">
                <span class="af-label">Stempel Karet</span>
                <div class="af-pill-grid" id="af-stamp-grid"></div>
              </div>
              <div class="af-divider"></div>
              <div class="af-row-2">
                <div class="af-field">
                  <label class="af-label" for="af-receipt-no">No. Struk</label>
                  <input id="af-receipt-no" class="af-input af-mono" maxlength="18" />
                </div>
                <div class="af-field">
                  <label class="af-label" for="af-barcode-text">Teks Barcode (Code-39)</label>
                  <input id="af-barcode-text" class="af-input af-mono" maxlength="16" />
                </div>
              </div>
              <label class="af-toggle"><span>Tampilkan Kalkulator Hari Jadian</span><input id="af-tog-stats" type="checkbox" /></label>
              <label class="af-toggle"><span>Tampilkan Barcode Scannable</span><input id="af-tog-barcode" type="checkbox" /></label>
              <label class="af-toggle"><span>Efek Lipatan Kertas Tengah</span><input id="af-tog-crease" type="checkbox" /></label>
            </div>

            <div class="artefak-tab-panel" id="aftab-share">
              <div class="af-export-card">
                <span class="af-label">Kirim ke Pasangan (Tanpa Server)</span>
                <p>Link otomatis membuka mesin printer dan mencetak struk di layar pasangan.</p>
                <div class="af-btn-row">
                  <button id="af-btn-copy-link" class="btn-primary-sm" type="button">Salin Link Struk</button>
                  <button id="af-btn-share-wa" class="btn-secondary-sm" type="button">Kirim WhatsApp</button>
                </div>
              </div>
              <div class="af-export-card">
                <span class="af-label">Unduh Gambar Resolusi Tinggi</span>
                <p>PNG HD transparan (1440 px) mengikuti gerigi kertas, atau Story 9:16.</p>
                <div class="af-btn-row">
                  <button id="af-btn-dl-png-2" class="btn-primary-sm" type="button">Unduh Struk HD</button>
                  <button id="af-btn-dl-story-2" class="btn-secondary-sm" type="button">Unduh Story 9:16</button>
                </div>
              </div>
              <div class="af-export-card">
                <span class="af-label">Backup Preset JSON</span>
                <p>Simpan seluruh draf struk (termasuk foto) sebagai file <strong>.json</strong>.</p>
                <div class="af-btn-row">
                  <button id="af-btn-export-json" class="btn-secondary-sm" type="button">Export JSON</button>
                  <button id="af-btn-import-json" class="btn-ghost-sm" type="button">Import JSON</button>
                </div>
              </div>
            </div>
          </aside>
        </div>

        <!-- 2. WALLPAPER DUO -->
        <div id="af-view-wallpaper" class="af-studio-ws hidden">
          <div class="af-studio-stage">
            <canvas id="wp-preview-canvas" class="af-stage-canvas"></canvas>
            <div class="receipt-stage-actions">
              <button id="wp-dl-left" class="btn-primary-sm" type="button">Unduh HP 1 (Kiri)</button>
              <button id="wp-dl-right" class="btn-primary-sm" type="button">Unduh HP 2 (Kanan)</button>
              <button id="wp-dl-mock" class="btn-secondary-sm" type="button">Preview Gabungan</button>
            </div>
          </div>

          <aside class="af-studio-inspector">
            <div class="af-field">
              <span class="af-label">Mode Wallpaper</span>
              <div class="af-pill-grid" id="wp-mode-pills">
                <button class="af-pill active" data-wpmode="split" type="button">Belah 1 Foto</button>
                <button class="af-pill" data-wpmode="duo" type="button">2 Foto Terpisah</button>
              </div>
            </div>
            <div class="af-field">
              <span class="af-label">Sumber Foto</span>
              <div class="af-btn-row">
                <button id="wp-upload-a" class="btn-secondary-sm" type="button">Unggah Foto 1</button>
                <button id="wp-upload-b" class="btn-secondary-sm hidden" type="button">Unggah Foto 2</button>
                <button id="wp-from-booth" class="btn-ghost-sm" type="button">Ambil dari Booth</button>
              </div>
              <p class="af-mini-note">Untuk mode <strong>Belah 1 Foto</strong>, paling bagus memakai foto horizontal (landscape).</p>
            </div>
            <div class="af-field">
              <span class="af-label">Ukuran Layar HP</span>
              <div class="af-pill-grid" id="wp-ratio-pills"></div>
            </div>
            <div class="af-field">
              <span class="af-label">Nuansa Warna</span>
              <div class="af-pill-grid" id="wp-filter-pills"></div>
            </div>
            <div class="af-field">
              <div class="af-slider-row"><span>Zoom Foto</span><span class="mono-tag" id="wp-val-zoom">1.0×</span></div>
              <input id="wp-zoom" class="af-range" type="range" min="1" max="2.4" step="0.05" value="1" />
              <div class="af-slider-row"><span>Geser Kiri / Kanan</span><span class="mono-tag" id="wp-val-x">0</span></div>
              <input id="wp-offx" class="af-range" type="range" min="-100" max="100" step="1" value="0" />
              <div class="af-slider-row"><span>Geser Atas / Bawah</span><span class="mono-tag" id="wp-val-y">0</span></div>
              <input id="wp-offy" class="af-range" type="range" min="-100" max="100" step="1" value="0" />
              <div id="wp-bezel-wrap">
                <div class="af-slider-row"><span>Jarak Bezel Tengah (HP)</span><span class="mono-tag" id="wp-val-bezel">90px</span></div>
                <input id="wp-bezel" class="af-range" type="range" min="0" max="260" step="5" value="90" />
              </div>
            </div>
            <div class="af-row-2">
              <div class="af-field">
                <label class="af-label" for="wp-name-a">Label HP 1</label>
                <input id="wp-name-a" class="af-input af-mono" maxlength="16" />
              </div>
              <div class="af-field">
                <label class="af-label" for="wp-name-b">Label HP 2</label>
                <input id="wp-name-b" class="af-input af-mono" maxlength="16" />
              </div>
            </div>
            <div class="af-field">
              <label class="af-label" for="wp-date">Tanggal Stamp</label>
              <input id="wp-date" class="af-input" type="date" />
            </div>
            <label class="af-toggle"><span>Tampilkan Nama & Tanggal Bawah</span><input id="wp-tog-footer" type="checkbox" checked /></label>
            <label class="af-toggle"><span>Simulasi Jam Lockscreen (Preview Saja)</span><input id="wp-tog-clock" type="checkbox" checked /></label>
          </aside>
        </div>

        <!-- 3. TIKET & KUPON HUBUNGAN -->
        <div id="af-view-coupon" class="af-studio-ws hidden">
          <div class="af-studio-stage">
            <div class="cpn-stage-wrap">
              <canvas id="cpn-preview-canvas"></canvas>
              <canvas id="cpn-scratch-canvas" class="cpn-scratch-canvas revealed"></canvas>
            </div>
            <div id="cpn-scratch-hint" class="cpn-scratch-hint hidden">Gosok permukaan perak di atas dengan jari / mouse untuk membuka kupon</div>
            <div class="receipt-stage-actions">
              <button id="cpn-btn-claim-wa" class="btn-primary-sm" type="button">Klaim via WA</button>
              <button id="cpn-btn-dl-png" class="btn-secondary-sm" type="button">Unduh PNG</button>
              <button id="cpn-btn-dl-story" class="btn-secondary-sm" type="button">Story 9:16</button>
            </div>
          </div>

          <aside class="af-studio-inspector">
            <div class="af-field">
              <span class="af-label">Pilih Cepat Kupon Populer</span>
              <div class="af-row-2" id="cpn-preset-grid"></div>
            </div>
            <div class="af-field">
              <label class="af-label" for="cpn-title">Judul Kupon</label>
              <input id="cpn-title" class="af-input af-mono" maxlength="60" />
            </div>
            <div class="af-field">
              <label class="af-label" for="cpn-desc">Syarat / Deskripsi Manis</label>
              <textarea id="cpn-desc" class="af-textarea" maxlength="180"></textarea>
            </div>
            <div class="af-row-3">
              <div class="af-field">
                <label class="af-label" for="cpn-from">Dari</label>
                <input id="cpn-from" class="af-input af-mono" maxlength="12" />
              </div>
              <div class="af-field">
                <label class="af-label" for="cpn-to">Untuk</label>
                <input id="cpn-to" class="af-input af-mono" maxlength="12" />
              </div>
              <div class="af-field">
                <label class="af-label" for="cpn-valid">Berlaku</label>
                <input id="cpn-valid" class="af-input af-mono" maxlength="12" />
              </div>
            </div>
            <div class="af-field">
              <span class="af-label">Warna Tiket</span>
              <div class="af-theme-grid" id="cpn-theme-grid"></div>
            </div>
            <label class="af-toggle"><span>Cap "TERKLAIM" di Tiket</span><input id="cpn-tog-claimed" type="checkbox" /></label>
            <label class="af-toggle"><span>Uji Mode Scratch-to-Reveal (Gosok)</span><input id="cpn-tog-scratch" type="checkbox" /></label>
            <div class="af-export-card">
              <span class="af-label">Kirim Kupon Gosok Rahasia</span>
              <p>Saat pasangan membuka link ini, kupon otomatis tertutup lapisan perak siap digosok!</p>
              <div class="af-btn-row">
                <button id="cpn-btn-copy-link" class="btn-primary-sm" type="button">Salin Link Kupon</button>
                <button id="cpn-btn-reset-foil" class="btn-secondary-sm" type="button">Tutup Lapisan Lagi</button>
              </div>
            </div>
          </aside>
        </div>

        <!-- 4. ID CARD / PASPOR DUO -->
        <div id="af-view-idcard" class="af-studio-ws hidden">
          <div class="af-studio-stage">
            <canvas id="idc-preview-canvas" class="af-stage-canvas"></canvas>
            <div class="receipt-stage-actions">
              <button id="idc-dl-png" class="btn-primary-sm" type="button">Unduh Kartu HD</button>
              <button id="idc-dl-story" class="btn-secondary-sm" type="button">Story 9:16</button>
            </div>
          </div>

          <aside class="af-studio-inspector">
            <div class="af-field">
              <span class="af-label">Foto Pemegang Kartu</span>
              <div class="af-btn-row">
                <button id="idc-up-a" class="btn-secondary-sm" type="button">Unggah Foto 1</button>
                <button id="idc-up-b" class="btn-secondary-sm" type="button">Unggah Foto 2</button>
                <button id="idc-from-booth" class="btn-ghost-sm" type="button">Ambil dari Booth</button>
              </div>
            </div>
            <div class="af-field">
              <label class="af-label" for="idc-header">Judul Instansi / Header</label>
              <input id="idc-header" class="af-input af-mono" maxlength="34" />
            </div>
            <div class="af-row-2">
              <div class="af-field">
                <label class="af-label" for="idc-name-a">Nama 1</label>
                <input id="idc-name-a" class="af-input af-mono" maxlength="16" />
              </div>
              <div class="af-field">
                <label class="af-label" for="idc-name-b">Nama 2</label>
                <input id="idc-name-b" class="af-input af-mono" maxlength="16" />
              </div>
            </div>
            <div class="af-row-2">
              <div class="af-field">
                <label class="af-label" for="idc-date">Tanggal Mulai</label>
                <input id="idc-date" class="af-input" type="date" />
              </div>
              <div class="af-field">
                <label class="af-label" for="idc-city">Kota Terbit</label>
                <input id="idc-city" class="af-input af-mono" maxlength="18" />
              </div>
            </div>
            <div class="af-field">
              <label class="af-label" for="idc-status">Status Hubungan</label>
              <select id="idc-status" class="af-select"></select>
            </div>
            <div class="af-field">
              <label class="af-label" for="idc-docno">Nomor Dokumen (Otomatis ke MRZ)</label>
              <input id="idc-docno" class="af-input af-mono" maxlength="10" />
            </div>
            <div class="af-field">
              <span class="af-label">Tema Paspor / Kartu</span>
              <div class="af-theme-grid" id="idc-theme-grid"></div>
            </div>
            <p class="af-mini-note">2 baris kode MRZ di bagian bawah dihitung otomatis memakai checksum <strong>mod-10 (7-3-1)</strong> ala paspor internasional.</p>
          </aside>
        </div>

        <!-- 5. KORAN PASANGAN (THE COUPLE TIMES) -->
        <div id="af-view-newspaper" class="receipt-workspace hidden">
          <div class="af-studio-stage">
            <canvas id="nws-preview-canvas" class="news-stage-canvas"></canvas>
            <div class="receipt-stage-actions">
              <button id="nws-dl-png" class="btn-primary-sm" type="button">Unduh Koran HD</button>
              <button id="nws-dl-story" class="btn-secondary-sm" type="button">Story 9:16</button>
            </div>
          </div>

          <aside class="receipt-inspector">
            <nav class="artefak-tabs" role="tablist">
              <button class="artefak-tab active" data-nwstab="berita" type="button">Berita</button>
              <button class="artefak-tab" data-nwstab="kolom" type="button">Kolom</button>
              <button class="artefak-tab" data-nwstab="gaya" type="button">Gaya</button>
              <button class="artefak-tab" data-nwstab="kirim" type="button">Kirim</button>
            </nav>

            <div class="artefak-tab-panel active" id="nwstab-berita">
              <div class="af-field">
                <span class="af-label">Muat Cepat Preset Berita</span>
                <div class="af-preset-row" id="nws-preset-row"></div>
              </div>
              <div class="af-divider"></div>
              <div class="af-field">
                <label class="af-label" for="nws-masthead">Nama Koran (Masthead)</label>
                <input id="nws-masthead" class="af-input af-mono" maxlength="26" />
              </div>
              <div class="af-row-3">
                <div class="af-field">
                  <label class="af-label" for="nws-issue-no">Edisi</label>
                  <input id="nws-issue-no" class="af-input af-mono" maxlength="12" />
                </div>
                <div class="af-field">
                  <label class="af-label" for="nws-price-tag">Harga Lucu</label>
                  <input id="nws-price-tag" class="af-input af-mono" maxlength="14" />
                </div>
                <div class="af-field">
                  <label class="af-label" for="nws-city">Kota</label>
                  <input id="nws-city" class="af-input af-mono" maxlength="20" />
                </div>
              </div>
              <div class="af-row-2">
                <div class="af-field">
                  <label class="af-label" for="nws-date">Tanggal Terbit</label>
                  <input id="nws-date" class="af-input" type="date" />
                </div>
                <div class="af-field">
                  <label class="af-label" for="nws-start-date">Tanggal Jadian</label>
                  <input id="nws-start-date" class="af-input" type="date" />
                </div>
              </div>
              <div class="af-field">
                <label class="af-label" for="nws-kicker">Pita Breaking News</label>
                <input id="nws-kicker" class="af-input af-mono" maxlength="56" />
              </div>
              <div class="af-field">
                <label class="af-label" for="nws-headline">Judul Utama (Headline)</label>
                <input id="nws-headline" class="af-input" maxlength="96" />
              </div>
              <div class="af-field">
                <label class="af-label" for="nws-subheadline">Ringkasan Subjudul</label>
                <textarea id="nws-subheadline" class="af-textarea" maxlength="180"></textarea>
              </div>
            </div>

            <div class="artefak-tab-panel" id="nwstab-kolom">
              <div class="af-field">
                <label class="af-label" for="nws-byline">Nama Penulis / Byline</label>
                <input id="nws-byline" class="af-input" maxlength="46" />
              </div>
              <div class="af-field">
                <label class="af-label" for="nws-article">Isi Berita Utama (Pisahkan paragraf dgn Enter)</label>
                <textarea id="nws-article" class="af-textarea" style="min-height:132px;" maxlength="750"></textarea>
              </div>
              <div class="af-field">
                <label class="af-label" for="nws-caption">Caption Foto</label>
                <input id="nws-caption" class="af-input" maxlength="120" />
              </div>
              <div class="af-divider"></div>
              <div class="af-field">
                <label class="af-label" for="nws-weather-title">Judul Kotak Cuaca Hati</label>
                <input id="nws-weather-title" class="af-input af-mono" maxlength="26" />
              </div>
              <div class="af-field">
                <label class="af-label" for="nws-weather-body">Isi Prakiraan (1 baris = 1 poin)</label>
                <textarea id="nws-weather-body" class="af-textarea" maxlength="120"></textarea>
              </div>
              <div class="af-divider"></div>
              <div class="af-field">
                <label class="af-label" for="nws-ad-1">Iklan Baris 1</label>
                <input id="nws-ad-1" class="af-input" maxlength="90" />
              </div>
              <div class="af-field">
                <label class="af-label" for="nws-ad-2">Iklan Baris 2</label>
                <input id="nws-ad-2" class="af-input" maxlength="90" />
              </div>
              <div class="af-field">
                <label class="af-label" for="nws-ad-3">Iklan Baris 3</label>
                <input id="nws-ad-3" class="af-input" maxlength="90" />
              </div>
            </div>

            <div class="artefak-tab-panel" id="nwstab-gaya">
              <div class="af-field">
                <span class="af-label">Tema Kertas Koran</span>
                <div class="af-theme-grid" id="nws-theme-grid"></div>
              </div>
              <div class="af-divider"></div>
              <div class="af-field">
                <span class="af-label">Foto Utama Koran</span>
                <div class="af-photo-bar">
                  <button id="nws-photo-upload" class="btn-secondary-sm" type="button">Unggah Foto</button>
                  <button id="nws-photo-booth" class="btn-secondary-sm" type="button">Dari Day Booth</button>
                  <button id="nws-photo-clear" class="btn-ghost-sm danger" type="button">Hapus</button>
                </div>
                <div class="af-pill-grid" id="nws-photo-mode-pills" style="margin-top:4px;">
                  <button class="af-pill" data-nmode="halftone" type="button">Halftone Koran</button>
                  <button class="af-pill" data-nmode="gray" type="button">Grayscale</button>
                  <button class="af-pill" data-nmode="sepia" type="button">Sepia Jadul</button>
                  <button class="af-pill" data-nmode="color" type="button">Warna Asli</button>
                </div>
                <div class="af-slider-row">
                  <span>Kontras Cetak Foto</span>
                  <span class="mono-tag" id="nws-val-contrast">+14</span>
                </div>
                <input id="nws-contrast" class="af-range" type="range" min="-20" max="60" step="1" value="14" />
              </div>
              <div class="af-divider"></div>
              <div class="af-field">
                <span class="af-label">Stempel Sudut Foto</span>
                <div class="af-pill-grid" id="nws-stamp-pills"></div>
              </div>
              <label class="af-toggle"><span>Efek Lipatan Koran Tengah</span><input id="nws-tog-crease" type="checkbox" /></label>
              <label class="af-toggle"><span>Drop Cap Huruf Awal Besar</span><input id="nws-tog-dropcap" type="checkbox" /></label>
              <label class="af-toggle"><span>Badge "HARI KE-X" di Header</span><input id="nws-tog-days" type="checkbox" /></label>
            </div>

            <div class="artefak-tab-panel" id="nwstab-kirim">
              <div class="af-export-card">
                <span class="af-label">Kirim Edisi Koran (Tanpa Server)</span>
                <p>Link otomatis membuka halaman depan koran saat pasangan membukanya. <em>(Foto hanya ikut pada unduhan PNG/JSON agar link tetap pendek.)</em></p>
                <div class="af-btn-row">
                  <button id="nws-btn-copy-link" class="btn-primary-sm" type="button">Salin Link Koran</button>
                  <button id="nws-btn-share-wa" class="btn-secondary-sm" type="button">Kirim WhatsApp</button>
                </div>
              </div>
              <div class="af-export-card">
                <span class="af-label">Unduh Gambar Resolusi Tinggi</span>
                <p>Cetak PNG tajam ukuran poster (1920 × 2720 px) atau Story 9:16.</p>
                <div class="af-btn-row">
                  <button id="nws-dl-png-2" class="btn-primary-sm" type="button">Unduh Koran HD</button>
                  <button id="nws-dl-story-2" class="btn-secondary-sm" type="button">Unduh Story 9:16</button>
                </div>
              </div>
              <div class="af-export-card">
                <span class="af-label">Backup Preset JSON</span>
                <p>Simpan seluruh berita & foto sebagai file <strong>.json</strong> untuk diedit ulang kapan saja.</p>
                <div class="af-btn-row">
                  <button id="nws-btn-export-json" class="btn-secondary-sm" type="button">Export JSON</button>
                  <button id="nws-btn-import-json" class="btn-ghost-sm" type="button">Import JSON</button>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>

      <input id="af-photo-file" type="file" accept="image/*" hidden />
      <input id="af-json-file" type="file" accept=".json,application/json" hidden />
      <input id="nws-json-file" type="file" accept=".json,application/json" hidden />
    </div>
  `;
  document.body.appendChild(overlay);

  const $ = (id) => overlay.querySelector(`#${id}`);

  /* ---------------- View Switcher ---------------- */
  function showView(sub, eyebrow, title) {
    currentSub = sub;
    $('af-eyebrow').textContent = eyebrow;
    $('af-title').textContent = title;
    $('af-btn-back').classList.toggle('hidden', sub === 'hub');
    ['hub', 'receipt', 'wallpaper', 'coupon', 'idcard', 'newspaper'].forEach((name) => {
      $(`af-view-${name}`).classList.toggle('hidden', name !== sub);
    });
    overlay.classList.remove('hidden');
  }

  function openHub() {
    showView('hub', 'STUDIO ARTEFAK', 'Studio Artefak');
  }

  function closeOverlay() {
    overlay.classList.add('hidden');
  }

  function renderHubCards() {
    const liveItems = ARTEFAK_REGISTRY.filter((m) => m.live);
    const soonItems = ARTEFAK_REGISTRY.filter((m) => !m.live);

    $('af-hub-cards-live').innerHTML = liveItems.map(
      (mod) => `
      <button class="artefak-card" data-mod="${esc(mod.id)}" type="button">
        <div class="artefak-card-top">
          <span class="artefak-card-icon">${mod.icon}</span>
          <span class="artefak-badge live">${esc(mod.badge)}</span>
        </div>
        <strong>${esc(mod.title)}</strong>
        <p>${esc(mod.desc)}</p>
        <span class="artefak-card-foot">${esc(mod.cta)}</span>
      </button>`
    ).join('');

    $('af-hub-cards-soon').innerHTML = soonItems.map(
      (mod) => `
      <button class="artefak-card is-soon" type="button" disabled aria-disabled="true">
        <div class="artefak-card-top">
          <span class="artefak-card-icon">${mod.icon}</span>
          <span class="artefak-badge soon">${esc(mod.badge)}</span>
        </div>
        <strong>${esc(mod.title)}</strong>
        <p>${esc(mod.desc)}</p>
        <span class="artefak-card-foot">🔒 ${esc(mod.cta)}</span>
      </button>`
    ).join('');

    $('af-hub-cards-live').querySelectorAll('.artefak-card[data-mod]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const m = btn.dataset.mod;
        if (m === 'receipt') openReceiptView({ eject: true });
        else if (m === 'wallpaper') openWallpaperView();
        else if (m === 'coupon') openCouponView();
        else if (m === 'idcard') openIdCardView();
        else if (m === 'newspaper') openNewspaperView();
      });
    });
  }

  /* ---------------- 1. STRUK KENANGAN ---------------- */
  function scheduleReceiptSave() {
    if (saveTimer) clearTimeout(saveTimer);
    saveTimer = setTimeout(() => saveJson(STORAGE_KEY_RECEIPT, receiptData, ['photoSrc']), 350);
  }

  function updateReceiptStats() {
    const st = computeRelationshipStats(receiptData.startDate, receiptData.inclusiveDays !== false);
    $('af-stat-main').textContent = st.valid ? st.summary : 'Pilih tanggal jadian';
    $('af-stat-sub').textContent = st.valid
      ? (st.isFuture ? `${st.subSummary} · ${st.hoursText}` : `${st.breakdown} · ${st.subSummary}`)
      : 'Statistik otomatis tampil di struk.';
  }

  async function flushReceiptRender() {
    if (receiptRenderActive) {
      receiptRenderQueued = true;
      return;
    }
    receiptRenderActive = true;
    try {
      await renderReceiptCanvas(receiptData, { scale: 1, canvas: $('receipt-preview-canvas') });
    } finally {
      receiptRenderActive = false;
      if (receiptRenderQueued) {
        receiptRenderQueued = false;
        requestAnimationFrame(flushReceiptRender);
      }
    }
  }

  function scheduleReceiptRender() {
    updateReceiptStats();
    scheduleReceiptSave();
    if (currentSub !== 'receipt') return;
    requestAnimationFrame(flushReceiptRender);
  }

  function triggerEjectAnimation() {
    const holder = $('receipt-canvas-holder');
    holder.classList.remove('ejecting');
    void holder.offsetWidth;
    holder.classList.add('ejecting');
    if (isSoundEnabled()) playPrinterFeedSound();
  }

  function renderReceiptItemsList() {
    const box = $('af-items-list');
    box.innerHTML = receiptData.items
      .map(
        (it, idx) => `
        <div class="af-item-card" data-idx="${idx}">
          <div class="af-item-top">
            <input class="af-input af-mono" data-k="qty" value="${esc(it.qty)}" maxlength="4" placeholder="QTY" />
            <input class="af-input" data-k="name" value="${esc(it.name)}" maxlength="80" placeholder="Nama kenangan..." />
            <input class="af-input af-mono" data-k="value" value="${esc(it.value)}" maxlength="20" placeholder="15k / GRATIS" />
          </div>
          <div class="af-item-actions">
            <span class="mono-tag" style="font-size:9.5px;color:#736F68;">ITEM #${idx + 1}</span>
            <div style="display:flex;gap:4px;">
              <button class="af-mini-btn" data-act="up" type="button" ${idx === 0 ? 'disabled' : ''}>↑</button>
              <button class="af-mini-btn" data-act="down" type="button" ${idx === receiptData.items.length - 1 ? 'disabled' : ''}>↓</button>
              <button class="af-mini-btn danger" data-act="del" type="button">Hapus</button>
            </div>
          </div>
        </div>`
      )
      .join('');

    box.querySelectorAll('.af-item-card').forEach((card) => {
      const idx = Number(card.dataset.idx);
      card.querySelectorAll('input[data-k]').forEach((inp) => {
        inp.addEventListener('input', () => {
          receiptData.items[idx][inp.dataset.k] = inp.value;
          scheduleReceiptRender();
        });
      });
      card.querySelector('[data-act="up"]').addEventListener('click', () => {
        if (idx === 0) return;
        [receiptData.items[idx - 1], receiptData.items[idx]] = [receiptData.items[idx], receiptData.items[idx - 1]];
        renderReceiptItemsList();
        scheduleReceiptRender();
      });
      card.querySelector('[data-act="down"]').addEventListener('click', () => {
        if (idx >= receiptData.items.length - 1) return;
        [receiptData.items[idx + 1], receiptData.items[idx]] = [receiptData.items[idx], receiptData.items[idx + 1]];
        renderReceiptItemsList();
        scheduleReceiptRender();
      });
      card.querySelector('[data-act="del"]').addEventListener('click', () => {
        if (receiptData.items.length <= 1) return onToast('Minimal harus ada 1 item di struk.');
        receiptData.items.splice(idx, 1);
        renderReceiptItemsList();
        scheduleReceiptRender();
      });
    });
  }

  function renderReceiptStyleControls() {
    $('af-theme-grid').innerHTML = RECEIPT_THEMES.map(
      (t) => `<button class="af-theme-btn ${t.id === receiptData.theme ? 'active' : ''}" data-theme="${esc(t.id)}" type="button"><span class="af-swatch" style="background:${esc(t.swatch)}"></span><span>${esc(t.name)}</span></button>`
    ).join('');
    $('af-theme-grid').querySelectorAll('.af-theme-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        receiptData.theme = btn.dataset.theme;
        renderReceiptStyleControls();
        scheduleReceiptRender();
      });
    });

    $('af-stamp-grid').innerHTML = RECEIPT_STAMPS.map(
      (s) => `<button class="af-pill ${s.id === receiptData.stamp ? 'active' : ''}" data-stamp="${esc(s.id)}" type="button">${esc(s.name)}</button>`
    ).join('');
    $('af-stamp-grid').querySelectorAll('.af-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        receiptData.stamp = btn.dataset.stamp;
        renderReceiptStyleControls();
        scheduleReceiptRender();
      });
    });

    $('af-photo-mode-grid').querySelectorAll('.af-pill').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.pmode === (receiptData.photoMode || 'dither'));
    });
    $('af-btn-photo-clear').classList.toggle('hidden', !receiptData.photoSrc);
  }

  function syncReceiptInputs() {
    $('af-store-name').value = receiptData.storeName || '';
    $('af-tagline').value = receiptData.tagline || '';
    $('af-partner-a').value = receiptData.partnerA || '';
    $('af-partner-b').value = receiptData.partnerB || '';
    $('af-start-date').value = receiptData.startDate || '';
    $('af-cashier').value = receiptData.cashier || '';
    $('af-payment').value = receiptData.paymentMethod || '';
    $('af-total-override').value = receiptData.totalOverride || '';
    $('af-footer-note').value = receiptData.footerNote || '';
    $('af-receipt-no').value = receiptData.receiptNo || '';
    $('af-barcode-text').value = receiptData.barcodeText || '';
    $('af-tog-stats').checked = receiptData.showStats !== false;
    $('af-tog-barcode').checked = receiptData.showBarcode !== false;
    $('af-tog-crease').checked = receiptData.showCrease !== false;
    const cVal = receiptData.photoContrast ?? 15;
    $('af-photo-contrast').value = cVal;
    $('af-val-contrast').textContent = cVal >= 0 ? `+${cVal}` : `${cVal}`;
    renderReceiptItemsList();
    renderReceiptStyleControls();
    updateReceiptStats();
  }

  async function openReceiptView({ eject = true } = {}) {
    showView('receipt', 'ARTEFAK 01 · THERMAL PRINTER', 'Struk Kenangan');
    syncReceiptInputs();
    await flushReceiptRender();
    if (eject) triggerEjectAnimation();
  }

  function buildReceiptShareUrl() {
    return `${window.location.href.split('#')[0]}#receipt=${encodeReceiptToken(receiptData)}`;
  }

  async function downloadReceiptPng(isStory = false) {
    try {
      const c = isStory
        ? await renderReceiptStoryCanvas(receiptData)
        : await renderReceiptCanvas(receiptData, { scale: 2 });
      const slug = `${receiptData.partnerA || 'kamu'}-${receiptData.partnerB || 'pasangan'}`.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      await downloadCanvasPng(c, isStory ? `struk-story-${slug}.png` : `struk-hd-${slug}.png`);
      onToast(isStory ? 'Struk Story 9:16 diunduh.' : 'Struk HD (PNG) diunduh.');
    } catch {
      onToast('Gagal mengunduh struk.');
    }
  }

  /* ---------------- 2. WALLPAPER DUO ---------------- */
  function renderWpPreview() {
    if (currentSub !== 'wallpaper') return;
    $('wp-upload-b').classList.toggle('hidden', wpData.mode !== 'duo');
    $('wp-bezel-wrap').classList.toggle('hidden', wpData.mode !== 'split');
    renderWallpaperPreviewCanvas(wpData, $('wp-preview-canvas')).catch(() => {});
  }

  function openWallpaperView() {
    showView('wallpaper', 'ARTEFAK 02 · LOCKSCREEN DUO', 'Wallpaper Duo');
    $('wp-name-a').value = wpData.partnerA;
    $('wp-name-b').value = wpData.partnerB;
    $('wp-date').value = wpData.dateLabel;
    $('wp-tog-footer').checked = wpData.showFooter;
    $('wp-tog-clock').checked = wpData.showClockMock;
    if (!wpData.photoA) {
      const photos = getBoothPhotos();
      if (photos.length >= 1) wpData.photoA = photos[0];
      if (photos.length >= 2) wpData.photoB = photos[1];
    }
    renderWpPreview();
  }

  /* ---------------- 3. TIKET & KUPON HUBUNGAN ---------------- */
  function resetScratchLayer() {
    const scratch = $('cpn-scratch-canvas');
    const hint = $('cpn-scratch-hint');
    if (couponData.useScratch) {
      drawScratchFoil(scratch, couponData.theme);
      scratch.classList.remove('revealed');
      hint.classList.remove('hidden');
    } else {
      scratch.classList.add('revealed');
      hint.classList.add('hidden');
    }
  }

  function renderCouponPreview({ refreshFoil = false } = {}) {
    saveJson(STORAGE_KEY_COUPON, couponData);
    if (currentSub !== 'coupon') return;
    renderCouponCanvas(couponData, { scale: 1, canvas: $('cpn-preview-canvas') });
    if (refreshFoil) resetScratchLayer();
  }

  function syncCouponInputs() {
    $('cpn-title').value = couponData.title || '';
    $('cpn-desc').value = couponData.desc || '';
    $('cpn-from').value = couponData.from || '';
    $('cpn-to').value = couponData.to || '';
    $('cpn-valid').value = couponData.validUntil || '';
    $('cpn-tog-claimed').checked = Boolean(couponData.claimed);
    $('cpn-tog-scratch').checked = Boolean(couponData.useScratch);
    $('cpn-theme-grid').querySelectorAll('.af-theme-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.ctheme === couponData.theme);
    });
  }

  function openCouponView({ forceScratch = false } = {}) {
    if (forceScratch) couponData.useScratch = true;
    showView('coupon', 'ARTEFAK 03 · TIKET BERLUBANG', 'Tiket & Kupon');
    syncCouponInputs();
    renderCouponPreview({ refreshFoil: true });
  }

  function buildCouponShareUrl() {
    return `${window.location.href.split('#')[0]}#coupon=${encodeCouponToken(couponData)}`;
  }

  /* ---------------- 4. ID CARD / PASPOR DUO ---------------- */
  function renderIdCardPreview() {
    saveJson(STORAGE_KEY_IDCARD, idData, ['photoA', 'photoB']);
    if (currentSub !== 'idcard') return;
    renderIdCardCanvas(idData, { scale: 1, canvas: $('idc-preview-canvas') }).catch(() => {});
  }

  function openIdCardView() {
    showView('idcard', 'ARTEFAK 04 · PASPOR PASANGAN', 'ID / Paspor Duo');
    $('idc-header').value = idData.header || '';
    $('idc-name-a').value = idData.partnerA || '';
    $('idc-name-b').value = idData.partnerB || '';
    $('idc-date').value = idData.startDate || '';
    $('idc-city').value = idData.city || '';
    $('idc-docno').value = idData.docNo || '';
    $('idc-status').value = idData.status || IDCARD_STATUSES[0];
    $('idc-theme-grid').querySelectorAll('.af-theme-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.itheme === idData.theme);
    });
    if (!idData.photoA) {
      const photos = getBoothPhotos();
      if (photos.length >= 1) idData.photoA = photos[0];
      if (photos.length >= 2) idData.photoB = photos[1];
    }
    renderIdCardPreview();
  }

  /* ---------------- 5. KORAN PASANGAN ---------------- */
  function scheduleNewsSave() {
    if (newsSaveTimer) clearTimeout(newsSaveTimer);
    newsSaveTimer = setTimeout(() => saveJson(STORAGE_KEY_NEWSPAPER, newsData, ['photoSrc']), 350);
  }

  async function flushNewsRender() {
    if (newsRenderActive) {
      newsRenderQueued = true;
      return;
    }
    newsRenderActive = true;
    try {
      await renderNewspaperCanvas(newsData, { scale: 1, canvas: $('nws-preview-canvas') });
    } finally {
      newsRenderActive = false;
      if (newsRenderQueued) {
        newsRenderQueued = false;
        requestAnimationFrame(flushNewsRender);
      }
    }
  }

  function scheduleNewsRender() {
    scheduleNewsSave();
    if (currentSub !== 'newspaper') return;
    requestAnimationFrame(flushNewsRender);
  }

  function renderNewsStyleControls() {
    $('nws-theme-grid').innerHTML = NEWSPAPER_THEMES.map(
      (t) => `<button class="af-theme-btn ${t.id === newsData.theme ? 'active' : ''}" data-ntheme="${esc(t.id)}" type="button"><span class="af-swatch" style="background:${esc(t.swatch)}"></span><span>${esc(t.name)}</span></button>`
    ).join('');
    $('nws-theme-grid').querySelectorAll('.af-theme-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        newsData.theme = btn.dataset.ntheme;
        renderNewsStyleControls();
        scheduleNewsRender();
      });
    });

    $('nws-stamp-pills').innerHTML = NEWSPAPER_STAMPS.map(
      (s) => `<button class="af-pill ${s.id === newsData.stamp ? 'active' : ''}" data-nstamp="${esc(s.id)}" type="button">${esc(s.name)}</button>`
    ).join('');
    $('nws-stamp-pills').querySelectorAll('.af-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        newsData.stamp = btn.dataset.nstamp;
        renderNewsStyleControls();
        scheduleNewsRender();
      });
    });

    $('nws-photo-mode-pills').querySelectorAll('.af-pill').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.nmode === (newsData.photoMode || 'halftone'));
    });
    $('nws-photo-clear').classList.toggle('hidden', !newsData.photoSrc);
  }

  function syncNewsInputs() {
    $('nws-masthead').value = newsData.masthead || '';
    $('nws-issue-no').value = newsData.issueNo || '';
    $('nws-price-tag').value = newsData.priceTag || '';
    $('nws-city').value = newsData.city || '';
    $('nws-date').value = newsData.publishDate || '';
    $('nws-start-date').value = newsData.startDate || '';
    $('nws-kicker').value = newsData.kicker || '';
    $('nws-headline').value = newsData.headline || '';
    $('nws-subheadline').value = newsData.subheadline || '';
    $('nws-byline').value = newsData.byline || '';
    $('nws-article').value = newsData.article || '';
    $('nws-caption').value = newsData.caption || '';
    $('nws-weather-title').value = newsData.weatherTitle || '';
    $('nws-weather-body').value = newsData.weatherBody || '';
    $('nws-ad-1').value = newsData.ad1 || '';
    $('nws-ad-2').value = newsData.ad2 || '';
    $('nws-ad-3').value = newsData.ad3 || '';
    $('nws-tog-crease').checked = newsData.showCrease !== false;
    $('nws-tog-dropcap').checked = newsData.showDropCap !== false;
    $('nws-tog-days').checked = newsData.showDaysBadge !== false;
    const cVal = newsData.photoContrast ?? 14;
    $('nws-contrast').value = cVal;
    $('nws-val-contrast').textContent = cVal >= 0 ? `+${cVal}` : `${cVal}`;
    renderNewsStyleControls();
  }

  async function openNewspaperView() {
    showView('newspaper', 'ARTEFAK 05 · EDISI KORAN VINTAGE', 'Koran Pasangan');
    if (!newsData.photoSrc) {
      const photos = getBoothPhotos();
      if (photos.length >= 1) newsData.photoSrc = photos[0];
    }
    syncNewsInputs();
    await flushNewsRender();
  }

  function buildNewsShareUrl() {
    return `${window.location.href.split('#')[0]}#news=${encodeNewspaperToken(newsData)}`;
  }

  async function downloadNewsPng(isStory = false) {
    try {
      const c = isStory
        ? await renderNewspaperStoryCanvas(newsData)
        : await renderNewspaperCanvas(newsData, { scale: 2 });
      const slug = String(newsData.issueNo || 'edisi').toLowerCase().replace(/[^a-z0-9]+/g, '-');
      await downloadCanvasPng(c, isStory ? `koran-story-${slug}.png` : `koran-hd-${slug}.png`);
      onToast(isStory ? 'Koran Story 9:16 diunduh.' : 'Koran HD (PNG) diunduh.');
    } catch {
      onToast('Gagal mengunduh koran.');
    }
  }

  /* ---------------- Populate Static Buttons ---------------- */
  renderHubCards();

  $('af-preset-row').innerHTML = RECEIPT_PRESETS.map(
    (p) => `<button class="af-preset-btn" data-preset="${esc(p.id)}" type="button">${esc(p.name)}</button>`
  ).join('');
  $('af-preset-row').querySelectorAll('.af-preset-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const p = RECEIPT_PRESETS.find((x) => x.id === btn.dataset.preset);
      if (!p) return;
      receiptData.storeName = p.storeName;
      receiptData.tagline = p.tagline;
      receiptData.cashier = p.cashier;
      receiptData.footerNote = p.footerNote;
      receiptData.items = p.items.map((it) => ({ ...it }));
      syncReceiptInputs();
      triggerEjectAnimation();
      scheduleReceiptRender();
      onToast(`Preset "${p.name}" dimuat.`);
    });
  });

  $('nws-preset-row').innerHTML = NEWSPAPER_PRESETS.map(
    (p) => `<button class="af-preset-btn" data-npreset="${esc(p.id)}" type="button">${esc(p.name)}</button>`
  ).join('');
  $('nws-preset-row').querySelectorAll('.af-preset-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const p = NEWSPAPER_PRESETS.find((x) => x.id === btn.dataset.npreset);
      if (!p) return;
      Object.assign(newsData, {
        masthead: p.masthead,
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
        ad3: p.ad3
      });
      syncNewsInputs();
      scheduleNewsRender();
      onToast(`Edisi "${p.name}" dimuat.`);
    });
  });

  $('wp-ratio-pills').innerHTML = WALLPAPER_RATIOS.map(
    (r) => `<button class="af-pill ${r.id === wpData.ratio ? 'active' : ''}" data-ratio="${esc(r.id)}" type="button">${esc(r.name)}</button>`
  ).join('');
  $('wp-filter-pills').innerHTML = WALLPAPER_FILTERS.map(
    (f) => `<button class="af-pill ${f.id === wpData.filter ? 'active' : ''}" data-flt="${esc(f.id)}" type="button">${esc(f.name)}</button>`
  ).join('');

  $('cpn-preset-grid').innerHTML = COUPON_PRESETS.map(
    (p) => `<button class="af-preset-btn" data-cpreset="${esc(p.id)}" type="button">${esc(p.label)}</button>`
  ).join('');
  $('cpn-theme-grid').innerHTML = COUPON_THEMES.map(
    (t) => `<button class="af-theme-btn ${t.id === couponData.theme ? 'active' : ''}" data-ctheme="${esc(t.id)}" type="button"><span class="af-swatch" style="background:${esc(t.swatch)}"></span><span>${esc(t.name)}</span></button>`
  ).join('');

  $('idc-status').innerHTML = IDCARD_STATUSES.map((s) => `<option value="${esc(s)}">${esc(s)}</option>`).join('');
  $('idc-theme-grid').innerHTML = IDCARD_THEMES.map(
    (t) => `<button class="af-theme-btn ${t.id === idData.theme ? 'active' : ''}" data-itheme="${esc(t.id)}" type="button"><span class="af-swatch" style="background:${esc(t.swatch)}"></span><span>${esc(t.name)}</span></button>`
  ).join('');

  /* ---------------- Global Overlay Events ---------------- */
  $('af-btn-close').addEventListener('click', closeOverlay);
  $('af-btn-back').addEventListener('click', openHub);

  overlay.addEventListener('pointerdown', (e) => {
    backdropPointerDown = e.target === overlay;
  });
  overlay.addEventListener('click', (e) => {
    if (backdropPointerDown && e.target === overlay) closeOverlay();
    backdropPointerDown = false;
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !overlay.classList.contains('hidden')) closeOverlay();
  });

  // Shared file uploader
  $('af-photo-file').addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const maxDim = activeUploadTarget === 'receipt' ? 720 : (activeUploadTarget === 'newspaper' ? 1024 : 1440);
      const dataUrl = await downscaleFileToDataUrl(file, maxDim);
      if (activeUploadTarget === 'receipt') {
        receiptData.photoSrc = dataUrl;
        if (receiptData.photoMode === 'off') receiptData.photoMode = 'dither';
        renderReceiptStyleControls();
        scheduleReceiptRender();
        onToast('Foto dicetak ke mode thermal halftone.');
      } else if (activeUploadTarget === 'wp-a') {
        wpData.photoA = dataUrl;
        renderWpPreview();
      } else if (activeUploadTarget === 'wp-b') {
        wpData.photoB = dataUrl;
        renderWpPreview();
      } else if (activeUploadTarget === 'idc-a') {
        idData.photoA = dataUrl;
        renderIdCardPreview();
      } else if (activeUploadTarget === 'idc-b') {
        idData.photoB = dataUrl;
        renderIdCardPreview();
      } else if (activeUploadTarget === 'newspaper') {
        newsData.photoSrc = dataUrl;
        renderNewsStyleControls();
        scheduleNewsRender();
        onToast('Foto utama koran diperbarui.');
      }
    } catch {
      onToast('Gagal membaca file foto.');
    }
    e.target.value = '';
  });

  /* ---------------- Bind Receipt Events (Scoped Tabs) ---------------- */
  const receiptView = $('af-view-receipt');
  receiptView.querySelectorAll('.artefak-tab').forEach((t) => {
    t.addEventListener('click', () => {
      receiptView.querySelectorAll('.artefak-tab').forEach((x) => x.classList.toggle('active', x === t));
      receiptView.querySelectorAll('.artefak-tab-panel').forEach((p) => p.classList.toggle('active', p.id === `aftab-${t.dataset.aftab}`));
    });
  });

  [
    ['af-store-name', 'storeName'],
    ['af-tagline', 'tagline'],
    ['af-partner-a', 'partnerA'],
    ['af-partner-b', 'partnerB'],
    ['af-start-date', 'startDate'],
    ['af-cashier', 'cashier'],
    ['af-payment', 'paymentMethod'],
    ['af-total-override', 'totalOverride'],
    ['af-footer-note', 'footerNote'],
    ['af-receipt-no', 'receiptNo'],
    ['af-barcode-text', 'barcodeText']
  ].forEach(([id, key]) => {
    $(id).addEventListener('input', () => {
      receiptData[key] = $(id).value;
      scheduleReceiptRender();
    });
  });

  $('af-tog-stats').addEventListener('change', () => { receiptData.showStats = $('af-tog-stats').checked; scheduleReceiptRender(); });
  $('af-tog-barcode').addEventListener('change', () => { receiptData.showBarcode = $('af-tog-barcode').checked; scheduleReceiptRender(); });
  $('af-tog-crease').addEventListener('change', () => { receiptData.showCrease = $('af-tog-crease').checked; scheduleReceiptRender(); });

  $('af-btn-add-item').addEventListener('click', () => {
    if (receiptData.items.length >= 15) return onToast('Maksimal 15 item.');
    receiptData.items.push({ qty: '1', name: 'Momen manis baru', value: 'GRATIS' });
    renderReceiptItemsList();
    scheduleReceiptRender();
  });

  $('af-photo-mode-grid').querySelectorAll('.af-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      receiptData.photoMode = btn.dataset.pmode;
      renderReceiptStyleControls();
      scheduleReceiptRender();
    });
  });
  $('af-photo-contrast').addEventListener('input', () => {
    const v = Number($('af-photo-contrast').value);
    receiptData.photoContrast = v;
    $('af-val-contrast').textContent = v >= 0 ? `+${v}` : `${v}`;
    scheduleReceiptRender();
  });

  $('af-btn-photo-upload').addEventListener('click', () => { activeUploadTarget = 'receipt'; $('af-photo-file').click(); });
  $('af-btn-photo-booth').addEventListener('click', () => {
    const photos = getBoothPhotos();
    if (!photos.length) return onToast('Belum ada foto di sesi Day Booth.');
    receiptData.photoSrc = photos[boothCycleIdx % photos.length];
    boothCycleIdx++;
    if (receiptData.photoMode === 'off') receiptData.photoMode = 'dither';
    renderReceiptStyleControls();
    scheduleReceiptRender();
    onToast('Foto dari Day Booth diterapkan.');
  });
  $('af-btn-photo-clear').addEventListener('click', () => { receiptData.photoSrc = null; renderReceiptStyleControls(); scheduleReceiptRender(); });

  $('af-btn-eject').addEventListener('click', () => { triggerEjectAnimation(); scheduleReceiptRender(); });
  $('af-btn-dl-png').addEventListener('click', () => downloadReceiptPng(false));
  $('af-btn-dl-png-2').addEventListener('click', () => downloadReceiptPng(false));
  $('af-btn-dl-story').addEventListener('click', () => downloadReceiptPng(true));
  $('af-btn-dl-story-2').addEventListener('click', () => downloadReceiptPng(true));

  $('af-btn-copy-link').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(buildReceiptShareUrl()); onToast('Link Struk Kenangan disalin!'); }
    catch { onToast('Gagal menyalin link.'); }
  });
  $('af-btn-share-wa').addEventListener('click', () => {
    const msg = `Aku baru cetak Struk Kenangan buat kita di Day Booth. Buka di sini: ${buildReceiptShareUrl()}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
  });

  $('af-btn-export-json').addEventListener('click', () => {
    const blob = new Blob([JSON.stringify({ app: 'day-booth', module: 'receipt-v1', data: receiptData }, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `daybooth-struk-${receiptData.receiptNo || 'preset'}.json`.toLowerCase();
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 3000);
    onToast('Preset struk JSON diekspor.');
  });
  $('af-btn-import-json').addEventListener('click', () => $('af-json-file').click());
  $('af-json-file').addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const next = JSON.parse(await file.text())?.data;
      if (!next || !Array.isArray(next.items)) throw new Error('invalid');
      receiptData = { ...createDefaultReceiptData(), ...next };
      syncReceiptInputs();
      triggerEjectAnimation();
      scheduleReceiptRender();
      onToast('Preset struk berhasil diimpor.');
    } catch {
      onToast('File JSON struk tidak valid.');
    }
    e.target.value = '';
  });

  /* ---------------- Bind Wallpaper Events ---------------- */
  $('wp-mode-pills').querySelectorAll('.af-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      wpData.mode = btn.dataset.wpmode;
      $('wp-mode-pills').querySelectorAll('.af-pill').forEach((x) => x.classList.toggle('active', x === btn));
      renderWpPreview();
    });
  });
  $('wp-ratio-pills').querySelectorAll('.af-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      wpData.ratio = btn.dataset.ratio;
      $('wp-ratio-pills').querySelectorAll('.af-pill').forEach((x) => x.classList.toggle('active', x === btn));
      renderWpPreview();
    });
  });
  $('wp-filter-pills').querySelectorAll('.af-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      wpData.filter = btn.dataset.flt;
      $('wp-filter-pills').querySelectorAll('.af-pill').forEach((x) => x.classList.toggle('active', x === btn));
      renderWpPreview();
    });
  });

  $('wp-upload-a').addEventListener('click', () => { activeUploadTarget = 'wp-a'; $('af-photo-file').click(); });
  $('wp-upload-b').addEventListener('click', () => { activeUploadTarget = 'wp-b'; $('af-photo-file').click(); });
  $('wp-from-booth').addEventListener('click', () => {
    const photos = getBoothPhotos();
    if (!photos.length) return onToast('Belum ada foto di sesi Day Booth.');
    wpData.photoA = photos[boothCycleIdx % photos.length];
    wpData.photoB = photos[(boothCycleIdx + 1) % photos.length];
    boothCycleIdx++;
    renderWpPreview();
    onToast('Foto sesi Day Booth dimuat ke wallpaper.');
  });

  $('wp-zoom').addEventListener('input', () => { wpData.zoom = Number($('wp-zoom').value); $('wp-val-zoom').textContent = `${wpData.zoom.toFixed(2)}×`; renderWpPreview(); });
  $('wp-offx').addEventListener('input', () => { wpData.offsetX = Number($('wp-offx').value); $('wp-val-x').textContent = `${wpData.offsetX}`; renderWpPreview(); });
  $('wp-offy').addEventListener('input', () => { wpData.offsetY = Number($('wp-offy').value); $('wp-val-y').textContent = `${wpData.offsetY}`; renderWpPreview(); });
  $('wp-bezel').addEventListener('input', () => { wpData.bezelPx = Number($('wp-bezel').value); $('wp-val-bezel').textContent = `${wpData.bezelPx}px`; renderWpPreview(); });

  $('wp-name-a').addEventListener('input', () => { wpData.partnerA = $('wp-name-a').value; renderWpPreview(); });
  $('wp-name-b').addEventListener('input', () => { wpData.partnerB = $('wp-name-b').value; renderWpPreview(); });
  $('wp-date').addEventListener('input', () => { wpData.dateLabel = $('wp-date').value; renderWpPreview(); });
  $('wp-tog-footer').addEventListener('change', () => { wpData.showFooter = $('wp-tog-footer').checked; renderWpPreview(); });
  $('wp-tog-clock').addEventListener('change', () => { wpData.showClockMock = $('wp-tog-clock').checked; renderWpPreview(); });

  $('wp-dl-left').addEventListener('click', async () => {
    const pair = await renderWallpaperPair(wpData, 1);
    await downloadCanvasPng(pair.left, `wallpaper-duo-kiri-${wpData.ratio}.png`);
    onToast('Wallpaper HP 1 (Kiri) diunduh.');
  });
  $('wp-dl-right').addEventListener('click', async () => {
    const pair = await renderWallpaperPair(wpData, 1);
    await downloadCanvasPng(pair.right, `wallpaper-duo-kanan-${wpData.ratio}.png`);
    onToast('Wallpaper HP 2 (Kanan) diunduh.');
  });
  $('wp-dl-mock').addEventListener('click', async () => {
    await downloadCanvasPng($('wp-preview-canvas'), 'wallpaper-duo-preview.png');
    onToast('Gambar preview gabungan diunduh.');
  });

  /* ---------------- Bind Coupon + Scratch Events ---------------- */
  $('cpn-preset-grid').querySelectorAll('.af-preset-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const p = COUPON_PRESETS.find((x) => x.id === btn.dataset.cpreset);
      if (!p) return;
      couponData.title = p.title;
      couponData.desc = p.desc;
      couponData.claimed = false;
      syncCouponInputs();
      renderCouponPreview({ refreshFoil: couponData.useScratch });
    });
  });

  $('cpn-theme-grid').querySelectorAll('.af-theme-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      couponData.theme = btn.dataset.ctheme;
      syncCouponInputs();
      renderCouponPreview({ refreshFoil: couponData.useScratch });
    });
  });

  [
    ['cpn-title', 'title'],
    ['cpn-desc', 'desc'],
    ['cpn-from', 'from'],
    ['cpn-to', 'to'],
    ['cpn-valid', 'validUntil']
  ].forEach(([id, key]) => {
    $(id).addEventListener('input', () => { couponData[key] = $(id).value; renderCouponPreview(); });
  });

  $('cpn-tog-claimed').addEventListener('change', () => { couponData.claimed = $('cpn-tog-claimed').checked; renderCouponPreview(); });
  $('cpn-tog-scratch').addEventListener('change', () => {
    couponData.useScratch = $('cpn-tog-scratch').checked;
    resetScratchLayer();
  });
  $('cpn-btn-reset-foil').addEventListener('click', () => {
    couponData.useScratch = true;
    $('cpn-tog-scratch').checked = true;
    resetScratchLayer();
  });

  const scratchCanvas = $('cpn-scratch-canvas');
  function eraseAt(e) {
    if (scratchCanvas.classList.contains('revealed')) return;
    const rect = scratchCanvas.getBoundingClientRect();
    const sx = ((e.clientX - rect.left) / rect.width) * scratchCanvas.width;
    const sy = ((e.clientY - rect.top) / rect.height) * scratchCanvas.height;
    const ctx = scratchCanvas.getContext('2d');
    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(sx, sy, 46, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    scratchMoves++;
    if (scratchMoves % 12 === 0) {
      const data = ctx.getImageData(0, 0, scratchCanvas.width, scratchCanvas.height).data;
      let clear = 0;
      let total = 0;
      for (let i = 3; i < data.length; i += 64) {
        total++;
        if (data[i] < 60) clear++;
      }
      if (total > 0 && clear / total >= 0.42) {
        scratchCanvas.classList.add('revealed');
        $('cpn-scratch-hint').classList.add('hidden');
        onToast('Kupon berhasil dibuka!');
      }
    }
  }
  scratchCanvas.addEventListener('pointerdown', (e) => {
    scratching = true;
    scratchMoves = 0;
    scratchCanvas.setPointerCapture?.(e.pointerId);
    eraseAt(e);
  });
  scratchCanvas.addEventListener('pointermove', (e) => {
    if (scratching) eraseAt(e);
  });
  scratchCanvas.addEventListener('pointerup', () => { scratching = false; });
  scratchCanvas.addEventListener('pointercancel', () => { scratching = false; });

  $('cpn-btn-claim-wa').addEventListener('click', () => {
    const msg = `KLAIM KUPON DAY BOOTH\nSeri: ${couponData.serial}\nKupon: ${couponData.title}\nDari: ${couponData.from} -> Untuk: ${couponData.to}\nBerlaku: ${couponData.validUntil}\nCatatan: ${couponData.desc}\n\nLink tiket: ${buildCouponShareUrl()}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
  });
  $('cpn-btn-copy-link').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(buildCouponShareUrl()); onToast('Link Kupon Gosok disalin!'); }
    catch { onToast('Gagal menyalin link.'); }
  });
  $('cpn-btn-dl-png').addEventListener('click', async () => {
    const c = renderCouponCanvas(couponData, { scale: 2 });
    await downloadCanvasPng(c, `kupon-${couponData.serial.toLowerCase()}.png`);
    onToast('Tiket kupon HD (PNG) diunduh.');
  });
  $('cpn-btn-dl-story').addEventListener('click', async () => {
    const c = renderCouponStoryCanvas(couponData);
    await downloadCanvasPng(c, `kupon-story-${couponData.serial.toLowerCase()}.png`);
    onToast('Story 9:16 kupon diunduh.');
  });

  /* ---------------- Bind ID Card Events ---------------- */
  $('idc-up-a').addEventListener('click', () => { activeUploadTarget = 'idc-a'; $('af-photo-file').click(); });
  $('idc-up-b').addEventListener('click', () => { activeUploadTarget = 'idc-b'; $('af-photo-file').click(); });
  $('idc-from-booth').addEventListener('click', () => {
    const photos = getBoothPhotos();
    if (!photos.length) return onToast('Belum ada foto di sesi Day Booth.');
    idData.photoA = photos[boothCycleIdx % photos.length];
    idData.photoB = photos[(boothCycleIdx + 1) % photos.length];
    boothCycleIdx++;
    renderIdCardPreview();
    onToast('Foto Day Booth diterapkan ke kartu.');
  });

  [
    ['idc-header', 'header'],
    ['idc-name-a', 'partnerA'],
    ['idc-name-b', 'partnerB'],
    ['idc-date', 'startDate'],
    ['idc-city', 'city'],
    ['idc-docno', 'docNo']
  ].forEach(([id, key]) => {
    $(id).addEventListener('input', () => { idData[key] = $(id).value; renderIdCardPreview(); });
  });
  $('idc-status').addEventListener('change', () => { idData.status = $('idc-status').value; renderIdCardPreview(); });
  $('idc-theme-grid').querySelectorAll('.af-theme-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      idData.theme = btn.dataset.itheme;
      $('idc-theme-grid').querySelectorAll('.af-theme-btn').forEach((x) => x.classList.toggle('active', x === btn));
      renderIdCardPreview();
    });
  });

  $('idc-dl-png').addEventListener('click', async () => {
    const c = await renderIdCardCanvas(idData, { scale: 2 });
    await downloadCanvasPng(c, `paspor-duo-${(idData.docNo || 'db').toLowerCase()}.png`);
    onToast('ID Card / Paspor Duo HD (PNG) diunduh.');
  });
  $('idc-dl-story').addEventListener('click', async () => {
    const c = await renderIdCardStoryCanvas(idData);
    await downloadCanvasPng(c, `paspor-story-${(idData.docNo || 'db').toLowerCase()}.png`);
    onToast('Story 9:16 paspor diunduh.');
  });

  /* ---------------- Bind Newspaper Events (Scoped Tabs) ---------------- */
  const newsView = $('af-view-newspaper');
  newsView.querySelectorAll('.artefak-tab').forEach((t) => {
    t.addEventListener('click', () => {
      newsView.querySelectorAll('.artefak-tab').forEach((x) => x.classList.toggle('active', x === t));
      newsView.querySelectorAll('.artefak-tab-panel').forEach((p) => p.classList.toggle('active', p.id === `nwstab-${t.dataset.nwstab}`));
    });
  });

  [
    ['nws-masthead', 'masthead'],
    ['nws-issue-no', 'issueNo'],
    ['nws-price-tag', 'priceTag'],
    ['nws-city', 'city'],
    ['nws-date', 'publishDate'],
    ['nws-start-date', 'startDate'],
    ['nws-kicker', 'kicker'],
    ['nws-headline', 'headline'],
    ['nws-subheadline', 'subheadline'],
    ['nws-byline', 'byline'],
    ['nws-article', 'article'],
    ['nws-caption', 'caption'],
    ['nws-weather-title', 'weatherTitle'],
    ['nws-weather-body', 'weatherBody'],
    ['nws-ad-1', 'ad1'],
    ['nws-ad-2', 'ad2'],
    ['nws-ad-3', 'ad3']
  ].forEach(([id, key]) => {
    $(id).addEventListener('input', () => {
      newsData[key] = $(id).value;
      scheduleNewsRender();
    });
  });

  $('nws-tog-crease').addEventListener('change', () => { newsData.showCrease = $('nws-tog-crease').checked; scheduleNewsRender(); });
  $('nws-tog-dropcap').addEventListener('change', () => { newsData.showDropCap = $('nws-tog-dropcap').checked; scheduleNewsRender(); });
  $('nws-tog-days').addEventListener('change', () => { newsData.showDaysBadge = $('nws-tog-days').checked; scheduleNewsRender(); });

  $('nws-photo-mode-pills').querySelectorAll('.af-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      newsData.photoMode = btn.dataset.nmode;
      renderNewsStyleControls();
      scheduleNewsRender();
    });
  });
  $('nws-contrast').addEventListener('input', () => {
    const v = Number($('nws-contrast').value);
    newsData.photoContrast = v;
    $('nws-val-contrast').textContent = v >= 0 ? `+${v}` : `${v}`;
    scheduleNewsRender();
  });

  $('nws-photo-upload').addEventListener('click', () => { activeUploadTarget = 'newspaper'; $('af-photo-file').click(); });
  $('nws-photo-booth').addEventListener('click', () => {
    const photos = getBoothPhotos();
    if (!photos.length) return onToast('Belum ada foto di sesi Day Booth.');
    newsData.photoSrc = photos[boothCycleIdx % photos.length];
    boothCycleIdx++;
    renderNewsStyleControls();
    scheduleNewsRender();
    onToast('Foto Day Booth dipasang di koran.');
  });
  $('nws-photo-clear').addEventListener('click', () => { newsData.photoSrc = null; renderNewsStyleControls(); scheduleNewsRender(); });

  $('nws-dl-png').addEventListener('click', () => downloadNewsPng(false));
  $('nws-dl-png-2').addEventListener('click', () => downloadNewsPng(false));
  $('nws-dl-story').addEventListener('click', () => downloadNewsPng(true));
  $('nws-dl-story-2').addEventListener('click', () => downloadNewsPng(true));

  $('nws-btn-copy-link').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(buildNewsShareUrl()); onToast('Link Koran Pasangan disalin!'); }
    catch { onToast('Gagal menyalin link.'); }
  });
  $('nws-btn-share-wa').addEventListener('click', () => {
    const msg = `BREAKING NEWS! Aku baru terbitkan Koran Edisi Spesial buat kita di Day Booth. Baca halaman depannya di sini: ${buildNewsShareUrl()}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
  });

  $('nws-btn-export-json').addEventListener('click', () => {
    const blob = new Blob([JSON.stringify({ app: 'day-booth', module: 'newspaper-v1', data: newsData }, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `daybooth-koran-${newsData.issueNo || 'edisi'}.json`.toLowerCase().replace(/\s+/g, '-');
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 3000);
    onToast('Preset koran JSON diekspor.');
  });
  $('nws-btn-import-json').addEventListener('click', () => $('nws-json-file').click());
  $('nws-json-file').addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const next = JSON.parse(await file.text())?.data;
      if (!next || typeof next.headline !== 'string') throw new Error('invalid');
      newsData = { ...createDefaultNewspaperData(), ...next };
      syncNewsInputs();
      scheduleNewsRender();
      onToast('Preset koran berhasil diimpor.');
    } catch {
      onToast('File JSON koran tidak valid.');
    }
    e.target.value = '';
  });

  /* ---------------- Failsafe Capture-Phase Click Delegation ---------------- */
  if (window.__dayboothArtefakClickHandler) {
    document.removeEventListener('click', window.__dayboothArtefakClickHandler, true);
  }
  window.__dayboothArtefakClickHandler = (e) => {
    const btn = e.target && e.target.closest ? e.target.closest('#btn-open-artefak, [data-open-artefak]') : null;
    if (!btn) return;
    e.preventDefault();
    e.stopPropagation();
    openHub();
  };
  document.addEventListener('click', window.__dayboothArtefakClickHandler, true);

  return {
    openHub,
    openReceipt: (opts) => openReceiptView(opts),
    openWallpaper: openWallpaperView,
    openCoupon: (opts) => openCouponView(opts),
    openIdCard: openIdCardView,
    openNewspaper: openNewspaperView,
    openFromUrlHash() {
      const hash = window.location.hash || '';
      if (hash.includes('receipt=')) {
        try {
          const decoded = decodeReceiptToken(hash);
          if (!decoded) return false;
          receiptData = decoded;
          openReceiptView({ eject: true });
          onToast('Struk Kenangan diterima — sedang dicetak!');
          return true;
        } catch {
          onToast('Link Struk Kenangan tidak valid atau terpotong.');
          return false;
        }
      }
      if (hash.includes('coupon=')) {
        try {
          const decoded = decodeCouponToken(hash);
          if (!decoded) return false;
          couponData = decoded;
          openCouponView({ forceScratch: true });
          onToast('Ada kupon rahasia — gosok untuk membukanya!');
          return true;
        } catch {
          onToast('Link Kupon tidak valid atau terpotong.');
          return false;
        }
      }
      if (hash.includes('news=')) {
        try {
          const decoded = decodeNewspaperToken(hash);
          if (!decoded) return false;
          newsData = decoded;
          openNewspaperView();
          onToast('Koran Edisi Spesial diterima!');
          return true;
        } catch {
          onToast('Link Koran Pasangan tidak valid atau terpotong.');
          return false;
        }
      }
      return false;
    }
  };
}
