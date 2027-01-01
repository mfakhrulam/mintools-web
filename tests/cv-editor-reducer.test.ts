import { describe, expect, it } from 'vitest';
import {
  addEducationAction,
  addExperienceAction,
  createEditorState,
  createLoadSampleAction,
  createStartNewAction,
  dismissUndoAction,
  editorReducer,
  hydrateAction,
  removeEducationAction,
  removeExperienceAction,
  setEducationFieldAction,
  setExperienceFieldAction,
  setFieldAction,
  setListAction,
  undoAction,
  type EditorState,
} from '@/features/cv-editor/model/editor-reducer';
import {
  MAX_COMPANY,
  MAX_DEGREE,
  MAX_EDUCATION_GRADE,
  MAX_EDUCATION_DESCRIPTION,
  MAX_EDUCATIONS,
  MAX_EMAIL,
  MAX_EXPERIENCES,
  MAX_FULL_NAME,
  MAX_HEADLINE,
  MAX_HIGHLIGHTS,
  MAX_LINE_ITEM,
  MAX_LINE_ITEMS,
  MAX_LOCATION,
  MAX_PHONE,
  MAX_ROLE,
  MAX_SCHOOL,
  MAX_SUMMARY,
  MAX_WEBSITE,
  createEmptyState,
  createSampleState,
  type CvState,
} from '@/entities/cv';

function emptyEditor(): EditorState {
  return createEditorState(createEmptyState());
}

function sampleEditor(): EditorState {
  return createEditorState(createSampleState());
}

function experienceId(state: EditorState, index = 0): string {
  return state.draft.experiences[index].id;
}

function educationId(state: EditorState, index = 0): string {
  return state.draft.educations[index].id;
}

describe('editorReducer CV — data diri & ringkasan', () => {
  it('set-field memperbarui tiap field data diri tanpa mengusik field lain', () => {
    let state = emptyEditor();
    state = editorReducer(state, setFieldAction('fullName', 'Raka Uji'));
    state = editorReducer(state, setFieldAction('headline', 'QA Engineer'));
    state = editorReducer(state, setFieldAction('email', 'raka@uji.id'));
    state = editorReducer(state, setFieldAction('phone', '+62 811-0000-0000'));
    state = editorReducer(state, setFieldAction('location', 'Jakarta'));
    state = editorReducer(state, setFieldAction('website', 'raka.id'));
    state = editorReducer(state, setFieldAction('summary', 'Ringkasan singkat.'));

    expect(state.draft.personal).toEqual({
      fullName: 'Raka Uji',
      headline: 'QA Engineer',
      email: 'raka@uji.id',
      phone: '+62 811-0000-0000',
      location: 'Jakarta',
      website: 'raka.id',
      summary: 'Ringkasan singkat.',
    });
    expect(state.draft.experiences).toHaveLength(1);
    expect(state.draft.educations).toHaveLength(1);
    expect(state.draft.skills).toEqual([]);
  });

  it('set-field membatasi panjang tiap field data diri', () => {
    const state = emptyEditor();
    expect(
      editorReducer(state, setFieldAction('fullName', 'n'.repeat(300))).draft.personal.fullName,
    ).toHaveLength(MAX_FULL_NAME);
    expect(
      editorReducer(state, setFieldAction('headline', 'h'.repeat(300))).draft.personal.headline,
    ).toHaveLength(MAX_HEADLINE);
    expect(
      editorReducer(state, setFieldAction('email', 'e'.repeat(300))).draft.personal.email,
    ).toHaveLength(MAX_EMAIL);
    expect(
      editorReducer(state, setFieldAction('phone', 'p'.repeat(300))).draft.personal.phone,
    ).toHaveLength(MAX_PHONE);
    expect(
      editorReducer(state, setFieldAction('location', 'l'.repeat(300))).draft.personal.location,
    ).toHaveLength(MAX_LOCATION);
    expect(
      editorReducer(state, setFieldAction('website', 'w'.repeat(400))).draft.personal.website,
    ).toHaveLength(MAX_WEBSITE);
    expect(
      editorReducer(state, setFieldAction('summary', 's'.repeat(3000))).draft.personal.summary,
    ).toHaveLength(MAX_SUMMARY);

    // Field boleh dikosongkan lagi oleh pengguna.
    const filled = editorReducer(state, setFieldAction('fullName', 'Raka'));
    expect(editorReducer(filled, setFieldAction('fullName', '')).draft.personal.fullName).toBe('');
  });
});

