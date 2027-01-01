export interface QuotationItem {
  id: string;
  description: string;
  qty: number;
  unitPrice: number;
}

/** Pihak yang tercantum di surat penawaran (penerbit maupun calon klien). */
export interface QuotationParty {
  name: string;
  email: string;
  phone: string;
  address: string;
}

export interface QuotationInfo {
  number: string;
  /** ISO date YYYY-MM-DD; string kosong berarti belum diisi/tidak valid. */
  issueDate: string;
  /** ISO date YYYY-MM-DD; masa berlaku penawaran; kosong berarti tidak valid. */
  validUntil: string;
}

/** Bentuk state tunggal draf Surat Penawaran (version 1). */
export interface QuotationState {
  version: 1;
  sampleMode: boolean;
  quotation: QuotationInfo;
  from: QuotationParty;
  to: QuotationParty;
  items: QuotationItem[];
  discount: number;
  taxLabel: string;
  taxRate: number;
  terms: string;
  notes: string;
}
