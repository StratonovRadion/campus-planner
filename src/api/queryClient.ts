import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: (failureCount, error) => {
        if (
          error &&
          typeof error === 'object' &&
          'status' in error &&
          typeof (error as { status: unknown }).status === 'number'
        ) {
          const status = (error as { status: number }).status;
          if (status === 400 || status === 401 || status === 404) {
            return false;
          }
        }
        return failureCount < 1;
      },
    },
  },
});
