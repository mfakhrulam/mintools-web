/**
 * Helper angka invoice. Implementasi generik kini tinggal di `shared/lib`
 * dan di-re-export di sini agar impor lama (`@/entities/invoice`) tetap sama.
 */
export { clamp, toNumber } from '@/shared/lib/number';
export {
  formatIDR,
  formatNumberID,
  formatPercent,
  formatQty,
  nonNegative,
  roundAmount,
} from '@/shared/lib/money';
