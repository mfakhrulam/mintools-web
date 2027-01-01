import type { ReactNode } from 'react';
import { cn } from '@/shared/lib/utils';

export interface EyebrowProps {
  children: ReactNode;
  /** Bungkus teks dengan stabilo kuning (gaya `.eyebrow__hl`). */
  highlight?: boolean;
  className?: string;
}

/** Kicker kecil di atas judul; titik magenta + teks mono uppercase. */
export function Eyebrow({ children, highlight = false, className }: EyebrowProps) {
  return (
    <p
      className={cn(
        'eyebrow m-0 mb-[18px] inline-flex flex-wrap items-center gap-[9px] font-mono text-[.7rem] leading-[1.5] font-bold tracking-[.08em] text-foreground uppercase',
        className,
      )}
    >
      <span
        className="eyebrow__dot block size-[10px] flex-none border-2 border-foreground bg-zine-magenta [transform:rotate(45deg)]"
        aria-hidden="true"
      />
      <span
        className={
          highlight
            ? 'eyebrow__hl inline-block border-2 border-foreground bg-primary px-[7px] py-[3px] text-foreground shadow-[2px_2px_0_var(--color-ink)] [transform:rotate(-.7deg)]'
            : undefined
        }
      >
        {children}
      </span>
    </p>
  );
}
