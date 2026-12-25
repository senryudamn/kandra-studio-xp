# Kandra Reels App (`Kandra_Reels.exe`) Design Spec

**Date:** 2026-12-23
**Target Project:** `C:\Users\ADVAN\OneDrive\Dokumen\proyek\kadra-studio-os`
**Status:** Draft for approval

---

## 1. Intent & Why

Menambahkan aplikasi gimmick baru bernama **Kandra Reels (`Kandra_Reels.exe`)** langsung di dalam ekosistem desktop **Kandra Studio XP**. Pengunjung dapat mengubah kumpulan foto (dari upload perangkat atau hasil jepretan Galeri Foto Kandra Studio) menjadi video slideshow bergaya 4 Reel street photography `@hradiluhung` (rasio **3:2 landscape**) dengan warna bingkai yang dapat diatur bebas, gratis 100% tanpa watermark, serta diakhiri pop-up apresiasi dan ajakan dukungan Trakteer secara sukarela tanpa paksaan.

Mengintegrasikan fitur ini ke dalam Kandra Studio XP lebih efisien daripada membuat website terpisah karena langsung mewarisi arsitektur jendela XP, 4 tema tampilan (`xp`, `darkroom`, `coquette`, `aero`), Galeri Sesi, dan ekosistem Trakteer (`BRAND_INFO.trakteerUrl`, QR Code Trakteer).

---

## 2. Goals, Non-Goals & Anti-Goals

### Goals
- **Aplikasi Desktop XP Baru**: Shortcut di Desktop (`DesktopWorkspace.jsx`), entri di Start Menu & Taskbar (`TaskbarAndMenus.jsx`), serta jendela `ReelsWindow.jsx` yang dapat difokuskan, di-minimize, dan ditutup.
- **Sumber Foto Fleksibel**:
  - Upload banyak foto dari perangkat (`JPG`, `PNG`, `WebP`) dengan dukungan drag-and-drop, urutkan (geser naik/turun), dan hapus foto.
  - Tombol impor foto langsung dari **Galeri Foto Kandra Studio** (`galleryItems`).
  - Membutuhkan minimal 2 foto untuk memutar atau mengekspor video; tampilkan *empty state* yang jelas saat foto masih 0 atau 1.
- **4 Preset Gaya Video 3:2 Landscape (Tanpa Musik & Lirik)**:
  1. **`droste-pip` (Frame-in-Frame Droste)**: Foto sebelumnya mengecil halus (*zoom-out*) dan mendarat ke area kotak target pada foto berikutnya. Default bingkai tebal merah-oranye (`#E84A27`), tone hangat, durasi default `1.1s`/foto. Area kotak target pada tiap foto dapat digeser/klik langsung oleh pengguna di preview (default otomatis di tengah).
  2. **`bw-bloom` (B&W Blooming Silhouette)**: Warna hitam-putih kontras tinggi; subjek foto diubah menjadi siluet putih bercahaya (*soft bloom*) yang menjembatani transisi antar foto (*carryover* + *pre-reveal* flash). Default bingkai tipis merah-oranye (`#E84A27`), durasi default `1.0s`/foto.
  3. **`tilted-card` (Tilted Photo-Card PiP)**: Foto berputar ringan dan mengecil menjadi kartu foto miring yang menempel di foto berikutnya, tone urban sejuk/muted, pacing santai `2.3s`/foto, **tanpa teks/lirik**. Default *borderless*, namun tetap mendukung penambahan warna bingkai jika user memilihnya.
  4. **`paper-cutout` (Paper & Duotone Cutout Beat)**: Transisi *beat-cut* cepat di atas kanvas kertas (default `#F3EFE2`): foto penuh -> *cutout* subjek duotone (default hijau zamrud `#166534`) di kanvas kertas -> siluet solid subjek berikutnya -> *reveal* mask organik ke foto penuh berikutnya. Default bingkai tipis kertas krem (`#F3EFE2`), durasi default `1.3s`/foto.
- **Warna & Ketebalan Bingkai Bisa Diatur**:
  - Kontrol **Ketebalan Bingkai**: `Tanpa Bingkai (Borderless)`, `Tipis`, `Sedang`, `Tebal`.
  - Kontrol **Warna Bingkai**: Preset warna cepat (`#E84A27` Merah-Oranye, `#F3EFE2` Kertas Krem, `#111318` Hitam Matte, `#FFFFFF` Putih Bersih, `#0058E6` Biru XP, `#166534` Hijau Zamrud) + `<input type="color">` bebas pilih warna apa saja.
  - Pada gaya `paper-cutout`, warna kanvas kertas mengikuti warna bingkai (atau tetap krem jika *borderless*) dan user juga dapat memilih warna aksen duotone/siluet (`#166534` default atau warna kustom).
