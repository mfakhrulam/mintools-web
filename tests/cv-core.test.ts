import { describe, expect, it } from 'vitest';
import * as Core from '@/entities/cv';

describe('cv core — bulan & rentang', () => {
  it('isValidYearMonth menerima YYYY-MM dengan bulan dan tahun wajar', () => {
    expect(Core.isValidYearMonth('2023-01')).toBe(true);
    expect(Core.isValidYearMonth('2023-12')).toBe(true);
    expect(Core.isValidYearMonth('1900-01')).toBe(true);
    expect(Core.isValidYearMonth('2200-12')).toBe(true);
    expect(Core.isValidYearMonth('2023-00')).toBe(false);
    expect(Core.isValidYearMonth('2023-13')).toBe(false);
    expect(Core.isValidYearMonth('2023-1')).toBe(false);
    expect(Core.isValidYearMonth('2023-01-01')).toBe(false);
    expect(Core.isValidYearMonth('1899-12')).toBe(false);
    expect(Core.isValidYearMonth('2201-01')).toBe(false);
    expect(Core.isValidYearMonth('bukan-bulan')).toBe(false);
    expect(Core.isValidYearMonth('')).toBe(false);
    expect(Core.isValidYearMonth(null)).toBe(false);
    expect(Core.isValidYearMonth(202301)).toBe(false);
  });

  it('formatMonthID menampilkan singkatan bulan Indonesia', () => {
    expect(Core.formatMonthID('2023-01')).toBe('Jan 2023');
    expect(Core.formatMonthID('2023-02')).toBe('Feb 2023');
    expect(Core.formatMonthID('2023-05')).toBe('Mei 2023');
    expect(Core.formatMonthID('2023-08')).toBe('Agu 2023');
    expect(Core.formatMonthID('2023-10')).toBe('Okt 2023');
    expect(Core.formatMonthID('2023-12')).toBe('Des 2023');
    expect(Core.formatMonthID('2023-13')).toBe('');
    expect(Core.formatMonthID('')).toBe('');
    expect(Core.formatMonthID('bukan-tanggal')).toBe('');
  });

  it('formatMonthRange menyusun rentang & menangani bulan tidak valid dengan aman', () => {
    expect(Core.formatMonthRange('2023-02', '', true)).toBe('Feb 2023 — Sekarang');
    expect(Core.formatMonthRange('2021-07', '2023-01', false)).toBe('Jul 2021 — Jan 2023');
    // "current" menang atas endMonth yang tersimpan.
    expect(Core.formatMonthRange('2023-02', '2024-01', true)).toBe('Feb 2023 — Sekarang');
    expect(Core.formatMonthRange('2023-02', '', false)).toBe('Feb 2023');
    expect(Core.formatMonthRange('', '', true)).toBe('Sekarang');
    expect(Core.formatMonthRange('', '2023-01', false)).toBe('Sampai Jan 2023');
    expect(Core.formatMonthRange('2023-13', '2023-01', false)).toBe('Sampai Jan 2023');
    expect(Core.formatMonthRange('2023-02', '2023-13', false)).toBe('Feb 2023');
    expect(Core.formatMonthRange('2023-13', '2023-14', false)).toBe('');
    expect(Core.formatMonthRange('', '', false)).toBe('');
  });
});

