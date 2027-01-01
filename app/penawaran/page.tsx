import type { Metadata } from 'next';
import { QuotationEditorPage } from '@/features/quotation-editor';

export const metadata: Metadata = {
  title: 'Surat Penawaran Gratis — Buat & Unduh PDF',
  description:
    'Generator surat penawaran gratis untuk pekerja lepas, usaha kecil, dan siapa saja yang perlu mengajukan harga. Isi form, lihat pratinjau A4 langsung, unduh PDF. Tanpa daftar, data tetap di browser.',
};

/** Route tipis: hanya memanggil feature screen. */
export default function QuotationRoutePage() {
  return <QuotationEditorPage />;
}
