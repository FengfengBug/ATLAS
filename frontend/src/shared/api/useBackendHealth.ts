import { useQuery } from '@tanstack/react-query';
import { getJson } from './client';

export interface HealthResponse {
  status: string;
  components?: Record<string, { status: string }>;
}

export function useBackendHealth() {
  return useQuery({
    queryKey: ['system', 'health'],
    queryFn: ({ signal }) => getJson<HealthResponse>('/actuator/health', signal),
    retry: 1,
    staleTime: 30_000,
  });
}
