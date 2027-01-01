import type { InvoiceState } from '@/entities/invoice';

/** Judul dokumen saat cetak → dipakai browser sebagai nama file PDF. */
export function buildPrintTitle(invoice: InvoiceState): string {
  const cleanPart = (value: string) =>
    value
      .trim()
      .replace(/[\\/:*?"<>|\r\n]+/g, '-')
      .replace(/\s+/g, ' ')
      .slice(0, 60)
      .trim();
  const parts = [cleanPart(invoice.invoice.number) || 'invoice', cleanPart(invoice.to.name)].filter(
    Boolean,
  );
  return parts.join(' - ');
}

/**
 * "Unduh PDF" = dialog cetak browser (pilih Simpan sebagai PDF).
 * Judul sementara diganti lalu dikembalikan setelah afterprint.
 */
export function printInvoice(invoice: InvoiceState, target: Window = window): void {
  const doc = target.document;
  const originalTitle = doc.title;
  doc.title = buildPrintTitle(invoice);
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
