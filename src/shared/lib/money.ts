import { toNumber } from './number';

/** Batas atas nominal uang agar state lokal tetap waras (Rp 1 kuadriliun). */
export const MAX_MONEY = 1e15;

/**
 * Angka non-negatif yang aman untuk nominal uang/kuantitas.
 * Nilai negatif, kosong, atau rusak menjadi 0; nilai besar dijepit ke `max`.
 */
export function nonNegative(value: unknown, max: number = MAX_MONEY): number {
  const n = toNumber(value, 0);
  return n > 0 ? Math.min(n, max) : 0;
}

export function roundAmount(value: unknown): number {
  return Math.round(nonNegative(value));
}

/** Angka gaya Indonesia (pemisah ribuan titik, desimal koma). */
export function formatNumberID(value: unknown, maxFractionDigits = 0): string {
  const n = toNumber(value, 0);
  const sign = n < 0 ? '-' : '';
  const formatted = new Intl.NumberFormat('id-ID', {
    maximumFractionDigits: maxFractionDigits,
  }).format(Math.abs(n));
  return sign + formatted;
}

/** Rupiah penuh: "Rp 3.552.000". Nilai negatif/rusak menjadi "Rp 0". */
export function formatIDR(value: unknown): string {
  return 'Rp ' + formatNumberID(Math.round(nonNegative(value)), 0);
}

export function formatQty(value: unknown): string {
  return formatNumberID(nonNegative(value), 2);
}

export function formatPercent(value: unknown): string {
  return formatNumberID(nonNegative(value), 2);
}
