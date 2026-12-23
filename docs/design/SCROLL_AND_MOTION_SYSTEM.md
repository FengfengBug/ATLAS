# ATLAS 滚动、视差与动效编排规范

> 文档版本：v0.1.2（Task 2.6；2026-12-23 用户回复「继续2.7」验收通过，Task 2.7 边界已同步；Task 2.8 展馆沉浸边界与 `--dur-medium` 复用已同步）\
> 更新日期：2026-12-23\
> 状态：已完成（用户 2026-12-23 回复「继续2.7」验收通过；Task 2.7 地球原型与 Task 2.8 展馆原型均未破坏滚动/视差/降级契约）\
> 上游依据：[品牌视觉方向](./BRAND_VISUAL_DIRECTION.md)、[Design Token 系统](./DESIGN_TOKEN_SYSTEM.md)、[导航、布局与基础组件规范](./NAVIGATION_AND_COMPONENTS.md)、[Liquid Glass 材质与组件效果规范](./LIQUID_GLASS_MATERIAL.md)、[动态背景与光场交互原型规范](./DYNAMIC_BACKGROUND_AND_LIGHT_FIELD.md)。\
> 实现基线：[`motionPolicy.ts`](../../frontend/src/shared/motion/motionPolicy.ts)、[`motionEngine.ts`](../../frontend/src/shared/motion/motionEngine.ts)、[`motion.css`](../../frontend/src/styles/motion.css)、[`AppShell.tsx`](../../frontend/src/app/AppShell.tsx)、[`ContextBar.tsx`](../../frontend/src/features/shell/ContextBar.tsx)、[`AtlasHomePage.tsx`](../../frontend/src/features/atlas/AtlasHomePage.tsx)、[`MuseumOverviewPage.tsx`](../../frontend/src/features/museum/MuseumOverviewPage.tsx)、[`PageIntro.tsx`](../../frontend/src/shared/components/PageIntro.tsx)、[`RoutePlaceholder.tsx`](../../frontend/src/features/system/RoutePlaceholder.tsx)、[`tokens.css`](../../frontend/src/styles/tokens.css)。\
> 视觉样例：[Task 2.6 动效样例板](../evidence/task-2.6/motion-specimen.html)（截图 [`motion-specimen-board.png`](../evidence/task-2.6/motion-specimen-board.png)，1600×2892）。\
> 自动校验：[`motionSystem.test.tsx`](../../frontend/src/tests/motionSystem.test.tsx)、[`design-tokens.test.ts`](../../frontend/src/tests/design-tokens.test.ts)、[`motion.spec.ts`](../../frontend/e2e/motion.spec.ts)。\
> 性能证据：[`performance-audit.json`](../evidence/task-2.6/performance-audit.json)。

## 0. 一页结论

