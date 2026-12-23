# ATLAS 导航、布局与基础组件规范

> 文档版本：v0.1.5（Task 2.3 交付；Task 2.4 同步材质；Task 2.5 同步 SearchOverlay 输入光场信号；Task 2.6 同步滚动进度与路由视图；Task 2.7 同步三维地球控件与 SceneDock 边界；Task 2.8 同步 MUSEUM 沉浸层 focus mode 与焦点契约）\
> 更新日期：2026-12-23\
> 状态：已完成（用户 2026-12-23 验收通过；Task 2.4 材质、Task 2.5 光场、Task 2.6 动效、Task 2.7 地球与 Task 2.8 展馆沉浸边界已同步）\
> 上游依据：[信息架构](./INFORMATION_ARCHITECTURE.md)、[品牌视觉方向](./BRAND_VISUAL_DIRECTION.md)、[模块视觉基准](./MODULE_VISUAL_BASELINE.md)、[Design Token 系统](./DESIGN_TOKEN_SYSTEM.md)、[Liquid Glass 材质规范](./LIQUID_GLASS_MATERIAL.md)、[滚动与动效系统规范](./SCROLL_AND_MOTION_SYSTEM.md)。\
> 实现基线：`frontend/src/shared/components/`、`frontend/src/shared/styles/editorial.module.css`、`frontend/src/shared/motion/`、`frontend/src/styles/motion.css`、`frontend/src/features/shell/`、`frontend/src/features/museum/MuseumTabs.tsx`、`frontend/src/features/atlas/AtlasHomePage.tsx`。\
> 视觉样例：[Task 2.3 组件样例板](../evidence/task-2.3/component-specimen.html)。

## 0. 范围与边界

Task 2.3 把 Task 2.1 的品牌方向和 Task 2.2 的设计 Token 落成一套可复用的导航、布局与基础交互组件：

- **做**：导航层级与状态规则；响应式布局框架；按钮、图标按钮、键盘键帽、面包屑、模块标签页、场景控制条、状态胶囊；可访问性、键盘与状态矩阵；把现有壳层与页面对接到共享组件。
- **不做**：Task 2.4 的 Liquid Glass 材质深化效果；Task 2.5 的动态背景；Task 2.6 的完整动效编排；Task 2.7 的三维地球交互；任何业务数据、认证、搜索投影或内容审核；不新增 P1/P2 导航入口。
- **不伪造**：没有真实图层的场景控件保持「待接入」状态；音乐展馆保持 Coming Soon；没有沉浸场景前不放置空的沉浸退出按钮。

## 1. 设计原则

1. **世界优先，壳层退后**：四个主世界（ATLAS / ROAM / MUSEUM / CHRONICLE）是导航主骨架；同一页面只允许一个主操作，工具与状态让位于内容。
2. **状态诚实**：每个「待接入 / 预览 / 即将开放 / 受保护」都用 `StatusChip` 明示；颜色永远只是辅助，不替代文字。
3. **纸墨与矿物质感**：实色纸面承载内容，墨色承载主要操作，矿绿表示世界深度，赭石只做焦点、激活指示与强调。禁止渐变发光按钮、霓虹描边与无意义玻璃叠层。
4. **可触达优先于装饰**：可交互目标不小于 `--touch-target`（44px）；键盘焦点必须清晰；所有导航可通过 Tab、Enter、Esc 与搜索快捷键完成。
5. **Token 单一来源**：所有颜色、字号、间距、圆角、阴影、时长与材质均引用 `frontend/src/styles/tokens.css`；组件样式不得写原始色值、间距、字号、圆角或时长。

## 2. 导航体系

### 2.1 五层导航结构

| 层级 | 桌面（≥900px） | 移动（≤899px） | 职责 |
| --- | --- | --- | --- |
| 1. 世界层 | `WorldRail` | `MobileWorldBar` | 在 ATLAS / ROAM / MUSEUM / CHRONICLE / 我的之间切换 |
| 2. 上下文层 | `ContextBar` + `ContextBreadcrumb` | `MobileTopBar` | 显示世界归属、当前位置、搜索入口、状态与工具链接 |
| 3. 模块层 | `ModuleTabs` | `ModuleTabs`（可横向滚动） | 同一世界内的并列分区切换，最多 5 项 |
| 4. 场景层 | `SceneDock` | `SceneDock`（紧凑换行） | 场景级控制与图例入口，最多 3 组 |
| 5. 全局检索 | `SearchOverlay` | `SearchOverlay` | 任意页面打开，检索壳层索引并跳转 |

独立后台（`/admin*`）使用自己的 `AdminShell`，不渲染公众 `WorldRail`、`ContextBar` 或 `MobileWorldBar`。

### 2.2 WorldRail（桌面世界轨）

实现：[`WorldRail.tsx`](../../frontend/src/features/shell/WorldRail.tsx)、[`WorldRail.module.css`](../../frontend/src/features/shell/WorldRail.module.css)。

**结构**

- 固定左侧，宽度 `--rail-width`（78px），墨色底 `--rail-bg`，右侧 1px 分隔线。
- 顶部 `BrandMark`（34px，浅色）+ `ATLAS` 字标，链接回 `/`。
- 主世界区：4 个 `NavLink`，每项包含两位序号（01–04）、20–21px 线性图标、中文短标签（地球 / 城市 / 展馆 / 编年）。
- 底部工具区：搜索（打开 `SearchOverlay`）、我的（`/me`）、登录（`/login`）；每项有图标 + 文字，最小高度 46px。
- **不出现「创建」入口**：创建属于 P2，未交付前不进入导航。

