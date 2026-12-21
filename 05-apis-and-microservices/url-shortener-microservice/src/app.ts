import dns from 'node:dns/promises';
import path from 'node:path';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';

const root = path.join(import.meta.dirname, '..');

export interface IUrl {
  original_url: string;
  short_url: string;
}

const urlSchema = new mongoose.Schema<IUrl>({
  original_url: { type: String, required: true },
  short_url: { type: String, required: true },
});

export const Url = mongoose.model<IUrl>('Url', urlSchema);

export const app = express();

app.use(cors());
app.use(express.urlencoded({ extended: false }));
app.use('/public', express.static(path.join(root, 'public')));

app.get('/', (_req, res) => {
  res.sendFile(path.join(root, 'views', 'index.html'));
});

app.post('/api/shorturl/new', async (req, res) => {
  const original: unknown = req.body?.url;
  if (typeof original !== 'string') {
    res.json({ error: 'invalid URL' });
    return;
  }

  // With a protocol, look up the host; otherwise treat the input as a bare host name
  let lookupUrl: string;
  try {
    lookupUrl = new URL(original).host;
  } catch {
    lookupUrl = original.split(/[?#]/)[0];
  }

  try {
    const { address } = await dns.lookup(lookupUrl);
    if (!address) throw new Error('no address');
  } catch {
    res.json({ error: 'invalid URL' });
    return;
  }

  const count = await Url.countDocuments({});
  const created = await Url.create({
    original_url: original,
    short_url: String(count + 1),
  });
  res.json(created);
});

app.get('/api/shorturl/:shorturl', async (req, res) => {
  const found = await Url.findOne({ short_url: req.params.shorturl });
  if (!found) {
    res.status(404).json({ url: 'Url not found' });
    return;
  }
  res.redirect(found.original_url);
});
