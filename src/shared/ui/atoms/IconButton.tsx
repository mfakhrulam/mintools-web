import type { ButtonHTMLAttributes, ReactNode } from 'react';

export interface IconButtonProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'aria-label' | 'title' | 'children'> {
  /** Wajib: nama aksesibel untuk tombol ikon. Juga dipakai sebagai tooltip. */
  label: string;
  children: ReactNode;
}

/** Tombol kotak ikon-saja; label wajib untuk aksesibilitas. */
export function IconButton({ label, children, type = 'button', className, ...rest }: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      className={['icon-btn', className].filter(Boolean).join(' ')}
      {...rest}
    >
      {children}
    </button>
  );
}