1. **技术路线**：采用 **原生滚动 + 单个应用级轻量运行时** `mountMotionSystem({ root })`，不引入 Lenis、GSAP 或新依赖；不调用 `preventDefault`，不修改 `scrollTop`，不伪造惯性滚动。滚动本身始终由浏览器完成，运行时只编排进度、揭示、路由进入与装饰视差。
2. **三档模式**：`resolveMotionMode` 按 `prefers-reduced-motion` → 粗指针或宽度 `< 900px` → 桌面精细指针，依次判定 `reduced` / `lite` / `full`。桌面获得阻尼进度与视差；触屏与窄屏只保留 8px 揭示并被动同步进度；减少动态效果偏好下全部瞬时显示。
3. **滚动阻尼**：`dampScroll` 使用帧率无关的指数阻尼，`MOTION_DAMPING_RATE = 11 /s`，帧间隔截断 50ms，高刷新率屏幕按 16.67ms 节流至 60fps 视觉更新；误差 ≤ `0.0008` 时吸附到目标并停止 rAF。
4. **动效原语**：`[data-reveal]` 由 IntersectionObserver 揭示一次（threshold 0.08、rootMargin `0px 0px -6% 0px`）；`[data-route-view]` 以路径名为键播放 280ms 进入动画并瞬时复位原生滚动；`[data-parallax]` / `[data-parallax-scene="orbit"]` 最多更新 12 个节点，使用独立 `translate` 属性。
5. **Token**：新增 12 个动效编排 Token，Token 总数 438 → **450**；`prefers-reduced-motion: reduce` 下把 `--dur-reveal`、`--dur-page` 归零为 `--dur-instant`，全部揭示/路由/视差距离归零。
6. **性能实测**：Edge headless 1440×900 DPR 1、`/museum`、3 阶段 ×3 轮采样：静止 165.1 fps、滚动交互 159.5 fps、收敛后 165.1 fps；三阶段 0 帧 >33ms、0 帧 >50ms、0 长任务、Layout 0ms/0 次；滚动阶段 RecalcStyle 392.6ms/456 次（根节点继承变量每帧更新），静止与收敛后 motion 写入为 0。
7. **真实浏览器验证**：桌面 1440×620 进入 `full`，滚动中 target `0.7379` / damped `0.5866` / velocity `0.921`，约 900ms 后 `idle` 且两者均为 `0.7379`，4 个展馆插画视差写入 `0.841 / -0.194`；移动 390×844 进入 `lite`，无 rAF、无视差，进度 `0.7162`；reduced 进入 `reduced`，6/6 揭示可见、动画与视差均为 `none`。
8. **不变量**：不新增 `.glassSurface` 或模糊层（静止 2 / 搜索 1 / 移动 2 层不变）；不劫持键盘 `PageDown`、触控与搜索浮层内部滚动；不覆盖既有 `transform` 与 hover 过渡；不提前实现 Task 2.7–2.8 三维原型或业务功能。
9. **验证结果**：`tsc --noEmit` 0 error、`eslint .` 0 error；Vitest **76/76**（10 文件，`design-tokens` 24、`motionSystem` 8）；Playwright 全量 **117 条：107 通过 / 10 跳过**（4 workers 运行；新增 `motion.spec.ts` 18 条中 14 通过 / 4 条仅桌面测试跳过）；Vite build 677 modules；Maven 后端回归 6/6。
10. **范围边界**：本任务不实现 Task 2.7 三维地球原型、Task 2.8 展馆原型、任何业务数据/认证/API/数据库变更；交付时保持「待用户验收」，不自行宣布完成。

## 1. 技术选型与边界

### 1.1 路线对比

| 路线 | 视觉收益 | 性能 / 风险 | 兼容与降级 | 维护成本 | 结论 |
| --- | --- | --- | --- | --- | --- |
| **原生滚动 + 应用级轻量运行时（rAF 阻尼 + IO 揭示 + CSS 变量）** | 进度条、揭示、路由进入与装饰视差完整；保留原生滚动语义 | 仅 full 模式在滚动/收敛期间运行 60fps 封顶 rAF；静止停止；lite/reduced 不启动 rAF | 无第三方依赖；无 IO 时全部直接可见；reduced-motion 优先 | 2 个 TS 文件 + 1 个 CSS 文件，易审计 | **采用** |
| Lenis 平滑滚动库 | 统一虚拟阻尼与全局 scroll 事件 | 接管滚动位置，容易与键盘、浮层内部滚动、锚点、移动端惯性冲突 | 需额外处理降级与销毁 | 新依赖与版本维护 | 不采用 |
| GSAP + ScrollTrigger | 复杂时间线、滚动叙事能力强 | 包体与许可/维护成本高；本阶段仅需进度、揭示与轻视差 | 需完整降级分支 | 重，超出当前范围 | 不采用 |

### 1.2 明确不宣称与不做

- **不宣称「平滑滚动库」**：运行时不做虚拟滚动、不改写 `scrollTop`、不在 wheel/touch 事件上 `preventDefault`；自然惯性仍来自浏览器与操作系统。
- **不做内容位移视差**：视差只作用于装饰节点（展馆插画 SVG、首页球体包装、首页舞台轨道 `::after`），不移动正文、不移动可交互控件。
- **不新增依赖**：`package.json` 与 `package-lock.json` 未变更；Motion 15 继续只服务 SearchOverlay 既有进出场。
- **不新增玻璃层**：`motion.css` 不含 `backdrop-filter`；不添加 `.glassSurface`；不改变 Task 2.4/2.5 的层级预算。
- **不把遥测当业务状态**：`--scroll-*` 与 `--parallax-progress` 只是运行时视觉/诊断变量，不写入存储、不上报、不驱动路由或搜索语义。

### 1.3 范围边界

