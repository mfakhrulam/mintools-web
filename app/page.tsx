import type { Metadata } from 'next';
import { LandingPage } from '@/features/tool-catalog';

export const metadata: Metadata = {
  title: { absolute: 'mintools — Alat bantu rapi di browser' },
  description:
    'mintools mengumpulkan alat bantu rapi yang jalan di browser untuk siapa saja. Fakturin Invoice, Surat Penawaran, Kwitansi, dan CV sudah live: bikin invoice, penawaran, kwitansi, sampai CV ramah ATS, unduh PDF, tanpa daftar.',
};

/** Route tipis: hanya memanggil feature screen. */
export default function HomePage() {
  return <LandingPage />;
}
