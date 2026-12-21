import { json, post, type Backend } from '../../../../backend/types';

/** POST /api/fileanalyse (multipart field `upfile`) -> { name, type, size } */
export function createBackend(): Backend {
  return {
    routes: [
      post(
        '/api/fileanalyse',
        req => {
          if (!req.file) return json({ error: 'No file uploaded' }, 400);
          return json({ name: req.file.name, type: req.file.type, size: req.file.size });
        },
        'upfile',
      ),
    ],
  };
}
