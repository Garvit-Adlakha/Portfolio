import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

const args = process.argv.slice(2);
if (args.includes('--help') || args.includes('-h') || args.length < 2) {
  console.log(`Usage: npm run create:mfe -- <slug> <port>

Example:
  npm run create:mfe -- analytics-lab 5004

Creates a new Vite Module Federation remote under apps/mfes/<slug>
wired with @portfolio/ui and prints the registry/host instructions.`);
  process.exit(args.includes('--help') || args.includes('-h') ? 0 : 1);
}

const [slug, portRaw] = args;
const port = Number(portRaw);

if (!/^[a-z][a-z0-9-]*$/.test(slug)) {
  console.error('Error: <slug> must be lowercase kebab-case starting with a letter (e.g. my-mfe).');
  process.exit(1);
}
if (!Number.isInteger(port) || port < 3000 || port > 65535) {
  console.error('Error: <port> must be a valid integer between 3000 and 65535.');
  process.exit(1);
}

const mfeDir = path.join(rootDir, 'apps', 'mfes', slug);
if (fs.existsSync(mfeDir)) {
  console.error(`Error: apps/mfes/${slug} already exists.`);
  process.exit(1);
}

const remoteName = slug.replace(/-/g, '_');
const envKey = `VITE_MFE_${remoteName.toUpperCase()}_URL`;
const title = slug
  .split('-')
  .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
  .join(' ');

fs.mkdirSync(path.join(mfeDir, 'src'), { recursive: true });

fs.writeFileSync(
  path.join(mfeDir, 'package.json'),
  JSON.stringify(
    {
      name: `@portfolio/mfe-${slug}`,
      version: '1.0.0',
      private: true,
      type: 'module',
      scripts: {
        dev: 'vite',
        build: 'vite build',
        preview: 'vite preview',
        'type-check': 'tsc --noEmit',
      },
      dependencies: {
        '@portfolio/ui': '*',
        'lucide-react': '^0.468.0',
        react: '^18.3.1',
        'react-dom': '^18.3.1',
      },
      devDependencies: {
        '@module-federation/vite': '^1.2.4',
        '@types/react': '^18.3.18',
        '@types/react-dom': '^18.3.5',
        '@vitejs/plugin-react': '^4.3.4',
        vite: '^6.0.5',
      },
    },
    null,
    2
  ) + '\n'
);

fs.writeFileSync(
  path.join(mfeDir, 'tsconfig.json'),
  JSON.stringify(
    {
      extends: '../../../tsconfig.base.json',
      compilerOptions: {
        types: ['vite/client'],
      },
      include: ['src'],
    },
    null,
    2
  ) + '\n'
);

fs.writeFileSync(
  path.join(mfeDir, 'tailwind.config.js'),
  `import uiPreset from '../../../packages/ui/tailwind.preset.js';

/** @type {import('tailwindcss').Config} */
export default {
  presets: [uiPreset],
  content: [
    './index.html',
    './src/**/*.{ts,tsx}',
    '../../../packages/ui/src/**/*.{ts,tsx}',
  ],
  corePlugins: {
    preflight: false,
  },
  plugins: [],
};
`
);

fs.writeFileSync(
  path.join(mfeDir, 'postcss.config.js'),
  `export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
};
`
);

fs.writeFileSync(
  path.join(mfeDir, 'index.html'),
  `<!doctype html>
<html lang="en" class="dark">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="color-scheme" content="dark" />
    <title>${title} MFE (Standalone)</title>
    <style>
      body {
        margin: 0;
        background-color: #09090b;
        color: #f4f4f5;
        font-family: Inter, system-ui, -apple-system, sans-serif;
      }
      * {
        box-sizing: border-box;
      }
    </style>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
`
);

fs.writeFileSync(
  path.join(mfeDir, 'vite.config.ts'),
  `import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { federation } from '@module-federation/vite';

export default defineConfig(({ mode }) => ({
  base:
    mode === 'production'
      ? process.env.VITE_MFE_BASE || '/mfes/${slug}/'
      : 'http://localhost:${port}/',
  plugins: [
    react(),
    federation({
      name: '${remoteName}',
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
    port: ${port},
    strictPort: true,
    origin: 'http://localhost:${port}',
    cors: true,
  },
  preview: {
    port: ${port},
    strictPort: true,
    cors: true,
  },
}));
`
);

fs.writeFileSync(
  path.join(mfeDir, 'src', 'index.css'),
  `@tailwind base;
@tailwind components;
@tailwind utilities;
`
);

fs.writeFileSync(
  path.join(mfeDir, 'src', 'App.tsx'),
  `import React from 'react';
import { Sparkles } from 'lucide-react';
import { AnimatedGradientText, Card, CardContent } from '@portfolio/ui';
import '@portfolio/ui/tokens.css';
import './index.css';

export interface ${remoteName.replace(/(^|_)([a-z])/g, (_, __, c) => c.toUpperCase())}Props {
  embedded?: boolean;
}

export const App: React.FC<{ embedded?: boolean }> = ({ embedded = false }) => {
  return (
    <div className={embedded ? 'space-y-6' : 'mx-auto max-w-6xl space-y-6 p-6 sm:p-8'}>
      <Card>
        <CardContent className="p-6">
          <AnimatedGradientText>
            <Sparkles className="inline h-3 w-3 text-amber-300" /> MFE Remote · ${remoteName}
          </AnimatedGradientText>
          <h2 className="mt-2 text-2xl font-bold text-foreground">${title}</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Side-project micro-frontend running on port ${port}. Edit apps/mfes/${slug}/src/App.tsx to build your experience.
          </p>
        </CardContent>
      </Card>
    </div>
  );
};

export default App;
`
);

fs.writeFileSync(
  path.join(mfeDir, 'src', 'main.tsx'),
  `import React from 'react';
import ReactDOM from 'react-dom/client';
import { App } from './App';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App embedded={false} />
  </React.StrictMode>
);
`
);

console.log(`Created MFE scaffold at apps/mfes/${slug} (port ${port})!

Next steps:
1. Run: npm install
2. Add this entry to MFE_REGISTRY in packages/mfe-registry/src/index.ts:
   {
     id: '${slug}',
     name: '${title}',
     tagline: 'Describe your side project MFE',
     description: 'Detailed summary for the Home launcher card.',
     remoteName: '${remoteName}',
     exposedModule: './App',
     devPort: ${port},
     envKey: '${envKey}',
     tags: ['React 18', 'Federated Remote'],
     accent: 'amber',
   }
3. Declare '${remoteName}/App' in apps/host/src/vite-env.d.ts and add '${slug}' to apps/host/src/federation/remotes.ts.
4. Add --workspace=@portfolio/mfe-${slug} to root package.json dev and build:mfes scripts.
`);
