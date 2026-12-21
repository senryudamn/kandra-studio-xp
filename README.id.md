# Kandra Studio XP

[English](README.md) | **Bahasa Indonesia**

**Demo Langsung:** [kandra-studio-xp.pages.dev](https://kandra-studio-xp.pages.dev)  
**Lisensi:** [MIT](LICENSE)

Kandra Studio XP (`kandra-studio-os`) adalah aplikasi web photobooth retro interaktif yang dibungkus dalam antarmuka desktop Windows XP Luna. Aplikasi ini menjalankan kontrol gestur kamera, sesi foto bersama jarak jauh secara peer-to-peer ("Foto Bareng LDR"), dan rendering bingkai berbasis HTML5 Canvas langsung di browser tanpa perlu memasang aplikasi tambahan.

---

## Fitur Utama

- **Shutter Gestur Tangan (`@mediapipe/hands`):** Menggunakan aset WASM dan model TFLite lokal di `public/mediapipe/` untuk memicu hitung mundur dengan menahan telapak tangan terbuka, memunculkan bingkai diamond di mode bebas, serta mengganti filter lewat gestur cubit.
- **Mode Foto Bareng LDR Peer-to-Peer (`peerjs`):** Menghubungkan 2 hingga 6 browser langsung lewat WebRTC menggunakan kode room `KDR-XXXX` atau QR undangan. Mendukung tata letak split kiri-kanan, split atas-bawah, picture-in-picture, grid `2x2`, dan `3x2` tanpa mengirim stream video ke server perantara. Tersedia juga simulasi 2/4/6 kamera untuk uji coba mandiri.
- **32 Bingkai Cetak, 32 Tema Foto Strip & 24 Filter (`v2.6.0`):** Koleksi template HTML5 Canvas (`PRINT_TEMPLATES`, `STRIP_TEMPLATES`, dan `FILTERS`), termasuk *MS Paint Canvas 98*, *BSOD Glitch Desktop*, *Paprika Dream CRT*, *Vinyl Polaroid Stack*, *Camera Eject Airmail*, *Retro Walnut TV*, *MP3 Click-Wheel*, dan *Sketchbook Kucing Ink*.
- **Generator QR Lagu Spotify Opsional (`qrcode`):** Tempel tautan lagu, album, playlist, episode, show, artis, atau URI `spotify:` saat memilih bingkai untuk menambahkan blok QR `"NOW PLAYING:"` yang bisa dipindai di hasil cetak.
- **Stiker, Virtual Background & Pembuat Bingkai Kustom:** Editor penempatan stiker, opsi latar virtual, unduhan hasil PNG beresolusi tinggi, fitur QR simpan ke HP opsional via Cloudinary, serta jendela komentar pengunjung berbasis Firebase.
- **Antarmuka Desktop Windows XP:** Jendela yang bisa digeser (`BoothWindow`, `AboutWindow`, `PlayerWindow`, `CommentsExplorerWindow`), Menu Start, pemutar musik `Kandra Player`, galeri sesi, Control Panel, dan catatan pembaruan (`WhatsNewModal`).

---

## Teknologi yang Digunakan

| Bagian | Teknologi |
|---|---|
| Antarmuka & State | React 19, Vite 6, Tailwind CSS v4, Motion |
| Deteksi Tangan (Lokal) | `@mediapipe/hands` (file `.wasm` & `.tflite` di `public/mediapipe/`) |
| Kamera Bersama P2P | `peerjs` (WebRTC dengan Google STUN) |
| Mesin Cetak & QR | HTML5 Canvas 2D, `qrcode` |
| Cloud & Webhook Opsional | Firebase Firestore, Cloudinary unsigned upload, Cloudflare Pages Functions |

---

## Menjalankan Secara Lokal

### Prasyarat

- Node.js versi 18 ke atas (disarankan Node 20+ untuk mendukung `node --test`)
- npm

### Langkah Instalasi

1. Clone repositori:

   ```bash
   git clone https://github.com/senryudamn/kandra-studio-xp.git
   cd kandra-studio-xp
   ```

2. Pasang dependensi:

   ```bash
   npm install
   ```

3. Konfigurasi environment (opsional):

   Fitur inti kamera, filter, bingkai, gestur MediaPipe, QR Spotify, dan mode LDR PeerJS tetap berjalan normal tanpa kunci API. Jika ingin mengaktifkan folder komentar Firebase, QR simpan ke HP via Cloudinary, atau webhook Cloudflare Pages, salin `.env.example` ke `.env.local`:

   ```bash
   cp .env.example .env.local
   ```

4. Jalankan server pengembangan:

   ```bash
   npm run dev
   ```

   Vite akan membuka aplikasi secara lokal di `http://localhost:5173`.

5. Build produksi dan pratinjau hasil build:

   ```bash
   npm run build
   npm run preview
   ```

---

## Pengujian

Jalankan unit test menggunakan test runner bawaan Node.js:

```bash
node --test tests/*.test.js
```

Berkas pengujian yang tersedia:
- `tests/cloud-qr.test.js`: Penanganan unggahan Cloudinary dan ekstraksi URL QR
- `tests/spotify-qr.test.js`: Parsing tautan/URI Spotify dan rendering blok QR cetak
- `tests/strip-gesture.test.js`: Gestur telapak tangan dan perbedaan perilaku mode strip vs mode bebas
- `tests/trakteer-webhook-hub.test.js`: Logika penerusan webhook Trakteer
- `tests/whats-new.test.js`: Metadata rilis terbaru dan penyimpanan versi yang sudah dibaca

---

## Struktur Proyek

```text
.
├── functions/api/        # Cloudflare Pages Functions (webhook Trakteer & Saweria)
├── public/mediapipe/     # Aset lokal WASM & model TFLite MediaPipe Hands
├── src/
│   ├── components/       # Komponen jendela XP, modal, Menu Start, Taskbar, ReactBits
│   ├── hooks/            # Hook pengelola status booth, kamera, dan gestur
│   ├── modules/          # Mesin Canvas, bingkai bespoke, filter, PeerJS LDR, QR Spotify
│   └── styles/           # Tema Windows XP Luna dan entrypoint Tailwind
├── tests/                # Unit test Node.js (node --test)
├── .env.example          # Daftar variabel opsional Firebase, Cloudinary, & webhook
├── index.html
├── package.json
└── vite.config.js
```

---

## Pembuat & Tautan

- Pembuat: `@imam_maajiid` ([Instagram](https://www.instagram.com/imam_maajiid/))
- GitHub: [senryudamn/kandra-studio-xp](https://github.com/senryudamn/kandra-studio-xp)
- Instagram: [@kandrastudio.xp](https://www.instagram.com/kandrastudio.xp/)
- TikTok: [@kandrastudioxp](https://www.tiktok.com/@kandrastudioxp?lang=id-ID)

## Lisensi

Dirilis di bawah [Lisensi MIT](LICENSE).
