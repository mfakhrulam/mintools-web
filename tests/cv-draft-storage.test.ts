import { describe, expect, it } from 'vitest';
import {
  DRAFT_STORAGE_KEY,
  loadInitialDraft,
  readDraft,
  writeDraft,
  type StorageLike,
} from '@/features/cv-editor/model/draft-storage';
import { createEmptyState, createSampleState } from '@/entities/cv';

class MemoryStorage implements StorageLike {
  readonly data = new Map<string, string>();
  getItem(key: string): string | null {
    return this.data.get(key) ?? null;
  }
  setItem(key: string, value: string): void {
    this.data.set(key, value);
  }
}

describe('draft localStorage CV', () => {
  it('memakai kunci mintools.cv.draft.v1 yang terpisah dari invoice, penawaran & kwitansi', () => {
    expect(DRAFT_STORAGE_KEY).toBe('mintools.cv.draft.v1');
    expect(DRAFT_STORAGE_KEY).not.toBe('fakturin.invoice.draft.v2');
    expect(DRAFT_STORAGE_KEY).not.toBe('mintools.penawaran.draft.v1');
    expect(DRAFT_STORAGE_KEY).not.toBe('mintools.kwitansi.draft.v1');
  });

  it('tanpa draf → memakai contoh (sampleMode) tanpa menyentuh storage', () => {
    const storage = new MemoryStorage();
    const initial = loadInitialDraft(storage);
    expect(initial.source).toBe('sample');
    expect(initial.state.sampleMode).toBe(true);
    expect(initial.state.personal.fullName).toBe('Raka Pratama');
    expect(initial.state.experiences).toHaveLength(2);
    expect(initial.state.educations).toHaveLength(1);
    expect(storage.data.size).toBe(0);
    expect(loadInitialDraft(null).state.sampleMode).toBe(true);
  });

  it('writeDraft menulis JSON version 1 ke kunci draf dan bisa dibaca kembali', () => {
    const storage = new MemoryStorage();
    const state = createSampleState();
    expect(writeDraft(storage, state)).toBe(true);
    expect([...storage.data.keys()]).toEqual([DRAFT_STORAGE_KEY]);
    const raw = JSON.parse(storage.data.get(DRAFT_STORAGE_KEY) ?? '{}') as { version?: number };
    expect(raw.version).toBe(1);
    const loaded = loadInitialDraft(storage);
    expect(loaded.source).toBe('draft');
    expect(loaded.state).toEqual(state);
    expect(readDraft(storage)?.state).toEqual(state);
  });

  it('tidak mengusik draf tool lain di storage', () => {
    const storage = new MemoryStorage();
    storage.setItem('fakturin.invoice.draft.v2', '{"invoice":1}');
    storage.setItem('mintools.penawaran.draft.v1', '{"quotation":1}');
    storage.setItem('mintools.kwitansi.draft.v1', '{"kwitansi":1}');
    expect(writeDraft(storage, createEmptyState())).toBe(true);
    expect(storage.getItem('fakturin.invoice.draft.v2')).toBe('{"invoice":1}');
    expect(storage.getItem('mintools.penawaran.draft.v1')).toBe('{"quotation":1}');
    expect(storage.getItem('mintools.kwitansi.draft.v1')).toBe('{"kwitansi":1}');
    expect(storage.data.size).toBe(4);
  });

  it('data rusak, bukan objek, atau versi asing aman fallback ke contoh', () => {
    const storage = new MemoryStorage();
    storage.setItem(DRAFT_STORAGE_KEY, '{bukan json');
    expect(readDraft(storage)).toBeNull();
    expect(loadInitialDraft(storage).source).toBe('sample');

    storage.setItem(DRAFT_STORAGE_KEY, '[]');
    expect(readDraft(storage)).toBeNull();

    storage.setItem(DRAFT_STORAGE_KEY, JSON.stringify({ version: 2, personal: { fullName: 'Asing' } }));
    expect(readDraft(storage)).toBeNull();
    const foreign = loadInitialDraft(storage);
    expect(foreign.source).toBe('sample');
    expect(foreign.state.sampleMode).toBe(true);
    expect(foreign.state.personal.fullName).toBe('Raka Pratama');

    storage.setItem(DRAFT_STORAGE_KEY, JSON.stringify({ personal: { fullName: 'Tanpa versi' } }));
    expect(readDraft(storage)).toBeNull();
    expect(loadInitialDraft(storage).source).toBe('sample');
  });

  it('state version 1 yang sebagian field-nya hilang dinormalisasi dan tetap dibaca', () => {
    const storage = new MemoryStorage();
    storage.setItem(
      DRAFT_STORAGE_KEY,
      JSON.stringify({
        version: 1,
        personal: { fullName: 'Raka Lama', headline: 'Web Developer' },
        experiences: [{ role: 'Web Developer', startMonth: '2020-01', endMonth: '2022-05', current: false }],
        // Draf lama: pendidikan tanpa field grade harus tetap termuat (backward-compatible).
        educations: [{ id: 'edu-old', degree: 'S1 Teknik Informatika', school: 'Universitas Lama' }],
        skills: ['HTML', 'CSS'],
        languages: ['Indonesia — Native'],
        sampleMode: false,
      }),
    );
    const initial = loadInitialDraft(storage);
    expect(initial.source).toBe('draft');
    expect(initial.state.personal.fullName).toBe('Raka Lama');
    expect(initial.state.personal.headline).toBe('Web Developer');
    expect(initial.state.personal.email).toBe('');
    expect(initial.state.personal.summary).toBe('');
    expect(initial.state.experiences).toHaveLength(1);
    expect(initial.state.experiences[0].role).toBe('Web Developer');
    expect(initial.state.experiences[0].company).toBe('');
    expect(initial.state.experiences[0].startMonth).toBe('2020-01');
    expect(initial.state.experiences[0].endMonth).toBe('2022-05');
    expect(initial.state.educations).toHaveLength(1);
    expect(initial.state.educations[0]).toMatchObject({
      id: 'edu-old',
      degree: 'S1 Teknik Informatika',
      school: 'Universitas Lama',
      grade: '',
    });
    expect(initial.state.skills).toEqual(['HTML', 'CSS']);
    expect(initial.state.languages).toEqual(['Indonesia — Native']);
    expect(initial.state.certifications).toEqual([]);
    expect(initial.state.sampleMode).toBe(false);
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
    expect(readDraft(throwing)).toBeNull();
    expect(loadInitialDraft(throwing).source).toBe('sample');
    expect(writeDraft(throwing, createEmptyState())).toBe(false);
    expect(writeDraft(null, createEmptyState())).toBe(false);
  });
});
