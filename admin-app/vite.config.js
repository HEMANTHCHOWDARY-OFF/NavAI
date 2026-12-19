import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { fileURLToPath } from 'url';
import { navaiLocalStatePlugin } from '../shared/viteLocalStatePlugin.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default defineConfig({
  base: '/admin/',
  resolve: {
    alias: {
      '@shared': path.resolve(__dirname, '../shared'),
      'shared': path.resolve(__dirname, '../shared'),
    },
  },
  plugins: [react(), navaiLocalStatePlugin()],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'react-router-dom'],
          supabase: ['@supabase/supabase-js'],
          icons: ['lucide-react'],
        },
      },
    },
  },
  server: {
    port: 3001,
    allowedHosts: [
      'localhost',
      '127.0.0.1',
      'quartered-vanquish-uncivil.ngrok-free.dev',
    ],
    fs: {
      allow: ['..'],
    },
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:8787',
        changeOrigin: true,
        secure: false,
      },
    },
  },
});
