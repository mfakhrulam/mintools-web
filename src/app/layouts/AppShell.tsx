import type { ReactNode } from 'react';
import {
  SiteFooter,
  SiteHeader,
  TickerBar,
  type FooterColumn,
  type NavItem,
} from '@/shared/ui/organisms';

const NAV_ITEMS: readonly NavItem[] = [
  { href: '/#alat', label: 'Alat' },
  { href: '/#cara-kerja', label: 'Cara kerja' },
  { href: '/#faq', label: 'FAQ' },
  { href: '/privasi', label: 'Privasi' },
];

const FOOTER_COLUMNS: readonly FooterColumn[] = [
  {
    title: 'Produk',
    links: [
      { href: '/invoice', label: 'Buka Fakturin' },
      { href: '/penawaran', label: 'Surat Penawaran' },
      { href: '/kwitansi', label: 'Kwitansi' },
      { href: '/cv', label: 'CV' },
      { href: '/#alat', label: 'Koleksi alat' },
      { href: '/privasi', label: 'Kebijakan privasi' },
    ],
  },
  {
    title: 'Lainnya',
    links: [
      { href: '/#cara-kerja', label: 'Cara kerja' },
      { href: '/#prinsip', label: 'Prinsip' },
      { href: '/#faq', label: 'FAQ' },
    ],
  },
];

/**
 * Template / app shell: skip-link, ticker, header, <main>, footer.
 * Semua halaman memakai shell yang sama; konten nav & footer adalah milik app.
 */
export function AppShell({ children }: { children: ReactNode }) {
  const year = new Date().getFullYear();
  return (
    <>
      <a className="skip-link" href="#main">
        Lewati ke konten utama
      </a>
      <TickerBar
        lead="Fakturin Invoice, Surat Penawaran, Kwitansi & CV sudah live"
        extras={['Tanpa daftar', 'Data tetap di browser']}
        link={{ href: '/#alat', label: 'Lihat empat tool →' }}
      />
      <SiteHeader navItems={NAV_ITEMS} cta={{ href: '/invoice', label: 'Bikin invoice' }} />
      <main id="main" tabIndex={-1}>
        {children}
      </main>
      <SiteFooter
        description="Alat bantu rapi di browser untuk siapa saja. Fakturin Invoice, Surat Penawaran, Kwitansi, dan CV—gratis, tanpa daftar, data tetap di browser."
        columns={FOOTER_COLUMNS}
        legalLeft={`© ${year} mintools. Proyek indie yang sedang bertumbuh.`}
        legalRight="Dibuat untuk siapa saja yang perlu beres."
      />
    </>
  );
}