describe('editorReducer CV — pengalaman kerja', () => {
  it('set-experience-field memperbarui teks & membatasi panjang; id asing diabaikan', () => {
    const state = emptyEditor();
    const id = experienceId(state);
    let next = editorReducer(state, setExperienceFieldAction(id, 'role', 'Frontend Developer'));
    next = editorReducer(next, setExperienceFieldAction(id, 'company', 'PT Uji'));
    next = editorReducer(next, setExperienceFieldAction(id, 'location', 'Bandung'));
    next = editorReducer(next, setExperienceFieldAction(id, 'highlights', 'Poin satu\nPoin dua'));
    expect(next.draft.experiences[0]).toMatchObject({
      role: 'Frontend Developer',
      company: 'PT Uji',
      location: 'Bandung',
      highlights: 'Poin satu\nPoin dua',
    });

    expect(
      editorReducer(state, setExperienceFieldAction(id, 'role', 'r'.repeat(300))).draft.experiences[0]
        .role,
    ).toHaveLength(MAX_ROLE);
    expect(
      editorReducer(state, setExperienceFieldAction(id, 'company', 'c'.repeat(300))).draft
        .experiences[0].company,
    ).toHaveLength(MAX_COMPANY);
    expect(
      editorReducer(state, setExperienceFieldAction(id, 'location', 'l'.repeat(300))).draft
        .experiences[0].location,
    ).toHaveLength(MAX_LOCATION);
    expect(
      editorReducer(state, setExperienceFieldAction(id, 'highlights', 'h'.repeat(3000))).draft
        .experiences[0].highlights,
    ).toHaveLength(MAX_HIGHLIGHTS);

    const unknown = editorReducer(state, setExperienceFieldAction('tidak-ada', 'role', 'X'));
    expect(unknown.draft).toBe(state.draft);
    expect(unknown.undo).toBeNull();
  });

  it('bulan pengalaman divalidasi YYYY-MM; nilai tidak valid dikosongkan', () => {
    const state = emptyEditor();
    const id = experienceId(state);
    let next = editorReducer(state, setExperienceFieldAction(id, 'startMonth', '2023-01'));
    expect(next.draft.experiences[0].startMonth).toBe('2023-01');
    next = editorReducer(next, setExperienceFieldAction(id, 'endMonth', '2024-02'));
    expect(next.draft.experiences[0].endMonth).toBe('2024-02');

    expect(
      editorReducer(next, setExperienceFieldAction(id, 'startMonth', '2023-13')).draft.experiences[0]
        .startMonth,
    ).toBe('');
    expect(
      editorReducer(next, setExperienceFieldAction(id, 'startMonth', '2023-01-01')).draft
        .experiences[0].startMonth,
    ).toBe('');
    expect(
      editorReducer(next, setExperienceFieldAction(id, 'endMonth', 'bukan-bulan')).draft.experiences[0]
        .endMonth,
    ).toBe('');
    expect(
      editorReducer(next, setExperienceFieldAction(id, 'startMonth', '')).draft.experiences[0]
        .startMonth,
    ).toBe('');
  });

  it('"Masih bekerja" mengosongkan bulan selesai dan mengabaikan perubahan endMonth selama aktif', () => {
    const state = emptyEditor();
    const id = experienceId(state);
    let next = editorReducer(state, setExperienceFieldAction(id, 'endMonth', '2024-02'));
    next = editorReducer(next, setExperienceFieldAction(id, 'current', true));
    expect(next.draft.experiences[0].current).toBe(true);
    expect(next.draft.experiences[0].endMonth).toBe('');

    // Input selesai nonaktif; nilai tetap yang dikirim tidak mengubah apa pun.
    const ignored = editorReducer(next, setExperienceFieldAction(id, 'endMonth', '2024-03'));
    expect(ignored.draft).toBe(next.draft);
    expect(ignored.draft.experiences[0].endMonth).toBe('');

    const same = editorReducer(next, setExperienceFieldAction(id, 'current', true));
    expect(same.draft).toBe(next.draft);

    const off = editorReducer(next, setExperienceFieldAction(id, 'current', false));
    expect(off.draft.experiences[0].current).toBe(false);
    expect(off.draft.experiences[0].endMonth).toBe('');

    const filled = editorReducer(off, setExperienceFieldAction(id, 'endMonth', '2024-03'));
    expect(filled.draft.experiences[0].endMonth).toBe('2024-03');
  });

  it('add-experience menambah entri kosong dan menghormati batas maksimum', () => {
    const state = emptyEditor();
    const added = editorReducer(state, addExperienceAction());
    expect(added.draft.experiences).toHaveLength(2);
    const fresh = added.draft.experiences[1];
    expect(fresh).toMatchObject({
      role: '',
      company: '',
      location: '',
      startMonth: '',
      endMonth: '',
      current: false,
      highlights: '',
    });
    expect(fresh.id).toMatch(/^exp-/);
    expect(new Set(added.draft.experiences.map((item) => item.id)).size).toBe(2);

    const full: CvState = {
      ...state.draft,
      experiences: Array.from({ length: MAX_EXPERIENCES }, (_, index) => ({
        ...state.draft.experiences[0],
        id: `exp-${index + 1}`,
        role: `Posisi ${index + 1}`,
      })),
    };
    const atLimit = createEditorState(full);
    expect(editorReducer(atLimit, addExperienceAction()).draft).toBe(atLimit.draft);
  });

  it('remove-experience menghapus entri; entri terakhir diganti entri kosong baru', () => {
    const sample = sampleEditor();
    const firstId = sample.draft.experiences[0].id;
    const remained = editorReducer(sample, removeExperienceAction(sample.draft, firstId));
    expect(remained.draft.experiences).toHaveLength(1);
    expect(remained.draft.experiences[0].role).toBe('Web Developer');

    const lastId = remained.draft.experiences[0].id;
    const replaced = editorReducer(remained, removeExperienceAction(remained.draft, lastId));
    expect(replaced.draft.experiences).toHaveLength(1);
    expect(replaced.draft.experiences[0].id).not.toBe(lastId);
    expect(replaced.draft.experiences[0]).toMatchObject({
      role: '',
      company: '',
      startMonth: '',
      endMonth: '',
      current: false,
      highlights: '',
    });

    const unknown = editorReducer(sample, removeExperienceAction(sample.draft, 'tidak-ada'));
    expect(unknown.draft).toBe(sample.draft);
    expect(unknown.undo).toBeNull();
  });

  it('action creator removeExperience menyiapkan pengganti hanya saat tersisa satu entri', () => {
    const sample = sampleEditor();
    const withTwo = removeExperienceAction(sample.draft, sample.draft.experiences[0].id);
    expect(withTwo.type).toBe('cv/remove-experience');
    if (withTwo.type !== 'cv/remove-experience') throw new Error('aksi tak terduga');
    expect(withTwo.replacement).toBeNull();

    const withOne: CvState = { ...sample.draft, experiences: [sample.draft.experiences[0]] };
    const last = removeExperienceAction(withOne, withOne.experiences[0].id);
    if (last.type !== 'cv/remove-experience') throw new Error('aksi tak terduga');
    expect(last.replacement).not.toBeNull();
    expect(last.replacement?.role).toBe('');
    expect(last.replacement?.id).not.toBe(withOne.experiences[0].id);
  });
});

