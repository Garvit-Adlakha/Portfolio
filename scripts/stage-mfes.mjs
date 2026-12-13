import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const mfesDir = path.join(rootDir, 'apps', 'mfes');
const hostDistMfesDir = path.join(rootDir, 'apps', 'host', 'dist', 'mfes');

if (!fs.existsSync(path.join(rootDir, 'apps', 'host', 'dist'))) {
  console.error('Error: apps/host/dist not found. Run build:host before stage:mfes.');
  process.exit(1);
}

fs.rmSync(hostDistMfesDir, { recursive: true, force: true });
fs.mkdirSync(hostDistMfesDir, { recursive: true });

const mfeSlugs = fs
  .readdirSync(mfesDir, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name);

if (mfeSlugs.length === 0) {
  console.error('Error: No MFE directories found under apps/mfes.');
  process.exit(1);
}

for (const slug of mfeSlugs) {
  const srcDist = path.join(mfesDir, slug, 'dist');
  if (!fs.existsSync(srcDist)) {
    console.error(`Error: Missing build output for "${slug}" at ${srcDist}. Run build:mfes first.`);
    process.exit(1);
  }
  const destDir = path.join(hostDistMfesDir, slug);
  fs.cpSync(srcDist, destDir, { recursive: true });
  console.log(`Staged MFE "${slug}" -> apps/host/dist/mfes/${slug}`);
}

console.log(`Successfully staged ${mfeSlugs.length} micro-frontend(s) into host dist.`);