**激活态三重视觉编码**

1. 纸色底 `--paper-50` + 墨色文字 `--ink-900`（明度反转）；
2. 左侧 3px 赭石指示条 `--ochre-400`；
3. 轻浮起阴影 `--shadow-rail-active`。

同时由 `NavLink` 输出 `aria-current="page"`，屏幕阅读器与视觉激活态一致。`ATLAS` 世界使用 `end` 精确匹配 `/`，避免根路径匹配所有页面。

**状态表**

| 状态 | 背景 | 文字/图标 | 附加 |
| --- | --- | --- | --- |
| Default | 透明 | `--text-on-dark-soft` | 序号 58% 不透明度 |
| Hover | `--rail-item-bg` | `--text-on-dark` | 上移 1px；tooltip 淡入 |
| Focus-visible | 不变 | 不变 | `--focus-on-dark` 轮廓（3px） |
| Active/Current | `--paper-50` | `--ink-900` | 左侧赭石条 + 阴影 + `aria-current="page"` |
| Tooltip | `--ink-900` | 标题 `--text-on-dark`，说明 `--text-on-dark-muted` | 右侧 14px，鼠标悬停或键盘聚焦时显示 |

**折叠策略**：桌面轨不做手动折叠。视口宽度 `≤899px` 时整轨隐藏，由 `MobileWorldBar` 接手；避免内容区因折叠状态发生横向跳动，也不引入额外记忆状态。

### 2.3 ContextBar 与 ContextBreadcrumb

实现：[`ContextBar.tsx`](../../frontend/src/features/shell/ContextBar.tsx)、[`ContextBar.module.css`](../../frontend/src/features/shell/ContextBar.module.css)、[`ContextBreadcrumb.tsx`](../../frontend/src/shared/components/ContextBreadcrumb.tsx)。

**ContextBar 结构**

- 固定顶栏，高度 `--topbar-height`（64px），左起 `--rail-width`，半透明 `--glass` + 底部 1px `--line`。
- 左侧：8px 世界色圆点（`--world-accent` + 外环）+ 面包屑。
- 右侧：状态胶囊（仅 ≥1220px 显示「界面壳层预览 · 数据未接入」）、搜索触发按钮（含快捷键键帽，≤1100px 隐藏键帽）、来源、关于、登录主入口。
- 搜索触发按钮保持 36px 可点区域，采用描边胶囊，不与登录按钮争夺强调色。
- 滚动进度条（Task 2.6 新增）：顶栏底缘 2px `--motion-progress-height` 赭石细线，`transform: scaleX(var(--scroll-progress, 0))` 由全局滚动运行时驱动，`aria-hidden="true"`、`data-testid="scroll-progress"`；不新增独立 DOM 层级之外的布局占位，移动端顶栏不显示。

**ContextBreadcrumb 规则**

| 层级数量 | 显示 | 行为 |
| --- | --- | --- |
| ≤4 级 | 全部显示，中间层级为链接，最后一级为文本并带 `aria-current="page"` | 当前页不可点击 |
| >4 级 | 第一级 + `…` 按钮 + 最后两级 | 点击 `…`（`aria-label="展开完整面包屑"`）展开为完整层级；展开后按钮消失 |
| 移动端 | `ContextBar` 隐藏，由 `MobileTopBar` 的「返回 + 当前页名」承担 | 当前壳层最深路由为「世界首页 → 页面」两级，因此两者等价；未来出现 ≥3 级路径时，移动端顶栏按「后两级 + 返回」契约扩展 |

面包屑分隔符为 `/`，使用等宽字体与 `--line-strong`，仅装饰、`aria-hidden="true"`。链接悬停显示下划线，默认最小高度 32px。

### 2.4 MobileTopBar 与 MobileWorldBar

实现：[`MobileBars.tsx`](../../frontend/src/features/shell/MobileBars.tsx)、[`MobileBars.module.css`](../../frontend/src/features/shell/MobileBars.module.css)。

**MobileTopBar（≤899px 显示）**

- 固定顶部，高度 `--mobile-top-height`（56px），`--glass` 背景。
- 使用 `minmax(0,1fr) auto minmax(0,1fr)` 三列网格：左侧品牌或返回、中间当前页名、右侧搜索图标按钮。
- 在世界首页：显示 `BrandMark`（26px）+ ATLAS 字标，链接 `/`。
- 在子页面：左侧显示返回按钮（`IconButton` 尺寸 44px），链接到当前世界首页，`aria-label="返回{世界名}首页"`，例如「返回MUSEUM 展馆首页」。
- 中间页名超出时省略号截断；右侧搜索按钮为 44px `IconButton`（`variant="plain"`）。

**MobileWorldBar（≤899px 显示）**

- 固定底部，最小高度 `--mobile-bar-height`（68px），5 等分网格：4 个主世界 + 我的。
- 激活态：`--world-soft` 背景 + 顶部 18px×2px `--world-accent` 指示条 + 正文色文字，同时保留 `aria-current="page"`。
- 底部内边距叠加 `env(safe-area-inset-bottom, 0)`，避免全面屏手势区遮挡。
- 每项最小高度 52px，满足触控目标（≥44px）。

### 2.5 ModuleTabs（模块标签页）