- **Segmentasi Subjek On-Device + Fallback**:
  - Memakai `@mediapipe/tasks-vision` ImageSegmenter di dalam iframe terisolasi (pola `virtualBackground.js`) agar tidak bentrok dengan `window.Module` milik `/mediapipe/hands.js`.
  - Menyediakan fallback lokal deterministik (*luminance/edge saliency mask + region box* yang posisinya bisa disesuaikan user di preview) jika foto berupa objek non-manusia (kucing, sepeda, bangunan) atau saat model AI tidak dapat dimuat/offline.
- **Preview & Ekspor Video Gratis Tanpa Watermark**:
  - Canvas internal berukuran **1200 x 800** (rasio tepat 3:2) untuk kualitas tajam dan stabil di browser desktop/HP.
  - Preview interaktif (`Play/Pause`, seek/progress bar, pengaturan durasi per foto `0.7s`–`3.0s`).
  - Ekspor langsung di browser menggunakan `canvas.captureStream(30)` + `MediaRecorder` (memilih `video/mp4` bila didukung browser, fallback `video/webm`), **tanpa watermark** dan **tanpa batasan Kandra Pro**.
- **Pop-up Apresiasi & Dukungan Trakteer Tanpa Paksaan**:
  - Setiap kali ekspor video selesai dan file berhasil dibuat/diunduh, tampilkan `ReelThankYouModal.jsx` (bisa ditutup dengan tombol jelas atau tombol `Escape`).
  - Berisi: ucapan terima kasih hangat karena telah memakai Kandra Reels, tombol **Unduh Ulang Video** (jika unduhan otomatis terblokir browser), ajakan sukarela untuk mendukung pengembangan website lewat **Trakteer** lengkap dengan QR Code (`saweriaQrUrl`) & tautan ke `TRAKTEER_URL`, serta tombol **"Tutup / Lanjut Berkarya"** yang jelas tanpa paksaan atau hitung mundur pengganggu.

### Non-Goals
- Tidak ada pencarian judul lagu, pemutar musik baru, penyematan audio ke file video, atau overlay lirik.
- Tidak ada backend rendering video (tidak menggunakan server FFmpeg atau `ffmpeg.wasm`).
- Tidak mengunci gaya video atau kualitas ekspor di balik paywall Kandra Pro.

### Anti-Goals
- Jangan memblokir tombol unduh hasil video di balik pop-up Trakteer; file video tetap langsung tersedia/terunduh, dan pop-up Trakteer murni bersifat apresiasi sukarela.
- Jangan merusak alur atau state kamera `BoothWindow` saat jendela Kandra Reels dibuka atau ditutup.
- Jangan membiarkan `tasks-vision` bentrok dengan `window.Module` milik MediaPipe Hands.

---

## 3. Constraints & Design Direction (Antislop DURING)

- **Antislop Mode**: `DURING` (diterapkan selama perancangan dan penulisan kode).
- **Design Read**: *Creative Desktop App Window (`Kandra_Reels.exe`) inside Kandra Studio XP for casual & street-photography users, matching the 4 built-in OS themes (`xp`, `darkroom`, `coquette`, `aero`), dial `ENERGY 2 / RHYTHM 2 / MOTION 2`.*
- **Aturan UI & Aksesibilitas**:
  - Gunakan class sistem jendela XP yang sudah ada (`.xp-window`, `.xp-titlebar`, `.win-btn`, `.win-input`) dan dukung seluruh 4 `[data-ui-theme]` di `src/styles/main.css`.
  - Mobile responsiveness (`<= 960px`): layout satu kolom rapi di atas taskbar tanpa *horizontal overflow*, tombol kontrol minimal `44px` tap target di HP.
  - Aksesibilitas: tombol aksi memakai `<button>`, dialog dapat ditutup dengan `Escape`, indikator `:focus-visible` jelas, dan ada *empty*, *loading* (saat memproses segmentasi/render ekspor), serta *error* state yang informatif.
  - Copywriting bebas em dash (`—`), bebas emoji dekoratif berlebih, dan bebas buzzword klise ("AI Powered", "Revolutionary", dll.).

---

## 4. Architecture & File Boundaries

### New Files
1. `src/modules/reelRenderer.js`
   - Menyimpan metadata `REEL_STYLES` (4 gaya), `REEL_FRAME_COLORS`, `REEL_BORDER_THICKNESSES`, dan helper murni:
     - `getStyleDefaultSettings(styleId)`
     - `getBorderThicknessPx(thicknessId, canvasWidth)`
     - `computeReelTimeline(photoCount, perPhotoMs, transitionMs)`
     - `computeTargetRectPx(normTarget, canvasW, canvasH, borderPx)`
     - `renderReelFrame(ctx, state)` (merender 1 frame penuh pada waktu `timeMs` ke kanvas 3:2 untuk ke-4 gaya termasuk efek bingkai, tone warna, PiP, bloom silhouette, dan paper cutout).
2. `src/modules/subjectCutout.js`
   - Mengekstrak mask subjek (`HTMLCanvasElement` / `ImageData` alpha mask) untuk tiap foto yang diunggah ketika memakai gaya `bw-bloom` atau `paper-cutout`.
   - Mencoba segmentasi person via iframe terisolasi `@mediapipe/tasks-vision` (jika belum dimuat), dan otomatis memakai fallback lokal *center-weighted edge/contrast silhouette* (yang dapat digeser pusatnya oleh user) bila AI gagal/offline atau cakupan mask terlalu kecil (<3% atau >90% area).
