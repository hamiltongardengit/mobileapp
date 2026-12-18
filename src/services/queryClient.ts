import { QueryClient } from '@tanstack/react-query';
import { AppError } from '@/services/api/errors';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      gcTime: 10 * 60_000,
      // Never hammer the server with requests it already rejected.
      retry: (count, err) => !(err instanceof AppError && ['auth', 'forbidden', 'validation', 'notFound'].includes(err.kind)) && count < 2,
    },
  },
});
