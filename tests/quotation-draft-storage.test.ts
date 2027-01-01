import { describe, expect, it } from 'vitest';
import {
  DRAFT_STORAGE_KEY,
  loadInitialDraft,
  readDraft,
  writeDraft,
  type StorageLike,
} from '@/features/quotation-editor/model/draft-storage';
import { createEmptyState, createSampleState } from '@/entities/quotation';

class MemoryStorage implements StorageLike {
  readonly data = new Map<string, string>();
  getItem(key: string): string | null {
    return this.data.get(key) ?? null;
  }
  setItem(key: string, value: string): void {
    this.data.set(key, value);
  }
}

const NOW = new Date(2026, 11, 29);

describe('draft localStorage Surat Penawaran', () => {
  it('memakai kunci mintools.penawaran.draft.v1', () => {
    expect(DRAFT_STORAGE_KEY).toBe('mintools.penawaran.draft.v1');
  });

  it('tanpa draf → memakai contoh (sampleMode) tanpa menyentuh storage', () => {
    const storage = new MemoryStorage();
    const initial = loadInitialDraft(storage, NOW);
    expect(initial.source).toBe('sample');
    expect(initial.state.sampleMode).toBe(true);
    expect(initial.state.quotation.number).toBe('SP-2026-0001');
    expect(initial.state.quotation.issueDate).toBe('2026-12-29');
    expect(initial.state.quotation.validUntil).toBe('2027-01-12');
    expect(storage.data.size).toBe(0);
    expect(loadInitialDraft(null, NOW).state.sampleMode).toBe(true);
  });

  it('writeDraft menulis JSON version 1 ke kunci draf dan bisa dibaca kembali', () => {
    const storage = new MemoryStorage();
    const state = createSampleState(NOW);
    expect(writeDraft(storage, state)).toBe(true);
    expect([...storage.data.keys()]).toEqual([DRAFT_STORAGE_KEY]);
    const raw = JSON.parse(storage.data.get(DRAFT_STORAGE_KEY) ?? '{}') as { version?: number };
    expect(raw.version).toBe(1);
    const loaded = loadInitialDraft(storage, NOW);
    expect(loaded.source).toBe('draft');
    expect(loaded.state).toEqual(state);
    expect(readDraft(storage, NOW)?.state).toEqual(state);
  });

  it('data rusak, bukan objek, atau versi asing aman fallback ke contoh', () => {
    const storage = new MemoryStorage();
    storage.setItem(DRAFT_STORAGE_KEY, '{bukan json');
    expect(readDraft(storage, NOW)).toBeNull();
    expect(loadInitialDraft(storage, NOW).source).toBe('sample');

    storage.setItem(DRAFT_STORAGE_KEY, '[]');
    expect(readDraft(storage, NOW)).toBeNull();

    storage.setItem(DRAFT_STORAGE_KEY, JSON.stringify({ version: 2, quotation: { number: 'SP-ASING-1' } }));
    expect(readDraft(storage, NOW)).toBeNull();
    const foreign = loadInitialDraft(storage, NOW);
    expect(foreign.source).toBe('sample');
    expect(foreign.state.sampleMode).toBe(true);
    expect(foreign.state.quotation.number).toBe('SP-2026-0001');

    storage.setItem(
      DRAFT_STORAGE_KEY,
      JSON.stringify({ quotation: { number: 'SP-TANPA-VERSI' } }),
    );
    expect(readDraft(storage, NOW)).toBeNull();
    expect(loadInitialDraft(storage, NOW).source).toBe('sample');
  });

  it('state version 1 yang sebagian field-nya hilang dinormalisasi dan tetap dibaca', () => {
    const storage = new MemoryStorage();
    storage.setItem(
      DRAFT_STORAGE_KEY,
      JSON.stringify({
        version: 1,
        quotation: { number: 'SP-2025-0042' },
        from: { name: 'Studio Lama' },
        items: [{ description: 'Jasa lama', qty: 1, unitPrice: 100000 }],
        taxRate: 11,
        sampleMode: false,
      }),
    );
    const initial = loadInitialDraft(storage, NOW);
    expect(initial.source).toBe('draft');
    expect(initial.state.quotation.number).toBe('SP-2025-0042');
    expect(initial.state.from.name).toBe('Studio Lama');
    expect(initial.state.quotation.issueDate).toBe('2026-12-29');
    expect(initial.state.quotation.validUntil).toBe('2027-01-12');
    expect(initial.state.taxLabel).toBe('PPN');
    expect(initial.state.items).toHaveLength(1);
  });

  it('storage yang melempar error ditangani sebagai ketidaktersediaan, bukan crash', () => {
    const throwing: StorageLike = {
      getItem() {
        throw new Error('SecurityError');
      },
      setItem() {
        throw new Error('QuotaExceededError');
      },
    };
    expect(readDraft(throwing, NOW)).toBeNull();
    expect(loadInitialDraft(throwing, NOW).source).toBe('sample');
    expect(writeDraft(throwing, createEmptyState(NOW))).toBe(false);
    expect(writeDraft(null, createEmptyState(NOW))).toBe(false);
  });
});
