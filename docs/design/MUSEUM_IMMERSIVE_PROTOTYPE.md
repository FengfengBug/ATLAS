# MUSEUM 沉浸展馆视觉与交互原型规范

> 文档版本：v0.1.0（Task 2.8）\
> 更新日期：2026-12-23\
> 状态：待用户验收\
> 上游依据：[品牌视觉方向](./BRAND_VISUAL_DIRECTION.md)、[模块视觉基准](./MODULE_VISUAL_BASELINE.md)、[信息架构](./INFORMATION_ARCHITECTURE.md)、[导航与组件契约](./NAVIGATION_AND_COMPONENTS.md)、[Design Token 系统](./DESIGN_TOKEN_SYSTEM.md)、[Liquid Glass 材质与组件效果规范](./LIQUID_GLASS_MATERIAL.md)、[动态背景与光场交互原型规范](./DYNAMIC_BACKGROUND_AND_LIGHT_FIELD.md)、[滚动、视差与动效编排规范](./SCROLL_AND_MOTION_SYSTEM.md)、[ADR-0011 前端渲染与 WebGL 降级](../decisions/ADR-0011-frontend-rendering-and-webgl-fallback.md)。\
> 实现基线：[`museumPrototypeData.ts`](../../frontend/src/features/museum/prototype/museumPrototypeData.ts)、[`MuseumArtPlate.tsx`](../../frontend/src/features/museum/prototype/MuseumArtPlate.tsx)、[`usePavilionSpace.ts`](../../frontend/src/features/museum/prototype/usePavilionSpace.ts)、[`museumStagePalette.ts`](../../frontend/src/features/museum/prototype/museumStagePalette.ts)、[`useImmersiveDialog.ts`](../../frontend/src/features/museum/prototype/useImmersiveDialog.ts)、[`MuseumRealGuidePage.tsx`](../../frontend/src/features/museum/prototype/MuseumRealGuidePage.tsx)、[`VirtualPavilionPage.tsx`](../../frontend/src/features/museum/prototype/VirtualPavilionPage.tsx)、[`VirtualHall3D.tsx`](../../frontend/src/features/museum/prototype/VirtualHall3D.tsx)、[`museumArtTexture.ts`](../../frontend/src/features/museum/prototype/museumArtTexture.ts)、[`routes.tsx`](../../frontend/src/app/routes.tsx)、[`tokens.css`](../../frontend/src/styles/tokens.css)。\
> 视觉样例：[Task 2.8 沉浸展馆样例板](../evidence/task-2.8/museum-immersive-specimen.html)（截图 [`museum-immersive-specimen-board.png`](../evidence/task-2.8/museum-immersive-specimen-board.png)，1600×6397；20 张正式截图位于 [`screenshots/`](../evidence/task-2.8/screenshots)）。\
> 自动校验：[`museumPrototype.test.tsx`](../../frontend/src/tests/museumPrototype.test.tsx)、[`design-tokens.test.ts`](../../frontend/src/tests/design-tokens.test.ts)、[`museum-immersive.spec.ts`](../../frontend/e2e/museum-immersive.spec.ts)。\
> 性能证据：[`performance-audit.json`](../evidence/task-2.8/performance-audit.json)。

## 0. 一页结论

1. **范围**：Task 2.8 落地 MUSEUM 两个沉浸式视觉原型——M04 真实展览导览 `/museum/real/venues/:venueId/exhibitions/:exhibitionId`（`MuseumRealGuidePage`）与 M07 用户策展虚拟展馆 `/museum/virtual/:pavilionSlug`（`VirtualPavilionPage`，含按需 Three/R3F 空间展厅）。全部内容为明确标注的结构样张，不指向真实场馆、机构、创作者、用户或馆藏；来源字段显示「待 Task 6.1 接入真实数据」。
2. **M04 真实导览**：3 章 × 2 张原创抽象 SVG 图版（R-01…R-06）；画廊 / 文字等价视图由 `?view=` 与 `?chapter=` 驱动、可刷新还原；内联导览与全屏沉浸层共用同一章节状态。沉浸层含焦点陷阱、Esc / 退出按钮同动作、锁定 body 滚动、退出后焦点归还触发按钮；图版淡入使用 `--dur-medium`（300ms），无自动轮播与持续背景运动。
3. **M07 2D 虚拟展馆**：馆名「潮线之间」，策展声明 61 字符（≤ 65ch），常驻「用户策展 · 虚拟展馆」徽标与结构样张披露；五件原创图版作品（潮线 / 盐霜 / 沉积页 / 回声井 / 退潮之后）。画廊中作品 01 为 7:5 横向主样张（CSS grid `0.62fr / 1fr`），作品 02–05 四列并列；题注包含排序、上传者与权利声明摘要；点击展开详情面板，关闭后焦点精确归还 `[data-work-open="<id>"]`。文字视图用 `<ol>` 列出五件作品，不依赖 WebGL、自动播放或大图。
4. **M07 3D 空间展厅**：仅在桌面能力判定通过且用户点击「空间展厅」后，才动态导入独立 chunk `VirtualHall3D-*.js`（Three 0.188.0 + R3F 9.8.2，948.45 kB decoded / 250.51 kB gzip）。静态展陈室 12 × 11.6 × 4.4 m，五件作品挂后墙与左右侧墙，入口 + 五件作品共六个相机停靠点；支持拖拽环视、方向键平移、侧栏 D-pad、编号热点与自动巡游（默认关，间隔约 4.8s，任何手动交互立即暂停）。
5. **能力判定顺序**：`mobile (max-width: 899px)` → `prefers-reduced-motion: reduce` → `navigator.connection.saveData` → `detectWebGL2Support()`。任一未通过时保持画廊，`effectiveView` 不进入空间、不触发 3D 动态导入；点击空间入口仅显示原因；直接访问 `?view=space` 会在 effect 中移除该参数。四条阻断路径性能审计均确认 0 个 3D chunk 请求、0 canvas。
6. **画质与帧循环**：`resolveMuseumSpaceQuality` 判定 `high` / `balanced` / `lite`，像素比上限 2 / 1.5 / 1，CanvasTexture 尺寸 720×900 / 512×640 / 360×450；`high` 开启抗锯齿，`lite` 使用 `low-power`。`Canvas` 以 `frameloop={documentHidden ? 'never' : 'always'}` 在页面隐藏时停帧；会话内最大 canvas 数始终为 1。
7. **降级与恢复**：3D 懒加载失败或渲染异常由页面内 `MuseumSpaceBoundary` 捕获，显示重试 / 返回画廊；WebGL `webglcontextlost` 经 `preventDefault` 后卸载 3D 并显示重试 / 返回画廊，同时禁用自动巡游和 D-pad 控件；Suspense 加载态有独立加载提示，不留下空白画布。
8. **Token 与主题**：`tokens.css` 新增 30 个 MUSEUM Token（`--museum-stage-*` 18、`--museum-art-*` 7、`--museum-guide-*` 5），Token 总数由 463 增至 **493**；四套受控主题 `ink-mineral`（默认）/ `plaster` / `clay` / `night` 仅通过 `data-museum-theme` 白名单切换，禁止任意用户颜色。4 主题 × 5 前景 × 3 舞台表面全部 ≥ 4.5:1（最低为石膏主题 muted on bg 4.61:1）；3D 场景通过 `museumStagePalette.ts` 读取同一批计算样式 Token。
9. **性能实测**：生产 preview、Edge 159 headless、1440×900 DPR 1：M04 静止 154.7 fps、进入沉浸层 3.4ms（DOM 提交）、图版切换 5.7ms（DOM 提交，视觉过渡 ≤ 300ms）；M07 画廊静止 165.3 fps；进入空间 451.5ms；空间入口 165.3 fps（p95 6.2ms）、拖拽+键盘 165.3 fps（p95 6.1ms）、操作后静止 165.1 fps；3D chunk encoded 248,363 B / decoded 948,454 B（Resource Timing 22.3ms）。审计 17/17 checks 通过、`errors: []`。
10. **验证与状态**：`tsc --noEmit` / `eslint .` 通过；Vitest **107/107**（12 文件）；Playwright 全量 **171 用例：136 通过 / 35 跳过 / 0 失败**（新增 `museum-immersive.spec.ts` 11 测试 × 3 项目）；Vite build 成功；Maven 后端回归 **6/6**；样例板 1600×6397，20 张截图全部加载、0 溢出 / 0 裁切 / 0 console 或 page error。当前状态 **待用户验收**；Task 2.9 尚未开始。

