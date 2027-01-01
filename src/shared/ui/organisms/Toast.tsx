'use client';

import { useEffect, useRef } from 'react';
import { toast } from '@/shared/ui/shadcn/toast';

export interface ToastProps {
  /** null = tidak ada toast. Teks yang sama tidak me-reset timer. */
  message: string | null;
  actionLabel?: string;
  onAction?: () => void;
  onDismiss: () => void;
  duration?: number;
}

/**
 * Notifikasi ringan di bawah layar. Sekarang hanya jembatan state editor ke
 * Toast manager shadcn/ui (Base UI Toast, `toast.add()`); tampilan & timer
 * dipegang komponen `Toaster` di AppProviders.
 *
 * Kontrak lama dipertahankan: aksi (mis. "Urungkan") tidak memicu onDismiss —
 * pemilik state yang menentukan pesan berikutnya. Perubahan pesan menutup toast
 * sebelumnya tanpa onDismiss; habis waktu memanggil onDismiss.
 */
export function Toast({ message, actionLabel, onAction, onDismiss, duration = 3400 }: ToastProps) {
  const onActionRef = useRef(onAction);
  const onDismissRef = useRef(onDismiss);
  const activeIdRef = useRef<string | null>(null);
  const actionClickedRef = useRef<string | null>(null);
  const hasAction = Boolean(actionLabel && onAction);

  useEffect(() => {
    onActionRef.current = onAction;
    onDismissRef.current = onDismiss;
  });

  useEffect(() => {
    if (!message) return;

    let toastId = '';
    toastId = toast.add({
      title: message,
      timeout: duration,
      actionProps: hasAction
        ? {
            children: actionLabel,
            onClick: () => {
              actionClickedRef.current = toastId;
              onActionRef.current?.();
            },
          }
        : undefined,
      onClose: () => {
        if (activeIdRef.current === toastId) {
          activeIdRef.current = null;
          if (actionClickedRef.current !== toastId) {
            onDismissRef.current();
          }
        }
      },
    });
    activeIdRef.current = toastId;
    actionClickedRef.current = null;

    return () => {
      if (activeIdRef.current === toastId) {
        activeIdRef.current = null;
        toast.close(toastId);
      }
    };
  }, [message, actionLabel, duration, hasAction]);

  useEffect(
    () => () => {
      const active = activeIdRef.current;
      if (active) {
        activeIdRef.current = null;
        toast.close(active);
      }
    },
    [],
  );

  return null;
}