| 属于 Task 2.6 | 不属于 Task 2.6（留待后续） |
| --- | --- |
| 三档模式判定与媒体查询响应；指数阻尼进度与空闲停机；IntersectionObserver 揭示；路由进入动画与滚动复位；最多 12 个装饰视差节点；12 个动效 Token；壳层进度条；单测 / E2E / 真实浏览器探针 / 性能审计；规范与样例板 | Task 2.7 ATLAS 三维地球视觉原型；Task 2.8 MUSEUM 沉浸式展馆视觉原型；Task 2.9 响应式与无障碍专项；任何业务数据、认证、API、数据库或内容接入 |

## 2. Token 与运行时变量

### 2.1 新增动效编排 Token（单一来源 `tokens.css`）

| 类别 | Token | 值 | 用途 |
| --- | --- | --- | --- |
| 时长 | `--dur-reveal` | `480ms` | `[data-reveal]` 揭示动画 |
| 时长 | `--dur-page` | `280ms` | `[data-route-view]` 路由进入 |
| 缓动 | `--ease-reveal` | `cubic-bezier(0.16, 1, 0.3, 1)` | 揭示与路由进入共用 |
| 距离 | `--motion-reveal-distance` | `14px` | full 模式揭示位移 |
| 距离 | `--motion-reveal-distance-lite` | `8px` | lite 模式揭示位移 |
| 节奏 | `--motion-reveal-stagger` | `60ms` | `data-reveal-order="1..5"` 错峰步长 |
| 距离 | `--motion-page-distance` | `10px` | 路由进入位移 |
| 视差 | `--motion-parallax-far` | `18px` | `data-parallax="far"`（保留能力，当前未挂载） |
| 视差 | `--motion-parallax-near` | `10px` | `data-parallax="near"`（首页球体包装） |
| 视差 | `--motion-parallax-art` | `12px` | `data-parallax="art"`（展馆插画 SVG） |
| 视差 | `--motion-parallax-orbit` | `24px` | 首页舞台 `data-parallax-scene="orbit"` 的 `::after` |
| 几何 | `--motion-progress-height` | `2px` | ContextBar 底部滚动进度条 |

> Token 总数由 Task 2.5 的 438 个增至 **450 个**（+12）。`prefers-reduced-motion: reduce` 下 `--dur-reveal`、`--dur-page` 设为 `var(--dur-instant)`，`--motion-reveal-distance*`、`--motion-page-distance`、`--motion-parallax-*` 归零。

### 2.2 运行时变量（非设计 Token，`design-tokens.test.ts` 白名单）

| 变量 | 写入位置 | 格式 | 语义 |
| --- | --- | --- | --- |
| `--scroll-progress` | `<html>` 内联样式 | 4 位小数，`[0, 1]` | 归一化目标滚动进度 |
| `--scroll-damped` | `<html>` 内联样式 | 4 位小数，`[0, 1]` | 指数阻尼后的视觉进度（full 下用于诊断；进度条读取 `--scroll-progress`） |
| `--scroll-velocity` | `<html>` 内联样式 | 3 位小数，`[-2, 2]` | 阻尼速度诊断值（进度/秒 ×0.5，夹紧后输出） |
| `--parallax-progress` | 视差节点自身内联样式 | 3 位小数，`[-1, 1]` | 元素相对视口的位置映射；motion.css 用它计算 `translate` |

> 除上述 4 个外，沿用既有白名单 `--tilt-x` / `--tilt-y`、`--light-pointer-x/y/speed`、`--light-scroll`、`--light-input`；不新增其他运行时变量。

## 3. 模式判定与能力分级

`resolveMotionMode({ prefersReducedMotion, coarsePointer, viewportWidth })`：

1. `prefersReducedMotion === true` → `reduced`；
2. `coarsePointer === true` 或 `viewportWidth < 900`（`MOTION_BREAKPOINT_PX`）→ `lite`；
3. 其余 → `full`。

运行时在 `matchMedia('(prefers-reduced-motion: reduce)')`、`matchMedia('(pointer: coarse)')`、`resize` 变化时重新判定，切换时立即清理/重建对应状态；`<html>` 输出 `data-motion-mode="full|lite|reduced"`、`data-motion-ready="true"` 与 `data-scroll-state="idle|scrolling"`。

