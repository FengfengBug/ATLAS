export interface ProblemDetail {
  type?: string;
  title?: string;
  status?: number;
  detail?: string;
  instance?: string;
  code?: string;
}

export class ApiProblemError extends Error {
  readonly status: number;
  readonly problem: ProblemDetail;

  constructor(status: number, problem: ProblemDetail) {
    super(problem.detail ?? problem.title ?? `请求失败（${status}）`);
    this.name = 'ApiProblemError';
    this.status = status;
    this.problem = problem;
  }
}

async function parseJsonSafely(response: Response): Promise<unknown> {
  const contentType = response.headers.get('content-type') ?? '';
  if (!contentType.includes('json')) return null;
  try {
    return await response.json();
  } catch {
    return null;
  }
}

export async function getJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(url, {
    method: 'GET',
    credentials: 'include',
    headers: { Accept: 'application/json' },
    signal,
  });

  const payload = await parseJsonSafely(response);

  if (!response.ok) {
    const problem =
      payload && typeof payload === 'object' ? (payload as ProblemDetail) : ({ status: response.status } satisfies ProblemDetail);
    throw new ApiProblemError(response.status, problem);
  }

  return payload as T;
}
