import Link from 'next/link';
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react';

export type ButtonVariant =
  | 'primary'
  | 'accent'
  | 'ink'
  | 'magenta'
  | 'ghost'
  | 'outline'
  | 'dashed';
export type ButtonSize = 'small' | 'medium' | 'large';

interface ButtonStyleOptions {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  className?: string;
}

/** Kelas tombol museum-zine; dipakai Button & ButtonLink. */
export function buttonClassName({
  variant = 'primary',
  size = 'medium',
  fullWidth = false,
  className,
}: ButtonStyleOptions = {}): string {
  return [
    'btn',
    `btn--${variant}`,
    size !== 'medium' ? `btn--${size}` : null,
    fullWidth ? 'btn--full' : null,
    className,
  ]
    .filter(Boolean)
    .join(' ');
}

interface CommonButtonProps extends ButtonStyleOptions {
  children: ReactNode;
}

export type ButtonProps = CommonButtonProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className' | 'children'>;

/**
 * Atom tombol native. Default type="button" agar tidak tak sengaja submit.
 * Murni presentasional: tidak fetch, tidak navigasi, tidak analytics.
 */
export function Button({
  variant = 'primary',
  size = 'medium',
  fullWidth = false,
  className,
  children,
  type = 'button',
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={buttonClassName({ variant, size, fullWidth, className })}
      {...rest}
    >
      {children}
    </button>
  );
}

export type ButtonLinkProps = CommonButtonProps &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'className' | 'children' | 'href'> & {
    href: string;
  };

/** Varian tautan dari atom yang sama; memakai next/link untuk navigasi client. */
export function ButtonLink({
  variant = 'primary',
  size = 'medium',
  fullWidth = false,
  className,
  children,
  href,
  ...rest
}: ButtonLinkProps) {
  return (
    <Link href={href} className={buttonClassName({ variant, size, fullWidth, className })} {...rest}>
      {children}
    </Link>
  );
}