实现：[`ModuleTabs.tsx`](../../frontend/src/shared/components/ModuleTabs.tsx)、[`ModuleTabs.module.css`](../../frontend/src/shared/components/ModuleTabs.module.css)。MUSEUM 的 [`MuseumTabs.tsx`](../../frontend/src/features/museum/MuseumTabs.tsx) 为第一个消费者。

- 容器：顶部分区标签（≥760px 显示，等宽大写）+ 标签组，底部 1px `--line`。
- 标签项：可选两位序号 + 文案 + 可选徽标（如「· 用户策展」「· Coming Soon」）；`NavLink` 自动提供 `aria-current="page"`。
- 激活态：墨底 `--ink-900` + 纸字 `--paper-25`；悬停为 `--surface-hover`。
- 禁用项：渲染为 `span[aria-disabled="true"]`，不进入 Tab 顺序，颜色为 `--text-muted` + 56% 不透明度并显示 `cursor: not-allowed`。
- 数量上限：最多 5 项；传入超过 5 项时只渲染前 5 项（组件内强制截断）。
- 响应式：≤639px 时禁止换行并横向滚动，保留 42px 高度；不隐藏任何标签项。

### 2.6 SceneDock（场景控制条）

实现：[`SceneDock.tsx`](../../frontend/src/shared/components/SceneDock.tsx)、[`SceneDock.module.css`](../../frontend/src/shared/components/SceneDock.module.css)。当前消费者：ATLAS 首页 `SceneDock`。

- 结构：`SceneDock` 为 `role="group"` 的玻璃胶囊容器，`aria-label` 描述场景区域；内部由 `SceneDockItem`（只读状态项）、`SceneDockDivider`（分隔线）与 `SceneDockLink`（可跳转项）组成。
- 上限：最多 3 组；超出时改用页面内面板，不继续堆叠进胶囊。
- 状态项：图标（`--mineral-700`）+ 文案 + `StatusChip`；尚未接入的功能使用 `tone="pending"` 并保留「待接入」文字，不伪装为可点击按钮。
- 链接项：文字色 `--text`，悬停背景 `--ink-a07`，可带尾部图标。
- 材质（Task 2.4 更新）：默认 `tone="light"` 使用 `--glass` + `--glass-border` + `--shadow-dock` + `--glass-inner-light`；深色沉浸舞台使用 `tone="dark"`（`data-glass-tone="dark"`）切换为 `--glass-dark`、浅色文字与 `--glass-inner-dark`，并在可交互指针下启用 240px 指针高光。同视图可见模糊层数不超过 2；`prefers-reduced-transparency` 下由 Token 自动降级为不透明纸/墨，移动端内容区不启用模糊。详见 [`LIQUID_GLASS_MATERIAL.md`](./LIQUID_GLASS_MATERIAL.md)。
- 响应式：≤899px 改为圆角矩形并允许换行，隐藏分隔线，单项高度 40px；≤389px 时占满宽度并均分剩余空间。当前定为页面内联控件，不做底部抽屉；完整地图/三维场景接入时再评估移动抽屉并保持相同 ARIA 分组与键盘顺序。

### 2.7 SearchOverlay（全局搜索浮层）

实现：[`SearchOverlay.tsx`](../../frontend/src/features/shell/SearchOverlay.tsx)、[`SearchOverlay.module.css`](../../frontend/src/features/shell/SearchOverlay.module.css)。

- 语义：`role="dialog"`、`aria-modal="true"`、`aria-labelledby` 指向隐藏标题「壳层搜索」；背景遮罩为 `tabIndex={-1}` 的按钮。
- 打开：任意页面 `Ctrl+K` / `⌘+K`，或点击 `ContextBar`、`WorldRail`、移动端顶栏、404 页面的搜索触发按钮；打开后输入框获得焦点、锁定背景滚动。
- 焦点陷阱：Tab / Shift+Tab 在浮层内部循环；Esc 关闭并把焦点还原到打开前的元素。
- 结果：只索引壳层页面（当前 18 个入口），每行显示分组、页面名、路径；实时过滤，头部 `role="status"` 报告「显示 X / 18 个入口」。
- 空态：显示「没有匹配的壳层入口」及可执行提示；不伪造内容结果。
- 底部键位：使用共享 `Kbd` 标注 Esc / Enter / Tab。
- 动效（Task 2.6 同步）：Motion 进出场时长由 `useReducedMotion` 控制，减少动态偏好下为 0；Task 2.6 全局滚动运行时只监听 `window` 滚动，不劫持 SearchOverlay 内部结果列表或输入框的滚轮/键盘/触控滚动，也不改变既有焦点陷阱与 Esc 关闭语义。详见 [`SCROLL_AND_MOTION_SYSTEM.md`](./SCROLL_AND_MOTION_SYSTEM.md)。
- 材质（Task 2.4 更新）：面板使用 `.glassSurface.glassOverlay` + `data-glass-tone="light"`，是浮层打开时唯一保留模糊的玻璃层；`AppShell` 写入 `data-search-open="true"` 后壳层玻璃暂停模糊。面板同时挂载 `panelRef`（焦点陷阱）与 spotlight ref，通过合并回调保证焦点陷阱覆盖输入框与关闭按钮；`--text-muted` 占位符/结果路径/页脚改用 `--text-secondary` 或 `--text`。
- 光场信号（Task 2.5 更新）：查询非空时调用 `emitLightFieldInput(query.length)` 派发 `atlas:light-field-input`，由首页 `LightField` 订阅并产生输入脉冲；不改变过滤、结果渲染、焦点陷阱、Esc 关闭或路由跳转语义；不新增玻璃层。详见 [`DYNAMIC_BACKGROUND_AND_LIGHT_FIELD.md`](./DYNAMIC_BACKGROUND_AND_LIGHT_FIELD.md)。

