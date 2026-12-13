import type { IncomingMessage, ServerResponse } from 'node:http';
import { buildSystemPrompt } from '@portfolio/data';

export interface ChatTurn {
  role: 'user' | 'assistant';
  content: string;
}

interface ValidationResult {
  ok: true;
  messages: ChatTurn[];
}

interface ValidationError {
  ok: false;
  error: string;
}

const MAX_MESSAGES = 50;
const MAX_CONTEXT_TURNS = 12;
const MAX_CONTENT_LENGTH = 2000;
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 20;

const rateLimitStore = new Map<string, number[]>();

export function validateChatRequest(body: unknown): ValidationResult | ValidationError {
  if (!body || typeof body !== 'object') {
    return { ok: false, error: 'Request body must be a JSON object.' };
  }

  const { messages } = body as { messages?: unknown };
  if (!Array.isArray(messages) || messages.length === 0) {
    return { ok: false, error: '`messages` must be a non-empty array.' };
  }

  if (messages.length > MAX_MESSAGES) {
    return { ok: false, error: `Conversation exceeds max length of ${MAX_MESSAGES} messages.` };
  }

  const normalized: ChatTurn[] = [];
  for (const item of messages) {
    if (!item || typeof item !== 'object') {
      return { ok: false, error: 'Each message must be an object with role and content.' };
    }
    const { role, content } = item as { role?: unknown; content?: unknown };
    if (role !== 'user' && role !== 'assistant') {
      return { ok: false, error: 'Message role must be "user" or "assistant".' };
    }
    if (typeof content !== 'string' || content.trim().length === 0) {
      return { ok: false, error: 'Message content must be a non-empty string.' };
    }
    if (content.length > MAX_CONTENT_LENGTH) {
      return {
        ok: false,
        error: `Message content exceeds maximum length of ${MAX_CONTENT_LENGTH} characters.`,
      };
    }
    normalized.push({ role, content: content.trim() });
  }

  return { ok: true, messages: normalized.slice(-MAX_CONTEXT_TURNS) };
}

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const timestamps = (rateLimitStore.get(ip) ?? []).filter(
    (ts) => now - ts < RATE_LIMIT_WINDOW_MS
  );
  if (timestamps.length >= RATE_LIMIT_MAX_REQUESTS) {
    rateLimitStore.set(ip, timestamps);
    return true;
  }
  timestamps.push(now);
  rateLimitStore.set(ip, timestamps);
  return false;
}

function getClientIp(req: IncomingMessage): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim();
  }
  return req.socket?.remoteAddress || 'unknown';
}

function sendJson(res: ServerResponse, status: number, payload: Record<string, unknown>): void {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(payload));
}

async function readJsonBody(req: IncomingMessage & { body?: unknown }): Promise<unknown> {
  if (req.body !== undefined) {
    if (typeof req.body === 'string') {
      return JSON.parse(req.body);
    }
    return req.body;
  }

  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  const raw = Buffer.concat(chunks).toString('utf8').trim();
  if (!raw) {
    return null;
  }
  return JSON.parse(raw);
}

function extractTextFromGeminiEvent(jsonStr: string): string {
  try {
    const parsed = JSON.parse(jsonStr) as {
      candidates?: Array<{
        content?: { parts?: Array<{ text?: string }> };
      }>;
    };
    const parts = parsed.candidates?.[0]?.content?.parts ?? [];
    return parts.map((p) => p.text ?? '').join('');
  } catch {
    return '';
  }
}

export async function streamGeminiChat(
  req: IncomingMessage & { body?: unknown },
  res: ServerResponse,
  env: Record<string, string | undefined>
): Promise<void> {
  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'Method not allowed. Use POST.' });
    return;
  }

  const clientIp = getClientIp(req);
  if (isRateLimited(clientIp)) {
    sendJson(res, 429, {
      error: 'Too many requests. Please wait a minute before asking again.',
      code: 'RATE_LIMITED',
    });
    return;
  }

  let body: unknown;
  try {
    body = await readJsonBody(req);
  } catch {
    sendJson(res, 400, { error: 'Invalid JSON request body.' });
    return;
  }

  const validation = validateChatRequest(body);
  if (!validation.ok) {
    sendJson(res, 400, { error: validation.error, code: 'INVALID_REQUEST' });
    return;
  }

  const apiKey = env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    sendJson(res, 503, {
      error:
        'GEMINI_API_KEY is not configured. Copy .env.example to .env and add your Gemini API key to enable live AI chat.',
      code: 'MISSING_API_KEY',
    });
    return;
  }

  const model = env.GEMINI_MODEL?.trim() || 'gemini-2.5-flash';
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:streamGenerateContent?alt=sse&key=${encodeURIComponent(apiKey)}`;

  const contents = validation.messages.map((m) => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: m.content }],
  }));

  let upstream: Response;
  try {
    upstream = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        system_instruction: {
          parts: [{ text: buildSystemPrompt() }],
        },
        contents,
        generationConfig: {
          temperature: 0.6,
          maxOutputTokens: 1024,
        },
      }),
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Upstream request failed';
    sendJson(res, 502, { error: `Failed to reach Gemini API: ${message}` });
    return;
  }

  if (!upstream.ok || !upstream.body) {
    const errText = await upstream.text().catch(() => 'Unknown upstream error');
    sendJson(res, 502, {
      error: `Gemini API returned status ${upstream.status}: ${errText.slice(0, 300)}`,
      code: 'UPSTREAM_ERROR',
    });
    return;
  }

  res.statusCode = 200;
  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');

  const reader = upstream.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });

      const lines = buffer.split(/\r?\n/);
      buffer = lines.pop() ?? '';

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed.startsWith('data:')) continue;
        const payload = trimmed.slice(5).trim();
        if (!payload || payload === '[DONE]') continue;
        const text = extractTextFromGeminiEvent(payload);
        if (text) {
          res.write(`data: ${JSON.stringify({ text })}\n\n`);
        }
      }
    }

    if (buffer.trim().startsWith('data:')) {
      const payload = buffer.trim().slice(5).trim();
      if (payload && payload !== '[DONE]') {
        const text = extractTextFromGeminiEvent(payload);
        if (text) {
          res.write(`data: ${JSON.stringify({ text })}\n\n`);
        }
      }
    }

    res.write('data: [DONE]\n\n');
    res.end();
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Stream interrupted';
    res.write(`data: ${JSON.stringify({ error: message })}\n\n`);
    res.write('data: [DONE]\n\n');
    res.end();
  }
}

export default async function handler(
  req: IncomingMessage & { body?: unknown },
  res: ServerResponse
): Promise<void> {
  await streamGeminiChat(req, res, process.env);
}
