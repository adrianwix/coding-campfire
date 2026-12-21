import { get, json, type Backend } from '../../../../backend/types';

/** GET /api/timestamp/:timestamp? -> { unix, utc }. Runs unchanged in Express and in the service worker. */
export function createBackend(): Backend {
  return {
    routes: [
      get(['/api/timestamp', '/api/timestamp/:timestamp'], req => {
        const time = req.params.timestamp;
        let date: Date;

        if (!time) {
          date = new Date();
        } else if (!isNaN(Number(time))) {
          date = new Date(Number(time) * 1000);
        } else {
          date = new Date(time);
        }

        return json({ unix: date.getTime(), utc: date.toUTCString() });
      }),
    ],
  };
}
