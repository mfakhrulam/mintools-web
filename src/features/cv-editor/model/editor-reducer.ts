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
  MAX_LINE_ITEMS,
  MAX_LOCATION,
  MAX_PHONE,
  MAX_ROLE,
  MAX_SCHOOL,
  MAX_SUMMARY,
  MAX_WEBSITE,
  createEmptyState,
  createSampleState,
  isValidYearMonth,
  newEducation,
  newExperience,
  parseLineList,
  type CvEducation,
  type CvExperience,
  type CvLineList,
  type CvPersonal,
  type CvState,
} from '@/entities/cv';

/** Field data diri yang bisa diedit lewat form. */
export type PersonalField = keyof CvPersonal;

export type ExperienceField =
  | 'role'
  | 'company'
  | 'location'
  | 'startMonth'
  | 'endMonth'
  | 'current'
  | 'highlights';

export type EducationField =
  | 'degree'
  | 'school'
  | 'location'
  | 'grade'
  | 'startMonth'
  | 'endMonth'
  | 'current'
  | 'description';

/** Daftar satu-entri-per-baris yang diedit lewat textarea. */
export type ListField = CvLineList;

export interface UndoState {
  snapshot: CvState;
  message: string;
}

export interface EditorState {
  draft: CvState;
  undo: UndoState | null;
}

export type EditorAction =
  | { type: 'cv/hydrate'; cv: CvState }
  | { type: 'cv/set-field'; path: PersonalField; value: string }
  | { type: 'cv/set-experience-field'; id: string; field: ExperienceField; value: string | boolean }
  | { type: 'cv/set-education-field'; id: string; field: EducationField; value: string | boolean }
  | { type: 'cv/add-experience'; item: CvExperience }
  | { type: 'cv/remove-experience'; id: string; replacement: CvExperience | null }
  | { type: 'cv/add-education'; item: CvEducation }
  | { type: 'cv/remove-education'; id: string; replacement: CvEducation | null }
  | { type: 'cv/set-list'; list: ListField; text: string }
  | { type: 'cv/start-new'; next: CvState; message: string }
  | { type: 'cv/load-sample'; next: CvState; message: string }
  | { type: 'cv/undo' }
  | { type: 'cv/dismiss-undo' };

export function createEditorState(initial: CvState): EditorState {
  return { draft: initial, undo: null };
}

/* ------------------------------ action creators ------------------------------ */

export function hydrateAction(cv: CvState): EditorAction {
  return { type: 'cv/hydrate', cv };
}

export function setFieldAction(path: PersonalField, value: string): EditorAction {
  return { type: 'cv/set-field', path, value };
}

export function setExperienceFieldAction(
  id: string,
  field: ExperienceField,
  value: string | boolean,
): EditorAction {
  return { type: 'cv/set-experience-field', id, field, value };
}

export function setEducationFieldAction(
  id: string,
  field: EducationField,
  value: string | boolean,
): EditorAction {
  return { type: 'cv/set-education-field', id, field, value };
}

export function addExperienceAction(item: CvExperience = newExperience()): EditorAction {
  return { type: 'cv/add-experience', item };
}

/** Saat hanya tersisa satu entri, penghapusan menggantinya dengan entri kosong baru. */
export function removeExperienceAction(draft: CvState, id: string): EditorAction {
  const replacement = draft.experiences.length <= 1 ? newExperience() : null;
  return { type: 'cv/remove-experience', id, replacement };
}

export function addEducationAction(item: CvEducation = newEducation()): EditorAction {
  return { type: 'cv/add-education', item };
}

export function removeEducationAction(draft: CvState, id: string): EditorAction {
  const replacement = draft.educations.length <= 1 ? newEducation() : null;
  return { type: 'cv/remove-education', id, replacement };
}

export function setListAction(list: ListField, text: string): EditorAction {
  return { type: 'cv/set-list', list, text };
}

/**
 * "Mulai baru": kosongkan formulir (CV tidak bernomor) dan selalu bisa di-undo.
 */
export function createStartNewAction(): EditorAction {
  return {
    type: 'cv/start-new',
    next: createEmptyState(),
    message: 'Formulir CV kosong siap diisi.',
  };
}

export function createLoadSampleAction(): EditorAction {
  return {
    type: 'cv/load-sample',
    next: createSampleState(),
    message: 'Contoh CV dimuat.',
  };
}

export function undoAction(): EditorAction {
  return { type: 'cv/undo' };
}

