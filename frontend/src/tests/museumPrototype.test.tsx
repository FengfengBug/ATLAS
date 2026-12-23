import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { act } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { HallCameraHandle } from '../features/museum/prototype/VirtualHall3D';
import {
  DEFAULT_MUSEUM_THEME,
  getVirtualWork,
  MUSEUM_THEMES,
  normalizeChapterIndex,
  normalizeMuseumTheme,
  normalizeRealGuideView,
  normalizeVirtualView,
  REAL_GUIDE_CHAPTERS,
  REAL_GUIDE_PROTOTYPE_PATH,
  VIRTUAL_PAVILION_PROTOTYPE,
  VIRTUAL_PROTOTYPE_PATH,
} from '../features/museum/prototype/museumPrototypeData';
import {
  resolveMuseumSpaceQuality,
  resolvePavilionSpaceCapability,
  resolvePixelRatioCap,
} from '../features/museum/prototype/usePavilionSpace';
import { renderApp } from './renderApp';

interface HallMockProps {
  theme: string;
  selectedWorkId: string | null;
  autoTour: boolean;
  resetSignal: number;
  onSelectWork: (workId: string) => void;
  onAutoTourAdvance: (workId: string) => void;
  onUserInterrupt: () => void;
  onContextLost: () => void;
}

const hallHarness = vi.hoisted(() => ({
  props: null as HallMockProps | null,
  move: vi.fn<(direction: 'forward' | 'back' | 'left' | 'right') => void>(),
  reset: vi.fn<() => void>(),
}));

vi.mock('../features/museum/prototype/VirtualHall3D', async () => {
  const React = await import('react');
  return {
    VirtualHall3D: React.forwardRef<HallCameraHandle, HallMockProps>(function VirtualHall3DMock(props, ref) {
      hallHarness.props = props;
      React.useImperativeHandle(ref, () => ({
        move: hallHarness.move,
        reset: hallHarness.reset,
      }));
      return React.createElement(
        'div',
        { 'data-testid': 'virtual-hall-stub', 'data-theme': props.theme },
        React.createElement('span', { 'data-testid': 'virtual-hall-auto-tour' }, String(props.autoTour)),
        React.createElement(
          'button',
          {
            type: 'button',
            'data-testid': 'stub-context-lost',
            onClick: () => props.onContextLost(),
          },
          '模拟上下文丢失',
        ),
      );
    }),
  };
});

function mockMatchMedia(queries: string[]) {
  const querySet = new Set(queries);
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    writable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: querySet.has(query),
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
}

function mockCanvasContext(kind: 'webgl2' | 'none') {
  Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
    configurable: true,
    writable: true,
    value: vi.fn((contextId: string) => (kind === 'webgl2' && contextId === 'webgl2' ? {} : null)),
  });
}

function mockNavigatorHints(hints: { deviceMemory?: number; hardwareConcurrency?: number; saveData?: boolean }) {
  Object.defineProperty(window.navigator, 'deviceMemory', {
    configurable: true,
    value: hints.deviceMemory,
  });
  Object.defineProperty(window.navigator, 'hardwareConcurrency', {
    configurable: true,
    value: hints.hardwareConcurrency,
  });
  Object.defineProperty(window.navigator, 'connection', {
    configurable: true,
    value: hints.saveData === undefined ? undefined : { saveData: hints.saveData },
  });
}

beforeEach(() => {
  hallHarness.props = null;
  hallHarness.move.mockReset();
  hallHarness.reset.mockReset();
  mockNavigatorHints({ deviceMemory: 8, hardwareConcurrency: 8, saveData: false });
});