describe('editorReducer CV — pendidikan', () => {
  it('set-education-field memperbarui teks & membatasi panjang; id asing diabaikan', () => {
    const state = emptyEditor();
    const id = educationId(state);
    let next = editorReducer(state, setEducationFieldAction(id, 'degree', 'S1 Teknik Informatika'));
    next = editorReducer(next, setEducationFieldAction(id, 'school', 'Universitas Uji'));
    next = editorReducer(next, setEducationFieldAction(id, 'location', 'Bandung'));
    next = editorReducer(next, setEducationFieldAction(id, 'grade', '  IPK 3,74/4,00  '));
    next = editorReducer(
      next,
      setEducationFieldAction(id, 'description', 'Fokus rekayasa perangkat lunak.'),
    );
    expect(next.draft.educations[0]).toMatchObject({
      degree: 'S1 Teknik Informatika',
      school: 'Universitas Uji',
      location: 'Bandung',
      grade: 'IPK 3,74/4,00',
      description: 'Fokus rekayasa perangkat lunak.',
    });

    expect(
      editorReducer(state, setEducationFieldAction(id, 'degree', 'd'.repeat(300))).draft
        .educations[0].degree,
    ).toHaveLength(MAX_DEGREE);
    expect(
      editorReducer(state, setEducationFieldAction(id, 'school', 's'.repeat(300))).draft
        .educations[0].school,
    ).toHaveLength(MAX_SCHOOL);
    expect(
      editorReducer(state, setEducationFieldAction(id, 'location', 'l'.repeat(300))).draft
        .educations[0].location,
    ).toHaveLength(MAX_LOCATION);
    expect(
      editorReducer(state, setEducationFieldAction(id, 'grade', 'g'.repeat(300))).draft.educations[0]
        .grade,
    ).toHaveLength(MAX_EDUCATION_GRADE);
    expect(
      editorReducer(state, setEducationFieldAction(id, 'description', 'x'.repeat(1000))).draft
        .educations[0].description,
    ).toHaveLength(MAX_EDUCATION_DESCRIPTION);

    expect(editorReducer(state, setEducationFieldAction('tidak-ada', 'degree', 'X')).draft).toBe(
      state.draft,
    );
  });

  it('bulan pendidikan divalidasi dan "Masih menempuh" menonaktifkan bulan selesai', () => {
    const state = emptyEditor();
    const id = educationId(state);
    let next = editorReducer(state, setEducationFieldAction(id, 'startMonth', '2019-09'));
    next = editorReducer(next, setEducationFieldAction(id, 'endMonth', '2023-06'));
    expect(next.draft.educations[0]).toMatchObject({
      startMonth: '2019-09',
      endMonth: '2023-06',
    });

    next = editorReducer(next, setEducationFieldAction(id, 'current', true));
    expect(next.draft.educations[0].current).toBe(true);
    expect(next.draft.educations[0].endMonth).toBe('');
    const ignored = editorReducer(next, setEducationFieldAction(id, 'endMonth', '2024-01'));
    expect(ignored.draft).toBe(next.draft);

    const off = editorReducer(next, setEducationFieldAction(id, 'current', false));
    expect(off.draft.educations[0].current).toBe(false);
    expect(off.draft.educations[0].endMonth).toBe('');
    expect(
      editorReducer(off, setEducationFieldAction(id, 'endMonth', '2023-13')).draft.educations[0]
        .endMonth,
    ).toBe('');
    expect(
      editorReducer(off, setEducationFieldAction(id, 'startMonth', 'bukan')).draft.educations[0]
        .startMonth,
    ).toBe('');
  });

  it('grade pendidikan: edit nyata mematikan sampleMode; nilai sama setelah trim bukan edit', () => {
    const sample = sampleEditor();
    const id = sample.draft.educations[0].id;
    const edited = editorReducer(sample, setEducationFieldAction(id, 'grade', '  IPK 3,80/4,00  '));
    expect(edited.draft.sampleMode).toBe(false);
    expect(edited.draft.educations[0].grade).toBe('IPK 3,80/4,00');

    const noop = editorReducer(edited, setEducationFieldAction(id, 'grade', 'IPK 3,80/4,00'));
    expect(noop.draft).toBe(edited.draft);
    expect(noop.undo).toBeNull();
  });

  it('add-education & remove-education menghormati batas dan mengganti entri terakhir', () => {
    const state = emptyEditor();
    const added = editorReducer(state, addEducationAction());
    expect(added.draft.educations).toHaveLength(2);
    expect(added.draft.educations[1].id).toMatch(/^edu-/);
    expect(added.draft.educations[1].grade).toBe('');

    const full: CvState = {
      ...state.draft,
      educations: Array.from({ length: MAX_EDUCATIONS }, (_, index) => ({
        ...state.draft.educations[0],
        id: `edu-${index + 1}`,
        degree: `Gelar ${index + 1}`,
      })),
    };
    const atLimit = createEditorState(full);
    expect(editorReducer(atLimit, addEducationAction()).draft).toBe(atLimit.draft);

    const sample = sampleEditor();
    const firstId = sample.draft.educations[0].id;
    const replaced = editorReducer(sample, removeEducationAction(sample.draft, firstId));
    expect(replaced.draft.educations).toHaveLength(1);
    expect(replaced.draft.educations[0].id).not.toBe(firstId);
    expect(replaced.draft.educations[0].degree).toBe('');

    const unknown = editorReducer(sample, removeEducationAction(sample.draft, 'tidak-ada'));
    expect(unknown.draft).toBe(sample.draft);

    const withTwo = addEducationAction();
    expect(withTwo.type).toBe('cv/add-education');
    const twoEducations = editorReducer(sampleEditor(), addEducationAction());
    expect(twoEducations.draft.educations).toHaveLength(2);
    const prepared = removeEducationAction(twoEducations.draft, twoEducations.draft.educations[0].id);
    if (prepared.type !== 'cv/remove-education') throw new Error('aksi tak terduga');
    expect(prepared.replacement).toBeNull();
  });
});

