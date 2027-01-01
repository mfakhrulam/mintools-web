import type { QuotationState } from '@/entities/quotation';

/** Judul dokumen saat cetak → dipakai browser sebagai nama file PDF. */
export function buildQuotationPrintTitle(quotation: QuotationState): string {
  const cleanPart = (value: string) =>
    value
      .trim()
      .replace(/[\\/:*?"<>|\r\n]+/g, '-')
      .replace(/\s+/g, ' ')
      .slice(0, 60)
      .trim();
  const parts = [
    cleanPart(quotation.quotation.number) || 'penawaran',
    cleanPart(quotation.to.name),
  ].filter(Boolean);
  return parts.join(' - ');
}

/**
 * "Unduh PDF" = dialog cetak browser (pilih Simpan sebagai PDF).
 * Judul sementara diganti menjadi `<nomor> - <nama klien>` lalu dikembalikan
 * setelah afterprint (dengan pengaman timeout untuk browser mobile).
 */
export function printQuotation(quotation: QuotationState, target: Window = window): void {
  const doc = target.document;
  const originalTitle = doc.title;
  doc.title = buildQuotationPrintTitle(quotation);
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
