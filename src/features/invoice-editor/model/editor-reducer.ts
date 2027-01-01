import {
  MAX_AMOUNT,
  MAX_ITEMS,
  MAX_QTY,
  addDaysISO,
  clamp,
  createEmptyState,
  createSampleState,
  incrementInvoiceNumber,
  isValidISODate,
  newItem,
  nextInvoiceNumber,
  nonNegative,
  type InvoiceItem,
  type InvoiceState,
} from '@/entities/invoice';

/** Path field yang bisa diedit lewat form (di luar item). */
export type EditableFieldPath =
  | 'invoice.number'
  | 'invoice.issueDate'
  | 'invoice.dueDate'
  | 'from.name'
  | 'from.email'
  | 'from.phone'
  | 'from.address'
  | 'to.name'
  | 'to.email'
  | 'to.address'
  | 'discount'
  | 'taxLabel'
  | 'taxRate'
  | 'payment.bank'
  | 'payment.accountName'
  | 'payment.accountNumber'
  | 'notes';

export type ItemField = 'description' | 'qty' | 'unitPrice';

export interface UndoState {
  snapshot: InvoiceState;
  message: string;
}

export interface EditorState {
  draft: InvoiceState;
  undo: UndoState | null;
}

export type EditorAction =
  | { type: 'invoice/hydrate'; invoice: InvoiceState }
  | { type: 'invoice/set-field'; path: EditableFieldPath; value: string | number }
  | { type: 'invoice/set-item-field'; id: string; field: ItemField; value: string | number }
  | { type: 'invoice/add-item'; item: InvoiceItem }
  | { type: 'invoice/remove-item'; id: string; replacement: InvoiceItem | null }
  | { type: 'invoice/apply-tax-preset'; rate: number }
  | { type: 'invoice/fill-default-number'; fallback: string }
  | { type: 'invoice/fill-default-tax-label' }
  | { type: 'invoice/start-new'; next: InvoiceState; message: string }
  | { type: 'invoice/load-sample'; next: InvoiceState; message: string }
  | { type: 'invoice/undo' }
  | { type: 'invoice/dismiss-undo' };

export function createEditorState(initial: InvoiceState): EditorState {
  return { draft: initial, undo: null };
}

/* ------------------------------ action creators ------------------------------ */

export function hydrateAction(invoice: InvoiceState): EditorAction {
  return { type: 'invoice/hydrate', invoice };
}

export function setFieldAction(path: EditableFieldPath, value: string | number): EditorAction {
  return { type: 'invoice/set-field', path, value };
}

export function setItemFieldAction(
  id: string,
  field: ItemField,
  value: string | number,
): EditorAction {
  return { type: 'invoice/set-item-field', id, field, value };
}

export function addItemAction(item: InvoiceItem = newItem()): EditorAction {
  return { type: 'invoice/add-item', item };
}

/** Saat hanya tersisa satu item, penghapusan menggantinya dengan item kosong baru. */
export function removeItemAction(draft: InvoiceState, id: string): EditorAction {
  const replacement = draft.items.length <= 1 ? newItem() : null;
  return { type: 'invoice/remove-item', id, replacement };
}

export function applyTaxPresetAction(rate: number): EditorAction {
  return { type: 'invoice/apply-tax-preset', rate };
}

export function fillDefaultNumberAction(now: Date = new Date()): EditorAction {
  return { type: 'invoice/fill-default-number', fallback: nextInvoiceNumber(now) };
}

export function fillDefaultTaxLabelAction(): EditorAction {
  return { type: 'invoice/fill-default-tax-label' };
}

/**
 * "Mulai baru": nomor naik dari invoice sebelumnya, kecuali sebelumnya masih
 * contoh (sampleMode) → mulai dari 0001. Selalu bisa di-undo.
 */
export function createStartNewAction(state: EditorState, now: Date = new Date()): EditorAction {
  const next = createEmptyState(now);
  const wasSample = state.draft.sampleMode;
  next.invoice.number = wasSample
    ? nextInvoiceNumber(now)
    : incrementInvoiceNumber(state.draft.invoice.number, now);
  return {
    type: 'invoice/start-new',
    next,
    message: wasSample
      ? 'Formulir kosong siap diisi.'
      : 'Invoice baru dibuat. Nomor invoice sudah dinaikkan.',
  };
}

export function createLoadSampleAction(state: EditorState, now: Date = new Date()): EditorAction {
  return {
    type: 'invoice/load-sample',
    next: createSampleState(now),
    message: 'Contoh data dimuat. Nomor invoice contoh mulai dari 0001.',
  };
}

export function undoAction(): EditorAction {
  return { type: 'invoice/undo' };
}

export function dismissUndoAction(): EditorAction {
  return { type: 'invoice/dismiss-undo' };
}

/* --------------------------------- helpers --------------------------------- */

function limited(value: string | number, maxLength: number): string {
  return String(value).slice(0, maxLength);
}