## 1. 范围、原则与路由

### 1.1 任务范围

| 属于 Task 2.8 | 不属于 Task 2.8（留待后续） |
| --- | --- |
| M04 真实展览导览原型：3 章 × 2 原创 SVG 图版、画廊 / 文字等价视图、URL 状态、全屏沉浸层与焦点契约 | Task 2.9 响应式与无障碍专项全面审计（本任务仅含基础视口与 reduced-motion 回归） |
| M07 用户策展虚拟展馆原型：5 件原创作品、7:5 主样张 + 四列次样张、作品详情、文字等价视图、四套受控主题 | Task 6.1 真实场馆、展览、作品与上传业务数据接入 |
| M07 按需 Three/R3F 空间展厅：静态展陈室、六相机停靠点、拖拽 / 方向键 / D-pad / 热点 / 自动巡游、三档画质 | 用户上传、账号系统、后台管理、真实收藏 / 评论等业务功能 |
| 能力判定、零 3D 请求阻断、context lost 与 chunk 失败的降级 / 重试、失败边界与焦点归还 | 写实扫描 / 影像资产、HDR 环境贴图、音频导览、视频播放 |
| 30 个 MUSEUM Token、四主题对比度、单测 / E2E / 真实浏览器截图 / 性能审计 / 样例板 / 专项规范 | 将空间展厅扩展到移动端或低端设备（当前明确保持画廊） |

### 1.2 设计不变量

- **诚实结构样张**：M04 与 M07 均在首屏、常驻徽标、卡片题注或页脚明确「结构样张」「非真实馆藏」「不指向真实场馆、用户或创作者」；来源字段保留真实接入位，不用虚构作者、年代、机构或许可填满空态。
- **来源先于沉浸**：M04 章节正文、图版题注与详情字段把来源 / 许可作为阅读的一部分；M07 作品题注固定包含排序、上传者与权利声明摘要，详情展示完整权利声明。
- **等价视图始终可用**：画廊与文字视图承载完整信息，不依赖 WebGL、自动播放、大图或 hover；移动端、减少动态、省流量、无 WebGL2 与 3D 失败时都保留这些路径。
- **不自动播放、不劫持退出**：无自动轮播、无持续移动背景、无环绕音频；自动巡游是用户显式开启的选项且任何交互立即暂停；Esc、退出按钮和焦点归还执行同一关闭语义。
- **用户策展优先**：M07 抬头先说明「用户策展 · 虚拟展馆」与策展人声明，不用真实机构名、真实创作者头像或未经授权素材伪装。
- **受控主题**：仅四套策展主题白名单；主题同时驱动 2D 舞台与 3D 墙、地面、画框、灯光和界面，不允许任意用户颜色进入。
- **3D 是按需增强**：3D 不进入首屏、不进入主入口包、不阻止 2D 阅读；能力判定未通过时不发起动态导入、不创建 canvas。

### 1.3 路由与入口

| 路由 ID | 路径 | 页面组件（懒加载） | 说明 |
| --- | --- | --- | --- |
| `M04` | `/museum/real/venues/:venueId/exhibitions/:exhibitionId` | `MuseumRealGuidePage` | 真实展览导览；原型默认路径 `/museum/real/venues/prototype-venue/exhibitions/prototype-exhibition` |
| `M07` | `/museum/virtual/:pavilionSlug` | `VirtualPavilionPage` | 用户策展虚拟展馆；原型 slug `prototype-pavilion`，路径 `/museum/virtual/prototype-pavilion` |

- `ROUTE_MANIFEST` 保持 48 条 P0、12 条 P2 落入 404；本任务未改 `routes.tsx` 以外的路由清单，也未修改任何受保护 CSV。
- `MuseumOverviewPage` 第二行 footnote（`data-testid="museum-prototype-links"`）提供两个结构样张入口；`MuseumSectionPage` 新增可选 `prototypeLink`，在真实 / 虚拟分区空态动作区渲染 `data-testid="museum-prototype-cta"`，引导用户先查看不指向真实机构 / 用户的结构样张。

## 2. Token、主题与原创图版

### 2.1 新增 MUSEUM Token（单一来源 `tokens.css`）

Token 总数 463 → **493**（+30）。

