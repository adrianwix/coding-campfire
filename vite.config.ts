import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

/** The fonts the first paint needs: headings (Jersey 10) and body text (Atkinson Hyperlegible Next). */
const CRITICAL_FONTS = [
  'jersey-10-latin-400-normal',
  'atkinson-hyperlegible-next-latin-400-normal',
  'atkinson-hyperlegible-next-latin-700-normal',
];

/** Adds <link rel="preload"> for the critical fonts, using the hashed file names Vite emitted. */
function preloadFonts(): Plugin {
  let base = '/';
  return {
    name: 'pixel-station:preload-fonts',
    apply: 'build',
    configResolved(config) {
      base = config.base;
    },
    transformIndexHtml: {
      order: 'post',
      handler(_html, ctx) {
        if (!ctx.bundle) return;
        return Object.values(ctx.bundle)
          .filter(file => file.type === 'asset' && file.fileName.endsWith('.woff2'))
          .filter(file => CRITICAL_FONTS.some(name => file.fileName.includes(`/${name}-`) || file.fileName.includes(`/${name}.`)))
          .map(file => ({
            tag: 'link',
            attrs: { rel: 'preload', as: 'font', type: 'font/woff2', href: base + file.fileName, crossorigin: '' },
            injectTo: 'head' as const,
          }));
      },
    },
  };
}

// GitHub Pages serves the site from /<repo>/; override with BASE_URL=/coding-campfire/ npm run build.
export default defineConfig({
  base: process.env.BASE_URL ?? '/',
  plugins: [react(), preloadFonts()],
  server: {
    port: 5173,
    // The hackathon project's Express API (npm run dev:hackathon).
    proxy: { '/api': 'http://localhost:3070' },
  },
});