3. `src/components/ReelsWindow.jsx`
   - Jendela utama `Kandra_Reels.exe` (preview stage 3:2, daftar thumbnail foto + tombol Upload & Impor Galeri, pemilih 4 gaya video, pengatur warna & ketebalan bingkai, slider durasi per foto, toggle atur titik PiP/fokus subjek di preview, tombol Play/Pause & Export Video dengan progress bar).
4. `src/components/ReelThankYouModal.jsx`
   - Modal apresiasi pasca-ekspor dengan ucapan terima kasih, tombol unduh ulang, QR Code Trakteer, tautan buka halaman Trakteer, dan tombol tutup tanpa paksaan.
5. `tests/reel-engine.test.js`
   - Unit test Node.js (`node --test`) untuk memverifikasi timeline, geometry kotak target PiP, konfigurasi 4 gaya, opsi warna & ketebalan bingkai, dan batas input minimal/maksimal.

### Modified Files
1. `src/components/XpSvgSprite.jsx`: Tambah simbol ikon `#ico-reel` (ikon rol film/video retro XP).
2. `src/components/DesktopWorkspace.jsx`: Tambah shortcut Desktop "Kandra Reels" yang memanggil `onOpenReels`.
3. `src/components/TaskbarAndMenus.jsx`: Tambah entri `reels` di `Taskbar` dan `StartMenu`.
4. `src/hooks/useBoothEngine.js`: Tambah `reels` ke state `windows` (default tertutup `{ open: false, minimized: false, z: 23 }`) agar terkelola z-index, minimize, dan taskbar-nya secara konsisten.
5. `src/App.jsx`: Render `ReelsWindow` dan hubungkan `galleryItems`, `saweriaQrUrl`, serta `windows.reels`.
6. `src/styles/main.css`: Styling `.win-reels`, `.xp-art-reel`, layout responsif mobile, dan penyesuaian tema `darkroom`, `coquette`, `aero`.
7. `src/modules/whatsNew.js`: Tambah info rilis fitur baru `Kandra Reels` (opsional / sesuai versi).

---

## 5. Technical Decisions Made by Builder (For Verification)

- **Resolusi Canvas Ekspor**: `1200 x 800` (3:2) pada `30 fps` agar tetap tajam untuk Reels/feed tanpa membuat RAM HP kewalahan saat `MediaRecorder` berjalan.
- **Batas Foto**: Minimal `2` foto, maksimal `12` foto per proyek agar durasi render real-time nyaman (sekitar 8–25 detik).
- **Deteksi Audio**: Tidak menyertakan track audio pada `MediaRecorder` sehingga hasil video murni visual dan ringan.
- **Format Output Ekspor**: Memprioritaskan `video/mp4` jika didukung `MediaRecorder.isTypeSupported`, dengan fallback ke `video/webm;codecs=vp9` / `video/webm` (sama seperti pola `useBoothEngine.js`).
- **Impor dari Galeri Foto (`galleryItems`)**: Saat mengimpor item dari Galeri Sesi, sistem otomatis mengekstrak foto mentah per pose dari `rawComposite._stripData.photos` atau `rawComposite._slotPhotos` (jika tersedia) agar strip 3-pose menjadi 3 slide bersih tanpa *double-framing* di dalam kanvas 3:2; jika tidak ada array slot (mis. mode bebas), sistem mengambil `rawComposite` atau `dataUrl` item tersebut.
- **Penyesuaian Foto Portrait / Non-3:2 (`fitMode`)**: Menyediakan pilihan global **`Isi Penuh (Crop 3:2)`** (default, *center-cover* otomatis yang menjaga proporsi penuh) dan **`Muat Utuh (Fit)`** (menampilkan foto utuh dengan *matte* warna bingkai yang dipilih di sisi kiri-kanan) agar foto vertikal HP tidak terpotong paksa dan tidak bentrok dengan gestur geser kotak PiP/fokus subjek.
- **Looping & Kedalaman `droste-pip`**: Video menggunakan **loop mulus (`Foto N -> Foto 1`)** saat preview maupun ekspor (sehingga kotak target pada setiap foto, termasuk Foto 1, selalu terpakai dan dapat diedit). Komposisi menggunakan **1 level PiP jernih** (Foto `i` mengecil masuk ke kotak target Foto `i+1` lengkap dengan batas frame tipis) agar tetap tajam dan deterministik di `1200x800`.
- **Keyboard Shortcut Isolation (`useBoothEngine.js`)**: Saat `ReelsWindow` berada di paling depan (fokus aktif) atau `ReelThankYouModal` sedang terbuka, shortcut photobooth (`Space`, `F`, `L`, `R`, `1-6`) tidak dipicu ke `BoothWindow`, dan tombol `Escape` menutup `ReelThankYouModal`.
