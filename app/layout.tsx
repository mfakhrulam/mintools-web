import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import type { ReactNode } from 'react';
import { AppShell } from '@/app/layouts/AppShell';
import { AppProviders } from '@/app/providers/AppProviders';
import '@/app/styles/load-styles';

/* Font self-hosted: file & lisensi OFL ada di src/shared/assets/fonts. */
const archivoBlack = localFont({
  src: '../src/shared/assets/fonts/archivo-black-latin.woff2',
  weight: '400',
  style: 'normal',
  display: 'swap',
  variable: '--font-archivo-black',
});
const permanentMarker = localFont({
  src: '../src/shared/assets/fonts/permanent-marker-latin.woff2',
  weight: '400',
  style: 'normal',
  display: 'swap',
  variable: '--font-permanent-marker',
});
const manrope = localFont({
  src: '../src/shared/assets/fonts/manrope-latin.woff2',
  weight: '400 800',
  style: 'normal',
  display: 'swap',
  variable: '--font-manrope',
});
const jetbrainsMono = localFont({
  src: '../src/shared/assets/fonts/jetbrains-mono-latin.woff2',
  weight: '400 700',
  style: 'normal',
  display: 'swap',
  variable: '--font-jetbrains-mono',
});

export const metadata: Metadata = {
  title: {
    default: 'mintools — Alat bantu rapi di browser',
    template: '%s · mintools',
  },
  description:
    'mintools mengumpulkan alat bantu rapi yang jalan di browser untuk siapa saja—pekerja lepas, usaha kecil, pelajar, fresh graduate, profesional, tim, sampai kebutuhan harian. Fakturin Invoice, Surat Penawaran, Kwitansi, dan CV sudah live: bikin invoice, penawaran, kwitansi, sampai CV satu kolom yang ramah ATS, unduh PDF, tanpa daftar, data tetap di browser.',
  applicationName: 'mintools',
  keywords: ['alat bantu online', 'alat bantu browser', 'alat bantu kerja', 'invoice gratis', 'Fakturin', 'mintools', 'generator invoice', 'surat penawaran', 'penawaran harga', 'generator surat penawaran', 'kwitansi', 'kwitansi gratis', 'generator kwitansi', 'bukti pembayaran', 'terbilang rupiah', 'cv gratis', 'generator cv', 'buat cv', 'cv ats friendly', 'daftar riwayat hidup', 'tanpa daftar'],
  openGraph: {
    title: 'mintools — Alat bantu rapi di browser',
    description:
      'Alat bantu rapi di browser untuk siapa saja. Fakturin Invoice, Surat Penawaran, Kwitansi, dan CV sudah live: bikin invoice, penawaran, kwitansi, sampai CV satu kolom yang ramah ATS, unduh PDF, tanpa daftar. Data tetap di browser.',
    type: 'website',
    locale: 'id_ID',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#FFF5DD',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="id"
      className={`${archivoBlack.variable} ${permanentMarker.variable} ${manrope.variable} ${jetbrainsMono.variable}`}
    >
      <body>
        <AppProviders>
          <AppShell>{children}</AppShell>
        </AppProviders>
      </body>
    </html>
  );
}
