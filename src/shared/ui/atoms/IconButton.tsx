'use client';

import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from '@/shared/lib/utils';
import { Button as ShadcnButton } from '@/shared/ui/shadcn/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/shared/ui/shadcn/tooltip';

export interface IconButtonProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'aria-label' | 'title' | 'children'> {
  /** Wajib: nama aksesibel untuk tombol ikon. Juga ditampilkan sebagai tooltip. */
  label: string;
  children: ReactNode;
}

/**
 * Tombol kotak ikon-saja; label wajib untuk aksesibilitas.
 * Komposisi shadcn/ui: Tooltip (Base UI) + Button varian `tool` ukuran `icon`.
 * TooltipProvider dipasang sekali di AppProviders.
 */
export function IconButton({ label, children, type = 'button', className, ...rest }: IconButtonProps) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <ShadcnButton
            type={type}
            variant="tool"
            size="icon"
            aria-label={label}
            className={cn('icon-btn', className)}
            {...rest}
          >
            {children}
          </ShadcnButton>
        }
      />
      <TooltipContent side="top" sideOffset={8}>
        {label}
      </TooltipContent>
    </Tooltip>
  );
}
