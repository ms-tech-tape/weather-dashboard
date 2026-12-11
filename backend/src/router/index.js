import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { os } from '@orpc/server';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const healthProcedure = os.handler(() => ({
  status: 'ok',
  service: 'weather-dashboard-orpc',
  timestamp: new Date().toISOString(),
}));

/**
 * Dynamically builds the unified oRPC router by loading every `*.router.js` module
 * in `src/router/`. Each feature router exports `{ namespace, router }` as default.
 * Keeping auto-registration here ensures feature branches can add new routers
 * independently without merge conflicts.
 */
export async function buildAppRouter() {
  const appRouter = {
    health: healthProcedure,
  };

  const entries = await fs.readdir(__dirname);
  const routerFiles = entries.filter((file) => file.endsWith('.router.js')).sort();

  for (const file of routerFiles) {
    const fileUrl = pathToFileURL(path.join(__dirname, file)).href;
    const mod = await import(fileUrl);
    const feature = mod.default;

    if (feature && feature.namespace && feature.router) {
      appRouter[feature.namespace] = feature.router;
    }
  }

  return appRouter;
}
