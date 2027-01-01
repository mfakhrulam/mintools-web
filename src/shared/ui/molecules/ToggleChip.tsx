import type { ButtonHTMLAttributes, ReactNode } from 'react';

export interface ToggleChipProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'type' | 'aria-pressed' | 'children'> {
  pressed: boolean;
  children: ReactNode;
}

/** Chip toggle generik dengan state tekan (aria-pressed) untuk pembaca layar. */
export function ToggleChip({ pressed, children, className, ...rest }: ToggleChipProps) {
  return (
    <button
      type="button"
      className={['chip', className].filter(Boolean).join(' ')}
      aria-pressed={pressed}
      {...rest}
    >
      {children}
    </button>
  );
}
