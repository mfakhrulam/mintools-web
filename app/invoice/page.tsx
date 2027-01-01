import type { Metadata } from 'next';
import { InvoiceEditorPage } from '@/features/invoice-editor';

export const metadata: Metadata = {
  title: 'Fakturin Invoice — Generator Invoice Gratis',
  description:
    'Generator invoice gratis untuk pekerja lepas, usaha kecil, dan siapa saja yang perlu menagih. Isi form, lihat pratinjau langsung, unduh PDF. Tanpa daftar, data tetap di browser.',
};

/** Route tipis: hanya memanggil feature screen. */
export default function InvoiceRoutePage() {
  return <InvoiceEditorPage />;
}
