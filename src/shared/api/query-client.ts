import { QueryClient } from '@tanstack/react-query';

/**
 * Factory (bukan singleton module-level) supaya setiap request/klien punya
 * cache sendiri dan tidak bocor antar-render di server.
 * Default sengaja konservatif; fitur inti tidak memakai server state sama sekali.
 */
export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        gcTime: 5 * 60_000,
        retry: 1,
        refetchOnWindowFocus: false,
      },
      mutations: {
        retry: 0,
      },
    },
  });
}
