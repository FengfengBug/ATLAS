import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  LIGHT_FIELD_FRAME_CAP,
  LIGHT_FIELD_MAX_PIXELS,
  LIGHT_FIELD_WORST_CASE_RGB,
} from '../shared/light/lightFieldShader';

const srcRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const tokensCss = readFileSync(path.join(srcRoot, 'styles', 'tokens.css'), 'utf8');
const globalCss = readFileSync(path.join(srcRoot, 'styles', 'global.css'), 'utf8');
const motionCss = readFileSync(path.join(srcRoot, 'styles', 'motion.css'), 'utf8');

const rootBlock = tokensCss.split(/\n\[data-world=/)[0];
const declarations = new Map<string, string>();
for (const match of rootBlock.matchAll(/(--[a-z0-9-]+)\s*:\s*([^;]+);/g)) {
  declarations.set(match[1], match[2].trim());
}
const allDefinedTokens = new Set(
  [...tokensCss.matchAll(/(--[a-z0-9-]+)\s*:/g)].map((match) => match[1]),
);

function resolveToken(name: string, depth = 0): string {
  const value = declarations.get(name);
  if (!value) {
    throw new Error(`Token not found in :root: ${name}`);
  }
  if (depth > 12) {
    throw new Error(`Token chain too deep: ${name}`);
  }
  const alias = value.match(/^var\((--[a-z0-9-]+)\)$/);
  return alias ? resolveToken(alias[1], depth + 1) : value;
}

type RGBA = [number, number, number, number];

function parseColor(value: string): RGBA {
  const trimmed = value.trim();
  if (trimmed.startsWith('#')) {
    let hex = trimmed.slice(1);
    if (hex.length === 3) {
      hex = [...hex].map((char) => char + char).join('');
    }
    return [
      Number.parseInt(hex.slice(0, 2), 16),
      Number.parseInt(hex.slice(2, 4), 16),
      Number.parseInt(hex.slice(4, 6), 16),
      1,
    ];
  }
  const rgba = trimmed.match(/^rgba?\(([^)]+)\)$/);
  if (!rgba) {
    throw new Error(`Unsupported color: ${value}`);
  }
  const parts = rgba[1].split(',').map((part) => Number(part.trim()));
  return [parts[0], parts[1], parts[2], parts[3] ?? 1];
}

function colorOf(token: string): RGBA {
  return parseColor(resolveToken(token));
}

function composite(foreground: RGBA, background: RGBA): RGBA {
  const alpha = foreground[3];
  return [
    Math.round(foreground[0] * alpha + background[0] * (1 - alpha)),
    Math.round(foreground[1] * alpha + background[1] * (1 - alpha)),
    Math.round(foreground[2] * alpha + background[2] * (1 - alpha)),
    1,
  ];
}

