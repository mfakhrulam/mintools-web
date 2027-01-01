'use client';

import { useEffect, useMemo, useReducer, useRef, useState, useSyncExternalStore } from 'react';
import {
  MAX_ITEMS,
  calcTotals,
  newItem,
  type QuotationState,
  type QuotationTotals,
} from '@/entities/quotation';
import {
  addItemAction,
  applyTaxPresetAction,
  createEditorState,
  createLoadSampleAction,
  createStartNewAction,
  dismissUndoAction,
  editorReducer,
  fillDefaultNumberAction,
  fillDefaultTaxLabelAction,
  removeItemAction,
  setFieldAction,
  setItemFieldAction,
  undoAction,
  type EditableFieldPath,
  type EditorState,
  type ItemField,
  type UndoState,
} from './editor-reducer';
import { loadInitialDraft, writeDraft, type StorageLike } from './draft-storage';
import { printQuotation } from './print-quotation';

export type SaveStatus = 'saved' | 'saving' | 'error';

const SAVE_DELAY_MS = 350;
const UNDO_TOAST_MS = 8_000;

export interface QuotationEditorActions {
  setField: (path: EditableFieldPath, value: string | number) => void;
  setItemField: (id: string, field: ItemField, value: string | number) => void;
  addItem: () => void;
  removeItem: (id: string) => void;
  applyTaxPreset: (rate: number) => void;
  fillDefaultNumber: () => void;
  fillDefaultTaxLabel: () => void;
  startNew: () => void;
  loadSample: () => void;
  undoNew: () => void;
  dismissToast: () => void;
  downloadPdf: () => void;
}

export interface QuotationEditorController {
  quotation: QuotationState;
  totals: QuotationTotals;
  hydrated: boolean;
  saveStatus: SaveStatus;
  undo: UndoState | null;
  toastMessage: string | null;
  toastActionLabel: string | undefined;
  toastDuration: number;
  actions: QuotationEditorActions;
}

function getBrowserStorage(): StorageLike | null {
  if (typeof window === 'undefined') return null;
  try {
    const storage = window.localStorage;
    // Probe baca: storage bisa ada tetapi diblokir (mis. mode privat ketat).
    storage.getItem('mintools.penawaran.__probe__');
    return storage;
  } catch {
    return null;
  }
}

interface BootState {
  storage: StorageLike | null;
  state: QuotationState;
}

function bootEditor(): BootState {
  const storage = getBrowserStorage();
  return { storage, state: loadInitialDraft(storage, new Date()).state };
}

/*
 * Deteksi "sudah di klien" tanpa setState di dalam effect: server dan render
 * hidrasi memakai snapshot false (placeholder), lalu React beralih ke snapshot
 * true setelah hidrasi selesai.
 */
const subscribeToClient = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

interface FocusRequest {
  id: string;
  seq: number;
}

/**
 * Satu-satunya tempat state Surat Penawaran hidup di klien:
 * inisialisasi dari localStorage → reducer → auto-save (debounce 350ms) +
 * flush saat halaman ditinggalkan. Tidak ada request jaringan.
 */
export function useQuotationEditor(): QuotationEditorController {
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
  const [focusRequest, setFocusRequest] = useState<FocusRequest | null>(null);

  const focusSeqRef = useRef(0);
  const storageRef = useRef<StorageLike | null>(boot.storage);
  const draftRef = useRef(editor.draft);
  const lastSavedRef = useRef<string | null>(JSON.stringify(boot.state));
  const dirtyRef = useRef(false);

  const requestFocus = (id: string) => {
    focusSeqRef.current += 1;
    setFocusRequest({ id, seq: focusSeqRef.current });
  };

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

  // 3) Fokus berpindah ke deskripsi item yang baru ditambah / tetangga item yang dihapus.
  useEffect(() => {
    if (!focusRequest) return;
    const el = document.getElementById(`item-desc-${focusRequest.id}`);
    if (!(el instanceof HTMLInputElement)) return;
    el.focus({ preventScroll: true });
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollIntoView({ block: 'nearest', behavior: reduceMotion ? 'auto' : 'smooth' });
  }, [focusRequest]);

  const totals = useMemo(
    () => calcTotals(editor.draft.items, editor.draft.discount, editor.draft.taxRate),
    [editor.draft.items, editor.draft.discount, editor.draft.taxRate],
  );

  const setField: QuotationEditorActions['setField'] = (path, value) =>
    dispatch(setFieldAction(path, value));

  const setItemField: QuotationEditorActions['setItemField'] = (id, field, value) =>
    dispatch(setItemFieldAction(id, field, value));

  const addItem = () => {
    if (editor.draft.items.length >= MAX_ITEMS) return;
    const item = newItem();
    dispatch(addItemAction(item));
    requestFocus(item.id);
  };

  const removeItem = (id: string) => {
    const index = editor.draft.items.findIndex((item) => item.id === id);
    if (index === -1) return;
    const action = removeItemAction(editor.draft, id);
    const replacement = action.type === 'quotation/remove-item' ? action.replacement : null;
    dispatch(action);
    const remaining =
      editor.draft.items.length <= 1
        ? replacement
          ? [replacement]
          : []
        : editor.draft.items.filter((item) => item.id !== id);
    const next = remaining[Math.min(index, remaining.length - 1)];
    if (next) requestFocus(next.id);
  };

  const applyTaxPreset = (rate: number) => dispatch(applyTaxPresetAction(rate));
  const fillDefaultNumber = () => dispatch(fillDefaultNumberAction());
  const fillDefaultTaxLabel = () => dispatch(fillDefaultTaxLabelAction());

  const startNew = () => {
    setNotice(null);
    dispatch(createStartNewAction(editor, new Date()));
  };

  const loadSample = () => {
    setNotice(null);
    dispatch(createLoadSampleAction(editor, new Date()));
  };

  const undoNew = () => {
    if (!editor.undo) return;
    dispatch(undoAction());
    setNotice('Kembali ke penawaran sebelumnya.');
  };

  const dismissToast = () => {
    if (editor.undo) dispatch(dismissUndoAction());
    else setNotice(null);
  };

  const downloadPdf = () => printQuotation(editor.draft);

  const undo = editor.undo;
  const toastMessage = undo ? undo.message : notice;

  return {
    quotation: editor.draft,
    totals,
    hydrated,
    saveStatus,
    undo,
    toastMessage,
    toastActionLabel: undo ? 'Urungkan' : undefined,
    toastDuration: undo ? UNDO_TOAST_MS : 3400,
    actions: {
      setField,
      setItemField,
      addItem,
      removeItem,
      applyTaxPreset,
      fillDefaultNumber,
      fillDefaultTaxLabel,
      startNew,
      loadSample,
      undoNew,
      dismissToast,
      downloadPdf,
    },
  };
}
