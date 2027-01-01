/** Metode pembayaran yang bisa dipilih di kwitansi. */
export const PAYMENT_METHODS = ['Tunai', 'Transfer', 'QRIS', 'Lainnya'] as const;

export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export interface KwitansiInfo {
  number: string;
  /** ISO date YYYY-MM-DD tanggal uang diterima; string kosong berarti belum diisi/tidak valid. */
  receivedDate: string;
}

/** Bentuk state tunggal draf Kwitansi (version 1). */
export interface KwitansiState {
  version: 1;
  sampleMode: boolean;
  kwitansi: KwitansiInfo;
  /** "Sudah terima dari" — nama orang atau perusahaan yang membayar. */
  payerName: string;
  /** Jumlah uang yang sudah diterima: rupiah bulat, non-negatif. */
  amount: number;
  /** "Untuk pembayaran" — keperluan pembayaran. */
  purpose: string;
  paymentMethod: PaymentMethod;
  /** Detail opsional: bank, e-wallet, atau nomor referensi transaksi. */
  paymentDetail: string;
  /** Referensi invoice opsional, mis. INV-2027-0007. */
  reference: string;
  /** Tempat tanda tangan. */
  place: string;
  recipientName: string;
  recipientTitle: string;
  notes: string;
}
