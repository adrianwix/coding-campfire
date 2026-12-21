import { existsSync } from 'node:fs';
import { app } from './app.js';

if (existsSync('.env')) process.loadEnvFile('.env');

const port = process.env.PORT ?? 3055;

app.listen(port, () => {
  console.log(`Your app is listening on port ${port}`);
});
