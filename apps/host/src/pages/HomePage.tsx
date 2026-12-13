import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Blocks, Code2, Compass, Network, Sparkles } from 'lucide-react';
import { PROFILE } from '@portfolio/data';
import { MFE_REGISTRY, type MfeAccent } from '@portfolio/mfe-registry';
import {
  AnimatedGradientText,
  Badge,
  BlurFade,
  Card,
  CardContent,
  MagicCard,
} from '@portfolio/ui';
import { ChatInterface } from '../components/ChatInterface';

const ACCENT_ICON_STYLES: Record<MfeAccent, string> = {
  emerald: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300',
  cyan: 'border-cyan-500/30 bg-cyan-500/10 text-cyan-300',
  violet: 'border-violet-500/30 bg-violet-500/10 text-violet-300',
  amber: 'border-amber-500/30 bg-amber-500/10 text-amber-300',
};

const SPOTLIGHT_COLOR: Record<MfeAccent, string> = {
  emerald: 'rgba(52, 211, 153, 0.14)',
  cyan: 'rgba(34, 211, 238, 0.14)',
  violet: 'rgba(167, 139, 250, 0.14)',
  amber: 'rgba(251, 191, 36, 0.14)',
};

const MFE_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  'project-explorer': Compass,
  'dev-playground': Code2,
  'arch-showcase': Network,
};

export const HomePage: React.FC = () => {
  return (
    <div className="mx-auto max-w-5xl space-y-8">
      {/* Compact Hero */}
      <BlurFade delayMs={0}>
        <Card className="bg-card/55">
          <CardContent className="flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-center">
            <div className="space-y-2">
              <AnimatedGradientText>
                <Sparkles className="inline h-3 w-3 text-emerald-300" /> {PROFILE.availability}
              </AnimatedGradientText>
              <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                {PROFILE.name} — <span className="text-muted-foreground">{PROFILE.role}</span>
              </h1>
              <p className="max-w-2xl text-sm text-muted-foreground">{PROFILE.tagline}</p>
            </div>
          </CardContent>
        </Card>
      </BlurFade>

      {/* Primary Home Feature: AI Chat Workspace */}
      <BlurFade delayMs={70}>
        <section aria-label="AI Portfolio Assistant">
          <ChatInterface />
        </section>
      </BlurFade>

      {/* Side-Project Micro-Frontends Bento Dock */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-foreground">Side-Project Micro-Frontends</h2>
            <p className="text-xs text-muted-foreground">
              Independent Vite Module Federation remotes mounted directly inside this host shell.
            </p>
          </div>
          <Badge variant="outline" className="hidden font-mono sm:inline-flex">
            @module-federation/vite
          </Badge>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {MFE_REGISTRY.map((mfe, index) => {
            const Icon = MFE_ICONS[mfe.id] ?? Blocks;
            return (
              <BlurFade key={mfe.id} delayMs={120 + index * 60}>
                <Link to={`/mfe/${mfe.id}`} className="block h-full">
                  <MagicCard
                    gradientColor={SPOTLIGHT_COLOR[mfe.accent]}
                    className="h-full p-5"
                  >
                    <div className="flex h-full flex-col justify-between">
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <div
                            className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border ${
                              ACCENT_ICON_STYLES[mfe.accent]
                            }`}
                          >
                            <Icon className="h-5 w-5" />
                          </div>
                          <span className="font-mono text-[11px] text-muted-foreground">
                            :{mfe.devPort}
                          </span>
                        </div>
                        <div>
                          <h3 className="text-base font-semibold text-foreground group-hover:text-white">
                            {mfe.name}
                          </h3>
                          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                            {mfe.description}
                          </p>
                        </div>
                      </div>

                      <div className="mt-4 flex items-center justify-between border-t border-border/70 pt-3">
                        <div className="flex flex-wrap gap-1.5">
                          {mfe.tags.slice(0, 2).map((tag) => (
                            <Badge key={tag} variant="secondary" className="px-2 py-0 text-[10px]">
                              {tag}
                            </Badge>
                          ))}
                        </div>
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-primary transition group-hover:translate-x-0.5">
                          Launch
                          <ArrowRight className="h-3.5 w-3.5" />
                        </span>
                      </div>
                    </div>
                  </MagicCard>
                </Link>
              </BlurFade>
            );
          })}
        </div>
      </section>
    </div>
  );
};
