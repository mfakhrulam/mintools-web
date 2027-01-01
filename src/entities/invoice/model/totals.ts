/**
 * Perhitungan total invoice. Rumus generik (subtotal, diskon sebelum pajak,
 * pajak 0–100%, total) tinggal di `shared/lib/totals` dan dipakai juga oleh
 * Surat Penawaran; public API entity invoice tidak berubah.
 */
export { calcTotals, lineTotal, taxDisplayLabel, type LineLike } from '@/shared/lib/totals';
