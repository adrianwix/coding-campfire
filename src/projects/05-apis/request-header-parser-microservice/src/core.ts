import { get, json, type Backend } from '../../../../backend/types';

/** Shown instead of an address when the backend runs in the browser, which cannot see its public IP. */
export const IP_UNAVAILABLE = 'unavailable in the browser';

/** GET /api/whoami -> { ipaddress, language, software } */
export function createBackend(): Backend {
  return {
    routes: [
      get('/api/whoami', req =>
        json({
          ipaddress: req.ip ?? IP_UNAVAILABLE,
          language: req.headers['accept-language'],
          software: req.headers['user-agent'],
        }),
      ),
    ],
  };
}
