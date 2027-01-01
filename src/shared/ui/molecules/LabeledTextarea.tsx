import type { ReactNode, TextareaHTMLAttributes } from 'react';
import { cn } from '@/shared/lib/utils';
import { Field, FieldLabel } from '@/shared/ui/shadcn/field';
import { Textarea } from '@/shared/ui/shadcn/textarea';

export interface LabeledTextareaProps
  extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'id' | 'className'> {
  id: string;
  label: ReactNode;
  optional?: boolean;
  fieldClassName?: string;
}

/**
 * Molekul Label + Textarea. Komposisi shadcn/ui: Field + FieldLabel +
 * Textarea yang sudah di-theme museum-zine.
 */
export function LabeledTextarea({
  id,
  label,
  optional = false,
  fieldClassName,
  rows = 2,
  ...textareaProps
}: LabeledTextareaProps) {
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
      <Textarea id={id} rows={rows} {...textareaProps} />
    </Field>
  );
}
