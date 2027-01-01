/**
 * Helper angka Kwitansi — memakai ulang helper generik di `shared/lib`
 * (format Rupiah Indonesia, angka gaya Indonesia, batas nominal).
 */
export { clamp, toNumber } from '@/shared/lib/number';
export {
  MAX_MONEY,
  formatIDR,
  formatNumberID,
  formatQty,
  nonNegative,
  roundAmount,
} from '@/shared/lib/money';
