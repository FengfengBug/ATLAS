# ATLAS Liquid Glass 材质与组件效果规范

> 文档版本：v0.1.4（Task 2.4；2026-12-23 用户验收通过，Task 2.5 光场、Task 2.6 动效、Task 2.7 地球与 Task 2.8 展馆边界已同步）\
> 更新日期：2026-12-23\
> 状态：已完成（用户 2026-12-23 回复「确认验收，继续2.5」验收通过）\
> 上游依据：[品牌视觉方向](./BRAND_VISUAL_DIRECTION.md)、[Design Token 系统](./DESIGN_TOKEN_SYSTEM.md)、[模块视觉基准](./MODULE_VISUAL_BASELINE.md)、[导航、布局与基础组件规范](./NAVIGATION_AND_COMPONENTS.md)、[参考案例：材质与交互](./reference-cases/material-and-interaction.md)。\
> 实现基线：[`tokens.css`](../../frontend/src/styles/tokens.css)、[`global.css`](../../frontend/src/styles/global.css)、[`useGlassSpotlight.ts`](../../frontend/src/shared/hooks/useGlassSpotlight.ts)、[`SceneDock.tsx`](../../frontend/src/shared/components/SceneDock.tsx)、[`ContextBar.tsx`](../../frontend/src/features/shell/ContextBar.tsx)、[`MobileBars.tsx`](../../frontend/src/features/shell/MobileBars.tsx)、[`SearchOverlay.tsx`](../../frontend/src/features/shell/SearchOverlay.tsx)、[`AppShell.tsx`](../../frontend/src/app/AppShell.tsx)。\
> 视觉样例：[Task 2.4 材质样例板](../evidence/task-2.4/material-specimen.html)（截图 [`material-specimen-board.png`](../evidence/task-2.4/material-specimen-board.png)）。\
> 自动校验：[`design-tokens.test.ts`](../../frontend/src/tests/design-tokens.test.ts)、[`components.test.tsx`](../../frontend/src/tests/components.test.tsx)、[`material.spec.ts`](../../frontend/e2e/material.spec.ts)。\
> 性能证据：[`performance-audit.json`](../evidence/task-2.4/performance-audit.json)。

## 0. 一页结论

1. **技术路线**：采用 **CSS `backdrop-filter` + 分层渐变 + 指针高光** 作为 Web 材质基线；不采用 SVG 位移滤镜或 WebGL/WebGPU 折射，因为当前阶段性能、兼容、可访问性与维护成本不匹配。本基线是 CSS 近似，**不宣称复刻 Apple 原生 Liquid Glass 材质**。
2. **材质参数**：浅色玻璃 `--glass` 由 `0.72` 校准为 `rgba(247, 243, 234, 0.82)`，强玻璃 `--glass-strong` 为 `0.90`，深色玻璃 `--glass-dark` 为 `rgba(10, 22, 23, 0.62)`；模糊 `18px` + 饱和 `138%`；光学层由静态 sheen、折射带、1px 内边缘与 240px 指针径向高光构成。
3. **使用范围**：玻璃只用于控制层——`ContextBar`、`MobileTopBar`、`MobileWorldBar`、`SceneDock`、`SearchOverlay` 面板；正文卡片、列表、表格与阅读区保持实色纸面，不铺玻璃。
4. **层级预算**：任何视图可见 `backdrop-filter` 模糊层 **≤ 2 层**；桌面首页静止 2 层（ContextBar + SceneDock），桌面其他页面 1 层（ContextBar），搜索浮层打开时仅 1 层（SearchOverlay 面板，壳层暂停模糊），移动端首页 2 层（顶栏 + 底栏，内容区不模糊）。
5. **可读性**：浅色玻璃在纸面、赭石与深色内容上均保持正文 ≥ 7:1、次级文字 ≥ 4.5:1；最坏深底 `ink-950` 叠加 `--glass` 时正文 9.86:1、次级 4.97:1。`--text-muted` 在 `--glass` 叠 `ink-950` 上仅 3.43:1，因此**玻璃表面正文不使用 `--text-muted`**。深色玻璃只在深色舞台使用，浅色文字 ≥ 7:1、次级 ≥ 4.5:1。
6. **降级路径**：标准浏览器启用模糊；不支持 `backdrop-filter` 时由 token 层在首屏前降级为不透明纸/墨；`prefers-reduced-transparency: reduce` 关闭模糊与光学伪层、背景变不透明；`prefers-reduced-motion: reduce` 与粗指针/触摸禁用指针高光。三条路径均有单测或 E2E 验证。
7. **性能实测**：生产预览构建在 Edge 159 headless、1440×900、16 逻辑核环境 3 轮 × 2.4s 采样：静止与指针扫过 SceneDock 的中位 FPS 分别为 165.2 / 165.1，最差 P95 帧间隔均 6.3ms，超 33ms 帧 0，长任务 0；指针交互期间中位样式重算 142 次 / 29.94ms（2.4s 内），布局次数 0。该结果只证明当前桌面环境相对开销低，不替代低端真机评测。
8. **范围边界**：本任务不实现 Task 2.5 动态背景、Task 2.6 完整动效编排、Task 2.7 三维地球交互或任何业务功能；不新增导航入口、不修改受保护索引与数据文件。

## 1. 技术选型与边界

### 1.1 三条路线对比

