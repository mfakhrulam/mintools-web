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

/** Contoh data bukan lagi "contoh" begitu pengguna mengedit draf. */
function markSampleEdited<T extends { sampleMode: boolean }>(draft: T, previous: T): T {
  if (!draft.sampleMode || draft === previous) return draft;
  return { ...draft, sampleMode: false };
}

function setDraftField(
  draft: InvoiceState,
  path: EditableFieldPath,
  value: string | number,
): InvoiceState {
  switch (path) {
    case 'invoice.number': {
      const number = limited(value, 80);
      if (draft.invoice.number === number) return draft;
      return { ...draft, invoice: { ...draft.invoice, number } };
    }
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
    case 'payment.bank': {
      const bank = limited(value, 80);
      if (draft.payment.bank === bank) return draft;
      return { ...draft, payment: { ...draft.payment, bank } };
    }
    case 'payment.accountName': {
      const accountName = limited(value, 120);
      if (draft.payment.accountName === accountName) return draft;
      return { ...draft, payment: { ...draft.payment, accountName } };
    }
    case 'payment.accountNumber': {
      const accountNumber = limited(value, 80);
      if (draft.payment.accountNumber === accountNumber) return draft;
      return { ...draft, payment: { ...draft.payment, accountNumber } };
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
  draft: InvoiceState,
  id: string,
  field: ItemField,
  value: string | number,
): InvoiceState {
  const item = draft.items.find((candidate) => candidate.id === id);
  if (!item) return draft;

  let nextItem: InvoiceItem;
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
      const next = markSampleEdited(draft, state.draft);
      if (next === state.draft && state.undo === null) return state;
      return { draft: next, undo: null };
    }
    case 'invoice/set-item-field': {
      const draft = setDraftItemField(state.draft, action.id, action.field, action.value);
      const next = markSampleEdited(draft, state.draft);
      if (next === state.draft && state.undo === null) return state;
      return { draft: next, undo: null };
    }
    case 'invoice/add-item': {
      if (state.draft.items.length >= MAX_ITEMS) return state;
      const draft = { ...state.draft, items: [...state.draft.items, action.item] };
      return { draft: markSampleEdited(draft, state.draft), undo: null };
    }
    case 'invoice/remove-item': {
      if (!state.draft.items.some((item) => item.id === action.id)) return state;
      const nextItems =
        state.draft.items.length <= 1
          ? [action.replacement ?? newItem()]
          : state.draft.items.filter((item) => item.id !== action.id);
      const draft = { ...state.draft, items: nextItems };
      return { draft: markSampleEdited(draft, state.draft), undo: null };
    }
    case 'invoice/apply-tax-preset': {
      const rate = clamp(nonNegative(action.rate), 0, 100);
      const taxLabel = rate > 0 ? 'PPN' : state.draft.taxLabel;
      const draft = { ...state.draft, taxRate: rate, taxLabel };
      return { draft: markSampleEdited(draft, state.draft), undo: null };
    }
    case 'invoice/fill-default-number': {
      if (state.draft.invoice.number.trim() !== '') {
        return state.undo ? { draft: state.draft, undo: null } : state;
      }
      const draft = {
        ...state.draft,
        invoice: { ...state.draft.invoice, number: action.fallback },
      };
      return { draft: markSampleEdited(draft, state.draft), undo: null };
    }
    case 'invoice/fill-default-tax-label': {
      if (state.draft.taxLabel.trim() !== '') {
        return state.undo ? { draft: state.draft, undo: null } : state;
      }
      const draft = { ...state.draft, taxLabel: 'PPN' };
      return { draft: markSampleEdited(draft, state.draft), undo: null };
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
