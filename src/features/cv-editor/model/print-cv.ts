import type { CvState } from '@/entities/cv';

/**
 * Judul dokumen saat cetak → dipakai browser sebagai nama file PDF:
 * `CV — <Nama> — mintools` (tanpa nama: `CV — mintools`).
 */
export function buildCvPrintTitle(cv: CvState): string {
  const cleanPart = (value: string) =>
    value
      .trim()
      .replace(/[\\/:*?"<>|\r\n]+/g, '-')
      .replace(/\s+/g, ' ')
      .slice(0, 60)
      .trim();
  const parts = ['CV', cleanPart(cv.personal.fullName), 'mintools'].filter(Boolean);
  return parts.join(' — ');
}

/**
 * "Unduh PDF" = dialog cetak browser (pilih Simpan sebagai PDF).
 * Judul sementara diganti menjadi `CV — <Nama> — mintools` lalu dikembalikan
 * setelah afterprint (dengan pengaman timeout untuk browser mobile).
 */
export function printCv(cv: CvState, target: Window = window): void {
  const doc = target.document;
  const originalTitle = doc.title;
  doc.title = buildCvPrintTitle(cv);
  let restored = false;
  const restore = () => {
    if (restored) return;
    restored = true;
    doc.title = originalTitle;
  };
  target.addEventListener('afterprint', restore, { once: true });
  try {
    target.print();
  } finally {
    // Sebagian browser mobile tidak memicu afterprint; judul tidak kritis.
    target.setTimeout(restore, 60_000);
  }
}
