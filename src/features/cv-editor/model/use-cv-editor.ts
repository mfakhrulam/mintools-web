'use client';

import { useEffect, useReducer, useRef, useState, useSyncExternalStore } from 'react';
import type { CvState } from '@/entities/cv';
import {
  addEducationAction,
  addExperienceAction,
  createEditorState,
  createLoadSampleAction,
  createStartNewAction,
  dismissUndoAction,
  editorReducer,
  removeEducationAction,
  removeExperienceAction,
  setEducationFieldAction,
  setExperienceFieldAction,
  setFieldAction,
  setListAction,
  undoAction,
  type EducationField,
  type EditorState,
  type ExperienceField,
  type ListField,
  type PersonalField,
  type UndoState,
} from './editor-reducer';
import { loadInitialDraft, writeDraft, type StorageLike } from './draft-storage';
import { printCv } from './print-cv';

export type SaveStatus = 'saved' | 'saving' | 'error';

const SAVE_DELAY_MS = 350;
const UNDO_TOAST_MS = 8_000;

export interface CvEditorActions {
  setField: (path: PersonalField, value: string) => void;
  setExperienceField: (id: string, field: ExperienceField, value: string | boolean) => void;
  setEducationField: (id: string, field: EducationField, value: string | boolean) => void;
  addExperience: () => void;
  removeExperience: (id: string) => void;
  addEducation: () => void;
  removeEducation: (id: string) => void;
  setList: (list: ListField, text: string) => void;
  startNew: () => void;
  loadSample: () => void;
  undoNew: () => void;
  dismissToast: () => void;
  downloadPdf: () => void;
}

export interface CvEditorController {
  cv: CvState;
  hydrated: boolean;
  saveStatus: SaveStatus;
  undo: UndoState | null;
  toastMessage: string | null;
  toastActionLabel: string | undefined;
  toastDuration: number;
  actions: CvEditorActions;
}

function getBrowserStorage(): StorageLike | null {
  if (typeof window === 'undefined') return null;
  try {
    const storage = window.localStorage;
    // Probe baca: storage bisa ada tetapi diblokir (mis. mode privat ketat).
    storage.getItem('mintools.cv.__probe__');
    return storage;
  } catch {
    return null;
  }
}

interface BootState {
  storage: StorageLike | null;
  state: CvState;
}

function bootEditor(): BootState {
  const storage = getBrowserStorage();
  return { storage, state: loadInitialDraft(storage).state };
}

/*
 * Deteksi "sudah di klien" tanpa setState di dalam effect: server dan render
 * hidrasi memakai snapshot false (placeholder), lalu React beralih ke snapshot
 * true setelah hidrasi selesai.
 */
const subscribeToClient = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

/**
 * Satu-satunya tempat state CV hidup di klien:
 * inisialisasi dari localStorage → reducer → auto-save (debounce 350ms) +
 * flush saat halaman ditinggalkan. Tidak ada request jaringan.
 */
export function useCvEditor(): CvEditorController {
  const isClient = useSyncExternalStore(subscribeToClient, getClientSnapshot, getServerSnapshot);
  const [boot] = useState<BootState>(bootEditor);
  const [editor, dispatch] = useReducer(
    editorReducer,
    boot,
    (initial): EditorState => createEditorState(initial.state),
  );
  const hydrated = isClient;
  const [saveStatus, setSaveStatus] = useState<SaveStatus>(boot.storage ? 'saved' : 'error');
  const [notice, setNotice] = useState<string | null>(null);

  const storageRef = useRef<StorageLike | null>(boot.storage);
  const draftRef = useRef(editor.draft);
  const lastSavedRef = useRef<string | null>(JSON.stringify(boot.state));
  const dirtyRef = useRef(false);

  // 1) Auto-save: hanya bila isi berubah dari yang terakhir tersimpan.
  useEffect(() => {
    draftRef.current = editor.draft;
    if (!isClient) return;
    const serialized = JSON.stringify(editor.draft);
    const storage = storageRef.current;
    if (serialized === lastSavedRef.current) {
      dirtyRef.current = false;
      setSaveStatus(storage ? 'saved' : 'error');
      return;
    }
    dirtyRef.current = true;
    setSaveStatus('saving');
    const timer = window.setTimeout(() => {
      const ok = writeDraft(storage, editor.draft);
      if (ok) {
        lastSavedRef.current = serialized;
        dirtyRef.current = false;
        setSaveStatus('saved');
      } else {
        dirtyRef.current = false;
        setSaveStatus('error');
      }
    }, SAVE_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [editor.draft, isClient]);

  // 2) Flush draf yang belum sempat tersimpan saat tab disembunyikan/ditutup.
  useEffect(() => {
    if (!isClient) return;
    const flush = () => {
      if (!dirtyRef.current) return;
      const current = draftRef.current;
      if (writeDraft(storageRef.current, current)) {
        lastSavedRef.current = JSON.stringify(current);
        dirtyRef.current = false;
      }
    };
    const onVisibilityChange = () => {
      if (document.visibilityState === 'hidden') flush();
    };
    window.addEventListener('pagehide', flush);
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      window.removeEventListener('pagehide', flush);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      flush();
    };
  }, [isClient]);

  const setField: CvEditorActions['setField'] = (path, value) =>
    dispatch(setFieldAction(path, value));

  const setExperienceField: CvEditorActions['setExperienceField'] = (id, field, value) =>
    dispatch(setExperienceFieldAction(id, field, value));

  const setEducationField: CvEditorActions['setEducationField'] = (id, field, value) =>
    dispatch(setEducationFieldAction(id, field, value));

  const addExperience = () => dispatch(addExperienceAction());

  const removeExperience = (id: string) =>
    dispatch(removeExperienceAction(editor.draft, id));

  const addEducation = () => dispatch(addEducationAction());

  const removeEducation = (id: string) => dispatch(removeEducationAction(editor.draft, id));

  const setList: CvEditorActions['setList'] = (list, text) => dispatch(setListAction(list, text));

  const startNew = () => {
    setNotice(null);
    dispatch(createStartNewAction());
  };

  const loadSample = () => {
    setNotice(null);
    dispatch(createLoadSampleAction());
  };

  const undoNew = () => {
    if (!editor.undo) return;
    dispatch(undoAction());
    setNotice('Kembali ke CV sebelumnya.');
  };

  const dismissToast = () => {
    if (editor.undo) dispatch(dismissUndoAction());
    else setNotice(null);
  };

  const downloadPdf = () => printCv(editor.draft);

  const undo = editor.undo;
  const toastMessage = undo ? undo.message : notice;

  return {
    cv: editor.draft,
    hydrated,
    saveStatus,
    undo,
    toastMessage,
    toastActionLabel: undo ? 'Urungkan' : undefined,
    toastDuration: undo ? UNDO_TOAST_MS : 3400,
    actions: {
      setField,
      setExperienceField,
      setEducationField,
      addExperience,
      removeExperience,
      addEducation,
      removeEducation,
      setList,
      startNew,
      loadSample,
      undoNew,
      dismissToast,
      downloadPdf,
    },
  };
}