| 能力 | `full` | `lite` | `reduced` |
| --- | --- | --- | --- |
| 触发条件 | 桌面精细指针且宽度 ≥900px | 粗指针或宽度 <900px | 减少动态效果偏好 |
| rAF 阻尼循环 | 仅滚动/收敛期间，60fps 封顶 | 不启动 | 不启动 |
| `--scroll-progress` / `--scroll-damped` | 目标 + 阻尼；收敛后相等 | 原始进度立即写入两者 | 原始进度立即写入两者 |
| `--scroll-velocity` | 阻尼速度；静止为 `0.000` | 恒为 `0.000` | 恒为 `0.000` |
| 揭示 | IO 触发，14px / 480ms | IO 触发，8px / 480ms | 全部直接 `visible`，无动画 |
| 路由进入 | 280ms / 10px | 280ms / 10px | `animation: none` |
| 视差 | 最多 12 节点，写 `--parallax-progress` | 不写；已有变量清理 | 不写；已有变量清理 |
| 滚动状态 | 滚动时 `scrolling`，收敛后 `idle` | 始终 `idle` | 始终 `idle` |
| 光场（Task 2.5） | shader（若 WebGL 可用） | shader 按既有能力 | 静态 `reduced-motion` |

## 4. 滚动阻尼与进度模型

### 4.1 归一化与阻尼公式

- 归一化进度：`normalizeScrollProgress(scrollY, scrollHeight, viewportHeight) = clamp(scrollY / max(0, scrollHeight - viewportHeight), 0, 1)`；不可滚动页面恒为 `0`。
- 指数阻尼：`α = 1 − e^(−λ·Δt)`，`v ← v + (target − v)·α`；`λ = 11 /s`，`Δt` 截断至 `50ms`；`current` 单调逼近 `target`，不过冲。
- 帧节流：`tick` 记录 `lastFrameTime`，距上一视觉帧不足 `1000/60 − 1` ms 时跳过本帧只续排 rAF，因此高刷新率屏幕仍按 60fps 视觉更新。
- 收敛停机：`|target − damped| > 0.0008` 时续排 rAF；否则 `damped = target`、`velocity = 0`、`lastFrameTime = 0`、`data-scroll-state="idle"` 并停止循环。
- 速度诊断：`((next − previous) / seconds) × 0.5`，夹紧 `±2`，保留 3 位小数；仅用于根变量与测试/探针观测。

### 4.2 状态机与写入

```text
idle ──(scroll, full)──▶ scrolling ──(rAF 收敛)──▶ idle（取消 rAF，velocity = 0）
idle ──(scroll, lite/reduced)──▶ idle（直接 target = damped）
```

- `scroll` 监听为 `{ passive: true }`；`resize` 为 `{ passive: true }`；从不调用 `preventDefault`。
- 每帧仅设置变化过的根变量（先比较字符串），并更新最多 12 个视差节点；视差节点先读 `getBoundingClientRect()`，进度字符串未变化时不重复写。
- 卸载时恢复 `<html>` 属性与变量、移除全部 `[data-reveal]` 状态与 `[data-parallax]` 局部变量、断开两个观察器、取消 rAF、移除监听与媒体查询订阅。

## 5. 动效原语契约

### 5.1 滚动揭示 Reveal

- 节点标记：`[data-reveal]`，可选 `data-reveal-order="1..5"`。
- `motion.css`：full/lite 下未 visible 节点 `opacity: 0; translate: 0 var(--motion-reveal-distance)`；visible 时播放 `atlas-reveal var(--dur-reveal) var(--ease-reveal) both`；`order` 1–5 的 `animation-delay` 为 `--motion-reveal-stagger` 的 1–5 倍。
- 观察器：`IntersectionObserver` 配置 `{ rootMargin: '0px 0px -6% 0px', threshold: 0.08 }`；进入视口后设置 `data-reveal-state="visible"` 并立即 `unobserve`，不重复触发。
- 路由懒加载的新节点由 `MutationObserver({ childList: true, subtree: true })` 在微任务中合并扫描；已在 full/lite 下标记 `pending` 并观察。
- 降级：`typeof IntersectionObserver !== 'function'` 或模式为 `reduced` 时，全部节点直接 `visible`；`reduced` 下 `opacity: 1 !important`、`animation/transition/translate: none !important`，内容始终可见且不锁定焦点。
- 当前挂载：`PageIntro` 头部、`AtlasHomePage` hero eyebrow/标题/lede/actions/facts、球体列、dock、`MuseumOverviewPage` 4 个展馆入口与 footnote、`RoutePlaceholder` header/metaGrid。

### 5.2 路由进入 Route enter

