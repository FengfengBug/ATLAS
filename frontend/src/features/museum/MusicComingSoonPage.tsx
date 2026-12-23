import { PageFooter } from '../../shared/components/PageFooter';
import { StatusChip } from '../../shared/components/StatusChip';
import { MuseumTabs } from './MuseumTabs';
import editorial from '../../shared/styles/editorial.module.css';
import styles from './MusicComingSoonPage.module.css';
import { ButtonLink } from '../../shared/components/Button';
import { PageFrame } from '../../shared/components/PageFrame';

function SoundStudy() {
  return (
    <svg
      className={styles.record}
      viewBox="0 0 320 320"
      role="img"
      aria-label="音乐展馆预告的静态视觉研究：抽象唱片同心纹路与声波线，不含播放控制或曲目信息"
    >
      <defs>
        <radialGradient id="music-disc" cx="38%" cy="32%" r="76%">
          <stop offset="0%" stopColor="var(--music-disc-1)" />
          <stop offset="64%" stopColor="var(--music-disc-2)" />
          <stop offset="100%" stopColor="var(--music-disc-3)" />
        </radialGradient>
      </defs>

      <circle cx="160" cy="160" r="142" fill="var(--ochre-400)" opacity="0.13" />
      <circle cx="160" cy="160" r="128" fill="url(#music-disc)" stroke="var(--ochre-300)" strokeOpacity="0.5" strokeWidth="1.2" />

      <g fill="none" stroke="var(--ochre-300)" strokeOpacity="0.4" strokeWidth="0.9">
        <circle cx="160" cy="160" r="116" />
        <circle cx="160" cy="160" r="104" />
        <circle cx="160" cy="160" r="92" />
        <circle cx="160" cy="160" r="80" />
        <circle cx="160" cy="160" r="68" />
      </g>

      <circle cx="160" cy="160" r="56" fill="var(--ink-900)" stroke="var(--ochre-300)" strokeOpacity="0.55" strokeWidth="1.1" />
      <circle cx="160" cy="160" r="34" fill="none" stroke="var(--ochre-300)" strokeOpacity="0.45" strokeWidth="1" />
      <circle cx="160" cy="160" r="10" fill="var(--ochre-300)" />

      <g fill="none" stroke="var(--text-on-dark)" strokeOpacity="0.58" strokeLinecap="round">
        <path d="M24 184c22-38 34 38 56 0s34 38 56 0 34 38 56 0 34 38 56 0 30 28 48 4" strokeWidth="1.4" />
        <path d="M40 214c18-22 26 22 44 0s26 22 44 0 26 22 44 0 26 22 44 0 26 22 44 0" strokeWidth="1" strokeOpacity="0.38" />
      </g>

      <g fill="none" stroke="var(--ochre-300)" strokeWidth="1" opacity="0.65">
        <path d="M284 34v18M275 43h18" />
        <path d="M36 70v14M29 77h14" />
      </g>
    </svg>
  );
}

export function MusicComingSoonPage() {
  return (
    <PageFrame>
        <MuseumTabs />

        <section className={styles.stage} data-testid="music-coming-soon" aria-labelledby="page-title">
          <div className={styles.copy}>
            <p className="eyebrow eyebrow--dark">MUSEUM · 04 / MUSIC</p>
            <div className={styles.badges}>
              <StatusChip tone="soon" onDark>
                Coming Soon · 开放预告
              </StatusChip>
              <StatusChip tone="pending" onDark>
                无播放功能
              </StatusChip>
            </div>

            <h1 id="page-title" className={styles.title}>
              音乐展馆，
              <br />
              <span>即将开放。</span>
            </h1>

            <p className={styles.lede}>
              音乐展馆正在筹备中。在曲目来源、授权规则与策展方式明确之前，这里只放一张预告：没有播放器，没有试听按钮，也没有上传入口。
            </p>

            <div className={styles.actions}>
              <ButtonLink to="/museum" variant="accent">
                回到展馆总览
              </ButtonLink>
              <ButtonLink to="/sources" variant="ghostDark">
                查看数据与来源
              </ButtonLink>
            </div>
          </div>

          <div className={styles.art}>
            <SoundStudy />
            <p className={styles.caption}>FIG. 03D / Sound Study · Static Preview</p>
          </div>
        </section>

        <section aria-labelledby="music-next-title" className={styles.noteList}>
          <div className={editorial.sectionHead}>
            <h2 id="music-next-title">开放之前，先把边界写清楚</h2>
            <span>No Player / No Audio / No Upload</span>
          </div>

          <div className={editorial.grid3}>
            <article className={editorial.plainCard}>
              <span className={editorial.indexLabel}>01 / CURATION</span>
              <h3>主题与曲目来源</h3>
              <p>未来的音乐内容会说明曲目来源、策展主题与编辑理由，不会用无法核验的播放列表或虚构曲名填充页面。</p>
            </article>

            <article className={editorial.plainCard}>
              <span className={editorial.indexLabel}>02 / RIGHTS</span>
              <h3>授权与署名</h3>
              <p>只有在授权允许时才提供试听或公开音频。版权不清晰的音频不会上线，也不会嵌入第三方播放器来规避检查。</p>
            </article>

            <article className={editorial.plainCard}>
              <span className={editorial.indexLabel}>03 / QUIET SHELL</span>
              <h3>当前保持安静</h3>
              <p>本页是纯静态预告：没有音频元素、没有播放控件、没有曲库检索，也没有任何可触发的上传入口。</p>
            </article>
          </div>

          <div className={styles.noList}>
            <strong>当前明确不包含：</strong>
            <span>播放器</span>
            <span>·</span>
            <span>试听</span>
            <span>·</span>
            <span>曲库检索</span>
            <span>·</span>
            <span>收藏</span>
            <span>·</span>
            <span>下载</span>
            <span>·</span>
            <span>上传</span>
            <span>·</span>
            <span>外部音乐链接聚合</span>
          </div>
        </section>

        <PageFooter />
      </PageFrame>
  );
}