| 类别 | Token | 默认值 | 用途 |
| --- | --- | --- | --- |
| 舞台 | `--museum-stage-bg` | `var(--ink-950)` → `#081112` | 沉浸层与 2D 虚拟展馆最深底色 |
| 舞台 | `--museum-stage-surface` | `var(--ink-900)` → `#0c1718` | 舞台面板与信息区表面 |
| 舞台 | `--museum-stage-surface-raised` | `var(--ink-800)` → `#132324` | 提升卡片、作品题注面板 |
| 舞台 | `--museum-stage-wall` | `var(--mineral-800)` → `#163b37` | 3D 展墙基础色 / 2D 展墙参考 |
| 舞台 | `--museum-stage-wall-alt` | `var(--mineral-700)` → `#1f4945` | 侧墙与墙面层次 |
| 舞台 | `--museum-stage-floor` | `#0a1c1d` | 3D 地板 |
| 舞台 | `--museum-stage-ceiling` | `var(--ink-800)` → `#132324` | 3D 天花 |
| 舞台 | `--museum-stage-accent` | `var(--ochre-300)` → `#e3c69c` | 强调文字、选中态与主按钮 |
| 舞台 | `--museum-stage-accent-soft` | `rgba(227, 198, 156, 0.14)` | 强调色浅底 |
| 舞台 | `--museum-stage-text` | `var(--paper-75)` → `#f1ecdf` | 舞台一级文字 |
| 舞台 | `--museum-stage-text-secondary` | `var(--paper-a76)` | 舞台二级文字 |
| 舞台 | `--museum-stage-text-muted` | `var(--paper-a68)` | 舞台弱化文字 |
| 舞台 | `--museum-stage-border` | `var(--paper-a16)` | 舞台分隔线 / 边框 |
| 舞台 | `--museum-stage-border-strong` | `var(--paper-a34)` | 舞台强调边框 |
| 舞台 | `--museum-stage-frame` | `var(--ochre-500)` → `#bb8649` | 画框与装饰线 |
| 舞台 | `--museum-stage-focus` | `var(--ochre-300)` → `#e3c69c` | 舞台焦点环 |
| 舞台 | `--museum-stage-glow` | `rgba(208, 162, 107, 0.18)` | 展墙 / 舞台光晕 |
| 舞台 | `--museum-stage-shadow` | `rgba(2, 10, 11, 0.55)` | 舞台投影 |
| 图版 | `--museum-art-bg` | `var(--ink-900)` → `#0c1718` | 原创抽象图版底色 |
| 图版 | `--museum-art-bg-alt` | `var(--ink-800)` → `#132324` | 图版次级底色 |
| 图版 | `--museum-art-grid` | `var(--paper-a12)` | 图版细网格 |
| 图版 | `--museum-art-ink` | `var(--paper-200)` → `#e2d9c7` | 图版主笔画 |
| 图版 | `--museum-art-line` | `var(--paper-a34)` | 图版辅助线 |
| 图版 | `--museum-art-accent` | `var(--ochre-300)` → `#e3c69c` | 图版主强调 |
| 图版 | `--museum-art-accent-2` | `var(--mineral-300)` → `#8db2aa` | 图版次强调 |
| 导览 | `--museum-guide-overlay-bg` | 暖纸径向 + 线性渐变 | M04 内联 / 沉浸导览纸面底 |
| 导览 | `--museum-guide-panel-bg` | `rgba(245, 241, 232, 0.94)` | 导览说明卡纸面 |
| 导览 | `--museum-guide-ink` | `var(--ink-800)` → `#132324` | 导览深色文字 |
| 导览 | `--museum-guide-muted` | `var(--ink-300)` → `#5f6a64` | 导览弱化文字 |
| 导览 | `--museum-guide-rule` | `var(--ink-a14)` | 导览分隔线 |

> `design-tokens.test.ts` 断言 30 个 Token 已定义、三个主题块覆盖舞台 `bg` / `text` / 图版 `accent`，且组件 CSS 只消费 Token，不硬编码原始颜色、间距、字号、圆角或时长。

### 2.2 四套受控主题

| 主题 ID | 标签 | 色彩模式 | bg | surface | surface-raised | accent | text | 全组合最低对比度 | 正文 / bg |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `ink-mineral`（默认） | 墨绿 | 深色 | `#081112` | `#0c1718` | `#132324` | `#e3c69c` | `#f1ecdf` | 7.05:1（muted / raised） | 16.20:1 |
| `plaster` | 石膏 | 浅色 | `#eee8db` | `#f5f1e8` | `#fbf9f4` | `#855b2c` | `#132324` | 4.61:1（muted / bg） | 13.30:1 |
| `clay` | 陶土 | 深色 | `#4f2a21` | `#5c3328` | `#6b3c2f` | `#e3c69c` | `#f5f1e8` | 4.70:1（muted / raised） | 11.05:1 |
| `night` | 夜间 | 深色 | `#04090a` | `#081213` | `#0d1b1c` | `#e3c69c` | `#f5f1e8` | 7.75:1（muted / raised） | 17.77:1 |

- **对比度规则**：`design-tokens.test.ts` 对 4 主题 × 5 个前景 Token（`text`、`text-secondary`、`text-muted`、`accent`、`focus`）× 3 个舞台表面（`bg`、`surface`、`surface-raised`）逐项断言 WCAG AA ≥ 4.5:1；最少 60 组组合全部通过。
- **切换方式**：`normalizeMuseumTheme` 只接受四个白名单 ID，其余退回 `ink-mineral`；M07 根节点与空间 overlay 均写入 `data-museum-theme`，URL `?theme=` 可分享。
- **3D 同步**：`museumStagePalette.ts` 用 `getComputedStyle` 从当前主题容器读取 19 个舞台 Token，渲染 `CanvasTexture`、房间材质、灯光与画框，避免 Three 代码复制色值。

### 2.3 原创图版与映射

全部图版由 `MuseumArtPlate.tsx`（2D SVG）与 `museumArtTexture.ts`（3D CanvasTexture）绘制；七种变体 `arch` / `strata` / `tide` / `salt` / `echo` / `fold` / `aperture` 共享抽象视觉语言，SVG 渐变 ID 使用 `useId` 隔离，不引用任何外部图片、真实馆藏或可读文字。

| 范围 | 编号 | 标题 | 变体 | 说明 |
| --- | --- | --- | --- | --- |
| M04 · 第 1 章 | `R-01` | 轴线与入口 | `arch` | 细线拱廊与中轴，示意真实展馆进入顺序 |
| M04 · 第 1 章 | `R-02` | 档案纸的边距 | `strata` | 层叠纸面与刻线，示意档案式排版 |
| M04 · 第 2 章 | `R-03` | 展厅剖线 | `aperture` | 静止侧光与展墙剖线，避免舞台化追光 |
| M04 · 第 2 章 | `R-04` | 作品与题注 | `fold` | 折线与留白，示意图版 / 题注 / 来源层级 |
| M04 · 第 3 章 | `R-05` | 来源索引页 | `salt` | 细密点阵与边栏编号，示意来源索引 |
| M04 · 第 3 章 | `R-06` | 出口与回望 | `echo` | 同心拱线，示意回到目录的离场路径 |
| M07 · 作品 01 | `work-01` | 潮线 | `tide` | 7:5 主样张；后墙左侧 |
| M07 · 作品 02 | `work-02` | 盐霜 | `salt` | 后墙中央 |
| M07 · 作品 03 | `work-03` | 沉积页 | `strata` | 后墙右侧 |
| M07 · 作品 04 | `work-04` | 回声井 | `echo` | 左侧展墙 |
| M07 · 作品 05 | `work-05` | 退潮之后 | `fold` | 右侧展墙 |

## 3. M04 真实展览导览原型

### 3.1 章节与图版结构

| 顺序 | id | 标题 | Kicker | 图版 |
| --- | --- | --- | --- | --- |
| 01 | `threshold` | 入口：先看见来源。 | `CHAPTER 01 / THRESHOLD` | R-01 轴线与入口、R-02 档案纸的边距 |
| 02 | `gallery` | 展厅：让作品之间留出距离。 | `CHAPTER 02 / GALLERY` | R-03 展厅剖线、R-04 作品与题注 |
| 03 | `departure` | 离场：退出也是导览的一部分。 | `CHAPTER 03 / DEPARTURE` | R-05 来源索引页、R-06 出口与回望 |

