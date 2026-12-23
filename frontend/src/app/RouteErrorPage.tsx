import { isRouteErrorResponse, useRouteError } from 'react-router';
import styles from './ErrorPages.module.css';
import { Button, ButtonAnchor } from '../shared/components/Button';

/**
 * 路由级错误边界：只暴露稳定的 500 壳层，不向用户展示堆栈或内部错误详情。
 */
export function RouteErrorPage() {
  const error = useRouteError();
  const status = isRouteErrorResponse(error) ? error.status : undefined;

  // 仅在开发环境输出受控诊断，生产构建保持静默。
  if (import.meta.env.DEV) {
    console.error('[ATLAS route error]', status ?? 'unexpected');
  }

  return (
    <div className={styles.standalone} role="alert">
      <div className={styles.standaloneCard}>
        <p className="eyebrow">ERROR · ROUTE BOUNDARY</p>
        <h1>{status === 404 ? '这一页不存在。' : '页面暂时无法显示。'}</h1>
        <p>
          {status === 404
            ? '你访问的路径不在当前路由清单中，请回到首页重新出发。'
            : '路由边界捕获到一个未预期的问题，没有展示任何内部错误细节。请重新加载页面或回到首页。'}
        </p>
        <div className={styles.standaloneActions}>
          <Button type="button" onClick={() => window.location.reload()} variant="primary">
            重新加载页面
          </Button>
          <ButtonAnchor href="/" variant="ghost">
            回到首页
          </ButtonAnchor>
        </div>
      </div>
    </div>
  );
}
