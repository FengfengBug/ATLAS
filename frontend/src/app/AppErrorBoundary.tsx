import { Component, type ErrorInfo, type ReactNode } from 'react';
import styles from './ErrorPages.module.css';
import { Button, ButtonAnchor } from '../shared/components/Button';

interface AppErrorBoundaryProps {
  children: ReactNode;
}

interface AppErrorBoundaryState {
  hasError: boolean;
}

/**
 * 渲染树级错误边界：不渲染堆栈信息，提供可恢复的 500 界面。
 */
export class AppErrorBoundary extends Component<AppErrorBoundaryProps, AppErrorBoundaryState> {
  state: AppErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): AppErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    if (import.meta.env.DEV) {
      console.error('[ATLAS render boundary]', error.name, info.componentStack ? 'component-stack-captured' : 'no-stack');
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className={styles.standalone} role="alert">
          <div className={styles.standaloneCard}>
            <p className="eyebrow">ERROR · 500 RENDER BOUNDARY</p>
            <h1>页面暂时无法显示。</h1>
            <p>应用壳层捕获到未预期的渲染问题，没有展示堆栈或内部细节。请重新加载页面或回到首页。</p>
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

    return this.props.children;
  }
}
