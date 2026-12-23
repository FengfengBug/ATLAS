import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { FeatureCollection } from 'geojson';
import type { AtlasGlobeCanvasProps } from '../features/atlas/AtlasGlobeCanvas';
import type { AtlasGlobeApi } from '../features/atlas/atlasGlobeTypes';
import {
  clampGlobeZoom,
  degradeGlobeQuality,
  formatGlobeCoordinate,
  GLOBE_DEFAULT_VIEW,
  GLOBE_FRAME_BUDGET_MS,
  GLOBE_FRAME_SAMPLE_SIZE,
  GLOBE_MAX_ZOOM,
  GLOBE_MIN_ZOOM,
  GLOBE_PIXEL_RATIO_CAPS,
  GLOBE_VIEWS,
  GLOBE_ZOOM_STEP,
  isGlobeFrameBudgetExceeded,
  readGlobeCameraAttributes,
  resolveGlobePixelRatio,
  resolveGlobeQuality,
} from '../features/atlas/globeQuality';
import {
  buildAtlasGlobeStyle,
  createGraticuleGeoJson,
  GLOBE_GRATICULE_LAYER_IDS,
  type GlobePalette,
} from '../features/atlas/globeStyle';
import { AtlasGlobe } from '../features/atlas/AtlasGlobe';

const harness = vi.hoisted(() => ({
  props: null as AtlasGlobeCanvasProps | null,
  triggerReady: null as (() => void) | null,
}));

const stubApi = vi.hoisted(() => ({
  setView: vi.fn<AtlasGlobeApi['setView']>(),
  zoomBy: vi.fn<AtlasGlobeApi['zoomBy']>(),
  setGraticuleVisible: vi.fn<AtlasGlobeApi['setGraticuleVisible']>(),
  getCamera: vi.fn<AtlasGlobeApi['getCamera']>(() => ({ center: [104, 24], zoom: 1.35 })),
}));

vi.mock('../features/atlas/AtlasGlobeCanvas', async () => {
  const { createElement } = await import('react');
  return {
    default: (props: AtlasGlobeCanvasProps) => {
      harness.props = props;
      harness.triggerReady = () => props.onReady(stubApi, 1);
      return createElement('div', { 'data-testid': 'atlas-globe-canvas-stub' });
    },
  };
});

let getContextMock: ReturnType<typeof vi.fn>;

function mockMatchMedia(matcher: (query: string) => boolean) {
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    writable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: matcher(query),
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

beforeEach(() => {
  harness.props = null;
  harness.triggerReady = null;
  stubApi.setView.mockReset();
  stubApi.zoomBy.mockReset();
  stubApi.setGraticuleVisible.mockReset();
  getContextMock = vi.fn(() => null);
  Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
    configurable: true,
    writable: true,
    value: getContextMock,
  });
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    writable: true,
    value: undefined,
  });
});

