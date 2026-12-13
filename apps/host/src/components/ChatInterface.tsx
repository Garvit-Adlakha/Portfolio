import React, { useEffect, useRef, useState } from 'react';
import {
  Bot,
  Check,
  Copy,
  KeyRound,
  RotateCcw,
  Send,
  Sparkles,
  User,
} from 'lucide-react';
import { PROFILE, SUGGESTED_PROMPTS } from '@portfolio/data';
import {
  Badge,
  BorderBeam,
  Button,
  Card,
  ShimmerButton,
  Textarea,
} from '@portfolio/ui';
import { MarkdownRenderer } from './MarkdownRenderer';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

export const ChatInterface: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [errorBanner, setErrorBanner] = useState<{ message: string; isMissingKey?: boolean } | null>(
    null
  );
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const endRef = useRef<HTMLDivElement | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, isStreaming]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId((curr) => (curr === id ? null : curr)), 1600);
    } catch {
      // Clipboard API unavailable
    }
  };

  const handleReset = () => {
    abortRef.current?.abort();
    setMessages([]);
    setErrorBanner(null);
    setIsStreaming(false);
  };

  const sendPrompt = async (promptText: string) => {
    const trimmed = promptText.trim();
    if (!trimmed || isStreaming) return;

    setErrorBanner(null);
    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: trimmed,
    };
    const assistantId = `assistant-${Date.now() + 1}`;
    const nextHistory = [...messages, userMsg];

    setMessages([...nextHistory, { id: assistantId, role: 'assistant', content: '' }]);
    setInput('');
    setIsStreaming(true);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: nextHistory.map(({ role, content }) => ({ role, content })),
        }),
        signal: controller.signal,
      });

      if (!response.ok) {
        const errBody = (await response.json().catch(() => ({}))) as {
          error?: string;
          code?: string;
        };
        setMessages((prev) => prev.filter((m) => m.id !== assistantId));
        setErrorBanner({
          message: errBody.error || `Request failed with status ${response.status}`,
          isMissingKey: errBody.code === 'MISSING_API_KEY',
        });
        setIsStreaming(false);
        return;
      }

      if (!response.body) {
        throw new Error('Empty response stream from /api/chat.');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const lines = buffer.split(/\r?\n/);
        buffer = lines.pop() ?? '';

        for (const line of lines) {
          const clean = line.trim();
          if (!clean.startsWith('data:')) continue;
          const data = clean.slice(5).trim();
          if (data === '[DONE]') continue;
          try {
            const parsed = JSON.parse(data) as { text?: string; error?: string };
            if (parsed.error) {
              setErrorBanner({ message: parsed.error });
            }
            if (parsed.text) {
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === assistantId ? { ...m, content: m.content + parsed.text } : m
                )
              );
            }
          } catch {
            // Skip malformed SSE line
          }
        }
      }
    } catch (err) {
      if ((err as Error).name !== 'AbortError') {
        setMessages((prev) => prev.filter((m) => m.id !== assistantId || m.content.length > 0));
        setErrorBanner({
          message: err instanceof Error ? err.message : 'Unable to connect to AI service.',
        });
      }
    } finally {
      setIsStreaming(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendPrompt(input);
  };

  return (
    <Card className="relative overflow-hidden bg-card/70 shadow-2xl shadow-black/50">
      <BorderBeam size={220} duration={12} colorFrom="#34d399" colorTo="#22d3ee" radius={16} />

      {/* Header */}
      <div className="flex items-center justify-between border-b border-border/80 px-5 py-3.5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-500/30 bg-emerald-500/10 text-emerald-400">
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-semibold text-foreground">Ask Garvit AI</h2>
              <Badge variant="success" className="hidden px-2 py-0 text-[10px] sm:inline-flex">
                SSE Streaming
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground">
              Grounded in {PROFILE.name}’s skills, projects & MFE architecture
            </p>
          </div>
        </div>
        {messages.length > 0 && (
          <Button type="button" variant="outline" size="sm" onClick={handleReset}>
            <RotateCcw className="h-3.5 w-3.5" />
            New Chat
          </Button>
        )}
      </div>

      {/* Conversation Area */}
      <div className="min-h-[340px] max-h-[480px] overflow-y-auto px-5 py-5">
        {messages.length === 0 ? (
          <div className="flex h-full flex-col justify-center space-y-6 py-4">
            <div className="space-y-2 text-center">
              <Badge variant="success" className="mx-auto">
                <Bot className="h-3.5 w-3.5" />
                Interactive Portfolio Assistant
              </Badge>
              <h3 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
                Ask anything about {PROFILE.name}
              </h3>
              <p className="mx-auto max-w-xl text-sm text-muted-foreground">
                Explore engineering experience, full-stack & ML builds, or launch any side-project
                micro-frontend straight from the conversation.
              </p>
            </div>

            <div className="mx-auto flex max-w-2xl flex-wrap justify-center gap-2">
              {SUGGESTED_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => void sendPrompt(prompt)}
                  className="rounded-xl border border-border bg-background/80 px-3.5 py-2 text-left text-xs font-medium text-muted-foreground transition hover:border-primary/40 hover:bg-accent/70 hover:text-foreground"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {messages.map((msg, idx) => {
              const isUser = msg.role === 'user';
              const isLastStreaming =
                isStreaming && idx === messages.length - 1 && msg.role === 'assistant';
              return (
                <div
                  key={msg.id}
                  className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}
                >
                  {!isUser && (
                    <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-emerald-500/30 bg-emerald-500/10 text-emerald-400">
                      <Bot className="h-4 w-4" />
                    </div>
                  )}

                  <div
                    className={`group relative max-w-[85%] rounded-2xl px-4 py-3 ${
                      isUser
                        ? 'bg-primary/15 text-foreground ring-1 ring-primary/30'
                        : 'border border-border/80 bg-background/80 text-foreground'
                    }`}
                  >
                    {isUser ? (
                      <p className="whitespace-pre-wrap text-sm leading-relaxed">{msg.content}</p>
                    ) : msg.content ? (
                      <>
                        <MarkdownRenderer content={msg.content} />
                        {isLastStreaming && (
                          <span className="mt-1 inline-block h-4 w-1.5 animate-pulse rounded-sm bg-primary align-middle" />
                        )}
                      </>
                    ) : (
                      <div className="flex items-center gap-1.5 py-1 text-xs text-muted-foreground">
                        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-primary [animation-delay:-0.3s]" />
                        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-primary [animation-delay:-0.15s]" />
                        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-primary" />
                        <span className="ml-1">Thinking...</span>
                      </div>
                    )}

                    {!isUser && msg.content && !isLastStreaming && (
                      <button
                        type="button"
                        onClick={() => void handleCopy(msg.id, msg.content)}
                        title="Copy answer"
                        className="absolute right-2 top-2 rounded-md border border-border bg-card p-1 text-muted-foreground opacity-0 transition hover:text-foreground group-hover:opacity-100"
                      >
                        {copiedId === msg.id ? (
                          <Check className="h-3.5 w-3.5 text-emerald-400" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                      </button>
                    )}
                  </div>

                  {isUser && (
                    <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border bg-secondary text-secondary-foreground">
                      <User className="h-4 w-4" />
                    </div>
                  )}
                </div>
              );
            })}
            <div ref={endRef} />
          </div>
        )}
      </div>

      {/* Error / Setup Notice */}
      {errorBanner && (
        <div className="mx-5 mb-3 flex items-start gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-200">
          <KeyRound className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
          <div className="space-y-1">
            <p>{errorBanner.message}</p>
            {errorBanner.isMissingKey && (
              <p className="font-mono text-[11px] text-amber-300/80">
                Set GEMINI_API_KEY in .env (local) or Vercel Environment Variables (production).
              </p>
            )}
          </div>
        </div>
      )}

      {/* Composer */}
      <form
        onSubmit={handleSubmit}
        className="border-t border-border/80 bg-background/60 p-3 sm:px-5 sm:py-3.5"
      >
        <div className="flex items-end gap-2 rounded-xl border border-input bg-card/90 p-1.5 focus-within:border-primary/50 focus-within:ring-1 focus-within:ring-ring/30">
          <Textarea
            rows={1}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                void sendPrompt(input);
              }
            }}
            placeholder="Ask about Garvit’s stack, WhisperWire, MentorMatrix, or this MFE setup..."
            className="max-h-32 min-h-[40px] flex-1 resize-none border-0 bg-transparent px-3 py-2 shadow-none focus-visible:ring-0"
          />
          <ShimmerButton type="submit" disabled={!input.trim() || isStreaming} className="shrink-0">
            <Send className="h-3.5 w-3.5" />
            <span>{isStreaming ? 'Streaming' : 'Ask'}</span>
          </ShimmerButton>
        </div>
      </form>
    </Card>
  );
};
