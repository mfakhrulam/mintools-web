import type { Totals } from '@/shared/lib/totals';

export interface InvoiceItem {
  id: string;
  description: string;
  qty: number;
  unitPrice: number;
}

export interface Party {
  name: string;
  email: string;
  address: string;
}

/** Pihak penerbit invoice; hanya penerbit yang punya kolom telepon. */
export interface Sender extends Party {
  phone: string;
}

export interface InvoiceInfo {
  number: string;
  /** ISO date YYYY-MM-DD; string kosong berarti belum diisi/tidak valid. */
  issueDate: string;
  /** ISO date YYYY-MM-DD; string kosong berarti belum diisi/tidak valid. */
  dueDate: string;
}

export interface PaymentInfo {
  bank: string;
  accountName: string;
  accountNumber: string;
}

/** Bentuk state yang sama dengan draf prototipe Fakturin (version 1). */
export interface InvoiceState {
  version: 1;
  sampleMode: boolean;
  invoice: InvoiceInfo;
  from: Sender;
  to: Party;
  items: InvoiceItem[];
  discount: number;
  taxLabel: string;
  taxRate: number;
  payment: PaymentInfo;
  notes: string;
}

/** Bentuk ringkasan angka invoice; sama dengan `Totals` generik di shared/lib. */
export type InvoiceTotals = Totals;
