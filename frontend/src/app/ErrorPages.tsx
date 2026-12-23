import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { useShell } from './shellContext';
import { BrandMark } from '../shared/components/BrandMark';
import { ArrowUpRightIcon, SearchIcon } from '../shared/components/Icons';
import styles from './ErrorPages.module.css';
import { Button, ButtonLink } from '../shared/components/Button';

interface ErrorViewProps {
  code: string;
  index: string;
  accent?: boolean;
  eyebrow: string;
  title: string;
  description: string;
  actions: ReactNode;
  asideLinks: Array<{ to: string; label: string }>;
  asideNote?: string;
}

function ErrorView({ code, index, accent, eyebrow, title, description, actions, asideLinks, asideNote }: ErrorViewProps) {
  return (
    <div className={styles.page}>
      <div className={styles.top}>
        <Link to="/" className={styles.homeLink} aria-label="ATLAS 首页">
          <BrandMark size={26} tone="dark" />
          <span>ATLAS</span>
        </Link>
      </div>

      <div className={styles.main}>
        <div>
          <p className="eyebrow">{eyebrow}</p>
          <p className={`${styles.code} ${accent ? styles.codeAccent : ''}`} aria-hidden="true">
            {code}
          </p>
          <h1 className={styles.title}>{title}</h1>
          <p className={styles.description}>{description}</p>
          <div className={styles.actions}>{actions}</div>
        </div>

        <aside className={styles.aside} aria-label="可前往的入口">
          <div>
            <span className={styles.asideIndex} aria-hidden="true">
              {index}
            </span>
            {asideNote ? <p className={styles.description}>{asideNote}</p> : null}
          </div>
          <nav className={styles.asideList} aria-label="建议入口">
            {asideLinks.map((item) => (
              <Link key={item.to} to={item.to}>
                {item.label}
                <ArrowUpRightIcon size={15} />
              </Link>
            ))}
          </nav>
        </aside>
      </div>
    </div>
  );
}

export function ForbiddenPage() {
  return (
    <ErrorView
      code="403"
      index="03"
      accent
      eyebrow="ERROR · 403 FORBIDDEN"
      title="这扇门需要另一把钥匙。"
      description="当前身份没有访问该页面的权限。身份与权限系统尚未在壳层阶段接入，因此这里不会伪造登录态或绕过校验。"
      actions={
        <>
          <ButtonLink to="/login" variant="primary">
            前往登录入口
          </ButtonLink>
          <ButtonLink to="/" variant="ghost">
            回到地球画布
          </ButtonLink>
        </>
      }
      asideLinks={[
        { to: '/', label: 'ATLAS 地球画布' },
        { to: '/me', label: '我的图集' },
        { to: '/about', label: '关于当前壳层' },
      ]}
      asideNote="权限边界保持诚实：未授权时只展示 403，不泄漏资源是否存在。"
    />
  );
}

export function NotFoundPage() {
  const { openSearch } = useShell();

  return (
    <ErrorView
      code="404"
      index="404"
      eyebrow="ERROR · 404 NOT FOUND"
      title="这一页还没有被画进图集。"
      description="你访问的路径不在当前 P0 壳层路由清单中。可以打开壳层搜索，或回到四个主世界重新出发。"
      actions={
        <>
          <Button type="button" onClick={openSearch} variant="primary">
            <SearchIcon size={17} />
            打开壳层搜索
          </Button>
          <ButtonLink to="/" variant="ghost">
            回到地球画布
          </ButtonLink>
        </>
      }
      asideLinks={[
        { to: '/', label: 'ATLAS · 地球画布' },
        { to: '/roam', label: 'ROAM · 城市探索' },
        { to: '/museum', label: 'MUSEUM · 展馆' },
        { to: '/chronicle', label: 'CHRONICLE · 编年' },
      ]}
      asideNote="未注册的路径会落在这里；不存在的内容不会被伪装成可用页面。"
    />
  );
}

export function ServerErrorPage() {
  return (
    <ErrorView
      code="500"
      index="05"
      accent
      eyebrow="ERROR · 500 SERVER ERROR"
      title="页面在绘制途中暂时停笔。"
      description="应用壳层遇到了未预期的问题。我们不会在页面上展示堆栈、内部路径或任何敏感细节；请稍后重试或回到首页。"
      actions={
        <>
          <Button type="button" onClick={() => window.location.reload()} variant="primary">
            重新加载页面
          </Button>
          <ButtonLink to="/" variant="ghost">
            回到地球画布
          </ButtonLink>
        </>
      }
      asideLinks={[
        { to: '/', label: 'ATLAS 地球画布' },
        { to: '/sources', label: '数据与来源' },
        { to: '/about', label: '关于当前壳层' },
      ]}
      asideNote="错误详情只记录在受控日志中；面向用户保持简洁、可恢复。"
    />
  );
}