### 2.8 沉浸导航契约（ReturnChip / ImmersiveExit）

IA §4.5 中的 `ReturnChip` 与 `ImmersiveExit` 在当前壳层没有真实沉浸式页面（地球为静态几何预览），因此 Task 2.3 只固定契约、不投放空按钮：

- `ReturnChip`：当进入全屏/沉浸场景时出现，必须提供一跳返回来源；文案为「返回{来源}」，64px 高以内、可键盘触发，使用纸面/玻璃合规材质。
- `ImmersiveExit`：沉浸模式常驻退出入口，点击与 `Escape` 均可退出；退出后焦点还原到进入沉浸前的触发控件。
- 接入前置条件：存在真实沉浸上下文与来源记录；不得用假按钮冒充。

## 3. 布局框架

### 3.1 断点与形态

Task 2.3 统一口径：**壳层形态切换点为 900px**；内容网格在已有断点收敛。它解释了 IA 中「桌面 / 平板 / 移动」的设计带，不新增另一套并行断点。

| 视口 | 壳层形态 | 内容布局 |
| --- | --- | --- |
| ≥1220px | 桌面：WorldRail + ContextBar | 顶栏显示状态胶囊；多列网格完整；内容最大宽 `--content-max`（1280px） |
| 900–1199px | 桌面：WorldRail + ContextBar | 搜索键帽隐藏；三列网格在 1080px 附近收为两列；页标题可切到 `--type-h1-wide` |
| 640–899px | 移动：MobileTopBar + MobileWorldBar | 壳层切换；编辑式页眉、两栏/三栏网格变单列；SceneDock 换行 |
| 390–639px | 移动 | 标签页横向滚动；两列卡片变单列；表单按钮铺满 |
| <390px | 移动紧屏 | SceneDock 占满宽度；隐藏装饰性角标；最小页面宽度 320px |

实现中的历史内容断点（1080 / 899 / 639 / 599 / 389）保留原语义，新组件不得另起未记录的断点。

### 3.2 PageFrame 与编辑式版式

实现：[`PageFrame.tsx`](../../frontend/src/shared/components/PageFrame.tsx) 复用 [`editorial.module.css`](../../frontend/src/shared/styles/editorial.module.css)。

- `PageFrame` 提供统一外层：`editorial.page`（`min-height`、`--page-gutter`、`--world-soft` 世界光、`--surface-canvas`）+ `editorial.container`（`width: min(var(--content-max), 100%)`，居中）。
- 所有编辑式 / 工具页统一使用 `PageFrame`，内部按「`PageIntro` → 主体区块 → `PageFooter`」排列。
- 表单与身份页面的内容宽度使用 `--content-form`（680px）或两栏 `authGrid`；阅读正文限制在 `--content-reading`（720px）附近；`--content-medium`（1120px）用于较窄的图集/元数据版面。
- 区块间距使用 `--section-gap-sm / md / lg`；标题与正文采用 `editorial.heroTitle / heroLede / sectionHead` 语义类，不写行内字号。
- 首屏主要标题每页只出现一次 `<h1>`；`PageIntro` 的 `titleId` 默认 `page-title`，与页面 `aria-labelledby` 对齐。

### 3.3 页面版式类型

| 类型 | 示例 | 布局特征 |
| --- | --- | --- |
| 编辑式导览页 | About、Sources、Search、Me、Auth、RoutePlaceholder | `PageFrame` + `PageIntro` + 卡片/清单/空态面板 + `PageFooter` |
| 世界枢纽页 | MuseumOverview | 自有舞台背景 + 4 入口非等尺寸图版卡片，不使用同尺寸卡片墙 |
| 场景舞台页 | AtlasHomePage | 深色满厅舞台，左侧叙事 + 右侧静态地球，底部玻璃 `SceneDock` |
| 模块页 | MuseumSectionPage、MusicComingSoon | `PageIntro` + `ModuleTabs`（由上层壳） + 内容/Coming Soon 面板 |
| 独立后台 | AdminShell / AdminPages | 深色管理壳 + 独立导航，复刻按钮与状态胶囊但不使用公众导航 |

### 3.4 层叠与材质纪律

- 玻璃只用于**控制层**：顶栏、搜索浮层、场景控制条、移动上下栏；正文卡片一律实色纸面（`--surface-card`、`--paper-25` 等）+ 1px `--line` + 最多 `--shadow-card`。
- 同一视图最多两层玻璃（如 ContextBar 与 SearchOverlay 不同时作为主要视觉，浮层打开时覆盖顶栏）。
- 任何玻璃层必须有 `prefers-reduced-transparency` 降级；不使用 `backdrop-filter` 装饰内容卡片。
- Task 2.6 的滚动运行时与动效层不新增任何玻璃/模糊层，玻璃预算仍为「每视图 ≤2 层，搜索打开时 1 层」。

### 3.5 路由视图与滚动编排（Task 2.6 同步）

