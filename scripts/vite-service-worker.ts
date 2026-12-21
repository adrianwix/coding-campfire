import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { build } from 'esbuild';
import type { Plugin, ResolvedConfig } from 'vite';
import { locales, defaultLocale } from '../src/site/i18n/locales.ts';
import { localizeHtml, pageHead } from '../src/site/i18n/head.ts';

/** Where the site is served, for absolute hreflang and canonical URLs (GitHub Pages by default). */
const SITE_ORIGIN = process.env.SITE_ORIGIN ?? 'https://adrianwix.github.io';

/**
 * Bundles src/backend/sw.ts into `<base>sw.js` (a classic, self-contained script, scoped to the site's base path).
 *  - vite dev: built on demand by a middleware, so `npm run dev` runs the in-browser backend too
 *  - vite build: written to dist/sw.js. Also writes index.html as 404.html and as <slug>.html per route,
 *    and es/ and de/ copies of all of them (es.html, es/index.html, es/<slug>.html), so GitHub Pages serves
 *    every deep link in every language with a 200. Each copy has its language's <html lang>, title,
 *    description and hreflang alternates.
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
      // Every top-level route gets <slug>.html (Pages serves /slug from it without a redirect), so a
      // direct link answers 200 rather than the 404 fallback. A project's slug is its folder name.
      const projects = path.resolve(config.root, 'src/projects');
      const slugs = ['thank-you'];
      for (const section of await readdir(projects, { withFileTypes: true })) {
        if (!section.isDirectory()) continue;
        for (const project of await readdir(path.join(projects, section.name), { withFileTypes: true })) {
          if (project.isDirectory()) slugs.push(project.name);
        }
      }
      const html = await readFile(path.join(out, 'index.html'), 'utf8');
      const page = (slug: string | null, locale: (typeof locales)[number]) =>
        localizeHtml(html, pageHead(slug, locale, config.base, SITE_ORIGIN));
      const files: [string, string][] = [];
      for (const locale of locales) {
        const dir = locale === defaultLocale ? '' : `${locale}/`;
        if (locale === defaultLocale) {
          files.push(['index.html', page(null, locale)]);
          // GitHub Pages answers unknown paths with 404.html: serve the app so deep links work.
          files.push(['404.html', page(null, locale)]);
        } else {
          // /es/ is es/index.html; /es (no slash) is es.html, so neither needs a redirect.
          files.push([`${dir}index.html`, page(null, locale)], [`${locale}.html`, page(null, locale)]);
        }
        for (const slug of slugs) files.push([`${dir}${slug}.html`, page(slug, locale)]);
      }
      for (const locale of locales) if (locale !== defaultLocale) await mkdir(path.join(out, locale), { recursive: true });
      await Promise.all(files.map(([file, content]) => writeFile(path.join(out, file), content)));
    },
  };
}
