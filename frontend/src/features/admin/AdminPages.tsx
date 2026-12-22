import { Link } from 'react-router';
import { EmptyStatePanel } from '../../shared/components/EmptyStatePanel';
import { PageFooter } from '../../shared/components/PageFooter';
import { PageIntro } from '../../shared/components/PageIntro';
import {
  ArrowRightIcon,
  LockIcon,
  ShieldIcon,
  SourceIcon,
} from '../../shared/components/Icons';
import styles from './AdminPages.module.css';

export function AdminHomePage() {
  return (
    <div className={styles.page}>
      <PageIntro
        eyebrow="ADMIN · CONSOLE SHELL"
        title="运营与治理，从可追溯开始。"
        lede="这里是独立于公众站的管理后台壳层。权限校验、审核队列与审计日志尚未接入，当前只建立可访问的 P0 后台分区，不渲染任何虚构运营数据。"
        aside={
          <>
            <span>CONSOLE / A-01</span>
            <span>独立壳层 · 不计入公众导航</span>
          </>
        }
      />

      <EmptyStatePanel
        index="A1"
        statusTone="pending"
        statusLabel="权限系统待接入"
        title="后台入口已就绪，但还没有可验证的管理员会话"
        actions={
          <Link to="/" className="btn btn--ghost">
            返回公众站
          </Link>
        }
      >
        <p>
          在身份与权限任务接入前，本壳层不会假装已经登录，也不会展示任何运营指标、用户资料或审核记录。所有后台页面只保留结构、边界与空态。
        </p>
      </EmptyStatePanel>

      <section className={styles.cards} aria-label="P0 后台分区">
        <Link to="/admin/moderation" className={styles.card}>
          <div className={styles.cardTop}>
            <ShieldIcon size={22} />
            <span className={styles.cardIndex}>AD04 · P0</span>
          </div>
          <h2>内容审核</h2>
          <p>承接用户投稿、虚拟展馆与公开内容的审核队列和处置记录。当前无队列数据，页面只展示壳层空态。</p>
          <span className={styles.cardAction}>
            打开审核壳层
            <ArrowRightIcon size={15} />
          </span>
        </Link>

        <Link to="/admin/audit" className={styles.card}>
          <div className={styles.cardTop}>
            <SourceIcon size={22} />
            <span className={styles.cardIndex}>AD07 · P0</span>
          </div>
          <h2>审计日志</h2>
          <p>记录管理操作与权限变更，保证可追溯、可核查。日志存储与查询尚未接入，当前不展示示例条目。</p>
          <span className={styles.cardAction}>
            打开审计壳层
            <ArrowRightIcon size={15} />
          </span>
        </Link>
      </section>

      <div className={styles.cardMuted} style={{ padding: 20, borderRadius: 12, border: '1px dashed var(--line)', display: 'flex', gap: 12 }}>
        <LockIcon size={18} />
        <p className={styles.note}>
          P1 的「来源与版权台账」（/admin/sources）尚未交付，按可见性规则不在此处暴露入口；P2 后台分区同样不进入导航。
        </p>
      </div>

      <PageFooter />
    </div>
  );
}

export function AdminModerationPage() {
  return (
    <div className={styles.page}>
      <PageIntro
        eyebrow="ADMIN · AD04 / MODERATION"
        title="内容审核"
        lede="审核队列与处置动作将在后续任务接入。当前页面用来确认后台壳层、面包屑与权限边界存在，不渲染任何虚构待审内容。"
        aside={
          <>
            <span>ROUTE / AD04</span>
            <span>ACCESS / ADMIN</span>
          </>
        }
      />

      <EmptyStatePanel
        index="AD"
        statusTone="pending"
        statusLabel="审核能力待接入"
        title="审核队列尚未接入"
        actions={
          <>
            <Link to="/admin" className="btn btn--primary">
              返回后台概览
            </Link>
            <Link to="/sources" className="btn btn--ghost">
              查看来源说明
            </Link>
          </>
        }
      >
        <p>后续将在此呈现待审投稿、状态筛选、处置说明与操作记录。当前没有审核数据，也不提供可点击的「通过 / 驳回」假操作。</p>
      </EmptyStatePanel>

      <PageFooter />
    </div>
  );
}

export function AdminAuditPage() {
  return (
    <div className={styles.page}>
      <PageIntro
        eyebrow="ADMIN · AD07 / AUDIT"
        title="审计日志"
        lede="审计日志用于记录后台重要操作和权限变更。日志写入、查询与导出尚未接入，这里只展示结构化空态。"
        aside={
          <>
            <span>ROUTE / AD07</span>
            <span>ACCESS / ADMIN</span>
          </>
        }
      />

      <EmptyStatePanel
        index="AD"
        statusTone="pending"
        statusLabel="审计能力待接入"
        title="日志查询尚未接入"
        actions={
          <>
            <Link to="/admin" className="btn btn--primary">
              返回后台概览
            </Link>
            <Link to="/admin/moderation" className="btn btn--ghost">
              查看内容审核壳层
            </Link>
          </>
        }
      >
        <p>当前没有审计记录，也不会展示伪造的时间线或管理员操作示例。后续接入后将只允许具备权限的后台角色查询。</p>
      </EmptyStatePanel>

      <PageFooter />
    </div>
  );
}
