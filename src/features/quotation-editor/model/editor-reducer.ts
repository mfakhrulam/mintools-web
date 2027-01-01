import {
  MAX_AMOUNT,
  MAX_ITEMS,
  MAX_QTY,
  VALIDITY_DAYS,
  addDaysISO,
  clamp,
  createEmptyState,
  createSampleState,
  incrementQuotationNumber,
  isValidISODate,
  newItem,
  nextQuotationNumber,
  nonNegative,
  type QuotationItem,
  type QuotationState,
} from '@/entities/quotation';

/** Path field yang bisa diedit lewat form (di luar item). */
export type EditableFieldPath =
  | 'quotation.number'
  | 'quotation.issueDate'
  | 'quotation.validUntil'
  | 'from.name'
  | 'from.email'
  | 'from.phone'
  | 'from.address'
  | 'to.name'
  | 'to.email'
  | 'to.phone'
  | 'to.address'
  | 'discount'
  | 'taxLabel'
  | 'taxRate'
  | 'terms'
  | 'notes';

export type ItemField = 'description' | 'qty' | 'unitPrice';

export interface UndoState {
  snapshot: QuotationState;
  message: string;
}

export interface EditorState {
  draft: QuotationState;
  undo: UndoState | null;
}

export type EditorAction =
  | { type: 'quotation/hydrate'; quotation: QuotationState }
  | { type: 'quotation/set-field'; path: EditableFieldPath; value: string | number }
  | { type: 'quotation/set-item-field'; id: string; field: ItemField; value: string | number }
  | { type: 'quotation/add-item'; item: QuotationItem }
  | { type: 'quotation/remove-item'; id: string; replacement: QuotationItem | null }
  | { type: 'quotation/apply-tax-preset'; rate: number }
  | { type: 'quotation/fill-default-number'; fallback: string }
  | { type: 'quotation/fill-default-tax-label' }
  | { type: 'quotation/start-new'; next: QuotationState; message: string }
  | { type: 'quotation/load-sample'; next: QuotationState; message: string }
  | { type: 'quotation/undo' }
  | { type: 'quotation/dismiss-undo' };

export function createEditorState(initial: QuotationState): EditorState {
  return { draft: initial, undo: null };
}

/* ------------------------------ action creators ------------------------------ */

export function hydrateAction(quotation: QuotationState): EditorAction {
  return { type: 'quotation/hydrate', quotation };
}

export function setFieldAction(path: EditableFieldPath, value: string | number): EditorAction {
  return { type: 'quotation/set-field', path, value };
}

export function setItemFieldAction(
  id: string,
  field: ItemField,
  value: string | number,
): EditorAction {
  return { type: 'quotation/set-item-field', id, field, value };
}

export function addItemAction(item: QuotationItem = newItem()): EditorAction {
  return { type: 'quotation/add-item', item };
}

/** Saat hanya tersisa satu item, penghapusan menggantinya dengan item kosong baru. */
export function removeItemAction(draft: QuotationState, id: string): EditorAction {
  const replacement = draft.items.length <= 1 ? newItem() : null;
  return { type: 'quotation/remove-item', id, replacement };
}

export function applyTaxPresetAction(rate: number): EditorAction {
  return { type: 'quotation/apply-tax-preset', rate };
}

export function fillDefaultNumberAction(now: Date = new Date()): EditorAction {
  return { type: 'quotation/fill-default-number', fallback: nextQuotationNumber(now) };
}

export function fillDefaultTaxLabelAction(): EditorAction {
  return { type: 'quotation/fill-default-tax-label' };
}

/**
 * "Mulai baru": nomor naik dari penawaran sebelumnya, kecuali sebelumnya masih
 * contoh (sampleMode) → mulai dari 0001. Selalu bisa di-undo.
 */
export function createStartNewAction(state: EditorState, now: Date = new Date()): EditorAction {
  const next = createEmptyState(now);
  const wasSample = state.draft.sampleMode;
  next.quotation.number = wasSample
    ? nextQuotationNumber(now)
    : incrementQuotationNumber(state.draft.quotation.number, now);
  return {
    type: 'quotation/start-new',
    next,
    message: wasSample
      ? 'Formulir kosong siap diisi.'
      : 'Penawaran baru dibuat. Nomor penawaran sudah dinaikkan.',
  };
}

export function createLoadSampleAction(state: EditorState, now: Date = new Date()): EditorAction {
  return {
    type: 'quotation/load-sample',
    next: createSampleState(now),
    message: 'Contoh data dimuat. Nomor penawaran contoh mulai dari 0001.',
  };
}

export function undoAction(): EditorAction {
  return { type: 'quotation/undo' };
}

export function dismissUndoAction(): EditorAction {
  return { type: 'quotation/dismiss-undo' };
}

/* --------------------------------- helpers --------------------------------- */

function limited(value: string | number, maxLength: number): string {
  return String(value).slice(0, maxLength);
}

