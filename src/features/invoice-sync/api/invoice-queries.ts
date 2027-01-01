'use client';

import { queryOptions, useQuery } from '@tanstack/react-query';
import { invoiceKeys } from '../model/query-keys';
import { getApiHealth, listSavedInvoices } from './invoice-api';

/**
 * Contoh server state dengan TanStack Query.
 * BELUM dipanggil halaman mana pun: Fakturin tetap 100% lokal tanpa request
 * jaringan. Hapus/ubah path di invoice-api.ts saat kontrak backend final.
 */
export const apiHealthQueryOptions = () =>
  queryOptions({
    queryKey: invoiceKeys.health(),
    queryFn: ({ signal }) => getApiHealth(signal),
    staleTime: 10_000,
  });

export const savedInvoicesQueryOptions = () =>
  queryOptions({
    queryKey: invoiceKeys.list(),
    queryFn: ({ signal }) => listSavedInvoices(signal),
  });

export function useApiHealth() {
  return useQuery(apiHealthQueryOptions());
}

export function useSavedInvoices() {
  return useQuery(savedInvoicesQueryOptions());
}
