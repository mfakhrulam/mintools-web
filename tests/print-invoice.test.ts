import { describe, expect, it } from 'vitest';
import { buildPrintTitle } from '@/features/invoice-editor/model/print-invoice';
import { createEmptyState, createSampleState } from '@/entities/invoice';

describe('buildPrintTitle (nama file PDF dari dialog cetak)', () => {
  it('menggabungkan nomor invoice dan nama klien', () => {
    const state = createSampleState(new Date(2026, 11, 29));
    expect(buildPrintTitle(state)).toBe('INV-2026-0001 - PT Nusantara Kopi');
    expect(buildPrintTitle(createEmptyState(new Date(2026, 11, 29)))).toBe('INV-2026-0001');
  });

  it('menetralkan karakter terlarang, memangkas 60 karakter, dan fallback "invoice"', () => {
    const state = createEmptyState(new Date(2026, 11, 29));
    state.invoice.number = 'INV/2026:01?';
    state.to.name = 'PT   Maju\nJaya';
    // Newline termasuk karakter yang dinetralkan menjadi "-" (sama seperti prototipe).
    expect(buildPrintTitle(state)).toBe('INV-2026-01- - PT Maju-Jaya');

    state.invoice.number = '';
    state.to.name = '';
    expect(buildPrintTitle(state)).toBe('invoice');

    state.invoice.number = 'A'.repeat(100);
    state.to.name = '';
    expect(buildPrintTitle(state)).toBe('A'.repeat(60));
  });
});