export function dismissUndoAction(): EditorAction {
  return { type: 'cv/dismiss-undo' };
}

/* --------------------------------- helpers --------------------------------- */

function limited(value: string | number | boolean, maxLength: number): string {
  return typeof value === 'string' ? value.slice(0, maxLength) : '';
}

/** Contoh data bukan lagi "contoh" begitu pengguna mengedit draf. */
function markSampleEdited<T extends { sampleMode: boolean }>(draft: T, previous: T): T {
  if (!draft.sampleMode || draft === previous) return draft;
  return { ...draft, sampleMode: false };
}

const PERSONAL_LIMITS: Record<PersonalField, number> = {
  fullName: MAX_FULL_NAME,
  headline: MAX_HEADLINE,
  email: MAX_EMAIL,
  phone: MAX_PHONE,
  location: MAX_LOCATION,
  website: MAX_WEBSITE,
  summary: MAX_SUMMARY,
};

function setPersonalField(draft: CvState, path: PersonalField, value: string): CvState {
  const maxLength = PERSONAL_LIMITS[path];
  if (maxLength === undefined) return draft;
  const next = limited(value, maxLength);
  if (draft.personal[path] === next) return draft;
  return { ...draft, personal: { ...draft.personal, [path]: next } };
}

function setExperienceField(
  draft: CvState,
  id: string,
  field: ExperienceField,
  value: string | boolean,
): CvState {
  const item = draft.experiences.find((candidate) => candidate.id === id);
  if (!item) return draft;

  let nextItem: CvExperience;
  switch (field) {
    case 'role': {
      const role = limited(value, MAX_ROLE);
      nextItem = item.role === role ? item : { ...item, role };
      break;
    }
    case 'company': {
      const company = limited(value, MAX_COMPANY);
      nextItem = item.company === company ? item : { ...item, company };
      break;
    }
    case 'location': {
      const location = limited(value, MAX_LOCATION);
      nextItem = item.location === location ? item : { ...item, location };
      break;
    }
    case 'startMonth': {
      const startMonth = typeof value === 'string' && isValidYearMonth(value) ? value : '';
      nextItem = item.startMonth === startMonth ? item : { ...item, startMonth };
      break;
    }
    case 'endMonth': {
      // Input selesai nonaktif saat "Masih bekerja"; nilai yang tetap dikirim diabaikan.
      if (item.current) return draft;
      const endMonth = typeof value === 'string' && isValidYearMonth(value) ? value : '';
      nextItem = item.endMonth === endMonth ? item : { ...item, endMonth };
      break;
    }
    case 'highlights': {
      const highlights = limited(value, MAX_HIGHLIGHTS);
      nextItem = item.highlights === highlights ? item : { ...item, highlights };
      break;
    }
    case 'current': {
      const current = value === true;
      if (item.current === current) return draft;
      nextItem = { ...item, current, endMonth: current ? '' : item.endMonth };
      break;
    }
    default:
      return draft;
  }
  if (nextItem === item) return draft;
  return {
    ...draft,
    experiences: draft.experiences.map((candidate) => (candidate.id === id ? nextItem : candidate)),
  };
}

function setEducationField(
  draft: CvState,
  id: string,
  field: EducationField,
  value: string | boolean,
): CvState {
  const item = draft.educations.find((candidate) => candidate.id === id);
  if (!item) return draft;

  let nextItem: CvEducation;
  switch (field) {
    case 'degree': {
      const degree = limited(value, MAX_DEGREE);
      nextItem = item.degree === degree ? item : { ...item, degree };
      break;
    }
    case 'school': {
      const school = limited(value, MAX_SCHOOL);
      nextItem = item.school === school ? item : { ...item, school };
      break;
    }
    case 'location': {
      const location = limited(value, MAX_LOCATION);
      nextItem = item.location === location ? item : { ...item, location };
      break;
    }
    case 'grade': {
      const grade = limited(value, MAX_EDUCATION_GRADE).trim();
      nextItem = item.grade === grade ? item : { ...item, grade };
      break;
    }
    case 'startMonth': {
      const startMonth = typeof value === 'string' && isValidYearMonth(value) ? value : '';
      nextItem = item.startMonth === startMonth ? item : { ...item, startMonth };
      break;
    }
    case 'endMonth': {
      if (item.current) return draft;
      const endMonth = typeof value === 'string' && isValidYearMonth(value) ? value : '';
      nextItem = item.endMonth === endMonth ? item : { ...item, endMonth };
      break;
    }
    case 'description': {
      const description = limited(value, MAX_EDUCATION_DESCRIPTION);
      nextItem = item.description === description ? item : { ...item, description };
      break;
    }
    case 'current': {
      const current = value === true;
      if (item.current === current) return draft;
      nextItem = { ...item, current, endMonth: current ? '' : item.endMonth };
      break;
    }
    default:
      return draft;
  }
  if (nextItem === item) return draft;
  return {
    ...draft,
    educations: draft.educations.map((candidate) => (candidate.id === id ? nextItem : candidate)),
  };
}