- `AppShell` 在 `main` 内以 `key={location.pathname}` 渲染 `.routeView`（`data-route-view`），路由切换时挂载页面进入动画并执行 `window.scrollTo({ top: 0, left: 0, behavior: 'instant' })`，不使用平滑滚动劫持。
- 应用根节点标记 `data-motion-root="true"`；滚动运行时只以 passive 监听器读取原生滚动位置，输出 `--scroll-progress` / `--scroll-damped` / `--scroll-velocity` 与至多 12 个视差节点的局部 `--parallax-progress`，不调用 `preventDefault`、不改写 `scrollTop`。
- `[data-reveal]` 与 `[data-reveal-order="1..5"]` 仅控制入场透明度/位移；reduced 模式下直接可见。三档模式（full / lite / reduced）与 900px 壳层断点对齐，详细契约见 [`SCROLL_AND_MOTION_SYSTEM.md`](./SCROLL_AND_MOTION_SYSTEM.md)。

### 3.6 三维地球控件与 SceneDock（Task 2.7 同步）

- **不改变导航层级**：Task 2.7 不新增路由、不修改 `WorldRail` / `ContextBar` / 移动顶栏与底栏 / `AppShell` 结构；只替换 ATLAS 首页右侧主视觉为三维地球原型并保留 `SceneDock`。
- **地球控件**：`AtlasGlobe` 在首页舞台内提供独立控制组（`role="group"`），包含 4 个镜头预设（亚洲/欧洲与非洲/美洲/全球，`aria-pressed`）与缩放、重置、经纬网开关；按钮沿用 `Button` 文案按钮样式基线与 44px 触摸目标，不新增第五套按钮规范；回退状态保留「重试三维地球」按钮；与 `SceneDock` 的角色分工为「地球相机与图层控制 vs 场景控制壳层预览」，二者不重复。
- **首屏高度**：桌面 `.globe` 最大宽度收紧至 500px、首页内边距与 Dock 间距收紧后，1440×900 下页面高度 904px，`SceneDock` 首屏可见，Task 2.4 的 `material.spec.ts` 指针聚光测试保持通过；≤899px 时 `.globe` 最大宽度 400px，移动底栏仍在视口底部固定显示。
- **可访问性**：canvas 为 `role="region"` + 中文 `aria-label`；状态行 `aria-live="polite"`；reduced-motion 下相机动画时长 0；`scrollZoom: false` 与 `touch-action: pan-y` 保持页面滚动、键盘操作与移动端触控不被地球劫持。完整细节见 [`ATLAS_GLOBE_PROTOTYPE.md`](./ATLAS_GLOBE_PROTOTYPE.md)。

### 3.7 MUSEUM 沉浸层与 focus mode（Task 2.8 同步）

- **路由与导航层级**：`routes.tsx` 懒加载注册 M04 `/museum/real/venues/:venueId/exhibitions/:exhibitionId` 与 M07 `/museum/virtual/:pavilionSlug`；不新增或修改受保护路由索引中的 48 条 P0 / P2 边界，MUSEUM 概览与真实馆分区页仅增加结构样张链接/空态 CTA（`museum-prototype-links` / `museum-prototype-cta`），不改变主导航五层结构。
- **Focus mode**：`ShellProvider` / `shellContext.ts` 暴露 focus mode 状态；进入 M04 沉浸层或 M07 空间 overlay 时，`AppShell` 为壳层加 `data-focus-mode`，隐藏 `WorldRail` / `ContextBar` / `MobileBars` 并锁定页面滚动；退出后恢复并归还焦点。
- **Overlay 契约**：M04 沉浸层（`real-immersive`）与 M07 空间展厅（`virtual-space-overlay`）均通过 `createPortal` 挂到 `body`，`role="dialog"` + `aria-modal="true"` + 中文 `aria-label`；复用 `useImmersiveDialog` 实现 Tab 焦点陷阱、Esc 与关闭/退出按钮同动作、body 滚动锁定、关闭后焦点归还触发按钮（M04 为「进入沉浸导览」，M07 为 `[data-work-open]` 或空间入口）。M04 在 dialog 根节点聚焦时 ←/→ 切换章节；M07 仅在 `spaceActive` 且非输入框/无修饰键时响应方向键移动相机。
- **3D 热点**：空间展厅热点为 `camera.project` 每帧投影的 DOM 按钮（44px、`aria-pressed`），不是纯 canvas 点击区域；侧栏自动巡游默认关，D-pad / 重置 / 作品面板与热点同级可聚焦；context lost 时自动巡游 / D-pad / 重置按钮 `disabled`。
- **边界约束**：不新增玻璃/模糊层，不使用焦点陷阱之外的自定义导航；M04 退出按钮与 M07 overlay 关闭保持 44px 目标与 `:focus-visible` 焦点环；reduced-motion 下 M04 舞台过渡为 0、M07 阻断 3D 并保留文字/画廊等价视图。完整细节见 [`MUSEUM_IMMERSIVE_PROTOTYPE.md`](./MUSEUM_IMMERSIVE_PROTOTYPE.md)。

## 4. 基础组件规范

### 4.1 Button / ButtonLink / ButtonAnchor

实现：[`Button.tsx`](../../frontend/src/shared/components/Button.tsx)、[`Button.module.css`](../../frontend/src/shared/components/Button.module.css)。