- `AppShell` 在 `main` 内用 `key={location.pathname}` 渲染 `.routeView`，输出 `data-route-view={location.pathname}`；路由变化即重建节点并播放 `atlas-page-enter var(--dur-page) var(--ease-reveal) both`（opacity 0→1，`translate: 0 var(--motion-page-distance)` → none）。
- 路由切换的 `useEffect` 调用 `window.scrollTo({ top: 0, left: 0, behavior: 'instant' })`，不干扰原生滚动行为；`.routeView { min-height: 100%; }` 保持布局连续。
- 不新增 DOM 玻璃层；原有 `<Suspense>` 加载占位与焦点移动逻辑保持不变。

### 5.3 装饰视差 Parallax

- 映射公式：`computeParallaxProgress(top, height, viewportHeight) = clamp(((viewportHeight − top) / (viewportHeight + height)) × 2 − 1, −1, 1)`；元素进入视口底为 `−1`，居中为 `0`，离开视口顶为 `+1`。
- 选择器：`[data-parallax], [data-parallax-scene]`；`refreshParallaxNodes` 用 `.slice(0, 12)` 强制上限 `MOTION_MAX_PARALLAX_NODES = 12`。
- CSS 仅 full 模式生效：
  - `[data-parallax="far"]` → `translate: 0 calc(var(--motion-parallax-far) * var(--parallax-progress, 0))`；
  - `[data-parallax="near"]` → `10px × progress`；
  - `[data-parallax="art"]` → `12px × progress`；
  - `[data-parallax-scene="orbit"]::after` → `24px × progress`。
- 使用独立 `translate` 属性，不覆盖组件既有 `transform`、hover 过渡或 `filter`；`lite/reduced` 下不写变量并清理残留。
- 当前挂载：`AtlasHomePage` 舞台 `orbit`、球体包装 `near`；`MuseumOverviewPage` 4 个 SVG 展馆插画 `art`。

## 6. 集成范围

| 文件 | 变更 | 说明 |
| --- | --- | --- |
| `frontend/src/shared/motion/motionPolicy.ts` | 新增 | 模式判定、阻尼、归一化、视差映射、常量 |
| `frontend/src/shared/motion/motionEngine.ts` | 新增 | `mountMotionSystem` 运行时、观察器、清理逻辑 |
| `frontend/src/styles/motion.css` | 新增 | reveal / page / parallax / reduced 原语与 reduced-motion 兜底 |
| `frontend/src/main.tsx` | 修改 | 在 `tokens.css`、`global.css` 后引入 `motion.css` |
| `frontend/src/app/AppShell.tsx` / `.module.css` | 修改 | `useLayoutEffect` 挂载运行时、`data-motion-root`、`data-route-view` 包装、滚动复位、`.routeView` |
| `frontend/src/features/shell/ContextBar.tsx` / `.module.css` | 修改 | `data-testid="scroll-progress"` 进度条（`scaleX(var(--scroll-progress))`） |
| `frontend/src/styles/tokens.css` | 修改 | 新增 12 个 Motion Token 与 reduced-motion 归零 |
| `frontend/src/features/atlas/AtlasHomePage.tsx` / `.module.css` | 修改 | hero / 球体 / dock reveal、球体 near 视差、舞台 orbit、`.globeParallax` |
| `frontend/src/features/museum/MuseumOverviewPage.tsx` | 修改 | 4 个 gate reveal 与 order、4 个 gateArt art 视差、footnote reveal |
| `frontend/src/shared/components/PageIntro.tsx` | 修改 | header 统一 `data-reveal` |
| `frontend/src/features/system/RoutePlaceholder.tsx` | 修改 | header 与 metaGrid 揭示 |
| `frontend/src/tests/design-tokens.test.ts` | 修改 | 白名单 4 个变量；新增 Task 2.6 Token/原语/reduced 契约断言（23→24 项） |
| `frontend/e2e/light-field.spec.ts` | 修改 | 修复 `patched` 的 `this` 类型以通过 TypeScript 检查 |
| `frontend/src/tests/motionSystem.test.tsx` | 新增 | 8 项：纯函数 4 + 运行时 3 + AppShell 集成 1 |
| `frontend/e2e/motion.spec.ts` | 新增 | 6 条 ×3 项目 = 18 条三视口 E2E |

> 后端、API、数据库、认证、搜索语义、路由清单与受保护索引均未修改。

## 7. 无障碍与交互不变量