describe('Task 2.8 MUSEUM 原型数据与能力判定', () => {
  it('真实导览为 3 章 × 2 张唯一编号的原创结构图版', () => {
    expect(REAL_GUIDE_PROTOTYPE_PATH).toContain('/museum/real/venues/');
    expect(REAL_GUIDE_CHAPTERS).toHaveLength(3);
    const plates = REAL_GUIDE_CHAPTERS.flatMap((chapter) => chapter.plates);
    expect(plates).toHaveLength(6);
    expect(plates.map((plate) => plate.code)).toEqual(['R-01', 'R-02', 'R-03', 'R-04', 'R-05', 'R-06']);
    expect(new Set(plates.map((plate) => plate.id)).size).toBe(6);
    REAL_GUIDE_CHAPTERS.forEach((chapter) => {
      expect(chapter.plates).toHaveLength(2);
      expect(chapter.paragraphs.length).toBeGreaterThanOrEqual(2);
    });
  });

  it('虚拟展馆原型包含 5 件排序作品、策展声明与 4 套受控主题', () => {
    expect(VIRTUAL_PROTOTYPE_PATH).toBe('/museum/virtual/prototype-pavilion');
    expect(VIRTUAL_PAVILION_PROTOTYPE.slug).toBe('prototype-pavilion');
    expect(VIRTUAL_PAVILION_PROTOTYPE.works.map((work) => work.order)).toEqual([1, 2, 3, 4, 5]);
    expect(new Set(VIRTUAL_PAVILION_PROTOTYPE.works.map((work) => work.id)).size).toBe(5);
    expect(VIRTUAL_PAVILION_PROTOTYPE.works.map((work) => work.title)).toEqual([
      '潮线',
      '盐霜',
      '沉积页',
      '回声井',
      '退潮之后',
    ]);
    expect(VIRTUAL_PAVILION_PROTOTYPE.statement.length).toBeLessThanOrEqual(65);
    expect(VIRTUAL_PAVILION_PROTOTYPE.statement.length).toBeGreaterThan(30);
    expect(VIRTUAL_PAVILION_PROTOTYPE.works.every((work) => work.rights.includes('权利声明'))).toBe(true);
    expect(MUSEUM_THEMES.map((theme) => theme.id)).toEqual(['ink-mineral', 'plaster', 'clay', 'night']);
    expect(DEFAULT_MUSEUM_THEME).toBe('ink-mineral');
    expect(normalizeMuseumTheme('unknown')).toBe('ink-mineral');
    expect(normalizeMuseumTheme('night')).toBe('night');
    expect(getVirtualWork('work-03')?.title).toBe('沉积页');
    expect(getVirtualWork('work-99')).toBeUndefined();
  });

  it('URL 视图与章节参数做白名单归一化与边界钳制', () => {
    expect(normalizeRealGuideView('text')).toBe('text');
    expect(normalizeRealGuideView('space')).toBe('gallery');
    expect(normalizeVirtualView('space')).toBe('space');
    expect(normalizeVirtualView('text')).toBe('text');
    expect(normalizeVirtualView('gallery')).toBe('gallery');
    expect(normalizeVirtualView('other')).toBe('gallery');
    expect(normalizeChapterIndex('1')).toBe(0);
    expect(normalizeChapterIndex('2')).toBe(1);
    expect(normalizeChapterIndex('99')).toBe(2);
    expect(normalizeChapterIndex('0')).toBe(0);
    expect(normalizeChapterIndex('abc')).toBe(0);
    expect(normalizeChapterIndex(null)).toBe(0);
  });

  it('空间能力判定严格按 移动端 → 减少动态效果 → 省流量 → WebGL2 顺序短路', () => {
    mockCanvasContext('webgl2');
    mockNavigatorHints({ deviceMemory: 8, hardwareConcurrency: 8, saveData: true });
    mockMatchMedia(['(max-width: 899px)', '(prefers-reduced-motion: reduce)']);
    expect(resolvePavilionSpaceCapability().reason).toBe('mobile-gallery');

    mockMatchMedia(['(prefers-reduced-motion: reduce)']);
    expect(resolvePavilionSpaceCapability().reason).toBe('reduced-motion');

    mockMatchMedia([]);
    expect(resolvePavilionSpaceCapability().reason).toBe('save-data');

    mockNavigatorHints({ deviceMemory: 8, hardwareConcurrency: 8, saveData: false });
    mockCanvasContext('none');
    expect(resolvePavilionSpaceCapability()).toMatchObject({
      supported: false,
      reason: 'webgl2',
    });
    expect(resolvePavilionSpaceCapability().message).toContain('WebGL 2');

    mockCanvasContext('webgl2');
    expect(resolvePavilionSpaceCapability()).toMatchObject({
      supported: true,
      reason: null,
    });
  });

  it('空间画质与像素比按内存、核心数、省流量与指针类型分档', () => {
    mockMatchMedia([]);
    expect(resolveMuseumSpaceQuality()).toBe('high');
    expect(resolvePixelRatioCap('high')).toBe(2);
    expect(resolvePixelRatioCap('balanced')).toBe(1.5);
    expect(resolvePixelRatioCap('lite')).toBe(1);

    mockMatchMedia(['(pointer: coarse)']);
    expect(resolveMuseumSpaceQuality()).toBe('balanced');

    mockMatchMedia([]);
    mockNavigatorHints({ deviceMemory: 4, hardwareConcurrency: 8, saveData: false });
    expect(resolveMuseumSpaceQuality()).toBe('balanced');

    mockNavigatorHints({ deviceMemory: 2, hardwareConcurrency: 8, saveData: false });
    expect(resolveMuseumSpaceQuality()).toBe('lite');

    mockNavigatorHints({ deviceMemory: 8, hardwareConcurrency: 2, saveData: false });
    expect(resolveMuseumSpaceQuality()).toBe('lite');

    mockNavigatorHints({ deviceMemory: 8, hardwareConcurrency: 8, saveData: true });
    expect(resolveMuseumSpaceQuality()).toBe('lite');
  });
});

