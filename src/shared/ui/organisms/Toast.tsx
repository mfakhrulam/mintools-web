'use client';

import { useEffect, useRef } from 'react';

export interface ToastProps {
  /** null = tidak ada toast. Teks yang sama tidak me-reset timer. */
  message: string | null;
  actionLabel?: string;
  onAction?: () => void;
  onDismiss: () => void;
  duration?: number;
}

/**
 * Notifikasi ringan di bawah layar (role=status). Timer dipegang komponen;
 * aksi (mis. "Urungkan") tidak otomatis menutup toast — pemilik state yang
 * menentukan pesan berikutnya.
 */
export function Toast({ message, actionLabel, onAction, onDismiss, duration = 3400 }: ToastProps) {
  const dismissRef = useRef(onDismiss);

  useEffect(() => {
    dismissRef.current = onDismiss;
  }, [onDismiss]);

  useEffect(() => {
    if (!message) return;
    const timer = window.setTimeout(() => dismissRef.current(), duration);
    return () => window.clearTimeout(timer);
  }, [message, duration]);

  if (!message) return null;

  return (
    <div className="toast is-visible" role="status" aria-live="polite">
      <span>{message}</span>
      {actionLabel && onAction ? (
        <button type="button" className="toast__action" onClick={onAction}>
          {actionLabel}
        </button>
      ) : null}
    </div>
  );
}
