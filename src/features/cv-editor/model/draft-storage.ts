import { createSampleState, parseStoredState, type CvState } from '@/entities/cv';

/** Kunci draf CV. Semua penyimpanan dilakukan di browser pengguna. */
export const DRAFT_STORAGE_KEY = 'mintools.cv.draft.v1';

export type DraftSource = 'draft' | 'sample';

/** Subset localStorage yang dibutuhkan; memudahkan pengujian dengan memori palsu. */
export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export interface InitialDraft {
  state: CvState;
  source: DraftSource;
}

/**
 * Baca draf v1. Data rusak, bukan objek, atau versi asing (bukan version 1)
 * diabaikan sehingga pemanggil jatuh ke data contoh — tidak pernah melempar.
 */
export function readDraft(storage: StorageLike): InitialDraft | null {
  let raw: string | null;
  try {
    raw = storage.getItem(DRAFT_STORAGE_KEY);
  } catch {
    return null;
  }
  if (!raw) return null;
  const parsed = parseStoredState(raw);
  if (parsed) return { state: parsed, source: 'draft' };
  return null;
}

/** Belum ada draf → tampilkan contoh tanpa menulis apa pun ke storage. */
export function loadInitialDraft(storage: StorageLike | null): InitialDraft {
  if (storage) {
    const stored = readDraft(storage);
    if (stored) return stored;
  }
  return { state: createSampleState(), source: 'sample' };
}

/** Selalu menulis ke kunci draf. Mengembalikan false bila storage tidak tersedia. */
export function writeDraft(storage: StorageLike | null, state: CvState): boolean {
  if (!storage) return false;
  try {
    storage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}
