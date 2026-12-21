import { useState } from 'react';
import { apiBase, apiFetch, apiJson, workerControls } from '../../../backend/client';
import { ApiPage, Result, formInit, submitted } from '../../../backend/ui';

const SLUG = 'url-shortener-microservice';

interface Created {
  original_url: string;
  short_url: string;
}

export default function UrlShortener() {
  const [result, setResult] = useState<unknown>();
  const [created, setCreated] = useState<Created[]>([]);

  const shorten = async (url: string) => {
    const res = await apiJson<Created | { error: string }>(SLUG, '/api/shorturl/new', formInit('POST', { url }));
    setResult(res.body);
    if ('short_url' in (res.body as object)) setCreated(list => [...list, res.body as Created]);
  };

  // A real navigation is answered by the worker with a redirect. Before the worker controls the page,
  // read the redirect from the in-page backend instead.
  const visit = async (short: string, e: React.MouseEvent) => {
    if (workerControls()) return;
    e.preventDefault();
    const res = await apiFetch(SLUG, `/api/shorturl/${short}`, { redirect: 'manual' });
    const location = res.headers.get('location');
    if (location) window.location.href = location;
  };

  return (
    <ApiPage
      slug={SLUG}
      title="URL Shortener Microservice"
      dir="src/projects/05-apis/url-shortener-microservice"
      data
      notice={
        <>
          The host name of each URL is checked with DNS-over-HTTPS (Cloudflare) instead of <code>node:dns</code>,
          so the name you enter is sent to <code>cloudflare-dns.com</code>. Short URLs live in this browser only.
        </>
      }
    >
      <h3>User stories</h3>
      <ol>
        <li>I can POST a URL to <code>[project_url]/api/shorturl/new</code> and I will receive a shortened URL in the JSON response, e.g. <code>{'{"original_url":"www.google.com","short_url":1}'}</code>.</li>
        <li>If I pass an invalid URL, the JSON response will contain <code>{'{"error":"invalid URL"}'}</code>.</li>
        <li>When I visit the shortened URL, it will redirect me to my original link.</li>
      </ol>
      <h3>Short URL creation</h3>
      <form id="shorten-form" onSubmit={e => void shorten(submitted(e).url ?? '')}>
        <label htmlFor="url_input">URL to be shortened</label>
        <input id="url_input" type="text" name="url" defaultValue="https://www.freecodecamp.org" />
        <input type="submit" value="POST URL" />
      </form>
      <Result value={result} />
      {created.length > 0 && (
        <>
          <h3>Short URLs created in this visit</h3>
          <ul id="short-urls">
            {created.map(c => (
              <li key={c.short_url}>
                <a
                  href={`${apiBase(SLUG)}/api/shorturl/${c.short_url}`}
                  onClick={e => void visit(c.short_url, e)}
                >
                  /api/shorturl/{c.short_url}
                </a>{' '}
                redirects to {c.original_url}
              </li>
            ))}
          </ul>
        </>
      )}
    </ApiPage>
  );
}
