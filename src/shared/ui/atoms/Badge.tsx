import type { ReactNode } from 'react';
import { Badge as ShadcnBadge } from '@/shared/ui/shadcn/badge';

export type BadgeTone = 'magenta' | 'blue' | 'yellow' | 'green' | 'orange' | 'ink' | 'cream';

export interface BadgeProps {
  tone?: BadgeTone;
  children: ReactNode;
}

/**
 * Label tempelan miring bergaya zine; teks pendek.
 * Membungkus Badge shadcn/ui (Base UI useRender) dengan varian `tone`
 * yang sudah di-theme ulang ke palet museum-zine.
 */
export function Badge({ tone = 'yellow', children }: BadgeProps) {
  return <ShadcnBadge tone={tone}>{children}</ShadcnBadge>;
}
