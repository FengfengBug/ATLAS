import type { Feature, FeatureCollection, LineString } from 'geojson';
import type { StyleSpecification } from 'maplibre-gl';

export interface GlobePalette {
  water: string;
  land: string;
  landOutline: string;
  graticule: string;
  tropic: string;
  axis: string;
  sky: string;
  horizon: string;
  fog: string;
}

export const GLOBE_TOKEN_NAMES = {
  water: '--globe-map-water',
  land: '--globe-map-land',
  landOutline: '--globe-map-land-outline',
  graticule: '--globe-map-graticule',
  tropic: '--globe-map-tropic',
  axis: '--globe-map-axis',
  sky: '--globe-map-sky',
  horizon: '--globe-map-horizon',
  fog: '--globe-map-fog',
} as const;

const GRID_STEP_DEGREES = 30;
const LINE_SAMPLE_DEGREES = 2;
const LATITUDE_LIMIT = 84;
const TROPIC_LATITUDE = 23.436;

type GraticuleKind = 'grid' | 'tropic' | 'axis';
type GraticuleFeature = Feature<LineString, { kind: GraticuleKind; axis?: 'meridian' | 'equator' }>;

/**
 * 从 CSS Token 读取地球底图调色，避免在 TS 中硬编码原始颜色。
 */
export function readGlobePalette(root: HTMLElement = document.documentElement): GlobePalette | null {
  if (typeof getComputedStyle !== 'function') return null;
  const styles = getComputedStyle(root);
  const read = (token: string) => styles.getPropertyValue(token).trim();
  const palette: GlobePalette = {
    water: read(GLOBE_TOKEN_NAMES.water),
    land: read(GLOBE_TOKEN_NAMES.land),
    landOutline: read(GLOBE_TOKEN_NAMES.landOutline),
    graticule: read(GLOBE_TOKEN_NAMES.graticule),
    tropic: read(GLOBE_TOKEN_NAMES.tropic),
    axis: read(GLOBE_TOKEN_NAMES.axis),
    sky: read(GLOBE_TOKEN_NAMES.sky),
    horizon: read(GLOBE_TOKEN_NAMES.horizon),
    fog: read(GLOBE_TOKEN_NAMES.fog),
  };
  return Object.values(palette).every(Boolean) ? palette : null;
}

function sampleLine(from: [number, number], to: [number, number]): number[][] {
  const coordinates: number[][] = [];
  const steps = Math.max(1, Math.round(Math.abs(to[0] - from[0]) / LINE_SAMPLE_DEGREES));
  for (let index = 0; index <= steps; index += 1) {
    const t = index / steps;
    coordinates.push([from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t]);
  }
  return coordinates;
}

function makeFeature(coordinates: number[][], kind: GraticuleKind, axis?: 'meridian' | 'equator'): GraticuleFeature {
  return {
    type: 'Feature',
    properties: axis ? { kind, axis } : { kind },
    geometry: { type: 'LineString', coordinates },
  };
}

/**
 * 生成纯数学经纬网：30° 网格、赤道、本初子午线与南北回归线。
 * 不含任何业务点、事件或国家边界，避免被误读为真实数据图层。
 */
export function createGraticuleGeoJson(): FeatureCollection<LineString, { kind: GraticuleKind; axis?: 'meridian' | 'equator' }> {
  const features: GraticuleFeature[] = [];

  for (let longitude = -180; longitude < 180; longitude += GRID_STEP_DEGREES) {
    if (longitude === 0) continue;
    features.push(makeFeature(sampleLine([longitude, -LATITUDE_LIMIT], [longitude, LATITUDE_LIMIT]), 'grid'));
  }
  for (let latitude = -60; latitude <= 60; latitude += GRID_STEP_DEGREES) {
    if (latitude === 0) continue;
    features.push(makeFeature(sampleLine([-180, latitude], [180, latitude]), 'grid'));
  }

  features.push(makeFeature(sampleLine([0, -LATITUDE_LIMIT], [0, LATITUDE_LIMIT]), 'axis', 'meridian'));
  features.push(makeFeature(sampleLine([-180, 0], [180, 0]), 'axis', 'equator'));
  features.push(makeFeature(sampleLine([-180, TROPIC_LATITUDE], [180, TROPIC_LATITUDE]), 'tropic'));
  features.push(makeFeature(sampleLine([-180, -TROPIC_LATITUDE], [180, -TROPIC_LATITUDE]), 'tropic'));

  return { type: 'FeatureCollection', features };
}

export function buildAtlasGlobeStyle(palette: GlobePalette, land: FeatureCollection): StyleSpecification {
  return {
    version: 8,
    name: 'atlas-globe-prototype',
    projection: { type: 'globe' },
    sky: {
      'sky-color': palette.sky,
      'horizon-color': palette.horizon,
      'fog-color': palette.fog,
      'fog-ground-blend': 0.86,
      'horizon-fog-blend': 0.76,
      'sky-horizon-blend': 0.64,
      'atmosphere-blend': 0.72,
    },
    sources: {
      land: {
        type: 'geojson',
        data: land,
      },
      graticule: {
        type: 'geojson',
        data: createGraticuleGeoJson(),
      },
    },
    layers: [
      {
        id: 'background',
        type: 'background',
        paint: {
          'background-color': palette.water,
        },
      },
      {
        id: 'land',
        type: 'fill',
        source: 'land',
        paint: {
          'fill-color': palette.land,
          'fill-opacity': 0.96,
        },
      },
      {
        id: 'land-outline',
        type: 'line',
        source: 'land',
        layout: {
          'line-join': 'round',
          'line-cap': 'round',
        },
        paint: {
          'line-color': palette.landOutline,
          'line-width': 0.9,
        },
      },
      {
        id: 'graticule-grid',
        type: 'line',
        source: 'graticule',
        filter: ['==', ['get', 'kind'], 'grid'],
        paint: {
          'line-color': palette.graticule,
          'line-width': 0.55,
        },
      },
      {
        id: 'graticule-tropic',
        type: 'line',
        source: 'graticule',
        filter: ['==', ['get', 'kind'], 'tropic'],
        paint: {
          'line-color': palette.tropic,
          'line-width': 0.65,
          'line-dasharray': [2, 3],
        },
      },
      {
        id: 'graticule-axis',
        type: 'line',
        source: 'graticule',
        filter: ['==', ['get', 'kind'], 'axis'],
        paint: {
          'line-color': palette.axis,
          'line-width': 0.85,
        },
      },
    ],
  };
}

export const GLOBE_GRATICULE_LAYER_IDS = ['graticule-grid', 'graticule-tropic', 'graticule-axis'] as const;