function luminance([r, g, b]: RGBA): number {
  const channel = (value: number) => {
    const normalized = value / 255;
    return normalized <= 0.04045 ? normalized / 12.92 : ((normalized + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

function contrast(foreground: RGBA, background: RGBA): number {
  const first = luminance(foreground);
  const second = luminance(background);
  return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
}

function contrastOnToken(foregroundToken: string, backgroundToken: string): number {
  let background = colorOf(backgroundToken);
  if (background[3] < 1) {
    background = composite(background, colorOf('--paper-50'));
  }
  const foreground = colorOf(foregroundToken);
  return contrast(foreground[3] < 1 ? composite(foreground, background) : foreground, background);
}

function glassSurface(token: string, backdrop: RGBA): RGBA {
  return composite(colorOf(token), backdrop);
}

function contrastOnSurface(foregroundToken: string, surface: RGBA): number {
  const foreground = colorOf(foregroundToken);
  return contrast(foreground[3] < 1 ? composite(foreground, surface) : foreground, surface);
}

function listFiles(dir: string, extension: string): string[] {
  return readdirSync(dir)
    .flatMap((entry) => {
      const fullPath = path.join(dir, entry);
      return statSync(fullPath).isDirectory() ? listFiles(fullPath, extension) : [fullPath];
    })
    .filter((filePath) => filePath.endsWith(extension));
}

const cssFiles = listFiles(srcRoot, '.css');
const nonTokenCssFiles = cssFiles.filter((filePath) => path.basename(filePath) !== 'tokens.css');
const tsxFiles = listFiles(srcRoot, '.tsx');
const localRuntimeVars = new Set([
  '--tilt-x',
  '--tilt-y',
  '--light-pointer-x',
  '--light-pointer-y',
  '--light-pointer-speed',
  '--light-scroll',
  '--light-input',
  '--scroll-progress',
  '--scroll-damped',
  '--scroll-velocity',
  '--parallax-progress',
]);

describe('Design Tokens — 架构与语义完整性', () => {
  it('保留完整原始色阶并补全尺度', () => {
    for (const family of ['ink', 'paper', 'mineral', 'ochre', 'clay', 'slate']) {
      expect([...declarations.keys()].filter((name) => name.startsWith(`--${family}-`)).length).toBeGreaterThanOrEqual(5);
    }
    expect(declarations.get('--paper-75')).toBe('#f1ecdf');
    expect(declarations.get('--ochre-700')).toBe('#855b2c');
    expect(declarations.get('--ochre-800')).toBe('#6f4a24');
    expect(declarations.get('--ink-300')).toBe('#5f6a64');
    expect(declarations.get('--mineral-800')).toBe('#163b37');
    expect(declarations.get('--clay-700')).toBe('#6f3f31');
    expect(declarations.get('--slate-700')).toBe('#34445c');
    expect(resolveToken('--text-muted')).toBe('#5f6a64');
    expect(resolveToken('--focus')).toBe('#9a6a34');
  });

  it('包含必需语义 Token 家族', () => {
    const required = [
      '--surface-canvas',
      '--surface-raised',
      '--surface-sunken',
      '--surface-inverse',
      '--surface-card',
      '--surface-card-medium',
      '--surface-card-strong',
      '--surface-panel',
      '--surface-search-panel',
      '--text',
      '--text-secondary',
      '--text-muted',
      '--text-on-dark',
      '--text-on-dark-strong',
      '--text-on-dark-secondary',
      '--text-on-dark-soft',
      '--text-on-dark-muted',
      '--text-on-dark-quiet',
      '--text-on-dark-faint',
      '--text-on-dark-ghost',
      '--line',
      '--line-strong',
      '--line-on-dark',
      '--line-on-dark-strong',
      '--action-primary-bg',
      '--action-primary-fg',
      '--action-accent-bg',
      '--action-ghost-fg',
      '--action-on-dark-fg',
      '--status-live-fg',
      '--status-delayed-fg',
      '--status-historical-fg',
      '--status-demo-fg',
      '--status-pending-fg',
      '--status-curated-fg',
      '--status-soon-fg',
      '--status-on-dark-fg',
      '--focus',
      '--focus-on-dark',
      '--selection-bg',
      '--glass',
      '--glass-strong',
      '--glass-border',
      '--glass-dark',
      '--glass-dark-border',
      '--glass-blur',
      '--glass-saturate',
      '--glass-sheen-light',
      '--glass-sheen-dark',
      '--glass-refraction-light',
      '--glass-refraction-dark',
      '--glass-pointer-light',
      '--glass-pointer-dark',
      '--glass-pointer-size',
      '--glass-pointer-stop',
      '--glass-spot-x',
      '--glass-spot-y',
      '--glass-spot-opacity',
      '--glass-inner-light',
      '--glass-inner-dark',
      '--shadow-glass-bar',
      '--shadow-glass-bar-top',
      '--atlas-stage-bg',
      '--light-field-ink',
      '--light-field-cool',
      '--light-field-warm',
      '--light-field-strata',
      '--light-field-opacity',
      '--light-field-veil-strong',
      '--light-field-veil-mid',
      '--light-field-veil-soft',
      '--light-field-veil-mobile',
      '--light-field-fallback-bg',
      '--music-stage-bg',
      '--rail-bg',
      '--admin-shell-bg',
    ];
    for (const token of required) {
      expect(declarations.has(token), `missing ${token}`).toBe(true);
    }
  });

  it('建立世界主题别名并保持 deep 色可读', () => {
    for (const world of ['atlas', 'roam', 'museum', 'chronicle', 'system', 'admin']) {
      expect(tokensCss).toContain(`[data-world="${world}"]`);
    }
    expect(resolveToken('--world-deep')).toBe('#1f4945');
    expect(contrastOnToken('--text', '--paper-50')).toBeGreaterThanOrEqual(7);
  });

  it('建立数据可视化 8 色分类色板与 7 级连续/发散色阶', () => {
    for (let index = 1; index <= 8; index += 1) {
      expect(declarations.has(`--viz-light-${index}`)).toBe(true);
      expect(declarations.has(`--viz-dark-${index}`)).toBe(true);
    }
    for (let index = 1; index <= 7; index += 1) {
      expect(declarations.has(`--viz-seq-${index}`)).toBe(true);
    }
    expect(declarations.has('--viz-div-neg-3')).toBe(true);
    expect(declarations.has('--viz-div-mid')).toBe(true);
    expect(declarations.has('--viz-div-pos-3')).toBe(true);
  });

  it('排版、间距、圆角、阴影与动效 Token 完整', () => {
    for (const token of [
      '--font-serif',
      '--font-sans',
      '--font-mono',
      '--weight-regular',
      '--weight-medium',
      '--weight-semibold',
      '--weight-bold',
      '--type-body',
      '--type-lede',
      '--type-h1',
      '--type-display',
      '--type-error-code',
      '--leading-body',
      '--leading-tight',
      '--tracking-display',
      '--tracking-brand',
      '--measure-prose',
      '--measure-title',
      '--space-0-5',
      '--space-1',
      '--space-4',
      '--space-12',
      '--space-24',
      '--space-32',
      '--rail-width',
      '--topbar-height',
      '--mobile-top-height',
      '--mobile-bar-height',
      '--content-max',
      '--page-gutter',
      '--section-gap-sm',
      '--section-gap-md',
      '--section-gap-lg',
      '--touch-target',
      '--radius-3xs',
      '--radius-2xs',
      '--radius-xs',
      '--radius-sm',
      '--radius-md',
      '--radius-lg',
      '--radius-xl',
      '--radius-pill',
      '--radius-round',
      '--shadow-soft',
      '--shadow-panel',
      '--shadow-dock',
      '--shadow-card',
      '--shadow-card-hover',
      '--shadow-rail-active',
      '--shadow-field-focus',
      '--shadow-focus-ring',
      '--dur-instant',
      '--dur-fast',
      '--dur-medium',
      '--dur-slow',
      '--dur-shimmer',
      '--ease-out',
      '--ease-spring',
      '--ease-linear',
    ]) {
      expect(declarations.has(token), `missing ${token}`).toBe(true);
    }
    expect(declarations.get('--space-1')).toBe('4px');
    expect(declarations.get('--space-4')).toBe('16px');
    expect(declarations.get('--touch-target')).toBe('44px');
    expect(declarations.get('--type-body')).toBe('1rem');
    expect(declarations.get('--type-error-code')).toContain('clamp(');
  });

  it('字体策略为系统优先 + OFL 回退，不加载第三方 CDN', () => {
    expect(resolveToken('--font-serif')).toContain('"Noto Serif SC"');
    expect(resolveToken('--font-serif')).toContain('"Source Han Serif SC"');
    expect(resolveToken('--font-sans')).toContain('system-ui');
    expect(resolveToken('--font-mono')).toContain('"Cascadia Code"');
    for (const filePath of cssFiles) {
      const content = readFileSync(filePath, 'utf8');
      expect(content, `${path.basename(filePath)} 含远程字体或 @import`).not.toMatch(/@import|https?:\/\//);
    }
  });
});

describe('Design Tokens — 无障碍对比度（WCAG 2.2 AA）', () => {
  it('正文、次级与弱化文字在浅色纸面达到 AA', () => {
    expect(contrastOnToken('--text', '--paper-50')).toBeGreaterThanOrEqual(7);
    expect(contrastOnToken('--text-secondary', '--paper-50')).toBeGreaterThanOrEqual(7);
    expect(contrastOnToken('--text-muted', '--paper-50')).toBeGreaterThanOrEqual(4.5);
    expect(contrastOnToken('--text-muted', '--paper-25')).toBeGreaterThanOrEqual(4.5);
    expect(contrastOnToken('--text-muted', '--paper-100')).toBeGreaterThanOrEqual(4.5);
    expect(contrastOnToken('--text-muted', '--glass')).toBeGreaterThanOrEqual(4.5);
  });

  it('修正遗留的弱化文字与赭石文字对比度问题', () => {
    expect(resolveToken('--text-muted')).not.toBe('#6b756f');
    expect(resolveToken('--accent-ochre')).toBe('#855b2c');
    expect(contrastOnToken('--accent-ochre', '--paper-50')).toBeGreaterThanOrEqual(4.5);
    expect(contrastOnToken('--accent-ochre', '--paper-25')).toBeGreaterThanOrEqual(4.5);
    expect(contrastOnToken('--accent-ochre', '--paper-100')).toBeGreaterThanOrEqual(4.5);
    expect(contrastOnToken('--accent-ochre', '--ochre-100')).toBeGreaterThanOrEqual(4.5);
    expect(contrastOnToken('--accent-clay', '--paper-50')).toBeGreaterThanOrEqual(4.5);
    expect(contrastOnToken('--accent-slate', '--paper-50')).toBeGreaterThanOrEqual(4.5);
    expect(contrastOnToken('--accent-mineral', '--paper-50')).toBeGreaterThanOrEqual(4.5);
  });

  it('状态 Chip（颜色 + 文本 + 形状）前景在合成背景上达到 AA', () => {
    const paper = colorOf('--paper-50');
    for (const status of ['live', 'delayed', 'historical', 'demo', 'pending', 'curated', 'soon']) {
      const foreground = colorOf(`--status-${status}-fg`);
      const background = composite(colorOf(`--status-${status}-bg`), paper);
      expect(contrast(foreground, background), `status ${status}`).toBeGreaterThanOrEqual(4.5);
    }
    expect(resolveToken('--status-delayed-fg')).toBe('#855b2c');
    expect(resolveToken('--status-live-fg')).toBe('#1f4945');
  });

  it('深色舞台上的层级文字满足 AA，装饰幽灵层不低于 3:1', () => {
    const darkSurfaces: RGBA[] = [
      colorOf('--ink-950'),
      colorOf('--ink-900'),
      [14, 29, 30, 1],
      [24, 47, 48, 1],
    ];
    for (const surface of darkSurfaces) {
      for (const token of ['--text-on-dark', '--text-on-dark-strong', '--text-on-dark-secondary', '--text-on-dark-soft', '--text-on-dark-muted', '--text-on-dark-quiet', '--text-on-dark-faint']) {
        const foreground = composite(colorOf(token), surface);
        expect(contrast(foreground, surface), `${token} on ${surface.join(',')}`).toBeGreaterThanOrEqual(4.5);
      }
      const ghost = composite(colorOf('--text-on-dark-ghost'), surface);
      expect(contrast(ghost, surface)).toBeGreaterThanOrEqual(3);
    }
    const faint = composite(colorOf('--status-on-dark-fg'), composite(colorOf('--status-on-dark-bg'), [24, 47, 48, 1]));
    expect(contrast(faint, composite(colorOf('--status-on-dark-bg'), [24, 47, 48, 1]))).toBeGreaterThanOrEqual(4.5);
  });

  it('液态玻璃与深色玻璃合成背景上的文字保持 AA', () => {
    const glass = composite(colorOf('--glass'), colorOf('--paper-50'));
    expect(contrast(colorOf('--text'), glass)).toBeGreaterThanOrEqual(7);
    expect(contrast(colorOf('--text-muted'), glass)).toBeGreaterThanOrEqual(4.5);
    const darkGlass = composite(colorOf('--glass-dark'), [14, 29, 30, 1]);
    expect(contrast(colorOf('--text-on-dark'), darkGlass)).toBeGreaterThanOrEqual(7);
    expect(contrast(composite(colorOf('--text-on-dark-faint'), darkGlass), darkGlass)).toBeGreaterThanOrEqual(4.5);
  });

  it('焦点环在浅色与深色背景上均清晰可辨', () => {
    expect(contrastOnToken('--focus', '--paper-50')).toBeGreaterThanOrEqual(3);
    expect(contrastOnToken('--focus-on-dark', '--ink-950')).toBeGreaterThanOrEqual(7);
    expect(resolveToken('--focus')).toBe('#9a6a34');
    expect(resolveToken('--focus-on-dark')).toBe('#e3c69c');
  });

  it('数据可视化色板在对应表面满足非文字 3:1', () => {
    const paper = colorOf('--paper-50');
    const ink = colorOf('--ink-950');
    for (let index = 1; index <= 8; index += 1) {
      expect(contrast(colorOf(`--viz-light-${index}`), paper), `viz-light-${index}`).toBeGreaterThanOrEqual(3);
      expect(contrast(colorOf(`--viz-dark-${index}`), ink), `viz-dark-${index}`).toBeGreaterThanOrEqual(3);
    }
    for (let index = 1; index <= 7; index += 1) {
      expect(declarations.has(`--viz-seq-${index}`)).toBe(true);
    }
  });
});

describe('Design Tokens — Liquid Glass 材质可读性与层级', () => {
  const lightBackdrops: RGBA[] = [
    colorOf('--paper-50'),
    colorOf('--paper-200'),
    colorOf('--ochre-200'),
    [255, 255, 255, 1],
  ];
  const darkBackdrops: RGBA[] = [colorOf('--ink-950'), colorOf('--ink-900'), colorOf('--mineral-700')];

  it('浅色玻璃在浅色与深色内容上保持正文 7:1 与次级文字 AA', () => {
    expect(colorOf('--glass')[3]).toBeGreaterThanOrEqual(0.8);
    for (const backdrop of [...lightBackdrops, ...darkBackdrops]) {
      const surface = glassSurface('--glass', backdrop);
      expect(contrastOnSurface('--text', surface)).toBeGreaterThanOrEqual(7);
      expect(contrastOnSurface('--text-secondary', surface)).toBeGreaterThanOrEqual(4.5);
    }
    for (const backdrop of lightBackdrops) {
      const surface = glassSurface('--glass', backdrop);
      expect(contrastOnSurface('--text-muted', surface)).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('强玻璃在明暗内容上保持正文与次级文字 AA', () => {
    expect(colorOf('--glass-strong')[3]).toBeGreaterThanOrEqual(0.88);
    for (const backdrop of [...lightBackdrops, ...darkBackdrops]) {
      const surface = glassSurface('--glass-strong', backdrop);
      expect(contrastOnSurface('--text', surface)).toBeGreaterThanOrEqual(7);
      expect(contrastOnSurface('--text-secondary', surface)).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('深色玻璃只在深色沉浸舞台上使用，浅色文字保持 AA', () => {
    expect(colorOf('--glass-dark')[3]).toBeGreaterThanOrEqual(0.55);
    expect(colorOf('--glass-dark')[3]).toBeLessThanOrEqual(0.7);
    for (const backdrop of darkBackdrops) {
      const surface = glassSurface('--glass-dark', backdrop);
      expect(contrastOnSurface('--text-on-dark', surface)).toBeGreaterThanOrEqual(7);
      expect(contrastOnSurface('--text-on-dark-secondary', surface)).toBeGreaterThanOrEqual(4.5);
      expect(contrastOnSurface('--text-on-dark-muted', surface)).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('光学层 Token 与三层降级路径完整', () => {
    expect(resolveToken('--glass-pointer-size')).toBe('240px');
    expect(declarations.get('--glass-spot-opacity')).toBe('0');
    expect(declarations.get('--glass-inner-light')).toContain('inset');
    expect(declarations.get('--glass-inner-dark')).toContain('inset');
    expect(tokensCss).toMatch(/@supports not \(\(backdrop-filter: blur\(1px\)\) or \(-webkit-backdrop-filter: blur\(1px\)\)\)/);
    expect(globalCss).toContain('.glassSurface::before');
    expect(globalCss).toContain('.glassSurface::after');
    expect(globalCss).toContain('[data-search-open="true"] .glassSurface:not(.glassOverlay)');
    expect(globalCss).toMatch(/@media \(prefers-reduced-transparency: reduce\)[\s\S]*backdrop-filter: none;/);
  });
});

describe('Design Tokens — Task 2.5 动态背景光场安全边界', () => {
  it('光场 Token 完整且保持低强度预算', () => {
    expect(resolveToken('--light-field-ink')).toBe('#081112');
    expect(resolveToken('--light-field-cool')).toBe('#2f6b64');
    expect(resolveToken('--light-field-warm')).toBe('#d0a26b');
    expect(resolveToken('--light-field-strata')).toBe('#e3c69c');
    const opacity = Number(declarations.get('--light-field-opacity'));
    expect(opacity).toBeGreaterThan(0.6);
    expect(opacity).toBeLessThanOrEqual(0.85);
    expect(colorOf('--light-field-veil-strong')[3]).toBeGreaterThanOrEqual(0.85);
    expect(colorOf('--light-field-veil-mid')[3]).toBeGreaterThanOrEqual(0.75);
    expect(colorOf('--light-field-veil-soft')[3]).toBeGreaterThanOrEqual(0.7);
    expect(LIGHT_FIELD_FRAME_CAP).toBeLessThanOrEqual(30);
    expect(LIGHT_FIELD_MAX_PIXELS).toBeLessThanOrEqual(400_000);
  });

  it('最坏光场与遮罩合成下所有深色舞台文字保持 AA', () => {
    const ink = colorOf('--light-field-ink');
    const opacity = Number(declarations.get('--light-field-opacity'));
    const worstField: RGBA = [
      LIGHT_FIELD_WORST_CASE_RGB[0] * 255,
      LIGHT_FIELD_WORST_CASE_RGB[1] * 255,
      LIGHT_FIELD_WORST_CASE_RGB[2] * 255,
      opacity,
    ];
    const veil = colorOf('--light-field-veil-soft');
    const fieldOverInk = composite(worstField, ink);
    const backdrop = composite(veil, fieldOverInk);
    for (const token of [
      '--text-on-dark',
      '--text-on-dark-strong',
      '--text-on-dark-secondary',
      '--text-on-dark-soft',
      '--text-on-dark-muted',
      '--text-on-dark-quiet',
      '--text-on-dark-faint',
    ]) {
      const foreground = colorOf(token);
      const rendered = foreground[3] < 1 ? composite(foreground, backdrop) : foreground;
      expect(contrast(rendered, backdrop), `${token} over worst light field`).toBeGreaterThanOrEqual(4.5);
    }
    const ghost = colorOf('--text-on-dark-ghost');
    expect(contrast(composite(ghost, backdrop), backdrop)).toBeGreaterThanOrEqual(3);
  });
});

describe('Design Tokens — 降级策略与硬编码清零', () => {
  it('支持 prefers-reduced-transparency 与 prefers-reduced-motion 降级', () => {
    expect(tokensCss).toMatch(/@media \(prefers-reduced-transparency: reduce\)/);
    expect(tokensCss).toContain('--glass-blur: 0px;');
    expect(tokensCss).toContain('--glass-saturate: 100%;');
    expect(globalCss).toMatch(/@media \(prefers-reduced-motion: reduce\)/);
    expect(globalCss).toContain('var(--dur-instant)');
  });

  it('tokens.css 之外的 CSS 无原始颜色、字号、间距、圆角、阴影颜色、模糊与时长字面量', () => {
    const issues: string[] = [];
    for (const filePath of nonTokenCssFiles) {
      const relative = path.relative(srcRoot, filePath).replaceAll('\\', '/');
      const lines = readFileSync(filePath, 'utf8').split(/\r?\n/);
      lines.forEach((line, index) => {
        const trimmed = line.trim();
        const location = `${relative}:${index + 1}`;
        if (/#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(/.test(trimmed)) {
          issues.push(`${location} raw color: ${trimmed}`);
        }
        if (/^(margin(?:-[a-z]+)?|padding(?:-[a-z]+)?|gap|row-gap|column-gap)\s*:/.test(trimmed) && /\d+(?:\.\d+)?px/.test(trimmed)) {
          issues.push(`${location} raw spacing: ${trimmed}`);
        }
        if (/^(font-size|font-weight|line-height|letter-spacing)\s*:/.test(trimmed)) {
          const value = trimmed.split(':', 2)[1]?.trim() ?? '';
          if (!value.startsWith('var(') && value !== 'inherit') {
            issues.push(`${location} raw typography: ${trimmed}`);
          }
        }
        if (/^font-family\s*:/.test(trimmed) && !trimmed.includes('var(') && !trimmed.includes('inherit')) {
          issues.push(`${location} raw font family: ${trimmed}`);
        }
        if (/^border-radius\s*:/.test(trimmed)) {
          const value = (trimmed.split(':', 2)[1]?.trim() ?? '').replace(/;$/, '');
          if (!value.includes('var(--radius-') && value !== '0' && value !== 'inherit') {
            issues.push(`${location} raw radius: ${trimmed}`);
          }
        }
        if (/^(animation|transition)(-[a-z]+)?\s*:/.test(trimmed)) {
          if (/\b\d+(?:\.\d+)?m?s\b/.test(trimmed)) {
            issues.push(`${location} raw duration: ${trimmed}`);
          }
          if (trimmed.includes('cubic-bezier')) {
            issues.push(`${location} raw easing: ${trimmed}`);
          }
        }
        if (/^(filter|-webkit-filter|backdrop-filter|-webkit-backdrop-filter)\s*:/.test(trimmed) && /blur\(\d/.test(trimmed)) {
          issues.push(`${location} raw blur: ${trimmed}`);
        }
      });
    }
    expect(issues).toEqual([]);
  });

  it('全部 CSS 与 TSX 引用的 Token 均已定义，且 TSX 无原始颜色与硬编码内联间距', () => {
    const issues: string[] = [];
    const sources = [...cssFiles, ...tsxFiles];
    for (const filePath of sources) {
      const relative = path.relative(srcRoot, filePath).replaceAll('\\', '/');
      const content = readFileSync(filePath, 'utf8');
      for (const match of content.matchAll(/var\((--[a-z0-9-]+)/g)) {
        const name = match[1];
        if (!allDefinedTokens.has(name) && !localRuntimeVars.has(name)) {
          issues.push(`${relative} undefined token: ${name}`);
        }
      }
    }
    for (const filePath of tsxFiles) {
      const relative = path.relative(srcRoot, filePath).replaceAll('\\', '/');
      const lines = readFileSync(filePath, 'utf8').split(/\r?\n/);
      lines.forEach((line, index) => {
        const location = `${relative}:${index + 1}`;
        if (/#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(/.test(line)) {
          issues.push(`${location} raw TSX color: ${line.trim()}`);
        }
        if (/style=\{\{[^}]*\b(?:marginTop|marginBottom|marginLeft|marginRight|fontSize|gap|padding|borderRadius|maxWidth)\b/.test(line)) {
          issues.push(`${location} inline layout value: ${line.trim()}`);
        }
      });
    }
    expect(issues).toEqual([]);
  });

  it('样式规模符合分层 Token 系统预期', () => {
    expect(declarations.size).toBeGreaterThanOrEqual(250);
    expect([...declarations.keys()].filter((name) => name.startsWith('--space-')).length).toBeGreaterThanOrEqual(35);
    expect([...declarations.keys()].filter((name) => name.startsWith('--type-')).length).toBeGreaterThanOrEqual(25);
    expect([...declarations.keys()].filter((name) => name.startsWith('--status-')).length).toBeGreaterThanOrEqual(25);
  });

  it('Task 2.6 动效编排 Token、动效原语与 reduced-motion 降级契约', () => {
    for (const token of [
      '--dur-reveal',
      '--dur-page',
      '--ease-reveal',
      '--motion-reveal-distance',
      '--motion-reveal-distance-lite',
      '--motion-reveal-stagger',
      '--motion-page-distance',
      '--motion-parallax-far',
      '--motion-parallax-near',
      '--motion-parallax-art',
      '--motion-parallax-orbit',
      '--motion-progress-height',
    ]) {
      expect(allDefinedTokens.has(token), `${token} 应定义在 tokens.css`).toBe(true);
    }
    expect(motionCss).toContain('html[data-motion-mode="full"] [data-reveal]:not([data-reveal-state="visible"])');
    expect(motionCss).toContain('html[data-motion-mode="lite"] [data-reveal]:not([data-reveal-state="visible"])');
    expect(motionCss).toContain('animation: atlas-reveal var(--dur-reveal) var(--ease-reveal) both;');
    expect(motionCss).toContain('animation: atlas-page-enter var(--dur-page) var(--ease-reveal) both;');
    expect(motionCss).toContain('var(--motion-parallax-orbit)');
    expect(motionCss).toContain('html[data-motion-mode="reduced"] [data-reveal]');
    expect(motionCss).toContain('translate: none !important;');
    expect(tokensCss).toMatch(/@media \(prefers-reduced-motion: reduce\) \{[\s\S]*--motion-parallax-orbit: 0px/);
  });

  it('Task 2.7 三维地球 Token、底图对比与单 WebGL 约束契约', () => {
    const globeTokens = [
      '--globe-map-water',
      '--globe-map-land',
      '--globe-map-land-outline',
      '--globe-map-graticule',
      '--globe-map-tropic',
      '--globe-map-axis',
      '--globe-map-sky',
      '--globe-map-horizon',
      '--globe-map-fog',
      '--globe-map-rim',
      '--globe-map-shadow',
      '--globe-map-sheen',
      '--globe-map-shade',
    ];
    for (const token of globeTokens) {
      expect(declarations.has(token), `missing ${token}`).toBe(true);
    }
    expect(resolveToken('--globe-map-water')).toBe('#071314');
    expect(resolveToken('--globe-map-land')).toBe('#2b4f49');
    expect(contrast(colorOf('--globe-map-land'), colorOf('--globe-map-water'))).toBeGreaterThanOrEqual(2);
    expect(colorOf('--globe-map-land-outline')[3]).toBeGreaterThan(0.3);
    expect(colorOf('--globe-map-graticule')[3]).toBeGreaterThan(0.1);
    expect(resolveToken('--globe-map-sheen')).toContain('radial-gradient');
    expect(resolveToken('--globe-map-shade')).toContain('radial-gradient');

    const globeComponent = readFileSync(path.join(srcRoot, 'features', 'atlas', 'AtlasGlobe.tsx'), 'utf8');
    const globeCanvas = readFileSync(path.join(srcRoot, 'features', 'atlas', 'AtlasGlobeCanvas.tsx'), 'utf8');
    expect(globeComponent).toContain("lazy(() => import('./AtlasGlobeCanvas'))");
    expect(globeComponent).toContain('detectWebGL2Support');
    expect(globeComponent).not.toContain('maplibre-gl');
    expect(globeCanvas).toContain('setWorkerUrl(workerUrl)');
    expect(globeCanvas).toContain("scrollZoom: false");
    expect(globeCanvas).toContain("webglcontextlost");
  });
});

describe('Task 2.8 MUSEUM 沉浸展馆主题 Token', () => {
  const themeIds = ['ink-mineral', 'plaster', 'clay', 'night'] as const;
  const themeOverrides = new Map<string, Map<string, string>>();
  for (const theme of ['plaster', 'clay', 'night']) {
    const block = tokensCss.match(
      new RegExp(`\\[data-museum-theme="${theme}"\\]\\s*\\{([\\s\\S]*?)\\n\\}`),
    );
    const map = new Map<string, string>();
    for (const match of (block?.[1] ?? '').matchAll(/(--[a-z0-9-]+)\s*:\s*([^;]+);/g)) {
      map.set(match[1], match[2].trim());
    }
    themeOverrides.set(theme, map);
  }

  function resolveThemeToken(theme: string, name: string, depth = 0): string {
    const value = themeOverrides.get(theme)?.get(name) ?? declarations.get(name);
    if (!value) throw new Error(`Token not found for ${theme}: ${name}`);
    if (depth > 12) throw new Error(`Token chain too deep: ${name}`);
    const alias = value.match(/^var\((--[a-z0-9-]+)\)$/);
    return alias ? resolveThemeToken(theme, alias[1], depth + 1) : value;
  }

  function themeColor(theme: string, name: string): RGBA {
    return parseColor(resolveThemeToken(theme, name));
  }

  it('30 个 MUSEUM Token 与四套受控主题均已定义', () => {
    const stageTokens = [...allDefinedTokens].filter((token) => token.startsWith('--museum-stage-'));
    const artTokens = [...allDefinedTokens].filter((token) => token.startsWith('--museum-art-'));
    const guideTokens = [...allDefinedTokens].filter((token) => token.startsWith('--museum-guide-'));
    expect(stageTokens).toHaveLength(18);
    expect(artTokens).toHaveLength(7);
    expect(guideTokens).toHaveLength(5);
    for (const theme of ['plaster', 'clay', 'night']) {
      expect(tokensCss).toContain(`[data-museum-theme="${theme}"]`);
      expect(themeOverrides.get(theme)?.get('--museum-stage-bg')).toBeTruthy();
      expect(themeOverrides.get(theme)?.get('--museum-stage-text')).toBeTruthy();
      expect(themeOverrides.get(theme)?.get('--museum-art-accent')).toBeTruthy();
    }
    expect(resolveToken('--museum-stage-bg')).toBe('#081112');
  });

  it('四套主题的正文、次级、弱化、强调与焦点色在舞台各表面达到 WCAG AA', () => {
    const surfaces = ['--museum-stage-bg', '--museum-stage-surface', '--museum-stage-surface-raised'];
    const foregrounds = [
      '--museum-stage-text',
      '--museum-stage-text-secondary',
      '--museum-stage-text-muted',
      '--museum-stage-accent',
      '--museum-stage-focus',
    ];
    for (const theme of themeIds) {
      for (const surfaceToken of surfaces) {
        let surface = themeColor(theme, surfaceToken);
        if (surface[3] < 1) surface = composite(surface, themeColor(theme, '--museum-stage-bg'));
        for (const foregroundToken of foregrounds) {
          const foreground = themeColor(theme, foregroundToken);
          const resolvedForeground = foreground[3] < 1 ? composite(foreground, surface) : foreground;
          expect(
            contrast(resolvedForeground, surface),
            `${theme} ${foregroundToken} on ${surfaceToken}`,
          ).toBeGreaterThanOrEqual(4.5);
        }
      }
    }
  });

  it('虚拟展馆按需懒加载 Three 空间展厅并保留能力判定与上下文丢失降级', () => {
    const pavilion = readFileSync(
      path.join(srcRoot, 'features', 'museum', 'prototype', 'VirtualPavilionPage.tsx'),
      'utf8',
    );
    const hall = readFileSync(
      path.join(srcRoot, 'features', 'museum', 'prototype', 'VirtualHall3D.tsx'),
      'utf8',
    );
    expect(pavilion).toContain("lazy(() =>\n  import('./VirtualHall3D')");
    expect(pavilion).toContain('usePavilionSpaceCapability');
    expect(pavilion).toContain('createPortal');
    expect(pavilion).not.toContain('@react-three/fiber');
    expect(pavilion).not.toContain('from \'three\'');
    expect(hall).toContain("frameloop={documentHidden ? 'never' : 'always'}");
    expect(hall).toContain("'webglcontextlost'");
    expect(hall).toContain('resolveMuseumSpaceQuality');
  });
});
