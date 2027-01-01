import { describe, expect, it } from 'vitest';
import {
  addItemAction,
  applyTaxPresetAction,
  createEditorState,
  createLoadSampleAction,
  createStartNewAction,
  dismissUndoAction,
  editorReducer,
  fillDefaultNumberAction,
  fillDefaultTaxLabelAction,
  hydrateAction,
  removeItemAction,
  setFieldAction,
  setItemFieldAction,
  undoAction,
  type EditorState,
} from '@/features/quotation-editor/model/editor-reducer';
import {
  DEFAULT_TERMS,
  MAX_ITEMS,
  calcTotals,
  createEmptyState,
  createSampleState,
  newItem,
  normalizeState,
  type QuotationState,
} from '@/entities/quotation';

const NOW = new Date(2026, 11, 29);

function emptyEditor(): EditorState {
  return createEditorState(createEmptyState(NOW));
}

describe('editorReducer Surat Penawaran', () => {
  it('set-field memperbarui teks dan membatasi panjang', () => {
    const state = emptyEditor();
    const named = editorReducer(state, setFieldAction('from.name', 'Raka'));
    expect(named.draft.from.name).toBe('Raka');
    expect(named.draft.to.name).toBe('');
    expect(named.draft.from).not.toBe(state.draft.from);

    expect(editorReducer(state, setFieldAction('from.name', 'x'.repeat(200))).draft.from.name).toHaveLength(120);
    expect(editorReducer(state, setFieldAction('from.email', 'e'.repeat(300))).draft.from.email).toHaveLength(160);
    expect(editorReducer(state, setFieldAction('from.phone', '1'.repeat(100))).draft.from.phone).toHaveLength(60);
    expect(editorReducer(state, setFieldAction('from.address', 'a'.repeat(600))).draft.from.address).toHaveLength(400);
    expect(editorReducer(state, setFieldAction('to.name', 'y'.repeat(200))).draft.to.name).toHaveLength(120);
    expect(editorReducer(state, setFieldAction('to.email', 'e'.repeat(300))).draft.to.email).toHaveLength(160);
    expect(editorReducer(state, setFieldAction('to.phone', '2'.repeat(100))).draft.to.phone).toHaveLength(60);
    expect(editorReducer(state, setFieldAction('to.address', 'b'.repeat(600))).draft.to.address).toHaveLength(400);
    expect(editorReducer(state, setFieldAction('taxLabel', 'L'.repeat(80))).draft.taxLabel).toHaveLength(30);
    expect(editorReducer(state, setFieldAction('terms', 't'.repeat(2500))).draft.terms).toHaveLength(2000);
    expect(editorReducer(state, setFieldAction('notes', 'n'.repeat(2000))).draft.notes).toHaveLength(1500);
    // Syarat & ketentuan boleh dikosongkan pengguna (tidak dikembalikan ke bawaan).
    expect(editorReducer(state, setFieldAction('terms', '')).draft.terms).toBe('');
  });

  it('angka dijepit: pajak 0–100, diskon/harga tidak negatif; qty koma didukung', () => {
    let state = emptyEditor();
    state = editorReducer(state, setFieldAction('taxRate', 999));
    expect(state.draft.taxRate).toBe(100);
    state = editorReducer(state, setFieldAction('taxRate', -5));
    expect(state.draft.taxRate).toBe(0);
    state = editorReducer(state, setFieldAction('discount', -50));
    expect(state.draft.discount).toBe(0);
    state = editorReducer(state, setFieldAction('discount', '1.500,5'));
    expect(state.draft.discount).toBe(1500.5);

    const id = state.draft.items[0].id;
    state = editorReducer(state, setItemFieldAction(id, 'qty', '1,5'));
    expect(state.draft.items[0].qty).toBe(1.5);
    state = editorReducer(state, setItemFieldAction(id, 'unitPrice', -100));
    expect(state.draft.items[0].unitPrice).toBe(0);
    state = editorReducer(state, setItemFieldAction(id, 'unitPrice', 200000));
    state = editorReducer(state, setItemFieldAction(id, 'description', 'd'.repeat(400)));
    expect(state.draft.items[0].description).toHaveLength(300);
    expect(calcTotals(state.draft.items, 0, 0).subtotal).toBe(300000);
  });

  it('tanggal terbit menggeser berlaku sampai +14 hari selama masih bawaan', () => {
    let state = emptyEditor();
    expect(state.draft.quotation.issueDate).toBe('2026-12-29');
    expect(state.draft.quotation.validUntil).toBe('2027-01-12');
    state = editorReducer(state, setFieldAction('quotation.issueDate', '2027-01-10'));
    expect(state.draft.quotation.issueDate).toBe('2027-01-10');
    expect(state.draft.quotation.validUntil).toBe('2027-01-24');

    // Setelah pengguna mengubah berlaku sampai manual, tanggal terbit tidak lagi menggesernya.
    state = editorReducer(state, setFieldAction('quotation.validUntil', '2027-02-01'));
    state = editorReducer(state, setFieldAction('quotation.issueDate', '2027-01-15'));
    expect(state.draft.quotation.validUntil).toBe('2027-02-01');
  });

  it('tanggal tidak valid dikosongkan dan tanggal terbit kosong tidak menggeser berlaku sampai', () => {
    let state = emptyEditor();
    state = editorReducer(state, setFieldAction('quotation.issueDate', '2026-02-30'));
    expect(state.draft.quotation.issueDate).toBe('');
    expect(state.draft.quotation.validUntil).toBe('2027-01-12');
    state = editorReducer(state, setFieldAction('quotation.validUntil', 'bukan-tanggal'));
    expect(state.draft.quotation.validUntil).toBe('');
  });

  it('item dapat ditambah, diubah, dan dihapus; item terakhir diganti item kosong', () => {
    let state = emptyEditor();
    const firstId = state.draft.items[0].id;
    state = editorReducer(state, setItemFieldAction(firstId, 'description', 'Landing page'));
    state = editorReducer(state, setItemFieldAction(firstId, 'unitPrice', 2500000));
    expect(state.draft.items[0]).toMatchObject({ description: 'Landing page', unitPrice: 2500000 });

    const extra = newItem({ id: 'item-extra', description: 'Revisi', qty: 2, unitPrice: 350000 });
    state = editorReducer(state, addItemAction(extra));
    expect(state.draft.items).toHaveLength(2);
    expect(calcTotals(state.draft.items, 0, 0).total).toBe(3200000);

    state = editorReducer(state, removeItemAction(state.draft, 'item-extra'));
    expect(state.draft.items).toHaveLength(1);
    expect(state.draft.items[0].id).toBe(firstId);

    state = editorReducer(state, removeItemAction(state.draft, firstId));
    expect(state.draft.items).toHaveLength(1);
    expect(state.draft.items[0].id).not.toBe(firstId);
    expect(state.draft.items[0].description).toBe('');
    expect(state.draft.items[0].qty).toBe(1);
  });

  it('item dibatasi 60 dan perubahan id tak dikenal tidak mengubah state', () => {
    const many = Array.from({ length: MAX_ITEMS }, (_, i) => ({
      id: `item-${i}`,
      description: `Item ${i}`,
      qty: 1,
      unitPrice: 1000,
    }));
    const draft: QuotationState = normalizeState({ version: 1, items: many }, NOW);
    const full = createEditorState(draft);
    expect(editorReducer(full, addItemAction(newItem())).draft.items).toHaveLength(MAX_ITEMS);
    expect(editorReducer(full, addItemAction(newItem())).draft).toBe(full.draft);
    expect(editorReducer(full, removeItemAction(full.draft, 'tidak-ada')).draft).toBe(full.draft);
    expect(
      editorReducer(full, setItemFieldAction('tidak-ada', 'description', 'x')).draft,
    ).toBe(full.draft);
  });

  it('preset pajak mengatur tarif & label, lalu membatalkan undo', () => {
    let state = emptyEditor();
    state = editorReducer(state, applyTaxPresetAction(0));
    expect(state.draft.taxRate).toBe(0);
    expect(state.draft.taxLabel).toBe('PPN');

    state = editorReducer(state, setFieldAction('taxLabel', 'Pajak Daerah'));
    state = editorReducer(state, applyTaxPresetAction(11));
    expect(state.draft.taxRate).toBe(11);
    expect(state.draft.taxLabel).toBe('PPN');

    state = editorReducer(state, setFieldAction('taxLabel', 'Pajak Daerah'));
    state = editorReducer(state, applyTaxPresetAction(0));
    expect(state.draft.taxRate).toBe(0);
    expect(state.draft.taxLabel).toBe('Pajak Daerah');

    state = editorReducer(state, applyTaxPresetAction(500));
    expect(state.draft.taxRate).toBe(100);
    expect(state.draft.taxLabel).toBe('PPN');
  });

  it.each([
    ['dengan nomor urut', 'SP-2027-0007', 'SP-2027-0008', 'Penawaran baru dibuat. Nomor penawaran sudah dinaikkan.'],
    ['nomor kosong', '', 'SP-2026-0001', 'Penawaran baru dibuat. Nomor penawaran sudah dinaikkan.'],
  ])('mulai baru menaikkan nomor, mengosongkan form, dan bisa di-undo (%s)', (_label, previous, expected, message) => {
    const base = emptyEditor();
    const edited: QuotationState = {
      ...base.draft,
      quotation: { ...base.draft.quotation, number: previous },
      from: { ...base.draft.from, name: 'Raka' },
    };
    const state = createEditorState(edited);
    const action = createStartNewAction(state, NOW);
    expect(action.type).toBe('quotation/start-new');
    if (action.type !== 'quotation/start-new') throw new Error('aksi tak terduga');
    expect(action.next.quotation.number).toBe(expected);
    expect(action.next.quotation.issueDate).toBe('2026-12-29');
    expect(action.next.quotation.validUntil).toBe('2027-01-12');
    expect(action.next.from.name).toBe('');
    expect(action.next.sampleMode).toBe(false);
    expect(action.next.taxRate).toBe(11);
    expect(action.next.terms).toBe(DEFAULT_TERMS);
    expect(action.next.items).toHaveLength(1);
    expect(action.message).toBe(message);

    let next = editorReducer(state, action);
    expect(next.draft.from.name).toBe('');
    expect(next.undo?.snapshot).toBe(edited);

    next = editorReducer(next, setFieldAction('from.name', 'Mengubah'));
    expect(next.undo).toBeNull();

    next = editorReducer(editorReducer(state, action), undoAction());
    expect(next.draft).toBe(edited);
    expect(next.undo).toBeNull();
  });

  it('mulai baru dari contoh memakai nomor 0001 dan pesannya sesuai', () => {
    const sample = createEditorState(createSampleState(NOW));
    const action = createStartNewAction(sample, NOW);
    if (action.type !== 'quotation/start-new') throw new Error('aksi tak terduga');
    expect(action.next.quotation.number).toBe('SP-2026-0001');
    expect(action.next.sampleMode).toBe(false);
    expect(action.next.from.name).toBe('');
    expect(action.message).toBe('Formulir kosong siap diisi.');
  });

  it('muat contoh menghasilkan data contoh lengkap dan dapat di-undo', () => {
    const base = emptyEditor();
    const action = createLoadSampleAction(base, NOW);
    if (action.type !== 'quotation/load-sample') throw new Error('aksi tak terduga');
    let state = editorReducer(base, action);
    expect(state.draft.sampleMode).toBe(true);
    expect(state.draft.items).toHaveLength(2);
    expect(state.draft.taxRate).toBe(11);
    expect(
      calcTotals(state.draft.items, state.draft.discount, state.draft.taxRate).total,
    ).toBe(3552000);
    expect(state.undo).not.toBeNull();
    state = editorReducer(state, undoAction());
    expect(state.draft).toBe(base.draft);
  });

  it('default nomor & label pajak diisi saat blur, undo tetap dibersihkan', () => {
    let state = editorReducer(emptyEditor(), setFieldAction('quotation.number', '   '));
    state = editorReducer(state, setFieldAction('taxLabel', ''));
    state = editorReducer(state, fillDefaultNumberAction(NOW));
    expect(state.draft.quotation.number).toBe('SP-2026-0001');
    state = editorReducer(state, fillDefaultTaxLabelAction());
    expect(state.draft.taxLabel).toBe('PPN');

    const filled = editorReducer(state, fillDefaultNumberAction(NOW));
    expect(filled.draft).toBe(state.draft);

    const sample = editorReducer(
      createEditorState(createSampleState(NOW)),
      createStartNewAction(createEditorState(createSampleState(NOW)), NOW),
    );
    const cleared = editorReducer(sample, dismissUndoAction());
    expect(cleared.undo).toBeNull();
  });

  it('hydrate mengganti draft dan menghapus undo', () => {
    const sample = createEditorState(createSampleState(NOW));
    const started = editorReducer(sample, createStartNewAction(sample, NOW));
    expect(started.undo).not.toBeNull();
    const fresh = createEmptyState(new Date(2027, 0, 5));
    const hydrated = editorReducer(started, hydrateAction(fresh));
    expect(hydrated.draft).toBe(fresh);
    expect(hydrated.undo).toBeNull();
  });

  it('edit dari contoh mematikan banner contoh dan mulai baru menaikkan nomor', () => {
    const sampleNow = new Date(2027, 0, 5, 9, 30);
    const sample = createEditorState(createSampleState(sampleNow));
    expect(sample.draft.sampleMode).toBe(true);
    expect(sample.draft.quotation.number).toBe('SP-2027-0001');

    const edited = editorReducer(sample, setFieldAction('from.name', 'Raka QA'));
    // Banner "Ini contoh data" digambar dari sampleMode, jadi false berarti hilang.
    expect(edited.draft.sampleMode).toBe(false);
    expect(edited.draft.from.name).toBe('Raka QA');

    const startNewAction = createStartNewAction(edited, sampleNow);
    expect(startNewAction.type).toBe('quotation/start-new');
    if (startNewAction.type !== 'quotation/start-new') throw new Error('aksi tak terduga');
    expect(startNewAction.next.quotation.number).toBe('SP-2027-0002');
    expect(startNewAction.message).toBe('Penawaran baru dibuat. Nomor penawaran sudah dinaikkan.');

    const started = editorReducer(edited, startNewAction);
    expect(started.draft.quotation.number).toBe('SP-2027-0002');
    expect(started.draft.from.name).toBe('');

    // Undo mengembalikan draf yang sudah diedit, bukan contoh lagi.
    const undone = editorReducer(started, undoAction());
    expect(undone.draft).toBe(edited.draft);
    expect(undone.draft.sampleMode).toBe(false);

    // Mulai baru langsung dari contoh tetap 0001; undo mengembalikan contoh.
    const direct = editorReducer(sample, createStartNewAction(sample, sampleNow));
    expect(direct.draft.quotation.number).toBe('SP-2027-0001');
    expect(direct.draft.sampleMode).toBe(false);
    const restored = editorReducer(direct, undoAction());
    expect(restored.draft).toBe(sample.draft);
    expect(restored.draft.sampleMode).toBe(true);
  });

  it('setiap aksi edit dari contoh menetapkan sampleMode false', () => {
    const sampleNow = new Date(2027, 0, 5, 9, 30);
    const sample = createEditorState(createSampleState(sampleNow));
    const itemId = sample.draft.items[0].id;

    const edited = [
      ['set-field', editorReducer(sample, setFieldAction('from.name', 'Uji'))],
      ['set-item-field', editorReducer(sample, setItemFieldAction(itemId, 'description', 'Uji'))],
      ['add-item', editorReducer(sample, addItemAction(newItem()))],
      ['remove-item', editorReducer(sample, removeItemAction(sample.draft, itemId))],
      ['apply-tax-preset', editorReducer(sample, applyTaxPresetAction(0))],
    ] as const;
    for (const [label, next] of edited) {
      expect(next.draft.sampleMode, label).toBe(false);
    }

    const blank = createEditorState({
      ...createSampleState(sampleNow),
      quotation: { ...createSampleState(sampleNow).quotation, number: '' },
      taxLabel: '',
    });
    expect(editorReducer(blank, fillDefaultNumberAction(sampleNow)).draft.sampleMode).toBe(false);
    expect(editorReducer(blank, fillDefaultTaxLabelAction()).draft.sampleMode).toBe(false);
  });
});
