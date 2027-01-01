/**
 * Terbilang Indonesia untuk Kwitansi — helper murni ada di `shared/lib`
 * agar bisa dipakai tool lain; entity ini hanya meneruskan lewat public API.
 */
export {
  MAX_TERBILANG,
  capitalizeFirst,
  terbilang,
  terbilangRupiah,
  terbilangRupiahDisplay,
} from '@/shared/lib/terbilang';
