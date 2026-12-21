import path from 'node:path';
import express from 'express';
import cors from 'cors';
import { mountBackend } from '../../../../backend/express';
import { createBackend } from './core';

const root = path.join(import.meta.dirname, '..');

export const app = express();

// enable CORS (https://en.wikipedia.org/wiki/Cross-origin_resource_sharing)
// so that your API is remotely testable by FCC
app.use(cors({ optionsSuccessStatus: 200 })); // some legacy browsers choke on 204

app.use(express.static(path.join(root, 'public')));

app.get('/', (_req, res) => {
  res.sendFile(path.join(root, 'views', 'index.html'));
});

// The route handlers are shared with the in-browser backend (see core.ts).
mountBackend(app, createBackend());
