import { describe, expect, it } from 'vitest';
import {
  CATALOG_TOOLS,
  TOOL_CATEGORIES,
  groupToolsByCategory,
  type ToolCategory,
} from '@/features/tool-catalog/model/tools';

describe('katalog alat mintools', () => {
  it('total tool tetap 3 dengan id unik', () => {
    expect(CATALOG_TOOLS).toHaveLength(3);
    expect(new Set(CATALOG_TOOLS.map((tool) => tool.id)).size).toBe(CATALOG_TOOLS.length);
  });

  it('semua tool memakai kategori yang terdaftar di registry', () => {
    const registered = new Set(TOOL_CATEGORIES.map((category) => category.id));
    for (const tool of CATALOG_TOOLS) {
      expect(registered.has(tool.category)).toBe(true);
    }
  });

  it('registry kategori punya id unik serta label dan blurb terisi', () => {
    expect(new Set(TOOL_CATEGORIES.map((category) => category.id)).size).toBe(TOOL_CATEGORIES.length);
    for (const category of TOOL_CATEGORIES) {
      expect(category.label.trim()).not.toBe('');
      expect(category.blurb.trim()).not.toBe('');
    }
  });

  it('katalog nyata menjadi satu grup berisi tiga tool dengan urutan tetap', () => {
    const groups = groupToolsByCategory(CATALOG_TOOLS);
    expect(groups).toHaveLength(1);
    expect(groups[0].category.id).toBe('dokumen-administrasi');
    expect(groups[0].tools.map((tool) => tool.id)).toEqual(CATALOG_TOOLS.map((tool) => tool.id));
  });

  it('tiga tool live ber-href masing-masing: Fakturin Invoice, Surat Penawaran, dan Kwitansi', () => {
    const live = CATALOG_TOOLS.filter((tool) => tool.status === 'live');
    expect(live).toHaveLength(3);
    expect(live.map((tool) => tool.id)).toEqual(['fakturin-invoice', 'surat-penawaran', 'kwitansi']);
    for (const tool of live) {
      expect(tool.href?.trim()).toBeTruthy();
      expect(tool.ctaLabel?.trim()).toBeTruthy();
      expect(tool.kicker).toMatch(/status live/i);
      expect(tool.kicker).not.toMatch(/kandidat/i);
    }
    expect(live.find((tool) => tool.id === 'fakturin-invoice')?.href).toBe('/invoice');
    expect(live.find((tool) => tool.id === 'surat-penawaran')?.href).toBe('/penawaran');
    expect(live.find((tool) => tool.id === 'kwitansi')?.href).toBe('/kwitansi');
    expect(live.find((tool) => tool.id === 'surat-penawaran')?.name).toBe('Surat Penawaran');
    expect(live.find((tool) => tool.id === 'kwitansi')?.name).toBe('Kwitansi');
    expect(live.find((tool) => tool.id === 'kwitansi')?.ctaLabel).toBe('Buka Kwitansi');
    expect(live.find((tool) => tool.id === 'kwitansi')?.kicker).toBe(
      'Bukti pembayaran · status live',
    );
  });

  it('tidak ada lagi kandidat (soon); semua tool live punya tautan dan CTA', () => {
    const soon = CATALOG_TOOLS.filter((tool) => tool.status === 'soon');
    expect(soon).toHaveLength(0);
    expect(CATALOG_TOOLS.every((tool) => tool.status === 'live')).toBe(true);
    expect(CATALOG_TOOLS.every((tool) => Boolean(tool.href && tool.ctaLabel))).toBe(true);
    for (const tool of CATALOG_TOOLS) {
      expect(tool.kicker).not.toMatch(/kandidat|segera/i);
    }
  });

  it('urutan grup mengikuti registry, bukan urutan tool', () => {
    const categories = [
      { id: 'kedua', label: 'Kedua', blurb: 'Grup kedua.' },
      { id: 'pertama', label: 'Pertama', blurb: 'Grup pertama.' },
    ] as const satisfies readonly ToolCategory[];
    const tools = [
      { id: 'a', category: 'pertama' },
      { id: 'b', category: 'kedua' },
      { id: 'c', category: 'pertama' },
    ];

    const groups = groupToolsByCategory(tools, categories);

    expect(groups.map((group) => group.category.id)).toEqual(['kedua', 'pertama']);
    expect(groups[0].tools.map((tool) => tool.id)).toEqual(['b']);
    expect(groups[1].tools.map((tool) => tool.id)).toEqual(['a', 'c']);
  });

  it('melewati kategori kosong dan mengabaikan tool dengan kategori tak terdaftar', () => {
    const categories = [
      { id: 'kosong-di-awal', label: 'Kosong', blurb: 'Belum ada tool.' },
      { id: 'dokumen-administrasi', label: 'Dokumen & administrasi', blurb: 'Terisi.' },
      { id: 'kosong-di-akhir', label: 'Kosong lagi', blurb: 'Belum ada tool.' },
    ] as const satisfies readonly ToolCategory[];
    const tools = [...CATALOG_TOOLS, { id: 'tool-tak-terdaftar', category: 'arsip' }];

    const groups = groupToolsByCategory(tools, categories);

    expect(groups.map((group) => group.category.id)).toEqual(['dokumen-administrasi']);
    expect(groups[0].tools.map((tool) => tool.id)).toEqual(CATALOG_TOOLS.map((tool) => tool.id));
  });
});
