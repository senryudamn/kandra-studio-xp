# Kandra Studio XP

**English** | [Bahasa Indonesia](README.id.md)

**Live Demo:** [kandra-studio-xp.pages.dev](https://kandra-studio-xp.pages.dev)  
**License:** [MIT](LICENSE)

Kandra Studio XP (`kandra-studio-os`) is a browser-based interactive retro photobooth built inside a Windows XP Luna desktop shell. It runs hand-gesture camera controls, peer-to-peer multi-camera sessions ("Foto Bareng LDR"), and HTML5 Canvas frame compositing directly in the browser without requiring native app installation.

---

## Core Features

- **Hands-Free Gesture Shutter (`@mediapipe/hands`):** Bundled local MediaPipe WASM and TFLite models (`public/mediapipe/`) power palm-hold shutter triggers, freeform diamond frame placement, and pinch-to-switch camera filters on-device.
- **Peer-to-Peer LDR Multi-Camera Booth (`peerjs`):** Connect 2 to 6 browsers directly over WebRTC using short `KDR-XXXX` room codes or scannable QR invite links. Supports horizontal split, vertical split, picture-in-picture, `2x2`, and `3x2` grid layouts without uploading live video streams to a media server. Includes solo 2/4/6-camera simulation mode for testing.
- **32 Frames, 32 Strip Themes & 24 Filters (`v2.6.0`):** Pre-built Canvas artwork across `PRINT_TEMPLATES`, `STRIP_TEMPLATES`, and `FILTERS`, including *MS Paint Canvas 98*, *BSOD Glitch Desktop*, *Paprika Dream CRT*, *Vinyl Polaroid Stack*, *Camera Eject Airmail*, *Retro Walnut TV*, *MP3 Click-Wheel*, and *Sketchbook Kucing Ink*.
- **Optional Spotify Song QR Generator (`qrcode`):** Paste an optional Spotify track, album, playlist, episode, show, artist link, or `spotify:` URI in the frame picker to render a scannable `"NOW PLAYING:"` QR block into the exported print.
- **Stickers, Virtual Backgrounds & Custom Frame Builder:** Interactive sticker editing, virtual backdrop compositing, high-resolution PNG export, optional Cloudinary mobile QR transfer, and a Firebase guestbook window.
- **Windows XP Desktop Workspace:** Movable windows (`BoothWindow`, `AboutWindow`, `PlayerWindow`, `CommentsExplorerWindow`), Start Menu, built-in music player, gallery modal, Control Panel setup, and release changelog dialog.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend & State | React 19, Vite 6, Tailwind CSS v4, Motion |
| Hand Tracking (On-Device) | `@mediapipe/hands` (local `.wasm` / `.tflite` assets in `public/mediapipe/`) |
| P2P Multi-Camera | `peerjs` (WebRTC with Google STUN fallback) |
| Canvas & QR Output | HTML5 Canvas 2D Engine, `qrcode` |
| Optional Cloud & Webhooks | Firebase Firestore, Cloudinary unsigned uploads, Cloudflare Pages Functions |

---

## Local Development

### Prerequisites

- Node.js 18 or newer (Node 20+ recommended for built-in `node --test` support)
- npm

### Setup

1. Clone the repository:

   ```bash
   git clone https://github.com/senryudamn/kandra-studio-xp.git
   cd kandra-studio-xp
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Optional environment configuration:

   Core photobooth capture, filters, frames, MediaPipe gestures, Spotify QR generation, and PeerJS LDR mode work out of the box without API keys. To enable Firebase guestbook comments, Cloudinary QR mobile sharing, or webhook verification, copy `.env.example` to `.env.local` and fill in your credentials:

   ```bash
   cp .env.example .env.local
   ```

4. Start the development server:

   ```bash
   npm run dev
   ```

   Vite serves the application locally at `http://localhost:5173`.

5. Build for production or preview the production bundle:

   ```bash
   npm run build
   npm run preview
   ```

---

## Testing

Run the automated unit test suite with Node's built-in test runner:

```bash
node --test tests/*.test.js
```

Current test modules cover:
- `tests/cloud-qr.test.js`: Cloudinary upload handling and QR share URL extraction
- `tests/spotify-qr.test.js`: Spotify URL/URI parsing and QR print block validation
- `tests/strip-gesture.test.js`: Open-palm gesture shutter and freeform vs. strip mode behavior
- `tests/trakteer-webhook-hub.test.js`: Webhook forwarding and signature logic
- `tests/whats-new.test.js`: Release notification metadata and storage tracking

---

## Repository Structure

```text
.
├── functions/api/        # Cloudflare Pages Functions (Trakteer & Saweria webhooks)
├── public/mediapipe/     # Local MediaPipe Hands WASM & TFLite model files
├── src/
│   ├── components/       # XP windows, modals, Start Menu, Taskbar, ReactBits UI
│   ├── hooks/            # Booth engine state and gesture/camera lifecycle hooks
│   ├── modules/          # Canvas renderers, bespoke frames, filters, PeerJS LDR, Spotify QR
│   └── styles/           # Windows XP Luna styling and Tailwind entrypoint
├── tests/                # Node unit tests (node --test)
├── .env.example          # Optional Firebase, Cloudinary, and webhook variables
├── index.html
├── package.json
└── vite.config.js
```

---

## Author & Links

- Creator: `@imam_maajiid` ([Instagram](https://www.instagram.com/imam_maajiid/))
- GitHub: [senryudamn/kandra-studio-xp](https://github.com/senryudamn/kandra-studio-xp)
- Instagram: [@kandrastudio.xp](https://www.instagram.com/kandrastudio.xp/)
- TikTok: [@kandrastudioxp](https://www.tiktok.com/@kandrastudioxp?lang=id-ID)

## License

Released under the [MIT License](LICENSE).