### 3.2 内联导览与 URL 状态

- **URL 规范化**：`normalizeChapterIndex` 将非法 / 缺失 `chapter` 归一到 1，并钳制在 1–3；`normalizeRealGuideView` 仅接受 `text`，其余为 `gallery`。`setQuery` 用 `replace: true` 更新，默认 `view=gallery` 与 `chapter=1` 不写入多余参数。E2E 覆盖 `?chapter=2&view=text` 刷新后保持第 2 章文字视图，并推断当前图版为 R-03。
- **当前图版派生**：`plateSelection` 记录章节与图版；章节变化后如果记录不匹配，`selectedPlate` 自动退回该章第一张图版。画廊视图点击图版按钮、文字视图点击列表按钮都会更新同一 `selectedPlate`，底部详情与沉浸层同步。
- **披露与来源**：首屏右侧 `aside` 给出 `REAL_GUIDE_DISCLOSURE`、当前原型路径、`chapter / view` URL 状态与数据状态；每张图版题注标注「结构样张 / 非真实馆藏」；详情字段固定四项：图版编号、作者与年代、材质与机构、来源与许可，后三项明确「待 Task 6.1 接入真实数据」「当前未接入；本页不声称为真实作品或馆藏」。
- **等价视图**：画廊视图用大图版卡片 + 完整题注 + 详情；文字视图用正文段落 + `<ol>` 图版列表 + 同一详情。两种视图共用章节导航、来源区块与页脚。
- **章节导航**：内联页顶部章节按钮 `aria-current="step"` 标示当前章节，并显示「当前章节」或「2 件图版」；跟随 `chapter` 参数刷新。

### 3.3 沉浸导览层

- **挂载与可访问性**：`isImmersive` 为真时渲染 `role="dialog" aria-modal="true" aria-labelledby="real-immersive-title" tabIndex={-1}` 根节点（`data-testid="real-immersive"`）；内联层同时加 `aria-hidden` 与 `inert`，防止背景内容被辅助技术或 Tab 访问。
- **焦点与滚动契约（`useImmersiveDialog`）**：打开时保存触发前焦点、锁定 `document.body.style.overflow = 'hidden'`、调用壳层 `setFocusMode(true)`、将焦点移至 dialog 根节点；Tab / Shift+Tab 在 dialog 内循环；Escape 调用关闭；关闭时恢复 `focusMode`、滚动与触发按钮焦点。`closeImmersive` 在 `setTimeout(0)` 里把焦点还给「进入沉浸导览」。
- **沉浸层内容**：顶栏常驻品牌徽标、「结构样张 · 非真实馆藏」、画廊 / 文字切换与「退出沉浸（Esc）」；进度区为三章节按钮（`aria-label` 含章节号与标题）；舞台按视图渲染大图版 + 题注，或正文 + 图版列表；底部有上一章 / 下一章按钮（首尾章禁用）与「焦点在舞台时可用 ← → 切换章节」提示。
- **键盘切换**：仅当事件目标就是 dialog 根节点（`event.target === dialogRef.current`）时，ArrowLeft / ArrowRight 切换上一章 / 下一章，避免与内部按钮或输入控件冲突。
- **运动与降级**：舞台进入和章节 / 图版切换使用 `realGuideFade var(--dur-medium)`（300ms）过渡；`prefers-reduced-motion: reduce` 下关闭动画（`animation: none`）；退出按钮始终可见，不依赖 Esc 作为唯一出口。

## 4. M07 用户策展虚拟展馆原型（2D）

### 4.1 虚拟展馆数据

| 字段 | 内容 |
| --- | --- |
| slug | `prototype-pavilion` |
| 馆名 | 潮线之间 |
| 副标题 | 一个关于水、沉积与记忆的结构样张 |
| 策展人 | 策展人 · ATLAS 原型策展组（非真实用户） |
| 声明 | 61 字符；说明是结构样张、不指向真实机构展览或创作者（排版 ≤ 65ch） |
| 披露 | 结构样张 · 非公开虚拟展馆 · 当前不接入任何业务数据、上传或用户账户 |
| 上传者（全部作品） | ATLAS 原型策展组（非真实用户） |
| 权利声明 | 原创抽象样张，仅用于 ATLAS 界面与空间原型验证；不宣称真实作者、馆藏、机构授权或商业使用权 |

- **五件作品**：`work-01` 潮线、`work-02` 盐霜、`work-03` 沉积页、`work-04` 回声井、`work-05` 退潮之后；每件包含 `order`、`medium`、`description`、`detailedDescription`、`uploader`、`rights`、`rightsSummary`、`variant`。
- **数据完整性**：`museumPrototype.test.tsx` 断言五件作品顺序 1–5、id / 标题 / 图版唯一、权利声明非空含「权利声明」、声明长度 ≤ 65、四主题白名单与规范化。

### 4.2 画廊、详情与文字视图

- **URL 状态**：`view` 接受 `gallery` / `text` / `space`，其余回落 `gallery`；`theme` 走四主题白名单；`work` 指定初始展开作品，非法值回退无选中。E2E 覆盖直接进入 `?theme=plaster&view=text&work=work-02` 的状态还原。
- **画廊布局**：桌面 `.workGrid` 中作品 01（主样张）占 7:5 横向大卡，使用 `0.62fr / 1fr` 的图文网格；作品 02–05 在四列网格中并列。每张卡片按钮 `data-work-open="<id>"`、`aria-pressed` 表示展开状态，内部展示编号徽标、作品编号、`原作` 状态、标题、媒介、说明、上传者、权利声明摘要与「查看作品说明 / 已展开作品说明」。
- **详情面板**：点击卡片展示 `data-testid="virtual-work-detail"`，包含作品说明、上传者、完整权利声明、上一件 / 下一件、「在空间展厅查看」与关闭按钮；打开时焦点进入面板，关闭后焦点回到对应 `[data-work-open="<id>"]`；文字视图不渲染图版，详情面板隐藏图版区。
- **文字视图**：`ol` 列表，每项按钮 `data-testid="work-text-<id>"`，包含顺序、标题、说明、媒介、上传者与完整权利声明；强调这是与画廊并列的等价阅读方式，不是无 WebGL 时的临时补丁。
- **移动端 / 平板**：≤899px 单列重排，主样张不再强制 7:5 双栏；画廊、文字与详情无横向溢出；`museum-immersive.spec.ts` 在 tablet 与 mobile 项目验证。

### 4.3 主题切换

- 页头提供四主题按钮（`ink-mineral` / `plaster` / `clay` / `night`），切换后写入 `data-museum-theme` 与 `?theme=`；重读页面后仍保持所选主题。
- 主题变化同时驱动 M07 页面与 3D overlay 根属性；展陈作品图版（`MuseumArtPlate`）与画框颜色随主题 Token 变化，不改变作品几何与内容。
- 四主题差异：`ink-mineral` 默认深墨矿绿 + 赭石；`plaster` 唯一浅色纸面；`clay` 赤陶暖棕；`night` 近黑深墨，适合低光环境。

