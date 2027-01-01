import { describe, expect, it } from 'vitest';
import * as Core from '@/entities/quotation';

const NOW = new Date(2027, 0, 5, 9, 30);

describe('quotation core — nomor penawaran', () => {
  it('nomor awal memakai tahun berjalan dengan format SP-<tahun>-0001', () => {
    expect(Core.nextQuotationNumber(NOW)).toBe('SP-2027-0001');
    expect(Core.nextQuotationNumber(new Date(2026, 11, 31))).toBe('SP-2026-0001');
    expect(Core.nextQuotationNumber(new Date(2028, 0, 1))).toBe('SP-2028-0001');
  });

  it('kenaikan nomor mempertahankan awalan dan jumlah digit', () => {
    expect(Core.incrementQuotationNumber('SP-2027-0001', NOW)).toBe('SP-2027-0002');
    expect(Core.incrementQuotationNumber('SP-2027-0009', NOW)).toBe('SP-2027-0010');
    expect(Core.incrementQuotationNumber('SP-2027-0099', NOW)).toBe('SP-2027-0100');
    expect(Core.incrementQuotationNumber('SP-2027-9999', NOW)).toBe('SP-2027-10000');
    expect(Core.incrementQuotationNumber('SP-2026-0007', NOW)).toBe('SP-2026-0008');
    expect(Core.incrementQuotationNumber('  SP-2027-0003  ', NOW)).toBe('SP-2027-0004');
  });

  it('nomor kosong atau tidak berpola urutan jatuh ke nomor awal tahun berjalan', () => {
    expect(Core.incrementQuotationNumber('', NOW)).toBe('SP-2027-0001');
    expect(Core.incrementQuotationNumber('   ', NOW)).toBe('SP-2027-0001');
    // "SP-2027" tanpa nomor urut tidak boleh berubah menjadi "SP-2028".
    expect(Core.incrementQuotationNumber('SP-2027', NOW)).toBe('SP-2027-0001');
    expect(Core.incrementQuotationNumber('tanpa angka', NOW)).toBe('SP-2027-0001');
  });
});

describe('quotation core — tanggal', () => {
  it('todayISO memakai tanggal lokal, bukan UTC', () => {
    expect(Core.todayISO(new Date(2027, 0, 5, 23, 59, 0))).toBe('2027-01-05');
    expect(Core.todayISO(new Date(2026, 11, 31, 0, 5, 0))).toBe('2026-12-31');
  });

  it('format tanggal Indonesia dan aritmetika hari', () => {
    expect(Core.formatDateID('2027-01-19')).toBe('19 Januari 2027');
    expect(Core.formatDateID('2027-02-30')).toBe('—');
    expect(Core.formatDateID('')).toBe('—');
    expect(Core.addDaysISO('2027-01-05', 14)).toBe('2027-01-19');
    expect(Core.addDaysISO('2027-12-25', 14)).toBe('2028-01-08');
    expect(Core.addDaysISO('2024-02-28', 1)).toBe('2024-02-29');
    expect(Core.addDaysISO('2025-02-28', 1)).toBe('2025-03-01');
    expect(Core.isValidISODate('2024-02-29')).toBe(true);
    expect(Core.isValidISODate('2025-02-29')).toBe(false);
    expect(Core.isValidISODate('bukan-tanggal')).toBe(false);
  });
});

