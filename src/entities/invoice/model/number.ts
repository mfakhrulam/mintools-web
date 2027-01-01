import { clamp, toNumber } from '@/shared/lib/number';
import { MAX_AMOUNT } from './limits';

export { clamp, toNumber };

export function nonNegative(value: unknown): number {
  const n = toNumber(value, 0);
  return n > 0 ? Math.min(n, MAX_AMOUNT) : 0;
}

export function roundAmount(value: unknown): number {
  return Math.round(nonNegative(value));
}

export function formatNumberID(value: unknown, maxFractionDigits = 0): string {
  const n = toNumber(value, 0);
  const sign = n < 0 ? '-' : '';
  const formatted = new Intl.NumberFormat('id-ID', {
    maximumFractionDigits: maxFractionDigits,
  }).format(Math.abs(n));
  return sign + formatted;
}

export function formatIDR(value: unknown): string {
  return 'Rp ' + formatNumberID(Math.round(nonNegative(value)), 0);
}

export function formatQty(value: unknown): string {
  return formatNumberID(nonNegative(value), 2);
}

export function formatPercent(value: unknown): string {
  return formatNumberID(nonNegative(value), 2);
}