function setDraftField(
  draft: InvoiceState,
  path: EditableFieldPath,
  value: string | number,
): InvoiceState {
  switch (path) {
    case 'invoice.number':
      return { ...draft, invoice: { ...draft.invoice, number: limited(value, 80) } };
    case 'invoice.issueDate': {
      const previous = draft.invoice;
      const nextIssue = typeof value === 'string' && isValidISODate(value) ? value : '';
      // Jatuh tempo ikut bergeser +14 hari selama masih mengikuti bawaan.
      const dueWasDefault =
        previous.issueDate !== '' && previous.dueDate === addDaysISO(previous.issueDate, 14);
      const dueDate =
        dueWasDefault && nextIssue !== '' ? addDaysISO(nextIssue, 14) : previous.dueDate;
      if (previous.issueDate === nextIssue && previous.dueDate === dueDate) return draft;
      return { ...draft, invoice: { ...previous, issueDate: nextIssue, dueDate } };
    }
    case 'invoice.dueDate': {
      const dueDate = typeof value === 'string' && isValidISODate(value) ? value : '';
      if (draft.invoice.dueDate === dueDate) return draft;
      return { ...draft, invoice: { ...draft.invoice, dueDate } };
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
    case 'to.address':
      return { ...draft, to: { ...draft.to, address: limited(value, 400) } };
    case 'discount':
      return { ...draft, discount: clamp(nonNegative(value), 0, MAX_AMOUNT) };
    case 'taxLabel':
      return { ...draft, taxLabel: limited(value, 30) };
    case 'taxRate':
      return { ...draft, taxRate: clamp(nonNegative(value), 0, 100) };
    case 'payment.bank':
      return { ...draft, payment: { ...draft.payment, bank: limited(value, 80) } };
    case 'payment.accountName':
      return { ...draft, payment: { ...draft.payment, accountName: limited(value, 120) } };
    case 'payment.accountNumber':
      return { ...draft, payment: { ...draft.payment, accountNumber: limited(value, 80) } };
    case 'notes':
      return { ...draft, notes: limited(value, 1500) };
    default:
      return draft;
  }
}

function setDraftItemField(
  draft: InvoiceState,
  id: string,
  field: ItemField,
  value: string | number,
): InvoiceState {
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
 * Reducer murni untuk editor invoice. Date/ID dibuat di action creator atau
 * diterima lewat action, sehingga reducer mudah diuji dan deterministik.
 * Setiap edit membatalkan undo "Mulai baru"/"Muat contoh".
 */
export function editorReducer(state: EditorState, action: EditorAction): EditorState {
  switch (action.type) {
    case 'invoice/hydrate':
      return { draft: action.invoice, undo: null };
    case 'invoice/undo':
      return state.undo ? { draft: state.undo.snapshot, undo: null } : state;
    case 'invoice/dismiss-undo':
      return state.undo ? { ...state, undo: null } : state;
    case 'invoice/set-field': {
      const draft = setDraftField(state.draft, action.path, action.value);
      if (draft === state.draft && state.undo === null) return state;
      return { draft, undo: null };
    }
    case 'invoice/set-item-field': {
      const draft = setDraftItemField(state.draft, action.id, action.field, action.value);
      if (draft === state.draft && state.undo === null) return state;
      return { draft, undo: null };
    }
    case 'invoice/add-item': {
      if (state.draft.items.length >= MAX_ITEMS) return state;
      return { draft: { ...state.draft, items: [...state.draft.items, action.item] }, undo: null };
    }
    case 'invoice/remove-item': {
      if (!state.draft.items.some((item) => item.id === action.id)) return state;
      const nextItems =
        state.draft.items.length <= 1
          ? [action.replacement ?? newItem()]
          : state.draft.items.filter((item) => item.id !== action.id);
      return { draft: { ...state.draft, items: nextItems }, undo: null };
    }
    case 'invoice/apply-tax-preset': {
      const rate = clamp(nonNegative(action.rate), 0, 100);
      const taxLabel = rate > 0 ? 'PPN' : state.draft.taxLabel;
      return { draft: { ...state.draft, taxRate: rate, taxLabel }, undo: null };
    }
    case 'invoice/fill-default-number': {
      if (state.draft.invoice.number.trim() !== '') {
        return state.undo ? { draft: state.draft, undo: null } : state;
      }
      return {
        draft: {
          ...state.draft,
          invoice: { ...state.draft.invoice, number: action.fallback },
        },
        undo: null,
      };
    }
    case 'invoice/fill-default-tax-label': {
      if (state.draft.taxLabel.trim() !== '') {
        return state.undo ? { draft: state.draft, undo: null } : state;
      }
      return { draft: { ...state.draft, taxLabel: 'PPN' }, undo: null };
    }
    case 'invoice/start-new':
    case 'invoice/load-sample':
      return {
        draft: action.next,
        undo: { snapshot: state.draft, message: action.message },
      };
    default:
      return state;
  }
}
