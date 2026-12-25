export const SITE_CONFIG = {
  brandName: 'DAY BOOTH',
  tagline: 'Analog Digital Darkroom',
  year: 2026,
  version: '1.0',

    // Baris "Made by" di footer (logo TikTok + username clickable)
  creator: {
    tiktokHandle: 'daynnnc',
    tiktokUrl: 'https://www.tiktok.com/@daynnnc'
  },

  // Blok "Kontak" di bawah footer
  contact: {
    instagramHandle: 'byyyyylz',
    instagramUrl: 'https://www.instagram.com/byyyyylz',
    email: 'muhbirulwal@gmail.com'
  },


  // Opsional: isi saat kamu sudah deploy Vercel Serverless API (/api/book)
  // atau langsung pakai Supabase URL + Anon Key (aman untuk browser dengan RLS)
  backend: {
    mode: 'auto', // 'auto' (coba /api/book dulu -> Supabase direct -> fallback lokal)
    apiEndpoint: '/api/book',
    supabaseUrl: '',
    supabaseAnonKey: '',
    table: 'daybooth_books',
    bucket: 'scrapbooks',
    maxPages: 10,
    maxAgeDays: 90
  },

  legalDocs: {
    faq: {
      eyebrow: 'BANTUAN & PERTANYAAN',
      title: 'FAQ',
      items: [
        {
          q: 'Apakah foto kamera saya dikirim ke server?',
          a: 'Tidak. Seluruh proses kamera, filter film, Peace Sign AI, cetak Strip/4R/Story, Moving Strip, dan LDR Surprise Mode dijalankan langsung di browser perangkat kamu.'
        },
        {
          q: 'Kapan foto saya diunggah ke server?',
          a: 'Hanya ketika kamu secara sadar memilih "Buat Link Online" di fitur Flipbook Scrapbook agar pasangan atau teman bisa membukanya melalui tautan pendek. Kalau memakai File HD atau link #book=, semua tetap 100% lokal.'
        },
        {
          q: 'Kenapa tombol kamera atau unduhan bermasalah di TikTok/Instagram?',
          a: 'Browser dalam aplikasi (in-app browser) membatasi izin kamera dan unduhan file. Ketuk menu titik tiga lalu pilih "Buka di Safari" atau "Buka di Chrome".'
        },
        {
          q: 'Bagaimana cara memaksimalkan LDR Surprise Mode?',
          a: 'Untuk kualitas foto paling tajam dan aman dari pemotongan link oleh aplikasi chat, gunakan opsi File HD (.daybooth.json). Gunakan Link Rahasia untuk pengiriman cepat di WhatsApp atau Telegram.'
        },
        {
          q: 'Berapa lama riwayat foto (Film Roll Archive) tersimpan?',
          a: 'Riwayat sesi disimpan di penyimpanan browser perangkatmu (IndexedDB). Jika data browser dibersihkan atau mode incognito ditutup, riwayat lokal tersebut akan ikut terhapus.'
        }
      ]
    },
    privacy: {
      eyebrow: 'KEBIJAKAN PRIVASI',
      title: 'Privacy Policy',
      updated: 'Desember 2026',
      sections: [
        {
          h: '1. Pemrosesan Lokal Utama',
          p: 'Day Booth dirancang dengan prinsip local-first. Akses kamera, mikrofon (khusus Clap Trigger), serta pemrosesan gestur tangan Peace Sign diproses sepenuhnya di perangkat kamu tanpa merekam atau mengirim stream video/audio ke server.'
        },
        {
          h: '2. Data yang Disimpan di Perangkat',
          p: 'Pengaturan studio, tanda tangan, frame kustom, draf Flipbook, dan riwayat Film Roll Archive disimpan menggunakan IndexedDB/localStorage di browser kamu sendiri. Kamu dapat menghapusnya kapan saja dari tombol Reset atau pengaturan browser.'
        },
        {
          h: '3. Fitur Tautan Online Flipbook',
          p: 'Saat kamu menekan tombol pembuatan tautan pendek untuk Flipbook Scrapbook, konten buku (judul, teks, stiker, serta foto terkompresi) disimpan sementara di layanan database/storage pihak ketiga (Supabase) agar penerima dapat membukanya lewat link khusus. Jangan unggah konten sensitif atau pribadi yang tidak ingin diakses pemegang tautan.'
        },
        {
          h: '4. Hak Pengguna & Penghapusan',
          p: 'Siapa pun yang memiliki tautan scrapbook dapat membukanya. Jika kamu ingin meminta penghapusan tautan scrapbook lebih awal sebelum masa berlaku berakhir, hubungi kontak email yang tertera di bagian bawah situs.'
        }
      ]
    },
    terms: {
      eyebrow: 'KETENTUAN LAYANAN',
      title: 'Terms of Use',
      updated: 'Desember 2026',
      sections: [
        {
          h: '1. Penggunaan Pribadi & Kreatif',
          p: 'Day Booth bebas digunakan untuk membuat foto strip, konten kreatif, kolaborasi jarak jauh, dan hadiah digital scrapbook. Kamu tetap memegang hak cipta penuh atas foto yang kamu ambil atau unggah.'
        },
        {
          h: '2. Konten yang Dilarang',
          p: 'Untuk tautan Flipbook online, pengguna dilarang mengunggah materi ilegal, melanggar hak cipta pihak lain, mengandung pelecehan, pornografi, atau konten berbahaya.'
        },
        {
          h: '3. Ketersediaan Layanan',
          p: 'Fitur lokal berjalan di browser pengguna tanpa jaminan penyimpanan permanen. Tautan online pada penyimpanan gratis dapat memiliki batas kapasitas, masa simpan terbatas, atau waktu henti sewaktu-waktu tanpa pemberitahuan.'
        },
        {
          h: '4. Penyangkalan',
          p: 'Layanan disediakan sebagaimana adanya. Selalu simpan salinan gambar PNG, video, atau File HD lokal untuk kenangan yang ingin kamu arsipkan jangka panjang.'
        }
      ]
    },
    about: {
      eyebrow: 'TENTANG PROYEK',
      title: 'Tentang Day Booth',
      sections: [
        {
          h: 'Konsep Studio',
          p: 'Day Booth membawa pengalaman bilik foto analog ke browser modern dengan antarmuka Editorial Darkroom—ringan, cepat, tanpa wajib login, dan siap dipakai di HP maupun laptop.'
        },
        {
          h: 'Fitur Utama v1.3',
          p: 'Dilengkapi 10 template siap pakai, stok film analog, exposure/kontras, Pose Guide, Auto Peace Shutter, Moving Strip (Video & GIF), Film Roll Archive lokal, LDR Surprise Mode, serta Flipbook Scrapbook interaktif untuk hadiah.'
        }
      ]
    }
  }
};

export function hasDirectSupabase() {
  const b = SITE_CONFIG.backend;
  return Boolean(b && b.supabaseUrl && b.supabaseAnonKey);
}
