import { EmptyStatePanel } from '../../shared/components/EmptyStatePanel';
import { PageFooter } from '../../shared/components/PageFooter';
import { PageIntro } from '../../shared/components/PageIntro';
import { StatusChip, type StatusTone } from '../../shared/components/StatusChip';
import editorial from '../../shared/styles/editorial.module.css';
import styles from './SystemPages.module.css';
import { ButtonLink } from '../../shared/components/Button';
import { PageFrame } from '../../shared/components/PageFrame';

interface DataState {
  tone: Extract<StatusTone, 'live' | 'delayed' | 'historical' | 'demo'>;
  cn: string;
  en: string;
  title: string;
  desc: string;
  rule: string;
}

const DATA_STATES: DataState[] = [
  {
    tone: 'live',
    cn: '实时',
    en: 'REALTIME',
    title: '实时数据',
    desc: '来自官方或权威来源的准实时数据，页面必须同时显示来源名称、观测时间与最近更新时间。',
    rule: '例：官方气象/地震/环境观测接口',
  },
  {
    tone: 'delayed',
    cn: '延迟',
    en: 'DELAYED',
    title: '延迟数据',
    desc: '周期性发布或来自最近一次成功缓存的快照。必须说明延迟范围或最后成功时间，不能伪装成实时。',
    rule: '例：定期发布的统计、缓存快照',
  },
  {
    tone: 'historical',
    cn: '历史',
    en: 'HISTORICAL',
    title: '历史数据',
    desc: '馆藏、历史记录、档案或固定时间点的静态数据。需标注年代、口径与来源，与现代实时图层严格区分。',
    rule: '例：馆藏目录、历史地图、编年条目',
  },
  {
    tone: 'demo',
    cn: 'Demo',
    en: 'DEMO',
    title: '开发演示',
    desc: '仅用于本地开发和验收演示，不得混入公开种子数据，也不得在界面中伪装成实时或真实记录。',
    rule: '例：本地演示数据 · 必须带 Demo 徽标',
  },
];

export function SourcesPage() {
  return (
    <PageFrame>
        <PageIntro
          eyebrow="ATLAS · G03 / SOURCES & TRUST"
          title={
            <>
              每一条数据，
              <br />
              都要说清它从哪里来。
            </>
          }
          lede="ATLAS 用统一的数据状态和可见性规则，区分实时、延迟、历史与 Demo。当前仍是壳层阶段：尚未接入任何外部数据源，因此本页只定义规则，不展示虚构的来源条目或更新时间。"
          aside={
            <>
              <span>Trust Layer / G03</span>
              <span>状态必须文字 + 图标，不只靠颜色</span>
              <span>外部来源：尚未接入</span>
            </>
          }
        />

        <section aria-labelledby="data-states-title">
          <div className={editorial.sectionHead}>
            <h2 id="data-states-title">四种数据状态</h2>
            <span>Status Legend · 文字与图标同时出现</span>
          </div>

          <div className={styles.legendGrid}>
            {DATA_STATES.map((item) => (
              <article key={item.en} className={styles.legendCard}>
                <div className={styles.legendTop}>
                  <StatusChip tone={item.tone}>{item.cn}</StatusChip>
                  <span className={styles.legendEn}>{item.en}</span>
                </div>
                <h3 className={styles.legendTitle}>{item.title}</h3>
                <p className={styles.legendDesc}>{item.desc}</p>
                <p className={styles.legendRule}>{item.rule}</p>
              </article>
            ))}
          </div>
        </section>

        <section aria-labelledby="publish-rules-title" className={styles.sectionGap}>
          <div className={editorial.sectionHead}>
            <h2 id="publish-rules-title">可见性与真实性边界</h2>
            <span>Publish Rules · 先诚实，再丰富</span>
          </div>

          <div className={styles.rulesGrid}>
            <article className={styles.ruleCard}>
              <span className={styles.ruleIndex}>RULE 01 / REAL VS CURATED</span>
              <h3>真实场馆与虚拟展馆永不混淆</h3>
              <p>
                真实机构与可核验展品使用「真实场馆」语气；用户主题策展必须带有「用户策展 · 虚拟展馆」徽标，且不冒充真实机构的官方展览。
              </p>
            </article>

            <article className={styles.ruleCard}>
              <span className={styles.ruleIndex}>RULE 02 / NO SOURCE, NO PUBLISH</span>
              <h3>没有来源，就不发布</h3>
              <p>
                城市、地点、展馆、作品与历史条目都需要可追溯的来源记录。来源缺失时保持空态或待接入提示，不用模型生成内容补齐版面。
              </p>
            </article>

            <article className={styles.ruleCard}>
              <span className={styles.ruleIndex}>RULE 03 / DEMO ISOLATION</span>
              <h3>Demo 不混入公开内容</h3>
              <p>
                任何演示数据都必须醒目标注 Demo，并与真实来源、公开种子和缓存快照隔离。公开页面不能把 Demo 伪装成实时观测或真实馆藏。
              </p>
            </article>

            <article className={styles.ruleCard}>
              <span className={styles.ruleIndex}>RULE 04 / NO RUNTIME SCRAPING</span>
              <h3>运行时不自取外部数据</h3>
              <p>
                公开应用运行时不抓取第三方网页或未授权接口。外部数据必须经过来源、授权与可用性核验后，通过受控流程进入系统。
              </p>
            </article>
          </div>
        </section>

        <section className={styles.sectionGap} aria-label="来源台账当前空态">
          <EmptyStatePanel
            index="G3"
            statusTone="pending"
            statusLabel="来源台账待接入"
            title="尚无公开来源条目"
            actions={
              <>
                <ButtonLink to="/about" variant="primary">
                  查看当前壳层说明
                </ButtonLink>
                <ButtonLink to="/" variant="ghost">
                  回到地球画布
                </ButtonLink>
              </>
            }
            note="Task 3.x 数据与治理任务接入后，这里将列出 SourceRecord、RightsRecord 与最近验证时间；当前不伪造任何来源。"
          >
            <p>
              本页不会展示「示例来源」「演示更新时间」或任意机构徽标来营造充实感。外部数据接入之前，诚实说明边界比一份看起来完整的列表更重要。
            </p>
          </EmptyStatePanel>
        </section>

        <PageFooter />
      </PageFrame>
  );
}
