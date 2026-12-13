import React, { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Blocks,
  Bot,
  Code2,
  Command,
  Compass,
  ExternalLink,
  Github,
  Linkedin,
  Menu,
  Network,
  Search,
} from 'lucide-react';
import { PROFILE } from '@portfolio/data';
import { getRemoteEntryUrl, MFE_REGISTRY, type MfeDefinition } from '@portfolio/mfe-registry';
import {
  Badge,
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DotPattern,
  Input,
  Separator,
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@portfolio/ui';

const MFE_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  'project-explorer': Compass,
  'dev-playground': Code2,
  'arch-showcase': Network,
};

function useRemoteHealth(): Record<string, 'online' | 'offline' | 'checking'> {
  const [statuses, setStatuses] = useState<Record<string, 'online' | 'offline' | 'checking'>>(() =>
    Object.fromEntries(MFE_REGISTRY.map((m) => [m.id, 'checking']))
  );

  useEffect(() => {
    let active = true;
    const env = import.meta.env as Record<string, string | undefined>;

    const checkAll = async () => {
      const results = await Promise.all(
        MFE_REGISTRY.map(async (mfe) => {
          const url = getRemoteEntryUrl(mfe, { isProd: import.meta.env.PROD, env });
          try {
            const res = await fetch(url, { method: 'HEAD' });
            return [mfe.id, res.ok ? 'online' : 'offline'] as const;
          } catch {
            return [mfe.id, 'offline'] as const;
          }
        })
      );
      if (active) {
        setStatuses(Object.fromEntries(results));
      }
    };

    void checkAll();
    return () => {
      active = false;
    };
  }, []);

  return statuses;
}

const NavItemIcon: React.FC<{ mfe: MfeDefinition }> = ({ mfe }) => {
  const Icon = MFE_ICONS[mfe.id] ?? Blocks;
  return <Icon className="h-4 w-4 shrink-0" />;
};

