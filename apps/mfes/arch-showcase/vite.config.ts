import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { federation } from '@module-federation/vite';

export default defineConfig(({ mode }) => ({
  base:
    mode === 'production'
      ? process.env.VITE_MFE_BASE || '/mfes/arch-showcase/'
      : 'http://localhost:5003/',
  plugins: [
    react(),
    federation({
      name: 'arch_showcase',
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
    port: 5003,
    strictPort: true,
    origin: 'http://localhost:5003',
    cors: true,
  },
  preview: {
    port: 5003,
    strictPort: true,
    cors: true,
  },
}));
