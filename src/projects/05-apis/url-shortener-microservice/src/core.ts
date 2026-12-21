import { get, json, post, redirect, type Backend } from '../../../../backend/types';
import type { ModelLike } from '../../../../backend/db/types';
import type { IUrl } from './schema';

export interface Deps {
  Url: ModelLike<IUrl>;
  /** True if the host name resolves: node:dns in Node, DNS-over-HTTPS in the browser. */
  resolves: (host: string) => Promise<boolean>;
}

export function createBackend({ Url, resolves }: Deps): Backend {
  return {
    routes: [
      post('/api/shorturl/new', async req => {
        const original: unknown = req.body?.url;
        if (typeof original !== 'string') return json({ error: 'invalid URL' });

        // With a protocol, look up the host; otherwise treat the input as a bare host name
        let lookupUrl: string;
        try {
          lookupUrl = new URL(original).host;
        } catch {
          lookupUrl = original.split(/[?#]/)[0];
        }

        if (!(await resolves(lookupUrl).catch(() => false))) return json({ error: 'invalid URL' });

        const count = await Url.countDocuments({});
        const created = await Url.create({ original_url: original, short_url: String(count + 1) });
        return json(created);
      }),

      get('/api/shorturl/:shorturl', async req => {
        const found = await Url.findOne({ short_url: req.params.shorturl });
        if (!found) return json({ url: 'Url not found' }, 404);
        return redirect(found.original_url);
      }),
    ],
  };
}
