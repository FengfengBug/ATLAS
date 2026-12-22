import { Link } from 'react-router';
import { PageFooter } from '../../shared/components/PageFooter';
import { PageIntro } from '../../shared/components/PageIntro';
import { StatusChip, type StatusTone } from '../../shared/components/StatusChip';
import { ArrowUpRightIcon, CheckIcon } from '../../shared/components/Icons';
import { useBackendHealth } from '../../shared/api/useBackendHealth';
import { getSearchShortcutLabel } from '../../app/shellContext';
import editorial from '../../shared/styles/editorial.module.css';
import styles from './SystemPages.module.css';

export function AboutPage() {
  const health = useBackendHealth();
  const shortcut = getSearchShortcutLabel();

  const isUp = health.data?.status === 'UP';
  const statusTone: StatusTone = isUp ? 'live' : 'pending';
  const statusLabel = isUp ? '后端骨架在线' : health.isError ? '未检测到后端骨架' : '正在检查后端骨架';
  const statusText = isUp
    ? 'GET /actuator/health 已通过前端 Vite 代理返回 UP。这里只验证前后端骨架联通，不代表业务 API、数据库或认证已接入。'
    : health.isError
      ? '当前可能只启动了前端开发服务器。运行 backend 的 Spring Boot 骨架后刷新本页，即可再次验证 /actuator/health 代理。'
      : '正在通过 /actuator/health 检查后端 Spring Boot 骨架是否可访问…';

  return (
    <div className={editorial.page}>
      <div className={editorial.container}>
        <PageIntro
          eyebrow="ATLAS · G04 / ABOUT THE SHELL"
          title={
            <>
              一座仍在搭建的
              <br />
              生活图集。
            </>
          }
          lede="ATLAS 想成为一张关于地球、城市、展馆与文明的可信图集：既能自由探索，也能回到来源。当前阶段先完成「像真正产品一样」的 Web 应用壳层与前后端初始骨架，而不是提前用假数据填满页面。"
          aside={
            <>
              <span>Build / Task 1.8</span>
              <span>Shell Preview · 0.1</span>
              <span>不实现业务数据 / 认证 / 数据库</span>
            </>
          }
        />

        <div className={styles.aboutGrid}>
          <div className={styles.aboutMain}>
            <h2>当前阶段已经完成什么</h2>
            <p>
              Task 1.8 交付的是一套可运行的应用壳层：前端基于 React、TypeScript 与 Vite，后端基于 Spring Boot 4 与 Spring Modulith 的空模块骨架。它不连接数据库，也不包含业务 API；所有内容页都诚实地展示「待接入」或空态。
            </p>
            <ul className={styles.checkList}>
              <li>
                <CheckIcon size={17} />
                <span>48 条 P0 路由壳（含 404 通配）全部注册，P1 未交付入口隐藏、P2 路由不进入导航；管理后台拥有独立壳层。</span>
              </li>
              <li>
                <CheckIcon size={17} />
                <span>桌面 WorldRail、顶部 ContextBar、移动端五项世界底栏与「跳到主要内容」链接；小屏无横向溢出。</span>
              </li>
              <li>
                <CheckIcon size={17} />
                <span>
                  <kbd className={styles.kbd}>{shortcut}</kbd> 打开搜索浮层，<kbd className={styles.kbd}>Esc</kbd> 关闭并还原焦点；搜索浮层只在内部循环焦点。
                </span>
              </li>
              <li>
                <CheckIcon size={17} />
                <span>区分 403 / 404 / 500 与路由级、渲染级错误边界；错误页不展示堆栈、内部路径或敏感细节。</span>
              </li>
              <li>
                <CheckIcon size={17} />
                <span>根路径直接是 ATLAS 地球画布，以静态几何球体预览呈现；WebGL 不可用时也不会白屏。</span>
              </li>
              <li>
                <CheckIcon size={17} />
                <span>音乐展馆保持 Coming Soon：没有播放器、试听、曲库或上传入口。</span>
              </li>
            </ul>

            <h2>这一阶段明确不包含</h2>
            <p>
              不包含城市、展馆、历史内容与外部来源数据；不包含认证、会话与角色权限；不包含数据库、搜索投影与内容审核；也不包含 Docker Compose 编排与正式视觉走查流水线。它们会在后续任务中按依赖顺序接入，不会用壳层假交互冒充。
            </p>

            <h2>键盘与导航</h2>
            <dl className={styles.shortcutTable}>
              <div className={styles.shortcutRow}>
                <dt>
                  <kbd className={styles.kbd}>{shortcut}</kbd>
                </dt>
                <dd>在任意页面打开壳层搜索浮层</dd>
              </div>
              <div className={styles.shortcutRow}>
                <dt>
                  <kbd className={styles.kbd}>Esc</kbd>
                </dt>
                <dd>关闭搜索浮层，并把焦点还原到打开它的元素</dd>
              </div>
              <div className={styles.shortcutRow}>
                <dt>
                  <kbd className={styles.kbd}>Tab</kbd>
                </dt>
                <dd>首次 Tab 聚焦「跳到主要内容」；搜索打开时在浮层内循环</dd>
              </div>
              <div className={styles.shortcutRow}>
                <dt>
                  <kbd className={styles.kbd}>Enter</kbd>
                </dt>
                <dd>在搜索输入框提交，前往 /search?q=…；在路由切换后焦点落到主内容</dd>
              </div>
            </dl>
          </div>

          <aside className={styles.systemCard} aria-labelledby="system-check-title">
            <p className="eyebrow">SYSTEM CHECK / LIVE PROBE</p>
            <h2 id="system-check-title">前后端骨架联通状态</h2>

            <div className={styles.systemStatus} data-testid="backend-health">
              <StatusChip tone={statusTone}>{statusLabel}</StatusChip>
            </div>
            <p className={styles.systemStatusText}>{statusText}</p>

            <dl className={styles.systemMeta}>
              <div>
                <dt>Frontend</dt>
                <dd>React 19.3 · Vite 8.4</dd>
              </div>
              <div>
                <dt>Routing</dt>
                <dd>React Router 8.5</dd>
              </div>
              <div>
                <dt>Backend</dt>
                <dd>Spring Boot 4.2 · Java 25</dd>
              </div>
              <div>
                <dt>Modules</dt>
                <dd>Spring Modulith 2.2 · 11 业务模块 + shared</dd>
              </div>
              <div>
                <dt>Database</dt>
                <dd>尚未接入</dd>
              </div>
            </dl>

            <Link to="/sources" className={styles.systemLink}>
              查看数据状态与来源规则
              <ArrowUpRightIcon size={15} />
            </Link>
          </aside>
        </div>

        <PageFooter />
      </div>
    </div>
  );
}
