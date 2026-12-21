/**
 * The seam between the backends' logic and the host that runs it.
 *
 * Every backend is a list of `Route`s whose handlers take an `ApiRequest` and return an `ApiResponse`.
 * They know nothing about Express or the Fetch API. Two thin hosts run them:
 *  - `express.ts` (Node): mounts the routes on the project's Express app.
 *  - `browser.ts` (service worker, or in-page as a fallback): answers `fetch` requests with them.
 */
export interface ApiFile {
  name: string;
  type: string;
  size: number;
}

export interface ApiRequest {
  method: string;
  /** Path without the project prefix, e.g. `/api/issues/apitest`. */
  path: string;
  params: Record<string, string>;
  query: Record<string, string | string[] | undefined>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  body: Record<string, any>;
  /** Lower-case header names. */
  headers: Record<string, string | undefined>;
  /** The client's address. Undefined in the browser, which cannot see its own public IP. */
  ip?: string;
  /** The uploaded file of a route declared with `upload`. */
  file?: ApiFile;
}

export type ApiResponse =
  | { kind: 'json'; status: number; body: unknown }
  | { kind: 'text'; status: number; body: string }
  | { kind: 'redirect'; status: number; location: string };

export const json = (body: unknown, status = 200): ApiResponse => ({ kind: 'json', status, body });
export const text = (body: string, status = 200): ApiResponse => ({ kind: 'text', status, body });
export const redirect = (location: string, status = 302): ApiResponse => ({ kind: 'redirect', status, location });

export type Handler = (req: ApiRequest) => Promise<ApiResponse> | ApiResponse;

export type Method = 'get' | 'post' | 'put' | 'delete';

export interface Route {
  method: Method;
  /** Express-style paths with `:name` params. */
  paths: string[];
  handler: Handler;
  /** Name of the multipart field holding the single uploaded file. */
  upload?: string;
}

const make = (method: Method) => (paths: string | string[], handler: Handler, upload?: string): Route => ({
  method,
  paths: Array.isArray(paths) ? paths : [paths],
  handler,
  upload,
});
export const get = make('get');
export const post = make('post');
export const put = make('put');
export const del = make('delete');

export interface Backend {
  routes: Route[];
  /** Body of the 404 response for unknown paths. */
  notFound?: string;
  /** Runs once before the first request (e.g. seeding an empty database). */
  init?: () => Promise<void>;
  /** Deletes all of the project's data ("Reset this project's data"). */
  reset?: () => Promise<void>;
  /** Called with the error a handler threw; return a response to replace the default 500. */
  onError?: (err: unknown) => ApiResponse | undefined;
}

/** Route that every data-backed backend gets: POST /__reset */
export const RESET_PATH = '/__reset';

/** Where a project's API lives in the browser: `<base>_api/<slug>`; the project's own paths follow it. */
export function apiPrefix(slug: string, base: string): string {
  return `${base.endsWith('/') ? base : base + '/'}_api/${slug}`;
}
