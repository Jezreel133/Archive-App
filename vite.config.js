import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.ico', 'apple-touch-icon.png', 'masked-icon.svg'],
      manifest: {
        name: 'ARCHIVE App',
        short_name: 'ARCHIVE',
        description: 'Smart Note Creation & AI Quiz Generator',
        theme_color: '#ffffff',
        background_color: '#f8f9fa',
        display: 'standalone',
        icons: [
          {
            src: 'https://cdn-icons-png.flaticon.com/512/3208/3208726.png',
            sizes: '512x512',
            type: 'image/png'
          }
        ]
      }
    })
  ]
});
