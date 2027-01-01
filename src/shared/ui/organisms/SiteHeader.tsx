import Link from 'next/link';
import { ButtonLink, Logo } from '../atoms';

export interface NavItem {
  href: string;
  label: string;
}

export interface SiteHeaderProps {
  navItems: readonly NavItem[];
  cta: NavItem;
}

/** Header sticky bersama: logo, nav utama, satu CTA. Data nav dikirim AppShell. */
export function SiteHeader({ navItems, cta }: SiteHeaderProps) {
  return (
    <header className="site-header">
      <div className="container site-header__inner">
        <Logo href="/" />
        <nav className="site-nav" aria-label="Navigasi utama">
          {navItems.map((item) => (
            <Link key={item.href} href={item.href} className="nav-link">
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="site-header__actions">
          <ButtonLink href={cta.href} variant="magenta" size="small">
            {cta.label}
          </ButtonLink>
        </div>
      </div>
    </header>
  );
}