| 变体 | 用途 | 背景 | 文字 | 边框 |
| --- | --- | --- | --- | --- |
| `primary` | 页面主操作（登录、搜索、错误恢复） | `--action-primary-bg` → hover `--action-primary-hover-bg` | `--action-primary-fg` | `--action-primary-border` |
| `accent` | 深色舞台上的世界强调（如 ATLAS 进入城市） | `--action-accent-bg` → hover `--action-accent-hover-bg` | `--action-accent-fg` | `--action-accent-border` |
| `ghost` | 次级操作、取消、返回 | 透明 → hover `--action-ghost-hover-bg` | `--action-ghost-fg` | `--action-ghost-border` → hover `--text` |
| `ghostDark` | 深色舞台上的次级操作 | `--action-on-dark-bg` → hover `--action-on-dark-hover-bg` | `--action-on-dark-fg` | `--action-on-dark-border` |

- 尺寸：默认 `md`，高度 `--control-height-md`（44px），左右内边距 `--space-5-5`；`sm` 为 36px / `--space-4-5`，仅用于桌面紧凑工具区，不替代手机主操作。
- 形状：`--radius-pill`；图标与文字间距 `--space-2`，图标尺寸 14–17px，不单独旋转或弹跳。
- 状态：hover 上移 1px；active 回位；`:focus-visible` 沿用全局焦点环；`disabled` 降低到 56% 不透明度并 `cursor: not-allowed`；`loading` 时禁用、`aria-busy="true"`，文字前显示 Token 化旋转环（减少动态偏好下取消动画改为虚线）。
- 语义：`Button` 默认 `type="button"`，表单提交显式传 `type="submit"`；`ButtonLink` 用于站内路由，`ButtonAnchor` 用于原生 `<a>`；绝不用 `div` 模拟按钮。
- 全宽：`fullWidth` 仅在移动端表单布局需要时启用。

### 4.2 IconButton

实现：[`IconButton.tsx`](../../frontend/src/shared/components/IconButton.tsx)、[`IconButton.module.css`](../../frontend/src/shared/components/IconButton.module.css)。

- 必填 `label` 映射为 `aria-label`；图标 `aria-hidden`。
- 尺寸：`md` = 44px（默认），`sm` = 36px；圆形 `--radius-round`。
- 变体：`plain`（透明 → `--surface-hover`）用于移动顶栏搜索；`soft`（`--surface-field-subtle` → `--surface-field-hover`）用于搜索浮层关闭。
- 不承载唯一主操作；不显示 tooltip 文本（由可访问名称承担）。

### 4.3 Kbd

实现：[`Kbd.tsx`](../../frontend/src/shared/components/Kbd.tsx)、[`Kbd.module.css`](../../frontend/src/shared/components/Kbd.module.css)。

- 语义标签 `<kbd>`；`md` 高度 24px，`sm` 高度 20px；纸面底 `--paper-25`、1px `--line`、`--radius-2xs`、等宽字体。
- 用于 ContextBar 搜索触发、SearchOverlay 底部键位、About 键盘表；只展示真实已绑定的快捷键。

### 4.4 StatusChip

实现：[`StatusChip.tsx`](../../frontend/src/shared/components/StatusChip.tsx)、[`StatusChip.module.css`](../../frontend/src/shared/components/StatusChip.module.css)。

| Tone | 固定文案示例 | 用途 |
| --- | --- | --- |
| `live` | 实时 / 在线 | 已接入的实时数据或健康检查 |
| `delayed` | 延迟 | 有延迟的数据源 |
| `historical` | 历史 | 档案/历史数据 |
| `demo` | Demo | 演示数据（必须明示） |
| `pending` | 待接入 / 待登录 | 尚未接入的能力 |
| `curated` | 用户策展 | 用户创作或策展内容 |
| `soon` | 即将开放 | Coming Soon 模块 |
| `preview` | 界面壳层预览 | 壳层阶段占位 |

- 结构固定为「圆点 + 文字 + 细边」，圆点形状与文字共同编码；禁止仅用颜色表达状态。
- 7 类状态在合成背景上对比度 4.81–7.96:1；深色背景使用 `onDark`（7.23:1）。
- 文案不可随意改写状态含义；点击来源说明的需求由相邻链接或说明文本承担，Chip 本身默认不可点击。

### 4.5 复合组件

| 组件 | 实现 | 规则 |
| --- | --- | --- |
| `PageIntro` | `PageIntro.tsx` | 每个页面唯一的眉题、标题、导语与右侧索引；`aside` 最多 3 行元信息 |
| `EmptyStatePanel` | `EmptyStatePanel.tsx` | 图版线稿/序号 + 状态胶囊 + 原因 + 行动；不假装加载中 |
| `PageFooter` | `PageFooter.tsx` | 页面底部统一来源与边界说明 |
| `PageLoading` | `PageLoading.tsx` | 路由懒加载占位，不显示伪造内容 |
| `BrandMark` | `BrandMark.tsx` | 品牌几何标，`size` 仅允许既定尺寸；浅/深色由 `tone` 控制 |

### 4.6 卡片与表面

- 纸面卡片：`--surface-card` / `--paper-25` + 1px `--line` + `--radius-sm` 或 `--radius-md`；阴影不超过 `--shadow-card`。
- 图版/入口卡片可带 `--world-soft` 径向光与手绘线稿，但不同模块保持非等尺寸节奏，避免等尺寸卡片墙。
- 数据表/元数据列表：等宽数字或等宽字体标签、细分隔线 `--line`、无斑马纹、行高 ≥1.5。
- 空态与错误态使用明确文案和行动按钮，不渲染骨架屏冒充有数据。

### 4.7 表单控件（规范前移）

