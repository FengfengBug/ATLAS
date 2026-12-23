export interface MuseumStagePalette {
  background: string;
  surface: string;
  surfaceRaised: string;
  wall: string;
  wallAlt: string;
  floor: string;
  ceiling: string;
  accent: string;
  accentSoft: string;
  text: string;
  frame: string;
  glow: string;
  artBg: string;
  artBgAlt: string;
  artGrid: string;
  artInk: string;
  artLine: string;
  artAccent: string;
  artAccent2: string;
}

const PALETTE_TOKENS: Array<[keyof MuseumStagePalette, string, string]> = [
  ['background', '--museum-stage-bg', 'black'],
  ['surface', '--museum-stage-surface', 'black'],
  ['surfaceRaised', '--museum-stage-surface-raised', 'black'],
  ['wall', '--museum-stage-wall', 'black'],
  ['wallAlt', '--museum-stage-wall-alt', 'black'],
  ['floor', '--museum-stage-floor', 'black'],
  ['ceiling', '--museum-stage-ceiling', 'black'],
  ['accent', '--museum-stage-accent', 'gold'],
  ['accentSoft', '--museum-stage-accent-soft', 'gold'],
  ['text', '--museum-stage-text', 'white'],
  ['frame', '--museum-stage-frame', 'gold'],
  ['glow', '--museum-stage-glow', 'gold'],
  ['artBg', '--museum-art-bg', 'black'],
  ['artBgAlt', '--museum-art-bg-alt', 'black'],
  ['artGrid', '--museum-art-grid', 'gray'],
  ['artInk', '--museum-art-ink', 'white'],
  ['artLine', '--museum-art-line', 'gray'],
  ['artAccent', '--museum-art-accent', 'gold'],
  ['artAccent2', '--museum-art-accent-2', 'teal'],
];

/**
 * 从主题容器的计算样式读取受控主题 Token，供 R3F 材质与灯光使用。
 * 不在 TSX 里写死颜色字面量，保证 CSS Token 是唯一色源。
 */
export function readMuseumStagePalette(element: HTMLElement | null): MuseumStagePalette {
  if (typeof window === 'undefined' || !element) {
    return PALETTE_TOKENS.reduce((palette, [key, , fallback]) => {
      palette[key] = fallback;
      return palette;
    }, {} as MuseumStagePalette);
  }
  const computed = window.getComputedStyle(element);
  return PALETTE_TOKENS.reduce((palette, [key, tokenName, fallback]) => {
    const value = computed.getPropertyValue(tokenName).trim();
    palette[key] = value || fallback;
    return palette;
  }, {} as MuseumStagePalette);
}