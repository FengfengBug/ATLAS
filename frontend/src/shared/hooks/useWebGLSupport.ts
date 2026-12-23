import { useState } from 'react';

/**
 * 检测浏览器是否能创建 WebGL 1 上下文（光场等轻量 WebGL1 渲染使用）。
 * 任何异常都按「不可用」处理，调用方必须继续渲染非 WebGL 的降级内容。
 */
export function detectWebGLSupport(): boolean {
  try {
    if (typeof document === 'undefined') return false;
    const canvas = document.createElement('canvas');
    if (!canvas || typeof canvas.getContext !== 'function') return false;
    const context = (canvas.getContext('webgl2') ??
      canvas.getContext('webgl') ??
      canvas.getContext('experimental-webgl')) as WebGLRenderingContext | null;
    return Boolean(context);
  } catch {
    return false;
  }
}

/**
 * 检测浏览器是否能创建 WebGL 2 上下文（MapLibre 6 地球渲染只接受 WebGL 2）。
 * 先检测后加载：返回 false 时调用方不得请求 MapLibre 动态块。
 */
export function detectWebGL2Support(): boolean {
  try {
    if (typeof document === 'undefined') return false;
    const canvas = document.createElement('canvas');
    if (!canvas || typeof canvas.getContext !== 'function') return false;
    const context = canvas.getContext('webgl2') as WebGL2RenderingContext | null;
    return Boolean(context);
  } catch {
    return false;
  }
}

/**
 * 页面挂载时检测一次 WebGL 1 能力。
 * 检测失败或不可用只影响提示文案与降级标记，绝不阻塞壳层或球体预览渲染。
 */
export function useWebGLSupport(): boolean {
  const [supported] = useState<boolean>(() => detectWebGLSupport());
  return supported;
}

/**
 * 页面挂载时检测一次 WebGL 2 能力，供 ATLAS 三维地球原型决定是否懒加载 MapLibre。
 */
export function useWebGL2Support(): boolean {
  const [supported] = useState<boolean>(() => detectWebGL2Support());
  return supported;
}
