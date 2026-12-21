import path from 'node:path';
import express, { type ErrorRequestHandler } from 'express';
import cors from 'cors';
import { router as users } from './routes/users.js';

const root = path.join(import.meta.dirname, '..');

export const app = express();

app.use(cors());
app.use(express.urlencoded({ extended: false }));
app.use(express.json());

app.use(express.static(path.join(root, 'public')));
app.get('/', (_req, res) => {
  res.sendFile(path.join(root, 'views', 'index.html'));
});

app.use('/api/exercise', users);

// Not found middleware
app.use((_req, _res, next) => {
  next({ status: 404, message: 'not found' });
});

interface HttpError {
  status?: number;
  message?: string;
  errors?: Record<string, { message: string }>;
}

// Error handling middleware
const errorHandler: ErrorRequestHandler = (err: HttpError, _req, res, _next) => {
  let errCode: number;
  let errMessage: string;

  if (err.errors) {
    // mongoose validation error
    errCode = 400; // bad request
    const keys = Object.keys(err.errors);
    // report the first validation error
    errMessage = err.errors[keys[0]].message;
  } else {
    // generic or custom error
    errCode = err.status ?? 500;
    errMessage = err.message || 'Internal Server Error';
  }
  res.status(errCode).type('txt').send(errMessage);
};
app.use(errorHandler);
