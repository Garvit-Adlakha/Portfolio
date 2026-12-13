import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { federation } from '@module-federation/vite';

export default defineConfig(({ mode }) => ({
  base:
    mode === 'production'
      ? process.env.VITE_MFE_BASE || '/mfes/project-explorer/'
      : 'http://localhost:5001/',
  plugins: [
    react(),
    federation({
      name: 'project_explorer',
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
    port: 5001,
    strictPort: true,
    origin: 'http://localhost:5001',
    cors: true,
  },
  preview: {
    port: 5001,
    strictPort: true,
    cors: true,
  },
}));