1. **原生滚动权利**：不拦截 wheel / touch / keyboard；桌面 `PageDown` 可滚动页面；搜索浮层结果列表内部 `scrollTop` 修改不改变 `window.scrollY`。
2. **减少动态效果优先**：媒体查询命中时 `mode = reduced`；揭示直接可见、路由与视差 `animation/transition/translate: none`、光场进入 Task 2.5 既有静态 `reduced-motion` 分支；tokens 层同时归零时长与距离。
3. **无观察器降级**：缺少 `IntersectionObserver` 时全部揭示直接可见，不出现永久透明内容。
4. **焦点与可读性**：揭示只改变 opacity/translate，不隐藏焦点；所有正文与控件保持原 DOM 与键盘顺序。
5. **玻璃预算不回归**：`motion.css` 无 `backdrop-filter`、无 `.glassSurface`；`motion.spec.ts` 断言首页静止可见玻璃层仍为 2，`material.spec.ts` 与 `light-field.spec.ts` 继续覆盖 2 / 1 / ≤2 层。
6. **视差范围与安全**：仅装饰节点、最多 12 个、进度夹紧 `[-1, 1]`，不移动正文、不改变布局几何。
7. **不劫持光场预算**：不新增持续 rAF；full 仅在滚动/收敛期间运行，静止即停；lite/reduced 与 Task 2.5 光场的 30fps 上限互不叠加。

## 8. 性能审计

测试方法：生产 `vite preview`（`127.0.0.1:4173`）、Edge headless 1440×900 DPR 1、路由 `/museum`、3 个阶段 ×3 轮；每轮先遍历全部 `[data-reveal]` 预热稳态，再以 `requestAnimationFrame` 采样帧间隔、用 `PerformanceObserver('longtask')` 统计长任务、用 CDP `Performance.getMetrics` 读取 Task/Script/RecalcStyle/Layout 与 JS Heap，并拦截 `CSSStyleDeclaration.prototype.setProperty` 统计 `--scroll-progress` / `--scroll-damped` / `--parallax-progress` 写入次数。原始数据见 [`performance-audit.json`](../evidence/task-2.6/performance-audit.json)。

| 阶段 | 时长 | rAF 中位 | p95 / p99 / max | >33ms | >50ms | 长任务 | motion 写入（中位） | Task / Script | RecalcStyle | Layout | Heap |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 静止基线 `idleBaseline` | 2.4s | 165.1 fps | 6.3 / 6.4 / 6.8ms | 0 | 0 | 0 | 0 | 60.8 / 8.1ms | 0ms / 0 次 | 0ms / 0 次 | 4.10 MB |
| 滚动交互 `scrollInteraction` | 2.4s | 159.5 fps | 6.3 / 12.2 / 12.3ms | 0 | 0 | 0 | 496 | 518.9 / 21.8ms | 392.6ms / 456 次 | 0ms / 0 次 | 4.40 MB |
| 收敛后 `settledIdle` | 1.8s | 165.1 fps | 6.2 / 6.4 / 13.8ms | 0 | 0 | 0 | 0 | 46.8 / 6.1ms | 0ms / 0 次 | 0ms / 0 次 | 4.01 MB |

**解读与边界**：

- 三阶段均无超过 33ms/50ms 的帧、无长任务、无布局；滚动阶段 p99 帧间隔 12.2ms，仍低于 16.7ms 帧预算。
- 滚动阶段 RecalcStyle 392.6ms / 456 次来自每帧更新 `<html>` 上**可继承**的 `--scroll-progress` / `--scroll-damped`，会触发全文档样式重算；总 Task 518.9ms 占 2.4s 窗口约 22%，在当前桌面环境余量充足，但这是本方案最主要的 CPU 成本（风险 R-30）。
- 曾尝试把上述变量改为 `@property` 非继承并同步写局部变量，实测滚动阶段 RecalcStyle 升至约 1.36s/404 次、rAF 中位降至 133 fps，因此已回退；当前保留更稳定的继承写法，后续若在低端设备遇到瓶颈可再评估作用域隔离。
- lite 与 reduced 不启动 rAF，不承担逐帧 RecalcStyle；静止与收敛后 motion 写入为 0，符合“不必要时停止动画循环”。
- 该结果仅代表当前桌面 headless 环境，不外推为低端移动设备、Safari/Firefox 或高 DPR 真机保证。

## 9. 真实浏览器与自动化验证