| 路线 | 视觉收益 | 性能 / 风险 | 兼容与降级 | 维护成本 | 结论 |
| --- | --- | --- | --- | --- | --- |
| **CSS `backdrop-filter` + 分层渐变 + 指针高光** | 能表达纸感底色、背景模糊饱和、静态折射带与光标聚光，足以支撑控制层材质 | 合成器处理模糊；两层封顶后可控，可随 `prefers-reduced-transparency` 关闭 | 现代 Chromium / Safari / Firefox 支持；`@supports not` 直接回退不透明 | Token 化、无 shader 构建链，样式可审计 | **采用** |
| SVG `feDisplacementMap` 位移滤镜 | 可做更明显的折射扭曲 | 大区域位移滤镜代价高，容易掉帧；与 `backdrop-filter` 叠加时不可控 | 浏览器实现差异大，降级复杂 | 滤镜参数与布局耦合，调试成本高 | 不采用 |
| WebGL / WebGPU 折射 shader | 物理近似上限最高 | 需离屏画布与着色器、显存与合成开销，低端设备风险大 | 依赖 WebGL 能力与上下文恢复；无 WebGL 时需整套视觉回退 | 引入 renderer / shader 资产与更多测试面 | 不采用 |

### 1.2 明确不宣称与不做

- **不宣称复刻 Apple 原生 Liquid Glass**：不使用系统私有 API、不做真实透镜位移、色散或动态高光物理模拟。
- **不做自动循环动画**：指针高光只响应真实指针移动，不主动播放循环高光或呼吸动画。
- **不做玻璃内容层**：不把正文卡片、列表、表格、阅读页、管理后台内容表格玻璃化。
- **不新增模糊层来叠加效果**：需要更多“玻璃感”时优先调整已有控制层的 Token，不新增第 3 个 `backdrop-filter` 容器。
- **不改变内容与交互语义**：玻璃为纯视觉增强；键盘焦点、链接、按钮语义与 `aria-*` 属性保持既有契约。

### 1.3 范围边界

| 属于 Task 2.4 | 不属于 Task 2.4（留待后续） |
| --- | --- |
| 玻璃 Token 校准与光学层 Token；全局 `.glassSurface` 规则；壳层与组件落地；共享指针高光 Hook；层级预算与降级；可读性计算；性能审计；规范与样例板 | Task 2.5 动态背景与光场；Task 2.6 滚动阻尼、视差与完整动效编排；Task 2.7 三维地球交互；Task 2.8 展馆原型；任何认证、搜索投影、数据接入或后台业务 |

## 2. Token 与光学层结构

### 2.1 材质 Token（单一来源 `tokens.css`）

| 类别 | Token | 值 | 用途 |
| --- | --- | --- | --- |
| 基底 | `--glass` | `rgba(247, 243, 234, 0.82)` | 浅色玻璃控制层；Task 2.4 由 `0.72` 校准 |
| 基底 | `--glass-strong` | `rgba(248, 245, 238, 0.90)` | 需要更强遮盖的浅色玻璃（保留，不新增默认模糊层） |
| 基底 | `--glass-dark` | `rgba(10, 22, 23, 0.62)` | 深色沉浸舞台控制层（`tone="dark"`） |
| 基底 | `--glass-border` / `--glass-dark-border` | `var(--white-a46)` / `var(--paper-a16)` | 玻璃边缘描边 |
| 模糊 | `--glass-blur` / `--glass-saturate` | `18px` / `138%` | `backdrop-filter: blur(18px) saturate(1.38)` |
| 折射 | `--glass-sheen-light` / `--glass-sheen-dark` | `linear-gradient(180deg, …)` | 顶/底 1px 感高光与底缘压暗 |
| 折射 | `--glass-refraction-light` / `--glass-refraction-dark` | `linear-gradient(112deg, …)` | 静态斜向折射带，不随指针重排 |
| 指针 | `--glass-pointer-light` / `--glass-pointer-dark` | `rgba(255, 255, 255, 0.36)` / `rgba(227, 198, 156, 0.20)` | 指针径向高光颜色 |
| 指针 | `--glass-pointer-size` / `--glass-pointer-stop` | `240px` / `72%` | 高光半径与衰减终点 |
| 指针运行时 | `--glass-spot-x` / `--glass-spot-y` / `--glass-spot-opacity` | `50%` / `0%` / `0` | 由 Hook 写入元素内联样式；无指针时隐藏 |
| 内边缘 | `--glass-inner-light` / `--glass-inner-dark` | `inset 0 1px 0 …, inset 0 -1px 0 …` | 1px 内高光与底缘；也供按钮/键帽/标签页复用 |
| 阴影 | `--shadow-glass-bar` / `--shadow-glass-bar-top` | `0 10px 28px rgba(8, 17, 18, 0.08)` / `0 -10px 28px …` | 固定顶栏/底栏投影 |

> Token 总数由 Task 2.2 的 413 个增至 **428 个**，其中新材料与光学 Token 15 个；全部由 `design-tokens.test.ts` 的 Token 完整性、引用解析与硬编码清零门禁约束。

### 2.2 四层光学结构

`global.css` 中的 `.glassSurface` 是所有玻璃控制层的统一入口：

