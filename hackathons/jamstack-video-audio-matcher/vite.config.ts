import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5120,
    strictPort: true,
    proxy: { '/api': 'http://localhost:3070' },
  },
});
