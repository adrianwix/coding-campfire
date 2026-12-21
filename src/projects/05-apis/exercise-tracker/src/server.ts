import { existsSync } from 'node:fs';

if (existsSync('.env')) process.loadEnvFile('.env');

const { app } = await import('./app.js');
const { connectDb } = await import('./db.js');

const port = process.env.PORT ?? 3054;

await connectDb();
app.listen(port, () => {
  console.log(`Your app is listening on port ${port}`);
});
