export type GlobeQuality = 'high' | 'balanced' | 'lite';

export type GlobeFailureReason =
  | 'no-webgl2'
  | 'load-error'
  | 'init-error'
  | 'style-error'
  | 'context-lost';

export type GlobePhase = 'loading' | 'live' | 'fallback';

export interface GlobeCamera {
  center: [number, number];
  zoom: number;
}

export interface GlobeView {
  id: string;
  label: string;
  center: [number, number];
  zoom: number;
  description: string;
}

export interface GlobeQualitySignals {
  saveData?: boolean;
  deviceMemory?: number;
  hardwareConcurrency?: number;
  coarsePointer?: boolean;
  viewportWidth?: number;
}

export interface AtlasGlobeApi {
  setView: (view: GlobeView, animate: boolean) => void;
  zoomBy: (delta: number, animate: boolean) => void;
  setGraticuleVisible: (visible: boolean) => void;
  getCamera: () => GlobeCamera;
}