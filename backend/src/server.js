import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { env } from './config/env.js';
import { createApp } from './app.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function initializeDatabaseIfConfigured() {
  const initDbPath = path.join(__dirname, 'models', 'initDb.js');
  if (!fs.existsSync(initDbPath)) {
    return;
  }

  const { initDb } = await import(pathToFileURL(initDbPath).href);
  await initDb();
}

async function startServer() {
  try {
    await initializeDatabaseIfConfigured();
  } catch (error) {
    console.warn(
      '[Startup] Database initialization warning (PostgreSQL may still be starting or offline):',
      error.message
    );
  }

  const { app, appRouter } = await createApp();

  app.listen(env.port, '0.0.0.0', () => {
    console.log(`Weather Dashboard API running on http://localhost:${env.port}`);
    console.log(`oRPC endpoint mounted at http://localhost:${env.port}/rpc`);
    console.log(`Registered oRPC namespaces: ${Object.keys(appRouter).join(', ')}`);
  });
}

startServer();