describe('Task 2.7 三维地球纯函数', () => {
  it('四套镜头预设完整且默认聚焦亚洲', () => {
    expect(GLOBE_VIEWS.map((view) => view.id)).toEqual(['asia', 'europe-africa', 'americas', 'global']);
    expect(new Set(GLOBE_VIEWS.map((view) => view.id)).size).toBe(4);
    expect(GLOBE_DEFAULT_VIEW.id).toBe('asia');
    expect(GLOBE_DEFAULT_VIEW.center).toEqual([104, 24]);
    expect(GLOBE_DEFAULT_VIEW.zoom).toBe(1.35);
  });

  it('按设备信号与视口选择 high / balanced / lite 档位', () => {
    expect(
      resolveGlobeQuality({
        saveData: false,
        deviceMemory: 8,
        hardwareConcurrency: 8,
        coarsePointer: false,
        viewportWidth: 1440,
      }),
    ).toBe('high');
    expect(resolveGlobeQuality({ saveData: true, viewportWidth: 1440 })).toBe('lite');
    expect(resolveGlobeQuality({ deviceMemory: 2, viewportWidth: 1440 })).toBe('lite');
    expect(resolveGlobeQuality({ hardwareConcurrency: 2, viewportWidth: 1440 })).toBe('lite');
    expect(resolveGlobeQuality({ viewportWidth: 390 })).toBe('lite');
    expect(resolveGlobeQuality({ coarsePointer: true, viewportWidth: 1440 })).toBe('balanced');
    expect(resolveGlobeQuality({ deviceMemory: 4, viewportWidth: 1440 })).toBe('balanced');
    expect(resolveGlobeQuality({ hardwareConcurrency: 4, viewportWidth: 1440 })).toBe('balanced');
    expect(resolveGlobeQuality({ viewportWidth: 768 })).toBe('balanced');
    expect(resolveGlobeQuality({})).toBe('high');
  });

  it('像素比受档位封顶且不会低于 1，降档路径单向收敛', () => {
    expect(GLOBE_PIXEL_RATIO_CAPS).toEqual({ high: 2, balanced: 1.5, lite: 1.25 });
    expect(resolveGlobePixelRatio(3, 'high')).toBe(2);
    expect(resolveGlobePixelRatio(3, 'balanced')).toBe(1.5);
    expect(resolveGlobePixelRatio(3, 'lite')).toBe(1.25);
    expect(resolveGlobePixelRatio(1, 'high')).toBe(1);
    expect(resolveGlobePixelRatio(0.5, 'high')).toBe(1);
    expect(resolveGlobePixelRatio(Number.NaN, 'high')).toBe(1);
    expect(degradeGlobeQuality('high')).toBe('balanced');
    expect(degradeGlobeQuality('balanced')).toBe('lite');
    expect(degradeGlobeQuality('lite')).toBe('lite');
  });

  it('帧预算判定要求至少 16 帧样本，超时后才返回 true', () => {
    const slow = Array.from({ length: GLOBE_FRAME_SAMPLE_SIZE }, () => GLOBE_FRAME_BUDGET_MS + 4);
    const fast = Array.from({ length: GLOBE_FRAME_SAMPLE_SIZE }, () => 12);
    expect(isGlobeFrameBudgetExceeded(slow)).toBe(true);
    expect(isGlobeFrameBudgetExceeded(fast)).toBe(false);
    expect(isGlobeFrameBudgetExceeded(slow.slice(0, GLOBE_FRAME_SAMPLE_SIZE - 1))).toBe(false);
    expect(isGlobeFrameBudgetExceeded([20, 20, 20], 10)).toBe(false);
    expect(isGlobeFrameBudgetExceeded([...Array.from({ length: 15 }, () => 10), 200], 20)).toBe(true);
  });

  it('缩放被钳制在 0.7–4.4，坐标与读出格式稳定', () => {
    expect(GLOBE_MIN_ZOOM).toBe(0.7);
    expect(GLOBE_MAX_ZOOM).toBe(4.4);
    expect(GLOBE_ZOOM_STEP).toBe(0.55);
    expect(clampGlobeZoom(0)).toBe(0.7);
    expect(clampGlobeZoom(9)).toBe(4.4);
    expect(clampGlobeZoom(1.5)).toBe(1.5);
    expect(formatGlobeCoordinate([104, 24])).toBe('104.00°E · 24.00°N');
    expect(formatGlobeCoordinate([-82, -8])).toBe('82.00°W · 8.00°S');
    expect(formatGlobeCoordinate([Number.NaN, Number.POSITIVE_INFINITY])).toBe('0.00°E · 0.00°N');
    expect(readGlobeCameraAttributes({ center: [-82, 8], zoom: 1.35 })).toEqual({
      center: '-82.00,8.00',
      zoom: '1.35',
      readout: '82.00°W · 8.00°N · Z 1.35',
    });
  });

  it('经纬网为纯数学线条，不含业务点、事件或国界', () => {
    const graticule = createGraticuleGeoJson();
    expect(graticule.type).toBe('FeatureCollection');
    expect(graticule.features).toHaveLength(19);
    const kinds = graticule.features.map((feature) => feature.properties.kind);
    expect(kinds.filter((kind) => kind === 'grid')).toHaveLength(15);
    expect(kinds.filter((kind) => kind === 'tropic')).toHaveLength(2);
    expect(kinds.filter((kind) => kind === 'axis')).toHaveLength(2);
    for (const feature of graticule.features) {
      expect(feature.geometry.type).toBe('LineString');
      expect(Object.keys(feature.properties).sort()).toEqual(
        feature.properties.axis ? ['axis', 'kind'] : ['kind'],
      );
    }
    const equator = graticule.features.find((feature) => feature.properties.axis === 'equator');
    expect(equator?.geometry.coordinates[0]).toEqual([-180, 0]);
    expect(equator?.geometry.coordinates.at(-1)).toEqual([180, 0]);
  });

  it('构建 MapLibre globe 样式：本地底图、经纬网图层齐备且颜色全部来自 Token 调色', () => {
    const palette: GlobePalette = {
      water: 'color-water',
      land: 'color-land',
      landOutline: 'color-land-outline',
      graticule: 'color-graticule',
      tropic: 'color-tropic',
      axis: 'color-axis',
      sky: 'color-sky',
      horizon: 'color-horizon',
      fog: 'color-fog',
    };
    const land: FeatureCollection = {
      type: 'FeatureCollection',
      features: [
        {
          type: 'Feature',
          properties: {},
          geometry: {
            type: 'Polygon',
            coordinates: [[[0, 0], [1, 0], [1, 1], [0, 0]]],
          },
        },
      ],
    };
    const style = buildAtlasGlobeStyle(palette, land);
    expect(style.version).toBe(8);
    expect(style.projection).toEqual({ type: 'globe' });
    expect(style.sky?.['sky-color']).toBe('color-sky');
    expect(style.sky?.['horizon-color']).toBe('color-horizon');
    expect(style.sky?.['atmosphere-blend']).toBeGreaterThan(0.5);
    expect(style.sources.land).toMatchObject({ type: 'geojson', data: land });
    expect(style.sources.graticule.type).toBe('geojson');
    const layerIds = (style.layers ?? []).map((layer) => layer.id);
    expect(layerIds).toEqual([
      'background',
      'land',
      'land-outline',
      'graticule-grid',
      'graticule-tropic',
      'graticule-axis',
    ]);
    expect(layerIds).toEqual(expect.arrayContaining([...GLOBE_GRATICULE_LAYER_IDS]));
    const background = style.layers?.find((layer) => layer.id === 'background');
    expect(background?.type === 'background' ? background.paint?.['background-color'] : null).toBe('color-water');
    const landLayer = style.layers?.find((layer) => layer.id === 'land');
    expect(landLayer?.type === 'fill' ? landLayer.paint?.['fill-color'] : null).toBe('color-land');
    const tropicLayer = style.layers?.find((layer) => layer.id === 'graticule-tropic');
    expect(tropicLayer?.type === 'line' ? tropicLayer.paint?.['line-color'] : null).toBe('color-tropic');
  });
});

