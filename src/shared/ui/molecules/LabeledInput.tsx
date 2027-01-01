import type { InputHTMLAttributes, ReactNode } from 'react';

export interface LabeledInputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'id' | 'className'> {
  id: string;
  label: ReactNode;
  /** Tampilkan penanda "(opsional)" setelah label. */
  optional?: boolean;
  /** Kelas tambahan untuk pembungkus `.field` (mis. "field--full"). */
  fieldClassName?: string;
}

/**
 * Molekul Label + Input native. Mengurus htmlFor/id dan aria lewat props native.
 * Tidak tahu apa pun tentang invoice; nilai & onChange datang dari pemilik form.
 */
export function LabeledInput({
  id,
  label,
  optional = false,
  fieldClassName,
  ...inputProps
}: LabeledInputProps) {
  return (
    <div className={['field', fieldClassName].filter(Boolean).join(' ')}>
      <label htmlFor={id}>
        {label}
        {optional ? (
          <>
            {' '}
            <span className="optional">(opsional)</span>
          </>
        ) : null}
      </label>
      <input id={id} {...inputProps} />
    </div>
  );
}
