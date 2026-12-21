import dns from 'node:dns/promises';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import { mountApiIndex, mountBackend } from '../../../../backend/express';
import type { ModelLike } from '../../../../backend/db/types';
import { createBackend } from './core';
import { urlSchemaDef, type IUrl } from './schema';

export type { IUrl };

export const Url = mongoose.model<IUrl>(
  'Url',
  new mongoose.Schema<IUrl>(urlSchemaDef),
) as unknown as ModelLike<IUrl>;

export const app = express();

app.use(cors());
app.use(express.urlencoded({ extended: false }));
mountApiIndex(app, 'url-shortener-microservice');

// The route handlers are shared with the in-browser backend (see core.ts).
mountBackend(app, {
  ...createBackend({
    Url,
    resolves: async host => Boolean((await dns.lookup(host)).address),
  }),
  reset: async () => void (await Url.deleteMany({})),
});
