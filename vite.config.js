import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    open: true
  },
  build: {
    outDir: 'dist',
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom'],
          'motion-vendor': ['motion'],
          'firebase-vendor': ['firebase/app', 'firebase/firestore'],
          'rtc-qr': ['peerjs', 'qrcode'],
          'templates-engine': [
            './src/modules/bespokeFrames.js',
            './src/modules/frameSlotEngine.js',
            './src/modules/filters.js',
            './src/modules/renderer.js'
          ],
          'sticker-studio': ['./src/modules/stickerEditor.js']
        }
      }
    }
  }
});