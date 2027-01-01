import Link from 'next/link';

export interface LogoProps {
  /** Bila diisi, logo menjadi tautan (next/link). */
  href?: string;
  size?: 'default' | 'small';
  tagline?: string;
}

/** Wordmark mintools: tempelan kuning miring dengan titik magenta. */
export function Logo({ href = '/', size = 'default', tagline = 'Toolbox freelance' }: LogoProps) {
  const className = size === 'small' ? 'logo logo--small' : 'logo';
  const content = (
    <>
      <span className="logo__word">
        mintools<span className="logo__dot">.</span>
      </span>
      {size === 'default' && tagline ? <span className="logo__tag">{tagline}</span> : null}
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
