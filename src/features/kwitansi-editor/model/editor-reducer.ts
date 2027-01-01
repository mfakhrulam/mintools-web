import {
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
  incrementKwitansiNumber,
  isPaymentMethod,
  isValidISODate,
  nextKwitansiNumber,
  normalizeAmount,
  type KwitansiState,
} from '@/entities/kwitansi';

/** Path field yang bisa diedit lewat form. */
export type EditableFieldPath =
  | 'kwitansi.number'
  | 'kwitansi.receivedDate'
  | 'payerName'
  | 'amount'
  | 'purpose'
  | 'paymentMethod'
  | 'paymentDetail'
  | 'reference'
  | 'place'
  | 'recipientName'
  | 'recipientTitle'
  | 'notes';

export interface UndoState {
  snapshot: KwitansiState;
  message: string;
}

export interface EditorState {
  draft: KwitansiState;
  undo: UndoState | null;
}

export type EditorAction =
  | { type: 'kwitansi/hydrate'; kwitansi: KwitansiState }
  | { type: 'kwitansi/set-field'; path: EditableFieldPath; value: string | number }
  | { type: 'kwitansi/fill-default-number'; fallback: string }
  | { type: 'kwitansi/start-new'; next: KwitansiState; message: string }
  | { type: 'kwitansi/load-sample'; next: KwitansiState; message: string }
  | { type: 'kwitansi/undo' }
  | { type: 'kwitansi/dismiss-undo' };

export function createEditorState(initial: KwitansiState): EditorState {
  return { draft: initial, undo: null };
}

/* ------------------------------ action creators ------------------------------ */

export function hydrateAction(kwitansi: KwitansiState): EditorAction {
  return { type: 'kwitansi/hydrate', kwitansi };
}

export function setFieldAction(path: EditableFieldPath, value: string | number): EditorAction {
  return { type: 'kwitansi/set-field', path, value };
}

export function fillDefaultNumberAction(now: Date = new Date()): EditorAction {
  return { type: 'kwitansi/fill-default-number', fallback: nextKwitansiNumber(now) };
}

/**
 * "Mulai baru": nomor naik dari kwitansi sebelumnya, kecuali sebelumnya masih
 * contoh (sampleMode) → mulai dari 0001. Selalu bisa di-undo.
 */
export function createStartNewAction(state: EditorState, now: Date = new Date()): EditorAction {
  const next = createEmptyState(now);
  const wasSample = state.draft.sampleMode;
  next.kwitansi.number = wasSample
    ? nextKwitansiNumber(now)
    : incrementKwitansiNumber(state.draft.kwitansi.number, now);
  return {
    type: 'kwitansi/start-new',
    next,
    message: wasSample
      ? 'Formulir kosong siap diisi.'
      : 'Kwitansi baru dibuat. Nomor kwitansi sudah dinaikkan.',
  };
}

export function createLoadSampleAction(state: EditorState, now: Date = new Date()): EditorAction {
  return {
    type: 'kwitansi/load-sample',
    next: createSampleState(now),
    message: 'Contoh data dimuat. Nomor kwitansi contoh mulai dari 0001.',
  };
}

export function undoAction(): EditorAction {
  return { type: 'kwitansi/undo' };
}

export function dismissUndoAction(): EditorAction {
  return { type: 'kwitansi/dismiss-undo' };
}

/* --------------------------------- helpers --------------------------------- */

function limited(value: string | number, maxLength: number): string {
  return String(value).slice(0, maxLength);
}

/** Contoh data bukan lagi "contoh" begitu pengguna mengedit draf. */
function markSampleEdited<T extends { sampleMode: boolean }>(draft: T, previous: T): T {
  if (!draft.sampleMode || draft === previous) return draft;
  return { ...draft, sampleMode: false };
}

