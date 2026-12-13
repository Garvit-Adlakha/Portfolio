import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { federation } from '@module-federation/vite';
import { MFE_REGISTRY, getRemoteEntryUrl } from '@portfolio/mfe-registry';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '../..');

function apiChatDevPlugin(env: Record<string, string>): Plugin {
  return {
    name: 'api-chat-dev-middleware',
    configureServer(server) {
      server.middlewares.use('/api/chat', async (req, res, next) => {
        if (!req.url || (req.url !== '/' && !req.url.startsWith('/?'))) {
          return next();
        }
        try {
          const mod = await server.ssrLoadModule(path.resolve(rootDir, 'api/chat.ts'));
          await mod.streamGeminiChat(req, res, { ...process.env, ...env });
        } catch (err) {
          console.error('[api/chat dev middleware error]', err);
          if (!res.headersSent) {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(
              JSON.stringify({
                error: err instanceof Error ? err.message : 'Internal server error',
              })
            );
          }
        }
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, rootDir, '');
  const isProd = mode === 'production';

  const remotes = Object.fromEntries(
    MFE_REGISTRY.map((mfe) => [
      mfe.remoteName,
      {
        type: 'module',
        name: mfe.remoteName,
        entry: getRemoteEntryUrl(mfe, { isProd, env }),
        entryGlobalName: mfe.remoteName,
        shareScope: 'default',
      },
    ])
  );

  return {
    plugins: [
      react(),
      apiChatDevPlugin(env),
      federation({
        name: 'host',
        remotes,
        shared: {
          react: { singleton: true, requiredVersion: '^18.3.1' },
          'react-dom': { singleton: true, requiredVersion: '^18.3.1' },
          'react-router-dom': { singleton: true, requiredVersion: '^6.28.0' },
        },
      }),
    ],
    build: {
      target: 'chrome89',
      outDir: 'dist',
    },
    server: {
      port: 5000,
      strictPort: true,
      cors: true,
    },
    preview: {
      port: 5000,
      strictPort: true,
    },
  };
});
