import React, { Component, Suspense, useState, type ReactNode } from 'react';
import { AlertTriangle, RefreshCw, Terminal } from 'lucide-react';
import { getRemoteEntryUrl, type MfeDefinition } from '@portfolio/mfe-registry';
import { Badge, Button, Card, CardContent, Skeleton } from '@portfolio/ui';
import { REMOTE_COMPONENTS } from '../federation/remotes';

interface BoundaryProps {
  mfe: MfeDefinition;
  onRetry: () => void;
  children: ReactNode;
}

interface BoundaryState {
  hasError: boolean;
  errorMessage: string;
}

class MfeErrorBoundary extends Component<BoundaryProps, BoundaryState> {
  state: BoundaryState = { hasError: false, errorMessage: '' };

  static getDerivedStateFromError(error: Error): BoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'Failed to load federated remote module.',
    };
  }

  render() {
    if (this.state.hasError) {
      const { mfe, onRetry } = this.props;
      const remoteUrl = getRemoteEntryUrl(mfe, {
        isProd: import.meta.env.PROD,
        env: import.meta.env as Record<string, string | undefined>,
      });

      return (
        <Card className="mx-auto max-w-2xl border-rose-500/30 shadow-xl">
          <CardContent className="p-6">
            <div className="flex items-start gap-4">
              <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-rose-400">
                <AlertTriangle className="h-6 w-6" />
              </div>
              <div className="flex-1 space-y-3">
                <div>
                  <h2 className="text-lg font-semibold text-foreground">
                    Remote MFE Unavailable: {mfe.name}
                  </h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    The Host shell stayed isolated and healthy, but this micro-frontend could not be
                    mounted from <code className="font-mono text-foreground">{remoteUrl}</code>.
                  </p>
                </div>
                <div className="rounded-lg border border-border bg-background p-3 font-mono text-xs text-rose-300">
                  {this.state.errorMessage}
                </div>
                <div className="flex items-center gap-2 rounded-lg border border-border bg-background/70 px-3 py-2 text-xs text-muted-foreground">
                  <Terminal className="h-4 w-4 shrink-0 text-primary" />
                  <span>
                    In development, ensure all MFEs are running via{' '}
                    <code className="font-mono text-foreground">npm run dev</code> (port{' '}
                    {mfe.devPort}).
                  </span>
                </div>
                <Button
                  type="button"
                  onClick={() => {
                    this.setState({ hasError: false, errorMessage: '' });
                    onRetry();
                  }}
                >
                  <RefreshCw className="h-4 w-4" />
                  Retry Mounting Remote
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      );
    }

    return this.props.children;
  }
}

const MfeSkeleton: React.FC<{ name: string }> = ({ name }) => (
  <Card>
    <CardContent className="space-y-4 p-6">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <Skeleton className="h-5 w-48" />
          <Skeleton className="h-3 w-72" />
        </div>
        <Badge variant="outline" className="font-mono">
          Loading {name}...
        </Badge>
      </div>
      <div className="grid gap-4 pt-2 md:grid-cols-3">
        {[1, 2, 3].map((n) => (
          <Skeleton key={n} className="h-36 rounded-xl" />
        ))}
      </div>
    </CardContent>
  </Card>
);

export const MfeLoader: React.FC<{ mfe: MfeDefinition; reloadToken?: number }> = ({
  mfe,
  reloadToken = 0,
}) => {
  const [retryCount, setRetryCount] = useState(0);
  const RemoteComponent = REMOTE_COMPONENTS[mfe.id];

  if (!RemoteComponent) {
    return (
      <Card className="border-amber-500/30 bg-amber-500/5">
        <CardContent className="p-6 text-sm text-amber-200">
          No Module Federation mapping found for <code className="font-mono">{mfe.id}</code> in{' '}
          <code className="font-mono">apps/host/src/federation/remotes.ts</code>.
        </CardContent>
      </Card>
    );
  }

  return (
    <MfeErrorBoundary
      key={`${mfe.id}-${retryCount}-${reloadToken}`}
      mfe={mfe}
      onRetry={() => setRetryCount((c) => c + 1)}
    >
      <Suspense fallback={<MfeSkeleton name={mfe.name} />}>
        <div className="mfe-container">
          <RemoteComponent embedded />
        </div>
      </Suspense>
    </MfeErrorBoundary>
  );
};
