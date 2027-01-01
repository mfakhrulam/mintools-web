import { describe, expect, it } from 'vitest';
import {
  MAX_TERBILANG,
  capitalizeFirst,
  terbilang,
  terbilangRupiah,
  terbilangRupiahDisplay,
} from '@/shared/lib/terbilang';
import {
  capitalizeFirst as entityCapitalizeFirst,
  terbilang as entityTerbilang,
  terbilangRupiah as entityTerbilangRupiah,
} from '@/entities/kwitansi';

const KASUS_DASAR: Array<[number, string]> = [
  [0, 'nol'],
  [1, 'satu'],
  [2, 'dua'],
  [9, 'sembilan'],
  [10, 'sepuluh'],
  [11, 'sebelas'],
  [12, 'dua belas'],
  [19, 'sembilan belas'],
  [20, 'dua puluh'],
  [21, 'dua puluh satu'],
  [99, 'sembilan puluh sembilan'],
  [100, 'seratus'],
  [101, 'seratus satu'],
  [110, 'seratus sepuluh'],
  [111, 'seratus sebelas'],
  [115, 'seratus lima belas'],
  [200, 'dua ratus'],
  [999, 'sembilan ratus sembilan puluh sembilan'],
];

const KASUS_RIBUAN: Array<[number, string]> = [
  [1000, 'seribu'],
  [1001, 'seribu satu'],
  [1010, 'seribu sepuluh'],
  [1100, 'seribu seratus'],
  [1999, 'seribu sembilan ratus sembilan puluh sembilan'],
  [2000, 'dua ribu'],
  [10000, 'sepuluh ribu'],
  [11000, 'sebelas ribu'],
  [21000, 'dua puluh satu ribu'],
  [100000, 'seratus ribu'],
  [101000, 'seratus satu ribu'],
  [
    999999,
    'sembilan ratus sembilan puluh sembilan ribu sembilan ratus sembilan puluh sembilan',
  ],
];

const KASUS_BESAR: Array<[number, string]> = [
  [1000000, 'satu juta'],
  [1000001, 'satu juta satu'],
  [1001000, 'satu juta seribu'],
  [1250000, 'satu juta dua ratus lima puluh ribu'],
  [2500000, 'dua juta lima ratus ribu'],
  [1000000000, 'satu miliar'],
  [1000000001, 'satu miliar satu'],
  [1500000000, 'satu miliar lima ratus juta'],
  [1000000000000, 'satu triliun'],
  [2000000000000, 'dua triliun'],
  [1000000000000000, 'satu kuadriliun'],
  [2500000000000000, 'dua kuadriliun lima ratus triliun'],
];

describe('terbilang — angka bahasa Indonesia', () => {
  it.each(KASUS_DASAR)('terbilang(%d) → "%s"', (value, expected) => {
    expect(terbilang(value)).toBe(expected);
  });

  it.each(KASUS_RIBUAN)('terbilang(%d) → "%s"', (value, expected) => {
    expect(terbilang(value)).toBe(expected);
  });

  it.each(KASUS_BESAR)('terbilang(%d) → "%s"', (value, expected) => {
    expect(terbilang(value)).toBe(expected);
  });

  it('bilangan bulat aman terbesar tetap terbilang lengkap', () => {
    expect(MAX_TERBILANG).toBe(Number.MAX_SAFE_INTEGER);
    expect(terbilang(Number.MAX_SAFE_INTEGER)).toBe(
      'sembilan kuadriliun tujuh triliun seratus sembilan puluh sembilan miliar dua ratus lima puluh empat juta tujuh ratus empat puluh ribu sembilan ratus sembilan puluh satu',
    );
  });

  it('angka pecahan dibulatkan, angka tidak valid/negatif menjadi "nol" tanpa melempar', () => {
    expect(terbilang(1000.4)).toBe('seribu');
    expect(terbilang(1000.5)).toBe('seribu satu');
    expect(terbilang(999.5)).toBe('seribu');
    expect(terbilang(-1)).toBe('nol');
    expect(terbilang(Number.NaN)).toBe('nol');
    expect(terbilang(Number.POSITIVE_INFINITY)).toBe('nol');
    expect(terbilang(Number.NEGATIVE_INFINITY)).toBe('nol');
    expect(terbilang(undefined)).toBe('nol');
    expect(terbilang(null)).toBe('nol');
    expect(terbilang('bukan angka')).toBe('nol');
    expect(terbilang('2500000')).toBe('dua juta lima ratus ribu');
  });

  it('nilai di atas batas aman dijepit, bukan menghasilkan kata rusak', () => {
    expect(terbilang(1e16)).toBe(terbilang(Number.MAX_SAFE_INTEGER));
    expect(terbilang(Number.MAX_VALUE)).toBe(terbilang(Number.MAX_SAFE_INTEGER));
  });
});

describe('terbilangRupiah & kapitalisasi', () => {
  it('menambahkan "rupiah" dan tetap aman untuk 0 serta nilai tidak valid', () => {
    expect(terbilangRupiah(0)).toBe('nol rupiah');
    expect(terbilangRupiah(-5)).toBe('nol rupiah');
    expect(terbilangRupiah(Number.NaN)).toBe('nol rupiah');
    expect(terbilangRupiah(11)).toBe('sebelas rupiah');
    expect(terbilangRupiah(100)).toBe('seratus rupiah');
    expect(terbilangRupiah(1000)).toBe('seribu rupiah');
    expect(terbilangRupiah(1000001)).toBe('satu juta satu rupiah');
    expect(terbilangRupiah(2500000)).toBe('dua juta lima ratus ribu rupiah');
    expect(terbilangRupiah(1e15)).toBe('satu kuadriliun rupiah');
  });

  it('capitalizeFirst hanya mengubah huruf pertama', () => {
    expect(capitalizeFirst('')).toBe('');
    expect(capitalizeFirst('abc')).toBe('Abc');
    expect(capitalizeFirst('sudah Kapital')).toBe('Sudah Kapital');
    expect(capitalizeFirst('dua juta lima ratus ribu rupiah')).toBe(
      'Dua juta lima ratus ribu rupiah',
    );
  });

  it('terbilangRupiahDisplay siap tampil di dokumen', () => {
    expect(terbilangRupiahDisplay(2500000)).toBe('Dua juta lima ratus ribu rupiah');
    expect(terbilangRupiahDisplay(0)).toBe('Nol rupiah');
    expect(terbilangRupiahDisplay(Number.NaN)).toBe('Nol rupiah');
  });

  it('diekspor ulang lewat public API entity kwitansi', () => {
    expect(entityTerbilang(11)).toBe('sebelas');
    expect(entityTerbilang(1000001)).toBe('satu juta satu');
    expect(entityTerbilangRupiah(2500000)).toBe('dua juta lima ratus ribu rupiah');
    expect(entityCapitalizeFirst('dua juta')).toBe('Dua juta');
  });
});