## 5. M07 空间展厅（Three / R3F）

### 5.1 能力判定与按需加载

`usePavilionSpaceCapability` 的判定顺序固定如下，前一项命中即短路：

| 顺序 | 条件 | 原因码 | 行为 | 3D 请求 |
| --- | --- | --- | --- | --- |
| 1 | `(max-width: 899px)` | `mobile-gallery` | 保持画廊；点击入口只显示原因；移除 `?view=space` | 0 chunk |
| 2 | `prefers-reduced-motion: reduce` | `reduced-motion` | 保持静态画廊；移除 `?view=space` | 0 chunk |
| 3 | `navigator.connection.saveData === true` | `save-data` | 跳过 3D，保留画廊与文字 | 0 chunk |
| 4 | `!detectWebGL2Support()` | `webgl2` | 只显示原因，不创建 canvas | 0 chunk |
| 通过 | 桌面 ≥900px + WebGL2 + 常规动态 / 流量 | — | 点击「空间展厅」才 `import('./VirtualHall3D')` | 1 chunk |

- 能力说明 `data-testid="space-capability-note"` 常显；点击空间入口被阻断时显示 `data-testid="space-blocked-reason"`，不触发动态导入。
- `VirtualPavilionPage` 自身不静态导入 Three / R3F；`VirtualHall3D` 为独立懒加载 chunk（Vite 命名 `VirtualHall3D-*.js`）。E2E 与性能审计通过 Resource Timing 断言：进入空间前 0 个匹配 chunk，点击后仅 1 个。
- 若用户直接带 `?view=space` 进入而能力不支持，effect 会从 URL 移除 `view` 参数，`effectiveView` 回落 `gallery`；四类阻断路径均验证 0 canvas、0 水平溢出。

### 5.2 空间、相机与画质

| 项目 | 实现 |
| --- | --- |
| 房间 | 12 × 11.6 × 4.4 m：地板、四面墙、天花、踢脚线、顶灯长条、竖光条、中央长凳、入口引导线 |
| 展品 | 5 件作品按 `WORK_PLACEMENTS` 挂在后墙左 / 中 / 右与左右侧墙；每件含 CanvasTexture 图版、画框、卡纸与标签牌 |
| 灯光 | `ambientLight` + `hemisphereLight` + 两盏 `directionalLight` + `spotLight` + 选中作品 `pointLight`；颜色来自舞台 Token |
| 相机 | `PerspectiveCamera` fov 55、near 0.1、far 80；眼高固定 1.65m；起点 `[0, 1.65, 6.5]` |
| 停靠点 | 入口 `[0, 1.65, 5.05]` 看 `[0, 1.85, -4.6]`；五件作品各有独立停靠位置 / 注视目标（见 `WORK_STOPS`） |
| 相机平滑 | 位置 / 方向以 `1 - exp(-4.8 * dt)` 插值；选中作品或重置触发停靠；拖拽更新 yaw / pitch 偏移并冻结停靠动画 |
| 移动 | 方向键 / D-pad 基于当前朝向水平移动 0.72m/次；x 钳制 ±4.8、z 钳制 −2.6…5.7、y 恒 1.65m；「重置视角」回到入口停靠 |
| 热点 | 5 个 DOM 按钮，相机就绪后每帧 `camera.project` 投影到 wrapper 像素坐标并更新 `data-hotspot-index` 锚点 `translate3d`；`aria-pressed` 表选中，44px 圆形编号 |
| 画质档 | `high` / `balanced` / `lite`；像素比上限 2 / 1.5 / 1；纹理 720×900 / 512×640 / 360×450；`high` 开抗锯齿，`lite` 使用 `low-power` |
| 帧循环 | `frameloop={documentHidden ? 'never' : 'always'}`；`dpr={[1, dprCap]}`；`alpha: false`；`onCreated` 挂 `webglcontextlost` 监听 |

- 判定规则：`saveData`、`deviceMemory ≤ 2`、`hardwareConcurrency ≤ 2` 任一命中为 `lite`；粗指针、内存 ≤ 4GB、核心 ≤ 4 为 `balanced`；其余为 `high`。
- 5 个热点与侧栏「下一件」、点击画面热点、方向键和自动巡游共用 `selectedWorkId`；热点位置由 Three 相机投影计算，不额外引入 raycast。
- 所有 CanvasTexture 在 `useMemo` 中一次生成，卸载时 `dispose()`；`Canvas` 由 R3F 管理生命周期，页面隐藏时停止渲染。

### 5.3 控件与键盘

- **入口与退出**：M07 页面「空间展厅」按钮 `data-testid="view-space"`；进入后通过 `createPortal(..., document.body)` 挂载 `data-testid="virtual-space-overlay"`（`role="dialog"`、`aria-modal="true"`、`tabIndex={-1}`、`data-museum-theme={theme}`）。顶栏常驻退出按钮 `data-testid="exit-space-overlay"` + `Kbd Esc`、徽标、馆名「潮线之间 / 空间展厅」与画廊 / 文字切换。
- **侧栏控件**：自动巡游按钮 `data-testid="toggle-auto-tour"`（默认关）；D-pad 前 / 后 / 左 / 右与「重置视角」；四主题按钮；当前作品面板 `data-testid="space-work-panel"`；入口说明与边界说明；舞台提示 `stageHint` 常显。
- **自动巡游**：开启后约每 4.8s 切到下一件作品；拖拽、方向键、D-pad、点击热点或手动「下一件」任一交互立即暂停自动巡游，并在提示区说明原因。页面隐藏不会继续推进。
- **键盘**：`spaceActive` 时在 `window` / `document` 级监听方向键（忽略输入框、文本域、下拉框、`contenteditable` 与带修饰键的事件）；ArrowUp / ArrowDown / ArrowLeft / ArrowRight 分别映射 forward / back / left / right，若自动巡游开启先暂停。E2E 验证点击 canvas 后焦点丢失，方向键仍生效。
- **焦点契约**：复用 `useImmersiveDialog`，锁定 body 滚动、进入 focus mode、Esc 关闭、Tab 陷阱、关闭后焦点归还「空间展厅」按钮；上下文丢失时自动巡游、D-pad 与重置按钮加 `disabled`，样式降不透明度并禁用 hover。

### 5.4 错误与降级

