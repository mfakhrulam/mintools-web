'use client';

import { QueryClientProvider } from '@tanstack/react-query';
import { useState, type ReactNode } from 'react';
import { createQueryClient } from '@/shared/api';
import { Toaster } from '@/shared/ui/shadcn/toast';
import { TooltipProvider } from '@/shared/ui/shadcn/tooltip';

/**
 * Provider client:
 * - TanStack Query untuk server state (satu QueryClient per pohon React).
 * - TooltipProvider (Base UI) untuk semua Tooltip/IconButton.
 * - Toaster (Base UI Toast) untuk notifikasi ringan, mis. undo "Mulai baru".
 * localStorage/state form invoice tidak masuk ke sini — itu client state.
 */
export function AppProviders({ children }: { children: ReactNode }) {
  const [queryClient] = useState(createQueryClient);
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider delay={400}>
        <Toaster>{children}</Toaster>
      </TooltipProvider>
    </QueryClientProvider>
  );
}
