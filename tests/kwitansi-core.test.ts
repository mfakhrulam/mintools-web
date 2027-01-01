import { describe, expect, it } from 'vitest';
import * as Core from '@/entities/kwitansi';

const NOW = new Date(2027, 0, 5, 9, 30);

describe('kwitansi core — nomor kwitansi', () => {
  it('nomor awal memakai tahun berjalan dengan format KW-<tahun>-0001', () => {
    expect(Core.nextKwitansiNumber(NOW)).toBe('KW-2027-0001');
    expect(Core.nextKwitansiNumber(new Date(2026, 11, 31))).toBe('KW-2026-0001');
    expect(Core.nextKwitansiNumber(new Date(2028, 0, 1))).toBe('KW-2028-0001');
  });

  it('kenaikan nomor mempertahankan awalan dan jumlah digit', () => {
    expect(Core.incrementKwitansiNumber('KW-2027-0001', NOW)).toBe('KW-2027-0002');
    expect(Core.incrementKwitansiNumber('KW-2027-0009', NOW)).toBe('KW-2027-0010');
    expect(Core.incrementKwitansiNumber('KW-2027-0099', NOW)).toBe('KW-2027-0100');
    expect(Core.incrementKwitansiNumber('KW-2027-9999', NOW)).toBe('KW-2027-10000');
    expect(Core.incrementKwitansiNumber('KW-2026-0007', NOW)).toBe('KW-2026-0008');
    expect(Core.incrementKwitansiNumber('  KW-2027-0003  ', NOW)).toBe('KW-2027-0004');
    expect(Core.incrementKwitansiNumber('KW-2027-0000', NOW)).toBe('KW-2027-0001');
    expect(Core.incrementKwitansiNumber('KWT-2027-0005', NOW)).toBe('KWT-2027-0006');
    expect(Core.incrementKwitansiNumber('KW 2027 0005', NOW)).toBe('KW 2027 0006');
  });

  it('nomor kosong atau tidak berpola urutan jatuh ke nomor awal tahun berjalan', () => {
    expect(Core.incrementKwitansiNumber('', NOW)).toBe('KW-2027-0001');
    expect(Core.incrementKwitansiNumber('   ', NOW)).toBe('KW-2027-0001');
    // "KW-2027" tanpa nomor urut tidak boleh berubah menjadi "KW-2028".
    expect(Core.incrementKwitansiNumber('KW-2027', NOW)).toBe('KW-2027-0001');
    expect(Core.incrementKwitansiNumber('tanpa angka', NOW)).toBe('KW-2027-0001');
    expect(Core.incrementKwitansiNumber('KW-2027-ABCD', NOW)).toBe('KW-2027-0001');
  });
});

describe('kwitansi core — tanggal', () => {
  it('todayISO memakai tanggal lokal, bukan UTC', () => {
    expect(Core.todayISO(new Date(2027, 0, 5, 23, 59, 0))).toBe('2027-01-05');
    expect(Core.todayISO(new Date(2026, 11, 31, 0, 5, 0))).toBe('2026-12-31');
  });

  it('format tanggal Indonesia dan validasi ISO', () => {
    expect(Core.formatDateID('2027-01-05')).toBe('5 Januari 2027');
    expect(Core.formatDateID('2027-02-30')).toBe('—');
    expect(Core.formatDateID('')).toBe('—');
    expect(Core.isValidISODate('2024-02-29')).toBe(true);
    expect(Core.isValidISODate('2025-02-29')).toBe(false);
    expect(Core.isValidISODate('bukan-tanggal')).toBe(false);
  });
});

