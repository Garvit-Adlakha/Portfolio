import * as React from 'react';
import { cn } from '../../lib/utils';

export interface AnimatedGradientTextProps extends React.HTMLAttributes<HTMLSpanElement> {
  children: React.ReactNode;
}

export const AnimatedGradientText: React.FC<AnimatedGradientTextProps> = ({
  children,
  className,
  ...props
}) => (
  <span
    className={cn(
      'inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-zinc-900/90 px-3 py-1 text-xs font-medium shadow-sm',
      className
    )}
    {...props}
  >
    <span className="mf-animate-gradient-shift bg-gradient-to-r from-emerald-300 via-cyan-300 to-emerald-300 bg-clip-text text-transparent">
      {children}
    </span>
  </span>
);
