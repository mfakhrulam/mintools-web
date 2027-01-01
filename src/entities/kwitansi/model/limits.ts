import { MAX_MONEY } from '@/shared/lib/money';

/** Batas aman agar state lokal Kwitansi tetap waras. */
export const MAX_AMOUNT = MAX_MONEY;
export const MAX_NUMBER = 80;
export const MAX_PAYER_NAME = 120;
export const MAX_PURPOSE = 400;
export const MAX_PAYMENT_DETAIL = 200;
export const MAX_REFERENCE = 80;
export const MAX_PLACE = 80;
export const MAX_RECIPIENT_NAME = 120;
export const MAX_RECIPIENT_TITLE = 80;
export const MAX_NOTES = 600;

/** Metode pembayaran bawaan formulir kosong. */
export const DEFAULT_PAYMENT_METHOD = 'Tunai' as const;
