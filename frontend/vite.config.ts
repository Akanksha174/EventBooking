import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // In development, requests to /api are forwarded to the backend.
  server: { proxy: { '/api': 'http://localhost:3000' } },
});