describe('editorReducer CV — daftar keahlian, bahasa & sertifikasi', () => {
  it('set-list mem-parsing satu entri per baris untuk tiap daftar', () => {
    let state = emptyEditor();
    state = editorReducer(state, setListAction('skills', 'React\n\n TypeScript \nNext.js'));
    state = editorReducer(state, setListAction('languages', 'Indonesia — Native\nInggris — Profesional'));
    state = editorReducer(state, setListAction('certifications', 'Sertifikat Uji (2023)'));
    expect(state.draft.skills).toEqual(['React', 'TypeScript', 'Next.js']);
    expect(state.draft.languages).toEqual(['Indonesia — Native', 'Inggris — Profesional']);
    expect(state.draft.certifications).toEqual(['Sertifikat Uji (2023)']);

    // Daftar boleh dikosongkan lagi.
    const emptied = editorReducer(state, setListAction('skills', '   \n\n'));
    expect(emptied.draft.skills).toEqual([]);
    expect(emptied.draft.languages).toEqual(['Indonesia — Native', 'Inggris — Profesional']);
  });

  it('set-list membatasi jumlah entri & panjang tiap entri', () => {
    const state = emptyEditor();
    const many = Array.from({ length: 45 }, (_, index) => `Skill ${index + 1}`).join('\n');
    const capped = editorReducer(state, setListAction('skills', many));
    expect(capped.draft.skills).toHaveLength(MAX_LINE_ITEMS);
    expect(capped.draft.skills[0]).toBe('Skill 1');

    const long = editorReducer(state, setListAction('skills', 'x'.repeat(300)));
    expect(long.draft.skills[0]).toHaveLength(MAX_LINE_ITEM);
  });

  it('set-list dengan isi yang sama bukan edit: draft tidak berubah', () => {
    let state = emptyEditor();
    state = editorReducer(state, setListAction('skills', 'React\nTypeScript'));
    const sameText = editorReducer(state, setListAction('skills', ' React \nTypeScript\n'));
    expect(sameText.draft).toBe(state.draft);
    expect(sameText.undo).toBeNull();
  });
});

