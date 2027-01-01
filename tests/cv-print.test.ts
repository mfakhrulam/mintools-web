import { describe, expect, it } from 'vitest';
import { buildCvPrintTitle, printCv } from '@/features/cv-editor/model/print-cv';
import { createEmptyState, createSampleState } from '@/entities/cv';

describe('buildCvPrintTitle (nama file PDF dari dialog cetak)', () => {
  it('menyusun CV — <nama> — mintools', () => {
    expect(buildCvPrintTitle(createSampleState())).toBe('CV — Raka Pratama — mintools');
  });

  it('tanpa nama memakai judul aman "CV — mintools"', () => {
    expect(buildCvPrintTitle(createEmptyState())).toBe('CV — mintools');
    const blank = createSampleState();
    blank.personal.fullName = '   ';
    expect(buildCvPrintTitle(blank)).toBe('CV — mintools');
  });

  it('menetralkan karakter terlarang, merapikan spasi, dan memangkas 60 karakter', () => {
    const state = createEmptyState();
    state.personal.fullName = 'Raka/Pratama: "QA"?';
    expect(buildCvPrintTitle(state)).toBe('CV — Raka-Pratama- -QA- — mintools');

    state.personal.fullName = 'Raka   Pratama\nPutra';
    expect(buildCvPrintTitle(state)).toBe('CV — Raka Pratama-Putra — mintools');

    state.personal.fullName = 'B'.repeat(100);
    expect(buildCvPrintTitle(state)).toBe(`CV — ${'B'.repeat(60)} — mintools`);
  });

  it('grade pendidikan tidak mengubah judul dokumen/PDF', () => {
    const state = createSampleState();
    state.educations[0].grade = 'IPK 3,74/4,00';
    expect(buildCvPrintTitle(state)).toBe('CV — Raka Pratama — mintools');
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

describe('printCv (judul dokumen sementara saat cetak)', () => {
  it('mengganti document.title saat print lalu mengembalikan setelah afterprint', () => {
    const state = createSampleState();
    const fake = makeFakeWindow('mintools — Alat bantu rapi di browser');
    printCv(state, fake.window);
    expect(fake.printCalls).toBe(1);
    expect(fake.window.document.title).toBe('CV — Raka Pratama — mintools');
    fake.listeners.get('afterprint')?.();
    expect(fake.window.document.title).toBe('mintools — Alat bantu rapi di browser');
  });

  it('timeout pengaman mengembalikan judul bila afterprint tidak pernah dipicu (mobile)', () => {
    const state = createSampleState();
    const fake = makeFakeWindow('Judul Asli');
    printCv(state, fake.window);
    expect(fake.window.document.title).toBe('CV — Raka Pratama — mintools');
    expect(fake.timeouts).toHaveLength(1);
    fake.timeouts[0]();
    expect(fake.window.document.title).toBe('Judul Asli');
    // Restore idempoten: afterprint yang datang belakangan tidak mengubah apa pun.
    fake.listeners.get('afterprint')?.();
    expect(fake.window.document.title).toBe('Judul Asli');
  });
});
