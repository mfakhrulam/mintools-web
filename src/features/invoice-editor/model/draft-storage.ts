import { createSampleState, parseStoredState, type InvoiceState } from '@/entities/invoice';

/** Kunci draf baru (v2). Semua penyimpanan dilakukan di browser pengguna. */
export const DRAFT_STORAGE_KEY = 'fakturin.invoice.draft.v2';
/** Kunci prototipe lama; dibaca sekali untuk migrasi otomatis, tidak dihapus. */
export const LEGACY_STORAGE_KEYS = ['fakturin.invoice.v1'] as const;
export const READ_STORAGE_KEYS = [DRAFT_STORAGE_KEY, ...LEGACY_STORAGE_KEYS] as const;

export type DraftSource = 'draft' | 'legacy' | 'sample';

/** Subset localStorage yang dibutuhkan; memudahkan pengujian dengan memori palsu. */
export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export interface InitialDraft {
  state: InvoiceState;
  source: DraftSource;
}

/**
 * Baca draf v2; bila belum ada/rusak, coba kunci lama v1. Data lama
 * dinormalisasi dengan aturan yang sama seperti state baru.
 */
export function readDraft(storage: StorageLike, now: Date = new Date()): InitialDraft | null {
  for (const key of READ_STORAGE_KEYS) {
    let raw: string | null;
    try {
      raw = storage.getItem(key);
    } catch {
      return null;
    }
    if (!raw) continue;
    const parsed = parseStoredState(raw, now);
    if (parsed) {
      return { state: parsed, source: key === DRAFT_STORAGE_KEY ? 'draft' : 'legacy' };
    }
  }
  return null;
}

/** Belum ada draf → tampilkan contoh (persis filosofi prototipe). */
export function loadInitialDraft(storage: StorageLike | null, now: Date = new Date()): InitialDraft {
  if (storage) {
    const stored = readDraft(storage, now);
    if (stored) return stored;
  }
  return { state: createSampleState(now), source: 'sample' };
}

/** Selalu menulis ke kunci v2. Mengembalikan false bila storage tidak tersedia. */
export function writeDraft(storage: StorageLike | null, state: InvoiceState): boolean {
  if (!storage) return false;
  try {
    storage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}