describe('kwitansi core — jumlah & metode pembayaran', () => {
  it('metode pembayaran memakai preset Tunai, Transfer, QRIS, Lainnya', () => {
    expect(Core.PAYMENT_METHODS).toEqual(['Tunai', 'Transfer', 'QRIS', 'Lainnya']);
    expect(Core.DEFAULT_PAYMENT_METHOD).toBe('Tunai');
    for (const method of Core.PAYMENT_METHODS) {
      expect(Core.isPaymentMethod(method)).toBe(true);
    }
    expect(Core.isPaymentMethod('Cek')).toBe(false);
    expect(Core.isPaymentMethod('tunai')).toBe(false);
    expect(Core.isPaymentMethod('')).toBe(false);
    expect(Core.isPaymentMethod(null)).toBe(false);
    expect(Core.isPaymentMethod(1)).toBe(false);
  });

  it('normalizeAmount membulatkan ke rupiah penuh, menolak negatif, menjepit ke batas aman', () => {
    expect(Core.normalizeAmount(2500000)).toBe(2500000);
    expect(Core.normalizeAmount('2500000')).toBe(2500000);
    expect(Core.normalizeAmount('1.500,5')).toBe(1501);
    expect(Core.normalizeAmount('1250000,4')).toBe(1250000);
    expect(Core.normalizeAmount(1000.4)).toBe(1000);
    expect(Core.normalizeAmount(1000.6)).toBe(1001);
    expect(Core.normalizeAmount(-500)).toBe(0);
    expect(Core.normalizeAmount('bukan angka')).toBe(0);
    expect(Core.normalizeAmount(null)).toBe(0);
    expect(Core.normalizeAmount(undefined)).toBe(0);
    expect(Core.normalizeAmount(Number.NaN)).toBe(0);
    expect(Core.normalizeAmount(Number.POSITIVE_INFINITY)).toBe(0);
    expect(Core.normalizeAmount(1e20)).toBe(Core.MAX_AMOUNT);
    expect(Core.normalizeAmount(Core.MAX_AMOUNT)).toBe(1e15);
    expect(Core.terbilangRupiah(Core.normalizeAmount(Core.MAX_AMOUNT))).toBe(
      'satu kuadriliun rupiah',
    );
  });

  it('format Rupiah memakai format Indonesia dan angka tidak valid menjadi Rp 0', () => {
    expect(Core.formatIDR(2500000)).toBe('Rp 2.500.000');
    expect(Core.formatIDR(0)).toBe('Rp 0');
    expect(Core.formatIDR('2500000')).toBe('Rp 2.500.000');
    expect(Core.formatIDR(-500)).toBe('Rp 0');
    expect(Core.formatIDR('bukan angka')).toBe('Rp 0');
  });
});

