export type ToolStatus = 'live' | 'soon';

export interface CatalogTool {
  id: string;
  index: string;
  name: string;
  kicker: string;
  description: string;
  bullets: readonly string[];
  status: ToolStatus;
  artTone: 'yellow' | 'blue' | 'magenta' | 'orange';
  glyph: string;
  href?: string;
  ctaLabel?: string;
}

/** Katalog statis (konten, bukan data server). Fakturin live; sisanya kandidat. */
export const CATALOG_TOOLS: readonly CatalogTool[] = [
  {
    id: 'fakturin-invoice',
    index: '01',
    name: 'Fakturin Invoice',
    kicker: 'Invoice generator · status live',
    description:
      'Bikin invoice profesional dalam hitungan menit. Isi form, cek pratinjau A4, lalu unduh PDF.',
    bullets: ['Pratinjau A4 live', 'Diskon, pajak & total otomatis', 'Draf tersimpan di browser'],
    status: 'live',
    artTone: 'yellow',
    glyph: 'Rp',
    href: '/invoice',
    ctaLabel: 'Buka Fakturin',
  },
  {
    id: 'surat-penawaran',
    index: '02',
    name: 'Surat Penawaran',
    kicker: 'Proposal & penawaran · kandidat',
    description:
      'Rapikan penawaran jasa: ruang lingkup, rincian harga, dan syarat—siap dikirim ke calon klien.',
    bullets: ['Rincian item & termin', 'Nomor penawaran rapi', 'Cetak / simpan PDF'],
    status: 'soon',
    artTone: 'blue',
    glyph: 'SP',
  },
  {
    id: 'kwitansi',
    index: '03',
    name: 'Kwitansi',
    kicker: 'Bukti pembayaran · kandidat',
    description:
      'Terbitkan kwitansi rapi untuk pembayaran yang sudah masuk, lengkap dengan nomor dan keterangan.',
    bullets: ['Nomor berurutan', 'Total & keterangan bayar', 'Cetak / simpan PDF'],
    status: 'soon',
    artTone: 'magenta',
    glyph: 'Kw',
  },
];
