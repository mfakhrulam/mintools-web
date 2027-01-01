import { addDaysISO, isValidISODate, todayISO } from './date';
import { MAX_AMOUNT, MAX_ITEMS, MAX_QTY } from './limits';
import { clamp, nonNegative } from './number';
import type { InvoiceItem, InvoiceState, Party, PaymentInfo, Sender } from './types';

let idCounter = 0;

export function makeId(): string {
  idCounter += 1;
  return `item-${Date.now().toString(36)}-${idCounter.toString(36)}`;
}

export function newItem(overrides: Partial<InvoiceItem> = {}): InvoiceItem {
  const item: InvoiceItem = { id: makeId(), description: '', qty: 1, unitPrice: 0 };
  if (typeof overrides.id === 'string' && overrides.id) item.id = overrides.id;
  if (typeof overrides.description === 'string') item.description = overrides.description;
  if (overrides.qty !== undefined) item.qty = overrides.qty;
  if (overrides.unitPrice !== undefined) item.unitPrice = overrides.unitPrice;
  return item;
}

function asRecord(value: unknown): Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

function text(value: unknown, maxLength = 300): string {
  return typeof value === 'string' ? value.slice(0, maxLength) : '';
}

function normalizeSender(raw: unknown): Sender {
  const source = asRecord(raw);
  return {
    name: text(source.name, 120),
    email: text(source.email, 160),
    phone: text(source.phone, 60),
    address: text(source.address, 400),
  };
}

function normalizeParty(raw: unknown): Party {
  const source = asRecord(raw);
  return {
    name: text(source.name, 120),
    email: text(source.email, 160),
    address: text(source.address, 400),
  };
}

export function normalizeItems(rawItems: unknown): InvoiceItem[] {
  const sourceList = Array.isArray(rawItems) ? rawItems.slice(0, MAX_ITEMS) : [];
  const usedIds = new Set<string>();
  const items = sourceList.map((rawItem) => {
    const item = asRecord(rawItem);
    const id =
      typeof item.id === 'string' && /^[A-Za-z0-9_-]{1,64}$/.test(item.id) && !usedIds.has(item.id)
        ? item.id
        : makeId();
    usedIds.add(id);
    return {
      id,
      description: text(item.description, 300),
      qty: clamp(nonNegative(item.qty == null ? 1 : item.qty), 0, MAX_QTY),
      unitPrice: clamp(nonNegative(item.unitPrice), 0, MAX_AMOUNT),
    };
  });
  if (items.length === 0) items.push(newItem());
  return items;
}

export function nextInvoiceNumber(now: Date = new Date()): string {
  return `INV-${now.getFullYear()}-0001`;
}

export function incrementInvoiceNumber(current: string, now: Date = new Date()): string {
  if (typeof current !== 'string' || !current.trim()) return nextInvoiceNumber(now);
  const match = current.match(/^(.*[-_\s])(\d+)$/);
  if (!match) return nextInvoiceNumber(now);
  const prefix = match[1];
  const digits = match[2];
  // "INV-2026" tanpa nomor urut jangan sampai berubah jadi "INV-2027".
  if (/^(19|20|21)\d{2}$/.test(digits) && !/\d/.test(prefix)) return nextInvoiceNumber(now);
  const next = String(Number(digits) + 1).padStart(digits.length, '0');
  return prefix + next;
}

export function normalizeState(raw: unknown, now: Date = new Date()): InvoiceState {
  const source = asRecord(raw);
  const invoice = asRecord(source.invoice);
  const paymentSource = asRecord(source.payment);
  const issueDate = isValidISODate(invoice.issueDate) ? invoice.issueDate : todayISO(now);
  const dueDate = isValidISODate(invoice.dueDate) ? invoice.dueDate : addDaysISO(issueDate, 14);
  const payment: PaymentInfo = {
    bank: text(paymentSource.bank, 80),
    accountName: text(paymentSource.accountName, 120),
    accountNumber: text(paymentSource.accountNumber, 80),
  };

  return {
    version: 1,
    sampleMode: Boolean(source.sampleMode),
    invoice: {
      number: text(invoice.number, 80) || nextInvoiceNumber(now),
      issueDate,
      dueDate,
    },
    from: normalizeSender(source.from),
    to: normalizeParty(source.to),
    items: normalizeItems(source.items),
    discount: clamp(nonNegative(source.discount), 0, MAX_AMOUNT),
    taxLabel: text(source.taxLabel, 30) || 'PPN',
    taxRate: clamp(nonNegative(source.taxRate), 0, 100),
    payment,
    notes: text(source.notes, 1500),
  };
}

export function createEmptyState(now: Date = new Date()): InvoiceState {
  const issueDate = todayISO(now);
  return normalizeState(
    {
      sampleMode: false,
      invoice: {
        number: nextInvoiceNumber(now),
        issueDate,
        dueDate: addDaysISO(issueDate, 14),
      },
      items: [newItem()],
      taxLabel: 'PPN',
      taxRate: 0,
      notes:
        'Pembayaran paling lambat 14 hari setelah invoice diterbitkan. Terima kasih sudah bekerja sama!',
    },
    now,
  );
}

export function createSampleState(now: Date = new Date()): InvoiceState {
  const issueDate = todayISO(now);
  return normalizeState(
    {
      sampleMode: true,
      invoice: {
        number: nextInvoiceNumber(now),
        issueDate,
        dueDate: addDaysISO(issueDate, 14),
      },
      from: {
        name: 'Raka Pratama',
        email: 'halo@rakapratama.id',
        phone: '+62 812-3456-7890',
        address: 'Jl. Melati No. 12, Bandung',
      },
      to: {
        name: 'PT Nusantara Kopi',
        email: 'finance@nusantarakopi.co.id',
        address: 'Jl. Sudirman No. 45, Jakarta Selatan',
      },
      items: [
        { description: 'Jasa pembuatan landing page', qty: 1, unitPrice: 2500000 },
        { description: 'Revisi desain tambahan', qty: 2, unitPrice: 350000 },
      ],
      discount: 0,
      taxLabel: 'PPN',
      taxRate: 11,
      payment: {
        bank: 'BCA',
        accountName: 'Raka Pratama',
        accountNumber: '1234567890',
      },
      notes:
        'Pembayaran paling lambat 14 hari setelah invoice diterbitkan. Terima kasih sudah bekerja sama!',
    },
    now,
  );
}

/** Mengembalikan null untuk JSON rusak / bukan objek; tidak pernah melempar. */
export function parseStoredState(json: string | null | undefined, now: Date = new Date()): InvoiceState | null {
  if (typeof json !== 'string' || !json.trim()) return null;
  try {
    const data: unknown = JSON.parse(json);
    if (!data || typeof data !== 'object' || Array.isArray(data)) return null;
    return normalizeState(data, now);
  } catch {
    return null;
  }
}
