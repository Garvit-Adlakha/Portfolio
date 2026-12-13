import * as React from 'react';
import { cn } from '../../lib/utils';

export type ShimmerButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement>;

export const ShimmerButton = React.forwardRef<HTMLButtonElement, ShimmerButtonProps>(
  ({ className, children, disabled, ...props }, ref) => (
    <button
      ref={ref}
      disabled={disabled}
      className={cn(
        'group relative inline-flex h-9 items-center justify-center gap-1.5 overflow-hidden rounded-lg bg-primary px-4 text-xs font-semibold text-primary-foreground shadow-[0_0_20px_-4px_hsl(var(--primary)/0.6)] transition-all hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-40',
        className
      )}
      {...props}
    >
      <span
        aria-hidden="true"
        className="mf-animate-shimmer-slide pointer-events-none absolute inset-y-0 left-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/30 to-transparent"
      />
      <span className="relative z-10 inline-flex items-center gap-1.5">{children}</span>
    </button>
  )
);
ShimmerButton.displayName = 'ShimmerButton';
