import { describe, expect, it } from 'vitest';
import {
  DRAFT_STORAGE_KEY,
  LEGACY_STORAGE_KEYS,
  loadInitialDraft,
  readDraft,
  writeDraft,
  type StorageLike,
} from '@/features/invoice-editor/model/draft-storage';
import { createEmptyState, createSampleState } from '@/entities/invoice';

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
const LEGACY_KEY = LEGACY_STORAGE_KEYS[0];

describe('draft localStorage', () => {
  it('tanpa draf → memakai contoh (sampleMode) tanpa menyentuh storage', () => {
    const storage = new MemoryStorage();
    const initial = loadInitialDraft(storage, NOW);
    expect(initial.source).toBe('sample');
    expect(initial.state.sampleMode).toBe(true);
    expect(storage.data.size).toBe(0);
    expect(loadInitialDraft(null, NOW).state.sampleMode).toBe(true);
  });

  it('writeDraft menulis JSON ke kunci v2 dan bisa dibaca kembali', () => {
    const storage = new MemoryStorage();
    const state = createSampleState(NOW);
    expect(writeDraft(storage, state)).toBe(true);
    expect([...storage.data.keys()]).toEqual([DRAFT_STORAGE_KEY]);
    expect(DRAFT_STORAGE_KEY).toBe('fakturin.invoice.draft.v2');
    const raw = JSON.parse(storage.data.get(DRAFT_STORAGE_KEY) ?? '{}') as { version?: number };
    expect(raw.version).toBe(1);
    const loaded = loadInitialDraft(storage, NOW);
    expect(loaded.source).toBe('draft');
    expect(loaded.state).toEqual(state);
  });

  it('membaca draf lama fakturin.invoice.v1 lalu menulis ulang ke v2 tanpa menghapus v1', () => {
    const storage = new MemoryStorage();
    storage.setItem(
      LEGACY_KEY,
      JSON.stringify({
        invoice: { number: 'INV-2025-0042', issueDate: '2025-12-29', dueDate: '2026-01-12' },
        from: { name: 'Studio Lama' },
        items: [{ description: 'Jasa lama', qty: 1, unitPrice: 100000 }],
        taxRate: 11,
      }),
    );
    const initial = loadInitialDraft(storage, NOW);
    expect(initial.source).toBe('legacy');
    expect(initial.state.invoice.number).toBe('INV-2025-0042');
    expect(initial.state.from.name).toBe('Studio Lama');
    expect(initial.state.sampleMode).toBe(false);
    expect(initial.state.taxLabel).toBe('PPN');
    expect(initial.state.invoice.dueDate).toBe('2026-01-12');

    expect(writeDraft(storage, initial.state)).toBe(true);
    expect(storage.data.has(DRAFT_STORAGE_KEY)).toBe(true);
    expect(storage.data.has(LEGACY_KEY)).toBe(true);
    expect(loadInitialDraft(storage, NOW).source).toBe('draft');
  });

  it('v2 yang rusak dilewati; jatuh ke v1 atau contoh', () => {
    const storage = new MemoryStorage();
    storage.setItem(DRAFT_STORAGE_KEY, '{bukan json');
    expect(readDraft(storage, NOW)).toBeNull();
    expect(loadInitialDraft(storage, NOW).source).toBe('sample');

    storage.setItem(LEGACY_KEY, JSON.stringify({ invoice: { number: 'INV-LAMA-1' } }));
    expect(readDraft(storage, NOW)?.source).toBe('legacy');
    expect(readDraft(storage, NOW)?.state.invoice.number).toBe('INV-LAMA-1');

    storage.setItem(DRAFT_STORAGE_KEY, JSON.stringify({ invoice: { number: 'INV-BARU-2' } }));
    expect(readDraft(storage, NOW)?.source).toBe('draft');
    expect(readDraft(storage, NOW)?.state.invoice.number).toBe('INV-BARU-2');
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