### 9.1 真实浏览器探针（`probe_task26`，Edge headless，生产 preview）

| 环境 | 结果 |
| --- | --- |
| Desktop 1440×620 `/` | `mode=full`、`ready=true`、路由 `/`、`routeAnimation=atlas-page-enter`；orbit `::after` `translate: 0px -5.064px`，near 层 `0px -1.55px`；下屏 dock 保持 `pending` 待滚动 |
| Desktop 1440×620 `/museum` 45% | 滚动 120ms：`scrolling`、target `0.7379`、damped `0.5866`、velocity `0.921`；900ms 后：`idle`、`0.7379 / 0.7379`、velocity `0.000`；4 个 art 视差 `0.841 / 0.841 / -0.194 / -0.194`（computed `0px 10.092px` / `0px -2.328px`） |
| Mobile 390×844 `/museum` 45% | `mode=lite`、`idle`、target = damped = `0.7162`；4 个 art 视差变量为空；无 console/page error |
| Reduced 1440×620 `/museum` 45% | `mode=reduced`、`idle`、route animation `none`、6/6 reveal `visible`、animation `none`、视差为空、舞台 `::after` translate `none` |

### 9.2 自动化结果

- `tsc --noEmit`：0 error；`eslint .`：0 error（均包含最新 `motionEngine` 回退版本）。
- Vitest：**76/76 通过**（10 文件）：`design-tokens` 24、`lightField` 6、`motionSystem` 8、`components` 10、`shell` 10、`search` 5、`routeManifest` 5、`webgl` 4、`api` 3、`errorBoundary` 1；`motionSystem` 的 React `act(...)` 警告已消除。
- Playwright 全量：**117 条：107 通过 / 10 跳过 / 0 失败**（`PW_CHANNEL=msedge`，`--workers=4`）；新增 `motion.spec.ts` 6 条 ×3 项目 = 18 条，其中 14 通过 / 4 跳过（2 条仅桌面测试在 tablet/mobile 跳过）。跳过的 10 条均为非桌面项目的仅桌面精细指针测试。运行后已 `git checkout -- docs/evidence/task-1.8/visual` 恢复受保护视觉截图。
- Vite build：成功 677 modules；主 CSS 69.13 kB / gzip 13.57 kB；入口 JS 146.82 kB / gzip 49.41 kB；`react-shell` 314.13 kB / gzip 98.78 kB；`AtlasHomePage` CSS 8.70 kB / gzip 2.27 kB、JS 21.28 kB / gzip 7.76 kB。
- Maven 后端回归（JDK 25，`mvn -B -ntp test`）：6/6 通过；后端未改。
- 样例板复核：1600×2892 PNG；`overflow: 0`、`clipped: []`；实时演示视窗滚动至 68% 后 `target = damped = 0.6798`、velocity `0.000`、2 个可见视差节点、orbit `0px 8.64px`；0 console/page error。

## 10. 已知限制与交接

1. **平台覆盖**：仅在本机 Edge/Chromium headless 验证 `full` / `lite` / `reduced`；未覆盖 Safari、Firefox、真实触屏手机与高 DPR 设备，列入 R-30 与 Task 2.9。
2. **RecalcStyle 成本**：滚动阶段根节点继承变量导致 456 次样式重算（392.6ms / 2.4s），当前无布局与长任务；若后续新增依赖根滚动变量的复杂子树，需要重新测量或改为更局部的变量写入方案。
3. **本机高并行 E2E 偶发超时**：默认 8 workers 在本机并行时曾出现单个用例 45s 超时（`responsive.spec.ts` 的 context 关闭超时、`light-field.spec.ts` 搜索输入脉冲偶发超时）；使用 `--workers=4` 可稳定 107/10 通过，CI 配置已固定 2 workers。该现象属测试环境并行资源竞争，不改变产品逻辑，但后续扩大 E2E 时需关注。
4. **能力检测边界**：`prefers-reduced-motion` 与 `(pointer: coarse)` 变化会即时切换；不支持 `matchMedia` 的极旧环境不在支持范围；无 `IntersectionObserver` 时退化为全部可见，但无观察动画。
5. **不提供用户手动动效强度面板**：当前只遵循系统媒体查询，不新增设置入口或持久化偏好。
6. **视差节点上限**：固定 12 个；后续任务若需要更多视差装饰，必须先更新 `motionPolicy.ts`、`motion.spec.ts` 与性能审计，不可静默超限。
7. **Task 2.7 已交接（未破坏契约）**：三维地球视觉与交互原型已交付并保持 `data-parallax` / `data-reveal` / `data-route-view` 不变；Task 2.7 的 `AtlasGlobe` 使用 `scrollZoom: false` 不劫持滚轮，新增 13 个地球 Token 后总数 463，`motion.spec.ts` 18 条与 `motionSystem.test.tsx` 8 项继续通过；详见 [`ATLAS_GLOBE_PROTOTYPE.md`](./ATLAS_GLOBE_PROTOTYPE.md)。
8. **Task 2.8 已交接（未破坏契约）**：MUSEUM 走读与沉浸层不新增滚动劫持；M04 舞台过渡仅复用既有 `--dur-medium`（300ms，reduced-motion 下退化为 `--dur-instant` 0），M07 空间展厅的自动巡游默认关闭、用户操作即暂停且 reduced-motion 直接阻断 3D；`tokens.css` 新增 30 个 MUSEUM Token 后总数 493，`motion.spec.ts` 18 条与 `motionSystem.test.tsx` 8 项继续通过；详见 [`MUSEUM_IMMERSIVE_PROTOTYPE.md`](./MUSEUM_IMMERSIVE_PROTOTYPE.md)。

