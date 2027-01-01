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
    <footer className="site-footer">
      <div className="container site-footer__grid">
        <div className="site-footer__brand">
          <Logo href="/" size="small" />
          <p>{description}</p>
        </div>
        {columns.map((column) => (
          <div className="site-footer__col" key={column.title}>
            <h3>{column.title}</h3>
            <ul role="list">
              {column.links.map((link) => (
                <li key={`${link.href}-${link.label}`}>
                  <Link href={link.href}>{link.label}</Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="container site-footer__bottom">
        <p>{legalLeft}</p>
        <p>{legalRight}</p>
      </div>
    </footer>
  );
}
