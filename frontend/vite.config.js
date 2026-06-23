import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Proxy /api calls to the Express backend so the frontend can use
// relative URLs in dev without CORS headaches.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:4000',
    },
  },
});
