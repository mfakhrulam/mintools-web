import type { Metadata } from 'next';
import { KwitansiEditorPage } from '@/features/kwitansi-editor';

export const metadata: Metadata = {
  title: 'Kwitansi Gratis — Buat Kwitansi & Unduh PDF',
  description:
    'Generator kwitansi gratis untuk pekerja lepas, usaha kecil, dan siapa saja yang perlu bukti pembayaran rapi. Terbilang Rupiah otomatis, pratinjau A4 langsung, unduh PDF. Tanpa daftar, data tetap di browser.',
};

/** Route tipis: hanya memanggil feature screen. */
export default function KwitansiRoutePage() {
  return <KwitansiEditorPage />;
}