describe('cv core — parsing baris', () => {
  it('parseLineList memecah satu entri per baris, trim, dan membuang baris kosong', () => {
    expect(Core.parseLineList('React\nTypeScript\n\n  Vue  \n')).toEqual([
      'React',
      'TypeScript',
      'Vue',
    ]);
    expect(Core.parseLineList('  Satu baris  ')).toEqual(['Satu baris']);
    expect(Core.parseLineList('')).toEqual([]);
    expect(Core.parseLineList('  \n\n ')).toEqual([]);
    expect(Core.parseLineList('CRLF\r\nbaris kedua')).toEqual(['CRLF', 'baris kedua']);
  });

  it('parseLineList membatasi jumlah entri dan panjang tiap entri', () => {
    const many = Array.from({ length: 40 }, (_, index) => `Skill ${index + 1}`).join('\n');
    const items = Core.parseLineList(many);
    expect(items).toHaveLength(Core.MAX_LINE_ITEMS);
    expect(items[0]).toBe('Skill 1');
    expect(items[Core.MAX_LINE_ITEMS - 1]).toBe(`Skill ${Core.MAX_LINE_ITEMS}`);

    const long = Core.parseLineList('x'.repeat(200));
    expect(long[0]).toHaveLength(Core.MAX_LINE_ITEM);

    expect(Core.parseLineList('a\nb\nc', 2)).toEqual(['a', 'b']);
  });

  it('splitLines dipakai dokumen untuk bullet: trim dan abaikan baris kosong', () => {
    expect(Core.splitLines('Poin satu\n\n  Poin dua  \n')).toEqual(['Poin satu', 'Poin dua']);
    expect(Core.splitLines('')).toEqual([]);
    expect(Core.splitLines('   \n\t')).toEqual([]);
  });
});

