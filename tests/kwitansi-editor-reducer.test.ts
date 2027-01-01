import { describe, expect, it } from 'vitest';
import {
  createEditorState,
  createLoadSampleAction,
  createStartNewAction,
  dismissUndoAction,
  editorReducer,
  fillDefaultNumberAction,
  hydrateAction,
  setFieldAction,
  undoAction,
  type EditorState,
} from '@/features/kwitansi-editor/model/editor-reducer';
import {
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
  createEmptyState,
  createSampleState,
  type KwitansiState,
} from '@/entities/kwitansi';

const NOW = new Date(2026, 11, 29);

function emptyEditor(): EditorState {
  return createEditorState(createEmptyState(NOW));
}

describe('editorReducer Kwitansi', () => {
  it('set-field memperbarui teks dan membatasi panjang', () => {
    const state = emptyEditor();
    const named = editorReducer(state, setFieldAction('payerName', 'PT Maju'));
    expect(named.draft.payerName).toBe('PT Maju');
    expect(named.draft.recipientName).toBe('');
    expect(named.draft.amount).toBe(0);
    expect(named.draft).not.toBe(state.draft);

    expect(editorReducer(state, setFieldAction('kwitansi.number', 'x'.repeat(200))).draft.kwitansi.number).toHaveLength(MAX_NUMBER);
    expect(editorReducer(state, setFieldAction('payerName', 'p'.repeat(200))).draft.payerName).toHaveLength(MAX_PAYER_NAME);
    expect(editorReducer(state, setFieldAction('purpose', 'u'.repeat(600))).draft.purpose).toHaveLength(MAX_PURPOSE);
    expect(editorReducer(state, setFieldAction('paymentDetail', 'd'.repeat(300))).draft.paymentDetail).toHaveLength(MAX_PAYMENT_DETAIL);
    expect(editorReducer(state, setFieldAction('reference', 'r'.repeat(120))).draft.reference).toHaveLength(MAX_REFERENCE);
    expect(editorReducer(state, setFieldAction('place', 't'.repeat(100))).draft.place).toHaveLength(MAX_PLACE);
    expect(editorReducer(state, setFieldAction('recipientName', 'n'.repeat(200))).draft.recipientName).toHaveLength(MAX_RECIPIENT_NAME);
    expect(editorReducer(state, setFieldAction('recipientTitle', 'j'.repeat(100))).draft.recipientTitle).toHaveLength(MAX_RECIPIENT_TITLE);
    expect(editorReducer(state, setFieldAction('notes', 'c'.repeat(900))).draft.notes).toHaveLength(MAX_NOTES);

    // Catatan boleh dikosongkan pengguna (tidak dikembalikan ke bawaan).
    const withNotes = editorReducer(state, setFieldAction('notes', 'Halo'));
    expect(editorReducer(withNotes, setFieldAction('notes', '')).draft.notes).toBe('');
  });

  it('amount selalu rupiah bulat non-negatif dan dijepit ke batas aman', () => {
    let state = emptyEditor();
    state = editorReducer(state, setFieldAction('amount', 2500000));
    expect(state.draft.amount).toBe(2500000);
    state = editorReducer(state, setFieldAction('amount', -100));
    expect(state.draft.amount).toBe(0);
    state = editorReducer(state, setFieldAction('amount', '1.500,5'));
    expect(state.draft.amount).toBe(1501);
    state = editorReducer(state, setFieldAction('amount', 1500.4));
    expect(state.draft.amount).toBe(1500);
    state = editorReducer(state, setFieldAction('amount', 'bukan angka'));
    expect(state.draft.amount).toBe(0);
    state = editorReducer(state, setFieldAction('amount', Number.NaN));
    expect(state.draft.amount).toBe(0);
    state = editorReducer(state, setFieldAction('amount', 1e20));
    expect(state.draft.amount).toBe(MAX_AMOUNT);
  });

  it('tanggal terima valid disimpan; tanggal tidak valid dikosongkan', () => {
    let state = emptyEditor();
    expect(state.draft.kwitansi.receivedDate).toBe('2026-12-29');
    state = editorReducer(state, setFieldAction('kwitansi.receivedDate', '2027-01-10'));
    expect(state.draft.kwitansi.receivedDate).toBe('2027-01-10');
    state = editorReducer(state, setFieldAction('kwitansi.receivedDate', '2027-02-30'));
    expect(state.draft.kwitansi.receivedDate).toBe('');
    state = editorReducer(state, setFieldAction('kwitansi.receivedDate', 'bukan-tanggal'));
    expect(state.draft.kwitansi.receivedDate).toBe('');
  });

  it('metode pembayaran hanya menerima preset; nilai asing diabaikan', () => {
    let state = emptyEditor();
    expect(state.draft.paymentMethod).toBe('Tunai');
    state = editorReducer(state, setFieldAction('paymentMethod', 'QRIS'));
    expect(state.draft.paymentMethod).toBe('QRIS');
    state = editorReducer(state, setFieldAction('paymentMethod', 'Transfer'));
    expect(state.draft.paymentMethod).toBe('Transfer');
    const before = state;
    state = editorReducer(state, setFieldAction('paymentMethod', 'Cek'));
    expect(state.draft.paymentMethod).toBe('Transfer');
    expect(state.draft).toBe(before.draft);
    state = editorReducer(state, setFieldAction('paymentMethod', ''));
    expect(state.draft.paymentMethod).toBe('Transfer');
  });

  it('nomor kosong diisi ulang saat blur; nomor terisi tidak diubah', () => {
    let state = editorReducer(emptyEditor(), setFieldAction('kwitansi.number', '   '));
    state = editorReducer(state, fillDefaultNumberAction(NOW));
    expect(state.draft.kwitansi.number).toBe('KW-2026-0001');

    const filled = editorReducer(state, fillDefaultNumberAction(NOW));
    expect(filled.draft).toBe(state.draft);

    // Nomor kustom yang sudah terisi tidak ditimpa fallback.
    const custom = editorReducer(state, setFieldAction('kwitansi.number', 'KW-UJI-0042'));
    expect(editorReducer(custom, fillDefaultNumberAction(NOW)).draft.kwitansi.number).toBe('KW-UJI-0042');
  });

  it.each([
    ['dengan nomor urut', 'KW-2027-0007', 'KW-2027-0008', 'Kwitansi baru dibuat. Nomor kwitansi sudah dinaikkan.'],
    ['nomor kosong', '', 'KW-2026-0001', 'Kwitansi baru dibuat. Nomor kwitansi sudah dinaikkan.'],
  ])('mulai baru menaikkan nomor, mengosongkan form, dan bisa di-undo (%s)', (_label, previous, expected, message) => {
    const base = emptyEditor();
    const edited: KwitansiState = {
      ...base.draft,
      kwitansi: { ...base.draft.kwitansi, number: previous },
      payerName: 'Raka',
      amount: 1750000,
      purpose: 'DP proyek',
      paymentMethod: 'QRIS',
      paymentDetail: 'QRIS BCA',
      reference: 'INV-2027-0001',
      place: 'Bandung',
      recipientName: 'Raka Pratama',
      recipientTitle: 'Freelancer',
      notes: 'Terima kasih',
    };
    const state = createEditorState(edited);
    const action = createStartNewAction(state, NOW);
    expect(action.type).toBe('kwitansi/start-new');
    if (action.type !== 'kwitansi/start-new') throw new Error('aksi tak terduga');
    expect(action.next.kwitansi.number).toBe(expected);
    expect(action.next.kwitansi.receivedDate).toBe('2026-12-29');
    expect(action.next.payerName).toBe('');
    expect(action.next.amount).toBe(0);
    expect(action.next.purpose).toBe('');
    expect(action.next.paymentMethod).toBe('Tunai');
    expect(action.next.paymentDetail).toBe('');
    expect(action.next.reference).toBe('');
    expect(action.next.place).toBe('');
    expect(action.next.recipientName).toBe('');
    expect(action.next.recipientTitle).toBe('');
    expect(action.next.notes).toBe('');
    expect(action.next.sampleMode).toBe(false);
    expect(action.message).toBe(message);

    let next = editorReducer(state, action);
    expect(next.draft.payerName).toBe('');
    expect(next.undo?.snapshot).toBe(edited);

    next = editorReducer(next, setFieldAction('payerName', 'Mengubah'));
    expect(next.undo).toBeNull();

    next = editorReducer(editorReducer(state, action), undoAction());
    expect(next.draft).toBe(edited);
    expect(next.undo).toBeNull();
  });

  it('mulai baru dari contoh memakai nomor 0001 dan pesannya sesuai', () => {
    const sample = createEditorState(createSampleState(NOW));
    const action = createStartNewAction(sample, NOW);
    if (action.type !== 'kwitansi/start-new') throw new Error('aksi tak terduga');
    expect(action.next.kwitansi.number).toBe('KW-2026-0001');
    expect(action.next.sampleMode).toBe(false);
    expect(action.next.payerName).toBe('');
    expect(action.next.amount).toBe(0);
    expect(action.message).toBe('Formulir kosong siap diisi.');
  });

  it('muat contoh menghasilkan data contoh lengkap dan dapat di-undo', () => {
    const base = emptyEditor();
    const action = createLoadSampleAction(base, NOW);
    if (action.type !== 'kwitansi/load-sample') throw new Error('aksi tak terduga');
    let state = editorReducer(base, action);
    expect(state.draft.sampleMode).toBe(true);
    expect(state.draft.payerName).toBe('PT Nusantara Kopi');
    expect(state.draft.amount).toBe(2500000);
    expect(state.draft.paymentMethod).toBe('Transfer');
    expect(state.draft.kwitansi.number).toBe('KW-2026-0001');
    expect(action.message).toBe('Contoh data dimuat. Nomor kwitansi contoh mulai dari 0001.');
    expect(state.undo).not.toBeNull();
    state = editorReducer(state, undoAction());
    expect(state.draft).toBe(base.draft);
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

  it('undo & dismiss aman saat tidak ada undo; dismiss membersihkan undo tanpa mengubah draft', () => {
    const state = emptyEditor();
    expect(editorReducer(state, undoAction())).toBe(state);
    expect(editorReducer(state, dismissUndoAction())).toBe(state);

    const loaded = editorReducer(state, createLoadSampleAction(state, NOW));
    expect(loaded.undo).not.toBeNull();
    const dismissed = editorReducer(loaded, dismissUndoAction());
    expect(dismissed.undo).toBeNull();
    expect(dismissed.draft).toBe(loaded.draft);
  });

  it('edit yang tidak mengubah nilai tetap membersihkan undo tanpa mengubah draft', () => {
    const base = emptyEditor();
    const loaded = editorReducer(base, createLoadSampleAction(base, NOW));
    const same = editorReducer(loaded, setFieldAction('payerName', loaded.draft.payerName));
    expect(same.draft).toBe(loaded.draft);
    expect(same.undo).toBeNull();
  });

  it('regresi: contoh → edit → mulai baru menaikkan nomor (bukan kembali ke 0001)', () => {
    const sampleNow = new Date(2027, 0, 5, 9, 30);
    const sample = createEditorState(createSampleState(sampleNow));
    expect(sample.draft.sampleMode).toBe(true);
    expect(sample.draft.kwitansi.number).toBe('KW-2027-0001');

    const edited = editorReducer(sample, setFieldAction('payerName', 'PT QA'));
    // Banner "Ini contoh data" digambar dari sampleMode, jadi false berarti hilang.
    expect(edited.draft.sampleMode).toBe(false);
    expect(edited.draft.payerName).toBe('PT QA');

    const startNewAction = createStartNewAction(edited, sampleNow);
    expect(startNewAction.type).toBe('kwitansi/start-new');
    if (startNewAction.type !== 'kwitansi/start-new') throw new Error('aksi tak terduga');
    expect(startNewAction.next.kwitansi.number).toBe('KW-2027-0002');
    expect(startNewAction.message).toBe('Kwitansi baru dibuat. Nomor kwitansi sudah dinaikkan.');

    const started = editorReducer(edited, startNewAction);
    expect(started.draft.kwitansi.number).toBe('KW-2027-0002');
    expect(started.draft.payerName).toBe('');

    // Undo mengembalikan draf yang sudah diedit, bukan contoh lagi.
    const undone = editorReducer(started, undoAction());
    expect(undone.draft).toBe(edited.draft);
    expect(undone.draft.sampleMode).toBe(false);

    // Mulai baru langsung dari contoh tetap 0001; undo mengembalikan contoh.
    const direct = editorReducer(sample, createStartNewAction(sample, sampleNow));
    expect(direct.draft.kwitansi.number).toBe('KW-2027-0001');
    expect(direct.draft.sampleMode).toBe(false);
    const restored = editorReducer(direct, undoAction());
    expect(restored.draft).toBe(sample.draft);
    expect(restored.draft.sampleMode).toBe(true);
  });

  it('setiap edit nyata dari contoh menetapkan sampleMode false; no-op bukan edit', () => {
    const sampleNow = new Date(2027, 0, 5, 9, 30);
    const sample = createEditorState(createSampleState(sampleNow));

    const edited = [
      ['number', editorReducer(sample, setFieldAction('kwitansi.number', 'KW-2027-0099'))],
      ['receivedDate', editorReducer(sample, setFieldAction('kwitansi.receivedDate', '2027-01-06'))],
      ['payerName', editorReducer(sample, setFieldAction('payerName', 'Uji'))],
      ['amount', editorReducer(sample, setFieldAction('amount', 3000000))],
      ['purpose', editorReducer(sample, setFieldAction('purpose', 'Uji'))],
      ['paymentMethod', editorReducer(sample, setFieldAction('paymentMethod', 'QRIS'))],
      ['paymentDetail', editorReducer(sample, setFieldAction('paymentDetail', 'QRIS BCA'))],
      ['reference', editorReducer(sample, setFieldAction('reference', 'INV-1'))],
      ['place', editorReducer(sample, setFieldAction('place', 'Jakarta'))],
      ['recipientName', editorReducer(sample, setFieldAction('recipientName', 'Uji'))],
      ['recipientTitle', editorReducer(sample, setFieldAction('recipientTitle', 'Uji'))],
      ['notes', editorReducer(sample, setFieldAction('notes', 'Uji'))],
    ] as const;
    for (const [label, next] of edited) {
      expect(next.draft.sampleMode, label).toBe(false);
    }

    // Edit yang tidak mengubah nilai bukan "edit nyata": contoh tetap contoh.
    const noop = editorReducer(sample, setFieldAction('payerName', sample.draft.payerName));
    expect(noop.draft).toBe(sample.draft);
    expect(noop.draft.sampleMode).toBe(true);
    const invalidMethod = editorReducer(sample, setFieldAction('paymentMethod', 'Cek'));
    expect(invalidMethod.draft).toBe(sample.draft);
    expect(invalidMethod.draft.sampleMode).toBe(true);

    // Nomor kosong pada contoh yang diisi fallback juga dihitung edit nyata.
    const blank = createEditorState({
      ...createSampleState(sampleNow),
      kwitansi: { ...createSampleState(sampleNow).kwitansi, number: '' },
    });
    const filled = editorReducer(blank, fillDefaultNumberAction(sampleNow));
    expect(filled.draft.kwitansi.number).toBe('KW-2027-0001');
    expect(filled.draft.sampleMode).toBe(false);
  });
});