当前壳层不包含可用业务表单（登录/注册明确为空态），因此 Task 2.3 不新增通用 `TextField` 组件；先把搜索框与后续任务共享的控件规则固定下来：

- 搜索输入框高度 44px；可见或 `srOnly` label 必须存在；placeholder 只作示例，不替代 label。
- 默认边框 `--line`，hover `--line-strong`，focus-within 使用 `--shadow-field-focus`（世界色 2px 内下划线）；错误态同时显示文字说明与 `StatusChip`，不仅换红色。
- 禁用态使用 `--surface-field-subtle` + `--text-muted`，保留可读性。
- 通用表单原语（TextField / Select / Textarea / Checkbox）随第一个真实表单任务（认证或设置）实现并复用本节规则与 Token。

## 5. 状态矩阵

| 组件 | Default | Hover | Focus-visible | Active / Selected | Disabled | Loading | Error / Empty |
| --- | --- | --- | --- | --- | --- | --- | --- |
| WorldRail 项 | 软白字 | 深轨浮起 + tooltip | `--focus-on-dark` 轮廓 | 纸底墨字 + 赭石条 + `aria-current` | 未用 | 未用 | 不适用 |
| ContextBreadcrumb | 次级字 | 下划线 + 正文色 | 全局焦点环 | 当前页正文色文本 + `aria-current` | 不适用 | 不适用 | 不适用 |
| ModuleTabs | 次级字 | `--surface-hover` | 全局焦点环 | 墨底纸字 + `aria-current` | `span[aria-disabled]` 56% | 未用 | 空内容由页面空态承担 |
| SceneDock 项 | 次级字 + 状态胶囊 | 链接 `--ink-a07` | 全局焦点环 | 不适用 | 只读项无 hover | 由 `StatusChip` 明示 | 不伪造可用控件 |
| Button | 按变体实色/描边 | 上移 1px + 变体 hover 色 | 全局焦点环 | 按回原位 | 56% + 禁止点击 | 旋转环 + 禁用 + `aria-busy` | 不适用 |
| IconButton | secondary 图标 | 底色 `--surface-hover` | 全局焦点环 | `--surface-active` | 56% + 禁止点击 | 未用 | 不适用 |
| SearchOverlay | 关闭 | 结果行 `--surface-search-active` | 结果行同 hover | 输入框 focus-within 内下划线 | 不适用 | 不适用 | 「没有匹配的壳层入口」+ 提示 |
| StatusChip | 对应状态底色 | 无交互变化 | 不可聚焦 | 不适用 | 不适用 | 用 `pending` 文案 | 不适用 |

## 6. 无障碍与键盘

- **地标**：桌面为 `aside[aria-label="ATLAS 世界导航"]` + `header` + `main#main-content`；移动端为 `header` + `main` + `nav[aria-label="移动端世界导航"]`。跳过链接「跳到主要内容」必须是文档中第一个可聚焦元素。
- **路由切换焦点**：路由变化后滚动回顶部并把焦点移到 `main`（`tabIndex={-1}`），保持页面标题与 URL 同步。
- **焦点可见**：浅色页面使用 `--focus`（`--ochre-600`，对纸面 4.15:1 非文字对比度）；深色 WorldRail / ATLAS 舞台使用 `--focus-on-dark`（对墨底 11.67:1）。不得移除全局 `:focus-visible`。
- **对比度**：正文/次级 ≥7:1、弱化文字 ≥4.5:1、状态文字 ≥4.5:1、非文字界面指示 ≥3:1；由 `design-tokens.test.ts` 持续校验。
- **触控目标**：所有按钮、导航项、图标按钮 ≥44px；底栏项 52px；面包屑链接高度 32px 仅限鼠标为主的桌面顶栏，移动端不呈现。
- **读屏名称**：图标按钮提供 `label`；世界项名称包含世界全名与说明（如「MUSEUM 展馆 — 真实、虚拟、影视与音乐展馆」）；移动返回按钮说明返回目标；状态胶囊只读文本可被读取。
- **全局键盘映射**

| 按键 | 行为 |
| --- | --- |
| `Tab` / `Shift+Tab` | 在壳层与主内容间顺序移动；搜索浮层打开时在浮层内循环 |
| `Enter` | 激活链接/按钮；在搜索输入框提交到 `/search?q=…` |
| `Escape` | 关闭搜索浮层并还原焦点；未来沉浸模式退出 |
| `Ctrl+K` / `⌘+K` | 任意页面打开搜索浮层 |
| 单键快捷键 | 不绑定；避免与输入、读屏与浏览器快捷键冲突 |

- **独立快捷键帮助页评估（IA §11.3 遗留 6）**：不新增独立页面或导航入口。`/about` 的「键盘与导航」区作为唯一权威表，搜索浮层底部展示当前上下文键位，以控制导航层级。后续如新增沉浸/三维专属快捷键，先在 `/about` 更新再在对应场景内提示。
- **降级**：`prefers-reduced-motion` 下滚动与过渡降至即时（`--dur-instant`、动效距离归零）、按钮位移取消、加载环停下、揭示元素直接可见且无视差；`prefers-reduced-transparency` 下玻璃变量回退为不透明纸/墨并把模糊设为 0px。Task 2.6 另有 `lite` 档（粗指针或 <900px）关闭 rAF/视差，详见 [`SCROLL_AND_MOTION_SYSTEM.md`](./SCROLL_AND_MOTION_SYSTEM.md)。