| 状态 | 触发 | 处理 | 用户出口 |
| --- | --- | --- | --- |
| 加载中 | 懒加载 chunk 尚未完成 | `Suspense` 显示 `data-testid="space-loading"` | 顶栏退出仍可用 |
| Chunk / 渲染失败 | 动态导入 reject 或渲染抛错 | `MuseumSpaceBoundary` 捕获，显示 `data-testid="space-error-fallback"`，卸载 3D | 重试（`boundaryKey++` 重挂载）/ 返回画廊 |
| WebGL 上下文丢失 | canvas `webglcontextlost` | `preventDefault()` → 设置 `contextLost` 卸载 3D；禁用相机控制；显示 `data-testid="space-context-lost-fallback"` | 重试 / 返回画廊 |
| 阻断能力 | 移动 / 减少动态 / 省流量 / 无 WebGL2 | 不渲染 overlay、不 import 3D；`space-blocked-reason` 显示原因 | 继续使用画廊或文字视图 |

## 6. 无障碍与动效契约

- **对话框语义**：M04 `real-immersive` 与 M07 `virtual-space-overlay` 均为 `role="dialog"` + `aria-modal="true"` + `aria-labelledby`；打开时内联层 `aria-hidden` / `inert`，关闭时恢复。
- **焦点**：Tab 陷阱只在 dialog 内循环；Esc 与退出按钮执行同一关闭函数；关闭后焦点精确回到触发按钮（`enter-real-immersive` / `view-space`）或作品卡片（`[data-work-open]`）；M04 根节点聚焦时 ← / → 才切换章节。
- **滚动**：打开任意沉浸层时锁定 body 滚动，关闭恢复原 `overflow`，不把滚动位置重置到顶部。
- **触控与尺寸**：全部主要按钮、D-pad、热点与关闭按钮最小 44px 触控目标；M04 / M07 在桌面、平板、手机均无横向溢出。
- **减少动态**：`prefers-reduced-motion: reduce` 时 M04 动画为 `none`，M07 不加载 3D、不进入空间、自动巡游不可用；普通模式下空间入口 / 拖拽只做插值跟随，不自动播放镜头或背景运动。
- **对比度**：四主题 × 五前景 × 三表面全部 ≥ 4.5:1；焦点样式使用 `--museum-stage-focus` 2px 外描边，控件与背景边界清晰。
- **文本等价**：M04 画廊 ↔ 文字、M07 画廊 ↔ 文字共享同一数据与顺序；M07 空间面板同步显示当前作品题注、上传者与权利声明；Canvas 设置 `role="img"` 与 `aria-label="潮线之间虚拟展馆空间原型：可拖拽环视、使用方向键移动"`。

## 7. 性能审计与预算

测量环境：生产 `vite preview`（`127.0.0.1:4173`）、Windows Edge Headless 159 / Chromium 159、1440×900 DPR 1、16 逻辑核 / 16 GB；使用 rAF 采样、`PerformanceObserver('longtask')`、CDP Performance 与 Resource Timing。原始数据见 [`performance-audit.json`](../evidence/task-2.8/performance-audit.json)。

| 阶段 / 测量项 | 结果 | 口径 |
| --- | --- | --- |
| M04 导览静止 | 154.7 fps · mean 6.46ms · p95 6.2ms | 1.8s rAF，0 long task；2 帧 > 33ms（页面稳定期） |
| 进入沉浸导览 | 3.4ms | 点击到 `real-immersive` 挂载（MutationObserver） |
| 图版切换 | 5.7ms | R-01 → R-02 题注 DOM 提交；视觉过渡 CSS ≤ 300ms |
| 退出沉浸层 | 焦点 / 滚动恢复，dialog 数 0 | E2E 与审计状态断言 |
| M07 画廊静止 | 165.3 fps · mean 6.06ms · p95 6.3ms | 1.8s rAF；0 3D chunk、0 canvas、0 long task |
| M07 主题切换 | 7.5ms | `data-museum-theme` 与计算样式完成 |
| 进入空间展厅 | 451.5ms | 点击到 R3F canvas `role="img"` 就绪；含 chunk 下载与初始化，预算 5000ms |
| 空间入口静止 | 165.3 fps · p95 6.2ms · max 6.2ms | 入场停靠后 2.0s rAF，0 > 33ms、0 long task |
| 空间拖拽 + 方向键 | 165.3 fps · p95 6.1ms · max 6.2ms | 2.2s、14 次交互；0 > 33ms、0 long task |
| 操作后静止 | 165.1 fps · p95 6.3ms · max 6.4ms | 交互后 0.5s 停顿，1.6s rAF |
| 3D chunk | encoded 248,363 B · transfer 248,663 B · decoded 948,454 B · 22.3ms | `VirtualHall3D-zXx7feuY.js` 单 chunk |
| 画廊进入空间前资源 | 16 个资源，transfer 18,233 B，脚本 transfer 12,228 B | 0 个 3D chunk、0 canvas |
| 进入空间后资源 | 20 个资源，transfer 268,429 B，脚本 transfer 260,891 B | 仅新增 1 个 3D chunk 与关联模块 |
| DPR 2 高配 | `high`，像素比 2，buffer 2076×1578（3,275,928 px） | buffer / css = 2 |
| DPR 2 低端注入 | `lite`，像素比 1，buffer 1038×789（818,982 px） | 2 核 / 2GB 注入；buffer / css = 1 |
| 阻断路径 | 4/4：noWebGL2、reducedMotion、saveData、mobile390 | 均 0 3D chunk、0 canvas、0 水平溢出、0 error |
| 审计汇总 | **17 / 17 checks = true，`errors: []`** | 含入口、切换、焦点、单 chunk、Canvas、热点、DPR 档与四类阻断 |

**边界说明**：

- `plateSwitchMs` 与 `immersiveEntryMs` 是 DOM 提交时间，不是完整视觉过渡时间；前者视觉时长由 `--dur-medium` 约束为 300ms。`spaceEntryMs` 包含 chunk 下载与初始化，受本机缓存与 CPU 影响。
- headless Edge 的 165Hz 级结果仅代表本机相对表现，不等价于实体集成显卡、Safari / Firefox 或真机手机帧率；3D 场景是静态展陈室 + 相机移动，不是通用 WebGL 基准。
- M04 静止阶段 1.8s 内出现 2 帧 > 33ms（max 88.2ms），对应页面加载后的短暂稳定期，无 long task；已保留在原始 JSON 中，不作隐藏。
- 性能审计在作品 02/03 说明文案修订前的构建 `VirtualHall3D-zXx7feuY.js` 上完成；修订后重建为 `VirtualHall3D-CivS4eMO.js`，decoded / gzip 体积不变（948.45 kB / 250.51 kB），未重新采样；20 张正式截图与样例板 PNG 已按重建版本重拍 / 重生成（`desktop-virtual-detail.png` 显示修订后的「后墙中央」文案）。

## 8. 集成范围