1. **基底**：元素自身 `background: var(--glass)` 或 `var(--glass-dark)`，提供纸色/墨色半透明遮挡与可读性下限。
2. **静态折射 + sheen（`::before`）**：`position: absolute; inset: 0; z-index: -1; border-radius: inherit; pointer-events: none`。`::before` 叠加 `--glass-refraction-*` 与 `--glass-sheen-*`，深色通过 `[data-glass-tone="dark"]` 切换。
3. **指针聚光（`::after`）**：`radial-gradient(circle var(--glass-pointer-size) at var(--glass-spot-x) var(--glass-spot-y), var(--glass-pointer-*) , transparent var(--glass-pointer-stop))`，`opacity: var(--glass-spot-opacity)`，`transition: opacity var(--dur-medium) var(--ease-out)`。默认隐藏在 `tokens.css` 的运行时默认值。
4. **背景模糊**：仅在 `@supports (backdrop-filter: blur(18px)) or (-webkit-backdrop-filter: blur(18px))` 内应用 `backdrop-filter: blur(var(--glass-blur)) saturate(var(--glass-saturate))`；`isolation: isolate` 确保伪层只在玻璃内部堆叠。

伪元素不占布局、不接收指针事件，不改变组件尺寸与焦点顺序；`border-radius: inherit` 保证任意圆角控制层的光学层与主体轮廓一致（设计 Token 门禁已允许 `inherit` 作为保留父级圆角的合法值）。

### 2.3 Alpha 校准依据

原始 `--glass` 为 `0.72`，在 `ink-950` 最坏深底上合成后：

| 组合 | `0.72` 旧值 | `0.82` 校准值 | 结论 |
| --- | --- | --- | --- |
| `--text` / `--glass` 叠 `ink-950` | 7.76:1 | **9.86:1** | 均 ≥ 7:1 |
| `--text-secondary` / `--glass` 叠 `ink-950` | 3.91:1（不达 AA） | **4.97:1** | 0.82 通过 AA |
| `--text-muted` / `--glass` 叠 `ink-950` | 2.70:1 | 3.43:1 | **仍不通过，禁止用于玻璃正文** |

因此校准为 `0.82` 并确立约束：玻璃正文/次级文字只使用 `--text` / `--text-secondary`（深色舞台使用 `--text-on-dark*`）；`--text-muted` 仅保留在浅色纸面系背景与不透明状态。`--glass-strong` `0.90` 在 `ink-950` 上正文 12.02:1、次级 6.06:1，仍不足以让 `--text-muted`（4.18:1）用于正文，故不依赖强玻璃放开 muted。

深色 `--glass-dark` `0.62` 叠 `paper-50` 时 `--text-on-dark-secondary` 仅 3.52:1，不达 AA；因此**深色玻璃仅用于深色沉浸舞台**，不叠在纸面或浅色内容上。该约束写入 `SceneDock` 的 `tone="dark"` 使用场景与规范，而非只靠视觉判断。

## 3. 可读性验证（WCAG 2.2 AA）

### 3.1 计算口径

- 使用 sRGB 相对亮度公式；半透明玻璃先与背景做 alpha 合成；半透明前景（如 `--text-on-dark-secondary = --paper-a76`）先与合成后的玻璃表面再次合成。
- 可读性阈值：正文目标 ≥ 7:1（增强目标），次级文字与弱化文字 ≥ 4.5:1（AA）；非文字焦点环与控件 ≥ 3:1。
- 全部数值由 [`design-tokens.test.ts`](../../frontend/src/tests/design-tokens.test.ts) 的自动化断言复算，不采用目测。

### 3.2 浅色玻璃与强玻璃

| 表面 | 背景 | 正文 `--text` | 次级 `--text-secondary` | 弱化 `--text-muted` | 使用结论 |
| --- | --- | --- | --- | --- | --- |
| `--glass` 0.82 | `paper-50` | 14.60:1 | 7.36:1 | 5.08:1 | 全部达标 |
| `--glass` 0.82 | `paper-200` | 13.98:1 | 7.05:1 | 4.87:1 | 全部达标 |
| `--glass` 0.82 | `ochre-200` | 14.02:1 | 7.07:1 | 4.88:1 | 全部达标 |
| `--glass` 0.82 | `ink-950` | 9.86:1 | 4.97:1 | 3.43:1 | 正文/次级达标；muted 禁用 |
| `--glass` 0.82 | `mineral-700` | 10.76:1 | 5.42:1 | 3.74:1 | 正文/次级达标；muted 禁用 |
| `--glass-strong` 0.90 | `ink-950` | 12.02:1 | 6.06:1 | 4.18:1 | 正文/次级达标；muted 禁用 |

### 3.3 深色玻璃

| 表面 | 深色舞台 | `--text-on-dark` | `--text-on-dark-secondary` | `--text-on-dark-muted` | 使用结论 |
| --- | --- | --- | --- | --- | --- |
| `--glass-dark` 0.62 | `ink-950` | 15.86:1 | 9.39:1 | 9.32:1 | 全部达标 |
| `--glass-dark` 0.62 | `ink-900` | 15.60:1 | 9.33:1 | 9.17:1 | 全部达标 |
| `--glass-dark` 0.62 | `mineral-700` | 12.96:1 | 8.04:1 | 7.62:1 | 全部达标 |
| `--glass-dark` 0.62 | `paper-50`（禁止） | 4.76:1 | 3.52:1 | — | 次级不达标，禁止叠浅色 |

### 3.4 落地约束

