/**
 * Day Booth — Studio Artefak Hub & Controller
 * Plugin Registry pattern agar menu artefak berikutnya mudah ditambahkan 1 per 1:
 *  1. Struk Kenangan (AKTIF)
 *  2. Lockscreen Wallpaper Duo (SEGERA)
 *  3. Tiket & Kupon Hubungan (SEGERA)
 *  4. ID Card / Paspor Pasangan (SEGERA)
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

const STORAGE_KEY = 'daybooth_receipt_draft_v1';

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
    badge: 'SEGERA',
    live: false,
    desc: 'Potong 2 foto jadi sepasang lockscreen kiri–kanan yang nyambung saat HP didekatkan.',
    cta: 'Tahap Berikutnya'
  },
  {
    id: 'coupon',
    icon: '🎟️',
    title: 'Tiket & Kupon',
    badge: 'SEGERA',
    live: false,
    desc: 'Kupon hubungan ala tiket bioskop berlubang yang bisa diklaim langsung ke WhatsApp.',
    cta: 'Tahap Berikutnya'
  },
  {
    id: 'idcard',
    icon: '🪪',
    title: 'ID / Paspor Duo',
    badge: 'SEGERA',
    live: false,
    desc: 'Kartu identitas & paspor pasangan bergaya editorial darkroom dengan stempel kota.',
    cta: 'Tahap Berikutnya'
  }
];

function playPrinterFeedSound() {
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return;
  try {
    const ctx = new Ctx();
    const now = ctx.currentTime;
    const ticks = 14;
    for (let i = 0; i < ticks; i++) {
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
    // Abaikan jika browser membatasi Web Audio
  }
}

function loadDraft() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.items)) return null;
    return { ...createDefaultReceiptData(), ...parsed };
  } catch {
    return null;
  }
}

function saveDraft(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Jika quota penuh karena foto besar, simpan versi tanpa foto
    try {
      const copy = { ...data, photoSrc: null };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(copy));
    } catch {
      // Abaikan
    }
  }
}

function downscaleFileToDataUrl(file, maxSide = 720) {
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
        resolve(c.toDataURL('image/jpeg', 0.85));
      };
      img.onerror = reject;
      img.src = String(reader.result || '');
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export function createArtefakController({
  getBoothPhotos = () => [],
  isSoundEnabled = () => true,
  onToast = () => {}
} = {}) {
  let receiptData = loadDraft() || createDefaultReceiptData();
  let currentSub = 'hub'; // 'hub' | 'receipt'
  let renderQueued = false;
  let renderActive = false;
  let saveTimer = null;
  let boothCycleIdx = 0;

  // Build Overlay DOM once (zero clutter di index.html)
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
        <!-- HUB MENU -->
        <div id="af-view-hub" class="artefak-hub">
          <div class="artefak-hub-intro">
            <span class="mono-tag" style="color:#E5A95C;">KOLEKSI CETAK PASANGAN</span>
            <h3>Lebih dari sekadar photo strip.</h3>
            <p>Cetak kenangan dalam berbagai format analog yang seru untuk dibagikan ke pasangan, IG Story, atau TikTok. Semua diproses langsung di browser tanpa server.</p>
          </div>
          <div class="artefak-cards" id="af-hub-cards"></div>
        </div>

        <!-- STRUK KENANGAN WORKSPACE -->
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

            <!-- Tab: Info -->
            <div class="artefak-tab-panel active" id="aftab-info">
              <div class="af-stat-banner" id="af-stats-banner">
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

            <!-- Tab: Items -->
            <div class="artefak-tab-panel" id="aftab-items">
              <div class="af-field">
                <span class="af-label">Muat Cepat Preset Indonesia</span>
                <div class="af-preset-row" id="af-preset-row"></div>
              </div>

              <div class="af-divider"></div>

              <div class="af-row-2" style="align-items:center;">
                <span class="af-label">Daftar Item (Support: 15k, 25.000, ∞)</span>
                <button id="af-btn-add-item" class="btn-secondary-sm" type="button" style="justify-self:end;">+ Tambah Item</button>
              </div>

              <div class="af-items-list" id="af-items-list"></div>
            </div>

            <!-- Tab: Style -->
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
                  <input id="af-barcode-text" class="af-input af-mono" maxlength="16" placeholder="DAYBOOTH-LOVE" />
                </div>
              </div>

              <label class="af-toggle">
                <span>Tampilkan Kalkulator Hari Jadian</span>
                <input id="af-tog-stats" type="checkbox" />
              </label>
              <label class="af-toggle">
                <span>Tampilkan Barcode Scannable</span>
                <input id="af-tog-barcode" type="checkbox" />
              </label>
              <label class="af-toggle">
                <span>Efek Lipatan Kertas Tengah</span>
                <input id="af-tog-crease" type="checkbox" />
              </label>
            </div>

            <!-- Tab: Share -->
            <div class="artefak-tab-panel" id="aftab-share">
              <div class="af-export-card">
                <span class="af-label">Kirim ke Pasangan (Tanpa Server)</span>
                <p>Link rahasia otomatis membuka mesin printer dan mengeluarkan struk saat pasangan mengkliknya. <em>(Catatan: foto thermal hanya ikut pada unduhan PNG/JSON agar link tetap ringkas.)</em></p>
                <div class="af-btn-row">
                  <button id="af-btn-copy-link" class="btn-primary-sm" type="button">Salin Link Struk</button>
                  <button id="af-btn-share-wa" class="btn-secondary-sm" type="button">Kirim WhatsApp</button>
                </div>
              </div>

              <div class="af-export-card">
                <span class="af-label">Unduh Gambar Resolusi Tinggi</span>
                <p>Struk HD memakai latar transparan tepat mengikuti gerigi kertas (1440 px). Story 9:16 siap unggah IG Story & TikTok.</p>
                <div class="af-btn-row">
                  <button id="af-btn-dl-png-2" class="btn-primary-sm" type="button">Unduh Struk HD (PNG)</button>
                  <button id="af-btn-dl-story-2" class="btn-secondary-sm" type="button">Unduh Story 9:16</button>
                </div>
              </div>

              <div class="af-export-card">
                <span class="af-label">Developer / Backup Preset JSON</span>
                <p>Simpan seluruh konfigurasi struk (termasuk lampiran foto) sebagai file <strong>.json</strong> agar bisa diedit ulang kapan saja atau dibagikan sebagai template.</p>
                <div class="af-btn-row">
                  <button id="af-btn-export-json" class="btn-secondary-sm" type="button">Export JSON</button>
                  <button id="af-btn-import-json" class="btn-ghost-sm" type="button">Import JSON</button>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>

      <input id="af-photo-file" type="file" accept="image/*" hidden />
      <input id="af-json-file" type="file" accept=".json,application/json" hidden />
    </div>
  `;
  document.body.appendChild(overlay);

  const $ = (id) => overlay.querySelector(`#${id}`);

  function renderHubCards() {
    $('af-hub-cards').innerHTML = ARTEFAK_REGISTRY.map(
      (mod) => `
      <button class="artefak-card" data-mod="${esc(mod.id)}" type="button" ${mod.live ? '' : 'disabled'}>
        <div class="artefak-card-top">
          <span class="artefak-card-icon">${mod.icon}</span>
          <span class="artefak-badge ${mod.live ? 'live' : ''}">${esc(mod.badge)}</span>
        </div>
        <strong>${esc(mod.title)}</strong>
        <p>${esc(mod.desc)}</p>
        <span class="artefak-card-foot">${esc(mod.cta)}</span>
      </button>`
    ).join('');

    $('af-hub-cards').querySelectorAll('.artefak-card[data-mod]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (btn.dataset.mod === 'receipt') openReceiptView({ eject: true });
      });
    });
  }

  function scheduleSave() {
    if (saveTimer) clearTimeout(saveTimer);
    saveTimer = setTimeout(() => saveDraft(receiptData), 350);
  }

  function updateStatsBanner() {
    const st = computeRelationshipStats(receiptData.startDate, receiptData.inclusiveDays !== false);
    $('af-stat-main').textContent = st.valid ? st.summary : 'Pilih tanggal jadian';
    $('af-stat-sub').textContent = st.valid
      ? (st.isFuture ? `${st.subSummary} · ${st.hoursText}` : `${st.breakdown} · ${st.subSummary}`)
      : 'Statistik otomatis tampil di struk.';
  }

  async function flushRender() {
    if (renderActive) {
      renderQueued = true;
      return;
    }
    renderActive = true;
    try {
      await renderReceiptCanvas(receiptData, {
        scale: 1,
        canvas: $('receipt-preview-canvas')
      });
    } finally {
      renderActive = false;
      if (renderQueued) {
        renderQueued = false;
        requestAnimationFrame(flushRender);
      }
    }
  }

  function scheduleRender() {
    updateStatsBanner();
    scheduleSave();
    if (currentSub !== 'receipt') return;
    if (renderActive) {
      renderQueued = true;
      return;
    }
    requestAnimationFrame(flushRender);
  }

  function triggerEjectAnimation() {
    const holder = $('receipt-canvas-holder');
    holder.classList.remove('ejecting');
    void holder.offsetWidth; // force reflow
    holder.classList.add('ejecting');
    if (isSoundEnabled()) playPrinterFeedSound();
  }

  function renderItemsList() {
    const container = $('af-items-list');
    container.innerHTML = receiptData.items
      .map(
        (it, idx) => `
        <div class="af-item-card" data-idx="${idx}">
          <div class="af-item-top">
            <input class="af-input af-mono" data-k="qty" value="${esc(it.qty)}" maxlength="4" placeholder="QTY" title="Jumlah" />
            <input class="af-input" data-k="name" value="${esc(it.name)}" maxlength="80" placeholder="Nama kenangan..." />
            <input class="af-input af-mono" data-k="value" value="${esc(it.value)}" maxlength="20" placeholder="15k / GRATIS" title="Harga atau teks" />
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

    container.querySelectorAll('.af-item-card').forEach((card) => {
      const idx = Number(card.dataset.idx);
      card.querySelectorAll('input[data-k]').forEach((inp) => {
        inp.addEventListener('input', () => {
          receiptData.items[idx][inp.dataset.k] = inp.value;
          scheduleRender();
        });
      });
      card.querySelector('[data-act="up"]').addEventListener('click', () => {
        if (idx === 0) return;
        const tmp = receiptData.items[idx - 1];
        receiptData.items[idx - 1] = receiptData.items[idx];
        receiptData.items[idx] = tmp;
        renderItemsList();
        scheduleRender();
      });
      card.querySelector('[data-act="down"]').addEventListener('click', () => {
        if (idx >= receiptData.items.length - 1) return;
        const tmp = receiptData.items[idx + 1];
        receiptData.items[idx + 1] = receiptData.items[idx];
        receiptData.items[idx] = tmp;
        renderItemsList();
        scheduleRender();
      });
      card.querySelector('[data-act="del"]').addEventListener('click', () => {
        if (receiptData.items.length <= 1) {
          onToast('Minimal harus ada 1 item di struk.');
          return;
        }
        receiptData.items.splice(idx, 1);
        renderItemsList();
        scheduleRender();
      });
    });
  }

  function renderStyleControls() {
    // Themes
    $('af-theme-grid').innerHTML = RECEIPT_THEMES.map(
      (t) => `
      <button class="af-theme-btn ${t.id === receiptData.theme ? 'active' : ''}" data-theme="${esc(t.id)}" type="button">
        <span class="af-swatch" style="background:${esc(t.swatch)}"></span>
        <span>${esc(t.name)}</span>
      </button>`
    ).join('');
    $('af-theme-grid').querySelectorAll('.af-theme-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        receiptData.theme = btn.dataset.theme;
        renderStyleControls();
        scheduleRender();
      });
    });

    // Stamps
    $('af-stamp-grid').innerHTML = RECEIPT_STAMPS.map(
      (s) => `<button class="af-pill ${s.id === receiptData.stamp ? 'active' : ''}" data-stamp="${esc(s.id)}" type="button">${esc(s.name)}</button>`
    ).join('');
    $('af-stamp-grid').querySelectorAll('.af-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        receiptData.stamp = btn.dataset.stamp;
        renderStyleControls();
        scheduleRender();
      });
    });

    // Photo mode pills
    $('af-photo-mode-grid').querySelectorAll('.af-pill').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.pmode === (receiptData.photoMode || 'dither'));
    });

    $('af-btn-photo-clear').classList.toggle('hidden', !receiptData.photoSrc);
  }

  function renderPresetButtons() {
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
        syncAllInputs();
        triggerEjectAnimation();
        scheduleRender();
        onToast(`Preset "${p.name}" dimuat.`);
      });
    });
  }

  function syncAllInputs() {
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
    $('af-photo-contrast').value = receiptData.photoContrast ?? 15;
    $('af-val-contrast').textContent = (receiptData.photoContrast ?? 15) >= 0 ? `+${receiptData.photoContrast ?? 15}` : `${receiptData.photoContrast}`;
    renderItemsList();
    renderStyleControls();
    updateStatsBanner();
  }

  function setReceiptTab(tabName) {
    overlay.querySelectorAll('.artefak-tab').forEach((t) => {
      t.classList.toggle('active', t.dataset.aftab === tabName);
    });
    overlay.querySelectorAll('.artefak-tab-panel').forEach((p) => {
      p.classList.toggle('active', p.id === `aftab-${tabName}`);
    });
  }

  function openHub() {
    currentSub = 'hub';
    $('af-eyebrow').textContent = 'STUDIO ARTEFAK';
    $('af-title').textContent = 'Studio Artefak';
    $('af-btn-back').classList.add('hidden');
    $('af-view-hub').classList.remove('hidden');
    $('af-view-receipt').classList.add('hidden');
    overlay.classList.remove('hidden');
  }

  async function openReceiptView({ eject = true } = {}) {
    currentSub = 'receipt';
    $('af-eyebrow').textContent = 'ARTEFAK 01 · THERMAL PRINTER';
    $('af-title').textContent = 'Struk Kenangan';
    $('af-btn-back').classList.remove('hidden');
    $('af-view-hub').classList.add('hidden');
    $('af-view-receipt').classList.remove('hidden');
    overlay.classList.remove('hidden');
    syncAllInputs();
    await flushRender();
    if (eject) triggerEjectAnimation();
  }

  function closeOverlay() {
    overlay.classList.add('hidden');
  }

  async function downloadReceiptPng(isStory = false) {
    try {
      const canvas = isStory
        ? await renderReceiptStoryCanvas(receiptData)
        : await renderReceiptCanvas(receiptData, { scale: 2 });
      const blob = await new Promise((res) => canvas.toBlob(res, 'image/png'));
      if (!blob) throw new Error('Gagal membuat PNG.');
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const slug = `${receiptData.partnerA || 'kamu'}-${receiptData.partnerB || 'pasangan'}`
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-');
      a.href = url;
      a.download = isStory ? `struk-story-${slug}.png` : `struk-hd-${slug}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      onToast(isStory ? 'Struk Story 9:16 diunduh.' : 'Struk HD (PNG) diunduh.');
    } catch (err) {
      onToast(err?.message || 'Gagal mengunduh struk.');
    }
  }

  function buildShareUrl() {
    const token = encodeReceiptToken(receiptData);
    const base = window.location.href.split('#')[0];
    return `${base}#receipt=${token}`;
  }

  // Bind UI events
  $('af-btn-close').addEventListener('click', closeOverlay);
  $('af-btn-back').addEventListener('click', openHub);
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeOverlay();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !overlay.classList.contains('hidden')) closeOverlay();
  });

  overlay.querySelectorAll('.artefak-tab').forEach((t) => {
    t.addEventListener('click', () => setReceiptTab(t.dataset.aftab));
  });

  const textBindings = [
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
  ];
  textBindings.forEach(([id, key]) => {
    $(id).addEventListener('input', () => {
      receiptData[key] = $(id).value;
      scheduleRender();
    });
  });

  $('af-tog-stats').addEventListener('change', () => {
    receiptData.showStats = $('af-tog-stats').checked;
    scheduleRender();
  });
  $('af-tog-barcode').addEventListener('change', () => {
    receiptData.showBarcode = $('af-tog-barcode').checked;
    scheduleRender();
  });
  $('af-tog-crease').addEventListener('change', () => {
    receiptData.showCrease = $('af-tog-crease').checked;
    scheduleRender();
  });

  $('af-btn-add-item').addEventListener('click', () => {
    if (receiptData.items.length >= 15) {
      onToast('Maksimal 15 item agar struk tetap proporsional.');
      return;
    }
    receiptData.items.push({ qty: '1', name: 'Momen manis baru', value: 'GRATIS' });
    renderItemsList();
    scheduleRender();
  });

  $('af-photo-mode-grid').querySelectorAll('.af-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      receiptData.photoMode = btn.dataset.pmode;
      renderStyleControls();
      scheduleRender();
    });
  });

  $('af-photo-contrast').addEventListener('input', () => {
    const v = Number($('af-photo-contrast').value);
    receiptData.photoContrast = v;
    $('af-val-contrast').textContent = v >= 0 ? `+${v}` : `${v}`;
    scheduleRender();
  });

  $('af-btn-photo-upload').addEventListener('click', () => $('af-photo-file').click());
  $('af-photo-file').addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      receiptData.photoSrc = await downscaleFileToDataUrl(file, 720);
      if (receiptData.photoMode === 'off') receiptData.photoMode = 'dither';
      renderStyleControls();
      scheduleRender();
      onToast('Foto dicetak ke mode thermal halftone.');
    } catch {
      onToast('Gagal membaca foto.');
    }
    e.target.value = '';
  });

  $('af-btn-photo-booth').addEventListener('click', () => {
    const photos = getBoothPhotos();
    if (!Array.isArray(photos) || photos.length === 0) {
      onToast('Belum ada foto di sesi Day Booth. Ambil foto atau unggah dulu.');
      return;
    }
    receiptData.photoSrc = photos[boothCycleIdx % photos.length];
    const usedSlot = (boothCycleIdx % photos.length) + 1;
    boothCycleIdx++;
    if (receiptData.photoMode === 'off') receiptData.photoMode = 'dither';
    renderStyleControls();
    scheduleRender();
    onToast(`Mengambil foto Slot 0${usedSlot} dari Day Booth.`);
  });

  $('af-btn-photo-clear').addEventListener('click', () => {
    receiptData.photoSrc = null;
    renderStyleControls();
    scheduleRender();
  });

  $('af-btn-eject').addEventListener('click', () => {
    triggerEjectAnimation();
    scheduleRender();
  });
  $('af-btn-dl-png').addEventListener('click', () => downloadReceiptPng(false));
  $('af-btn-dl-png-2').addEventListener('click', () => downloadReceiptPng(false));
  $('af-btn-dl-story').addEventListener('click', () => downloadReceiptPng(true));
  $('af-btn-dl-story-2').addEventListener('click', () => downloadReceiptPng(true));

  $('af-btn-copy-link').addEventListener('click', async () => {
    const url = buildShareUrl();
    try {
      await navigator.clipboard.writeText(url);
      onToast('Link Struk Kenangan disalin!');
    } catch {
      onToast('Salin manual gagal — izinkan clipboard di browser.');
    }
  });

  $('af-btn-share-wa').addEventListener('click', () => {
    const url = buildShareUrl();
    const msg = `Aku baru cetak Struk Kenangan buat kita di Day Booth 🧾✨ Buka & lihat totalnya di sini: ${url}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
  });

  $('af-btn-export-json').addEventListener('click', () => {
    const blob = new Blob(
      [JSON.stringify({ app: 'day-booth', module: 'receipt-v1', data: receiptData }, null, 2)],
      { type: 'application/json' }
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `daybooth-struk-${receiptData.receiptNo || 'preset'}.json`.toLowerCase();
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 3000);
    onToast('File JSON preset struk diekspor.');
  });

  $('af-btn-import-json').addEventListener('click', () => $('af-json-file').click());
  $('af-json-file').addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const next = parsed?.data || parsed;
      if (!next || !Array.isArray(next.items)) throw new Error('Struktur JSON tidak valid.');
      receiptData = { ...createDefaultReceiptData(), ...next };
      syncAllInputs();
      triggerEjectAnimation();
      scheduleRender();
      onToast('Preset struk JSON berhasil diimpor.');
    } catch {
      onToast('File JSON struk tidak valid.');
    }
    e.target.value = '';
  });

  renderHubCards();
  renderPresetButtons();

  return {
    openHub,
    openReceipt: (opts) => openReceiptView(opts),
    openFromUrlHash() {
      if (!window.location.hash || !window.location.hash.includes('receipt=')) return false;
      try {
        const decoded = decodeReceiptToken(window.location.hash);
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
  };
}