function setDraftField(
  draft: KwitansiState,
  path: EditableFieldPath,
  value: string | number,
): KwitansiState {
  switch (path) {
    case 'kwitansi.number': {
      const number = limited(value, MAX_NUMBER);
      if (draft.kwitansi.number === number) return draft;
      return { ...draft, kwitansi: { ...draft.kwitansi, number } };
    }
    case 'kwitansi.receivedDate': {
      const receivedDate = typeof value === 'string' && isValidISODate(value) ? value : '';
      if (draft.kwitansi.receivedDate === receivedDate) return draft;
      return { ...draft, kwitansi: { ...draft.kwitansi, receivedDate } };
    }
    case 'payerName': {
      const payerName = limited(value, MAX_PAYER_NAME);
      if (draft.payerName === payerName) return draft;
      return { ...draft, payerName };
    }
    case 'amount': {
      const amount = normalizeAmount(value);
      if (draft.amount === amount) return draft;
      return { ...draft, amount };
    }
    case 'purpose': {
      const purpose = limited(value, MAX_PURPOSE);
      if (draft.purpose === purpose) return draft;
      return { ...draft, purpose };
    }
    case 'paymentMethod': {
      if (!isPaymentMethod(value)) return draft;
      if (draft.paymentMethod === value) return draft;
      return { ...draft, paymentMethod: value };
    }
    case 'paymentDetail': {
      const paymentDetail = limited(value, MAX_PAYMENT_DETAIL);
      if (draft.paymentDetail === paymentDetail) return draft;
      return { ...draft, paymentDetail };
    }
    case 'reference': {
      const reference = limited(value, MAX_REFERENCE);
      if (draft.reference === reference) return draft;
      return { ...draft, reference };
    }
    case 'place': {
      const place = limited(value, MAX_PLACE);
      if (draft.place === place) return draft;
      return { ...draft, place };
    }
    case 'recipientName': {
      const recipientName = limited(value, MAX_RECIPIENT_NAME);
      if (draft.recipientName === recipientName) return draft;
      return { ...draft, recipientName };
    }
    case 'recipientTitle': {
      const recipientTitle = limited(value, MAX_RECIPIENT_TITLE);
      if (draft.recipientTitle === recipientTitle) return draft;
      return { ...draft, recipientTitle };
    }
    case 'notes': {
      const notes = limited(value, MAX_NOTES);
      if (draft.notes === notes) return draft;
      return { ...draft, notes };
    }
    default:
      return draft;
  }
}

/* --------------------------------- reducer --------------------------------- */

/**
 * Reducer murni untuk editor Kwitansi. Date/ID dibuat di action creator atau
 * diterima lewat action, sehingga reducer mudah diuji dan deterministik.
 * Setiap edit yang benar-benar mengubah draf mematikan `sampleMode` dan
 * membatalkan undo "Mulai baru"/"Muat contoh".
 */
export function editorReducer(state: EditorState, action: EditorAction): EditorState {
  switch (action.type) {
    case 'kwitansi/hydrate':
      return { draft: action.kwitansi, undo: null };
    case 'kwitansi/undo':
      return state.undo ? { draft: state.undo.snapshot, undo: null } : state;
    case 'kwitansi/dismiss-undo':
      return state.undo ? { ...state, undo: null } : state;
    case 'kwitansi/set-field': {
      const draft = setDraftField(state.draft, action.path, action.value);
      const next = markSampleEdited(draft, state.draft);
      if (next === state.draft && state.undo === null) return state;
      return { draft: next, undo: null };
    }
    case 'kwitansi/fill-default-number': {
      if (state.draft.kwitansi.number.trim() !== '') {
        return state.undo ? { draft: state.draft, undo: null } : state;
      }
      const draft = {
        ...state.draft,
        kwitansi: { ...state.draft.kwitansi, number: action.fallback },
      };
      return { draft: markSampleEdited(draft, state.draft), undo: null };
    }
    case 'kwitansi/start-new':
    case 'kwitansi/load-sample':
      return {
        draft: action.next,
        undo: { snapshot: state.draft, message: action.message },
      };
    default:
      return state;
  }
}
