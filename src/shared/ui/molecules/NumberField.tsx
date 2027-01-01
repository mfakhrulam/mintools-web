'use client';

import { useEffect, useRef, useState, type ChangeEvent, type FocusEvent } from 'react';
import { toNumber } from '@/shared/lib/number';
import { LabeledInput, type LabeledInputProps } from './LabeledInput';

export interface NumberFieldProps
  extends Omit<
    LabeledInputProps,
    'type' | 'value' | 'defaultValue' | 'onChange' | 'inputMode'
  > {
  /** Nilai numerik dari state pemilik (sudah dinormalisasi). */
  value: number;
  /** Dipanggil dengan hasil parse; pemilik yang melakukan clamp/validasi. */
  onValueChange: (value: number) => void;
  inputMode?: 'decimal' | 'numeric';
}

/**
 * Input angka dengan teks lokal agar ketikan antara ("1.", "1,5", string kosong)
 * tidak dipaksa balik oleh state. Nilai tetap satu sumber di reducer pemilik;
 * teks hanya buffer tampilan dan disinkronkan saat blur / nilai eksternal berubah.
 */
export function NumberField({
  value,
  onValueChange,
  inputMode = 'numeric',
  onFocus,
  onBlur,
  ...fieldProps
}: NumberFieldProps) {
  const [text, setText] = useState(() => String(value));
  const textRef = useRef(text);
  const focusedRef = useRef(false);

  useEffect(() => {
    const raw = textRef.current;
    const next = String(value);
    if (!focusedRef.current) {
      if (raw !== next) {
        textRef.current = next;
        setText(next);
      }
      return;
    }
    // Saat fokus: biarkan ketikan antara yang belum stabil, kecuali state
    // (mis. hasil clamp) sudah berbeda dari yang terbaca di layar.
    if (raw.trim() === '') return;
    const parsed = toNumber(raw, Number.NaN);
    if (Number.isNaN(parsed) || parsed !== value) {
      textRef.current = next;
      setText(next);
    }
  }, [value]);

  const handleFocus = (event: FocusEvent<HTMLInputElement>) => {
    focusedRef.current = true;
    onFocus?.(event);
  };

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const raw = event.target.value;
    textRef.current = raw;
    setText(raw);
    onValueChange(toNumber(raw, 0));
  };

  const handleBlur = (event: FocusEvent<HTMLInputElement>) => {
    focusedRef.current = false;
    const next = String(value);
    textRef.current = next;
    setText(next);
    onBlur?.(event);
  };

  return (
    <LabeledInput
      {...fieldProps}
      type="text"
      inputMode={inputMode}
      autoComplete="off"
      value={text}
      onFocus={handleFocus}
      onChange={handleChange}
      onBlur={handleBlur}
    />
  );
}