- 玻璃上的正文与次级文字只使用 `--text` / `--text-secondary`；`SceneDock` 深色 `tone="dark"` 使用 `--text-on-dark` / `--text-on-dark-secondary`，状态胶囊使用 `StatusChip onDark`。
- 移除玻璃表面上的 `--text-muted` 正文依赖：`ContextBar` 的快捷键提示、`MobileWorldBar` 未激活项、`SearchOverlay` 的占位符、结果分组头/路径/页脚均改用 `--text-secondary` 或 `--text`。
- 深色玻璃只跟随深色沉浸舞台；Atlas 首页 `SceneDock` 改为 `tone="dark"` 并通过 E2E 断言 `data-glass-tone="dark"` 存在。
- 文字与背景对比之外，状态仍同时使用文本与形状（`StatusChip` 圆点 + 文案），颜色不作为唯一信号。

## 4. 层级预算与使用范围

### 4.1 允许 / 禁止矩阵

| 位置 | 允许玻璃 | 材质与规则 |
| --- | --- | --- |
| 桌面 `ContextBar` | 是（1 层模糊） | 浅色玻璃 + 顶栏阴影 + 内边缘；所有页面 |
| 移动 `MobileTopBar` / `MobileWorldBar` | 是（2 层模糊） | 浅色玻璃 + 顶/底栏阴影；仅 ≤899px |
| `SceneDock` | 是（桌面首页第 2 层；移动内容区不模糊） | 默认 `tone="light"`；深色舞台用 `tone="dark"`；内边缘 + 指针高光 |
| `SearchOverlay` 面板 | 是（浮层打开时唯一 1 层） | `.glassSurface.glassOverlay` + 浅色 tone；打开时壳层暂停模糊 |
| `Button` / `IconButton` / `Kbd` / `ModuleTabs` | 否（仅消费 1px 内高光 Token） | `--glass-inner-light/dark` 不新增模糊层 |
| 内容卡片、列表、表格、阅读页、后台内容区 | **禁止** | 保持实色纸面 `paper-25/50` 或深色表面 |
| 后台 `AdminShell` | 不新增 | 维持既有深色后台壳层，不参与公众玻璃层预算 |

### 4.2 每视图层数矩阵

| 场景 | 可见模糊层 | 机制 |
| --- | --- | --- |
| 桌面 ≥900px 首页（静止） | **2**：ContextBar + SceneDock（dark） | 两条 `.glassSurface` 均启用 `backdrop-filter` |
| 桌面 ≥900px 其他公开页 | **1**：ContextBar | 内容区无 `.glassSurface` 模糊容器 |
| 任意视口打开 `SearchOverlay` | **1**：SearchOverlay 面板 | `AppShell` 写入 `data-search-open="true"`，`[data-search-open="true"] .glassSurface:not(.glassOverlay) { backdrop-filter: none }` |
| 移动 ≤899px 首页（静止） | **2**：MobileTopBar + MobileWorldBar | `@media (max-width: 899px) { #main-content .glassSurface { backdrop-filter: none } }`；SceneDock 保留色调、无模糊、无第 3 层 |
| 移动 ≤899px 其他公开页 | **2**：MobileTopBar + MobileWorldBar | 同上 |
| 减少透明度 `reduce` | **0** | `.glassSurface` 模糊关闭且伪层隐藏；背景 Token 变不透明 |
| 不支持 `backdrop-filter` | **0** | `@supports not` Token 降级为不透明纸/墨；无模糊仍可读 |

> 这里只统计“可见且实际启用 `backdrop-filter`”的 `.glassSurface`；隐藏或 `backdrop-filter: none` 的容器不计。E2E 在桌面 1440×900、平板 768×1024、移动 390×844 三项目逐一计数验证。

### 4.3 组件与壳层落地

| 文件 | 落地内容 |
| --- | --- |
| [`tokens.css`](../../frontend/src/styles/tokens.css) | `--glass` 0.82 校准；新增 sheen/refraction/pointer/spot/inner 与 bar 阴影 Token；`prefers-reduced-transparency` 与 `@supports not` 降级块 |
| [`global.css`](../../frontend/src/styles/global.css) | `.glassSurface` 伪元素光学层、dark tone、指针高光、`@supports` 模糊、搜索打开/移动/减少透明度关闭规则 |
| [`useGlassSpotlight.ts`](../../frontend/src/shared/hooks/useGlassSpotlight.ts) | 新建共享 Hook：pointermove 写入 ref，经 rAF 写 CSS 变量；无 React state、无循环动画；支持 disabled 条件与卸载清理 |
| [`SceneDock.tsx`](../../frontend/src/shared/components/SceneDock.tsx) / `SceneDock.module.css` | 新增 `tone?: 'light' \| 'dark'`，输出 `data-glass-tone`；接入 spotlight；深浅 tone 背景、文字、图标、hover、divider 与内阴影 |
| [`AtlasHomePage.tsx`](../../frontend/src/features/atlas/AtlasHomePage.tsx) | 首页 `<SceneDock tone="dark">`；状态胶囊 `onDark` |
| [`ContextBar.tsx`](../../frontend/src/features/shell/ContextBar.tsx) / `ContextBar.module.css` | 接入 spotlight、`data-glass-tone="light"`、顶栏阴影与内高光；搜索触发按钮/登录胶囊/快捷键提示增强 |
| [`MobileBars.tsx`](../../frontend/src/features/shell/MobileBars.tsx) / `MobileBars.module.css` | 顶/底栏接入 `data-glass-tone="light"` 与 bar 阴影；标题与未激活文字改用 `--text` / `--text-secondary` |
| [`SearchOverlay.tsx`](../../frontend/src/features/shell/SearchOverlay.tsx) / `SearchOverlay.module.css` | 面板加入 `glassOverlay` 与浅色 tone；合并 `panelRef` 与 spotlight ref（焦点陷阱仍包含输入与关闭按钮）；结果/页脚/占位符改次级色或正文色 |
| [`AppShell.tsx`](../../frontend/src/app/AppShell.tsx) | 根节点输出 `data-search-open` 标记，用于挂起壳层模糊 |
| `Button` / `IconButton` / `Kbd` / `ModuleTabs` 的 `*.module.css` | 共享组件接入 `--glass-inner-*` 内高光；不新增模糊层、不改变状态语义 |

