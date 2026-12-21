import { get, json, type Backend } from '../../../../backend/types';

/**
 * GET /api/whoami -> { ipaddress, language, software }
 *
 * The Node server sees the real `req.ip`. The browser host passes `fallbackIp`, which supplies a simulated address
 * because a browser cannot see its own public IP (see simulated-ip.ts).
 */
export function createBackend(fallbackIp?: () => string): Backend {
  return {
    routes: [
      get('/api/whoami', req =>
        json({
          ipaddress: req.ip ?? fallbackIp?.() ?? '',
          language: req.headers['accept-language'],
          software: req.headers['user-agent'],
        }),
      ),
    ],
  };
}
