import { describe, expect, it } from 'vitest';
import {
  CATALOG_TOOLS,
  TOOL_CATEGORIES,
  groupToolsByCategory,
  type ToolCategory,
} from '@/features/tool-catalog/model/tools';

describe('katalog alat mintools', () => {
  it('total tool 4 dengan id unik', () => {
    expect(CATALOG_TOOLS).toHaveLength(4);
    expect(new Set(CATALOG_TOOLS.map((tool) => tool.id)).size).toBe(CATALOG_TOOLS.length);
  });

  it('semua tool memakai kategori yang terdaftar di registry', () => {
    const registered = new Set(TOOL_CATEGORIES.map((category) => category.id));
    for (const tool of CATALOG_TOOLS) {
      expect(registered.has(tool.category)).toBe(true);
    }
  });

  it('registry kategori punya id unik, label & blurb terisi, dan urutan dokumen-administrasi lalu karier', () => {
    expect(new Set(TOOL_CATEGORIES.map((category) => category.id)).size).toBe(TOOL_CATEGORIES.length);
    for (const category of TOOL_CATEGORIES) {
      expect(category.label.trim()).not.toBe('');
      expect(category.blurb.trim()).not.toBe('');
    }
    expect(TOOL_CATEGORIES.map((category) => category.id)).toEqual([
      'dokumen-administrasi',
      'karier',
    ]);
    const karier = TOOL_CATEGORIES.find((category) => category.id === 'karier');
    expect(karier?.label).toBe('Karier');
    expect(karier?.blurb).toMatch(/CV/);
  });

  it('katalog nyata menjadi dua grup berurutan: 3 tool dokumen-administrasi lalu 1 tool karier (CV)', () => {
    const groups = groupToolsByCategory(CATALOG_TOOLS);
    expect(groups).toHaveLength(2);
    expect(groups.map((group) => group.category.id)).toEqual([
      'dokumen-administrasi',
      'karier',
    ]);
    expect(groups[0].tools.map((tool) => tool.id)).toEqual([
      'fakturin-invoice',
      'surat-penawaran',
      'kwitansi',
    ]);
    expect(groups[0].category.label).toBe('Dokumen & administrasi');
    expect(groups[1].tools.map((tool) => tool.id)).toEqual(['cv']);
    expect(groups[1].category.label).toBe('Karier');
    expect(groups.flatMap((group) => group.tools)).toEqual([...CATALOG_TOOLS]);
  });

  it('empat tool live ber-href masing-masing: /invoice, /penawaran, /kwitansi, /cv', () => {
    const live = CATALOG_TOOLS.filter((tool) => tool.status === 'live');
    expect(live).toHaveLength(4);
    expect(live.map((tool) => tool.id)).toEqual([
      'fakturin-invoice',
      'surat-penawaran',
      'kwitansi',
      'cv',
    ]);
    for (const tool of live) {
      expect(tool.href?.trim()).toBeTruthy();
      expect(tool.ctaLabel?.trim()).toBeTruthy();
      expect(tool.kicker).toMatch(/status live/i);
      expect(tool.kicker).not.toMatch(/kandidat/i);
    }
    expect(live.find((tool) => tool.id === 'fakturin-invoice')?.href).toBe('/invoice');
    expect(live.find((tool) => tool.id === 'surat-penawaran')?.href).toBe('/penawaran');
    expect(live.find((tool) => tool.id === 'kwitansi')?.href).toBe('/kwitansi');
    expect(live.find((tool) => tool.id === 'cv')?.href).toBe('/cv');
    expect(live.find((tool) => tool.id === 'surat-penawaran')?.name).toBe('Surat Penawaran');
    expect(live.find((tool) => tool.id === 'kwitansi')?.name).toBe('Kwitansi');
    expect(live.find((tool) => tool.id === 'kwitansi')?.ctaLabel).toBe('Buka Kwitansi');
    expect(live.find((tool) => tool.id === 'kwitansi')?.kicker).toBe(
      'Bukti pembayaran · status live',
    );
  });

  it('CV adalah tool #04 di kategori karier dengan artTone orange, glyph CV, dan CTA Buka CV', () => {
    const cv = CATALOG_TOOLS.find((tool) => tool.id === 'cv');
    expect(cv).toMatchObject({
      index: '04',
      name: 'CV',
      kicker: 'Daftar riwayat hidup · status live',
      status: 'live',
      category: 'karier',
      artTone: 'orange',
      glyph: 'CV',
      href: '/cv',
      ctaLabel: 'Buka CV',
    });
    expect(cv?.description.length).toBeGreaterThan(20);
    expect(cv?.bullets.length).toBeGreaterThanOrEqual(3);
    // Tiga tool lama tidak berubah.
    expect(CATALOG_TOOLS.slice(0, 3).map((tool) => [tool.id, tool.index, tool.category])).toEqual([
      ['fakturin-invoice', '01', 'dokumen-administrasi'],
      ['surat-penawaran', '02', 'dokumen-administrasi'],
      ['kwitansi', '03', 'dokumen-administrasi'],
    ]);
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
      { id: 'karier', label: 'Karier', blurb: 'Terisi CV.' },
      { id: 'kosong-di-akhir', label: 'Kosong lagi', blurb: 'Belum ada tool.' },
    ] as const satisfies readonly ToolCategory[];
    const tools = [...CATALOG_TOOLS, { id: 'tool-tak-terdaftar', category: 'arsip' }];

    const groups = groupToolsByCategory(tools, categories);

    expect(groups.map((group) => group.category.id)).toEqual(['dokumen-administrasi', 'karier']);
    expect(groups[0].tools.map((tool) => tool.id)).toEqual([
      'fakturin-invoice',
      'surat-penawaran',
      'kwitansi',
    ]);
    expect(groups[1].tools.map((tool) => tool.id)).toEqual(['cv']);
    expect(groups.flatMap((group) => group.tools.map((tool) => tool.id))).not.toContain(
      'tool-tak-terdaftar',
    );
  });

  it('kategori kosong atau tool yang belum terdaftar tidak menghasilkan grup', () => {
    const categories = [
      { id: 'kosong', label: 'Kosong', blurb: 'Belum ada tool.' },
    ] as const satisfies readonly ToolCategory[];
    expect(groupToolsByCategory(CATALOG_TOOLS, categories)).toEqual([]);
    expect(groupToolsByCategory([{ id: 'x', category: 'arsip' }], categories)).toEqual([]);
    expect(groupToolsByCategory([], categories)).toEqual([]);
  });
});
