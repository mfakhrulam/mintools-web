import Link from 'next/link';
import { cn } from '@/shared/lib/utils';

export interface LogoProps {
  /** Bila diisi, logo menjadi tautan (next/link). */
  href?: string;
  size?: 'default' | 'small';
  tagline?: string;
}

const LOGO_BASE =
  'logo group inline-flex flex-none flex-col items-start rounded-none border-[3px] border-foreground bg-primary px-[14px] pt-2 pb-[7px] text-foreground no-underline shadow-[4px_4px_0_var(--color-ink)] [transform:rotate(-1.6deg)] transition-[transform,box-shadow] duration-150 ease-[ease] hover:text-foreground hover:shadow-[6px_6px_0_var(--color-ink)] hover:[transform:rotate(-1.6deg)_translate(-2px,-2px)] max-[900px]:px-[11px] max-[900px]:pt-[6px] max-[900px]:pb-[5px] max-[900px]:shadow-[3px_3px_0_var(--color-ink)] max-[400px]:px-[9px] max-[400px]:pt-[5px] max-[400px]:pb-1';

const LOGO_SMALL =
  'logo--small px-[10px] pt-[6px] pb-[5px] shadow-[3px_3px_0_var(--color-accent-magenta)] [transform:rotate(-1.2deg)] hover:shadow-[5px_5px_0_var(--color-accent-magenta)] hover:[transform:rotate(-1.2deg)_translate(-1px,-1px)]';

/** Wordmark mintools: tempelan kuning miring dengan titik magenta. */
export function Logo({ href = '/', size = 'default', tagline = 'Toolbox freelance' }: LogoProps) {
  const small = size === 'small';
  const className = cn(LOGO_BASE, small && LOGO_SMALL);
  const content = (
    <>
      <span
        className={cn(
          'logo__word font-heading leading-[.95] tracking-[-.01em] whitespace-nowrap normal-case',
          small
            ? 'text-[1.05rem]'
            : 'text-[1.34rem] max-[900px]:text-[1.14rem] max-[400px]:text-[1.04rem]',
        )}
      >
        mintools<span className="logo__dot text-zine-magenta">.</span>
      </span>
      {!small && tagline ? (
        <span className="logo__tag mt-1 font-mono text-[.5rem] leading-[1.2] font-bold tracking-[.15em] uppercase max-[900px]:mt-[3px] max-[900px]:text-[.43rem] max-[900px]:tracking-[.12em]">
          {tagline}
        </span>
      ) : null}
    </>
  );

  if (!href) {
    return (
      <span className={className} aria-label="mintools">
        {content}
      </span>
    );
  }

  return (
    <Link href={href} className={className} aria-label="mintools — beranda">
      {content}
    </Link>
  );
}