## 5. 指针高光交互

### 5.1 Hook 契约

[`useGlassSpotlight.ts`](../../frontend/src/shared/hooks/useGlassSpotlight.ts) 返回 `{ ref, spotlightProps }`：

- `ref` 挂在玻璃容器上，`spotlightProps` 展开 `onPointerMove` / `onPointerLeave` / `onPointerCancel`。
- `pointermove` 只把 `{ clientX, clientY }` 写入 ref；如尚无待处理帧，则 `requestAnimationFrame` 一次，把指针相对元素左上角的坐标写入 `--glass-spot-x` / `--glass-spot-y`，并把 `--glass-spot-opacity` 置为 `1`。**不触发 React 状态更新、不创建常驻 rAF 循环**。
- `pointerleave` / `pointercancel` 取消待处理帧并把 `--glass-spot-opacity` 置为 `0`；卸载时取消待处理 rAF。
- 禁用条件：`prefers-reduced-motion: reduce`、`prefers-reduced-transparency: reduce`、`(pointer: coarse)`、以及事件 `pointerType === 'touch'`；禁用时不写变量、不启动 rAF。
- 坐标边界：指针相对元素矩形计算；元素尺寸为 0 时直接返回；不依赖全局鼠标监听，不阻塞滚动与点击。

### 5.2 视觉与动效边界

- 高光仅出现在 `.glassSurface` 的 `::after`，半径 240px，72% 处衰减为透明；CSS `opacity` 过渡使用 `--dur-medium` / `--ease-out`，不改变元素背景与文字颜色。
- 高光不是焦点指示器；键盘用户获得既有的 `:focus-visible` 轮廓（`--focus` / `--focus-on-dark`），不依赖鼠标高光感知状态。
- `pointermove` 驱动的是 CSS 变量，不写入 DOM 结构；在 `prefers-reduced-motion` 或触摸设备上完全关闭，符合“克制、非循环”的交互原则。

## 6. 降级与可访问性

### 6.1 失效与偏好矩阵

| 条件 | 触发机制 | 视觉结果 | 验证 |
| --- | --- | --- | --- |
| 标准浏览器 | `@supports (backdrop-filter: blur(18px))` | `blur(18px) saturate(138%)` + 四层光学结构 | `material.spec.ts` 计算样式断言 |
| 不支持 `backdrop-filter` | `tokens.css` 的 `@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px)))` | `--glass*` 首屏前替换为 `--paper-50` / `--paper-25` / `--ink-900` 等不透明色；无模糊 | 单测断言 `@supports not` 规则存在；真实旧浏览器可离线验证 |
| `prefers-reduced-transparency: reduce` | Token + `global.css` 媒体查询 | 基底不透明（`paper-50/25` 或 `ink-900`），`--glass-blur: 0px`、`--glass-saturate: 100%`、`--glass-spot-opacity: 0`；`.glassSurface` 显式 `backdrop-filter: none`，`::before/::after display: none` | `material.spec.ts` 通过 CDP 模拟并断言 alpha=1、模糊 none、伪层 none |
| `prefers-reduced-motion: reduce` | `useGlassSpotlight` | 不启用指针高光；CSS 过渡由全局 `--dur-instant` 收敛 | `material.spec.ts` 断言移动后变量保持空/0，搜索仍可打开并聚焦 |
| 粗指针 / 触摸 | Hook 媒体查询与 `pointerType === 'touch'` | 不写高光变量 | Hook 逻辑 + 单测/视觉走查；桌面 E2E 只测精细指针 |
| 搜索浮层打开 | `AppShell` 的 `data-search-open` | 壳层玻璃停止模糊，只保留 SearchOverlay 面板 1 层 | `material.spec.ts` 三视口断言层数 1 |
| 移动端内容区 | `@media (max-width: 899px)` | `#main-content .glassSurface` 仅保留色调与边缘，不模糊 | `material.spec.ts` 移动/平板项目断言总层数 ≤ 2 |

### 6.2 可访问性保持

