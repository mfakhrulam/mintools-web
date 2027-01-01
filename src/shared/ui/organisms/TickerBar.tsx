import Link from 'next/link';
import { Fragment } from 'react';

export interface TickerBarProps {
  lead: string;
  extras: readonly string[];
  link: { href: string; label: string };
}

/**
 * Strip pengumuman hitam di puncak halaman (role region + label Info).
 * Tepi bawah bergerigi (scallop) digambar lewat pseudo-elemen `after`.
 */
export function TickerBar({ lead, extras, link }: TickerBarProps) {
  return (
    <div
      className='ticker relative z-[55] overflow-hidden bg-foreground py-3 pb-[19px] font-mono text-[.69rem] leading-[1.4] font-semibold tracking-[.07em] text-background uppercase max-sm:py-2.5 max-sm:pb-[17px] max-sm:text-[.58rem] max-sm:tracking-[.05em] max-[400px]:text-[.54rem] after:absolute after:inset-x-0 after:-bottom-px after:h-2.5 after:bg-repeat-x after:content-[""] after:[background-image:radial-gradient(circle_at_50%_100%,var(--color-surface)_0_5.5px,transparent_6px)] after:[background-size:18px_10px]'
      role="region"
      aria-label="Info"
    >
      <div className="container ticker__inner relative z-[1] flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-center max-sm:gap-x-2 max-sm:gap-y-[3px]">
        <span className="ticker__star text-[.82rem] text-zine-yellow" aria-hidden="true">
          ★
        </span>
        <span>{lead}</span>
        {extras.map((extra) => (
          <Fragment key={extra}>
            <span className="ticker__sep ticker__extra text-zine-magenta max-[860px]:hidden" aria-hidden="true">
              /
            </span>
            <span className="ticker__extra max-[860px]:hidden">{extra}</span>
          </Fragment>
        ))}
        <Link
          className="ticker__link ml-1 font-bold whitespace-nowrap text-zine-yellow underline decoration-2 underline-offset-[3px] hover:text-background"
          href={link.href}
        >
          {link.label}
        </Link>
      </div>
    </div>
  );
}
