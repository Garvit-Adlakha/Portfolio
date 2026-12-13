export type MfeAccent = 'emerald' | 'cyan' | 'violet' | 'amber';

export interface MfeDefinition {
  id: string;
  name: string;
  tagline: string;
  description: string;
  remoteName: string;
  exposedModule: string;
  devPort: number;
  envKey: string;
  tags: string[];
  accent: MfeAccent;
}

export const MFE_REGISTRY: MfeDefinition[] = [
  {
    id: 'project-explorer',
    name: 'Project Explorer',
    tagline: 'Interactive filterable catalog & case-study drawer',
    description:
      'Browse Garvit’s full-stack, AI/ML, algorithms, and freelance builds with instant search, category filters, and architecture breakdowns.',
    remoteName: 'project_explorer',
    exposedModule: './App',
    devPort: 5001,
    envKey: 'VITE_MFE_PROJECT_EXPLORER_URL',
    tags: ['React 18', 'Portfolio Data', 'Federated Remote'],
    accent: 'emerald',
  },
  {
    id: 'dev-playground',
    name: 'Dev Playground',
    tagline: 'JSON Studio, JWT Inspector & Regex Lab',
    description:
      'A stateful client-side developer workbench built as an independent side-project MFE with zero backend roundtrips.',
    remoteName: 'dev_playground',
    exposedModule: './App',
    devPort: 5002,
    envKey: 'VITE_MFE_DEV_PLAYGROUND_URL',
    tags: ['Developer Tools', 'Stateful UI', 'Federated Remote'],
    accent: 'cyan',
  },
  {
    id: 'arch-showcase',
    name: 'Architecture Showcase',
    tagline: 'Live Module Federation topology & remote telemetry',
    description:
      'Inspect live remote health, manifest latency, shared React singletons, and how the host orchestrates independent MFEs.',
    remoteName: 'arch_showcase',
    exposedModule: './App',
    devPort: 5003,
    envKey: 'VITE_MFE_ARCH_SHOWCASE_URL',
    tags: ['Module Federation', 'Telemetry', 'System Design'],
    accent: 'violet',
  },
];

export function getMfeById(id: string): MfeDefinition | undefined {
  return MFE_REGISTRY.find((mfe) => mfe.id === id);
}

export function getRemoteEntryUrl(
  mfe: MfeDefinition,
  options: { isProd: boolean; env?: Record<string, string | undefined> }
): string {
  const override = options.env?.[mfe.envKey];
  if (override && override.trim().length > 0) {
    return override.trim();
  }
  if (options.isProd) {
    return `/mfes/${mfe.id}/remoteEntry.js`;
  }
  return `http://localhost:${mfe.devPort}/remoteEntry.js`;
}
