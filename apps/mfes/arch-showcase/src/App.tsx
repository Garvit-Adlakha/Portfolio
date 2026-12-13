import React, { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  Cpu,
  Layers,
  Network,
  RefreshCw,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { getRemoteEntryUrl, MFE_REGISTRY } from '@portfolio/mfe-registry';
import {
  AnimatedGradientText,
  Badge,
  BlurFade,
  BorderBeam,
  Button,
  Card,
  CardContent,
  MagicCard,
  NumberTicker,
} from '@portfolio/ui';
import '@portfolio/ui/tokens.css';
import './index.css';

export interface ArchShowcaseProps {
  embedded?: boolean;
}

interface ProbeResult {
  id: string;
  url: string;
  status: 'online' | 'offline' | 'probing';
  latencyMs: number | null;
  httpStatus?: number;
}

const ARCHITECTURE_PILLARS = [
  {
    title: 'Runtime Module Federation',
    icon: Network,
    summary:
      'Host loads remoteEntry.js dynamically on route navigation instead of bundling side-projects into a monolith.',
    detail: 'Powered by @module-federation/vite with Chrome89 top-level await target.',
  },
  {
    title: 'Shared Singleton Runtime',
    icon: Cpu,
    summary:
      'React and React DOM are shared as singletons so hooks, context, and state never collide across remotes.',
    detail: `Host & remotes share React ${React.version} from one instance.`,
  },
  {
    title: 'Fault & Style Isolation',
    icon: ShieldCheck,
    summary:
      'Each remote mounts inside an ErrorBoundary + Suspense shell and disables Tailwind Preflight when embedded.',
    detail: 'If one remote goes offline, the AI Home & sibling MFEs stay operational.',
  },
  {
    title: 'Zero-Router Remotes',
    icon: Layers,
    summary:
      'Remotes export router-agnostic ./App modules while standalone main.tsx handles isolated preview.',
    detail: 'Allows mounting under /mfe/:id/* without nested BrowserRouter conflicts.',
  },
];

export const App: React.FC<ArchShowcaseProps> = ({ embedded = false }) => {
  const [probes, setProbes] = useState<ProbeResult[]>(() =>
    MFE_REGISTRY.map((m) => ({
      id: m.id,
      url: getRemoteEntryUrl(m, {
        isProd: import.meta.env.PROD,
        env: import.meta.env as Record<string, string | undefined>,
      }),
      status: 'probing',
      latencyMs: null,
    }))
  );
  const [isProbing, setIsProbing] = useState(false);

  const probeRemotes = useCallback(async () => {
    setIsProbing(true);
    const env = import.meta.env as Record<string, string | undefined>;
    const results = await Promise.all(
      MFE_REGISTRY.map(async (mfe): Promise<ProbeResult> => {
        const url = getRemoteEntryUrl(mfe, { isProd: import.meta.env.PROD, env });
        const start = performance.now();
        try {
          const res = await fetch(url, { cache: 'no-store' });
          const latencyMs = Math.round(performance.now() - start);
          return {
            id: mfe.id,
            url,
            status: res.ok ? 'online' : 'offline',
            latencyMs,
            httpStatus: res.status,
          };
        } catch {
          return {
            id: mfe.id,
            url,
            status: 'offline',
            latencyMs: null,
          };
        }
      })
    );
    setProbes(results);
    setIsProbing(false);
  }, []);

  useEffect(() => {
    void probeRemotes();
  }, [probeRemotes]);

  const onlineProbes = probes.filter((p) => p.status === 'online');
  const onlineCount = onlineProbes.length;
  const avgLatency =
    onlineProbes.length > 0
      ? Math.round(
          onlineProbes.reduce((acc, p) => acc + (p.latencyMs ?? 0), 0) / onlineProbes.length
        )
      : 0;

  return (
    <div className={embedded ? 'space-y-6' : 'mx-auto max-w-6xl space-y-6 p-6 sm:p-8'}>
      {/* Header with BorderBeam */}
      <Card className="relative overflow-hidden">
        <BorderBeam size={200} duration={11} colorFrom="#a78bfa" colorTo="#22d3ee" radius={16} />
        <CardContent className="flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-center">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <AnimatedGradientText>
                <Sparkles className="inline h-3 w-3 text-violet-300" /> MFE Remote · arch_showcase
              </AnimatedGradientText>
              {!embedded && <Badge variant="outline">Standalone Mode</Badge>}
            </div>
            <h2 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-foreground">
              <Network className="h-6 w-6 text-violet-400" />
              Architecture & Telemetry
            </h2>
            <p className="text-sm text-muted-foreground">
              Live Module Federation registry probe & runtime topology breakdown.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 self-start sm:self-auto">
            <div className="flex items-center gap-2 rounded-xl border border-border bg-background/80 px-3 py-1.5 text-xs">
              <span className="text-muted-foreground">Online</span>
              <span className="font-mono font-semibold text-emerald-400">
                <NumberTicker value={onlineCount} />/{MFE_REGISTRY.length}
              </span>
              <span className="text-border">|</span>
              <span className="text-muted-foreground">Avg</span>
              <span className="font-mono font-semibold text-violet-300">
                <NumberTicker value={avgLatency} suffix=" ms" />
              </span>
            </div>

            <Button
              type="button"
              size="sm"
              onClick={() => void probeRemotes()}
              disabled={isProbing}
              className="bg-violet-500 text-zinc-950 hover:bg-violet-400"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isProbing ? 'animate-spin' : ''}`} />
              Re-probe Remotes
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Live Remote Table */}
      <Card className="overflow-hidden">
        <div className="flex items-center justify-between border-b border-border px-5 py-3.5">
          <div className="flex items-center gap-2">
            <Activity className="h-4 w-4 text-violet-400" />
            <h3 className="text-sm font-semibold text-foreground">Federated Remote Health</h3>
          </div>
          <Badge variant="outline" className="font-mono">
            React Singleton v{React.version}
          </Badge>
        </div>

        <div className="divide-y divide-border/70">
          {MFE_REGISTRY.map((mfe) => {
            const probe = probes.find((p) => p.id === mfe.id);
            const status = probe?.status ?? 'probing';
            return (
              <div
                key={mfe.id}
                className="flex flex-col justify-between gap-3 px-5 py-4 sm:flex-row sm:items-center"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`h-2.5 w-2.5 rounded-full ${
                        status === 'online'
                          ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.7)]'
                          : status === 'offline'
                          ? 'bg-rose-400'
                          : 'animate-pulse bg-zinc-500'
                      }`}
                    />
                    <span className="text-sm font-semibold text-foreground">{mfe.name}</span>
                    <Badge variant="outline" className="rounded px-1.5 py-0 font-mono text-[10px]">
                      {mfe.remoteName}/{mfe.exposedModule.replace('./', '')}
                    </Badge>
                  </div>
                  <p className="font-mono text-xs text-muted-foreground">{probe?.url}</p>
                </div>

                <div className="flex items-center gap-3 self-end sm:self-auto">
                  {probe?.latencyMs !== null && probe?.latencyMs !== undefined && (
                    <Badge variant="secondary" className="rounded-lg font-mono">
                      {probe.latencyMs} ms
                    </Badge>
                  )}
                  <Badge
                    variant={
                      status === 'online'
                        ? 'success'
                        : status === 'offline'
                        ? 'destructive'
                        : 'outline'
                    }
                    className="font-mono uppercase"
                  >
                    {status}
                  </Badge>
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Architecture Pillars */}
      <div className="grid gap-4 md:grid-cols-2">
        {ARCHITECTURE_PILLARS.map((pillar, index) => {
          const Icon = pillar.icon;
          return (
            <BlurFade key={pillar.title} delayMs={index * 55}>
              <MagicCard gradientColor="rgba(167, 139, 250, 0.14)" className="h-full p-5">
                <div className="space-y-2.5">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-violet-500/30 bg-violet-500/10 text-violet-300">
                      <Icon className="h-4 w-4" />
                    </div>
                    <h3 className="text-sm font-semibold text-foreground">{pillar.title}</h3>
                  </div>
                  <p className="text-xs leading-relaxed text-zinc-300">{pillar.summary}</p>
                  <p className="rounded-lg border border-border/80 bg-background/70 px-3 py-2 font-mono text-[11px] text-muted-foreground">
                    {pillar.detail}
                  </p>
                </div>
              </MagicCard>
            </BlurFade>
          );
        })}
      </div>
    </div>
  );
};

export default App;
