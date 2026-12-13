import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Sparkles } from 'lucide-react';

interface MarkdownRendererProps {
  content: string;
}

function renderInline(text: string, keyPrefix: string): React.ReactNode[] {
  const tokenRegex = /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g;
  const parts = text.split(tokenRegex);

  return parts.map((part, idx) => {
    const key = `${keyPrefix}-${idx}`;
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={key} className="font-semibold text-zinc-50">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code
          key={key}
          className="rounded bg-zinc-800/90 px-1.5 py-0.5 font-mono text-[0.85em] text-emerald-300"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    const linkMatch = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (linkMatch) {
      const [, label, href] = linkMatch;
      if (href.startsWith('/mfe/')) {
        return (
          <Link
            key={key}
            to={href}
            className="mx-0.5 inline-flex items-center gap-1 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-xs font-medium text-emerald-300 transition hover:border-emerald-400/60 hover:bg-emerald-500/20"
          >
            <Sparkles className="h-3 w-3" />
            {label}
          </Link>
        );
      }
      if (href.startsWith('/')) {
        return (
          <Link key={key} to={href} className="text-emerald-400 underline underline-offset-2 hover:text-emerald-300">
            {label}
          </Link>
        );
      }
      if (/^https?:\/\//i.test(href)) {
        return (
          <a
            key={key}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-0.5 text-cyan-400 underline underline-offset-2 hover:text-cyan-300"
          >
            {label}
            <ArrowUpRight className="h-3 w-3" />
          </a>
        );
      }
      return <span key={key}>{label}</span>;
    }
    return <React.Fragment key={key}>{part}</React.Fragment>;
  });
}

export const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({ content }) => {
  const blocks = content.split(/(```[\s\S]*?```)/g);

  return (
    <div className="space-y-2.5 text-sm leading-relaxed text-zinc-200">
      {blocks.map((block, blockIdx) => {
        if (block.startsWith('```') && block.endsWith('```')) {
          const lines = block.slice(3, -3).split('\n');
          const lang = lines[0]?.trim();
          const code = (lang && /^[a-z0-9_-]+$/i.test(lang) ? lines.slice(1) : lines).join('\n');
          return (
            <pre
              key={`code-${blockIdx}`}
              className="overflow-x-auto rounded-lg border border-zinc-800 bg-zinc-950 p-3 font-mono text-xs text-zinc-200"
            >
              <code>{code.trim()}</code>
            </pre>
          );
        }

        const lines = block.split('\n');
        const elements: React.ReactNode[] = [];
        let listItems: string[] = [];

        const flushList = (keySuffix: number) => {
          if (listItems.length === 0) return;
          elements.push(
            <ul key={`ul-${blockIdx}-${keySuffix}`} className="list-disc space-y-1 pl-5 text-zinc-300">
              {listItems.map((item, itemIdx) => (
                <li key={`li-${blockIdx}-${keySuffix}-${itemIdx}`}>
                  {renderInline(item, `li-${blockIdx}-${keySuffix}-${itemIdx}`)}
                </li>
              ))}
            </ul>
          );
          listItems = [];
        };

        lines.forEach((rawLine, lineIdx) => {
          const line = rawLine.trim();
          if (!line) {
            flushList(lineIdx);
            return;
          }
          if (/^[-*]\s+/.test(line)) {
            listItems.push(line.replace(/^[-*]\s+/, ''));
            return;
          }
          flushList(lineIdx);
          if (line.startsWith('### ')) {
            elements.push(
              <h4 key={`h-${blockIdx}-${lineIdx}`} className="pt-1 text-sm font-semibold text-zinc-100">
                {renderInline(line.slice(4), `h-${blockIdx}-${lineIdx}`)}
              </h4>
            );
            return;
          }
          elements.push(
            <p key={`p-${blockIdx}-${lineIdx}`}>{renderInline(line, `p-${blockIdx}-${lineIdx}`)}</p>
          );
        });

        flushList(lines.length);
        return <React.Fragment key={`blk-${blockIdx}`}>{elements}</React.Fragment>;
      })}
    </div>
  );
};
