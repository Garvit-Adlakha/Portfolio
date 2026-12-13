import * as React from 'react';
import { cn } from '../../lib/utils';

export interface BlurFadeProps extends React.HTMLAttributes<HTMLDivElement> {
  delayMs?: number;
}

export const BlurFade: React.FC<BlurFadeProps> = ({
  delayMs = 0,
  className,
  style,
  children,
  ...props
}) => (
  <div
    className={cn('mf-animate-blur-fade', className)}
    style={{ '--blur-delay': `${delayMs}ms`, ...style } as React.CSSProperties}
    {...props}
  >
    {children}
  </div>
);