export const Layout: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [cmdQuery, setCmdQuery] = useState('');
  const navigate = useNavigate();
  const remoteHealth = useRemoteHealth();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdOpen((open) => !open);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const commandItems = useMemo(() => {
    const q = cmdQuery.trim().toLowerCase();
    const items = [
      {
        id: 'home',
        title: 'AI Assistant (Home)',
        subtitle: `Ask anything about ${PROFILE.name}`,
        group: 'Host',
        action: () => navigate('/'),
      },
      ...MFE_REGISTRY.map((mfe) => ({
        id: mfe.id,
        title: mfe.name,
        subtitle: mfe.tagline,
        group: 'Side-Project MFE',
        action: () => navigate(`/mfe/${mfe.id}`),
      })),
      {
        id: 'github',
        title: 'GitHub Profile',
        subtitle: PROFILE.socials.github,
        group: 'External',
        action: () => window.open(PROFILE.socials.github, '_blank', 'noopener,noreferrer'),
      },
      {
        id: 'linkedin',
        title: 'LinkedIn Profile',
        subtitle: PROFILE.socials.linkedin,
        group: 'External',
        action: () => window.open(PROFILE.socials.linkedin, '_blank', 'noopener,noreferrer'),
      },
    ];
    if (!q) return items;
    return items.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q)
    );
  }, [cmdQuery, navigate]);

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between p-4">
      <div className="space-y-5">
        {/* Profile Card */}
        <Link
          to="/"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-3 rounded-xl border border-border/80 bg-card/70 p-3 transition hover:border-zinc-700"
        >
          <img
            src={PROFILE.avatar}
            alt={PROFILE.name}
            className="h-10 w-10 rounded-lg border border-border object-cover"
          />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-foreground">{PROFILE.name}</p>
            <p className="truncate text-xs text-primary">Host Shell · MFE Portfolio</p>
          </div>
        </Link>

        {/* Quick Command Trigger */}
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => {
            setMobileOpen(false);
            setCmdOpen(true);
          }}
          className="w-full justify-between text-xs text-muted-foreground"
        >
          <span className="inline-flex items-center gap-2">
            <Search className="h-3.5 w-3.5" />
            Quick jump...
          </span>
          <kbd className="inline-flex items-center gap-0.5 rounded border border-border bg-background px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
            <Command className="h-2.5 w-2.5" />K
          </kbd>
        </Button>

        {/* Host Section */}
        <div className="space-y-1.5">
          <p className="px-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Host
          </p>
          <NavLink
            to="/"
            end
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium transition ${
                isActive
                  ? 'bg-primary/15 text-primary ring-1 ring-primary/30'
                  : 'text-muted-foreground hover:bg-accent hover:text-foreground'
              }`
            }
          >
            <Bot className="h-4 w-4 shrink-0" />
            <span>AI Assistant</span>
          </NavLink>
        </div>

        {/* Registered MFEs */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between px-2">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Side-Project MFEs
            </p>
            <Badge variant="outline" className="px-1.5 py-0 font-mono text-[10px]">
              {MFE_REGISTRY.length}
            </Badge>
          </div>
          <nav className="space-y-1">
            {MFE_REGISTRY.map((mfe) => {
              const status = remoteHealth[mfe.id];
              return (
                <NavLink
                  key={mfe.id}
                  to={`/mfe/${mfe.id}`}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-sm font-medium transition ${
                      isActive
                        ? 'bg-accent text-foreground ring-1 ring-border'
                        : 'text-muted-foreground hover:bg-accent/60 hover:text-foreground'
                    }`
                  }
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <NavItemIcon mfe={mfe} />
                    <span className="truncate">{mfe.name}</span>
                  </span>

                  <Tooltip>
                    <TooltipTrigger asChild>
                      <span
                        aria-label={`Remote status: ${status}`}
                        className={`h-2 w-2 shrink-0 rounded-full ${
                          status === 'online'
                            ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.75)]'
                            : status === 'offline'
                            ? 'bg-rose-400'
                            : 'animate-pulse bg-zinc-500'
                        }`}
                      />
                    </TooltipTrigger>
                    <TooltipContent side="right">
                      {mfe.remoteName} (:{mfe.devPort}) · {status}
                    </TooltipContent>
                  </Tooltip>
                </NavLink>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Footer */}
      <div className="space-y-3 pt-4">
        <Separator />
        <div className="rounded-xl border border-border/70 bg-card/50 px-3 py-2.5 text-xs text-muted-foreground">
          <p className="font-medium text-foreground">Runtime Federation</p>
          <p className="mt-0.5 text-[11px]">
            Independent Vite remotes mounted seamlessly inside one shell.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button asChild variant="outline" size="sm" className="flex-1 text-xs">
            <a href={PROFILE.socials.github} target="_blank" rel="noopener noreferrer">
              <Github className="h-3.5 w-3.5" />
              GitHub
              <ExternalLink className="h-3 w-3 opacity-60" />
            </a>
          </Button>
          <Button asChild variant="outline" size="sm" className="flex-1 text-xs">
            <a href={PROFILE.socials.linkedin} target="_blank" rel="noopener noreferrer">
              <Linkedin className="h-3.5 w-3.5" />
              LinkedIn
              <ExternalLink className="h-3 w-3 opacity-60" />
            </a>
          </Button>
        </div>
      </div>
    </div>
  );

  return (
    <TooltipProvider delayDuration={200}>
      <div className="relative min-h-screen bg-background text-foreground">
        {/* Ambient Magic UI Dot Background */}
        <DotPattern />
        <div className="pointer-events-none fixed inset-0 overflow-hidden">
          <div className="absolute -top-40 left-1/4 h-96 w-96 rounded-full bg-emerald-500/5 blur-3xl" />
          <div className="absolute bottom-0 right-1/4 h-96 w-96 rounded-full bg-cyan-500/5 blur-3xl" />
        </div>

        {/* Mobile Top Bar */}
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-border/80 bg-background/90 px-4 py-3 backdrop-blur lg:hidden">
          <Link to="/" className="flex items-center gap-2.5">
            <img
              src={PROFILE.avatar}
              alt={PROFILE.name}
              className="h-8 w-8 rounded-lg border border-border object-cover"
            />
            <span className="text-sm font-semibold">{PROFILE.name}</span>
          </Link>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label="Open command palette"
              onClick={() => setCmdOpen(true)}
            >
              <Search className="h-4 w-4" />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label="Open navigation menu"
              onClick={() => setMobileOpen(true)}
            >
              <Menu className="h-4 w-4" />
            </Button>
          </div>
        </header>

        {/* Accessible Radix Sheet Mobile Drawer */}
        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetContent side="left" className="p-0">
            <SheetTitle className="sr-only">Portfolio Navigation</SheetTitle>
            <SheetDescription className="sr-only">
              Navigate between the AI Assistant and federated side-project micro-frontends.
            </SheetDescription>
            {sidebarContent}
          </SheetContent>
        </Sheet>

        {/* Command Palette Dialog (Cmd/Ctrl + K) */}
        <Dialog
          open={cmdOpen}
          onOpenChange={(open) => {
            setCmdOpen(open);
            if (!open) setCmdQuery('');
          }}
        >
          <DialogContent className="max-w-lg p-0 overflow-hidden">
            <DialogHeader className="sr-only">
              <DialogTitle>Quick Navigation</DialogTitle>
              <DialogDescription>Jump to the AI chat or any side-project MFE.</DialogDescription>
            </DialogHeader>
            <div className="flex items-center border-b border-border px-4 py-3">
              <Search className="mr-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                autoFocus
                value={cmdQuery}
                onChange={(e) => setCmdQuery(e.target.value)}
                placeholder="Search AI Assistant, MFEs, or links..."
                className="border-0 bg-transparent px-0 shadow-none focus-visible:ring-0"
              />
            </div>
            <div className="max-h-72 overflow-y-auto p-2">
              {commandItems.length === 0 ? (
                <p className="py-6 text-center text-xs text-muted-foreground">
                  No matching destinations.
                </p>
              ) : (
                <div className="space-y-1">
                  {commandItems.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        item.action();
                        setCmdOpen(false);
                        setCmdQuery('');
                      }}
                      className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left transition hover:bg-accent"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-foreground">{item.title}</p>
                        <p className="truncate text-xs text-muted-foreground">{item.subtitle}</p>
                      </div>
                      <div className="ml-3 flex shrink-0 items-center gap-2">
                        <Badge variant="outline" className="text-[10px]">
                          {item.group}
                        </Badge>
                        <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" />
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </DialogContent>
        </Dialog>

        {/* Desktop Shell */}
        <div className="relative z-10 mx-auto flex min-h-screen max-w-[1440px]">
          <aside className="sticky top-0 hidden h-screen w-72 shrink-0 border-r border-border/80 bg-background/80 backdrop-blur lg:block">
            {sidebarContent}
          </aside>

          <main className="min-w-0 flex-1 px-4 py-6 sm:px-8 sm:py-8">{children}</main>
        </div>
      </div>
    </TooltipProvider>
  );
};
