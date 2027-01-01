import type { Metadata } from 'next';
import { CvEditorPage } from '@/features/cv-editor';

export const metadata: Metadata = {
  title: 'CV Gratis — Buat CV ATS-Friendly & Unduh PDF',
  description:
    'Generator CV gratis untuk pelajar, fresh graduate, dan profesional. Satu kolom, ramah ATS, pratinjau A4 langsung, unduh PDF. Tanpa daftar, data tetap di browser.',
};

/** Route tipis: hanya memanggil feature screen. */
export default function CvRoutePage() {
  return <CvEditorPage />;
}
