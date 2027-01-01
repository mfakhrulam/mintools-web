import Link from 'next/link';
import { Fragment } from 'react';

export interface TickerBarProps {
  lead: string;
  extras: readonly string[];
  link: { href: string; label: string };
}

/** Strip pengumuman hitam di puncak halaman (role region + label Info). */
export function TickerBar({ lead, extras, link }: TickerBarProps) {
  return (
    <div className="ticker" role="region" aria-label="Info">
      <div className="container ticker__inner">
        <span className="ticker__star" aria-hidden="true">
          ★
        </span>
        <span>{lead}</span>
        {extras.map((extra) => (
          <Fragment key={extra}>
            <span className="ticker__sep ticker__extra" aria-hidden="true">
              /
            </span>
            <span className="ticker__extra">{extra}</span>
          </Fragment>
        ))}
        <Link className="ticker__link" href={link.href}>
          {link.label}
        </Link>
      </div>
    </div>
  );
}