## 11. Task 2.7 交接核对

- **滚动与视差**：`AtlasHomePage` 继续只在 `.stage` 与 `.globeParallax` 挂 orbit/near 视差节点；`AtlasGlobe` 作为 `.globeParallax` 子节点不新增视差节点、不覆盖 `transform`，桌面舞台收紧后视差节点仍为 6 个（≤12）；`AtlasGlobe` 设置 `scrollZoom: false` 与 `touch-action: pan-y`，页面滚轮滚动仍由原生 `window` 滚动与 `mountMotionSystem` 接管。
- **动效与 reduced-motion**：MapLibre 相机 `easeTo` 在地球组件内部独立处理，`prefers-reduced-motion: reduce` 下时长 0；Task 2.6 的 `reduced` 模式（route animation none、6/6 reveal visible、无视差）不变，Task 2.7 E2E 断言 reduced 下切换镜头 <350ms。
- **玻璃与 Token**：Task 2.7 未新增 `.glassSurface` 或 `backdrop-filter`，玻璃预算「静止 2 / 搜索 1 / 移动 2」继续由 `material.spec.ts` 15 条守卫；`tokens.css` 新增 13 个 `--globe-map-*` Token（总 463），`design-tokens.test.ts` 扩至 25 项通过。
- **回归状态**：Task 2.7 交付后 Vitest 92/92、Playwright 全量 138 条（118 通过 / 20 跳过 / 0 失败）、Vite build 成功、Maven 6/6；`motion.spec.ts` 18 条与 `motionSystem.test.tsx` 8 项继续通过。用户 2026-12-23 回复「继续2.7」验收通过 Task 2.6；本规范保持「已完成」。

## 12. Task 2.8 交接核对

- **滚动与视差**：MUSEUM 真实导览与虚拟展馆保持原生文档滚动；M04 沉浸层 / M07 空间 overlay 打开时仅通过 `useImmersiveDialog` 锁定 body 滚动，关闭后恢复；不新增视差节点、不改写 `scrollTop`、不调用 `preventDefault` 拦截滚轮。
- **动效与 reduced-motion**：M04 舞台淡入复用 `--dur-medium`（300ms），reduced-motion 下归零；M07 空间自动巡游默认关且约 4.8s 步进可被拖拽/方向键/热点/手动切件打断；reduced-motion 直接阻断 3D 并保留画廊/文字视图。未新增 Lenis/GSAP。
- **玻璃与 Token**：Task 2.8 未新增 `.glassSurface` 或 `backdrop-filter`，玻璃预算「静止 2 / 搜索 1 / 移动 2」继续由 `material.spec.ts` 15 条守卫；`tokens.css` 新增 30 个 `--museum-*` Token（总 493），`design-tokens.test.ts` 扩至 28 项通过。
- **回归状态**：Task 2.8 交付后 Vitest 107/107、Playwright 全量 171 条（136 通过 / 35 跳过 / 0 失败）、Vite build 成功、Maven 6/6；`motion.spec.ts` 18 条与 `motionSystem.test.tsx` 8 项继续通过。本规范保持「已完成」；Task 2.8 状态为「待用户验收」。
