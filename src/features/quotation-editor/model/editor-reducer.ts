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

/** Contoh data bukan lagi "contoh" begitu pengguna mengedit draf. */
function markSampleEdited<T extends { sampleMode: boolean }>(draft: T, previous: T): T {
  if (!draft.sampleMode || draft === previous) return draft;
  return { ...draft, sampleMode: false };
}

function setDraftField(
  draft: QuotationState,
  path: EditableFieldPath,
  value: string | number,
): QuotationState {
  switch (path) {
    case 'quotation.number': {
      const number = limited(value, 80);
      if (draft.quotation.number === number) return draft;
      return { ...draft, quotation: { ...draft.quotation, number } };
    }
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
    case 'from.name': {
      const name = limited(value, 120);
      if (draft.from.name === name) return draft;
      return { ...draft, from: { ...draft.from, name } };
    }
    case 'from.email': {
      const email = limited(value, 160);
      if (draft.from.email === email) return draft;
      return { ...draft, from: { ...draft.from, email } };
    }
    case 'from.phone': {
      const phone = limited(value, 60);
      if (draft.from.phone === phone) return draft;
      return { ...draft, from: { ...draft.from, phone } };
    }
    case 'from.address': {
      const address = limited(value, 400);
      if (draft.from.address === address) return draft;
      return { ...draft, from: { ...draft.from, address } };
    }
    case 'to.name': {
      const name = limited(value, 120);
      if (draft.to.name === name) return draft;
      return { ...draft, to: { ...draft.to, name } };
    }
    case 'to.email': {
      const email = limited(value, 160);
      if (draft.to.email === email) return draft;
      return { ...draft, to: { ...draft.to, email } };
    }
    case 'to.phone': {
      const phone = limited(value, 60);
      if (draft.to.phone === phone) return draft;
      return { ...draft, to: { ...draft.to, phone } };
    }
    case 'to.address': {
      const address = limited(value, 400);
      if (draft.to.address === address) return draft;
      return { ...draft, to: { ...draft.to, address } };
    }
    case 'discount': {
      const discount = clamp(nonNegative(value), 0, MAX_AMOUNT);
      if (draft.discount === discount) return draft;
      return { ...draft, discount };
    }
    case 'taxLabel': {
      const taxLabel = limited(value, 30);
      if (draft.taxLabel === taxLabel) return draft;
      return { ...draft, taxLabel };
    }
    case 'taxRate': {
      const taxRate = clamp(nonNegative(value), 0, 100);
      if (draft.taxRate === taxRate) return draft;
      return { ...draft, taxRate };
    }
    case 'terms': {
      const terms = limited(value, 2000);
      if (draft.terms === terms) return draft;
      return { ...draft, terms };
    }
    case 'notes': {
      const notes = limited(value, 1500);
      if (draft.notes === notes) return draft;
      return { ...draft, notes };
    }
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
  const item = draft.items.find((candidate) => candidate.id === id);
  if (!item) return draft;

  let nextItem: QuotationItem;
  if (field === 'description') {
    const description = limited(value, 300);
    nextItem = item.description === description ? item : { ...item, description };
  } else if (field === 'qty') {
    const qty = clamp(nonNegative(value), 0, MAX_QTY);
    nextItem = item.qty === qty ? item : { ...item, qty };
  } else {
    const unitPrice = clamp(nonNegative(value), 0, MAX_AMOUNT);
    nextItem = item.unitPrice === unitPrice ? item : { ...item, unitPrice };
  }
  if (nextItem === item) return draft;
  return { ...draft, items: draft.items.map((candidate) => (candidate.id === id ? nextItem : candidate)) };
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
      const next = markSampleEdited(draft, state.draft);
      if (next === state.draft && state.undo === null) return state;
      return { draft: next, undo: null };
    }
    case 'quotation/set-item-field': {
      const draft = setDraftItemField(state.draft, action.id, action.field, action.value);
      const next = markSampleEdited(draft, state.draft);
      if (next === state.draft && state.undo === null) return state;
      return { draft: next, undo: null };
    }
    case 'quotation/add-item': {
      if (state.draft.items.length >= MAX_ITEMS) return state;
      const draft = { ...state.draft, items: [...state.draft.items, action.item] };
      return { draft: markSampleEdited(draft, state.draft), undo: null };
    }
    case 'quotation/remove-item': {
      if (!state.draft.items.some((item) => item.id === action.id)) return state;
      const nextItems =
        state.draft.items.length <= 1
          ? [action.replacement ?? newItem()]
          : state.draft.items.filter((item) => item.id !== action.id);
      const draft = { ...state.draft, items: nextItems };
      return { draft: markSampleEdited(draft, state.draft), undo: null };
    }
    case 'quotation/apply-tax-preset': {
      const rate = clamp(nonNegative(action.rate), 0, 100);
      const taxLabel = rate > 0 ? 'PPN' : state.draft.taxLabel;
      const draft = { ...state.draft, taxRate: rate, taxLabel };
      return { draft: markSampleEdited(draft, state.draft), undo: null };
    }
    case 'quotation/fill-default-number': {
      if (state.draft.quotation.number.trim() !== '') {
        return state.undo ? { draft: state.draft, undo: null } : state;
      }
      const draft = {
        ...state.draft,
        quotation: { ...state.draft.quotation, number: action.fallback },
      };
      return { draft: markSampleEdited(draft, state.draft), undo: null };
    }
    case 'quotation/fill-default-tax-label': {
      if (state.draft.taxLabel.trim() !== '') {
        return state.undo ? { draft: state.draft, undo: null } : state;
      }
      const draft = { ...state.draft, taxLabel: 'PPN' };
      return { draft: markSampleEdited(draft, state.draft), undo: null };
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
