import path from 'node:path';
import express from 'express';
import cors from 'cors';
import multer from 'multer';

const root = path.join(import.meta.dirname, '..');
const upload = multer({ dest: path.join(root, 'uploads') });

export const app = express();

app.use(cors());
app.use('/public', express.static(path.join(root, 'public')));

app.get('/', (_req, res) => {
  res.sendFile(path.join(root, 'views', 'index.html'));
});

app.post('/api/fileanalyse', upload.single('upfile'), (req, res) => {
  if (!req.file) {
    res.status(400).json({ error: 'No file uploaded' });
    return;
  }
  res.json({
    name: req.file.originalname,
    type: req.file.mimetype,
    size: req.file.size,
  });
});
