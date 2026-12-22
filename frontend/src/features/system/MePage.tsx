import { Link } from 'react-router';
import { EmptyStatePanel } from '../../shared/components/EmptyStatePanel';
import { PageFooter } from '../../shared/components/PageFooter';
import { PageIntro } from '../../shared/components/PageIntro';
import { StatusChip } from '../../shared/components/StatusChip';
import { LockIcon } from '../../shared/components/Icons';
import editorial from '../../shared/styles/editorial.module.css';
import styles from './SystemPages.module.css';

const FUTURE_SECTIONS = [
  { label: '收藏集', path: 'G10 · /me/collections', status: '待登录' },
  { label: '我的路线', path: 'G13 · /me/routes', status: '待登录' },
  { label: '我的笔记', path: 'G14 · /me/notes', status: '待登录' },
  { label: '我的虚拟展馆', path: 'G15 · /me/pavilions', status: '待登录' },
];

export function MePage() {
  return (
    <div className={editorial.page}>
      <div className={editorial.container}>
        <PageIntro
          eyebrow="ATLAS · G09 / PERSONAL ATLAS"
          title="我的图集"
          lede="收藏集、路线、笔记与虚拟展馆会汇集在这里。身份系统尚未接入之前，本页只展示受保护入口的空态，不提供虚构的个人数据或收藏数量。"
          aside={
            <>
              <span>Protected / 需要登录</span>
              <span>P0 路由壳 · G09</span>
              <span>Auth / 尚未接入</span>
            </>
          }
        />

        <div className={styles.meLayout}>
          <EmptyStatePanel
            index="G9"
            statusTone="pending"
            statusLabel="受保护页面 · 身份系统待接入"
            title="登录后，才能把走过的世界收进自己的图集"
            actions={
              <>
                <Link to="/login?returnTo=%2Fme" className="btn btn--primary">
                  前往登录入口
                </Link>
                <Link to="/" className="btn btn--ghost">
                  回到地球画布
                </Link>
              </>
            }
            note="当前不会伪造登录态、个人资料或收藏列表；未登录访问受保护内容时，应被引导至登录而不是展示占位假数据。"
          >
            <p>
              在认证、会话与个人数据模型接入前，/me 及其子路由只验证受保护入口的壳层边界。收藏集、路线、笔记与虚拟展馆的数据尚未产生，因此这里没有可浏览的个人条目。
            </p>
          </EmptyStatePanel>

          <aside className={styles.futureCard} aria-labelledby="future-sections-title">
            <p className="eyebrow">PERSONAL SHELF / PLANNED</p>
            <h2 id="future-sections-title">未来会出现在这里</h2>
            <ul className={styles.futureList}>
              {FUTURE_SECTIONS.map((item) => (
                <li key={item.path}>
                  <span>
                    {item.label}
                    <br />
                    <small style={{ color: 'var(--text-muted)', fontSize: '0.7rem', fontFamily: 'var(--font-mono)' }}>
                      {item.path}
                    </small>
                  </span>
                  <StatusChip tone="pending">{item.status}</StatusChip>
                </li>
              ))}
            </ul>
            <div className={styles.accessCallout} style={{ marginTop: 18 }}>
              <LockIcon size={17} />
              <span>个人内容仅在授权后对本人可见；公开分享行为会在后续权限任务中单独定义。</span>
            </div>
          </aside>
        </div>

        <PageFooter />
      </div>
    </div>
  );
}
