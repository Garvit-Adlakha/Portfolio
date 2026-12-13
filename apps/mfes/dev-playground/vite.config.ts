import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { federation } from '@module-federation/vite';

export default defineConfig(({ mode }) => ({
  base:
    mode === 'production'
      ? process.env.VITE_MFE_BASE || '/mfes/dev-playground/'
      : 'http://localhost:5002/',
  plugins: [
    react(),
    federation({
      name: 'dev_playground',
      filename: 'remoteEntry.js',
      manifest: true,
      exposes: {
        './App': './src/App.tsx',
      },
      shared: {
        react: { singleton: true, requiredVersion: '^18.3.1' },
        'react-dom': { singleton: true, requiredVersion: '^18.3.1' },
      },
    }),
  ],
  build: {
    target: 'chrome89',
    outDir: 'dist',
  },
  server: {
    port: 5002,
    strictPort: true,
    origin: 'http://localhost:5002',
    cors: true,
  },
  preview: {
    port: 5002,
    strictPort: true,
    cors: true,
  },
}));