- 玻璃是视觉层：不改变 DOM 顺序、按钮语义、`aria-current`、`aria-label`、焦点陷阱与 Esc 关闭逻辑。
- `SearchOverlay` 的 `panelRef` 同时承担焦点陷阱节点与 spotlight 容器，通过 `setPanelNode` 回调合并，确保焦点陷阱仍覆盖输入框与关闭按钮；搜索测试（`shell.test.tsx`、`search.test.tsx`）与 E2E 回归通过。
- 焦点环继续使用既有 Token（浅色 `--focus`、深色 `--focus-on-dark`），未被玻璃背景或 `::before/::after` 遮挡（伪层 `z-index: -1` 且 `pointer-events: none`）。
- 减少透明度模式与不支持模糊模式下，所有玻璃表面直接显示不透明纸/墨，文字对比度不回退。

## 6.3 Task 2.6 动效编排边界核对

Task 2.6 已交付滚动阻尼、揭示、视差与路由进入编排（用户 2026-12-23 回复「继续2.7」验收通过），未触碰 Liquid Glass 材质基线：`motion.css` 不含 `backdrop-filter` 与 `.glassSurface`，滚动运行时只写 CSS 变量（`--scroll-progress` / `--scroll-damped` / `--scroll-velocity` / `--parallax-progress`）和 `data-scroll-state`，ContextBar 滚动进度条是 2px 赭石细线而非玻璃层。玻璃预算仍为「首页静止 2 层 / 搜索浮层 1 层 / 移动端 2 层」，既有 `material.spec.ts` 15 条与 Task 2.7 后的全量 E2E 138 条（118 通过 / 20 跳过）回归通过。详见 [`SCROLL_AND_MOTION_SYSTEM.md`](./SCROLL_AND_MOTION_SYSTEM.md)。

## 6.4 Task 2.7 三维地球边界核对

Task 2.7 已交付 ATLAS 首页 MapLibre GL JS `globe` 三维地球原型（已完成，用户 2026-12-23 回复「继续2.8，加油」验收通过），未新增或修改 Liquid Glass 材质基线：`AtlasGlobe.module.css` 不含 `backdrop-filter` 与 `.glassSurface`，底图是单个不透明 WebGL canvas + `pointer-events: none` 的径向高光/暗部叠加层（`--globe-map-sheen` / `--globe-map-shade`），不引入新的可见模糊层；`SceneDock` 继续使用 Task 2.4 的 `tone="dark"` 深色玻璃与 `useGlassSpotlight`；`material.spec.ts` 的指针聚光在桌面地球舞台收紧后继续通过（Dock 保持 1440×900 首屏可见），玻璃预算仍为「首页静止 2 层 / 搜索浮层 1 层 / 移动端 2 层」。详见 [`ATLAS_GLOBE_PROTOTYPE.md`](./ATLAS_GLOBE_PROTOTYPE.md)。

## 6.5 Task 2.8 MUSEUM 展馆边界核对

Task 2.8 已交付 MUSEUM 沉浸式展馆视觉原型（待用户验收），未新增或修改 Liquid Glass 材质基线：`MuseumRealGuidePage.module.css`、`VirtualPavilionPage.module.css`、`VirtualHall3D.module.css` 均不含 `backdrop-filter` 与 `.glassSurface`；M04 沉浸层使用 `--museum-guide-*` 暖纸不透明面板，M07 画廊与 3D 空间仅使用 `--museum-stage-*` 深色舞台与 3D 墙面/地面材质，玻璃预算仍为「首页静止 2 层 / 搜索浮层 1 层 / 移动端 2 层」；`material.spec.ts` 15 条与 Task 2.8 全量 E2E 171 条（136 通过 / 35 跳过 / 0 失败）回归通过。详见 [`MUSEUM_IMMERSIVE_PROTOTYPE.md`](./MUSEUM_IMMERSIVE_PROTOTYPE.md)。

## 7. 性能审计

### 7.1 方法与环境

- 页面：生产构建预览 `http://127.0.0.1:4173/`（Vite preview），ATLAS 首页。
- 环境：Edge 159（Chromium 159）headless，1440×900，DPR 1，16 逻辑核 / 16GB 内存，支持 `backdrop-filter`；`prefers-reduced-motion` 与 `prefers-reduced-transparency` 均为 false；页面可见玻璃层 2 层（light ContextBar + dark SceneDock）。
- 采样：每轮 2.4s，共 3 轮；静止基线指针停在 (20,20)，交互阶段指针沿 SceneDock 路径移动 78 次/轮（Playwright 指针事件），Hook 通过 rAF 写 CSS 变量。
- 指标：`requestAnimationFrame` 帧间隔（均值 / P50 / P95 / P99 / 最大、>33ms 与 >50ms 帧数）；`PerformanceObserver('longtask')`；CDP `Performance.getMetrics` 的 `TaskDuration` / `ScriptDuration` / `RecalcStyleDuration` / `LayoutDuration` / `RecalcStyleCount` / `LayoutCount` / `JSHeapUsedSize` 增量；原始数据见 [`performance-audit.json`](../evidence/task-2.4/performance-audit.json)。

### 7.2 结果

