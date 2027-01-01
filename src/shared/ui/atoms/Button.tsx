import Link from 'next/link';
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from '@/shared/lib/utils';
import { Button as ShadcnButton, buttonVariants } from '@/shared/ui/shadcn/button';

export type ButtonVariant =
  | 'primary'
  | 'accent'
  | 'ink'
  | 'magenta'
  | 'ghost'
  | 'outline'
  | 'dashed'
  | 'onDark';
export type ButtonSize = 'small' | 'medium' | 'large';

interface ButtonStyleOptions {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  className?: string;
}

/**
 * Kelas tombol museum-zine; dipakai Button & ButtonLink.
 * Gaya berasal dari `buttonVariants` shadcn/ui yang di-theme ulang. Hook
 * `btn--<variant|size>` dipertahankan untuk aturan kontekstual fitur.
 */
export function buttonClassName({
  variant = 'primary',
  size = 'medium',
  fullWidth = false,
  className,
}: ButtonStyleOptions = {}): string {
  return cn(
    buttonVariants({ variant, size }),
    `btn--${variant}`,
    `btn--${size}`,
    fullWidth && 'btn--full w-full',
    className,
  );
}

interface CommonButtonProps extends ButtonStyleOptions {
  children: ReactNode;
}

export type ButtonProps = CommonButtonProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className' | 'children'>;

/**
 * Atom tombol native (membungkus Button shadcn/ui berbasis Base UI).
 * Default type="button" agar tidak tak sengaja submit.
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
    <ShadcnButton
      type={type}
      variant={variant}
      size={size}
      className={buttonClassName({ variant, size, fullWidth, className })}
      {...rest}
    >
      {children}
    </ShadcnButton>
  );
}

export type ButtonLinkProps = CommonButtonProps &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'className' | 'children' | 'href'> & {
    href: string;
  };

/**
 * Varian tautan dari atom yang sama; memakai next/link untuk navigasi client.
 * Base UI `render` mengganti elemen <button> dengan <Link> tanpa membungkus.
 */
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
    <ShadcnButton
      variant={variant}
      size={size}
      className={buttonClassName({ variant, size, fullWidth, className })}
      render={<Link href={href} {...rest} />}
    >
      {children}
    </ShadcnButton>
  );
}