## 7. 实现对照

| 规范项 | 实现文件 | 覆盖测试 | 当前消费者 |
| --- | --- | --- | --- |
| Button / ButtonLink / ButtonAnchor | `shared/components/Button.tsx` | `components.test.tsx`、`shell.test.tsx`、`errorBoundary.test.tsx` | 错误边界、错误页、Atlas、Roam、Chronicle、Museum、Admin、System 页面 |
| IconButton | `shared/components/IconButton.tsx` | `components.test.tsx`、`shell.test.tsx` | MobileTopBar、SearchOverlay |
| Kbd | `shared/components/Kbd.tsx` | `components.test.tsx`、`shell.test.tsx` | ContextBar、SearchOverlay、AboutPage |
| ContextBreadcrumb | `shared/components/ContextBreadcrumb.tsx` | `components.test.tsx` | ContextBar |
| ModuleTabs | `shared/components/ModuleTabs.tsx` | `components.test.tsx`、`shell.test.tsx` | MuseumTabs → 四个展馆分区 |
| SceneDock | `shared/components/SceneDock.tsx` | `components.test.tsx`、`shell.test.tsx` | AtlasHomePage |
| PageFrame | `shared/components/PageFrame.tsx` | 页面级 `shell.test.tsx` / `search.test.tsx` | About、Auth、Me、Search、Sources、RoutePlaceholder、MusicComingSoon |
| 移动返回入口 | `features/shell/MobileBars.tsx` | `components.test.tsx` | 所有非世界首页的移动页面 |
| 搜索浮层 | `features/shell/SearchOverlay.tsx` | `search.test.tsx`、`shell.test.tsx` | AppShell 全局 |
| 滚动进度条 | `features/shell/ContextBar.tsx` | `motionSystem.test.tsx`、`motion.spec.ts` | ContextBar（桌面） |
| 路由视图与滚动复位 | `app/AppShell.tsx` | `shell.test.tsx`、`motionSystem.test.tsx`、`motion.spec.ts` | 所有公众路由 |

## 8. 验收清单

- [x] 导航五层结构与桌面/移动对应关系已定义并落地。
- [x] WorldRail 激活三重视觉编码、hover/focus tooltip、底部工具与 P2 入口隐藏保持不变。
- [x] ContextBreadcrumb 支持 ≤4 级完整显示与 >4 级中间折叠/展开。
- [x] 移动端顶栏在子页面提供返回当前世界首页的入口，底栏保持 5 项与安全区。
- [x] ModuleTabs 限制最多 5 项，支持序号、徽标、禁用态、激活态与移动横向滚动。
- [x] SceneDock 组件化并保留分组语义、待接入状态与来源链接。
- [x] Button / ButtonLink / ButtonAnchor / IconButton / Kbd 组件化，旧 `.btn` 全局类清零并被现有页面采用。
- [x] PageFrame 统一 7 个编辑式/工具页面的外层布局。
- [x] 状态矩阵、无障碍、键盘映射、降级策略与快捷键帮助页决策已记录。
- [x] 新组件全部通过 Token 规范检查、类型检查、Lint 与单元测试。

## 9. 已知限制与交接

1. **桌面轨折叠**：当前以 900px 壳层切换替代手动折叠；后续材质/动效深化不得新增覆盖内容的悬浮折叠按钮，除非同步更新本规范与无障碍验收。
2. **移动端深层面包屑**：当前路由最大深度 2，顶栏只显示当前页 + 返回；接入城市详情/展馆作品等 ≥3 级路径时，按第 2.3 节契约扩展为后两级。
3. **通用表单控件**：待首个真实表单任务实现，规则见第 4.7 节；当前登录/注册继续保持无输入框的诚实空态。
4. **ReturnChip / ImmersiveExit**：契约已定义；Task 2.8 已由 M04 `real-immersive` 与 M07 `virtual-space-overlay` 按焦点陷阱 / Esc·退出同动作 / 滚动锁定 / 焦点归还契约接入，仍不新增常驻空组件。
5. **Liquid Glass 与动效编排**：Task 2.4 已在结构与语义不变的前提下完成玻璃控制层材质深化，外观参数以 [`LIQUID_GLASS_MATERIAL.md`](./LIQUID_GLASS_MATERIAL.md) 与 `tokens.css` 为准；Task 2.6 已完成滚动阻尼、揭示、视差与路由进入编排并在 reduced-motion 下关闭（用户 2026-12-23 回复「继续2.7」验收通过），覆盖搜索浮层、按钮、SceneDock 的 reduced-motion 行为，指针高光保持事件驱动而非自动循环动画；Task 2.7 三维地球控件与 SceneDock 首屏共存已验收（已完成）；Task 2.8 已交付 MUSEUM 沉浸层 focus mode 与 3D 热点，未改变导航结构、按钮语义与焦点顺序，详见 [`SCROLL_AND_MOTION_SYSTEM.md`](./SCROLL_AND_MOTION_SYSTEM.md)、[`ATLAS_GLOBE_PROTOTYPE.md`](./ATLAS_GLOBE_PROTOTYPE.md) 与 [`MUSEUM_IMMERSIVE_PROTOTYPE.md`](./MUSEUM_IMMERSIVE_PROTOTYPE.md)。
6. **视觉证据**：`docs/evidence/task-2.3/component-specimen.html` 与截图基于实际 Token 渲染，作为本任务状态的视觉对照；不替代 E2E 与单元测试。
