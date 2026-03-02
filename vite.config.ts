import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg'],
      manifest: {
        name: 'TriLingual File Hub',
        short_name: 'File Hub',
        description: 'A trilingual admin-curated file sharing hub',
        theme_color: '#7C3AED',
        background_color: '#0F172A',
        display: 'standalone',
        start_url: '/',
      }
    })
  ]
});
