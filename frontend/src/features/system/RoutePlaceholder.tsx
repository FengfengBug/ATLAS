import { PageFooter } from '../../shared/components/PageFooter';
import { StatusChip } from '../../shared/components/StatusChip';
import { CheckIcon, LockIcon, SearchIcon } from '../../shared/components/Icons';
import type { AtlasRoute } from '../../app/routeManifest';
import {
  getWorldDisplayName,
  getWorldHome,
  getWorldShortName,
  getWorldSubpathMeta,
  normalizeWorld,
} from '../../app/shellNav';
import { useShell } from '../../app/shellContext';
import editorial from '../../shared/styles/editorial.module.css';
import styles from './SystemPages.module.css';
import { Button, ButtonLink } from '../../shared/components/Button';
import { PageFrame } from '../../shared/components/PageFrame';

const ACCESS_LABELS: Record<string, string> = {
  public: '公开访问',
  authenticated: '需要登录',
  creator: '需要创作者身份',
  owner: '仅所有者可见',
  admin: '仅管理员可见',
  guest: '访客访问',
  public_or_owner: '公开或仅所有者',
  public_shared: '公开分享访问',
};

function accessLabel(access: string): string {
  return ACCESS_LABELS[access] ?? access;
}

export function RoutePlaceholder({ route }: { route: AtlasRoute }) {
  const { openSearch } = useShell();
  const world = normalizeWorld(route.world);
  const homePath = getWorldHome(world);
  const homeLabel = world === 'system' ? '返回地球画布' : `返回 ${getWorldDisplayName(world)}`;
  const subpath = getWorldSubpathMeta(route.world);
  const isProtected = route.access !== 'public' && route.access !== 'guest';

  return (
    <PageFrame>
        <header className={styles.placeholderHeader} data-reveal>
          <p className="eyebrow">
            {getWorldShortName(route.world)} · {route.routeId} / {subpath.en}
          </p>
          <h1 id="page-title" className={`${editorial.heroTitle} ${styles.placeholderTitle}`}>
            {route.pageName}
          </h1>
          <p className={editorial.heroLede}>
            「{route.pageName}」的 P0 路由壳已经注册，并接入了统一的世界主题、面包屑与焦点管理。真实内容与交互将在后续任务（Task {route.ownerTask}）接入。
          </p>
        </header>

        <div className={styles.metaGrid} data-reveal data-reveal-order="1">
          <section className={styles.placeholderPanel} aria-labelledby="placeholder-state-title">
            <StatusChip tone="preview">页面壳层已就绪 · 非业务页面</StatusChip>
            <h2 id="placeholder-state-title">这里现在有什么？</h2>
            <ul className={styles.checkList}>
              <li>
                <CheckIcon size={17} />
                <span>已注册的 P0 路由、页面标题与所属世界主题，可直接访问并命中正确壳层。</span>
              </li>
              <li>
                <CheckIcon size={17} />
                <span>桌面与移动端的一致导航、面包屑、键盘跳转与响应式布局。</span>
              </li>
              <li>
                <CheckIcon size={17} />
                <span>明确的「待接入」语气：没有虚构的数据、卡片、操作结果或权限状态。</span>
              </li>
            </ul>

            <h2>还需要等待什么？</h2>
            <p>
              该页面的业务逻辑、数据模型、交互与权限校验由 Task {route.ownerTask} 承担。当前壳层阶段不包含业务数据、认证、数据库或外部数据接入。
            </p>

            {isProtected ? (
              <div className={styles.accessCallout}>
                <LockIcon size={17} />
                <span>
                  此页面未来需要「{accessLabel(route.access)}」。当前壳层尚未启用身份与权限系统，因此不会展示受保护内容，也不会伪造登录态。
                </span>
              </div>
            ) : null}

            <div className={styles.placeholderActions}>
              <ButtonLink to={homePath} variant="primary">
                {homeLabel}
              </ButtonLink>
              <Button type="button" onClick={openSearch} variant="ghost">
                <SearchIcon size={16} />
                打开壳层搜索
              </Button>
            </div>
          </section>

          <dl className={styles.metaList} aria-label="路由元数据">
            <div>
              <dt>路由 ID</dt>
              <dd>{route.routeId}</dd>
            </div>
            <div>
              <dt>路径模式</dt>
              <dd>
                <code>{route.path}</code>
              </dd>
            </div>
            <div>
              <dt>所属世界</dt>
              <dd>
                {getWorldDisplayName(world)} · {subpath.label}
              </dd>
            </div>
            <div>
              <dt>页面层级</dt>
              <dd>
                {route.level} · {route.archetype}
              </dd>
            </div>
            <div>
              <dt>访问级别</dt>
              <dd>{accessLabel(route.access)}</dd>
            </div>
            <div>
              <dt>负责任务</dt>
              <dd>Task {route.ownerTask}</dd>
            </div>
            <div>
              <dt>URL 状态</dt>
              <dd>{route.urlState === '—' ? '无额外状态参数' : route.urlState}</dd>
            </div>
          </dl>
        </div>

        <PageFooter />
      </PageFrame>
  );
}
