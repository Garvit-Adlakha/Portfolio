import React, { useMemo, useState } from 'react';
import {
  Braces,
  Check,
  Code2,
  Copy,
  KeyRound,
  Minimize2,
  Regex,
  Sparkles,
} from 'lucide-react';
import {
  AnimatedGradientText,
  Badge,
  Button,
  Card,
  CardContent,
  Input,
  NumberTicker,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Textarea,
} from '@portfolio/ui';
import '@portfolio/ui/tokens.css';
import './index.css';

export interface DevPlaygroundProps {
  embedded?: boolean;
}

type ToolTab = 'json' | 'jwt' | 'regex';

const SAMPLE_JSON = JSON.stringify(
  {
    portfolio: 'Garvit Adlakha',
    architecture: 'Vite Module Federation',
    remotes: [
      { id: 'project-explorer', port: 5001 },
      { id: 'dev-playground', port: 5002 },
      { id: 'arch-showcase', port: 5003 },
    ],
    sharedSingletons: ['react', 'react-dom', 'react-router-dom'],
  },
  null,
  2
);

// Harmless RFC 7519 example JWT for local decoding demonstration
const SAMPLE_JWT =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJnYXJ2aXQtYWRsYWtoYSIsInJvbGUiOiJGdWxsIFN0YWNrIERldmVsb3BlciIsIm1mZSI6ImRldl9wbGF5Z3JvdW5kIiwiaWF0IjoxNzM0MDk2MDAwLCJleHAiOjE4OTM0NTYwMDB9.demo-signature-placeholder';