function setDraftField(
  draft: QuotationState,
  path: EditableFieldPath,
  value: string | number,
): QuotationState {
  switch (path) {
    case 'quotation.number':
      return { ...draft, quotation: { ...draft.quotation, number: limited(value, 80) } };
    case 'quotation.issueDate': {
      const previous = draft.quotation;
      const nextIssue = typeof value === 'string' && isValidISODate(value) ? value : '';
      // Masa berlaku ikut bergeser +14 hari selama masih mengikuti bawaan.
      const validWasDefault =
        previous.issueDate !== '' &&
        previous.validUntil === addDaysISO(previous.issueDate, VALIDITY_DAYS);
      const validUntil =
        validWasDefault && nextIssue !== ''
          ? addDaysISO(nextIssue, VALIDITY_DAYS)
          : previous.validUntil;
      if (previous.issueDate === nextIssue && previous.validUntil === validUntil) return draft;
      return { ...draft, quotation: { ...previous, issueDate: nextIssue, validUntil } };
    }
    case 'quotation.validUntil': {
      const validUntil = typeof value === 'string' && isValidISODate(value) ? value : '';
      if (draft.quotation.validUntil === validUntil) return draft;
      return { ...draft, quotation: { ...draft.quotation, validUntil } };
    }
    case 'from.name':
      return { ...draft, from: { ...draft.from, name: limited(value, 120) } };
    case 'from.email':
      return { ...draft, from: { ...draft.from, email: limited(value, 160) } };
    case 'from.phone':
      return { ...draft, from: { ...draft.from, phone: limited(value, 60) } };
    case 'from.address':
      return { ...draft, from: { ...draft.from, address: limited(value, 400) } };
    case 'to.name':
      return { ...draft, to: { ...draft.to, name: limited(value, 120) } };
    case 'to.email':
      return { ...draft, to: { ...draft.to, email: limited(value, 160) } };
    case 'to.phone':
      return { ...draft, to: { ...draft.to, phone: limited(value, 60) } };
    case 'to.address':
      return { ...draft, to: { ...draft.to, address: limited(value, 400) } };
    case 'discount':
      return { ...draft, discount: clamp(nonNegative(value), 0, MAX_AMOUNT) };
    case 'taxLabel':
      return { ...draft, taxLabel: limited(value, 30) };
    case 'taxRate':
      return { ...draft, taxRate: clamp(nonNegative(value), 0, 100) };
    case 'terms':
      return { ...draft, terms: limited(value, 2000) };
    case 'notes':
      return { ...draft, notes: limited(value, 1500) };
    default:
      return draft;
  }
}

function setDraftItemField(
  draft: QuotationState,
  id: string,
  field: ItemField,
  value: string | number,
): QuotationState {
  let found = false;
  const items = draft.items.map((item) => {
    if (item.id !== id) return item;
    found = true;
    if (field === 'description') return { ...item, description: limited(value, 300) };
    if (field === 'qty') return { ...item, qty: clamp(nonNegative(value), 0, MAX_QTY) };
    return { ...item, unitPrice: clamp(nonNegative(value), 0, MAX_AMOUNT) };
  });
  return found ? { ...draft, items } : draft;
}

/* --------------------------------- reducer --------------------------------- */

/**
 * Reducer murni untuk editor Surat Penawaran. Date/ID dibuat di action creator
 * atau diterima lewat action, sehingga reducer mudah diuji dan deterministik.
 * Setiap edit membatalkan undo "Mulai baru"/"Muat contoh".
 */
export function editorReducer(state: EditorState, action: EditorAction): EditorState {
  switch (action.type) {
    case 'quotation/hydrate':
      return { draft: action.quotation, undo: null };
    case 'quotation/undo':
      return state.undo ? { draft: state.undo.snapshot, undo: null } : state;
    case 'quotation/dismiss-undo':
      return state.undo ? { ...state, undo: null } : state;
    case 'quotation/set-field': {
      const draft = setDraftField(state.draft, action.path, action.value);
      if (draft === state.draft && state.undo === null) return state;
      return { draft, undo: null };
    }
    case 'quotation/set-item-field': {
      const draft = setDraftItemField(state.draft, action.id, action.field, action.value);
      if (draft === state.draft && state.undo === null) return state;
      return { draft, undo: null };
    }
    case 'quotation/add-item': {
      if (state.draft.items.length >= MAX_ITEMS) return state;
      return {
        draft: { ...state.draft, items: [...state.draft.items, action.item] },
        undo: null,
      };
    }
    case 'quotation/remove-item': {
      if (!state.draft.items.some((item) => item.id === action.id)) return state;
      const nextItems =
        state.draft.items.length <= 1
          ? [action.replacement ?? newItem()]
          : state.draft.items.filter((item) => item.id !== action.id);
      return { draft: { ...state.draft, items: nextItems }, undo: null };
    }
    case 'quotation/apply-tax-preset': {
      const rate = clamp(nonNegative(action.rate), 0, 100);
      const taxLabel = rate > 0 ? 'PPN' : state.draft.taxLabel;
      return { draft: { ...state.draft, taxRate: rate, taxLabel }, undo: null };
    }
    case 'quotation/fill-default-number': {
      if (state.draft.quotation.number.trim() !== '') {
        return state.undo ? { draft: state.draft, undo: null } : state;
      }
      return {
        draft: {
          ...state.draft,
          quotation: { ...state.draft.quotation, number: action.fallback },
        },
        undo: null,
      };
    }
    case 'quotation/fill-default-tax-label': {
      if (state.draft.taxLabel.trim() !== '') {
        return state.undo ? { draft: state.draft, undo: null } : state;
      }
      return { draft: { ...state.draft, taxLabel: 'PPN' }, undo: null };
    }
    case 'quotation/start-new':
    case 'quotation/load-sample':
      return {
        draft: action.next,
        undo: { snapshot: state.draft, message: action.message },
      };
    default:
      return state;
  }
}
