import * as React from 'react';
import { cn } from '../../lib/utils';

export interface BorderBeamProps {
  className?: string;
  size?: number;
  duration?: number;
  delay?: number;
  colorFrom?: string;
  colorTo?: string;
  radius?: number;
}

export const BorderBeam: React.FC<BorderBeamProps> = ({
  className,
  size = 180,
  duration = 10,
  delay = 0,
  colorFrom = '#34d399',
  colorTo = '#22d3ee',
  radius = 16,
}) => {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'pointer-events-none absolute inset-0 rounded-[inherit] border border-transparent [mask-clip:padding-box,border-box] [mask-composite:intersect] [mask-image:linear-gradient(transparent,transparent),linear-gradient(#000,#000)]',
        className
      )}
    >
      <div
        className="mf-animate-border-beam absolute aspect-square"
        style={
          {
            width: `${size}px`,
            '--beam-duration': `${duration}s`,
            '--beam-delay': `${delay}s`,
            '--beam-radius': `${radius}px`,
            background: `linear-gradient(to left, ${colorFrom}, ${colorTo}, transparent)`,
          } as React.CSSProperties
        }
      />
    </div>
  );
};