| 文件 | 变更 | 说明 |
| --- | --- | --- |
| `frontend/package.json` / `package-lock.json` | 修改 | 新增 `three@0.188.0`、`@react-three/fiber@9.8.2`、`@types/three@0.188.0` |
| `frontend/src/styles/tokens.css` | 修改 | 新增 30 个 MUSEUM Token（463→493）与四套 `[data-museum-theme]` 主题块 |
| `frontend/src/features/museum/prototype/museumPrototypeData.ts` | 新增 | 主题、章节、图版、虚拟展馆与五件作品数据及规范化函数 |
| `frontend/src/features/museum/prototype/MuseumArtPlate.tsx` | 新增 | 7 种原创抽象 SVG 图版组件 |
| `frontend/src/features/museum/prototype/usePavilionSpace.ts` | 新增 | 能力判定顺序与画质 / 像素比纯函数 |
| `frontend/src/features/museum/prototype/museumStagePalette.ts` | 新增 | 从主题容器计算样式读取 19 个舞台 Token |
| `frontend/src/features/museum/prototype/useImmersiveDialog.ts` | 新增 | 沉浸层焦点陷阱、滚动锁定、Esc、焦点恢复 hook |
| `frontend/src/features/museum/prototype/MuseumRealGuidePage.tsx` / `.module.css` | 新增 | M04 内联导览与全屏沉浸层、URL 状态、文字视图 |
| `frontend/src/features/museum/prototype/VirtualPavilionPage.tsx` / `.module.css` | 新增 | M07 画廊 / 文字 / 主题 / 详情、空间 overlay、错误边界与降级、自动巡游 |
| `frontend/src/features/museum/prototype/VirtualHall3D.tsx` / `.module.css` | 新增 | Three/R3F 展陈室、相机停靠与移动、CanvasTexture、热点投影、context lost 监听 |
| `frontend/src/features/museum/prototype/museumArtTexture.ts` | 新增 | Canvas 2D 抽象图版绘制与 `CanvasTexture` 工厂 |
| `frontend/src/app/routes.tsx` | 修改 | 懒加载并注册 M04 / M07 路由（不改变 routeManifest） |
| `frontend/src/features/museum/MuseumOverviewPage.tsx`、`MuseumSectionPage.tsx`、`MuseumSections.tsx` | 修改 | 添加原型入口链接与空态 CTA，保持结构样张披露 |
| `frontend/src/app/{shellContext.ts,ShellProvider.tsx,AppShell.tsx,AppShell.module.css}`、`frontend/src/features/shell/{WorldRail.tsx,ContextBar.tsx,MobileBars.tsx}` | 修改 | 沉浸层进入 focus mode 时隐藏 rail / context / mobile bars 并锁定壳层 |
| `frontend/src/tests/museumPrototype.test.tsx` | 新增 | 12 项：数据完整性、能力 / 画质、M04 与 M07 组件、空间 overlay 控制 / 降级 |
| `frontend/src/tests/design-tokens.test.ts` | 修改 | 追加 3 项 MUSEUM Token、主题对比度、懒加载与 context lost 契约测试（共 28 项） |
| `frontend/e2e/museum-immersive.spec.ts` | 新增 | 11 个测试 × 3 项目：入口、M04 内联 / 沉浸、M07 画廊 / 详情 / 文字、3D 按需加载与控制、降级与阻断 |
| `docs/evidence/task-2.8/` | 新增 | 样例板 HTML / PNG、20 张正式截图、性能审计 JSON |
| `docs/design/MUSEUM_IMMERSIVE_PROTOTYPE.md` | 新增 | 本规范 |

> 后端、API、数据库、认证、搜索语义与路由清单均未修改。`docs/product/mvp-acceptance-index.csv`、`docs/design/navigation-route-index.csv`、`docs/design/module-visual-baseline-index.csv`、`assets/references/visual-reference-index.csv`、`data/curation/film-tv-list.txt`、`docs/evidence/task-1.8/visual/*` 保持原状。

## 9. 真实浏览器证据

全部截图为生产 preview（`vite preview`，`127.0.0.1:4173`）在 Edge headless 下拍摄，无 console error / pageerror；截图目录 [`docs/evidence/task-2.8/screenshots/`](../evidence/task-2.8/screenshots)。

### 9.1 桌面 1440×900

| 文件 | 状态 | 观察要点 |
| --- | --- | --- |
| `desktop-real-guide.png` | M04 内联导览（墨绿 + 暖纸） | 标题、章节进度、R 图版、题注与披露卡；单页无溢出 |
| `desktop-real-immersive.png` | M04 沉浸层 · 画廊视图 | 全屏 portal、顶栏退出 / 视图切换、章节进度、R-01 图版与字段 |
| `desktop-real-immersive-text.png` | M04 沉浸层 · 文字视图 | 正文、图版列表与来源字段；无大幅图版 |
| `desktop-virtual-gallery.png` | M07 画廊首屏 · 默认墨绿 | 馆名「潮线之间」、策展声明、7:5 主样张作品 01 与四列次样张 |
| `desktop-virtual-gallery-full.png` | M07 画廊全页 1440×2336 | 五件作品、详情入口与页脚披露的完整阅读节奏 |
| `desktop-virtual-detail.png` | M07 作品 02 详情 | 盐霜作品说明、上传者、完整权利声明与上一件 / 下一件 |
| `desktop-virtual-text-plaster.png` | M07 文字视图 + 石膏主题 | 有序列表、浅色纸面与等价来源 / 权利信息 |
| `desktop-virtual-space-entrance.png` | 空间入口 | 静态展陈室：地板、墙、天花、顶灯、长凳、五件带框作品 |
| `desktop-virtual-space-work02.png` | 空间选中作品 02 | 相机停靠后墙中央，侧栏题注与权利声明，热点 02 选中 |
| `desktop-virtual-space-drag.png` | 空间拖拽环视 | yaw / pitch 偏移，侧墙 04 与后墙作品进入视野，热点投影同步 |
| `desktop-virtual-space-plaster.png` | 空间石膏主题 | 墙、地、框、灯光与 UI 舞台 Token 同步切换 |
| `desktop-virtual-blocked-webgl2.png` | 无 WebGL2 阻断 | 空间入口显示原因，画廊与文字仍可用，0 3D chunk |
| `desktop-space-context-lost.png` | WebGL 上下文丢失 | canvas 卸载、控制禁用、重试 / 返回画廊面板 |
| `desktop-space-chunk-error.png` | 3D chunk 加载失败 | 错误边界、降级面板与重试 / 返回画廊 |

### 9.2 平板 768×1024 与手机 390×844

| 文件 | 视口 | 观察要点 |
| --- | --- | --- |
| `tablet-real-guide.png` | 768×1024 | M04 内联导览单列排版，章节进度与图版不裁切 |
| `tablet-real-immersive.png` | 768×1024 | M04 沉浸层仍可打开，退出与视图切换常驻，无横向溢出 |
| `tablet-virtual-gallery.png` | 768×1024 | M07 画廊单列重排，空间入口说明不可用原因 |
| `mobile-real-guide.png` | 390×844 | M04 内联导览单列，标题 / 图版 / 题注完整 |
| `mobile-real-immersive.png` | 390×844 | M04 沉浸层无横向裁切，退出常驻 |
| `mobile-virtual-gallery.png` | 390×844 | M07 画廊单列，能力说明显示空间展厅不可用，0 3D chunk |

## 10. 自动化验证与治理

