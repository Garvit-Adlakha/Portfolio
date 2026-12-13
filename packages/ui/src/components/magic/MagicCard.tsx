import * as React from 'react';
import { cn } from '../../lib/utils';

export interface MagicCardProps extends React.HTMLAttributes<HTMLDivElement> {
  gradientColor?: string;
  gradientSize?: number;
}

export const MagicCard = React.forwardRef<HTMLDivElement, MagicCardProps>(
  (
    {
      className,
      children,
      gradientColor = 'rgba(52, 211, 153, 0.14)',
      gradientSize = 240,
      onPointerMove,
      ...props
    },
    ref
  ) => {
    const innerRef = React.useRef<HTMLDivElement | null>(null);

    const setRefs = (node: HTMLDivElement | null) => {
      innerRef.current = node;
      if (typeof ref === 'function') {
        ref(node);
      } else if (ref) {
        ref.current = node;
      }
    };

    const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
      const el = innerRef.current;
      if (el) {
        const rect = el.getBoundingClientRect();
        el.style.setProperty('--mx', `${e.clientX - rect.left}px`);
        el.style.setProperty('--my', `${e.clientY - rect.top}px`);
      }
      onPointerMove?.(e);
    };

    return (
      <div
        ref={setRefs}
        onPointerMove={handlePointerMove}
        className={cn(
          'group relative overflow-hidden rounded-2xl border border-border/90 bg-card/75 transition-colors hover:border-zinc-700',
          className
        )}
        {...props}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-px rounded-[inherit] opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          style={{
            background: `radial-gradient(${gradientSize}px circle at var(--mx, -200px) var(--my, -200px), ${gradientColor}, transparent 75%)`,
          }}
        />
        <div className="relative z-10 h-full">{children}</div>
      </div>
    );
  }
);
MagicCard.displayName = 'MagicCard';
