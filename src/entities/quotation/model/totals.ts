/**
 * Perhitungan total Surat Penawaran — rumus sama dengan invoice:
 * subtotal per baris, diskon Rp dikurangkan sebelum pajak (tidak melebihi
 * subtotal), pajak 0–100% dari sisa, lalu total.
 */
export { calcTotals, lineTotal, taxDisplayLabel, type LineLike } from '@/shared/lib/totals';
export type { Totals as QuotationTotals } from '@/shared/lib/totals';
