import { useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { Link, useParams, useSearchParams } from 'react-router';
import { PageFooter } from '../../../shared/components/PageFooter';
import { StatusChip } from '../../../shared/components/StatusChip';
import { Kbd } from '../../../shared/components/Kbd';
import { ArrowLeftIcon, ArrowRightIcon, CloseIcon } from '../../../shared/components/Icons';
import { MuseumArtPlate } from './MuseumArtPlate';
import {
  normalizeChapterIndex,
  normalizeRealGuideView,
  REAL_GUIDE_CHAPTERS,
  REAL_GUIDE_DISCLOSURE,
  type RealGuidePlate,
  type RealGuideViewMode,
} from './museumPrototypeData';
import { useImmersiveDialog } from './useImmersiveDialog';
import styles from './MuseumRealGuidePage.module.css';

function PlateFields({ plate }: { plate: RealGuidePlate }) {
  return (
    <dl className={styles.plateFields}>
      <div>
        <dt>图版编号</dt>
        <dd>{plate.code} / 结构样张</dd>
      </div>
      <div>
        <dt>作者与年代</dt>
        <dd>待 Task 6.1 接入真实数据</dd>
      </div>
      <div>
        <dt>材质与机构</dt>
        <dd>待 Task 6.1 接入真实数据</dd>
      </div>
      <div>
        <dt>来源与许可</dt>
        <dd>当前未接入；本页不声称为真实作品或馆藏</dd>
      </div>
    </dl>
  );
}

export function MuseumRealGuidePage() {
  const params = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const view = normalizeRealGuideView(searchParams.get('view'));
  const chapterIndex = normalizeChapterIndex(searchParams.get('chapter'));
  const chapter = REAL_GUIDE_CHAPTERS[chapterIndex];
  const [plateSelection, setPlateSelection] = useState({
    chapterId: chapter.id,
    plateId: chapter.plates[0].id,
  });
  const [isImmersive, setIsImmersive] = useState(false);
  const immersiveTriggerRef = useRef<HTMLButtonElement>(null);

  const selectedPlate = useMemo(() => {
    const candidate =
      plateSelection.chapterId === chapter.id
        ? chapter.plates.find((plate) => plate.id === plateSelection.plateId)
        : undefined;
    return candidate ?? chapter.plates[0];
  }, [chapter, plateSelection]);

  const selectPlate = (plateId: string) => {
    setPlateSelection({ chapterId: chapter.id, plateId });
  };

  const setQuery = (key: 'view' | 'chapter', value: string | null) => {
    const next = new URLSearchParams(searchParams);
    if (!value) next.delete(key);
    else next.set(key, value);
    setSearchParams(next, { replace: true });
  };

  const setView = (nextView: RealGuideViewMode) => {
    setQuery('view', nextView === 'gallery' ? null : nextView);
  };

  const setChapter = (nextIndex: number) => {
    const clamped = Math.min(Math.max(nextIndex, 0), REAL_GUIDE_CHAPTERS.length - 1);
    setQuery('chapter', clamped === 0 ? null : String(clamped + 1));
  };

  const closeImmersive = () => {
    setIsImmersive(false);
    window.setTimeout(() => immersiveTriggerRef.current?.focus({ preventScroll: true }), 0);
  };

  const dialogRef = useImmersiveDialog(isImmersive, closeImmersive);

  const onDialogKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.target !== dialogRef.current) return;
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      setChapter(chapterIndex + 1);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      setChapter(chapterIndex - 1);
    }
  };

  const prototypePath = `/museum/real/venues/${params.venueId ?? 'prototype-venue'}/exhibitions/${
    params.exhibitionId ?? 'prototype-exhibition'
  }`;

  return (
    <div className={styles.page} data-testid="real-guide-page">
      <div
        className={styles.inlineLayer}
        aria-hidden={isImmersive ? true : undefined}
        inert={isImmersive ? true : undefined}
      >
        <div className={styles.container}>
          <div className={styles.topStrip}>
            <Link to="/museum/real" className={styles.backLink}>
              <ArrowLeftIcon size={16} />
              返回真实场馆目录
            </Link>
            <div className={styles.topChips}>
              <StatusChip tone="demo">结构原型</StatusChip>
              <StatusChip tone="pending">非真实馆藏</StatusChip>
            </div>
          </div>

          <header className={styles.hero}>
            <div className={styles.heroCopy}>
              <p className="eyebrow">MUSEUM · 01 / REAL VENUES · GUIDE PROTOTYPE</p>
              <h1 id="page-title" className={styles.title}>
                真实展览导览，
                <br />
                <span>先让来源在场。</span>
              </h1>
              <p className={styles.lede}>
                用暖石膏与档案纸的阅读面，验证真实展览导览的章节、图版浏览、文字等价视图与可退出沉浸层。所有内容都是明确标注的结构样张，不生成示例真实场馆、真实展览或馆藏作品。
              </p>
              <div className={styles.heroActions}>
                <button
                  ref={immersiveTriggerRef}
                  type="button"
                  className={styles.primaryButton}
                  onClick={() => setIsImmersive(true)}
                  data-testid="enter-real-immersive"
                >
                  进入沉浸导览
                  <ArrowRightIcon size={17} />
                </button>
                <Link to="/museum/real" className={styles.ghostLink}>
                  查看真实场馆空态
                </Link>
              </div>
            </div>

            <aside className={styles.noticeCard} aria-label="原型说明与路径参数">
              <p className="eyebrow">PROTOTYPE DISCLOSURE</p>
              <p className={styles.noticeText}>{REAL_GUIDE_DISCLOSURE}</p>
              <dl className={styles.routeFacts}>
                <div>
                  <dt>当前原型路径</dt>
                  <dd>{prototypePath}</dd>
                </div>
                <div>
                  <dt>URL 状态</dt>
                  <dd>chapter / view（可分享、可返回）</dd>
                </div>
                <div>
                  <dt>数据状态</dt>
                  <dd>无真实场馆数据 · 不构成机构信息</dd>
                </div>
              </dl>
            </aside>
          </header>

          <section className={styles.guide} aria-labelledby="real-guide-chapters-title">
            <div className={styles.guideHead}>
              <div>
                <p className="eyebrow">CHAPTER NAVIGATION</p>
                <h2 id="real-guide-chapters-title" className={styles.sectionTitle}>
                  三章导览，随时可切换阅读方式。
                </h2>
              </div>
              <div className={styles.viewSwitch} role="group" aria-label="导览视图切换">
                <button
                  type="button"
                  className={styles.viewButton}
                  aria-pressed={view === 'gallery'}
                  onClick={() => setView('gallery')}
                >
                  画廊视图
                </button>
                <button
                  type="button"
                  className={styles.viewButton}
                  aria-pressed={view === 'text'}
                  onClick={() => setView('text')}
                >
                  文字视图
                </button>
              </div>
            </div>

            <nav className={styles.chapterRail} aria-label="导览章节">
              {REAL_GUIDE_CHAPTERS.map((item, index) => (
                <button
                  key={item.id}
                  type="button"
                  className={styles.chapterButton}
                  aria-current={index === chapterIndex ? 'step' : undefined}
                  onClick={() => setChapter(index)}
                >
                  <span className={styles.chapterIndex}>{item.index}</span>
                  <span className={styles.chapterName}>{item.title.replace(/。$/, '')}</span>
                  <span className={styles.chapterProgress}>
                    {index === chapterIndex ? '当前章节' : `${item.plates.length} 件图版`}
                  </span>
                </button>
              ))}
            </nav>

            <div
              key={`${chapter.id}-${view}`}
              className={styles.chapterView}
              data-view={view}
              data-testid="real-guide-chapter"
            >
              <div className={styles.chapterIntro}>
                <p className={styles.chapterKicker}>{chapter.kicker}</p>
                <h3 className={styles.chapterTitle}>{chapter.title}</h3>
                <p className={styles.chapterSummary}>{chapter.summary}</p>
              </div>

              {view === 'gallery' ? (
                <div className={styles.plateGrid}>
                  {chapter.plates.map((plate) => (
                    <article key={plate.id} className={styles.plateCard}>
                      <button
                        type="button"
                        className={styles.plateButton}
                        aria-pressed={plate.id === selectedPlate.id}
                        aria-label={`查看图版 ${plate.code} ${plate.title} 说明`}
                        onClick={() => selectPlate(plate.id)}
                      >
                        <span className={styles.plateArtFrame} data-museum-theme="plaster">
                          <MuseumArtPlate
                            variant={plate.variant}
                            className={styles.plateArt}
                            label={`图版 ${plate.code} ${plate.title}：${plate.description}`}
                          />
                        </span>
                        <span className={styles.plateCaption}>
                          <span className={styles.plateCode}>{plate.code} / 结构样张</span>
                          <span className={styles.plateTitle}>{plate.title}</span>
                        </span>
                      </button>
                      <p className={styles.plateNote}>{plate.caption}</p>
                    </article>
                  ))}
                </div>
              ) : (
                <div className={styles.textReader}>
                  {chapter.paragraphs.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                  <ol className={styles.plateList}>
                    {chapter.plates.map((plate) => (
                      <li key={plate.id}>
                        <button
                          type="button"
                          className={styles.plateListButton}
                          aria-pressed={plate.id === selectedPlate.id}
                          onClick={() => selectPlate(plate.id)}
                        >
                          <span className={styles.plateCode}>{plate.code}</span>
                          <span>
                            <strong>{plate.title}</strong>
                            <small>{plate.description}</small>
                          </span>
                        </button>
                      </li>
                    ))}
                  </ol>
                </div>
              )}

              <aside className={styles.plateDetail} aria-label="图版说明" data-testid="real-plate-detail">
                <div className={styles.plateDetailHead}>
                  <div>
                    <p className={styles.chapterKicker}>PLATE NOTES / {selectedPlate.code}</p>
                    <h4 className={styles.plateDetailTitle}>{selectedPlate.title}</h4>
                  </div>
                  <StatusChip tone="demo">非真实馆藏</StatusChip>
                </div>
                <p className={styles.plateDetailBody}>{selectedPlate.description}</p>
                <PlateFields plate={selectedPlate} />
              </aside>
            </div>
          </section>

          <section className={styles.sourceBlock} aria-labelledby="real-guide-source-title">
            <div>
              <p className="eyebrow">SOURCE &amp; RIGHTS</p>
              <h2 id="real-guide-source-title" className={styles.sectionTitle}>
                来源与权利，留在导览里。
              </h2>
              <p>
                真实场馆导览在 Task 6.1 接入可核验数据后，每一件图版都必须显示作者、年代、材质、机构、来源、许可与最后核验时间。当前页面只验证结构，不包含真实来源或作品；空态与缺失标识不会被虚构内容填满。
              </p>
            </div>
            <div className={styles.sourceLinks}>
              <Link to="/sources" className={styles.ghostLink}>
                查看数据与来源规则
              </Link>
              <Link to="/museum" className={styles.ghostLink}>
                回到 MUSEUM 总览
              </Link>
            </div>
          </section>

          <PageFooter />
        </div>
      </div>

      {isImmersive ? (
        <div
          ref={dialogRef}
          className={styles.immersive}
          role="dialog"
          aria-modal="true"
          aria-labelledby="real-immersive-title"
          tabIndex={-1}
          data-testid="real-immersive"
          data-view={view}
          onKeyDown={onDialogKeyDown}
        >
          <header className={styles.immersiveTop}>
            <div className={styles.immersiveBrand}>
              <span className={styles.immersiveBadge}>真实场馆 · 沉浸导览原型</span>
              <span className={styles.immersiveDisclosure}>结构样张 · 非真实馆藏</span>
            </div>
            <div className={styles.immersiveControls}>
              <div className={styles.immersiveViewSwitch} role="group" aria-label="沉浸导览视图切换">
                <button
                  type="button"
                  className={styles.immersiveViewButton}
                  aria-pressed={view === 'gallery'}
                  onClick={() => setView('gallery')}
                >
                  画廊
                </button>
                <button
                  type="button"
                  className={styles.immersiveViewButton}
                  aria-pressed={view === 'text'}
                  onClick={() => setView('text')}
                >
                  文字
                </button>
              </div>
              <button
                type="button"
                className={styles.exitButton}
                onClick={closeImmersive}
                data-testid="exit-real-immersive"
              >
                <CloseIcon size={16} />
                退出沉浸
                <Kbd size="sm" className={styles.exitKbd}>
                  Esc
                </Kbd>
              </button>
            </div>
          </header>

          <div className={styles.immersiveProgress} aria-label="导览进度">
            {REAL_GUIDE_CHAPTERS.map((item, index) => (
              <button
                key={item.id}
                type="button"
                className={styles.progressSegment}
                aria-current={index === chapterIndex ? 'step' : undefined}
                aria-label={`第 ${item.index} 章 ${item.title}`}
                onClick={() => setChapter(index)}
              >
                <span className={styles.progressBar} aria-hidden="true" />
                <span className={styles.progressLabel}>
                  {item.index} / {item.title.replace(/。$/, '')}
                </span>
              </button>
            ))}
          </div>

          <div
            key={`${chapter.id}-${view}-${selectedPlate.id}`}
            className={styles.immersiveStage}
            data-view={view}
          >
            {view === 'gallery' ? (
              <div className={styles.immersiveGallery}>
                <div className={styles.immersiveCopy}>
                  <p className={styles.chapterKicker}>{chapter.kicker}</p>
                  <h2 id="real-immersive-title" className={styles.immersiveTitle}>
                    {chapter.title}
                  </h2>
                  <p className={styles.immersiveSummary}>{chapter.summary}</p>
                  <p className={styles.immersiveParagraph}>{chapter.paragraphs[0]}</p>
                  <div className={styles.plateThumbs} role="group" aria-label="本章图版">
                    {chapter.plates.map((plate) => (
                      <button
                        key={plate.id}
                        type="button"
                        className={styles.plateThumb}
                        aria-pressed={plate.id === selectedPlate.id}
                        onClick={() => selectPlate(plate.id)}
                      >
                        <span>{plate.code}</span>
                        {plate.title}
                      </button>
                    ))}
                  </div>
                  <PlateFields plate={selectedPlate} />
                </div>
                <figure className={styles.immersiveFigure} data-museum-theme="plaster">
                  <MuseumArtPlate
                    variant={selectedPlate.variant}
                    className={styles.immersiveArt}
                    label={`图版 ${selectedPlate.code} ${selectedPlate.title}`}
                  />
                  <figcaption className={styles.immersiveCaption}>
                    <strong>
                      {selectedPlate.code} / {selectedPlate.title}
                    </strong>
                    <span>{selectedPlate.description}</span>
                    <span>{selectedPlate.caption}</span>
                  </figcaption>
                </figure>
              </div>
            ) : (
              <article className={styles.immersiveReader}>
                <p className={styles.chapterKicker}>{chapter.kicker}</p>
                <h2 id="real-immersive-title" className={styles.immersiveTitle}>
                  {chapter.title}
                </h2>
                <p className={styles.immersiveSummary}>{chapter.summary}</p>
                {chapter.paragraphs.map((paragraph) => (
                  <p key={paragraph} className={styles.immersiveParagraph}>
                    {paragraph}
                  </p>
                ))}
                <ol className={styles.immersivePlateList}>
                  {chapter.plates.map((plate) => (
                    <li key={plate.id}>
                      <strong>
                        {plate.code} / {plate.title}
                      </strong>
                      <p>{plate.description}</p>
                      <small>{plate.caption}</small>
                    </li>
                  ))}
                </ol>
              </article>
            )}
          </div>

          <footer className={styles.immersiveFooter}>
            <button
              type="button"
              className={styles.chapterStepButton}
              onClick={() => setChapter(chapterIndex - 1)}
              disabled={chapterIndex === 0}
            >
              <ArrowLeftIcon size={16} />
              上一章
            </button>
            <span className={styles.immersiveHint}>
              {chapter.index} / {String(REAL_GUIDE_CHAPTERS.length).padStart(2, '0')} · 焦点在舞台时可用 ← → 切换章节 · 所有图版均为结构样张
            </span>
            <button
              type="button"
              className={styles.chapterStepButton}
              onClick={() => setChapter(chapterIndex + 1)}
              disabled={chapterIndex === REAL_GUIDE_CHAPTERS.length - 1}
            >
              下一章
              <ArrowRightIcon size={16} />
            </button>
          </footer>
        </div>
      ) : null}
    </div>
  );
}