import express from 'express';
import cors from 'cors';
import { mountApiIndex, mountBackend } from '../../../../backend/express';
import { createBackend } from './core';

export const app = express();

app.use(cors());
mountApiIndex(app, 'file-metadata-microservice');

// multer (in-memory) hands the uploaded file to the shared handler; the browser reads the `File` itself.
mountBackend(app, createBackend());
