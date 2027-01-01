/**
 * Helper tanggal invoice. Implementasi generik kini tinggal di `shared/lib`
 * dan di-re-export di sini agar impor lama (`@/entities/invoice`) tetap sama.
 */
export { addDaysISO, formatDateID, isValidISODate, todayISO } from '@/shared/lib/date';
