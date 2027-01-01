import { clamp, toNumber } from './number';
import { formatPercent, nonNegative } from './money';

export interface LineLike {
  qty?: unknown;
  unitPrice?: unknown;
}

/** Ringkasan angka satu dokumen (invoice, penawaran, dst.). */
export interface Totals {
  subtotal: number;
  discount: number;
  taxable: number;
  taxRate: number;
  taxAmount: number;
  total: number;
}

/** Total satu baris, dibulatkan ke rupiah penuh. */
export function lineTotal(item: LineLike | null | undefined): number {
  if (!item) return 0;
  return Math.round(nonNegative(item.qty) * nonNegative(item.unitPrice));
}

/**
 * Subtotal = jumlah semua baris.
 * Diskon (Rp) dikurangkan lebih dulu dan tidak bisa melebihi subtotal,
 * baru pajak dihitung dari sisa (taxable).
 */
export function calcTotals(
  items: readonly LineLike[] | null | undefined,
  discount: unknown,
  taxRate: unknown,
): Totals {
  const list = Array.isArray(items) ? items : [];
  let subtotal = 0;
  for (const item of list) subtotal += lineTotal(item);
  const discountValue = Math.min(Math.round(nonNegative(discount)), subtotal);
  const taxable = subtotal - discountValue;
  const rate = clamp(nonNegative(taxRate), 0, 100);
  const taxAmount = Math.round((taxable * rate) / 100);
  return {
    subtotal,
    discount: discountValue,
    taxable,
    taxRate: rate,
    taxAmount,
    total: taxable + taxAmount,
  };
}

/** Label tampilan pajak, mis. "PPN 11%"; mengembalikan "Pajak" bila kosong. */
export function taxDisplayLabel(taxLabel: string, taxRate: unknown): string {
  const label = taxLabel.trim() || 'Pajak';
  const rate = clamp(toNumber(taxRate, 0), 0, 100);
  if (rate <= 0) return label;
  return `${label} ${formatPercent(rate)}%`;
}
