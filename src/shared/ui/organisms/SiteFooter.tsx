import Link from 'next/link';
import { Logo } from '../atoms';

export interface FooterColumn {
  title: string;
  links: readonly { href: string; label: string }[];
}

export interface SiteFooterProps {
  description: string;
  columns: readonly FooterColumn[];
  legalLeft: string;
  legalRight: string;
}

/** Footer bersama; konten kolom disuplai AppShell (app layer). */
export function SiteFooter({ description, columns, legalLeft, legalRight }: SiteFooterProps) {
  return (
    <footer className="site-footer mt-14 border-t-[3px] border-foreground bg-foreground pt-[54px] pb-[26px] text-background max-sm:mt-10 max-sm:pt-[42px] max-sm:pb-[22px]">
      <div className="container site-footer__grid grid grid-cols-[1.6fr_.7fr_.7fr] gap-10 max-[760px]:grid-cols-[1.3fr_.7fr_.7fr] max-[760px]:gap-7 max-sm:grid-cols-2 max-sm:gap-[26px]">
        <div className="site-footer__brand min-w-0 max-sm:col-span-2">
          <Logo href="/" size="small" />
          <p className="mt-5 max-w-[36ch] text-[.9rem] leading-[1.62] font-medium text-zine-on-dark-muted max-sm:text-[.9rem]">
            {description}
          </p>
        </div>
        {columns.map((column) => (
          <div className="site-footer__col" key={column.title}>
            <h3 className="mb-3.5 font-mono text-[.65rem] leading-[1.4] font-bold tracking-[.14em] text-zine-yellow uppercase">
              {column.title}
            </h3>
            <ul role="list" className="m-0 grid list-none gap-[9px] p-0">
              {column.links.map((link) => (
                <li key={`${link.href}-${link.label}`}>
                  <Link
                    href={link.href}
                    className="text-[.9rem] font-semibold text-background no-underline hover:text-zine-yellow hover:underline hover:underline-offset-[3px]"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="container site-footer__bottom mt-[42px] flex flex-wrap justify-between gap-x-5 gap-y-2 border-t border-zine-on-dark-faint pt-5 font-mono text-[.63rem] leading-[1.6] font-medium tracking-[.025em] text-zine-on-dark-subtle max-sm:mt-[30px] max-sm:flex-col max-sm:gap-1 max-sm:text-[.58rem]">
        <p>{legalLeft}</p>
        <p>{legalRight}</p>
      </div>
    </footer>
  );
}
