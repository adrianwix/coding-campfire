import { existsSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import express from 'express';
import cors from 'cors';

if (existsSync('.env')) process.loadEnvFile('.env');

const { connectDb } = await import('./db.js');
const { default: apiRoutes } = await import('./routes/api.js');

export const app = express();

app.use('/public', express.static(process.cwd() + '/public'));

app.use(cors({ origin: '*' })); // For FCC testing purposes only

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Index page (static HTML)
app.route('/').get((_req, res) => {
  res.sendFile(process.cwd() + '/views/index.html');
});

// Routing for API
apiRoutes(app);

// 404 Not Found Middleware
app.use((_req, res) => {
  res.status(404).type('text').send('Not Found');
});

export default app;

// Start the server only when run as the entry point
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await connectDb();
  const port = process.env.PORT ?? 3064;
  app.listen(port, () => {
    console.log('Listening on port ' + port);
  });
}