describe('Task 2.8 M04 真实展览导览页', () => {
  it('章节、图版、文字视图与沉浸层退出均可用，退出后恢复焦点与滚动', async () => {
    const { router } = renderApp([
      '/museum/real/venues/prototype-venue/exhibitions/prototype-exhibition',
    ]);
    const heading = await screen.findByRole('heading', { level: 1 });
    expect(heading).toHaveTextContent('真实展览导览');

    const chapterNav = screen.getByRole('navigation', { name: '导览章节' });
    await act(async () => {
      fireEvent.click(within(chapterNav).getByRole('button', { name: /入口：先看见来源/ }));
    });
    expect(router.state.location.search).toBe('');
    expect(screen.getByTestId('real-plate-detail')).toHaveTextContent('R-01');

    await act(async () => {
      fireEvent.click(within(chapterNav).getByRole('button', { name: /展厅：让作品之间留出距离/ }));
    });
    await waitFor(() => expect(router.state.location.search).toBe('?chapter=2'));
    expect(screen.getByRole('heading', { level: 3 })).toHaveTextContent('展厅：让作品之间留出距离。');
    expect(screen.getByTestId('real-plate-detail')).toHaveTextContent('R-03');

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: '查看图版 R-04 作品与题注 说明' }));
    });
    expect(screen.getByTestId('real-plate-detail')).toHaveTextContent('作品与题注');
    expect(screen.getByTestId('real-plate-detail')).toHaveTextContent('R-04');

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: '文字视图' }));
    });
    await waitFor(() => expect(router.state.location.search).toBe('?chapter=2&view=text'));
    const chapterView = screen.getByTestId('real-guide-chapter');
    expect(chapterView).toHaveAttribute('data-view', 'text');
    expect(within(chapterView).queryByRole('img')).toBeNull();
    expect(within(chapterView).getByRole('list')).toHaveTextContent('R-03');

    const trigger = screen.getByTestId('enter-real-immersive');
    trigger.focus();
    await act(async () => {
      fireEvent.click(trigger);
    });
    const dialog = await screen.findByTestId('real-immersive');
    await waitFor(() => expect(dialog).toHaveFocus());
    expect(document.body.style.overflow).toBe('hidden');
    expect(document.querySelector('[data-focus-mode="true"]')).toBeTruthy();
    expect(screen.getByTestId('real-guide-page').querySelector('[aria-hidden="true"]')).toBeTruthy();

    fireEvent.keyDown(dialog, { key: 'ArrowRight' });
    await waitFor(() => expect(router.state.location.search).toBe('?chapter=3&view=text'));
    expect(within(dialog).getByRole('heading', { level: 2 })).toHaveTextContent('离场：退出也是导览的一部分。');

    fireEvent.keyDown(dialog, { key: 'ArrowLeft' });
    await waitFor(() => expect(router.state.location.search).toBe('?chapter=2&view=text'));

    await act(async () => {
      fireEvent.click(within(dialog).getByRole('button', { name: '画廊' }));
    });
    await waitFor(() => expect(router.state.location.search).toBe('?chapter=2'));
    expect(dialog).toHaveAttribute('data-view', 'gallery');
    expect(within(dialog).getByRole('img', { name: /图版 R-04/ })).toBeInTheDocument();

    await act(async () => {
      fireEvent.click(within(dialog).getByRole('button', { name: /退出沉浸/ }));
    });
    await waitFor(() => expect(screen.queryByTestId('real-immersive')).not.toBeInTheDocument());
    await waitFor(() => expect(trigger).toHaveFocus());
    expect(document.body.style.overflow).toBe('');
    expect(document.querySelector('[data-focus-mode="true"]')).toBeNull();

    await act(async () => {
      fireEvent.click(trigger);
    });
    const secondDialog = await screen.findByTestId('real-immersive');
    await waitFor(() => expect(secondDialog).toHaveFocus());
    fireEvent.keyDown(secondDialog, { key: 'Escape' });
    await waitFor(() => expect(screen.queryByTestId('real-immersive')).not.toBeInTheDocument());
    await waitFor(() => expect(trigger).toHaveFocus());
  });

  it('URL 直接携带章节与视图参数时可直接还原阅读状态', async () => {
    renderApp(['/museum/real/venues/prototype-venue/exhibitions/prototype-exhibition?chapter=3&view=text']);
    const heading = await screen.findByRole('heading', { level: 3 });
    expect(heading).toHaveTextContent('离场：退出也是导览的一部分。');
    expect(screen.getByTestId('real-guide-chapter')).toHaveAttribute('data-view', 'text');
    expect(screen.getByTestId('real-plate-detail')).toHaveTextContent('R-05');
    expect(screen.getByRole('button', { name: '文字视图' })).toHaveAttribute('aria-pressed', 'true');
  });
});

