import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter, RouterProvider } from 'react-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AppErrorBoundary } from './app/AppErrorBoundary';
import { ShellProvider } from './app/ShellProvider';
import { routes } from './app/routes';
import './styles/tokens.css';
import './styles/global.css';
import './styles/motion.css';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

const router = createBrowserRouter(routes);

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error('未找到 #root 挂载节点');
}

createRoot(rootElement).render(
  <StrictMode>
    <AppErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <ShellProvider>
          <RouterProvider router={router} />
        </ShellProvider>
      </QueryClientProvider>
    </AppErrorBoundary>
  </StrictMode>,
);