function decodeBase64Url(segment: string): string {
  const padded = segment
    .replace(/-/g, '+')
    .replace(/_/g, '/')
    .padEnd(Math.ceil(segment.length / 4) * 4, '=');
  const binary = atob(padded);
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

const JsonStudio: React.FC = () => {
  const [input, setInput] = useState(SAMPLE_JSON);
  const [compact, setCompact] = useState(false);
  const [copied, setCopied] = useState(false);

  const parsed = useMemo(() => {
    try {
      const value = JSON.parse(input) as unknown;
      const formatted = JSON.stringify(value, null, compact ? 0 : 2);
      const keys =
        typeof value === 'object' && value !== null ? Object.keys(value as object).length : 0;
      return {
        ok: true as const,
        formatted,
        bytes: new Blob([formatted]).size,
        topLevelKeys: keys,
      };
    } catch (err) {
      return {
        ok: false as const,
        error: err instanceof Error ? err.message : 'Invalid JSON',
      };
    }
  }, [input, compact]);

  const handleCopy = async () => {
    if (!parsed.ok) return;
    await navigator.clipboard.writeText(parsed.formatted).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Button type="button" variant="outline" size="sm" onClick={() => setInput(SAMPLE_JSON)}>
            Load Sample
          </Button>
          <Button
            type="button"
            variant={compact ? 'secondary' : 'outline'}
            size="sm"
            onClick={() => setCompact((c) => !c)}
          >
            <Minimize2 className="h-3.5 w-3.5" />
            {compact ? 'Minified' : 'Pretty (2 spaces)'}
          </Button>
        </div>

        {parsed.ok && (
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Badge variant="outline" className="font-mono">
              <NumberTicker value={parsed.topLevelKeys} /> keys
            </Badge>
            <Badge variant="outline" className="font-mono">
              <NumberTicker value={parsed.bytes} suffix=" B" />
            </Badge>
            <Button type="button" variant="outline" size="sm" onClick={() => void handleCopy()}>
              {copied ? (
                <Check className="h-3.5 w-3.5 text-emerald-400" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              {copied ? 'Copied' : 'Copy'}
            </Button>
          </div>
        )}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-muted-foreground">Raw JSON Input</label>
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            spellCheck={false}
            className="h-72 font-mono text-xs"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-medium text-muted-foreground">Validated Output</label>
          {parsed.ok ? (
            <pre className="h-72 overflow-auto rounded-xl border border-border bg-background/80 p-3 font-mono text-xs text-cyan-200">
              {parsed.formatted}
            </pre>
          ) : (
            <div className="flex h-72 items-start rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 font-mono text-xs text-rose-300">
              Syntax Error: {parsed.error}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const JwtInspector: React.FC = () => {
  const [token, setToken] = useState(SAMPLE_JWT);

  const decoded = useMemo(() => {
    const parts = token.trim().split('.');
    if (parts.length < 2 || parts.length > 3) {
      return { ok: false as const, error: 'JWT must have 2 or 3 dot-separated segments.' };
    }
    try {
      const header = JSON.parse(decodeBase64Url(parts[0])) as Record<string, unknown>;
      const payload = JSON.parse(decodeBase64Url(parts[1])) as Record<string, unknown>;
      return {
        ok: true as const,
        header,
        payload,
        signature: parts[2] ?? '',
      };
    } catch {
      return { ok: false as const, error: 'Failed to decode Base64URL JSON segments.' };
    }
  }, [token]);

  const formatEpoch = (val: unknown): string | null => {
    if (typeof val !== 'number') return null;
    return new Date(val * 1000).toUTCString();
  };

  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <label className="text-xs font-medium text-muted-foreground">
            Encoded JWT (decoded strictly in-browser)
          </label>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setToken(SAMPLE_JWT)}
            className="text-cyan-400 hover:text-cyan-300"
          >
            Reset demo token
          </Button>
        </div>
        <Textarea
          value={token}
          onChange={(e) => setToken(e.target.value)}
          rows={3}
          spellCheck={false}
          className="font-mono text-xs"
        />
      </div>

      {decoded.ok ? (
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2 rounded-xl border border-border bg-background/80 p-4">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-rose-400">
              Header (Algorithm & Type)
            </h4>
            <pre className="overflow-auto font-mono text-xs text-zinc-200">
              {JSON.stringify(decoded.header, null, 2)}
            </pre>
          </div>
          <div className="space-y-2 rounded-xl border border-border bg-background/80 p-4">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
              Payload (Claims)
            </h4>
            <pre className="overflow-auto font-mono text-xs text-zinc-200">
              {JSON.stringify(decoded.payload, null, 2)}
            </pre>
            {(decoded.payload.iat !== undefined || decoded.payload.exp !== undefined) && (
              <div className="space-y-1 border-t border-border pt-2 text-[11px] text-muted-foreground">
                {decoded.payload.iat !== undefined && (
                  <p>iat: {formatEpoch(decoded.payload.iat) ?? String(decoded.payload.iat)}</p>
                )}
                {decoded.payload.exp !== undefined && (
                  <p>exp: {formatEpoch(decoded.payload.exp) ?? String(decoded.payload.exp)}</p>
                )}
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-xs text-rose-300">
          {decoded.error}
        </div>
      )}
    </div>
  );
};

const RegexLab: React.FC = () => {
  const [pattern, setPattern] = useState('([a-z]+)-([a-z]+)');
  const [flags, setFlags] = useState('gi');
  const [sample, setSample] = useState(
    'Remotes loaded: project-explorer, dev-playground, arch-showcase.'
  );

  const result = useMemo(() => {
    if (!pattern)
      return { ok: true as const, matches: [] as RegExpMatchArray[], segments: [sample] };
    try {
      const safeFlags = flags.includes('g') ? flags : `${flags}g`;
      const regex = new RegExp(pattern, safeFlags);
      const matches = Array.from(sample.matchAll(regex));

      const segments: Array<{ text: string; matched: boolean }> = [];
      let cursor = 0;
      for (const m of matches) {
        const index = m.index ?? 0;
        const text = m[0];
        if (!text) break;
        if (index > cursor) {
          segments.push({ text: sample.slice(cursor, index), matched: false });
        }
        segments.push({ text, matched: true });
        cursor = index + text.length;
      }
      if (cursor < sample.length) {
        segments.push({ text: sample.slice(cursor), matched: false });
      }

      return { ok: true as const, matches, segments };
    } catch (err) {
      return { ok: false as const, error: err instanceof Error ? err.message : 'Invalid regex' };
    }
  }, [pattern, flags, sample]);

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-4">
        <div className="space-y-1 sm:col-span-3">
          <label className="text-xs font-medium text-muted-foreground">Regular Expression</label>
          <Input
            type="text"
            value={pattern}
            onChange={(e) => setPattern(e.target.value)}
            className="font-mono text-xs text-cyan-300"
          />
        </div>
        <div className="space-y-1">
          <label className="text-xs font-medium text-muted-foreground">Flags</label>
          <Input
            type="text"
            value={flags}
            onChange={(e) => setFlags(e.target.value)}
            placeholder="gim"
            className="font-mono text-xs"
          />
        </div>
      </div>

      <div className="space-y-1">
        <label className="text-xs font-medium text-muted-foreground">Test String</label>
        <Textarea
          value={sample}
          onChange={(e) => setSample(e.target.value)}
          rows={3}
          className="font-mono text-xs"
        />
      </div>

      {result.ok ? (
        <div className="space-y-3">
          <div className="rounded-xl border border-border bg-background/80 p-4">
            <div className="mb-2 flex items-center justify-between text-xs text-muted-foreground">
              <span>Live Highlights</span>
              <Badge variant="info" className="font-mono">
                <NumberTicker value={result.matches.length} /> matches
              </Badge>
            </div>
            <p className="whitespace-pre-wrap font-mono text-xs leading-relaxed text-zinc-200">
              {Array.isArray(result.segments) &&
                result.segments.map((seg, i) =>
                  typeof seg === 'string' ? (
                    <span key={i}>{seg}</span>
                  ) : seg.matched ? (
                    <mark
                      key={i}
                      className="rounded bg-cyan-500/30 px-0.5 text-cyan-100 ring-1 ring-cyan-400/50"
                    >
                      {seg.text}
                    </mark>
                  ) : (
                    <span key={i}>{seg.text}</span>
                  )
                )}
            </p>
          </div>

          {result.matches.length > 0 && (
            <div className="overflow-x-auto rounded-xl border border-border bg-background/80">
              <table className="w-full text-left font-mono text-xs">
                <thead className="border-b border-border text-muted-foreground">
                  <tr>
                    <th className="px-3 py-2">#</th>
                    <th className="px-3 py-2">Full Match</th>
                    <th className="px-3 py-2">Index</th>
                    <th className="px-3 py-2">Capture Groups</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/70 text-foreground">
                  {result.matches.map((m, idx) => (
                    <tr key={idx}>
                      <td className="px-3 py-2 text-muted-foreground">{idx + 1}</td>
                      <td className="px-3 py-2 text-cyan-300">{m[0]}</td>
                      <td className="px-3 py-2">{m.index ?? 0}</td>
                      <td className="px-3 py-2 text-muted-foreground">
                        {m.length > 1 ? JSON.stringify(m.slice(1)) : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-xs text-rose-300">
          {result.error}
        </div>
      )}
    </div>
  );
};

export const App: React.FC<DevPlaygroundProps> = ({ embedded = false }) => {
  const [activeTab, setActiveTab] = useState<ToolTab>('json');

  return (
    <div className={embedded ? 'space-y-6' : 'mx-auto max-w-6xl space-y-6 p-6 sm:p-8'}>
      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as ToolTab)}>
        <Card>
          <CardContent className="flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-center">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <AnimatedGradientText>
                  <Sparkles className="inline h-3 w-3 text-cyan-300" /> MFE Remote · dev_playground
                </AnimatedGradientText>
                {!embedded && <Badge variant="outline">Standalone Mode</Badge>}
              </div>
              <h2 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-foreground">
                <Code2 className="h-6 w-6 text-cyan-400" />
                Dev Playground
              </h2>
              <p className="text-sm text-muted-foreground">
                Stateful developer utilities running inside an isolated federated micro-frontend.
              </p>
            </div>

            <TabsList className="self-start sm:self-auto">
              <TabsTrigger value="json">
                <Braces className="h-3.5 w-3.5" />
                JSON Studio
              </TabsTrigger>
              <TabsTrigger value="jwt">
                <KeyRound className="h-3.5 w-3.5" />
                JWT Inspector
              </TabsTrigger>
              <TabsTrigger value="regex">
                <Regex className="h-3.5 w-3.5" />
                Regex Lab
              </TabsTrigger>
            </TabsList>
          </CardContent>
        </Card>

        <Card className="mt-5">
          <CardContent className="p-5 sm:p-6">
            <TabsContent value="json" className="mt-0">
              <JsonStudio />
            </TabsContent>
            <TabsContent value="jwt" className="mt-0">
              <JwtInspector />
            </TabsContent>
            <TabsContent value="regex" className="mt-0">
              <RegexLab />
            </TabsContent>
          </CardContent>
        </Card>
      </Tabs>
    </div>
  );
};

export default App;
