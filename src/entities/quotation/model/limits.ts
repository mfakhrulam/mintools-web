import { MAX_MONEY } from '@/shared/lib/money';

/** Batas aman agar state lokal Surat Penawaran tetap waras. */
export const MAX_ITEMS = 60;
export const MAX_AMOUNT = MAX_MONEY;
export const MAX_QTY = 1e6;

/** Masa berlaku bawaan penawaran: 14 hari setelah tanggal terbit. */
export const VALIDITY_DAYS = 14;

/** Pajak bawaan penawaran: PPN 11% (opsi "Tanpa pajak" = 0%). */
export const DEFAULT_TAX_RATE = 11;
export const DEFAULT_TAX_LABEL = 'PPN';
