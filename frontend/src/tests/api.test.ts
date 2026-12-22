import { afterEach, describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import { ApiProblemError, getJson } from '../shared/api/client';
import { renderApp } from './renderApp';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('API 客户端与骨架健康检查', () => {
  it('getJson 解析成功响应并携带 cookie', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ status: 'UP' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    );
    vi.stubGlobal('fetch', fetchMock);

    await expect(getJson<{ status: string }>('/actuator/health')).resolves.toEqual({ status: 'UP' });
    expect(fetchMock).toHaveBeenCalledWith(
      '/actuator/health',
      expect.objectContaining({ method: 'GET', credentials: 'include' }),
    );
  });

  it('getJson 将 ProblemDetail 错误转为 ApiProblemError', async () => {
    const makeProblem = () =>
      new Response(JSON.stringify({ title: 'Forbidden', status: 403, detail: '需要管理员权限', code: 'ATLAS_FORBIDDEN' }), {
        status: 403,
        headers: { 'Content-Type': 'application/problem+json' },
      });
    vi.stubGlobal('fetch', vi.fn().mockImplementation(async () => makeProblem()));

    await expect(getJson('/api/v1/admin/anything')).rejects.toMatchObject({
      name: 'ApiProblemError',
      status: 403,
      message: '需要管理员权限',
    });

    try {
      await getJson('/api/v1/admin/anything');
    } catch (error) {
      expect(error).toBeInstanceOf(ApiProblemError);
      expect((error as ApiProblemError).problem.code).toBe('ATLAS_FORBIDDEN');
    }
  });

  it('关于页通过代理展示后端骨架在线状态', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ status: 'UP' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    );
    vi.stubGlobal('fetch', fetchMock);

    renderApp(['/about']);
    await screen.findByRole('heading', { level: 1, name: /一座仍在搭建的/ });
    expect(await screen.findByText('后端骨架在线')).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledWith('/actuator/health', expect.objectContaining({ credentials: 'include' }));
  });
});
