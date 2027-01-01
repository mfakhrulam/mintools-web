'use client';

import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { MAX_LINE_ITEM, MAX_LINE_ITEMS, parseLineList } from '@/entities/cv';
import { LabeledTextarea } from '@/shared/ui/molecules';

export interface LineListFieldProps {
  id: string;
  label: string;
  /** Daftar dari state (sudah dinormalisasi pemilik). */
  items: string[];
  rows?: number;
  placeholder?: string;
  fieldClassName?: string;
  /** Dipanggil dengan teks mentah textarea; pemilik yang mem-parsing. */
  onChange: (text: string) => void;
}

/**
 * Textarea "satu entri per baris" dengan buffer teks lokal, agar newline yang
 * baru diketik (atau baris kosong di tengah) tidak langsung hilang ketika
 * state pemilik menyimpan daftar hasil parse. Sinkron dari luar (undo, muat
 * contoh, mulai baru) hanya bila hasil parse buffer berbeda dari daftar state.
 */
export function LineListField({
  id,
  label,
  items,
  rows = 4,
  placeholder,
  fieldClassName,
  onChange,
}: LineListFieldProps) {
  const [text, setText] = useState(() => items.join('\n'));
  const textRef = useRef(text);

  useEffect(() => {
    const raw = textRef.current;
    const next = items.join('\n');
    const parsed = parseLineList(raw, MAX_LINE_ITEMS, MAX_LINE_ITEM).join('\n');
    if (parsed !== next) {
      textRef.current = next;
      setText(next);
    }
  }, [items]);

  const handleChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    const raw = event.target.value;
    textRef.current = raw;
    setText(raw);
    onChange(raw);
  };

  return (
    <LabeledTextarea
      id={id}
      label={label}
      optional
      rows={rows}
      placeholder={placeholder}
      fieldClassName={fieldClassName}
      value={text}
      onChange={handleChange}
    />
  );
}
