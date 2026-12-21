import path from 'node:path';
import express from 'express';
import cors from 'cors';
import { mountBackend } from '../../../../backend/express';
import { createBackend } from './core';

const root = path.join(import.meta.dirname, '..');

export const app = express();

app.use(cors());
app.use('/public', express.static(path.join(root, 'public')));

app.get('/', (_req, res) => {
  res.sendFile(path.join(root, 'views', 'index.html'));
});

// multer (in-memory) hands the uploaded file to the shared handler; the browser reads the `File` itself.
mountBackend(app, createBackend());