describe('editorReducer CV — mulai baru, muat contoh, undo', () => {
  it('mulai baru mengosongkan formulir (tanpa nomor), sampleMode false, dan bisa di-undo', () => {
    const sample = sampleEditor();
    const edited = editorReducer(sample, setFieldAction('fullName', 'Raka Uji'));
    expect(edited.draft.sampleMode).toBe(false);

    const action = createStartNewAction();
    expect(action.type).toBe('cv/start-new');
    if (action.type !== 'cv/start-new') throw new Error('aksi tak terduga');
    expect(action.message).toBe('Formulir CV kosong siap diisi.');
    expect(action.next.sampleMode).toBe(false);
    expect(action.next.personal).toEqual({
      fullName: '',
      headline: '',
      email: '',
      phone: '',
      location: '',
      website: '',
      summary: '',
    });
    expect(action.next.experiences).toHaveLength(1);
    expect(action.next.experiences[0].role).toBe('');
    expect(action.next.educations).toHaveLength(1);
    expect(action.next.educations[0].degree).toBe('');
    expect(action.next.skills).toEqual([]);
    expect(action.next.languages).toEqual([]);
    expect(action.next.certifications).toEqual([]);

    let next = editorReducer(edited, action);
    expect(next.draft).toBe(action.next);
    expect(next.undo?.snapshot).toBe(edited.draft);
    expect(next.undo?.message).toBe('Formulir CV kosong siap diisi.');

    // Edit setelah mulai baru membatalkan undo.
    const typed = editorReducer(next, setFieldAction('fullName', 'Nama Baru'));
    expect(typed.undo).toBeNull();

    next = editorReducer(editorReducer(edited, action), undoAction());
    expect(next.draft).toBe(edited.draft);
    expect(next.draft.personal.fullName).toBe('Raka Uji');
    expect(next.draft.sampleMode).toBe(false);
    expect(next.undo).toBeNull();
  });

  it('mulai baru dari contoh mengosongkan form; undo mengembalikan contoh', () => {
    const sample = sampleEditor();
    const action = createStartNewAction();
    if (action.type !== 'cv/start-new') throw new Error('aksi tak terduga');
    const started = editorReducer(sample, action);
    expect(started.draft.sampleMode).toBe(false);
    expect(started.draft.personal.fullName).toBe('');
    expect(started.draft.experiences).toHaveLength(1);
    expect(started.draft.experiences[0].role).toBe('');

    const undone = editorReducer(started, undoAction());
    expect(undone.draft).toBe(sample.draft);
    expect(undone.draft.sampleMode).toBe(true);
    expect(undone.draft.personal.fullName).toBe('Raka Pratama');
  });

  it('muat contoh menghasilkan data contoh lengkap dan dapat di-undo', () => {
    const base = emptyEditor();
    const action = createLoadSampleAction();
    if (action.type !== 'cv/load-sample') throw new Error('aksi tak terduga');
    expect(action.message).toBe('Contoh CV dimuat.');
    let state = editorReducer(base, action);
    expect(state.draft).toBe(action.next);
    expect(state.draft.sampleMode).toBe(true);
    expect(state.draft.personal.fullName).toBe('Raka Pratama');
    expect(state.draft.experiences).toHaveLength(2);
    expect(state.draft.educations).toHaveLength(1);
    expect(state.draft.skills.length).toBeGreaterThan(0);
    expect(state.undo).not.toBeNull();

    state = editorReducer(state, undoAction());
    expect(state.draft).toBe(base.draft);
    expect(state.draft.personal.fullName).toBe('');
    expect(state.undo).toBeNull();
  });

  it('hydrate mengganti draft dan menghapus undo', () => {
    const sample = sampleEditor();
    const started = editorReducer(sample, createStartNewAction());
    expect(started.undo).not.toBeNull();
    const fresh = createEmptyState();
    const hydrated = editorReducer(started, hydrateAction(fresh));
    expect(hydrated.draft).toBe(fresh);
    expect(hydrated.undo).toBeNull();
  });

  it('undo & dismiss aman saat tidak ada undo; dismiss membersihkan undo tanpa mengubah draft', () => {
    const state = emptyEditor();
    expect(editorReducer(state, undoAction())).toBe(state);
    expect(editorReducer(state, dismissUndoAction())).toBe(state);

    const loaded = editorReducer(state, createLoadSampleAction());
    expect(loaded.undo).not.toBeNull();
    const dismissed = editorReducer(loaded, dismissUndoAction());
    expect(dismissed.undo).toBeNull();
    expect(dismissed.draft).toBe(loaded.draft);
  });

  it('edit yang tidak mengubah nilai tetap membersihkan undo tanpa mengubah draft', () => {
    const base = emptyEditor();
    const loaded = editorReducer(base, createLoadSampleAction());
    const same = editorReducer(loaded, setFieldAction('fullName', loaded.draft.personal.fullName));
    expect(same.draft).toBe(loaded.draft);
    expect(same.undo).toBeNull();
  });
});

