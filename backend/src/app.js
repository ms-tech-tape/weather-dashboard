import express from 'express';
import cors from 'cors';
import { RPCHandler } from '@orpc/server/node';
import { CORSPlugin } from '@orpc/server/plugins';
import { env } from './config/env.js';
import { buildAppRouter } from './router/index.js';

/**
 * Creates and configures the Express application with oRPC mounted at `/rpc`.
 * Note: Do NOT register `express.json()` before `/rpc`, because oRPC's Node adapter
 * reads the raw HTTP request stream directly.
 */
export async function createApp() {
  const app = express();
  const appRouter = await buildAppRouter();

  const corsOrigins =
    env.corsOrigin === '*'
      ? '*'
      : env.corsOrigin.split(',').map((origin) => origin.trim());

  app.use(cors({ origin: corsOrigins }));

  app.get('/health', (_req, res) => {
    res.json({
      status: 'ok',
      environment: env.nodeEnv,
      routes: Object.keys(appRouter),
      timestamp: new Date().toISOString(),
    });
  });

  const rpcHandler = new RPCHandler(appRouter, {
    plugins: [
      new CORSPlugin({
        origin: corsOrigins,
        allowMethods: ['GET', 'HEAD', 'PUT', 'POST', 'DELETE', 'PATCH'],
      }),
    ],
  });

  app.use('/rpc', async (req, res, next) => {
    try {
      const { matched } = await rpcHandler.handle(req, res, {
        prefix: '/rpc',
        context: {
          headers: req.headers,
        },
      });

      if (matched) {
        return;
      }

      next();
    } catch (error) {
      next(error);
    }
  });

  app.use((_req, res) => {
    res.status(404).json({ error: 'Route not found' });
  });

  app.use((err, _req, res, _next) => {
    console.error('[Server Error]', err);
    res.status(500).json({ error: 'Internal server error' });
  });

  return { app, appRouter };
}
