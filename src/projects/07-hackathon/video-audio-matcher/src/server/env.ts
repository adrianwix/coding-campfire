import { existsSync } from 'node:fs';

// Load .env from the project folder (the cwd when started via npm scripts).
if (existsSync('.env')) {
  process.loadEnvFile('.env');
}
