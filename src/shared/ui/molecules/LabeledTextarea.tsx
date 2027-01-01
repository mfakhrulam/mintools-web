import type { ReactNode, TextareaHTMLAttributes } from 'react';

export interface LabeledTextareaProps
  extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'id' | 'className'> {
  id: string;
  label: ReactNode;
  optional?: boolean;
  fieldClassName?: string;
}

export function LabeledTextarea({
  id,
  label,
  optional = false,
  fieldClassName,
  rows = 2,
  ...textareaProps
}: LabeledTextareaProps) {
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
      <textarea id={id} rows={rows} {...textareaProps} />
    </div>
  );
}
