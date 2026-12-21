import { defineModels, projectStore } from '../../../../backend/browserStore';
import type { ModelLike } from '../../../../backend/db/types';
import { createBackend } from './core';
import { urlSchemaDef, type IUrl } from './schema';

const store = projectStore('url-shortener-microservice', ['Url']);
const { Url } = defineModels(store, { Url: urlSchemaDef });

/** DNS-over-HTTPS (Cloudflare's JSON API): a browser cannot call node:dns. */
export async function resolvesViaDoh(host: string, doFetch: typeof fetch = fetch): Promise<boolean> {
  const name = host.replace(/:\d+$/, '');
  if (!name) return false;
  for (const type of ['A', 'AAAA']) {
    const res = await doFetch(
      `https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(name)}&type=${type}`,
      { headers: { accept: 'application/dns-json' } },
    );
    if (!res.ok) continue;
    const body = (await res.json()) as { Status: number; Answer?: unknown[] };
    if (body.Status === 0 && body.Answer?.length) return true;
  }
  return false;
}

export const backend = {
  ...createBackend({ Url: Url as unknown as ModelLike<IUrl>, resolves: host => resolvesViaDoh(host) }),
  reset: () => store.clearAll(),
};
