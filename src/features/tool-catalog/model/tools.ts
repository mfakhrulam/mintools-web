export type ToolStatus = 'live' | 'soon';

export interface ToolCategory {
  readonly id: string;
  readonly label: string;
  readonly blurb: string;
}

/**
 * Registry kategori terurut. Urutan di array ini = urutan grup di landing.
 * Kategori yang belum punya tool tetap boleh terdaftar; grup kosong dilewati
 * saat render, jadi kategori bisa disiapkan sebelum tool-nya selesai.
 */
export const TOOL_CATEGORIES = [
  {
    id: 'dokumen-administrasi',
    label: 'Dokumen & administrasi',
    blurb:
      'Bikin, rapikan, dan cetak dokumen kerja sehari-hari—dari invoice sampai surat penawaran dan kwitansi.',
  },
  {
    id: 'karier',
    label: 'Karier',
    blurb: 'Susun CV dan dokumen melamar kerja yang rapi, jelas, dan siap dikirim.',
  },
] as const satisfies readonly ToolCategory[];

/** Id kategori diturunkan dari registry, jadi menambah kategori otomatis memperluas union ini. */
export type ToolCategoryId = (typeof TOOL_CATEGORIES)[number]['id'];

export interface CatalogTool {
  id: string;
  index: string;
  name: string;
  kicker: string;
  description: string;
  bullets: readonly string[];
  status: ToolStatus;
  category: ToolCategoryId;
  artTone: 'yellow' | 'blue' | 'magenta' | 'orange';
  glyph: string;
  href?: string;
  ctaLabel?: string;
}

/** Katalog statis (konten, bukan data server). Fakturin, Surat Penawaran, Kwitansi, & CV live. */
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
    category: 'dokumen-administrasi',
    artTone: 'yellow',
    glyph: 'Rp',
    href: '/invoice',
    ctaLabel: 'Buka Fakturin',
  },
  {
    id: 'surat-penawaran',
    index: '02',
    name: 'Surat Penawaran',
    kicker: 'Proposal & penawaran · status live',
    description:
      'Rapikan penawaran jasa: ruang lingkup, rincian harga, dan syarat—siap dikirim ke calon klien.',
    bullets: ['Nomor penawaran otomatis', 'Syarat & ketentuan + tanda tangan', 'Pratinjau A4 & simpan PDF'],
    status: 'live',
    category: 'dokumen-administrasi',
    artTone: 'blue',
    glyph: 'SP',
    href: '/penawaran',
    ctaLabel: 'Buka Surat Penawaran',
  },
  {
    id: 'kwitansi',
    index: '03',
    name: 'Kwitansi',
    kicker: 'Bukti pembayaran · status live',
    description:
      'Buat kwitansi rapi untuk pembayaran yang sudah diterima—terbilang Rupiah otomatis, pratinjau A4, siap dicetak atau disimpan PDF.',
    bullets: ['Terbilang Rupiah otomatis', 'Nomor KW- berurutan & metode bayar', 'Pratinjau A4 & simpan PDF'],
    status: 'live',
    category: 'dokumen-administrasi',
    artTone: 'magenta',
    glyph: 'Kw',
    href: '/kwitansi',
    ctaLabel: 'Buka Kwitansi',
  },
  {
    id: 'cv',
    index: '04',
    name: 'CV',
    kicker: 'Daftar riwayat hidup · status live',
    description:
      'Susun CV satu kolom yang bersih dan mudah dibaca mesin—pengalaman kerja, pendidikan, keahlian, bahasa, dan sertifikasi—siap dikirim ke perekrut.',
    bullets: ['Satu kolom, ramah ATS', 'Pengalaman & pendidikan berulang', 'Pratinjau A4 & simpan PDF'],
    status: 'live',
    category: 'karier',
    artTone: 'orange',
    glyph: 'CV',
    href: '/cv',
    ctaLabel: 'Buka CV',
  },
];

export interface ToolCategoryGroup<TTool extends { readonly category: string } = CatalogTool> {
  category: ToolCategory;
  tools: TTool[];
}

/**
 * Kelompokkan tool per kategori mengikuti urutan registry.
 * - Kategori tanpa tool dilewati (tidak dirender).
 * - Tool dengan id kategori yang tidak terdaftar juga tidak ikut kelompok mana pun.
 * - Urutan tool di dalam tiap grup dipertahankan sesuai urutan masuk.
 */
export function groupToolsByCategory<TTool extends { readonly category: string }>(
  tools: readonly TTool[],
  categories: readonly ToolCategory[] = TOOL_CATEGORIES,
): ToolCategoryGroup<TTool>[] {
  const buckets = new Map<string, TTool[]>();
  for (const tool of tools) {
    const bucket = buckets.get(tool.category);
    if (bucket) bucket.push(tool);
    else buckets.set(tool.category, [tool]);
  }

  const groups: ToolCategoryGroup<TTool>[] = [];
  for (const category of categories) {
    const grouped = buckets.get(category.id);
    if (grouped && grouped.length > 0) groups.push({ category, tools: grouped });
  }
  return groups;
}