describe('editorReducer CV — regresi sampleMode & no-op', () => {
  it('regresi: contoh → edit → sampleMode false (banner hilang) → mulai baru kosong → undo memulihkan draf', () => {
    const sample = sampleEditor();
    expect(sample.draft.sampleMode).toBe(true);

    const edited = editorReducer(sample, setFieldAction('fullName', 'Raka QA'));
    // Banner "Ini contoh data" digambar dari sampleMode, jadi false berarti hilang.
    expect(edited.draft.sampleMode).toBe(false);
    expect(edited.draft.personal.fullName).toBe('Raka QA');

    const started = editorReducer(edited, createStartNewAction());
    expect(started.draft.sampleMode).toBe(false);
    expect(started.draft.personal.fullName).toBe('');
    expect(started.draft.experiences).toHaveLength(1);
    expect(started.draft.experiences[0].role).toBe('');
    expect(started.undo).not.toBeNull();

    const undone = editorReducer(started, undoAction());
    expect(undone.draft).toBe(edited.draft);
    expect(undone.draft.personal.fullName).toBe('Raka QA');
    expect(undone.draft.sampleMode).toBe(false);
    expect(undone.undo).toBeNull();
  });

  it('setiap jenis edit nyata dari contoh menetapkan sampleMode false', () => {
    const sample = sampleEditor();
    const expId = experienceId(sample);
    const eduId = educationId(sample);
    const edited = [
      ['fullName', editorReducer(sample, setFieldAction('fullName', 'Uji'))],
      ['summary', editorReducer(sample, setFieldAction('summary', 'Uji'))],
      ['experience role', editorReducer(sample, setExperienceFieldAction(expId, 'role', 'Uji'))],
      [
        'experience month',
        editorReducer(sample, setExperienceFieldAction(expId, 'startMonth', '2024-01')),
      ],
      [
        'experience current',
        editorReducer(sample, setExperienceFieldAction(expId, 'current', false)),
      ],
      ['add experience', editorReducer(sample, addExperienceAction())],
      [
        'remove experience',
        editorReducer(sample, removeExperienceAction(sample.draft, expId)),
      ],
      ['education degree', editorReducer(sample, setEducationFieldAction(eduId, 'degree', 'Uji'))],
      ['add education', editorReducer(sample, addEducationAction())],
      ['remove education', editorReducer(sample, removeEducationAction(sample.draft, eduId))],
      ['skills', editorReducer(sample, setListAction('skills', 'Rust'))],
      ['languages', editorReducer(sample, setListAction('languages', 'Jepang'))],
      ['certifications', editorReducer(sample, setListAction('certifications', 'Sertifikat'))],
    ] as const;
    for (const [label, next] of edited) {
      expect(next.draft.sampleMode, label).toBe(false);
    }
  });

  it('edit yang tidak mengubah nilai bukan edit nyata: contoh tetap contoh & draft identik', () => {
    const sample = sampleEditor();
    const expId = experienceId(sample);
    const eduId = educationId(sample);
    const noops = [
      ['fullName sama', editorReducer(sample, setFieldAction('fullName', sample.draft.personal.fullName))],
      [
        'role sama',
        editorReducer(sample, setExperienceFieldAction(expId, 'role', sample.draft.experiences[0].role)),
      ],
      [
        'degree sama',
        editorReducer(sample, setEducationFieldAction(eduId, 'degree', sample.draft.educations[0].degree)),
      ],
      ['skill sama', editorReducer(sample, setListAction('skills', sample.draft.skills.join('\n')))],
      // Input selesai nonaktif pada entri "Masih bekerja": nilai yang tetap dikirim diabaikan.
      ['endMonth saat current', editorReducer(sample, setExperienceFieldAction(expId, 'endMonth', '2024-01'))],
      ['id asing', editorReducer(sample, setExperienceFieldAction('tidak-ada', 'role', 'X'))],
      ['hapus id asing', editorReducer(sample, removeExperienceAction(sample.draft, 'tidak-ada'))],
      ['current sama', editorReducer(sample, setExperienceFieldAction(expId, 'current', true))],
    ] as const;
    for (const [label, next] of noops) {
      expect(next.draft, label).toBe(sample.draft);
      expect(next.draft.sampleMode, label).toBe(true);
      expect(next.undo, label).toBeNull();
    }
  });
});