function sameList(current: readonly string[], next: readonly string[]): boolean {
  return current.length === next.length && current.every((entry, index) => entry === next[index]);
}

function setListField(draft: CvState, list: ListField, text: string): CvState {
  const items = parseLineList(text, MAX_LINE_ITEMS);
  if (sameList(draft[list], items)) return draft;
  return { ...draft, [list]: items };
}

/* --------------------------------- reducer --------------------------------- */

/**
 * Reducer murni untuk editor CV. ID/state baru dibuat di action creator atau
 * diterima lewat action, sehingga reducer mudah diuji dan deterministik.
 * Setiap edit yang benar-benar mengubah draf mematikan `sampleMode` dan
 * membatalkan undo "Mulai baru"/"Muat contoh"; edit tanpa perubahan tidak
 * dianggap edit.
 */
export function editorReducer(state: EditorState, action: EditorAction): EditorState {
  switch (action.type) {
    case 'cv/hydrate':
      return { draft: action.cv, undo: null };
    case 'cv/undo':
      return state.undo ? { draft: state.undo.snapshot, undo: null } : state;
    case 'cv/dismiss-undo':
      return state.undo ? { ...state, undo: null } : state;
    case 'cv/set-field': {
      const draft = setPersonalField(state.draft, action.path, action.value);
      const next = markSampleEdited(draft, state.draft);
      if (next === state.draft && state.undo === null) return state;
      return { draft: next, undo: null };
    }
    case 'cv/set-experience-field': {
      const draft = setExperienceField(state.draft, action.id, action.field, action.value);
      const next = markSampleEdited(draft, state.draft);
      if (next === state.draft && state.undo === null) return state;
      return { draft: next, undo: null };
    }
    case 'cv/set-education-field': {
      const draft = setEducationField(state.draft, action.id, action.field, action.value);
      const next = markSampleEdited(draft, state.draft);
      if (next === state.draft && state.undo === null) return state;
      return { draft: next, undo: null };
    }
    case 'cv/add-experience': {
      if (state.draft.experiences.length >= MAX_EXPERIENCES) return state;
      const draft = { ...state.draft, experiences: [...state.draft.experiences, action.item] };
      return { draft: markSampleEdited(draft, state.draft), undo: null };
    }
    case 'cv/remove-experience': {
      if (!state.draft.experiences.some((item) => item.id === action.id)) return state;
      const nextItems =
        state.draft.experiences.length <= 1
          ? [action.replacement ?? newExperience()]
          : state.draft.experiences.filter((item) => item.id !== action.id);
      const draft = { ...state.draft, experiences: nextItems };
      return { draft: markSampleEdited(draft, state.draft), undo: null };
    }
    case 'cv/add-education': {
      if (state.draft.educations.length >= MAX_EDUCATIONS) return state;
      const draft = { ...state.draft, educations: [...state.draft.educations, action.item] };
      return { draft: markSampleEdited(draft, state.draft), undo: null };
    }
    case 'cv/remove-education': {
      if (!state.draft.educations.some((item) => item.id === action.id)) return state;
      const nextItems =
        state.draft.educations.length <= 1
          ? [action.replacement ?? newEducation()]
          : state.draft.educations.filter((item) => item.id !== action.id);
      const draft = { ...state.draft, educations: nextItems };
      return { draft: markSampleEdited(draft, state.draft), undo: null };
    }
    case 'cv/set-list': {
      const draft = setListField(state.draft, action.list, action.text);
      const next = markSampleEdited(draft, state.draft);
      if (next === state.draft && state.undo === null) return state;
      return { draft: next, undo: null };
    }
    case 'cv/start-new':
    case 'cv/load-sample':
      return {
        draft: action.next,
        undo: { snapshot: state.draft, message: action.message },
      };
    default:
      return state;
  }
}
