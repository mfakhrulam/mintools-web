import { createSampleState, parseStoredState, type QuotationState } from '@/entities/quotation';

/** Kunci draf Surat Penawaran. Semua penyimpanan dilakukan di browser pengguna. */
export const DRAFT_STORAGE_KEY = 'mintools.penawaran.draft.v1';

export type DraftSource = 'draft' | 'sample';

/** Subset localStorage yang dibutuhkan; memudahkan pengujian dengan memori palsu. */
export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export interface InitialDraft {
  state: QuotationState;
  source: DraftSource;
}

/**
 * Baca draf v1. Data rusak, bukan objek, atau versi asing (bukan version 1)
 * diabaikan sehingga pemanggil jatuh ke data contoh — tidak pernah melempar.
 */
export function readDraft(storage: StorageLike, now: Date = new Date()): InitialDraft | null {
  let raw: string | null;
  try {
    raw = storage.getItem(DRAFT_STORAGE_KEY);
  } catch {
    return null;
  }
  if (!raw) return null;
  const parsed = parseStoredState(raw, now);
  if (parsed) return { state: parsed, source: 'draft' };
  return null;
}

/** Belum ada draf → tampilkan contoh tanpa menulis apa pun ke storage. */
export function loadInitialDraft(
  storage: StorageLike | null,
  now: Date = new Date(),
): InitialDraft {
  if (storage) {
    const stored = readDraft(storage, now);
    if (stored) return stored;
  }
  return { state: createSampleState(now), source: 'sample' };
}

/** Selalu menulis ke kunci draf. Mengembalikan false bila storage tidak tersedia. */
export function writeDraft(storage: StorageLike | null, state: QuotationState): boolean {
  if (!storage) return false;
  try {
    storage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}