### 10.1 测试结果

- **`tsc --noEmit`**：0 error；**`eslint .`**：0 error。
- **Vitest**：**12 文件 107/107 通过**。新增 `museumPrototype.test.tsx` 12 项；`design-tokens.test.ts` 追加 3 项至 28 项（30 个 MUSEUM Token、四主题 WCAG AA 对比度、VirtualPavilionPage 懒加载 / portal / 不直引 three、`VirtualHall3D` frameloop 与 `webglcontextlost` 契约）。
- **Playwright 全量**：**171 用例：136 通过 / 35 跳过 / 0 失败**（`PW_CHANNEL=msedge`、`--workers=4`，耗时约 2.4 分钟）。新增 `museum-immersive.spec.ts` 11 个测试 × 3 项目：桌面 `10 passed / 1 skipped`，平板 + 手机 `8 passed / 14 skipped`；跳过项为仅桌面执行的 3D 交互与降级用例。运行后已 `git checkout -- docs/evidence/task-1.8/visual` 恢复受保护截图。
- **Vite build**：成功；`VirtualHall3D-*.js` 948.45 kB（gzip 250.51 kB）被隔离为按需 chunk；既有 `AtlasGlobeCanvas-*.js` 1,127.73 kB（gzip 316.60 kB）仍触发 >500 kB 提示。首屏与画廊不加载这两个块。
- **Maven 后端回归**：`mvn -B -ntp test` **6/6 通过**（JDK 25）；后端未改。
- **约束门禁**：`design-tokens.test.ts` 检查非 `tokens.css` 文件不得出现原始颜色 / 间距 / 字号 / 圆角 / 时长 / 缓动与 TSX 内联布局值；所有 `var(--...)` 已定义；Markdown 通过 UTF-8 无 BOM、LF、末尾换行、围栏成对与相对链接校验。
- **样例板校验**：HTML 引用 20 张截图且无重复；1600×6397 PNG；`overflow: 0`、`clipped: []`、`brokenImages: 0`、`errors: []`；20 张图片全部加载。

### 10.2 治理文档同步

- `PROJECT_GUIDE.md`、`AGENTS.md`、`docs/WORKLOG.md` 同步 Task 2.8 范围、完成内容与验收状态。
- `docs/design/DESIGN_TOKEN_SYSTEM.md` 更新 Token 总数 463 → 493 与 MUSEUM 30 Token、四主题说明。
- `docs/architecture/VERSION_MATRIX.md` / `docs/architecture/version-matrix.csv` 登记 Three 0.188.0、R3F 9.8.2 与按需 3D chunk 基线。
- `docs/design/VISUAL_REFERENCE_LIBRARY.md`、`docs/research/REFERENCES.md`、`README.md` 补充 Task 2.8 规范、样例板、性能审计与证据索引。
- `docs/design/ATLAS_GLOBE_PROTOTYPE.md` 保留 Task 2.7 边界并补充 Task 2.8 交接说明（Task 2.7 已完成；不将 Task 2.8 内容错误并入 Task 2.7）；`docs/design/NAVIGATION_AND_COMPONENTS.md`、`SCROLL_AND_MOTION_SYSTEM.md` 补充 Task 2.8 沉浸层 focus mode 与动效交接；`docs/design/LIQUID_GLASS_MATERIAL.md`、`DYNAMIC_BACKGROUND_AND_LIGHT_FIELD.md` 记录未新增玻璃层/未改光场；Task 2.8 状态保持「待用户验收」。

## 11. 已知限制与交接

1. **浏览器与硬件覆盖**：真实浏览器证据仅来自本机 Windows Edge Headless（Chromium 159，165Hz 级）；未覆盖 Safari、Firefox、真实 iOS / Android 触屏、实体集成显卡与温控降频。WebGL2 阻断、context lost、saveData、reduced-motion 均由浏览器 API 模拟验证。
2. **3D 场景范围**：当前是静态展陈室 + 相机停靠 / 平移 / 拖拽环视，不是自由步行或碰撞物理系统；移动只限制在矩形边界内，没有长凳等家具碰撞；热点用相机投影而非 raycast，未来接入更多作品时需评估热点密集与遮挡。
3. **内容真实性**：全部场馆、展览、策展人、上传者、作品标题与图版均为结构样张，不含真实馆藏或授权素材；真实数据接入、来源核验、许可字段与上传流程属于 Task 6.1 及后续业务任务。
4. **3D 包体与纹理内存**：`VirtualHall3D` decoded 948.45 kB、gzip 250.51 kB；五张 CanvasTexture 按画质档 720×900 / 512×640 / 360×450 生成，低端设备降为 lite；后续若要增加作品或写实纹理，需重新审计 chunk、纹理内存与首帧耗时。
5. **缺少空间音频 / 视频 / 全景**：本任务不提供音频导览、视频播放、全景照片或自动镜头电影；遵循「不自动播放、不劫持滚动」的基线。
6. **性能解释**：headless 165fps 不代表移动真机；M04 静止阶段有 2 帧短暂 >33ms（页面稳定期，无 long task）；真实网络下进入空间的 451.5ms 会随 chunk 下载变化，但 chunk 已独立且被阻断路径完全跳过。
7. **Task 2.9 未开始**：本任务包含基础三视口与 reduced-motion 回归，但专门的响应式与无障碍全面审计仍属 Task 2.9；Task 2.9 不得破坏本规范定义的能力判定顺序、0 3D chunk 阻断、焦点归还与四主题 ≥4.5:1 契约。
8. **构建与运行时提示**：Vite 对 `VirtualHall3D-*.js`（948.45 kB / gzip 250.51 kB）与既有 `AtlasGlobeCanvas-*.js`（1,127.73 kB / gzip 316.60 kB）给出 >500 kB 警告，两者均按需懒加载；R3F / Three 运行时出现 `THREE.Clock deprecated` 警告，非 error，不影响功能与测试。

## 12. 交付校验摘要

- **需求**：M04 真实展览导览原型（3 章 × 2 图版、等价视图、沉浸层焦点与退出）、M07 用户策展虚拟展馆原型（5 件原创作品、7:5 主样张、详情、文字视图、四主题）、按需 Three/R3F 空间展厅（静态展陈室、控制与自动巡游、能力判定、画质档、降级重试）、Token 与对比度、真实浏览器证据、性能审计、样例板与专项规范。
- **证据**：`docs/design/MUSEUM_IMMERSIVE_PROTOTYPE.md`（本文件）、`docs/evidence/task-2.8/museum-immersive-specimen.html`、`museum-immersive-specimen-board.png`（1600×6397）、`screenshots/` 20 张、`performance-audit.json`。
- **测试**：Vitest 107/107、Playwright 171 用例（136 通过 / 35 跳过 / 0 失败）、Vite build 成功、Maven 6/6、tsc / eslint 0 error、样例板 0 错误。
- **当前状态**：**待用户验收**；下一项任务为 **Task 2.9**，仅在用户验收并明确指示后开始。