describe('Task 2.7 AtlasGlobe 组件', () => {
  it('没有 WebGL 2 时直接呈现静态几何预览，不加载 MapLibre 画布且禁用交互', () => {
    const onActiveChange = vi.fn();
    render(<AtlasGlobe onActiveChange={onActiveChange} />);
    const root = screen.getByTestId('globe-preview');
    expect(root).toHaveAttribute('data-globe-phase', 'fallback');
    expect(root).toHaveAttribute('data-globe-mode', 'fallback');
    expect(root).toHaveAttribute('data-globe-reason', 'no-webgl2');
    expect(screen.getByTestId('globe-static-preview')).toBeInTheDocument();
    expect(screen.queryByTestId('atlas-globe-canvas-stub')).toBeNull();
    expect(screen.getByTestId('globe-status')).toHaveTextContent('WebGL 2 不可用');
    expect(screen.getByRole('button', { name: '切换到亚洲视角' })).toBeDisabled();
    expect(screen.getByRole('button', { name: '放大地球' })).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: '重试三维地球' }));
    expect(root).toHaveAttribute('data-globe-phase', 'fallback');
    expect(root).toHaveAttribute('data-globe-reason', 'no-webgl2');
  });

  it('WebGL 2 可用时懒加载画布，就绪后启用视角、缩放、重置与经纬网控件', async () => {
    getContextMock.mockImplementation((type: string) => (type === 'webgl2' ? {} : null));
    const onActiveChange = vi.fn();
    render(<AtlasGlobe onActiveChange={onActiveChange} />);
    const root = screen.getByTestId('globe-preview');
    expect(root).toHaveAttribute('data-globe-phase', 'loading');
    expect(screen.getByTestId('globe-static-preview')).toBeInTheDocument();
    expect(screen.getByTestId('globe-loading')).toBeInTheDocument();
    expect(await screen.findByTestId('atlas-globe-canvas-stub')).toBeInTheDocument();
    expect(harness.props?.quality).toBe(root.getAttribute('data-globe-quality'));

    act(() => {
      harness.triggerReady?.();
    });
    expect(root).toHaveAttribute('data-globe-phase', 'live');
    expect(screen.queryByTestId('globe-static-preview')).toBeNull();
    expect(stubApi.setGraticuleVisible).toHaveBeenCalledWith(true);
    expect(screen.getByTestId('globe-status')).toHaveTextContent(
      'MapLibre GL 6.23 · Natural Earth 1:110m · 非实时事件数据',
    );
    await waitFor(() => expect(onActiveChange).toHaveBeenLastCalledWith(true));

    fireEvent.click(screen.getByRole('button', { name: '切换到美洲视角' }));
    expect(root).toHaveAttribute('data-globe-view', 'americas');
    expect(stubApi.setView).toHaveBeenCalledWith(GLOBE_VIEWS[2], true);

    fireEvent.click(screen.getByRole('button', { name: '放大地球' }));
    expect(stubApi.zoomBy).toHaveBeenCalledWith(GLOBE_ZOOM_STEP, true);
    expect(root).toHaveAttribute('data-globe-view', 'custom');

    fireEvent.click(screen.getByRole('button', { name: '切换经纬网' }));
    expect(root).toHaveAttribute('data-globe-graticule', 'off');
    expect(stubApi.setGraticuleVisible).toHaveBeenLastCalledWith(false);
    expect(screen.getByRole('button', { name: '切换经纬网' })).toHaveAttribute('aria-pressed', 'false');

    fireEvent.click(screen.getByRole('button', { name: '重置地球视角' }));
    expect(root).toHaveAttribute('data-globe-view', 'asia');
    expect(stubApi.setView).toHaveBeenLastCalledWith(GLOBE_DEFAULT_VIEW, true);

    act(() => {
      harness.props?.onCamera({ center: [-82, 8], zoom: 1.9 });
    });
    expect(root).toHaveAttribute('data-globe-center', '-82.00,8.00');
    expect(root).toHaveAttribute('data-globe-zoom', '1.90');
    expect(screen.getByTestId('globe-readout')).toHaveTextContent('82.00°W · 8.00°N · Z 1.90');
  });

  it('WebGL 上下文丢失时切回等价静态视图，可重试恢复并在卸载时通知退出活动态', async () => {
    getContextMock.mockImplementation((type: string) => (type === 'webgl2' ? {} : null));
    const onActiveChange = vi.fn();
    const { unmount } = render(<AtlasGlobe onActiveChange={onActiveChange} />);
    const root = screen.getByTestId('globe-preview');
    await screen.findByTestId('atlas-globe-canvas-stub');
    act(() => {
      harness.triggerReady?.();
    });
    await waitFor(() => expect(onActiveChange).toHaveBeenLastCalledWith(true));

    act(() => {
      harness.props?.onError('context-lost');
    });
    expect(root).toHaveAttribute('data-globe-phase', 'fallback');
    expect(root).toHaveAttribute('data-globe-reason', 'context-lost');
    expect(screen.getByTestId('globe-static-preview')).toBeInTheDocument();
    expect(screen.getByTestId('globe-status')).toHaveTextContent('WebGL 上下文丢失');
    expect(screen.queryByTestId('atlas-globe-canvas-stub')).toBeNull();
    expect(screen.getByRole('button', { name: '放大地球' })).toBeDisabled();
    await waitFor(() => expect(onActiveChange).toHaveBeenLastCalledWith(false));

    fireEvent.click(screen.getByRole('button', { name: '重试三维地球' }));
    expect(root).toHaveAttribute('data-globe-phase', 'loading');
    expect(await screen.findByTestId('atlas-globe-canvas-stub')).toBeInTheDocument();
    act(() => {
      harness.triggerReady?.();
    });
    expect(root).toHaveAttribute('data-globe-phase', 'live');

    unmount();
    expect(onActiveChange).toHaveBeenLastCalledWith(false);
  });

  it('reduced-motion 与设备信号会传入画布并体现在根属性上', async () => {
    getContextMock.mockImplementation((type: string) => (type === 'webgl2' ? {} : null));
    mockMatchMedia((query) => query.includes('prefers-reduced-motion') || query.includes('pointer: coarse'));
    render(<AtlasGlobe />);
    const root = screen.getByTestId('globe-preview');
    expect(root).toHaveAttribute('data-globe-motion', 'reduced');
    expect(root).toHaveAttribute('data-globe-quality', 'balanced');
    expect(root).toHaveAttribute('data-globe-pr-cap', '1.5');
    await screen.findByTestId('atlas-globe-canvas-stub');
    expect(harness.props?.reducedMotion).toBe(true);
    expect(harness.props?.quality).toBe('balanced');
  });
});