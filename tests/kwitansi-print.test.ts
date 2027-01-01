import { describe, expect, it } from 'vitest';
import {
  buildKwitansiPrintTitle,
  printKwitansi,
} from '@/features/kwitansi-editor/model/print-kwitansi';
import { createEmptyState, createSampleState } from '@/entities/kwitansi';

const NOW = new Date(2026, 11, 29);

describe('buildKwitansiPrintTitle (nama file PDF dari dialog cetak)', () => {
  it('menggabungkan nomor kwitansi dan nama pembayar', () => {
    const state = createSampleState(NOW);
    expect(buildKwitansiPrintTitle(state)).toBe('KW-2026-0001 - PT Nusantara Kopi');
    expect(buildKwitansiPrintTitle(createEmptyState(NOW))).toBe('KW-2026-0001');
  });

  it('menetralkan karakter terlarang, memangkas 60 karakter, dan fallback "kwitansi"', () => {
    const state = createEmptyState(NOW);
    state.kwitansi.number = 'KW/2026:01?';
    state.payerName = 'PT   Maju\nJaya';
    expect(buildKwitansiPrintTitle(state)).toBe('KW-2026-01- - PT Maju-Jaya');

    state.kwitansi.number = '';
    state.payerName = '';
    expect(buildKwitansiPrintTitle(state)).toBe('kwitansi');

    state.kwitansi.number = 'B'.repeat(100);
    state.payerName = '';
    expect(buildKwitansiPrintTitle(state)).toBe('B'.repeat(60));
  });
});

function makeFakeWindow(title: string) {
  const listeners = new Map<string, () => void>();
  const timeouts: Array<() => void> = [];
  let printCalls = 0;
  const fake = {
    document: { title },
    addEventListener(event: string, handler: () => void) {
      listeners.set(event, handler);
    },
    print() {
      printCalls += 1;
    },
    setTimeout(handler: () => void) {
      timeouts.push(handler);
      return timeouts.length;
    },
  };
  return {
    window: fake as unknown as Window,
    listeners,
    timeouts,
    get printCalls() {
      return printCalls;
    },
  };
}

describe('printKwitansi (judul dokumen sementara saat cetak)', () => {
  it('mengganti document.title saat print lalu mengembalikan setelah afterprint', () => {
    const state = createSampleState(NOW);
    const fake = makeFakeWindow('mintools — Alat bantu rapi di browser');
    printKwitansi(state, fake.window);
    expect(fake.printCalls).toBe(1);
    expect(fake.window.document.title).toBe('KW-2026-0001 - PT Nusantara Kopi');
    fake.listeners.get('afterprint')?.();
    expect(fake.window.document.title).toBe('mintools — Alat bantu rapi di browser');
  });

  it('timeout pengaman mengembalikan judul bila afterprint tidak pernah dipicu (mobile)', () => {
    const state = createSampleState(NOW);
    const fake = makeFakeWindow('Judul Asli');
    printKwitansi(state, fake.window);
    expect(fake.window.document.title).toBe('KW-2026-0001 - PT Nusantara Kopi');
    expect(fake.timeouts).toHaveLength(1);
    fake.timeouts[0]();
    expect(fake.window.document.title).toBe('Judul Asli');
    // Restore idempoten: afterprint yang datang belakangan tidak mengubah apa pun.
    fake.listeners.get('afterprint')?.();
    expect(fake.window.document.title).toBe('Judul Asli');
  });
});
