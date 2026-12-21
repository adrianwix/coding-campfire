import path from 'node:path';
import express from 'express';
import cors from 'cors';

const root = path.join(import.meta.dirname, '..');

export const app = express();

// enable CORS (https://en.wikipedia.org/wiki/Cross-origin_resource_sharing)
// so that your API is remotely testable by FCC
app.use(cors({ optionsSuccessStatus: 200 })); // some legacy browsers choke on 204

app.use(express.static(path.join(root, 'public')));

app.get('/', (_req, res) => {
  res.sendFile(path.join(root, 'views', 'index.html'));
});

app.get('/api/timestamp{/:timestamp}', (req, res) => {
  const time = req.params.timestamp;
  let date: Date;

  if (!time) {
    date = new Date();
  } else if (!isNaN(Number(time))) {
    date = new Date(Number(time) * 1000);
  } else {
    date = new Date(time);
  }

  res.json({
    unix: date.getTime(),
    utc: date.toUTCString(),
  });
});
