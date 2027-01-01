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
    <header className="site-header sticky top-0 z-50 border-b-[3px] border-foreground bg-background text-foreground">
      <div className="container site-header__inner flex min-h-[82px] items-center gap-[22px] py-3 max-[900px]:min-h-[70px] max-[900px]:gap-3 max-[900px]:py-2.5">
        <Logo href="/" />
        <nav
          className="site-nav ml-auto flex flex-wrap items-center gap-1 max-[1080px]:gap-0.5 max-[900px]:hidden"
          aria-label="Navigasi utama"
        >
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="nav-link inline-block rounded-none border-2 border-transparent px-2.5 py-[7px] font-sans text-[.74rem] leading-[1.2] font-extrabold tracking-[.07em] text-foreground uppercase no-underline transition-[background-color,box-shadow,transform] duration-[.12s] ease-[ease] hover:-translate-x-px hover:-translate-y-px hover:border-foreground hover:bg-primary hover:text-foreground hover:shadow-[3px_3px_0_var(--color-ink)] max-[1080px]:px-2 max-[1080px]:py-[7px] max-[1080px]:text-[.7rem]"
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="site-header__actions ml-1.5 flex-none max-[900px]:ml-auto">
          <ButtonLink href={cta.href} variant="magenta" size="small">
            {cta.label}
          </ButtonLink>
        </div>
      </div>
    </header>
  );
}
