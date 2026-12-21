import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// GitHub Pages serves the site from /<repo>/; override with BASE_URL=/coding-campfire/ npm run build.
export default defineConfig({
  base: process.env.BASE_URL ?? '/',
  plugins: [react()],
  server: {
    port: 5173,
    // The hackathon project's Express API (npm run dev:hackathon).
    proxy: { '/api': 'http://localhost:3070' },
  },
});
