import {
  Component,
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { Link, useSearchParams } from 'react-router';
import { createPortal } from 'react-dom';
import { PageFooter } from '../../../shared/components/PageFooter';
import { StatusChip } from '../../../shared/components/StatusChip';
import { Kbd } from '../../../shared/components/Kbd';
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CloseIcon,
  InfoIcon,
  RefreshIcon,
  ShieldIcon,
} from '../../../shared/components/Icons';
import { MuseumArtPlate } from './MuseumArtPlate';
import {
  getVirtualWork,
  MUSEUM_THEMES,
  normalizeMuseumTheme,
  normalizeVirtualView,
  VIRTUAL_PAVILION_PROTOTYPE,
  type MuseumThemeId,
  type VirtualPavilionViewMode,
  type VirtualPavilionWork,
} from './museumPrototypeData';
import { usePavilionSpaceCapability } from './usePavilionSpace';
import { useImmersiveDialog } from './useImmersiveDialog';
import type { HallCameraHandle } from './VirtualHall3D';
import styles from './VirtualPavilionPage.module.css';

const LazyVirtualHall3D = lazy(() =>
  import('./VirtualHall3D').then((module) => ({ default: module.VirtualHall3D })),
);

const PAVILION = VIRTUAL_PAVILION_PROTOTYPE;
const TOTAL_WORKS_LABEL = String(PAVILION.works.length).padStart(2, '0');

interface SpaceFallbackProps {
  title: string;
  message: string;
  onRetry: () => void;
  onBack: () => void;
  testId: string;
}

function SpaceFallback({ title, message, onRetry, onBack, testId }: SpaceFallbackProps) {
  return (
    <div className={styles.spaceFallback} role="alert" data-testid={testId}>
      <InfoIcon size={24} />
      <p className={styles.fallbackTitle}>{title}</p>
      <p className={styles.fallbackText}>{message}</p>
      <div className={styles.fallbackActions}>
        <button type="button" className={styles.fallbackPrimary} onClick={onRetry}>
          <RefreshIcon size={16} />
          重试空间展厅
        </button>
        <button type="button" className={styles.fallbackSecondary} onClick={onBack}>
          返回画廊视图
        </button>
      </div>
    </div>
  );
}

interface SpaceBoundaryProps {
  children: ReactNode;
  onRetry: () => void;
  onBack: () => void;
}

interface SpaceBoundaryState {
  failed: boolean;
}

class MuseumSpaceBoundary extends Component<SpaceBoundaryProps, SpaceBoundaryState> {
  state: SpaceBoundaryState = { failed: false };

  static getDerivedStateFromError(): SpaceBoundaryState {
    return { failed: true };
  }

  componentDidCatch() {
    // 错误边界负责降级展示；画廊与文字视图保持可用。
  }

  private handleRetry = () => {
    this.props.onRetry();
  };

  render() {
    if (this.state.failed) {
      return (
        <SpaceFallback
          title="空间展厅加载失败"
          message="3D 资源加载或初始化未完成，可能是设备内存受限或图形进程被中断。画廊与文字视图仍可完整浏览。"
          onRetry={this.handleRetry}
          onBack={this.props.onBack}
          testId="space-error-fallback"
        />
      );
    }
    return this.props.children;
  }
}

function formatOrder(order: number) {
  return String(order).padStart(2, '0');
}

export function MuseumVirtualPavilionPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const rawView = normalizeVirtualView(searchParams.get('view'));
  const theme = normalizeMuseumTheme(searchParams.get('theme'));
  const selectedWork = getVirtualWork(searchParams.get('work'));
  const selectedWorkId = selectedWork?.id ?? null;
  const capability = usePavilionSpaceCapability();
  const wantsSpace = rawView === 'space';
  const effectiveView: VirtualPavilionViewMode = wantsSpace && !capability.supported ? 'gallery' : rawView;
  const spaceActive = effectiveView === 'space' && capability.supported;

  const [contextLost, setContextLost] = useState(false);
  const [boundaryKey, setBoundaryKey] = useState(0);
  const [autoTour, setAutoTour] = useState(false);
  const [resetSignal, setResetSignal] = useState(0);
  const [announcement, setAnnouncement] = useState('');
  const [blockedNotice, setBlockedNotice] = useState(false);
  const cameraRef = useRef<HallCameraHandle>(null);

  const currentTheme = useMemo(
    () => MUSEUM_THEMES.find((item) => item.id === theme) ?? MUSEUM_THEMES[0],
    [theme],
  );

  const updateQuery = useCallback(
    (patch: Record<string, string | null>) => {
      const next = new URLSearchParams(searchParams);
      Object.entries(patch).forEach(([key, value]) => {
        if (value === null) next.delete(key);
        else next.set(key, value);
      });
      setSearchParams(next, { replace: true });
    },
    [searchParams, setSearchParams],
  );

  const setTheme = useCallback(
    (nextTheme: MuseumThemeId) => {
      const definition = MUSEUM_THEMES.find((item) => item.id === nextTheme);
      updateQuery({ theme: nextTheme === 'ink-mineral' ? null : nextTheme });
      if (definition) setAnnouncement(`已切换至「${definition.label}」主题`);
    },
    [updateQuery],
  );

  const closeSpaceView = useCallback(() => {
    setAutoTour(false);
    setContextLost(false);
    updateQuery({ view: null });
    setAnnouncement('已退出空间展厅，返回画廊视图。');
  }, [updateQuery]);

  const dialogRef = useImmersiveDialog(spaceActive, closeSpaceView);

  useEffect(() => {
    if (!wantsSpace || capability.supported) return;
    const next = new URLSearchParams(searchParams);
    next.delete('view');
    setSearchParams(next, { replace: true });
  }, [capability.supported, searchParams, setSearchParams, wantsSpace]);

  const handleViewChange = (nextView: VirtualPavilionViewMode) => {
    if (nextView === 'space') {
      if (!capability.supported) {
        setBlockedNotice(true);
        setAnnouncement(capability.message);
        return;
      }
      setBlockedNotice(false);
      setAutoTour(false);
      setContextLost(false);
      setBoundaryKey((value) => value + 1);
      setResetSignal((value) => value + 1);
      updateQuery({ view: 'space' });
      setAnnouncement('已进入空间展厅，按 Escape 可随时退出。');
      return;
    }
    setAutoTour(false);
    setBlockedNotice(false);
    updateQuery({ view: nextView === 'gallery' ? null : nextView });
    setAnnouncement(nextView === 'text' ? '已切换到文字视图。' : '已切换到画廊视图。');
  };

  const handleSwitchFromOverlay = (nextView: 'gallery' | 'text') => {
    setAutoTour(false);
    setContextLost(false);
    updateQuery({ view: nextView === 'gallery' ? null : 'text' });
    setAnnouncement(nextView === 'text' ? '已切换到文字视图。' : '已切换到画廊视图。');
  };

  const handleOpenWork = (work: VirtualPavilionWork) => {
    updateQuery({ work: work.id });
    setAnnouncement(`已打开《${work.title}》作品说明。`);
  };

  const handleCloseWork = () => {
    const closingId = selectedWorkId;
    updateQuery({ work: null });
    if (closingId) {
      window.setTimeout(() => {
        const trigger = document.querySelector<HTMLElement>(`[data-work-open="${closingId}"]`);
        trigger?.focus({ preventScroll: true });
      }, 0);
    }
  };

  const handleStepWork = (delta: number) => {
    const works = PAVILION.works;
    if (works.length === 0) return;
    const currentIndex = works.findIndex((work) => work.id === selectedWorkId);
    const nextIndex =
      currentIndex < 0
        ? delta >= 0
          ? 0
          : works.length - 1
        : (currentIndex + delta + works.length) % works.length;
    const nextWork = works[nextIndex];
    if (!nextWork) return;
    if (autoTour) setAutoTour(false);
    updateQuery({ work: nextWork.id });
    setAnnouncement(`已切换到第 ${nextWork.order} 件《${nextWork.title}》。`);
  };

  const handleToggleAutoTour = () => {
    const next = !autoTour;
    setAutoTour(next);
    if (next) {
      setAnnouncement('自动巡游已开始，可随时暂停。');
      const first = selectedWork ?? PAVILION.works[0];
      if (first) updateQuery({ work: first.id });
    } else {
      setAnnouncement('自动巡游已暂停。');
    }
  };

  const handleSpaceInterrupt = () => {
    if (autoTour) {
      setAutoTour(false);
      setAnnouncement('已暂停自动巡游。');
    }
  };

  const handleSpaceSelectWork = (workId: string) => {
    updateQuery({ work: workId });
    setAutoTour(false);
    const work = getVirtualWork(workId);
    if (work) setAnnouncement(`已靠近第 ${work.order} 件《${work.title}》。`);
  };

  const handleTourSelect = (workId: string) => {
    updateQuery({ work: workId });
  };

  const handleContextLost = () => {
    setContextLost(true);
    setAutoTour(false);
    setAnnouncement('WebGL 上下文已丢失，已卸载空间展厅，可重试或返回画廊。');
  };

  const handleRetrySpace = () => {
    setContextLost(false);
    setAutoTour(false);
    setBoundaryKey((value) => value + 1);
    setResetSignal((value) => value + 1);
    setAnnouncement('正在重试空间展厅。');
  };

  const handleBackFromFallback = () => {
    setContextLost(false);
    closeSpaceView();
  };

  const handleResetCamera = () => {
    setAutoTour(false);
    updateQuery({ work: null });
    setResetSignal((value) => value + 1);
    cameraRef.current?.reset();
    setAnnouncement('已回到入口并重置视角。');
  };

  useEffect(() => {
    if (!spaceActive) return undefined;
    const onArrowKey = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      const directions: Record<string, 'forward' | 'back' | 'left' | 'right'> = {
        ArrowUp: 'forward',
        ArrowDown: 'back',
        ArrowLeft: 'left',
        ArrowRight: 'right',
      };
      const direction = directions[event.key];
      if (!direction || contextLost) return;
      const target = event.target;
      if (target instanceof Element && target.closest('input, textarea, select, [contenteditable="true"]')) {
        return;
      }
      event.preventDefault();
      if (autoTour) {
        setAutoTour(false);
        setAnnouncement('已暂停自动巡游。');
      }
      cameraRef.current?.move(direction);
    };
    document.addEventListener('keydown', onArrowKey);
    return () => document.removeEventListener('keydown', onArrowKey);
  }, [autoTour, contextLost, spaceActive]);

  const showBlockedNotice = blockedNotice && !capability.supported;
  const themeLabel = currentTheme?.label ?? '墨绿';
  const themeNote = currentTheme?.note ?? '';

  const detailPanel = selectedWork ? (
    <aside
      className={
        effectiveView === 'text' ? `${styles.workPanel} ${styles.workPanelText}` : styles.workPanel
      }
      aria-label="作品说明"
      data-testid="virtual-work-detail"
    >
      {effectiveView !== 'text' ? (
        <div className={styles.panelArt} data-museum-theme={theme}>
          <MuseumArtPlate
            variant={selectedWork.variant}
            className={styles.panelArtSvg}
            label={`《${selectedWork.title}》原创抽象结构样张`}
          />
        </div>
      ) : null}
      <div className={styles.panelBody}>
        <div className={styles.panelHead}>
          <div>
            <p className={styles.panelKicker}>
              WORK {formatOrder(selectedWork.order)} / {TOTAL_WORKS_LABEL} · 作品说明
            </p>
            <h3 className={styles.panelTitle}>{selectedWork.title}</h3>
          </div>
          <button
            type="button"
            className={styles.iconButton}
            aria-label="关闭作品说明"
            onClick={handleCloseWork}
          >
            <CloseIcon size={18} />
          </button>
        </div>
        <p className={styles.panelMedium}>
          {selectedWork.medium} · 排序 {formatOrder(selectedWork.order)}
        </p>
        <p className={styles.panelDesc}>{selectedWork.description}</p>
        <p className={styles.panelDesc}>{selectedWork.detailedDescription}</p>
        <dl className={styles.panelFields}>
          <div>
            <dt>上传者</dt>
            <dd>{selectedWork.uploader}</dd>
          </div>
          <div>
            <dt>权利声明</dt>
            <dd>{selectedWork.rights}</dd>
          </div>
          <div>
            <dt>所属虚拟展馆</dt>
            <dd>
              {PAVILION.title} · {PAVILION.curator}
            </dd>
          </div>
          <div>
            <dt>数据状态</dt>
            <dd>结构样张 · 非真实用户 · 非真实馆藏 · 未接入业务数据</dd>
          </div>
        </dl>
        <div className={styles.panelActions}>
          <button type="button" className={styles.panelActionButton} onClick={() => handleStepWork(-1)}>
            <ArrowLeftIcon size={15} />
            上一件
          </button>
          <button type="button" className={styles.panelActionButton} onClick={() => handleStepWork(1)}>
            下一件
            <ArrowRightIcon size={15} />
          </button>
          <button
            type="button"
            className={styles.panelSpaceButton}
            onClick={() => handleViewChange('space')}
          >
            在空间展厅查看
          </button>
        </div>
      </div>
    </aside>
  ) : null;

  const inlineLayer = (
    <div
      className={styles.inlineLayer}
      aria-hidden={spaceActive ? true : undefined}
      inert={spaceActive ? true : undefined}
    >
      <div className={styles.topStrip}>
          <div className={`${styles.container} ${styles.topStripInner}`}>
            <Link to="/museum/virtual" className={styles.backLink}>
              <ArrowLeftIcon size={16} />
              返回虚拟展馆大厅
            </Link>
            <span className={styles.curatedBadge} data-testid="curated-badge">
              <ShieldIcon size={15} />
              用户策展 · 虚拟展馆
            </span>
            <div className={styles.viewSwitch} role="group" aria-label="虚拟展馆视图">
              <button
                type="button"
                className={
                  effectiveView === 'gallery' ? styles.viewButtonActive : styles.viewButton
                }
                aria-pressed={effectiveView === 'gallery'}
                onClick={() => handleViewChange('gallery')}
              >
                画廊
              </button>
              <button
                type="button"
                className={effectiveView === 'text' ? styles.viewButtonActive : styles.viewButton}
                aria-pressed={effectiveView === 'text'}
                onClick={() => handleViewChange('text')}
              >
                文字
              </button>
              <button
                type="button"
                className={
                  effectiveView === 'space' ? styles.viewButtonActive : styles.viewButton
                }
                aria-pressed={effectiveView === 'space'}
                data-testid="view-space"
                onClick={() => handleViewChange('space')}
              >
                空间展厅
              </button>
            </div>
          </div>
        </div>

      <header className={styles.masthead}>
        <div className={styles.hero}>
          <div className={`${styles.container} ${styles.heroGrid}`}>
            <div className={styles.heroMain}>
              <p className={styles.heroKicker}>VIRTUAL PAVILION · 用户策展 · 结构样张</p>
              <h1 className={styles.heroTitle}>{PAVILION.title}</h1>
              <p className={styles.heroSubtitle}>{PAVILION.subtitle}</p>
              <p className={styles.heroDisclosure}>{PAVILION.disclosure}</p>
            </div>
            <div className={styles.heroAside}>
              <p className={styles.curator}>{PAVILION.curator}</p>
              <p className={styles.statement}>{PAVILION.statement}</p>
              <div className={styles.themeGroup} role="group" aria-label="展厅主题">
                {MUSEUM_THEMES.map((themeOption) => (
                  <button
                    key={themeOption.id}
                    type="button"
                    className={
                      theme === themeOption.id ? styles.themeButtonActive : styles.themeButton
                    }
                    aria-pressed={theme === themeOption.id}
                    data-testid={`theme-${themeOption.id}`}
                    onClick={() => setTheme(themeOption.id)}
                  >
                    <span
                      className={styles.themeSwatch}
                      data-theme={themeOption.id}
                      aria-hidden="true"
                    />
                    {themeOption.label}
                  </button>
                ))}
              </div>
              <p className={styles.themeNote}>
                当前主题：{themeLabel} · {themeNote}
              </p>
            </div>
          </div>
          <div className={`${styles.container} ${styles.heroFoot}`}>
            <p className={styles.capabilityNote} data-testid="space-capability-note">
              {capability.supported
                ? '空间展厅可用：桌面端 WebGL 2 已就绪，进入时按需加载 3D 资源；移动端、省流量与减少动态效果下默认保持画廊。'
                : `空间展厅当前不可用：${capability.message}`}
            </p>
            {showBlockedNotice ? (
              <p className={styles.blockedNotice} role="status" data-testid="space-blocked-reason">
                <InfoIcon size={16} />
                {capability.message}
              </p>
            ) : null}
          </div>
        </div>
      </header>

      <div className={styles.readingArea}>
        <div className={styles.container}>
          <section className={styles.viewIntro} aria-label="展馆简介与当前视图">
            <div className={styles.viewIntroHead}>
              <div>
                <p className={styles.sectionKicker}>
                  {effectiveView === 'text' ? 'TEXT VIEW · 文字视图' : 'GALLERY VIEW · 画廊视图'}
                </p>
                <h2 className={styles.sectionTitle}>
                  {effectiveView === 'text'
                    ? '先读一行字，再看一件作品。'
                    : '五件样张，按排序展开。'}
                </h2>
              </div>
              <div className={styles.chipRow}>
                <StatusChip tone="curated">用户策展 · 虚拟展馆</StatusChip>
                <StatusChip tone="preview">结构样张</StatusChip>
              </div>
            </div>
            <p className={styles.sectionLead}>
              {effectiveView === 'text'
                ? '文字视图与画廊并列：按作品排序连续阅读题注、上传者与权利声明，不依赖 WebGL、自动播放或大幅图像。点击条目同样展开作品说明。'
                : '五件原创抽象图版按排序陈列。点击图版展开规格、策展说明、上传者与权利声明；受控主题只改变展陈光线，不改变作品本身的抽象语言。'}
            </p>
          </section>

          {effectiveView === 'text' ? (
            <section aria-label="文字视图作品列表">
              <ol className={styles.workTextList}>
                {PAVILION.works.map((work) => {
                  const isSelected = work.id === selectedWorkId;
                  return (
                    <li key={work.id}>
                      <button
                        type="button"
                        className={
                          isSelected ? styles.workTextButtonActive : styles.workTextButton
                        }
                        aria-pressed={isSelected}
                        data-work-open={work.id}
                        data-testid={`work-text-${work.id}`}
                        onClick={() => handleOpenWork(work)}
                      >
                        <span className={styles.workTextIndex}>
                          WORK {formatOrder(work.order)}
                        </span>
                        <span className={styles.workTextBody}>
                          <span className={styles.workTextTitle}>{work.title}</span>
                          <span className={styles.workTextDesc}>{work.description}</span>
                          <span className={styles.workTextMeta}>{work.medium}</span>
                          <span className={styles.workTextMeta}>上传者 · {work.uploader}</span>
                          <span className={styles.workTextRights}>{work.rights}</span>
                        </span>
                        <span className={styles.workTextArrow} aria-hidden="true">
                          <ArrowRightIcon size={18} />
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ol>
            </section>
          ) : (
            <section aria-label="画廊视图作品">
              <div className={styles.workGrid}>
                {PAVILION.works.map((work) => {
                  const isSelected = work.id === selectedWorkId;
                  const isFeatured = work.order === 1;
                  return (
                    <article
                      key={work.id}
                      className={
                        isFeatured ? styles.workCardFeatured : styles.workCardStandard
                      }
                    >
                      <button
                        type="button"
                        className={
                          isSelected ? styles.workButtonSelected : styles.workButton
                        }
                        aria-pressed={isSelected}
                        data-work-open={work.id}
                        data-testid={`work-card-${work.id}`}
                        onClick={() => handleOpenWork(work)}
                      >
                        <span
                          className={styles.workArtFrame}
                          data-museum-theme={theme}
                        >
                          <MuseumArtPlate
                            variant={work.variant}
                            className={styles.workArt}
                            label={`《${work.title}》原创抽象结构样张`}
                          />
                          <span className={styles.workOrderBadge} aria-hidden="true">
                            {formatOrder(work.order)}
                          </span>
                        </span>
                        <span className={styles.workMeta}>
                          <span className={styles.workKicker}>
                            WORK {formatOrder(work.order)} / {TOTAL_WORKS_LABEL} · 结构样张
                          </span>
                          <span className={styles.workTitle}>{work.title}</span>
                          <span className={styles.workMedium}>{work.medium}</span>
                          <span className={styles.workDesc}>{work.description}</span>
                          <span className={styles.workUploader}>上传者 · {work.uploader}</span>
                          <span className={styles.workRightsSummary}>{work.rightsSummary}</span>
                          <span className={styles.workCta}>
                            {isSelected ? '已展开作品说明' : '查看作品说明'}
                            <ArrowRightIcon size={15} />
                          </span>
                        </span>
                      </button>
                    </article>
                  );
                })}
              </div>
            </section>
          )}

          {detailPanel}

          <section className={styles.boundarySection} aria-label="策展边界与后续接入">
            <div>
              <p className={styles.sectionKicker}>CURATORIAL BOUNDARY · 策展边界</p>
              <h2 className={styles.sectionTitle}>这是一个结构样张，不是公开展馆。</h2>
            </div>
            <div className={styles.boundaryGrid}>
              <p className={styles.boundaryText}>
                本页只验证虚拟展馆的馆名与策展人版式、题注字段、排序切换、四套受控主题、画廊/文字/空间三视图，以及 WebGL 2 能力判定与降级路径。所有作品均为 ATLAS 原创抽象图版，不指向真实作者、馆藏或机构。
              </p>
              <p className={styles.boundaryText}>
                当前不包含真实用户策展、上传、作品审核、公开分享链接或业务数据；空间视图仅在桌面端能力就绪时按需加载 Three/R3F，失败或上下文丢失时卸载 3D 并保留画廊与文字等价视图。
              </p>
            </div>
          </section>

          <PageFooter />
        </div>
      </div>
    </div>
  );

  return (
    <div
      className={styles.page}
      data-museum-theme={theme}
      data-testid="virtual-pavilion-page"
    >
      {inlineLayer}

      {spaceActive
        ? createPortal(
            <div
              ref={dialogRef}
          className={styles.spaceOverlay}
          role="dialog"
          aria-modal="true"
          aria-label={`${PAVILION.title} 空间展厅`}
          tabIndex={-1}
          data-testid="virtual-space-overlay"
          data-museum-theme={theme}
        >
          <div className={styles.spaceTopbar}>
            <div className={styles.spaceTopLeft}>
              <button
                type="button"
                className={styles.overlayExitButton}
                data-testid="exit-space-overlay"
                onClick={closeSpaceView}
              >
                <CloseIcon size={16} />
                退出展厅
                <Kbd>Esc</Kbd>
              </button>
              <span className={styles.curatedBadge} data-testid="overlay-curated-badge">
                <ShieldIcon size={15} />
                用户策展 · 虚拟展馆
              </span>
            </div>
            <div className={styles.spaceTopCenter}>
              <span className={styles.spaceTopTitle}>{PAVILION.title}</span>
              <span className={styles.spaceTopDivider} aria-hidden="true">
                /
              </span>
              <span className={styles.spaceTopSub}>空间展厅 · 结构样张</span>
            </div>
            <div className={styles.spaceTopRight} role="group" aria-label="切换展馆视图">
              <button
                type="button"
                className={styles.overlayViewButton}
                onClick={() => handleSwitchFromOverlay('gallery')}
              >
                画廊
              </button>
              <button
                type="button"
                className={styles.overlayViewButton}
                onClick={() => handleSwitchFromOverlay('text')}
              >
                文字
              </button>
            </div>
          </div>

          <div className={styles.spaceMain}>
            <div className={styles.spaceStageColumn}>
              <div className={styles.spaceStageFrame}>
                {contextLost ? (
                  <SpaceFallback
                    title="空间展厅图形上下文已中断"
                    message="为避免反复占用 GPU，当前已卸载 3D 展厅并释放 WebGL 上下文。可重试空间展厅，或返回画廊继续浏览。"
                    onRetry={handleRetrySpace}
                    onBack={handleBackFromFallback}
                    testId="space-context-lost-fallback"
                  />
                ) : (
                  <MuseumSpaceBoundary
                    key={boundaryKey}
                    onRetry={handleRetrySpace}
                    onBack={handleBackFromFallback}
                  >
                    <Suspense
                      fallback={
                        <div className={styles.spaceLoading} data-testid="space-loading" role="status">
                          <span className={styles.loadingRing} aria-hidden="true" />
                          正在进入空间展厅…
                        </div>
                      }
                    >
                      <LazyVirtualHall3D
                        ref={cameraRef}
                        theme={theme}
                        works={PAVILION.works}
                        selectedWorkId={selectedWorkId}
                        resetSignal={resetSignal}
                        autoTour={autoTour}
                        onSelectWork={handleSpaceSelectWork}
                        onAutoTourAdvance={handleTourSelect}
                        onUserInterrupt={handleSpaceInterrupt}
                        onContextLost={handleContextLost}
                      />
                    </Suspense>
                  </MuseumSpaceBoundary>
                )}
                {!contextLost ? (
                  <p className={styles.stageHint} aria-hidden="true">
                    <span>拖拽环视 · 方向键移动</span>
                    <span>WebGL 2 · 按需加载</span>
                  </p>
                ) : null}
              </div>
            </div>

            <aside className={styles.spaceSidebar} aria-label="空间展厅导览">
              <div>
                <p className={styles.sidebarKicker}>SPACE GUIDE · 空间导览</p>
                <h2 className={styles.sidebarTitle}>{PAVILION.title}</h2>
                <p className={styles.sidebarSubtitle}>{PAVILION.subtitle}</p>
              </div>

              <div className={styles.sidebarSection}>
                <button
                  type="button"
                  className={autoTour ? styles.tourButtonActive : styles.tourButton}
                  data-testid="toggle-auto-tour"
                  aria-pressed={autoTour}
                  disabled={contextLost}
                  onClick={handleToggleAutoTour}
                >
                  {autoTour ? '暂停自动巡游' : '开始自动巡游'}
                </button>
                <p className={styles.controlHint}>
                  {autoTour
                    ? '自动巡游中 · 约每 4.8 秒移向下一件；拖拽画面、按方向键或暂停按钮立即停止。'
                    : '自动巡游默认关闭。拖拽画面可环视，方向键或下方按钮可移动，点击编号热点查看作品。'}
                </p>
              </div>

              <div className={styles.sidebarSection}>
                <p className={styles.sidebarKicker}>VIEW CONTROLS · 视角控制</p>
                <div className={styles.dpad} role="group" aria-label="空间移动控制">
                  <span aria-hidden="true" />
                  <button
                    type="button"
                    className={styles.dpadButton}
                    disabled={contextLost}
                    onClick={() => {
                      handleSpaceInterrupt();
                      cameraRef.current?.move('forward');
                    }}
                  >
                    ↑ 前移
                  </button>
                  <span aria-hidden="true" />
                  <button
                    type="button"
                    className={styles.dpadButton}
                    disabled={contextLost}
                    onClick={() => {
                      handleSpaceInterrupt();
                      cameraRef.current?.move('left');
                    }}
                  >
                    ← 左移
                  </button>
                  <button
                    type="button"
                    className={styles.dpadResetButton}
                    disabled={contextLost}
                    onClick={handleResetCamera}
                  >
                    重置视角
                  </button>
                  <button
                    type="button"
                    className={styles.dpadButton}
                    disabled={contextLost}
                    onClick={() => {
                      handleSpaceInterrupt();
                      cameraRef.current?.move('right');
                    }}
                  >
                    右移 →
                  </button>
                  <span aria-hidden="true" />
                  <button
                    type="button"
                    className={styles.dpadButton}
                    disabled={contextLost}
                    onClick={() => {
                      handleSpaceInterrupt();
                      cameraRef.current?.move('back');
                    }}
                  >
                    ↓ 后移
                  </button>
                  <span aria-hidden="true" />
                </div>
              </div>

              <div className={styles.sidebarSection}>
                <p className={styles.sidebarKicker}>THEME · 展厅主题</p>
                <div className={styles.themeGroup} role="group" aria-label="空间展厅主题">
                  {MUSEUM_THEMES.map((themeOption) => (
                    <button
                      key={themeOption.id}
                      type="button"
                      className={
                        theme === themeOption.id ? styles.themeButtonActive : styles.themeButton
                      }
                      aria-pressed={theme === themeOption.id}
                      onClick={() => setTheme(themeOption.id)}
                    >
                      <span
                        className={styles.themeSwatch}
                        data-theme={themeOption.id}
                        aria-hidden="true"
                      />
                      {themeOption.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className={styles.sidebarSection}>
                <div className={styles.sidebarWork} data-testid="space-work-panel" aria-live="polite">
                  {selectedWork ? (
                    <>
                      <p className={styles.sidebarKicker}>
                        WORK {formatOrder(selectedWork.order)} / {TOTAL_WORKS_LABEL} · 当前作品
                      </p>
                      <h3 className={styles.sidebarWorkTitle}>{selectedWork.title}</h3>
                      <p className={styles.sidebarWorkDesc}>{selectedWork.description}</p>
                      <p className={styles.sidebarWorkMeta}>{selectedWork.medium}</p>
                      <p className={styles.sidebarWorkMeta}>上传者 · {selectedWork.uploader}</p>
                      <p className={styles.sidebarWorkRights}>{selectedWork.rights}</p>
                      <div className={styles.sidebarWorkActions}>
                        <button
                          type="button"
                          className={styles.stageButton}
                          onClick={() => handleStepWork(-1)}
                        >
                          上一件
                        </button>
                        <button
                          type="button"
                          className={styles.stageButton}
                          onClick={() => handleStepWork(1)}
                        >
                          下一件
                        </button>
                        <button
                          type="button"
                          className={styles.stageButtonQuiet}
                          onClick={() => updateQuery({ work: null })}
                        >
                          关闭说明
                        </button>
                      </div>
                    </>
                  ) : (
                    <>
                      <p className={styles.sidebarKicker}>ENTRANCE · 入口</p>
                      <h3 className={styles.sidebarWorkTitle}>从入口进入展厅</h3>
                      <p className={styles.sidebarWorkDesc}>
                        点击画面中的编号热点、侧栏“下一件”，或直接使用方向键在展厅中移动。靠近任意作品后，这里会显示题注、上传者与权利声明。
                      </p>
                      <div className={styles.sidebarWorkActions}>
                        <button
                          type="button"
                          className={styles.stagePrimary}
                          onClick={() => handleStepWork(1)}
                        >
                          从第一件开始
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </div>

              <p className={styles.sidebarBoundary}>{PAVILION.disclosure}</p>
            </aside>
          </div>
            </div>,
            document.body,
          )
        : null}

      <p className="srOnly" role="status" aria-live="polite">
        {announcement}
      </p>
    </div>
  );
}