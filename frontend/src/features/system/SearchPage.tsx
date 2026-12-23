import type { FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router';
import { EmptyStatePanel } from '../../shared/components/EmptyStatePanel';
import { PageFooter } from '../../shared/components/PageFooter';
import { PageIntro } from '../../shared/components/PageIntro';
import { SearchIcon } from '../../shared/components/Icons';
import { filterShellIndex, SHELL_INDEX } from '../../app/shellNav';
import editorial from '../../shared/styles/editorial.module.css';
import styles from './SystemPages.module.css';
import { Button, ButtonLink } from '../../shared/components/Button';
import { PageFrame } from '../../shared/components/PageFrame';

const QUICK_SUGGESTIONS = ['城市', '展馆', '来源', '地球', '编年'];

export function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = (searchParams.get('q') ?? '').trim();
  const matches = query ? filterShellIndex(query) : [];

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const trimmed = String(data.get('q') ?? '').trim();
    if (trimmed) {
      setSearchParams({ q: trimmed });
    } else {
      setSearchParams({});
    }
  };

  return (
    <PageFrame>
        <PageIntro
          eyebrow="ATLAS · G02 / SEARCH"
          title={
            <>
              把想看的世界，
              <br />
              先说清楚。
            </>
          }
          lede="搜索是 ATLAS 的入口，而不是附属功能。当前 /search 已支持查询参数与壳层导航索引；跨世界的内容搜索投影、实体索引与排序尚未接入。"
          aside={
            <>
              <span>URL State / ?q=…</span>
              <span>Shell Index / {SHELL_INDEX.length} 个入口</span>
              <span>Content Index / 尚未接入</span>
            </>
          }
        />

        <form className={styles.searchForm} role="search" onSubmit={handleSubmit} key={query}>
          <label className={styles.searchField}>
            <SearchIcon size={19} />
            <span className="srOnly">搜索壳层页面、世界或路径</span>
            <input
              className={styles.searchInput}
              type="search"
              name="q"
              defaultValue={query}
              placeholder="输入页面名、世界或路径，例如：展馆 / museum"
              autoComplete="off"
            />
          </label>
          <Button type="submit" variant="primary">
            搜索壳层
          </Button>
        </form>

        {query ? (
          <>
            <div className={styles.quickRow}>
              <span>
                当前查询：<strong style={{ color: 'var(--text)' }}>{query}</strong>
              </span>
              <Link to="/search" className={styles.quickChip}>
                清除查询
              </Link>
            </div>

            <section className={styles.resultSection} aria-label="内容搜索结果空态">
              <EmptyStatePanel
                index="Q"
                statusTone="pending"
                statusLabel="内容搜索待接入"
                title={`「${query}」尚未进入内容索引`}
                actions={
                  <>
                    <ButtonLink to="/" variant="primary">
                      回到地球画布
                    </ButtonLink>
                    <ButtonLink to="/about" variant="ghost">
                      了解当前壳层
                    </ButtonLink>
                  </>
                }
                note="查询词已写入 URL 参数 q，刷新或分享链接后仍会保留；当前不会请求不存在的内容搜索接口。"
              >
                <p>
                  URL 状态已经生效，但业务实体搜索（地球图层、城市、地点、展馆、作品、编年事件与人物）要等搜索投影任务接入后才会返回结果。当前不会用本地假数据模拟内容命中。
                </p>
              </EmptyStatePanel>
            </section>

            {matches.length > 0 ? (
              <section aria-labelledby="shell-matches-title" className={styles.matchSection}>
                <div className={editorial.sectionHead}>
                  <h2 id="shell-matches-title">壳层导航匹配</h2>
                  <span>Shell Routes Only · 非内容搜索结果</span>
                </div>
                <div className={styles.resultGroup}>
                  {matches.map((entry) => (
                    <Link key={entry.routeId} to={entry.path} className={styles.resultRow}>
                      <strong>{entry.title}</strong>
                      <span>
                        {entry.group} · {entry.path}
                      </span>
                    </Link>
                  ))}
                </div>
              </section>
            ) : null}
          </>
        ) : (
          <>
            <div className={styles.quickRow}>
              <span>可以试试：</span>
              {QUICK_SUGGESTIONS.map((item) => (
                <Link key={item} to={`/search?q=${encodeURIComponent(item)}`} className={styles.quickChip}>
                  {item}
                </Link>
              ))}
            </div>

            <section aria-labelledby="search-how-title">
              <div className={editorial.sectionHead}>
                <h2 id="search-how-title">这个搜索壳层现在能做什么</h2>
                <span>Shell Capability · Task 1.8</span>
              </div>
              <div className={editorial.grid3}>
                <article className={editorial.plainCard}>
                  <span className={editorial.indexLabel}>01 / URL STATE</span>
                  <h3>保存查询参数</h3>
                  <p>提交后写入 ?q=…，刷新和分享链接都会保留查询词；空提交会回到干净的 /search。</p>
                </article>
                <article className={editorial.plainCard}>
                  <span className={editorial.indexLabel}>02 / SHELL INDEX</span>
                  <h3>检索壳层导航</h3>
                  <p>可以按页面名、世界名、路径或路由 ID 查找 {SHELL_INDEX.length} 个公开壳层入口，结果会明确标注「壳层导航」。</p>
                </article>
                <article className={editorial.plainCard}>
                  <span className={editorial.indexLabel}>03 / CONTENT INDEX</span>
                  <h3>内容搜索待接入</h3>
                  <p>跨地球、城市、展馆与编年的实体搜索需要后端搜索投影；当前不会返回伪造的结果或推荐内容。</p>
                </article>
              </div>
            </section>
          </>
        )}

        <PageFooter />
      </PageFrame>
  );
}
