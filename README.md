# Garvit Adlakha — Micro-Frontend Portfolio & AI Chat Host

A federated micro-frontend (MFE) portfolio built with **React 18, TypeScript, Tailwind CSS, npm workspaces, and Vite Module Federation (`@module-federation/vite`)**.

> Note: The original 3D portfolio remains preserved on the `main` branch. This `develop` branch houses the Host + MFE architecture.

## Architecture

- **`apps/host` (`:5000`)** — Portfolio shell featuring:
  - **Home (`/`)**: Grounded AI Chat workspace powered by Google Gemini (`/api/chat` SSE streaming) where visitors can ask anything about Garvit, plus a quick-launch dock for all side-project MFEs.
  - **Dynamic MFE Loader (`/mfe/:id`)**: Loads independent remote MFEs at runtime via Module Federation with `ErrorBoundary` + `Suspense` isolation.
- **`apps/mfes/project-explorer` (`:5001`)** — Searchable, filterable showcase of Garvit's projects with architecture details.
- **`apps/mfes/dev-playground` (`:5002`)** — Interactive developer workbench (JSON Studio, JWT Inspector, Regex Lab).
- **`apps/mfes/arch-showcase` (`:5003`)** — Live MFE topology and remote health/latency monitor.
- **`packages/portfolio-data`** — Shared bio, skills, projects, and AI system prompt builder.
- **`packages/mfe-registry`** — Shared MFE metadata and dev/prod remote URL resolver.
- **`api/chat.ts`** — Vercel-compatible serverless SSE endpoint (also mounted in Vite dev middleware).

## Getting Started

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment variables**
   ```bash
   cp .env.example .env
   # Add your GEMINI_API_KEY to .env for live AI chat
   ```

3. **Run Host + all MFEs in development**
   ```bash
   npm run dev
   ```
   - Host: http://localhost:5000
   - Project Explorer MFE: http://localhost:5001
   - Dev Playground MFE: http://localhost:5002
   - Architecture Showcase MFE: http://localhost:5003

4. **Production build & preview**
   ```bash
   npm run build
   npm run preview
   ```

## Adding a New Side-Project MFE

Scaffold a new federated remote under `apps/mfes/<slug>`:

```bash
npm run create:mfe -- my-new-mfe 5004
```

Then register the new entry in `packages/mfe-registry/src/index.ts` and add its remote mapping in `apps/host/vite.config.ts` and `apps/host/src/federation/remotes.ts`.
