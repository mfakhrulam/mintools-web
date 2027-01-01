/**
 * Query key invoice cloud (server state). Semua key dikumpulkan di sini agar
 * invalidasi mudah dicari. Belum dipakai halaman mana pun.
 */
export const invoiceKeys = {
  all: ['invoices'] as const,
  health: () => ['health'] as const,
  list: () => [...invoiceKeys.all, 'list'] as const,
  detail: (id: string) => [...invoiceKeys.all, 'detail', id] as const,
};
