import express from 'express';
import cors from 'cors';
import { mountApiIndex, mountBackend } from '../../../../backend/express';
import { createBackend } from './core';

export const app = express();

// enable CORS (https://en.wikipedia.org/wiki/Cross-origin_resource_sharing)
// so that your API is remotely testable by FCC
app.use(cors({ optionsSuccessStatus: 200 })); // some legacy browsers choke on 204

mountApiIndex(app, 'request-header-parser-microservice');

// The route handlers are shared with the in-browser backend (see core.ts).
mountBackend(app, createBackend());
