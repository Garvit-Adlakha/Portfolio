import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ExternalLink, RefreshCw } from 'lucide-react';
import { getMfeById } from '@portfolio/mfe-registry';
import { Badge, Button, Card, CardContent, Separator } from '@portfolio/ui';
import { MfeLoader } from '../components/MfeLoader';

export const MfePage: React.FC = () => {
  const { id = '' } = useParams<{ id: string }>();
  const [reloadToken, setReloadToken] = useState(0);
  const mfe = getMfeById(id);

  if (!mfe) {
    return (
      <Card className="mx-auto max-w-2xl text-center">
        <CardContent className="space-y-4 p-8">
          <h1 className="text-xl font-semibold text-foreground">Micro-Frontend Not Found</h1>
          <p className="text-sm text-muted-foreground">
            No registered MFE matches <code className="font-mono text-foreground">{id}</code>.
          </p>
          <Button asChild>
            <Link to="/">
              <ArrowLeft className="h-4 w-4" />
              Back to AI Assistant
            </Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  const standaloneUrl = import.meta.env.DEV
    ? `http://localhost:${mfe.devPort}`
    : `/mfes/${mfe.id}/`;

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      {/* Breadcrumb Toolbar */}
      <Card>
        <CardContent className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-3">
            <Button asChild variant="outline" size="sm">
              <Link to="/">
                <ArrowLeft className="h-3.5 w-3.5" />
                AI Chat
              </Link>
            </Button>
            <Separator orientation="vertical" className="hidden h-6 sm:block" />
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-sm font-semibold text-foreground">{mfe.name}</h1>
                <Badge variant="secondary" className="rounded-md px-1.5 py-0 font-mono text-[10px]">
                  {mfe.remoteName}
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground">{mfe.tagline}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setReloadToken((t) => t + 1)}
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Remount
            </Button>
            <Button asChild variant="outline" size="sm">
              <a href={standaloneUrl} target="_blank" rel="noopener noreferrer">
                Standalone
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Federated Remote Mount */}
      <MfeLoader mfe={mfe} reloadToken={reloadToken} />
    </div>
  );
};
