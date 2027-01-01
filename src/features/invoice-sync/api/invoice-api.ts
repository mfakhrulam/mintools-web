import { apiFetch } from '@/shared/api';

/*
 * KONTRAK AWAL — belum terverifikasi terhadap mintools-api.
 * Path & bentuk respons sengaja dikumpulkan di sini supaya mudah disesuaikan
 * dengan OpenAPI backend saat fitur akun/sinkronisasi benar-benar disambung.
 * Tidak ada data palsu: semua fungsi melakukan request sungguhan saat dipanggil.
 */

export interface ServerHealth {
  status?: string;
  [key: string]: unknown;
}

/** Ringkasan invoice yang disimpan di server (bentuk tentatif). */
export interface SavedInvoiceSummary {
  id: string;
  number: string;
  clientName: string;
  issueDate: string;
  total: number;
  updatedAt: string;
}

export interface SavedInvoiceList {
  items: SavedInvoiceSummary[];
}

export function getApiHealth(signal?: AbortSignal): Promise<ServerHealth> {
  return apiFetch<ServerHealth>('/health', { signal });
}

export function listSavedInvoices(signal?: AbortSignal): Promise<SavedInvoiceList> {
  return apiFetch<SavedInvoiceList>('/invoices', { signal });
}

export function getSavedInvoice(id: string, signal?: AbortSignal): Promise<SavedInvoiceSummary> {
  return apiFetch<SavedInvoiceSummary>(`/invoices/${encodeURIComponent(id)}`, { signal });
}