describe('kwitansi core — state contoh, kosong, normalisasi', () => {
  it('createSampleState berisi contoh lengkap yang realistis', () => {
    const state = Core.createSampleState(NOW);
    expect(state.version).toBe(1);
    expect(state.sampleMode).toBe(true);
    expect(state.kwitansi.number).toBe('KW-2027-0001');
    expect(state.kwitansi.receivedDate).toBe('2027-01-05');
    expect(state.payerName).toBe('PT Nusantara Kopi');
    expect(state.amount).toBe(2500000);
    expect(state.purpose).toMatch(/Pelunasan/);
    expect(state.paymentMethod).toBe('Transfer');
    expect(state.paymentDetail).toMatch(/BCA/);
    expect(state.reference).toBe('INV-2027-0007');
    expect(state.place).toBe('Bandung');
    expect(state.recipientName).toBe('Raka Pratama');
    expect(state.recipientTitle).toBe('Pemilik Studio Raka');
    expect(state.notes.length).toBeGreaterThan(0);
    expect(Core.terbilangRupiah(state.amount)).toBe('dua juta lima ratus ribu rupiah');
    expect(Core.terbilangRupiahDisplay(state.amount)).toBe('Dua juta lima ratus ribu rupiah');
  });

  it('createEmptyState bersih: nomor tahun berjalan, tanggal hari ini, tunai, angka 0', () => {
    const state = Core.createEmptyState(NOW);
    expect(state.version).toBe(1);
    expect(state.sampleMode).toBe(false);
    expect(state.kwitansi.number).toBe('KW-2027-0001');
    expect(state.kwitansi.receivedDate).toBe('2027-01-05');
    expect(state.payerName).toBe('');
    expect(state.amount).toBe(0);
    expect(state.purpose).toBe('');
    expect(state.paymentMethod).toBe('Tunai');
    expect(state.paymentDetail).toBe('');
    expect(state.reference).toBe('');
    expect(state.place).toBe('');
    expect(state.recipientName).toBe('');
    expect(state.recipientTitle).toBe('');
    expect(state.notes).toBe('');
    expect(Core.terbilangRupiah(state.amount)).toBe('nol rupiah');
  });

  it('normalizeState mengisi field hilang dan memakai fallback contoh yang aman', () => {
    const state = Core.normalizeState({}, new Date(2026, 11, 29));
    expect(state.version).toBe(1);
    expect(state.sampleMode).toBe(false);
    expect(state.kwitansi.number).toBe('KW-2026-0001');
    expect(state.kwitansi.receivedDate).toBe('2026-12-29');
    expect(state.payerName).toBe('');
    expect(state.amount).toBe(0);
    expect(state.purpose).toBe('');
    expect(state.paymentMethod).toBe('Tunai');
    expect(state.paymentDetail).toBe('');
    expect(state.reference).toBe('');
    expect(state.place).toBe('');
    expect(state.recipientName).toBe('');
    expect(state.recipientTitle).toBe('');
    expect(state.notes).toBe('');
    expect(Core.normalizeState(null, NOW).kwitansi.number).toBe('KW-2027-0001');
    expect(Core.normalizeState('teks', NOW).kwitansi.number).toBe('KW-2027-0001');
    expect(Core.normalizeState([], NOW).amount).toBe(0);
  });

  it('normalizeState menjepit angka, memvalidasi tanggal & metode, dan memaksa sampleMode boolean', () => {
    const state = Core.normalizeState(
      {
        sampleMode: 'ya',
        kwitansi: { number: 'KW-UJI-7', receivedDate: '2026-02-30' },
        amount: -500,
        paymentMethod: 'Cek',
      },
      NOW,
    );
    expect(state.sampleMode).toBe(true);
    expect(state.kwitansi.number).toBe('KW-UJI-7');
    expect(state.kwitansi.receivedDate).toBe('2027-01-05');
    expect(state.amount).toBe(0);
    expect(state.paymentMethod).toBe('Tunai');

    const big = Core.normalizeState({ amount: 1e20, paymentMethod: 'QRIS' }, NOW);
    expect(big.amount).toBe(Core.MAX_AMOUNT);
    expect(big.paymentMethod).toBe('QRIS');

    const validDate = Core.normalizeState(
      { kwitansi: { receivedDate: '2026-12-01' }, amount: '1250000,6' },
      NOW,
    );
    expect(validDate.kwitansi.receivedDate).toBe('2026-12-01');
    expect(validDate.amount).toBe(1250001);
    expect(Core.normalizeState({ sampleMode: 0 }, NOW).sampleMode).toBe(false);
  });

  it('normalizeState membatasi panjang seluruh teks', () => {
    const state = Core.normalizeState(
      {
        version: 1,
        kwitansi: { number: 'x'.repeat(120), receivedDate: '2027-01-05' },
        payerName: 'p'.repeat(200),
        purpose: 'u'.repeat(600),
        paymentDetail: 'd'.repeat(300),
        reference: 'r'.repeat(120),
        place: 't'.repeat(100),
        recipientName: 'n'.repeat(200),
        recipientTitle: 'j'.repeat(100),
        notes: 'c'.repeat(900),
      },
      NOW,
    );
    expect(state.kwitansi.number).toHaveLength(Core.MAX_NUMBER);
    expect(state.payerName).toHaveLength(Core.MAX_PAYER_NAME);
    expect(state.purpose).toHaveLength(Core.MAX_PURPOSE);
    expect(state.paymentDetail).toHaveLength(Core.MAX_PAYMENT_DETAIL);
    expect(state.reference).toHaveLength(Core.MAX_REFERENCE);
    expect(state.place).toHaveLength(Core.MAX_PLACE);
    expect(state.recipientName).toHaveLength(Core.MAX_RECIPIENT_NAME);
    expect(state.recipientTitle).toHaveLength(Core.MAX_RECIPIENT_TITLE);
    expect(state.notes).toHaveLength(Core.MAX_NOTES);
  });

  it('parseStoredState menolak JSON rusak, bukan objek, dan versi asing', () => {
    expect(Core.parseStoredState('bukan json', NOW)).toBeNull();
    expect(Core.parseStoredState('[]', NOW)).toBeNull();
    expect(Core.parseStoredState('"teks"', NOW)).toBeNull();
    expect(Core.parseStoredState('', NOW)).toBeNull();
    expect(Core.parseStoredState(null, NOW)).toBeNull();
    expect(Core.parseStoredState(undefined, NOW)).toBeNull();
    expect(
      Core.parseStoredState(JSON.stringify({ version: 2, kwitansi: { number: 'KW-ASING-1' } }), NOW),
    ).toBeNull();
    expect(
      Core.parseStoredState(JSON.stringify({ kwitansi: { number: 'KW-TANPA-VERSI' } }), NOW),
    ).toBeNull();
    expect(Core.parseStoredState(JSON.stringify({ version: '1', kwitansi: {} }), NOW)).toBeNull();
  });

  it('parseStoredState membaca state version 1 dan menormalisasi field yang hilang', () => {
    const parsed = Core.parseStoredState(
      JSON.stringify({
        version: 1,
        kwitansi: { number: 'KW-UJI-7' },
        payerName: 'Studio Lama',
        amount: 750000,
        paymentMethod: 'QRIS',
      }),
      NOW,
    );
    expect(parsed).not.toBeNull();
    expect(parsed?.version).toBe(1);
    expect(parsed?.kwitansi.number).toBe('KW-UJI-7');
    expect(parsed?.kwitansi.receivedDate).toBe('2027-01-05');
    expect(parsed?.payerName).toBe('Studio Lama');
    expect(parsed?.amount).toBe(750000);
    expect(parsed?.paymentMethod).toBe('QRIS');
    expect(parsed?.sampleMode).toBe(false);
    expect(parsed?.notes).toBe('');
  });
});