| 指标（3 轮汇总） | 静止基线 | 指针扫过 SceneDock | 说明 |
| --- | --- | --- | --- |
| 总帧数 | 1191 | 1191 | 每轮 397 帧 |
| 中位 FPS | 165.2 | 165.1 | headless 环境刷新率约 165Hz，不代表目标设备 |
| 最差 P95 帧间隔 | 6.3ms | 6.3ms | 远低于 33.4ms（60Hz 两帧） |
| 最差 P99 帧间隔 | 6.7ms | 6.4ms | — |
| 最差最大帧间隔 | 7.5ms | 6.7ms | — |
| 超 33ms / 超 50ms 帧 | 0 / 0 | 0 / 0 | 无掉帧 |
| 长任务数 / 最长长任务 | 0 / 0ms | 0 / 0ms | 无 >50ms 主线程任务 |
| 中位任务时长（TaskDuration） | 61.3ms | 139.9ms | 2.4s 窗口累计，含指针事件处理 |
| 中位脚本时长（ScriptDuration） | 8.0ms | 20.2ms | — |
| 中位样式重算次数 / 时长 | 6 / 0.31ms | 142 / 29.94ms | 指针移动写 CSS 变量触发样式重算；无布局 |
| 中位布局次数 / 时长 | 0 / 0ms | 0 / 0ms | 高光与内边缘不引起回流 |
| 结束后堆内存 | 5.12MB | 5.05MB | 无持续增长迹象（3 轮短时采样） |

### 7.3 解读与限制

- 指针交互带来的额外成本主要是样式重算（中位 142 次 / 29.94ms / 2.4s，约 1.25% 墙钟时间）与零布局；在当前桌面 headless 环境中没有产生 >33ms 帧或长任务。
- headless 环境带宽与 GPU 合成路径与真实低端手机差异较大；本审计证明**没有明显的 JS 循环、长任务或布局抖动**，不能替代 Task 2.9 或真机上的移动端性能走查。
- 采样期间 SceneDock 是深色 `tone="dark"`，含静态 sheen/refraction 与指针高光；未测试第 3 层（按设计禁止存在）。

## 8. 实现与测试清单

### 8.1 变更文件

| 类型 | 文件 |
| --- | --- |
| 新建 | `frontend/src/shared/hooks/useGlassSpotlight.ts` |
| 新建 | `frontend/e2e/material.spec.ts` |
| 新建 | `docs/design/LIQUID_GLASS_MATERIAL.md` |
| 新建 | `docs/evidence/task-2.4/material-specimen.html`、`material-specimen-board.png`、`performance-audit.json` |
| 修改 | `frontend/src/styles/tokens.css`、`frontend/src/styles/global.css` |
| 修改 | `frontend/src/app/AppShell.tsx`、`frontend/src/features/atlas/AtlasHomePage.tsx` |
| 修改 | `frontend/src/features/shell/{ContextBar,MobileBars,SearchOverlay}.{tsx,module.css}` |
| 修改 | `frontend/src/shared/components/{SceneDock,Button,IconButton,Kbd,ModuleTabs}.module.css`（SceneDock 同时改 `.tsx`） |
| 修改 | `frontend/src/tests/design-tokens.test.ts`、`frontend/src/tests/components.test.tsx` |
| 同步 | `docs/design/DESIGN_TOKEN_SYSTEM.md`、`docs/design/NAVIGATION_AND_COMPONENTS.md`、`README.md`、`PROJECT_GUIDE.md`、`AGENTS.md`、`docs/WORKLOG.md` |

### 8.2 自动化覆盖

- **Design Token 单元测试**：`design-tokens.test.ts` 共 21 项（Task 2.4 新增 4 项）：浅色/强玻璃在纸面、赭石、深底上的正文 7:1 与次级 AA；深色玻璃深舞台 AA 与浅色禁止；光学层 Token、`@supports not`、`prefers-reduced-transparency`、`data-search-open` 与 `.glassOverlay` 规则完整性；圆角门禁允许 `inherit`（保留父级圆角，不是原始字面量）。
- **组件/壳层单元测试**：`components.test.tsx` 共 10 项（新增 2 项）：`SceneDock` 默认 light 与 `tone="dark"` 的 `data-glass-tone` 及分组语义；搜索打开时壳层 `data-search-open="true"`、浮层带 `glassSurface glassOverlay`，Esc 后属性移除。
- **E2E**：`material.spec.ts` 5 条 × 3 个项目 = 15 条；其中“静止态 ≤2 / 搜索打开仅 1 层”“代表性路由层数 ≤2”“reduced-transparency 降级”在三个视口都执行；“指针聚光 CSS 变量更新”“reduced-motion 禁用聚光并保持搜索”仅桌面项目执行（其余项目按设计跳过 4 条）。验证点包括：首页静止恰好 2 层且均含 `blur(18px)` + `saturate(1.38)`；深色 tone 可见；搜索打开后仅 1 层且为 `glassOverlay`；指针移动写 `--glass-spot-x/y` 与 opacity 1，移出归 0；reduced-transparency 下背景 alpha=1、模糊 none、伪层 display none；reduced-motion 下 opacity 不置 1 且 Ctrl+K 搜索可聚焦。

### 8.3 校验命令

- 前端：`tsc --noEmit`、`eslint .`、`vitest run`、`vite build`、`PW_CHANNEL=msedge playwright test`。
- 后端回归：`mvn -B -ntp test`。
- 文档与行尾：Markdown UTF-8 无 BOM、LF、末尾换行、相对链接可解析、代码围栏成对；运行 `git diff --check`，E2E 后恢复 `docs/evidence/task-1.8/visual/*`。

## 9. 已知限制与交接