describe('quotation core — total, diskon, pajak, qty', () => {
  it('calcTotals menghitung subtotal, diskon, pajak, total', () => {
    const totals = Core.calcTotals(
      [
        { qty: 1, unitPrice: 2500000 },
        { qty: 2, unitPrice: 350000 },
      ],
      0,
      11,
    );
    expect(totals).toEqual({
      subtotal: 3200000,
      discount: 0,
      taxable: 3200000,
      taxRate: 11,
      taxAmount: 352000,
      total: 3552000,
    });
  });

  it('diskon Rp dikurangkan sebelum pajak dan tidak bisa melebihi subtotal', () => {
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

  it('pajak dijepit 0–100% dan tanpa pajak berarti nol', () => {
    const clamped = Core.calcTotals([{ qty: 1, unitPrice: 1000000 }], 100000, 999);
    expect(clamped.taxRate).toBe(100);
    expect(clamped.taxAmount).toBe(900000);
    expect(clamped.total).toBe(1800000);

    const negative = Core.calcTotals([{ qty: 1, unitPrice: 1000000 }], 0, -5);
    expect(negative.taxRate).toBe(0);
    expect(negative.taxAmount).toBe(0);
    expect(negative.total).toBe(1000000);
  });

  it('qty desimal koma didukung; nilai negatif/rusak dianggap nol', () => {
    expect(Core.toNumber('1,5')).toBe(1.5);
    expect(Core.toNumber('2,5')).toBe(2.5);
    expect(Core.toNumber('1.500,50')).toBe(1500.5);
    expect(Core.toNumber('abc', 7)).toBe(7);
    expect(Core.lineTotal({ qty: '1,5', unitPrice: 200000 })).toBe(300000);
    expect(Core.calcTotals([{ qty: '1,5', unitPrice: 200000 }], 0, 11).subtotal).toBe(300000);
    expect(Core.lineTotal({ qty: -2, unitPrice: 1000 })).toBe(0);
    expect(Core.lineTotal({ qty: 2, unitPrice: -1000 })).toBe(0);
    expect(Core.calcTotals([{ qty: 'abc', unitPrice: 1000 }], -50, -3).total).toBe(0);
    expect(Core.calcTotals(null, Number.NaN, 'x').total).toBe(0);
    expect(Core.calcTotals(undefined, 0, 0).total).toBe(0);
  });

  it('format Rupiah, qty, persen, dan label pajak memakai format Indonesia', () => {
    expect(Core.formatIDR(3552000)).toBe('Rp 3.552.000');
    expect(Core.formatIDR(0)).toBe('Rp 0');
    expect(Core.formatIDR('2500000')).toBe('Rp 2.500.000');
    expect(Core.formatIDR(-500)).toBe('Rp 0');
    expect(Core.formatIDR('bukan angka')).toBe('Rp 0');
    expect(Core.formatQty(1.5)).toBe('1,5');
    expect(Core.formatQty(2)).toBe('2');
    expect(Core.formatPercent(11)).toBe('11');
    expect(Core.formatPercent(11.5)).toBe('11,5');
    expect(Core.taxDisplayLabel('PPN', 11)).toBe('PPN 11%');
    expect(Core.taxDisplayLabel('PPN', 11.5)).toBe('PPN 11,5%');
    expect(Core.taxDisplayLabel('PPN', 0)).toBe('PPN');
    expect(Core.taxDisplayLabel('  ', 0)).toBe('Pajak');
    expect(Core.taxDisplayLabel('Pajak', 999)).toBe('Pajak 100%');
  });
});

describe('quotation core — state contoh, kosong, normalisasi', () => {
  it('createSampleState berisi contoh lengkap: SP-2027-0001, berlaku +14 hari, total benar', () => {
    const state = Core.createSampleState(NOW);
    expect(state.version).toBe(1);
    expect(state.sampleMode).toBe(true);
    expect(state.quotation.number).toBe('SP-2027-0001');
    expect(state.quotation.issueDate).toBe('2027-01-05');
    expect(state.quotation.validUntil).toBe('2027-01-19');
    expect(state.from.name).toBe('Raka Pratama');
    expect(state.to.name).toBe('PT Nusantara Kopi');
    expect(state.items).toHaveLength(2);
    expect(state.taxLabel).toBe('PPN');
    expect(state.taxRate).toBe(11);
    expect(state.terms).toBe(Core.DEFAULT_TERMS);
    expect(state.notes.length).toBeGreaterThan(0);
    const totals = Core.calcTotals(state.items, state.discount, state.taxRate);
    expect(totals.total).toBe(3552000);
  });

  it('createEmptyState bersih: satu item kosong, PPN 11%, syarat bawaan terisi', () => {
    const state = Core.createEmptyState(NOW);
    expect(state.sampleMode).toBe(false);
    expect(state.quotation.number).toBe('SP-2027-0001');
    expect(state.quotation.issueDate).toBe('2027-01-05');
    expect(state.quotation.validUntil).toBe('2027-01-19');
    expect(state.items).toHaveLength(1);
    expect(state.items[0]).toMatchObject({ description: '', qty: 1, unitPrice: 0 });
    expect(state.from).toEqual({ name: '', email: '', phone: '', address: '' });
    expect(state.to).toEqual({ name: '', email: '', phone: '', address: '' });
    expect(state.discount).toBe(0);
    expect(state.taxLabel).toBe('PPN');
    expect(state.taxRate).toBe(11);
    expect(state.terms).toBe(Core.DEFAULT_TERMS);
    expect(state.notes).toBe('');
    expect(state.terms).toMatch(/berlaku sampai/i);
    expect(state.terms).toMatch(/DP 50%/);
    expect(state.terms).toMatch(/di luar lingkup/i);
  });

  it('normalizeItems memvalidasi id item, memakai id unik, dan membatasi panjang', () => {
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
    expect(Core.normalizeItems([])).toHaveLength(1);
    expect(Core.normalizeItems(null)).toHaveLength(1);
  });

  it('normalizeState mengisi field hilang, menjepit angka, dan membatasi 60 item', () => {
    const manyItems = Array.from({ length: 100 }, (_, i) => ({
      description: 'Item ' + i,
      qty: 1,
      unitPrice: 1000,
    }));
    const state = Core.normalizeState(
      { items: manyItems, discount: -5, taxRate: 999 },
      new Date(2026, 11, 29),
    );
    expect(state.version).toBe(1);
    expect(state.items).toHaveLength(Core.MAX_ITEMS);
    expect(state.items[0].description).toBe('Item 0');
    expect(state.discount).toBe(0);
    expect(state.taxRate).toBe(100);
    expect(state.taxLabel).toBe('PPN');
    expect(state.terms).toBe('');
    expect(state.notes).toBe('');
    expect(state.from).toEqual({ name: '', email: '', phone: '', address: '' });
    expect(state.to).toEqual({ name: '', email: '', phone: '', address: '' });
    expect(state.quotation.number).toBe('SP-2026-0001');
    expect(state.quotation.issueDate).toBe('2026-12-29');
    expect(state.quotation.validUntil).toBe('2027-01-12');
  });

  it('normalizeState membatasi panjang teks pihak, syarat, dan catatan', () => {
    const state = Core.normalizeState(
      {
        version: 1,
        quotation: { number: 'x'.repeat(120) },
        from: { name: 'n'.repeat(200), email: 'e'.repeat(300), phone: 'p'.repeat(100), address: 'a'.repeat(600) },
        to: { name: 'n'.repeat(200), email: 'e'.repeat(300), phone: 'p'.repeat(100), address: 'a'.repeat(600) },
        terms: 't'.repeat(2500),
        notes: 'c'.repeat(2000),
        items: [{ description: 'd'.repeat(400), qty: 1, unitPrice: 1 }],
      },
      NOW,
    );
    expect(state.quotation.number).toHaveLength(80);
    expect(state.from.name).toHaveLength(120);
    expect(state.from.email).toHaveLength(160);
    expect(state.from.phone).toHaveLength(60);
    expect(state.from.address).toHaveLength(400);
    expect(state.to.name).toHaveLength(120);
    expect(state.to.phone).toHaveLength(60);
    expect(state.to.address).toHaveLength(400);
    expect(state.terms).toHaveLength(2000);
    expect(state.notes).toHaveLength(1500);
    expect(state.items[0].description).toHaveLength(300);
  });

  it('parseStoredState menolak JSON rusak, bukan objek, dan versi asing', () => {
    expect(Core.parseStoredState('bukan json', NOW)).toBeNull();
    expect(Core.parseStoredState('[]', NOW)).toBeNull();
    expect(Core.parseStoredState('"teks"', NOW)).toBeNull();
    expect(Core.parseStoredState('', NOW)).toBeNull();
    expect(Core.parseStoredState(null, NOW)).toBeNull();
    expect(Core.parseStoredState(undefined, NOW)).toBeNull();
    expect(
      Core.parseStoredState(JSON.stringify({ version: 2, quotation: { number: 'SP-ASING-1' } }), NOW),
    ).toBeNull();
    expect(Core.parseStoredState(JSON.stringify({ quotation: { number: 'SP-TANPA-VERSI' } }), NOW)).toBeNull();
    expect(Core.parseStoredState(JSON.stringify({ version: '1', quotation: {} }), NOW)).toBeNull();
  });

  it('parseStoredState membaca state version 1 dan menormalisasi field yang hilang', () => {
    const parsed = Core.parseStoredState(
      JSON.stringify({ version: 1, quotation: { number: 'SP-UJI-7' }, from: { name: 'Studio' } }),
      NOW,
    );
    expect(parsed).not.toBeNull();
    expect(parsed?.version).toBe(1);
    expect(parsed?.quotation.number).toBe('SP-UJI-7');
    expect(parsed?.from.name).toBe('Studio');
    expect(parsed?.quotation.issueDate).toBe('2027-01-05');
    expect(parsed?.quotation.validUntil).toBe('2027-01-19');
    expect(parsed?.items).toHaveLength(1);
    expect(parsed?.taxLabel).toBe('PPN');
  });

  it('newItem membuat id unik', () => {
    const ids = new Set(Array.from({ length: 50 }, () => Core.newItem().id));
    expect(ids.size).toBe(50);
  });
});