describe('cv core — state contoh, kosong, normalisasi', () => {
  it('createSampleState berisi contoh realistis: Raka Pratama, 2 pengalaman, 1 pendidikan', () => {
    const state = Core.createSampleState();
    expect(state.version).toBe(1);
    expect(state.sampleMode).toBe(true);
    expect(state.personal.fullName).toBe('Raka Pratama');
    expect(state.personal.headline).toBe('Frontend Developer');
    expect(state.personal.email).toBe('halo@rakapratama.id');
    expect(state.personal.phone).toMatch(/^\+62/);
    expect(state.personal.location).toBeTruthy();
    expect(state.personal.website).toBeTruthy();
    expect(state.personal.summary.length).toBeGreaterThan(40);

    expect(state.experiences).toHaveLength(2);
    const current = state.experiences[0];
    expect(current.role).toBe('Frontend Developer');
    expect(current.company).toBe('PT Nusantara Digital');
    expect(current.startMonth).toBe('2023-02');
    expect(current.current).toBe(true);
    expect(current.endMonth).toBe('');
    expect(Core.splitLines(current.highlights).length).toBeGreaterThanOrEqual(2);
    expect(Core.formatMonthRange(current.startMonth, current.endMonth, current.current)).toBe(
      'Feb 2023 — Sekarang',
    );

    const previous = state.experiences[1];
    expect(previous.current).toBe(false);
    expect(previous.startMonth).toBe('2021-07');
    expect(previous.endMonth).toBe('2023-01');

    expect(state.educations).toHaveLength(1);
    expect(state.educations[0].degree).toBe('S1 Teknik Informatika');
    expect(state.educations[0].school).toBe('Universitas Pendidikan Indonesia');
    expect(state.educations[0].startMonth).toBe('2017-09');
    expect(state.educations[0].endMonth).toBe('2021-06');
    expect(state.educations[0].current).toBe(false);
    expect(state.educations[0].grade).toBe('IPK 3,74/4,00');
    expect(state.educations[0].description).toBeTruthy();

    expect(state.skills).toContain('React');
    expect(state.skills).toContain('TypeScript');
    expect(state.languages).toContain('Indonesia — Native');
    expect(state.certifications.length).toBeGreaterThan(0);
  });

  it('createEmptyState: data diri kosong, 1 pengalaman & 1 pendidikan kosong, daftar kosong', () => {
    const state = Core.createEmptyState();
    expect(state.version).toBe(1);
    expect(state.sampleMode).toBe(false);
    expect(state.personal).toEqual({
      fullName: '',
      headline: '',
      email: '',
      phone: '',
      location: '',
      website: '',
      summary: '',
    });
    expect(state.experiences).toHaveLength(1);
    expect(state.experiences[0]).toMatchObject({
      role: '',
      company: '',
      location: '',
      startMonth: '',
      endMonth: '',
      current: false,
      highlights: '',
    });
    expect(state.experiences[0].id).toMatch(/^exp-/);
    expect(state.educations).toHaveLength(1);
    expect(state.educations[0]).toMatchObject({
      degree: '',
      school: '',
      location: '',
      startMonth: '',
      endMonth: '',
      current: false,
      grade: '',
      description: '',
    });
    expect(state.educations[0].id).toMatch(/^edu-/);
    expect(state.skills).toEqual([]);
    expect(state.languages).toEqual([]);
    expect(state.certifications).toEqual([]);
  });

  it('normalizeState mengisi field hilang dengan aman untuk sumber tak tepercaya', () => {
    const state = Core.normalizeState({});
    expect(state.version).toBe(1);
    expect(state.sampleMode).toBe(false);
    expect(state.personal.fullName).toBe('');
    expect(state.personal.summary).toBe('');
    expect(state.experiences).toEqual([]);
    expect(state.educations).toEqual([]);
    expect(state.skills).toEqual([]);
    expect(state.languages).toEqual([]);
    expect(state.certifications).toEqual([]);

    expect(Core.normalizeState(null).experiences).toEqual([]);
    expect(Core.normalizeState('teks').personal.fullName).toBe('');
    expect(Core.normalizeState([]).experiences).toEqual([]);
    expect(Core.normalizeState({ sampleMode: 'ya' }).sampleMode).toBe(true);
    expect(Core.normalizeState({ sampleMode: 0 }).sampleMode).toBe(false);
  });

  it('normalizeState mempertahankan data valid, memvalidasi bulan, dan "current" mengosongkan endMonth', () => {
    const state = Core.normalizeState({
      version: 1,
      sampleMode: false,
      personal: { fullName: 'Raka Uji', headline: 'QA Engineer', website: 'raka.id' },
      experiences: [
        {
          id: 'exp-1',
          role: 'QA Engineer',
          company: 'PT Uji',
          startMonth: '2023-01',
          endMonth: '2024-02',
          current: false,
          highlights: 'Menulis tes\nMenguji rilis',
        },
        {
          id: 'exp-2',
          role: 'Magang',
          startMonth: '2022-13',
          endMonth: '2022-12',
          current: true,
        },
      ],
      educations: [
        {
          id: 'edu-1',
          degree: 'D3 Manajemen Informatika',
          school: 'Politeknik Uji',
          startMonth: '2019-09',
          endMonth: 'bukan-bulan',
          current: false,
          description: 'Praktik kerja lapangan',
        },
      ],
      skills: [' React ', '', 'TypeScript'],
      languages: ['Indonesia — Native', '  ', 'Inggris — Profesional'],
      certifications: ['Sertifikat Uji (2023)'],
    });

    expect(state.personal.fullName).toBe('Raka Uji');
    expect(state.personal.headline).toBe('QA Engineer');
    expect(state.personal.website).toBe('raka.id');
    expect(state.personal.email).toBe('');

    expect(state.experiences).toHaveLength(2);
    expect(state.experiences[0]).toMatchObject({
      id: 'exp-1',
      role: 'QA Engineer',
      company: 'PT Uji',
      startMonth: '2023-01',
      endMonth: '2024-02',
      current: false,
      highlights: 'Menulis tes\nMenguji rilis',
    });
    // Bulan mulai tidak valid → ''; current true → endMonth dipaksa kosong.
    expect(state.experiences[1]).toMatchObject({
      id: 'exp-2',
      startMonth: '',
      endMonth: '',
      current: true,
    });

    expect(state.educations[0]).toMatchObject({
      id: 'edu-1',
      degree: 'D3 Manajemen Informatika',
      school: 'Politeknik Uji',
      startMonth: '2019-09',
      endMonth: '',
      current: false,
      grade: '',
      description: 'Praktik kerja lapangan',
    });

    expect(state.skills).toEqual(['React', 'TypeScript']);
    expect(state.languages).toEqual(['Indonesia — Native', 'Inggris — Profesional']);
    expect(state.certifications).toEqual(['Sertifikat Uji (2023)']);
  });

  it('normalizeState membatasi panjang teks', () => {
    const state = Core.normalizeState({
      personal: {
        fullName: 'n'.repeat(200),
        headline: 'h'.repeat(300),
        email: 'e'.repeat(300),
        phone: 'p'.repeat(200),
        location: 'l'.repeat(300),
        website: 'w'.repeat(400),
        summary: 's'.repeat(3000),
      },
      experiences: [
        {
          id: 'exp-1',
          role: 'r'.repeat(300),
          company: 'c'.repeat(300),
          location: 'l'.repeat(300),
          highlights: 'h'.repeat(3000),
        },
      ],
      educations: [
        {
        id: 'edu-1',
        degree: 'd'.repeat(300),
        school: 's'.repeat(300),
        grade: 'g'.repeat(200),
        description: 'x'.repeat(1000),
        },
      ],
      skills: ['k'.repeat(300)],
    });
    expect(state.personal.fullName).toHaveLength(Core.MAX_FULL_NAME);
    expect(state.personal.headline).toHaveLength(Core.MAX_HEADLINE);
    expect(state.personal.email).toHaveLength(Core.MAX_EMAIL);
    expect(state.personal.phone).toHaveLength(Core.MAX_PHONE);
    expect(state.personal.location).toHaveLength(Core.MAX_LOCATION);
    expect(state.personal.website).toHaveLength(Core.MAX_WEBSITE);
    expect(state.personal.summary).toHaveLength(Core.MAX_SUMMARY);
    expect(state.experiences[0].role).toHaveLength(Core.MAX_ROLE);
    expect(state.experiences[0].company).toHaveLength(Core.MAX_COMPANY);
    expect(state.experiences[0].location).toHaveLength(Core.MAX_LOCATION);
    expect(state.experiences[0].highlights).toHaveLength(Core.MAX_HIGHLIGHTS);
    expect(state.educations[0].degree).toHaveLength(Core.MAX_DEGREE);
    expect(state.educations[0].school).toHaveLength(Core.MAX_SCHOOL);
    expect(state.educations[0].grade).toHaveLength(Core.MAX_EDUCATION_GRADE);
    expect(state.educations[0].description).toHaveLength(Core.MAX_EDUCATION_DESCRIPTION);
    expect(state.skills[0]).toHaveLength(Core.MAX_LINE_ITEM);
  });

  it('grade pendidikan dibaca/ditrim & dipotong; draft lama tanpa grade aman', () => {
    const state = Core.normalizeState({
      educations: [
        { id: 'edu-1', degree: 'S1', grade: '  IPK 3,74/4,00  ' },
        { id: 'edu-2', degree: 'S2', grade: 'Nilai A' },
        { id: 'edu-3', degree: 'D3', grade: 'x'.repeat(200) },
        { id: 'edu-4', degree: 'SMK' },
      ],
    });
    expect(state.educations.map((item) => item.grade)).toEqual([
      'IPK 3,74/4,00',
      'Nilai A',
      'x'.repeat(Core.MAX_EDUCATION_GRADE),
      '',
    ]);
    expect(Core.createEmptyState().educations[0].grade).toBe('');
    expect(
      Core.normalizeState({ educations: [{ id: 'edu-y', degree: 'S1', grade: 123 }] }).educations[0]
        .grade,
    ).toBe('');
  });

  it('normalizeState membatasi jumlah item dan menjaga id unik yang valid', () => {
    const experiences = Array.from({ length: 14 }, (_, index) => ({
      id: 'exp-valid',
      role: `Posisi ${index + 1}`,
    }));
    const educations = Array.from({ length: 9 }, (_, index) => ({
      id: `edu-${index + 1}`,
      degree: `Gelar ${index + 1}`,
    }));
    const skills = Array.from({ length: 40 }, (_, index) => `Skill ${index + 1}`);

    const state = Core.normalizeState({ experiences, educations, skills });
    expect(state.experiences).toHaveLength(Core.MAX_EXPERIENCES);
    expect(state.educations).toHaveLength(Core.MAX_EDUCATIONS);
    expect(state.skills).toHaveLength(Core.MAX_LINE_ITEMS);

    // Id pertama yang valid dipertahankan; duplikat/ilegal diganti id unik baru.
    const ids = state.experiences.map((item) => item.id);
    expect(ids[0]).toBe('exp-valid');
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id).toMatch(/^[A-Za-z0-9_-]{1,64}$/);
    expect(state.experiences[1].role).toBe('Posisi 2');
    expect(state.educations.map((item) => item.id)).toEqual([
      'edu-1',
      'edu-2',
      'edu-3',
      'edu-4',
      'edu-5',
      'edu-6',
    ]);

    const illegal = Core.normalizeState({
      experiences: [{ id: 'id dengan spasi!', role: 'X' }, { id: 'ok-1', role: 'Y' }],
    });
    expect(illegal.experiences[0].id).not.toBe('id dengan spasi!');
    expect(illegal.experiences[0].id).toMatch(/^exp-/);
    expect(illegal.experiences[1].id).toBe('ok-1');
  });

  it('normalizeState membersihkan daftar baris: trim, buang kosong/bukan string, batasi', () => {
    const state = Core.normalizeState({
      skills: [' React ', '', '  ', 123, null, 'x'.repeat(200)],
      languages: 'bukan array',
      certifications: null,
    });
    expect(state.skills).toEqual(['React', 'x'.repeat(Core.MAX_LINE_ITEM)]);
    expect(state.languages).toEqual([]);
    expect(state.certifications).toEqual([]);
  });

  it('parseStoredState menolak JSON rusak, bukan objek, dan versi asing', () => {
    expect(Core.parseStoredState('bukan json')).toBeNull();
    expect(Core.parseStoredState('[]')).toBeNull();
    expect(Core.parseStoredState('"teks"')).toBeNull();
    expect(Core.parseStoredState('')).toBeNull();
    expect(Core.parseStoredState(null)).toBeNull();
    expect(Core.parseStoredState(undefined)).toBeNull();
    expect(Core.parseStoredState(JSON.stringify({ version: 2, personal: { fullName: 'Asing' } }))).toBeNull();
    expect(Core.parseStoredState(JSON.stringify({ personal: { fullName: 'Tanpa versi' } }))).toBeNull();
    expect(Core.parseStoredState(JSON.stringify({ version: '1', personal: {} }))).toBeNull();
  });

  it('parseStoredState membaca state version 1 dan menormalisasi field yang hilang', () => {
    const parsed = Core.parseStoredState(
      JSON.stringify({
        version: 1,
        personal: { fullName: 'Raka Lama', email: 'lama@contoh.id' },
        experiences: [{ role: 'Web Developer', startMonth: '2020-01', current: false }],
        skills: ['HTML', 'CSS'],
        sampleMode: false,
      }),
    );
    expect(parsed).not.toBeNull();
    expect(parsed?.version).toBe(1);
    expect(parsed?.personal.fullName).toBe('Raka Lama');
    expect(parsed?.personal.email).toBe('lama@contoh.id');
    expect(parsed?.personal.phone).toBe('');
    expect(parsed?.experiences).toHaveLength(1);
    expect(parsed?.experiences[0].role).toBe('Web Developer');
    expect(parsed?.experiences[0].company).toBe('');
    expect(parsed?.experiences[0].startMonth).toBe('2020-01');
    expect(parsed?.experiences[0].endMonth).toBe('');
    expect(parsed?.educations).toEqual([]);
    expect(parsed?.skills).toEqual(['HTML', 'CSS']);
    expect(parsed?.languages).toEqual([]);
    expect(parsed?.certifications).toEqual([]);
    expect(parsed?.sampleMode).toBe(false);
  });
});
