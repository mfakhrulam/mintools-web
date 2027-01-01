import type { Metadata } from 'next';
import { LandingPage } from '@/features/tool-catalog';

export const metadata: Metadata = {
  title: { absolute: 'mintools — Toolbox rapi untuk freelancer Indonesia' },
  description:
    'mintools mengumpulkan alat bantu rapi untuk freelancer Indonesia. Fakturin Invoice sudah live: bikin invoice gratis, unduh PDF, tanpa daftar.',
};

/** Route tipis: hanya memanggil feature screen. */
export default function HomePage() {
  return <LandingPage />;
}
