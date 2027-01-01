import { describe, expect, it } from 'vitest';
import * as Core from '@/entities/invoice';

describe('invoice core (port dari fakturin/tests/core.test.cjs)', () => {
  it('formatIDR memakai format Rupiah Indonesia', () => {
    expect(Core.formatIDR(3552000)).toBe('Rp 3.552.000');
    expect(Core.formatIDR(0)).toBe('Rp 0');
    expect(Core.formatIDR('2500000')).toBe('Rp 2.500.000');
    expect(Core.formatIDR(-500)).toBe('Rp 0');
    expect(Core.formatIDR('bukan angka')).toBe('Rp 0');
  });

  it('format tanggal dan aritmetika tanggal lokal', () => {
    expect(Core.formatDateID('2026-12-29')).toBe('29 Desember 2026');
    expect(Core.formatDateID('2026-02-30')).toBe('—');
    expect(Core.addDaysISO('2026-12-29', 14)).toBe('2027-01-12');
    expect(Core.addDaysISO('2024-02-28', 1)).toBe('2024-02-29');
    expect(Core.addDaysISO('2025-02-28', 1)).toBe('2025-03-01');
    expect(Core.isValidISODate('2024-02-29')).toBe(true);
    expect(Core.isValidISODate('2025-02-29')).toBe(false);
  });

  it('todayISO memakai tanggal lokal, bukan UTC', () => {
    const local = new Date(2026, 11, 29, 23, 30, 0);
    expect(Core.todayISO(local)).toBe('2026-12-29');
  });

  it('calcTotals menghitung subtotal, diskon, pajak, total', () => {
    const totals = Core.calcTotals(
      [
        { qty: 1, unitPrice: 2500000 },
        { qty: 2, unitPrice: 350000 },
      ],
      0,
      11,
    );
    expect({
      subtotal: totals.subtotal,
      discount: totals.discount,
      taxAmount: totals.taxAmount,
      total: totals.total,
    }).toEqual({ subtotal: 3200000, discount: 0, taxAmount: 352000, total: 3552000 });
  });

  it('diskon dihitung sebelum pajak dan tidak bisa melebihi subtotal', () => {
    const discounted = Core.calcTotals([{ qty: 1, unitPrice: 1000000 }], 100000, 11);
    expect(discounted.discount).toBe(100000);
    expect(discounted.taxable).toBe(900000);
    expect(discounted.taxAmount).toBe(99000);
    expect(discounted.total).toBe(999000);

    const over = Core.calcTotals([{ qty: 1, unitPrice: 250000 }], 999999, 11);
    expect(over.discount).toBe(250000);
    expect(over.taxable).toBe(0);
    expect(over.taxAmount).toBe(0);
    expect(over.total).toBe(0);
  });

  it('qty desimal dan pembulatan rupiah', () => {
    const totals = Core.calcTotals(
      [
        { qty: 1.5, unitPrice: 200000 },
        { qty: 3, unitPrice: 33333.5 },
      ],
      0,
      0,
    );
    expect(Core.lineTotal({ qty: 1.5, unitPrice: 200000 })).toBe(300000);
    expect(totals.subtotal).toBe(400001);
  });

  it('nilai negatif, kosong, dan bukan angka dianggap nol', () => {
    expect(Core.calcTotals([{ qty: -2, unitPrice: 1000 }], -50, -3).total).toBe(0);
    expect(Core.calcTotals(null, Number.NaN, 'x').total).toBe(0);
    expect(Core.toNumber('1.500,50')).toBe(1500.5);
    expect(Core.toNumber('2,5')).toBe(2.5);
    expect(Core.toNumber('abc', 7)).toBe(7);
  });

  it('formatQty dan formatPercent memakai koma desimal Indonesia', () => {
    expect(Core.formatQty(1.5)).toBe('1,5');
    expect(Core.formatQty(2)).toBe('2');
    expect(Core.formatPercent(11)).toBe('11');
    expect(Core.formatPercent(11.5)).toBe('11,5');
  });

  it('nomor invoice awal dan kenaikan berurutan', () => {
    const now = new Date(2026, 11, 29);
    expect(Core.nextInvoiceNumber(now)).toBe('INV-2026-0001');
    expect(Core.incrementInvoiceNumber('INV-2026-0001', now)).toBe('INV-2026-0002');
    expect(Core.incrementInvoiceNumber('INV-2026-0099', now)).toBe('INV-2026-0100');
    expect(Core.incrementInvoiceNumber('INV-2026-9999', now)).toBe('INV-2026-10000');
    expect(Core.incrementInvoiceNumber('', now)).toBe('INV-2026-0001');
    expect(Core.incrementInvoiceNumber('INV-2026', now)).toBe('INV-2026-0001');
  });

  it('normalizeItems memvalidasi id item (padanan React untuk escapeHTML)', () => {
    // React meng-escape semua teks di JSX; logika yang perlu diuji di sini
    // adalah sanitasi id yang dipakai sebagai key & id DOM.
    const items = Core.normalizeItems([
      { id: '<script>', description: 'A', qty: 1, unitPrice: 1000 },
      { id: 'aman_1', description: 'B', qty: 1, unitPrice: 1000 },
      { id: 'aman_1', description: 'C', qty: 1, unitPrice: 1000 },
    ]);
    expect(items[0].id).toMatch(/^item-[a-z0-9]+-[a-z0-9]+$/);
    expect(items[1].id).toBe('aman_1');
    expect(items[2].id).not.toBe('aman_1');
    expect(new Set(items.map((item) => item.id)).size).toBe(3);
    const long = Core.normalizeItems([{ description: 'x'.repeat(400), qty: 1, unitPrice: 1 }]);
    expect(long[0].description).toHaveLength(300);
  });

  it('createSampleState berisi contoh lengkap dengan total benar', () => {
    const now = new Date(2026, 11, 29);
    const state = Core.createSampleState(now);
    expect(state.sampleMode).toBe(true);
    expect(state.invoice.number).toBe('INV-2026-0001');
    expect(state.invoice.issueDate).toBe('2026-12-29');
    expect(state.invoice.dueDate).toBe('2027-01-12');
    expect(state.items).toHaveLength(2);
    const totals = Core.calcTotals(state.items, state.discount, state.taxRate);
    expect(totals.total).toBe(3552000);
  });

  it('createEmptyState bersih dengan satu item kosong', () => {
    const state = Core.createEmptyState(new Date(2026, 11, 29));
    expect(state.sampleMode).toBe(false);
    expect(state.items).toHaveLength(1);
    expect(state.items[0].description).toBe('');
    expect(state.items[0].qty).toBe(1);
    expect(state.taxRate).toBe(0);
    expect(state.to.name).toBe('');
  });

  it('parseStoredState mengembalikan null untuk data rusak', () => {
    expect(Core.parseStoredState('bukan json')).toBeNull();
    expect(Core.parseStoredState('[]')).toBeNull();
    expect(Core.parseStoredState('"teks"')).toBeNull();
    expect(Core.parseStoredState('')).toBeNull();
    expect(Core.parseStoredState('{"invoice":{"number":"INV-UJI-7"}}')).not.toBeNull();
  });

  it('normalizeState mengisi field yang hilang dan membatasi jumlah item', () => {
    const manyItems = Array.from({ length: 100 }, (_, i) => ({
      description: 'Item ' + i,
      qty: 1,
      unitPrice: 1000,
    }));
    const state = Core.normalizeState(
      { items: manyItems, discount: -5, taxRate: 999 },
      new Date(2026, 11, 29),
    );
    expect(state.items).toHaveLength(Core.MAX_ITEMS);
    expect(state.discount).toBe(0);
    expect(state.taxRate).toBe(100);
    expect(state.from.name).toBe('');
    expect(state.payment.bank).toBe('');
    expect(state.invoice.issueDate).toBe('2026-12-29');
    expect(state.invoice.dueDate).toBe('2027-01-12');
    expect(state.invoice.number).toBe('INV-2026-0001');
    expect(state.items[0].description).toBe('Item 0');
  });

  it('newItem membuat id unik', () => {
    const ids = new Set(Array.from({ length: 50 }, () => Core.newItem().id));
    expect(ids.size).toBe(50);
  });

  it('taxDisplayLabel mengikuti label dan tarif', () => {
    expect(Core.taxDisplayLabel('PPN', 11)).toBe('PPN 11%');
    expect(Core.taxDisplayLabel('PPN', 11.5)).toBe('PPN 11,5%');
    expect(Core.taxDisplayLabel('PPN', 0)).toBe('PPN');
    expect(Core.taxDisplayLabel('  ', 0)).toBe('Pajak');
    expect(Core.taxDisplayLabel('Pajak', 999)).toBe('Pajak 100%');
  });
});
