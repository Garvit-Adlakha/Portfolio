import * as React from 'react';
import { cn } from '../../lib/utils';

export interface DotPatternProps extends React.SVGProps<SVGSVGElement> {
  width?: number;
  height?: number;
  cr?: number;
}

export const DotPattern: React.FC<DotPatternProps> = ({
  width = 20,
  height = 20,
  cr = 1,
  className,
  ...props
}) => {
  const patternId = React.useId();
  return (
    <svg
      aria-hidden="true"
      className={cn(
        'pointer-events-none fixed inset-0 h-full w-full fill-zinc-600/35 [mask-image:radial-gradient(ellipse_at_top,white_20%,transparent_75%)]',
        className
      )}
      {...props}
    >
      <defs>
        <pattern
          id={patternId}
          width={width}
          height={height}
          patternUnits="userSpaceOnUse"
          patternContentUnits="userSpaceOnUse"
        >
          <circle cx={width / 2} cy={height / 2} r={cr} />
        </pattern>
      </defs>
      <rect width="100%" height="100%" strokeWidth={0} fill={`url(#${patternId})`} />
    </svg>
  );
};
