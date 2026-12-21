import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { nodePorts } from './src/backend/ports.ts';
import { serviceWorker } from './scripts/vite-service-worker.ts';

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
export default defineConfig(({ mode, command }) => {
  const base = process.env.BASE_URL ?? '/';
  const env = loadEnv(mode, process.cwd(), '');
  // By default the projects' backends run in the browser (service worker). `VITE_BACKEND=node npm run dev`
  // sends each project's API calls to its real Node server instead (npm run api -- <project>).
  const useNode = command === 'serve' && (process.env.VITE_BACKEND ?? env.VITE_BACKEND) === 'node';
  const proxy = Object.fromEntries(
    Object.entries(nodePorts).map(([slug, port]) => {
      const prefix = `${base}_api/${slug}`;
      return [prefix, { target: `http://localhost:${port}`, rewrite: (p: string) => p.slice(prefix.length) || '/' }];
    }),
  );
  return {
    base,
    plugins: [react(), preloadFonts(), ...(useNode ? [] : [serviceWorker()])],
    server: { port: 5173, proxy: useNode ? proxy : {} },
    // The colour tokens are `light-dark()`, resolved where they are used, so a board can keep its day
    // colours at night (`color-scheme: light`). Keep it native: the lowered form resolves the tokens on
    // <html> and loses that. Every browser that ships light-dark() (2024 on) is in this list.
    build: { cssTarget: ['chrome123', 'edge123', 'firefox120', 'safari17.5'] },
  };
});