1. **CSS 近似而非原生材质**：没有 SVG 位移滤镜、WebGL 折射、动态色散或物理高光，不宣称与 Apple 原生 Liquid Glass 等价；若未来需要更强折射，应先完成低端设备性能评估与可访问性回退设计。
2. **仅验证 Chromium/Edge**：本任务 E2E 只用 Edge 159（Chromium）；Safari/Firefox 的 `backdrop-filter` 和 `prefers-reduced-transparency` 支持差异未在本机验证。降级顺序已设计为不依赖模糊也可读，后续可补充跨浏览器走查。
3. **性能数据环境有限**：性能审计为桌面 headless 3 轮短时采样，不含低端手机、低刷新率屏幕或高 DPI 场景；Task 2.9 的响应式与无障碍走查应补真机/移动端样本。
4. **玻璃层预算需持续守卫**：Task 2.5 动态背景/光场与 Task 2.6 动效编排均已落地且未新增 `.glassSurface`，静止/浮层/移动三种状态仍满足 ≤2 / 1 / 2 层；后续任务如引入新的 `.glassSurface`，必须更新 `material.spec.ts` 与本节记录；内容区不得新增玻璃容器。
5. **深色玻璃使用范围**：`--glass-dark` 只用于 `ink` / `mineral` 深色沉浸舞台；禁止把它叠在 `paper-*`、`ochre-*` 或浅色内容上。`SceneDock tone="dark"` 是当前唯一深色玻璃默认消费者，其他场景启用前需重算可读性。
6. **触摸与键盘**：触摸/粗指针不触发指针高光；键盘焦点仍由既有 focus ring 表达，不依赖高光。若未来要支持手写笔悬停，应单独评估并保持 `pointerType === 'touch'` 不触发。
7. **搜索浮层 ref 合并**：`SearchOverlay` 用 `setPanelNode` 同时满足焦点陷阱与 spotlight；后续重构浮层结构时不得把 `panelRef` 移到不含输入框/关闭按钮的子节点，否则焦点陷阱会失效。
8. **不提前进入 Task 2.5**：本任务完成后等待用户验收；验收通过前不实现动态背景、光场、动画编排或三维交互。

## 10. 交付校验摘要

| 校验项 | 结果 |
| --- | --- |
| TypeScript `tsc --noEmit` | 通过（0 error） |
| ESLint `eslint .` | 通过（0 error） |
| Vitest | **59 / 59 通过**（8 个测试文件；`design-tokens.test.ts` 21 项、`components.test.tsx` 10 项） |
| Playwright E2E（Edge，三视口） | **81 条：77 通过，4 跳过**（跳过项为 tablet/mobile 上仅桌面精细指针执行的 2 条测试） |
| Vite production build | 成功（669 modules；主 CSS 65.02 kB / gzip 12.82 kB） |
| 后端 Maven 回归 | **6 / 6 通过**（后端未改动，仅确认无回归） |
| 可读性 | 21 项设计 Token 测试 + 全套单测断言；浅色/深色玻璃关键组合达到 WCAG 2.2 AA（正文字段 7:1、次级 4.5:1） |
| 层级预算 | `material.spec.ts` 三视口：桌面首页 2、桌面其他 ≤2、搜索打开 1、移动/平板 ≤2，全部通过 |
| 降级 | `prefers-reduced-transparency` CDP 模拟三视口通过；`prefers-reduced-motion` 桌面通过；`@supports not` 静态规则通过 |
| 性能审计 | 3 轮 × 2.4s，静止/交互均 0 长任务、0 超 33ms 帧、布局 0；原始 JSON 已存档 |
| 保护文件 | `docs/product/mvp-acceptance-index.csv`、`docs/design/navigation-route-index.csv`、`docs/design/module-visual-baseline-index.csv`、`assets/references/visual-reference-index.csv`、`data/curation/film-tv-list.txt`、`docs/evidence/task-1.8/visual/*` 未改动；E2E 后已恢复视觉证据 |

## 11. 相关文档与证据

- [`BRAND_VISUAL_DIRECTION.md`](./BRAND_VISUAL_DIRECTION.md)：品牌视觉方向与材质原则
- [`DESIGN_TOKEN_SYSTEM.md`](./DESIGN_TOKEN_SYSTEM.md)：Token 单一来源与对比度约束
- [`NAVIGATION_AND_COMPONENTS.md`](./NAVIGATION_AND_COMPONENTS.md)：导航壳层与基础组件规范
- [`MODULE_VISUAL_BASELINE.md`](./MODULE_VISUAL_BASELINE.md)：14 模块/层视觉基准
- [`reference-cases/material-and-interaction.md`](./reference-cases/material-and-interaction.md)：材质与交互参考案例
- [`material-specimen.html`](../evidence/task-2.4/material-specimen.html) / [`material-specimen-board.png`](../evidence/task-2.4/material-specimen-board.png)：Task 2.4 材质样例板
- [`performance-audit.json`](../evidence/task-2.4/performance-audit.json)：Task 2.4 性能审计原始数据
- [`useGlassSpotlight.ts`](../../frontend/src/shared/hooks/useGlassSpotlight.ts) / [`global.css`](../../frontend/src/styles/global.css) / [`tokens.css`](../../frontend/src/styles/tokens.css)：实现入口
- [`material.spec.ts`](../../frontend/e2e/material.spec.ts) / [`design-tokens.test.ts`](../../frontend/src/tests/design-tokens.test.ts) / [`components.test.tsx`](../../frontend/src/tests/components.test.tsx)：自动化验证
