import type { InputHTMLAttributes, ReactNode } from 'react';
import { cn } from '@/shared/lib/utils';
import { Field, FieldLabel } from '@/shared/ui/shadcn/field';
import { Input } from '@/shared/ui/shadcn/input';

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
 * Molekul Label + Input. Komposisi shadcn/ui: Field (Base UI/registry) +
 * FieldLabel + Input yang sudah di-theme museum-zine.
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
    <Field className={cn('field min-w-0 gap-1.5', fieldClassName)}>
      <FieldLabel htmlFor={id} className="gap-1">
        {label}
        {optional ? (
          <>
            {' '}
            <span className="text-[.92em] font-medium text-zine-ink-subtle">(opsional)</span>
          </>
        ) : null}
      </FieldLabel>
      <Input id={id} {...inputProps} />
    </Field>
  );
}
