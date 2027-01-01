import { addDaysISO, isValidISODate, todayISO } from './date';
import {
  DEFAULT_TAX_LABEL,
  DEFAULT_TAX_RATE,
  MAX_AMOUNT,
  MAX_ITEMS,
  MAX_QTY,
  VALIDITY_DAYS,
} from './limits';
import { clamp, nonNegative } from './number';
import type { QuotationItem, QuotationParty, QuotationState } from './types';

/** Syarat & ketentuan bawaan yang masuk akal untuk penawaran jasa. */
export const DEFAULT_TERMS = [
  'Harga berlaku sampai tanggal yang tertera pada surat penawaran ini.',
  'Pembayaran: DP 50% setelah penawaran disetujui, pelunasan 50% setelah pekerjaan selesai.',
  'Harga di luar lingkup pekerjaan yang tidak tercantum dalam penawaran ini.',
].join('\n');

let idCounter = 0;

export function makeId(): string {
  idCounter += 1;
  return `item-${Date.now().toString(36)}-${idCounter.toString(36)}`;
}

export function newItem(overrides: Partial<QuotationItem> = {}): QuotationItem {
  const item: QuotationItem = { id: makeId(), description: '', qty: 1, unitPrice: 0 };
  if (typeof overrides.id === 'string' && overrides.id) item.id = overrides.id;
  if (typeof overrides.description === 'string') item.description = overrides.description;
  if (overrides.qty !== undefined) item.qty = overrides.qty;
  if (overrides.unitPrice !== undefined) item.unitPrice = overrides.unitPrice;
  return item;
}

function asRecord(value: unknown): Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

function text(value: unknown, maxLength = 300): string {
  return typeof value === 'string' ? value.slice(0, maxLength) : '';
}

function normalizeParty(raw: unknown): QuotationParty {
  const source = asRecord(raw);
  return {
    name: text(source.name, 120),
    email: text(source.email, 160),
    phone: text(source.phone, 60),
    address: text(source.address, 400),
  };
}

export function normalizeItems(rawItems: unknown): QuotationItem[] {
  const sourceList = Array.isArray(rawItems) ? rawItems.slice(0, MAX_ITEMS) : [];
  const usedIds = new Set<string>();
  const items = sourceList.map((rawItem) => {
    const item = asRecord(rawItem);
    const id =
      typeof item.id === 'string' && /^[A-Za-z0-9_-]{1,64}$/.test(item.id) && !usedIds.has(item.id)
        ? item.id
        : makeId();
    usedIds.add(id);
    return {
      id,
      description: text(item.description, 300),
      qty: clamp(nonNegative(item.qty == null ? 1 : item.qty), 0, MAX_QTY),
      unitPrice: clamp(nonNegative(item.unitPrice), 0, MAX_AMOUNT),
    };
  });
  if (items.length === 0) items.push(newItem());
  return items;
}

/** Nomor pertama Surat Penawaran untuk tahun berjalan: `SP-<tahun>-0001`. */
export function nextQuotationNumber(now: Date = new Date()): string {
  return `SP-${now.getFullYear()}-0001`;
}

/**
 * Naikkan nomor penawaran terakhir, mis. `SP-2027-0007` → `SP-2027-0008`.
 * Awalan dan jumlah digit dipertahankan; nomor yang tidak berpola urutan
 * (kosong, "SP-2026", teks bebas) jatuh ke nomor awal tahun berjalan.
 */
export function incrementQuotationNumber(current: string, now: Date = new Date()): string {
  if (typeof current !== 'string' || !current.trim()) return nextQuotationNumber(now);
  const match = current.trim().match(/^(.*[-_\s])(\d+)$/);
  if (!match) return nextQuotationNumber(now);
  const prefix = match[1];
  const digits = match[2];
  // "SP-2026" tanpa nomor urut jangan sampai berubah jadi "SP-2027".
  if (/^(19|20|21)\d{2}$/.test(digits) && !/\d/.test(prefix)) return nextQuotationNumber(now);
  const next = String(Number(digits) + 1).padStart(digits.length, '0');
  return prefix + next;
}

export function normalizeState(raw: unknown, now: Date = new Date()): QuotationState {
  const source = asRecord(raw);
  const quotation = asRecord(source.quotation);
  const issueDate = isValidISODate(quotation.issueDate) ? quotation.issueDate : todayISO(now);
  const validUntil = isValidISODate(quotation.validUntil)
    ? quotation.validUntil
    : addDaysISO(issueDate, VALIDITY_DAYS);

  return {
    version: 1,
    sampleMode: Boolean(source.sampleMode),
    quotation: {
      number: text(quotation.number, 80) || nextQuotationNumber(now),
      issueDate,
      validUntil,
    },
    from: normalizeParty(source.from),
    to: normalizeParty(source.to),
    items: normalizeItems(source.items),
    discount: clamp(nonNegative(source.discount), 0, MAX_AMOUNT),
    taxLabel: text(source.taxLabel, 30) || DEFAULT_TAX_LABEL,
    taxRate: clamp(nonNegative(source.taxRate), 0, 100),
    terms: text(source.terms, 2000),
    notes: text(source.notes, 1500),
  };
}

/** Formulir kosong "Mulai baru": satu item kosong, PPN 11%, syarat bawaan. */
export function createEmptyState(now: Date = new Date()): QuotationState {
  const issueDate = todayISO(now);
  return normalizeState(
    {
      sampleMode: false,
      quotation: {
        number: nextQuotationNumber(now),
        issueDate,
        validUntil: addDaysISO(issueDate, VALIDITY_DAYS),
      },
      items: [newItem()],
      taxLabel: DEFAULT_TAX_LABEL,
      taxRate: DEFAULT_TAX_RATE,
      terms: DEFAULT_TERMS,
      notes: '',
    },
    now,
  );
}

/** Data contoh untuk kunjungan pertama / "Muat contoh". */
export function createSampleState(now: Date = new Date()): QuotationState {
  const issueDate = todayISO(now);
  return normalizeState(
    {
      sampleMode: true,
      quotation: {
        number: nextQuotationNumber(now),
        issueDate,
        validUntil: addDaysISO(issueDate, VALIDITY_DAYS),
      },
      from: {
        name: 'Raka Pratama',
        email: 'halo@rakapratama.id',
        phone: '+62 812-3456-7890',
        address: 'Jl. Melati No. 12, Bandung',
      },
      to: {
        name: 'PT Nusantara Kopi',
        email: 'finance@nusantarakopi.co.id',
        phone: '+62 21-555-0123',
        address: 'Jl. Sudirman No. 45, Jakarta Selatan',
      },
      items: [
        { description: 'Jasa pembuatan landing page', qty: 1, unitPrice: 2500000 },
        { description: 'Revisi desain tambahan', qty: 2, unitPrice: 350000 },
      ],
      discount: 0,
      taxLabel: DEFAULT_TAX_LABEL,
      taxRate: DEFAULT_TAX_RATE,
      terms: DEFAULT_TERMS,
      notes:
        'Terima kasih atas kesempatan untuk mengajukan penawaran ini. Kami siap berdiskusi bila ada pertanyaan.',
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
): QuotationState | null {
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
