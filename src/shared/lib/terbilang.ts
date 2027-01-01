/**
 * Terbilang angka dalam bahasa Indonesia (domain-agnostic).
 * 0 → "nol", 11 → "sebelas", 100 → "seratus", 1000 → "seribu",
 * 1.000.001 → "satu juta satu", 2.500.000 → "dua juta lima ratus ribu".
 *
 * Aman untuk nominal rupiah sampai kuadriliun (1e15) dan bilangan bulat aman
 * JavaScript (9.007.199.254.740.991): nilai di atas batas itu dijepit agar
 * hasil selalu terhingga, dan masukan yang bukan angka (NaN, Infinity,
 * negatif, pecahan) tidak pernah melempar.
 */

const SATUAN = [
  '',
  'satu',
  'dua',
  'tiga',
  'empat',
  'lima',
  'enam',
  'tujuh',
  'delapan',
  'sembilan',
] as const;

/** Kelompok 3 digit: "", ribu, juta, miliar, triliun, kuadriliun. */
const KELOMPOK = ['', 'ribu', 'juta', 'miliar', 'triliun', 'kuadriliun'] as const;

/** Batas tertinggi yang aman dijabarkan: bilangan bulat terbesar JavaScript. */
export const MAX_TERBILANG = Number.MAX_SAFE_INTEGER;

function terbilangRatusan(n: number): string[] {
  const kata: string[] = [];
  const ratus = Math.floor(n / 100);
  const sisa = n % 100;

  if (ratus === 1) {
    kata.push('seratus');
  } else if (ratus > 1) {
    kata.push(SATUAN[ratus], 'ratus');
  }

  if (sisa >= 20) {
    kata.push(SATUAN[Math.floor(sisa / 10)], 'puluh');
    if (sisa % 10 > 0) kata.push(SATUAN[sisa % 10]);
  } else if (sisa === 10) {
    kata.push('sepuluh');
  } else if (sisa === 11) {
    kata.push('sebelas');
  } else if (sisa >= 12) {
    kata.push(SATUAN[sisa % 10], 'belas');
  } else if (sisa >= 1) {
    kata.push(SATUAN[sisa]);
  }

  return kata;
}

function kelompokKata(nilai: number, urutan: number): string[] {
  const nama = KELOMPOK[urutan];
  if (urutan === 1 && nilai === 1) return ['seribu'];
  const kata = terbilangRatusan(nilai);
  if (!nama) return kata;
  return [...kata, nama];
}

/** Terbilang tanpa satuan mata uang. 0 → "nol". */
export function terbilang(value: unknown): string {
  const numeric = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(numeric)) return 'nol';
  const rounded = Math.round(numeric);
  if (rounded <= 0) return 'nol';

  let sisa = Math.min(rounded, MAX_TERBILANG);
  const kata: string[] = [];
  let urutan = 0;
  while (sisa > 0 && urutan < KELOMPOK.length) {
    const grup = sisa % 1000;
    if (grup > 0) {
      const bagian = kelompokKata(grup, urutan);
      // Disisipkan di depan supaya urutan juta → ribu → satuan.
      kata.unshift(...bagian);
    }
    sisa = Math.floor(sisa / 1000);
    urutan += 1;
  }
  return kata.join(' ');
}

/**
 * Terbilang rupiah: "dua juta lima ratus ribu rupiah", 0 → "nol rupiah".
 * Huruf pertama tetap kecil; pakai `capitalizeFirst` untuk tampilan dokumen.
 */
export function terbilangRupiah(value: unknown): string {
  return `${terbilang(value)} rupiah`;
}

/** Huruf pertama kapital, sisa teks tidak diubah. */
export function capitalizeFirst(text: string): string {
  if (!text) return text;
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** Terbilang rupiah siap tampil di dokumen: "Dua juta lima ratus ribu rupiah". */
export function terbilangRupiahDisplay(value: unknown): string {
  return capitalizeFirst(terbilangRupiah(value));
}
