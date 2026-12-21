import { readFileSync } from 'node:fs';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { nodePorts } from './src/backend/ports.ts';
import { serviceWorker } from './scripts/vite-service-worker.ts';

const p5Version = (JSON.parse(readFileSync('node_modules/p5/package.json', 'utf8')) as { version: string }).version;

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
    define: { __P5_VERSION__: JSON.stringify(p5Version) },
    plugins: [react(), ...(useNode ? [] : [serviceWorker()])],
    build: {
      rolldownOptions: {
        output: {
          strictExecutionOrder: true,
          // p5 is one big dependency (~670 kB minified even with only the modules the clock uses): split it
          // into smaller chunks that load together instead of raising the chunk size limit.
          codeSplitting: { groups: [{ name: 'p5', test: /node_modules[\\/]p5[\\/]/, maxSize: 300_000 }] },
        },
      },
    },
    server: { port: 5173, proxy: useNode ? proxy : {} },
  };
});
