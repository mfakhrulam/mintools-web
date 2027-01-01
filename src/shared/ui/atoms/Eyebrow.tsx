import type { ReactNode } from 'react';

export interface EyebrowProps {
  children: ReactNode;
  /** Bungkus teks dengan stabilo kuning (gaya `.eyebrow__hl`). */
  highlight?: boolean;
  className?: string;
}

/** Kicker kecil di atas judul; titik magenta + teks mono uppercase. */
export function Eyebrow({ children, highlight = false, className }: EyebrowProps) {
  return (
    <p className={['eyebrow', className].filter(Boolean).join(' ')}>
      <span className="eyebrow__dot" aria-hidden="true" />
      <span className={highlight ? 'eyebrow__hl' : undefined}>{children}</span>
    </p>
  );
}
