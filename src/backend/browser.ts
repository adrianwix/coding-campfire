// Browser host: answers a Fetch API Request with a backend's routes. Used by the service worker and,
// as a fallback before the worker controls the page, in the page itself.
import { matchRoute } from './router';
import { RESET_PATH, type ApiRequest, type ApiResponse, type Backend } from './types';

type Fields = Record<string, string | string[] | undefined>;

function addField(target: Fields, key: string, value: string): void {
  const prev = target[key];
  if (prev === undefined) target[key] = value;
  else target[key] = Array.isArray(prev) ? [...prev, value] : [prev, value];
}

function parseParams(params: URLSearchParams): Fields {
  const out: Fields = {};
  params.forEach((value, key) => addField(out, key, value));
  return out;
}

/** Reads the body the way express.json(), express.urlencoded() and multer would. */
async function readBody(request: Request): Promise<Pick<ApiRequest, 'body' | 'file'>> {
  if (request.method === 'GET' || request.method === 'HEAD') return { body: {} };
  const type = request.headers.get('content-type') ?? '';
  try {
    if (type.includes('application/json')) {
      const body: unknown = await request.json();
      return { body: body && typeof body === 'object' ? (body as ApiRequest['body']) : {} };
    }
    if (type.includes('application/x-www-form-urlencoded')) {
      return { body: parseParams(new URLSearchParams(await request.text())) };
    }
    if (type.includes('multipart/form-data')) {
      const form = await request.formData();
      const body: Fields = {};
      let file: File | undefined;
      form.forEach((value, key) => {
        if (typeof value === 'string') addField(body, key, value);
        else file ??= value;
      });
      return { body, file: file && { name: file.name, type: file.type, size: file.size } };
    }
  } catch {
    // An unreadable body behaves like an empty one.
  }
  return { body: {} };
}

function toResponse(out: ApiResponse): Response {
  if (out.kind === 'json') {
    return new Response(JSON.stringify(out.body), {
      status: out.status,
      headers: { 'content-type': 'application/json; charset=utf-8' },
    });
  }
  if (out.kind === 'text') {
    return new Response(out.body, { status: out.status, headers: { 'content-type': 'text/plain; charset=utf-8' } });
  }
  return new Response(null, { status: out.status, headers: { location: out.location } });
}

const initialised = new WeakMap<Backend, Promise<void>>();

export interface ClientInfo {
  language?: string;
  userAgent?: string;
}

/**
 * @param subPath the request path below the project's prefix, e.g. `/api/issues/apitest`
 * @param client what the browser knows about itself (`navigator`): used where Node reads request headers
 */
export async function handleRequest(
  backend: Backend,
  request: Request,
  subPath: string,
  client: ClientInfo = {},
): Promise<Response> {
  const url = new URL(request.url);
  const notFound = () => new Response(backend.notFound ?? 'Not Found', { status: 404, headers: { 'content-type': 'text/plain' } });
  try {
    if (backend.init) {
      if (!initialised.has(backend)) initialised.set(backend, backend.init());
      await initialised.get(backend);
    }
    if (request.method === 'POST' && subPath === RESET_PATH && backend.reset) {
      await backend.reset();
      return toResponse({ kind: 'json', status: 200, body: { ok: true } });
    }
    const hit = matchRoute(backend.routes, request.method, subPath);
    if (!hit) return notFound();
    const headers: Record<string, string | undefined> = {};
    request.headers.forEach((value, key) => (headers[key] = value));
    headers['accept-language'] ??= client.language;
    headers['user-agent'] ??= client.userAgent;
    const { body, file } = await readBody(request);
    return toResponse(
      await hit.route.handler({
        method: request.method,
        path: subPath,
        params: hit.params,
        query: parseParams(url.searchParams),
        body,
        headers,
        file,
      }),
    );
  } catch (err) {
    const out = backend.onError?.(err);
    if (out) return toResponse(out);
    console.error(err);
    return new Response('Internal Server Error', { status: 500, headers: { 'content-type': 'text/plain' } });
  }
}
