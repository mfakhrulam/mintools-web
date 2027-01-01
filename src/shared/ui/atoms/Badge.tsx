import type { ReactNode } from 'react';

export type BadgeTone = 'magenta' | 'blue' | 'yellow' | 'green' | 'orange' | 'ink' | 'cream';

export interface BadgeProps {
  tone?: BadgeTone;
  children: ReactNode;
}

/** Label tempelan miring bergaya zine; teks pendek. */
export function Badge({ tone = 'yellow', children }: BadgeProps) {
  return <span className={`badge badge--${tone}`}>{children}</span>;
}
