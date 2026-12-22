import { render } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { AppErrorBoundary } from '../app/AppErrorBoundary';
import { ShellProvider } from '../app/ShellProvider';
import { routes } from '../app/routes';

export function renderApp(initialEntries: string[] = ['/']) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        staleTime: Infinity,
        refetchOnWindowFocus: false,
      },
    },
  });

  const router = createMemoryRouter(routes, { initialEntries });

  const view = render(
    <AppErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <ShellProvider>
          <RouterProvider router={router} />
        </ShellProvider>
      </QueryClientProvider>
    </AppErrorBoundary>,
  );

  return { ...view, router, queryClient };
}