describe('Task 2.8 M07 用户策展虚拟展馆', () => {
  it('画廊、主题、作品面板的上一件/下一件、关闭焦点归还与文字视图均可用', async () => {
    const { router } = renderApp([VIRTUAL_PROTOTYPE_PATH]);
    const heading = await screen.findByRole('heading', { level: 1 });
    expect(heading).toHaveTextContent('潮线之间');
    expect(screen.getByTestId('virtual-pavilion-page')).toHaveAttribute('data-museum-theme', 'ink-mineral');
    expect(screen.getByTestId('curated-badge')).toHaveTextContent('用户策展 · 虚拟展馆');
    expect(screen.getByTestId('space-capability-note')).toHaveTextContent('空间展厅当前不可用');

    const cards = ['01', '02', '03', '04', '05'].map((order) =>
      screen.getByTestId(`work-card-work-${order}`),
    );
    expect(cards).toHaveLength(5);

    const workTwo = screen.getByTestId('work-card-work-02');
    workTwo.focus();
    await act(async () => {
      fireEvent.click(workTwo);
    });
    await waitFor(() => expect(router.state.location.search).toBe('?work=work-02'));
    const detail = screen.getByTestId('virtual-work-detail');
    expect(within(detail).getByRole('heading', { level: 3 })).toHaveTextContent('盐霜');
    expect(within(detail).getByRole('img', { name: /盐霜/ })).toBeInTheDocument();
    expect(detail).toHaveTextContent('权利声明');
    expect(detail).toHaveTextContent('ATLAS 原型策展组（非真实用户）');

    await act(async () => {
      fireEvent.click(within(detail).getByRole('button', { name: /下一件/ }));
    });
    await waitFor(() => expect(router.state.location.search).toBe('?work=work-03'));
    expect(within(screen.getByTestId('virtual-work-detail')).getByRole('heading', { level: 3 })).toHaveTextContent(
      '沉积页',
    );

    await act(async () => {
      fireEvent.click(within(screen.getByTestId('virtual-work-detail')).getByRole('button', { name: '关闭作品说明' }));
    });
    await waitFor(() => expect(screen.queryByTestId('virtual-work-detail')).not.toBeInTheDocument());
    expect(router.state.location.search).toBe('');
    await waitFor(() => expect(screen.getByTestId('work-card-work-03')).toHaveFocus());

    await act(async () => {
      fireEvent.click(screen.getByTestId('theme-plaster'));
    });
    await waitFor(() => expect(router.state.location.search).toBe('?theme=plaster'));
    expect(screen.getByTestId('virtual-pavilion-page')).toHaveAttribute('data-museum-theme', 'plaster');
    expect(screen.getByTestId('theme-plaster')).toHaveAttribute('aria-pressed', 'true');

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: '文字' }));
    });
    await waitFor(() => expect(router.state.location.search).toBe('?theme=plaster&view=text'));
    const textList = screen.getByTestId('work-text-work-01').closest('ol');
    expect(textList).not.toBeNull();
    if (textList) expect(within(textList).getAllByRole('listitem')).toHaveLength(5);
    expect(screen.getByTestId('work-text-work-01')).toHaveTextContent('潮线');

    await act(async () => {
      fireEvent.click(screen.getByTestId('work-text-work-04'));
    });
    await waitFor(() => expect(router.state.location.search).toContain('work=work-04'));
    const textDetail = screen.getByTestId('virtual-work-detail');
    expect(within(textDetail).getByRole('heading', { level: 3 })).toHaveTextContent('回声井');
    expect(within(textDetail).queryByRole('img')).toBeNull();
  });

  it('空间能力不支持时不展示降级原因且不进入空间层', async () => {
    const { router } = renderApp([VIRTUAL_PROTOTYPE_PATH]);
    await screen.findByRole('heading', { level: 1 });
    mockCanvasContext('none');

    await act(async () => {
      fireEvent.click(screen.getByTestId('view-space'));
    });
    expect(await screen.findByTestId('space-blocked-reason')).toHaveTextContent('未检测到 WebGL 2');
    expect(screen.queryByTestId('virtual-space-overlay')).not.toBeInTheDocument();
    expect(screen.queryByTestId('virtual-hall-stub')).not.toBeInTheDocument();
    expect(router.state.location.search).toBe('');
    expect(hallHarness.props).toBeNull();
  });

  it('URL 直接带 view=space 但能力不支持时自动退回画廊并清理参数', async () => {
    const { router } = renderApp([`${VIRTUAL_PROTOTYPE_PATH}?view=space`]);
    await screen.findByRole('heading', { level: 1 });
    await waitFor(() => expect(router.state.location.search).toBe(''));
    expect(screen.queryByTestId('virtual-space-overlay')).not.toBeInTheDocument();
    expect(screen.queryByTestId('space-blocked-reason')).not.toBeInTheDocument();
    expect(hallHarness.props).toBeNull();
  });

  it('移动端或减少动态效果不会进入空间层', async () => {
    mockMatchMedia(['(max-width: 899px)']);
    mockCanvasContext('webgl2');
    const mobile = renderApp([VIRTUAL_PROTOTYPE_PATH]);
    await screen.findByRole('heading', { level: 1 });
    await act(async () => {
      fireEvent.click(screen.getByTestId('view-space'));
    });
    expect(await screen.findByTestId('space-blocked-reason')).toHaveTextContent('移动端默认保持画廊视图');
    expect(screen.queryByTestId('virtual-space-overlay')).not.toBeInTheDocument();
    mobile.unmount();

    mockMatchMedia(['(prefers-reduced-motion: reduce)']);
    renderApp([`${VIRTUAL_PROTOTYPE_PATH}?view=space`]);
    await screen.findByRole('heading', { level: 1 });
    await waitFor(() => expect(screen.queryByTestId('virtual-space-overlay')).not.toBeInTheDocument());
    expect(screen.getByTestId('space-capability-note')).toHaveTextContent('减少动态效果');
    expect(hallHarness.props).toBeNull();
  });

  it('能力就绪时按需挂载空间展厅：控制、自动巡游暂停、上下文丢失降级与退出', async () => {
    mockMatchMedia([]);
    mockCanvasContext('webgl2');
    const { router } = renderApp([`${VIRTUAL_PROTOTYPE_PATH}?work=work-02`]);
    await screen.findByRole('heading', { level: 1 });
    const viewSpace = screen.getByTestId('view-space');
    viewSpace.focus();
    await act(async () => {
      fireEvent.click(viewSpace);
    });
    const overlay = await screen.findByTestId('virtual-space-overlay');
    await screen.findByTestId('virtual-hall-stub');
    await waitFor(() => expect(overlay).toHaveFocus());
    expect(router.state.location.search).toBe('?work=work-02&view=space');

    expect(hallHarness.props).not.toBeNull();
    expect(hallHarness.props?.theme).toBe('ink-mineral');
    expect(hallHarness.props?.selectedWorkId).toBe('work-02');
    expect(hallHarness.props?.autoTour).toBe(false);
    expect(document.body.style.overflow).toBe('hidden');
    expect(document.querySelector('[data-focus-mode="true"]')).toBeTruthy();
    expect(within(screen.getByTestId('space-work-panel')).getByRole('heading', { level: 3 })).toHaveTextContent(
      '盐霜',
    );

    const toggleTour = screen.getByTestId('toggle-auto-tour');
    await act(async () => {
      fireEvent.click(toggleTour);
    });
    await waitFor(() => expect(toggleTour).toHaveAttribute('aria-pressed', 'true'));
    expect(hallHarness.props?.autoTour).toBe(true);
    expect(router.state.location.search).toBe('?work=work-02&view=space');

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /↑ 前移/ }));
    });
    expect(hallHarness.move).toHaveBeenCalledWith('forward');
    await waitFor(() => expect(toggleTour).toHaveAttribute('aria-pressed', 'false'));
    expect(hallHarness.props?.autoTour).toBe(false);

    await act(async () => {
      fireEvent.keyDown(document.body, { key: 'ArrowLeft' });
    });
    expect(hallHarness.move).toHaveBeenCalledWith('left');
    expect(router.state.location.search).toBe('?work=work-02&view=space');

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: '重置视角' }));
    });
    expect(hallHarness.reset).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(router.state.location.search).toBe('?view=space'));

    await act(async () => {
      fireEvent.keyDown(document.body, { key: 'ArrowLeft' });
    });
    expect(hallHarness.move).toHaveBeenCalledTimes(3);
    await act(async () => {
      fireEvent.click(within(overlay).getByRole('button', { name: /夜间/ }));
    });
    await waitFor(() => expect(overlay).toHaveAttribute('data-museum-theme', 'night'));
    expect(hallHarness.props?.theme).toBe('night');

    await act(async () => {
      fireEvent.click(screen.getByTestId('stub-context-lost'));
    });
    expect(await screen.findByTestId('space-context-lost-fallback')).toBeInTheDocument();
    expect(screen.queryByTestId('virtual-hall-stub')).not.toBeInTheDocument();
    expect(screen.getByTestId('toggle-auto-tour')).toBeDisabled();
    expect(screen.getByRole('button', { name: /↑ 前移/ })).toBeDisabled();
    expect(screen.getByRole('button', { name: '重置视角' })).toBeDisabled();

    await act(async () => {
      fireEvent.keyDown(document.body, { key: 'ArrowRight' });
    });
    expect(hallHarness.move).toHaveBeenCalledTimes(3);

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /重试空间展厅/ }));
    });
    await screen.findByTestId('virtual-hall-stub');
    expect(screen.getByTestId('toggle-auto-tour')).toBeEnabled();
    expect(screen.getByRole('button', { name: /↑ 前移/ })).toBeEnabled();

    const exitButton = screen.getByTestId('exit-space-overlay');
    await act(async () => {
      fireEvent.click(exitButton);
    });
    await waitFor(() => expect(screen.queryByTestId('virtual-space-overlay')).not.toBeInTheDocument());
    await waitFor(() => expect(screen.getByTestId('view-space')).toHaveFocus());
    expect(document.body.style.overflow).toBe('');
    expect(document.querySelector('[data-focus-mode="true"]')).toBeNull();
    expect(router.state.location.search).toBe('?theme=night');
  });
});