import { copyFile, mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { build } from 'esbuild';
import type { Plugin, ResolvedConfig } from 'vite';

/**
 * Bundles src/backend/sw.ts into `<base>sw.js` (a classic, self-contained script, scoped to the site's base path).
 *  - vite dev: built on demand by a middleware, so `npm run dev` runs the in-browser backend too
 *  - vite build: written to dist/sw.js. Also copies index.html to 404.html so GitHub Pages serves deep links.
 */
export function serviceWorker(): Plugin {
  let config: ResolvedConfig;
  const bundle = async (minify: boolean) => {
    const result = await build({
      entryPoints: [path.resolve(config.root, 'src/backend/sw.ts')],
      bundle: true,
      write: false,
      format: 'iife',
      platform: 'browser',
      target: 'es2022',
      minify,
      sourcemap: minify ? false : 'inline',
      logLevel: 'silent',
      define: { 'import.meta.env.BASE_URL': JSON.stringify(config.base), 'import.meta.env.VITE_BACKEND': '"worker"' },
    });
    return result.outputFiles[0].text;
  };

  return {
    name: 'campfire-service-worker',
    configResolved(c) {
      config = c;
    },
    configureServer(server) {
      const url = `${config.base}sw.js`;
      server.middlewares.use(async (req, res, next) => {
        if (req.url?.split('?')[0] !== url) return next();
        try {
          res.setHeader('content-type', 'text/javascript');
          res.setHeader('cache-control', 'no-cache');
          res.end(await bundle(false));
        } catch (err) {
          res.statusCode = 500;
          res.end(String(err));
        }
      });
    },
    async writeBundle() {
      const out = path.resolve(config.root, config.build.outDir);
      await mkdir(out, { recursive: true });
      await writeFile(path.join(out, 'sw.js'), await bundle(true));
      // GitHub Pages answers unknown paths with 404.html: serve the app so deep links work.
      await copyFile(path.join(out, 'index.html'), path.join(out, '404.html'));
    },
  };
}
