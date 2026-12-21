// Node host: mounts a backend's routes on an Express app. Never imported by browser code.
import type { Express, Request, RequestHandler, Response, Router } from 'express';
import multer from 'multer';
import { RESET_PATH, type ApiRequest, type ApiResponse, type Backend } from './types';

const upload = multer({ storage: multer.memoryStorage() });

function toApiRequest(req: Request): ApiRequest {
  const headers: Record<string, string | undefined> = {};
  for (const [k, v] of Object.entries(req.headers)) headers[k] = Array.isArray(v) ? v.join(', ') : v;
  return {
    method: req.method,
    path: req.path,
    params: req.params as Record<string, string>,
    query: req.query as ApiRequest['query'],
    body: req.body ?? {},
    headers,
    ip: req.ip,
    file: req.file
      ? { name: req.file.originalname, type: req.file.mimetype, size: req.file.size }
      : undefined,
  };
}

function send(res: Response, out: ApiResponse): void {
  if (out.kind === 'json') res.status(out.status).json(out.body);
  else if (out.kind === 'text') res.status(out.status).type('text').send(out.body);
  else res.redirect(out.status, out.location);
}

/**
 * `POST /__reset` wipes a project's data without any authentication, so it is only mounted when explicitly
 * opted in: `ALLOW_RESET=1` (set by `npm run api` for local development) or `NODE_ENV=test`.
 */
export const resetEnabled = () => process.env.ALLOW_RESET === '1' || process.env.NODE_ENV === 'test';

export function mountBackend(target: Express | Router, backend: Backend): void {
  const app = target as Router;
  for (const r of backend.routes) {
    const middleware: RequestHandler[] = r.upload ? [upload.single(r.upload)] : [];
    app[r.method](r.paths, ...middleware, async (req: Request, res: Response) => {
      try {
        send(res, await r.handler(toApiRequest(req)));
      } catch (err) {
        const out = backend.onError?.(err);
        if (!out) throw err; // Express 5 forwards the rejection to its error handler
        send(res, out);
      }
    });
  }
  const reset = backend.reset;
  if (reset && resetEnabled()) {
    app.post(RESET_PATH, async (_req: Request, res: Response) => {
      await reset();
      res.json({ ok: true });
    });
  }
}

/** `GET /` on an API-only server: a tiny plain-text pointer to the project's React page. */
export function mountApiIndex(target: Express | Router, slug: string): void {
  const app = target as Router;
  app.get('/', (_req: Request, res: Response) => {
    res
      .type('text')
      .send(
        `${slug} API. This server has no UI of its own.\n` +
          `Run the site against the real Node servers with "npm run dev:node", then open http://localhost:5173/${slug}\n`,
      );
  });
}
