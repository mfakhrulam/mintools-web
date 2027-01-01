import { isValidISODate, todayISO } from './date';
import {
  DEFAULT_PAYMENT_METHOD,
  MAX_AMOUNT,
  MAX_NOTES,
  MAX_NUMBER,
  MAX_PAYER_NAME,
  MAX_PAYMENT_DETAIL,
  MAX_PLACE,
  MAX_PURPOSE,
  MAX_RECIPIENT_NAME,
  MAX_RECIPIENT_TITLE,
  MAX_REFERENCE,
} from './limits';
import { clamp, roundAmount } from './number';
import { PAYMENT_METHODS, type KwitansiState, type PaymentMethod } from './types';

function asRecord(value: unknown): Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

function text(value: unknown, maxLength: number): string {
  return typeof value === 'string' ? value.slice(0, maxLength) : '';
}

export function isPaymentMethod(value: unknown): value is PaymentMethod {
  return typeof value === 'string' && (PAYMENT_METHODS as readonly string[]).includes(value);
}

/** Jumlah rupiah bulat non-negatif yang aman: dibulatkan, dijepit 0–MAX_AMOUNT. */
export function normalizeAmount(value: unknown): number {
  return clamp(roundAmount(value), 0, MAX_AMOUNT);
}

/** Nomor pertama Kwitansi untuk tahun berjalan: `KW-<tahun>-0001`. */
export function nextKwitansiNumber(now: Date = new Date()): string {
  return `KW-${now.getFullYear()}-0001`;
}

/**
 * Naikkan nomor kwitansi terakhir, mis. `KW-2027-0007` → `KW-2027-0008`.
 * Awalan dan jumlah digit dipertahankan; nomor yang tidak berpola urutan
 * (kosong, "KW-2026", teks bebas) jatuh ke nomor awal tahun berjalan.
 */
export function incrementKwitansiNumber(current: string, now: Date = new Date()): string {
  if (typeof current !== 'string' || !current.trim()) return nextKwitansiNumber(now);
  const match = current.trim().match(/^(.*[-_\s])(\d+)$/);
  if (!match) return nextKwitansiNumber(now);
  const prefix = match[1];
  const digits = match[2];
  // "KW-2026" tanpa nomor urut jangan sampai berubah jadi "KW-2027".
  if (/^(19|20|21)\d{2}$/.test(digits) && !/\d/.test(prefix)) return nextKwitansiNumber(now);
  const next = String(Number(digits) + 1).padStart(digits.length, '0');
  return prefix + next;
}

export function normalizeState(raw: unknown, now: Date = new Date()): KwitansiState {
  const source = asRecord(raw);
  const kwitansi = asRecord(source.kwitansi);
  const receivedDate = isValidISODate(kwitansi.receivedDate)
    ? kwitansi.receivedDate
    : todayISO(now);

  return {
    version: 1,
    sampleMode: Boolean(source.sampleMode),
    kwitansi: {
      number: text(kwitansi.number, MAX_NUMBER) || nextKwitansiNumber(now),
      receivedDate,
    },
    payerName: text(source.payerName, MAX_PAYER_NAME),
    amount: normalizeAmount(source.amount),
    purpose: text(source.purpose, MAX_PURPOSE),
    paymentMethod: isPaymentMethod(source.paymentMethod)
      ? source.paymentMethod
      : DEFAULT_PAYMENT_METHOD,
    paymentDetail: text(source.paymentDetail, MAX_PAYMENT_DETAIL),
    reference: text(source.reference, MAX_REFERENCE),
    place: text(source.place, MAX_PLACE),
    recipientName: text(source.recipientName, MAX_RECIPIENT_NAME),
    recipientTitle: text(source.recipientTitle, MAX_RECIPIENT_TITLE),
    notes: text(source.notes, MAX_NOTES),
  };
}

/** Formulir kosong "Mulai baru": nomor tahun berjalan, tanggal hari ini, tunai. */
export function createEmptyState(now: Date = new Date()): KwitansiState {
  return normalizeState(
    {
      sampleMode: false,
      kwitansi: {
        number: nextKwitansiNumber(now),
        receivedDate: todayISO(now),
      },
      paymentMethod: DEFAULT_PAYMENT_METHOD,
    },
    now,
  );
}

/** Data contoh untuk kunjungan pertama / "Muat contoh". */
export function createSampleState(now: Date = new Date()): KwitansiState {
  return normalizeState(
    {
      sampleMode: true,
      kwitansi: {
        number: nextKwitansiNumber(now),
        receivedDate: todayISO(now),
      },
      payerName: 'PT Nusantara Kopi',
      amount: 2500000,
      purpose: 'Pelunasan jasa pembuatan landing page dan revisi desain',
      paymentMethod: 'Transfer',
      paymentDetail: 'BCA a.n. Raka Pratama · No. ref 2401051234',
      reference: 'INV-2027-0007',
      place: 'Bandung',
      recipientName: 'Raka Pratama',
      recipientTitle: 'Pemilik Studio Raka',
      notes: 'Terima kasih atas pembayaran yang sudah diterima.',
    },
    now,
  );
}

/**
 * Mengembalikan null untuk JSON rusak, bukan objek, atau versi asing
 * (bukan `version: 1`); tidak pernah melempar. Pemanggil lalu jatuh ke contoh.
 */
export function parseStoredState(
  json: string | null | undefined,
  now: Date = new Date(),
): KwitansiState | null {
  if (typeof json !== 'string' || !json.trim()) return null;
  try {
    const data: unknown = JSON.parse(json);
    if (data === null || typeof data !== 'object' || Array.isArray(data)) return null;
    if ((data as Record<string, unknown>).version !== 1) return null;
    return normalizeState(data, now);
  } catch {
    return null;
  }
}
