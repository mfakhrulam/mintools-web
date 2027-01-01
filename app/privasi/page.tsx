import type { Metadata } from 'next';
import { PrivacyPolicyPage } from '@/features/privacy-policy';

export const metadata: Metadata = {
  title: 'Kebijakan Privasi',
  description:
    'Kebijakan privasi mintools: draf invoice Fakturin, Surat Penawaran, Kwitansi, dan CV tersimpan di browser perangkatmu, tanpa akun, tanpa cookie pelacak, tanpa request eksternal.',
};

/** Route tipis: hanya memanggil feature screen. */
export default function PrivacyRoutePage() {
  return <PrivacyPolicyPage />;
}
