import type { ReactNode } from 'react';
import { cn } from '@/shared/lib/utils';

export interface TapeLabelProps {
  children: ReactNode;
  className?: string;
}

/**
 * Label "selotip" museum-zine: tempelan kertas dengan dua potong selotip kuning
 * (pseudo-elemen before/after). Pengganti kelas CSS `.tape-label` lama.
 */
export function TapeLabel({ children, className }: TapeLabelProps) {
  return (
    <p
      className={cn(
        'tape-label relative m-0 mb-[30px] inline-flex items-center gap-1.5 rounded-none border-[2.5px] border-foreground bg-card px-[14px] py-[7px] font-mono text-[.67rem] leading-[1.3] font-bold tracking-[.11em] text-foreground uppercase shadow-[4px_4px_0_var(--color-ink)] [transform:rotate(-1.4deg)]',
        "before:absolute before:-top-[9px] before:-left-[15px] before:h-3 before:w-9 before:border-[1.5px] before:border-zine-rule-strong before:bg-primary before:opacity-95 before:content-[''] before:[transform:rotate(-22deg)]",
        "after:absolute after:-top-[9px] after:-right-[15px] after:h-3 after:w-9 after:border-[1.5px] after:border-zine-rule-strong after:bg-primary after:opacity-95 after:content-[''] after:[transform:rotate(20deg)]",
        'max-sm:mb-6 max-sm:px-[11px] max-sm:py-1.5 max-sm:text-[.58rem] max-sm:before:-top-2 max-sm:before:-left-[10px] max-sm:before:h-2.5 max-sm:before:w-7 max-sm:after:-top-2 max-sm:after:-right-[10px] max-sm:after:h-2.5 max-sm:after:w-7',
        className,
      )}
    >
      {children}
    </p>
  );
}
