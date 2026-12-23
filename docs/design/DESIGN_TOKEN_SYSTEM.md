# ATLAS Design Token System — 活态矿物图集

> 版本：v0.1.5（Task 2.2 交付；Task 2.4 材质校准；Task 2.5 光场 Token；Task 2.6 动效编排 Token；Task 2.7 地球底图与叠加 Token；Task 2.8 MUSEUM 展馆舞台/图版/导览 Token）\
> 更新日期：2026-12-23\
> 所属任务：Task 2.2 色彩、字体、间距和材质设计 Token 建立\
> 上游依据：[`BRAND_VISUAL_DIRECTION.md`](BRAND_VISUAL_DIRECTION.md)、[`MODULE_VISUAL_BASELINE.md`](MODULE_VISUAL_BASELINE.md)、[`MOODBOARD.md`](MOODBOARD.md)\
> 单一事实来源：[`frontend/src/styles/tokens.css`](../../frontend/src/styles/tokens.css)\
> 自动校验：[`frontend/src/tests/design-tokens.test.ts`](../../frontend/src/tests/design-tokens.test.ts)

---

## 0. 一页结论

1. **唯一入口**：全部 Design Token 集中在 `frontend/src/styles/tokens.css`，共 **493 个唯一 CSS 自定义属性**（Task 2.4 新增 15 个玻璃光学/阴影 Token；Task 2.5 新增 10 个光场调色/遮罩/降级 Token；Task 2.6 新增 12 个动效编排 Token；Task 2.7 新增 13 个地球底图与叠加 Token；Task 2.8 新增 30 个 MUSEUM 展馆舞台/图版/导览 Token），按 8 层组织：原始色阶 → 语义色 → 材质/场景 → 排版 → 间距/布局 → 形状 → 阴影 → 动效。
2. **视觉公式落地**：沿用 Task 2.1「**经纬 × 地层 × 纸页**」与「**空间是舞台，纸张是阅览室，玻璃是控制层**」。暖纸与深墨承担 60% 主表面，矿物绿/赭石/陶土/石板蓝承担世界强调与语义，玻璃仅限控制层。
3. **修复两处遗留对比度问题**：
   - `--text-muted`：`#6b756f`（4.23:1）→ **`#5f6a64`**（在 `paper-50` 上 **4.99:1**）；
   - 赭石文字：`--ochre-600`（4.15:1）不再用于小号文字，语义文字改用 **`--ochre-700 #855b2c`**（在 `paper-50` 上 **5.28:1**）；
   - `--focus` 环改用 `--ochre-600 #9a6a34`（对 `paper-50` 4.15:1，非文字控件 ≥3:1），深底焦点环 `--focus-on-dark` 使用 `--ochre-300 #e3c69c`（11.67:1）。
4. **对比度全量复测**：正文、弱化文字、7 类状态 Chip（含半透明合成背景）、深色舞台 7 级文字、玻璃/深色玻璃合成背景、焦点环、8 色数据可视化浅/深色板全部通过自动化断言（WCAG 2.2 AA）。
5. **硬编码清零**：`tokens.css` 之外的 27 个 CSS 文件中，**原始颜色、原始字号/字重/行高/字距、原始 margin/padding/gap、原始圆角、原始阴影颜色、原始模糊与动效时长字面量全部清零**（圆角允许 `0`、`inherit` 与 `var(--radius-*)`）；TSX 文件无 `#hex`/`rgba()` 原始色，内联布局样式已抽为 CSS Module 类或 Token 变量。
6. **字体策略**：系统字体优先 + OFL 1.1 开源回退（Noto Serif SC / Source Han Serif SC / Cascadia Code / JetBrains Mono），**不请求任何第三方 CDN、不打包未授权字体**；未来若自托管子集，必须保留 OFL 许可与来源记录。
7. **降级策略**：`prefers-reduced-transparency: reduce` 将玻璃降级为不透明纸/墨并令 `--glass-blur: 0px`、`--glass-saturate: 100%`；`prefers-reduced-motion: reduce` 使用 `--dur-instant` 关闭动画与过渡，并把 Task 2.6 的 `--motion-reveal-distance*`、`--motion-page-distance`、`--motion-parallax-*` 全部归零。
8. **范围边界**：本任务（Task 2.2）只交付 Token 规范与现有壳层的 Token 化，不提前实现组件库、Liquid Glass 组件（Task 2.4）、动态背景（Task 2.5）、滚动阻尼/动画系统（Task 2.6）、三维地球/展馆原型（Task 2.7/2.8）或业务功能；Task 2.4、2.5、2.6、2.7、2.8 已依次在该 Token 基线上交付，详见对应规范；Task 2.8 已交付、待用户验收。

---

## 1. 设计原则与 Token 分层

### 1.1 使用原则

- **组件只消费语义层**：页面与组件优先使用 `--surface-*`、`--text-*`、`--line-*`、`--action-*`、`--status-*`、`--type-*`、`--space-*`、`--radius-*`、`--shadow-*`、`--dur-*`，不要直接引用 hex 或原始色阶表达语义。
- **原始色阶只做原材料**：`--ink-*`、`--paper-*`、`--mineral-*`、`--ochre-*`、`--clay-*`、`--slate-*` 只在 `tokens.css` 内部被语义/材质 Token 引用；特殊插画/场景 Token 已单独命名。
- **颜色不是唯一信号**：状态必须同时使用颜色 + 文本 + 形状/圆点（`StatusChip` 已包含 `dot` 与文案）；状态 Token 是 `--status-{live,delayed,historical,demo,pending,curated,soon,on-dark}-{fg,bg,border}`。
- **玻璃是控制层材质**：同一视图最多 1–2 层玻璃；内容页保持暖纸、舞台保持深墨矿绿；不把玻璃铺满整页。
- **不可在业务 CSS 中新增字面量**：新增视觉参数先加入 `tokens.css`，再通过语义 Token 使用；测试会拒绝 `tokens.css` 之外的原始颜色、字号、间距、圆角、时长、缓动与模糊字面量。

### 1.2 八层结构

| 层级 | 内容 | 代表 Token |
| --- | --- | --- |
| 1. Primitives | 原始色阶、透明度梯度、数据可视化色板 | `--ink-*`、`--paper-*`、`--mineral-*`、`--ochre-*`、`--clay-*`、`--slate-*`、`--ink-a*`、`--paper-a*`、`--white-a*`、`--viz-*` |
| 2. Semantic | 表面、文字、线、动作、状态、焦点、世界主题 | `--surface-*`、`--text-*`、`--line-*`、`--action-*`、`--status-*`、`--focus*`、`--world-*` |
| 3. Material | 玻璃、纸感高光、舞台渐变、展馆门区、轨道壳、插画渐变、展馆舞台 | `--glass*`、`--atlas-*`、`--globe-*`、`--museum-stage-*`、`--museum-art-*`、`--museum-guide-*`、`--music-*`、`--gate-*`、`--rail-*`、`--admin-*` |
| 4. Typography | 字体栈、字重、静态字号、流式字号、行高、字距、行宽 | `--font-*`、`--weight-*`、`--type-*`、`--leading-*`、`--tracking-*`、`--measure-*` |
| 5. Spacing | 4px 网格 + 2px 半步阶梯、壳层与内容几何 | `--space-*`、`--rail-width`、`--topbar-height`、`--content-*`、`--page-gutter`、`--section-gap-*` |
| 6. Shape | 圆角与控件几何 | `--radius-*`、`--border-hairline`、`--control-height-*`、`--touch-target` |
| 7. Elevation | 阴影与焦点环 | `--shadow-soft`、`--shadow-panel`、`--shadow-dock`、`--shadow-card*`、`--shadow-rail-active`、`--shadow-field-focus`、`--shadow-focus-ring` |
| 8. Motion | 动效基础时长与缓动 + Task 2.6 滚动/揭示/视差编排 Token + Task 2.7 地球场景 Token + Task 2.8 展馆舞台/图版/导览 Token | `--dur-*`、`--ease-*`、`--motion-*`、`--globe-map-*`、`--museum-*` |

---

## 2. 色彩系统

### 2.1 原始色阶

| 家族 | 色阶与 Hex | 角色 |
| --- | --- | --- |
| Ink（深墨） | 950 `#081112` / 900 `#0c1718` / 800 `#132324` / 700 `#1b3131` / 600 `#2a4442` / 500 `#3c5854` / 400 `#46524e` / 300 `#5f6a64` | 深色舞台、主要文字、次级/弱化文字 |
| Paper（暖纸） | 25 `#fbf9f4` / 50 `#f5f1e8` / 75 `#f1ecdf` / 100 `#eee8db` / 200 `#e2d9c7` / 300 `#d0c4ae` | 内容页画布、卡片、边框、深底文字 |
| Mineral（矿绿） | 800 `#163b37` / 700 `#1f4945` / 600 `#28605a` / 500 `#2f6b64` / 400 `#5b9088` / 300 `#8db2aa` / 200 `#b6d2cc` / 100 `#dbe8e4` | ATLAS 主世界、实时状态、数据色 |
| Ochre（赭石） | 800 `#6f4a24` / 700 `#855b2c` / 600 `#9a6a34` / 500 `#bb8649` / 400 `#d0a26b` / 300 `#e3c69c` / 200 `#ecd8bd` / 100 `#f2e5d2` | ROAM 强调、延迟/策展状态、焦点与大标题强调 |
| Clay（陶土） | 700 `#6f3f31` / 600 `#8a4e3c` / 500 `#a7614d` / 400 `#be7c66` / 300 `#d6a696` / 200 `#e8c8bb` / 100 `#f3e3dc` | MUSEUM 强调、Demo/Coming Soon 状态 |
| Slate（石板蓝） | 700 `#34445c` / 600 `#475a75` / 500 `#5d7190` / 400 `#7789a4` / 300 `#a9b6c9` / 200 `#ced7e3` / 100 `#e4eaf1` | CHRONICLE 强调、历史状态 |

**透明度原语**：`--ink-a03…--ink-a28`（纸面叠加/边框/网格）、`--paper-a06…--paper-a86`（深色舞台层级/边框）、`--white-a22…--white-a56`（纸面/浅色材质高光）。透明度原语只允许在语义/材质 Token 中组合，用于保证层级与对比度可复算。

### 2.2 语义表面与文字

| Token | 值 | 用途 |
| --- | --- | --- |
| `--surface-canvas` | `--paper-50` | 内容页画布 |
| `--surface-raised` | `--paper-25` | 浮起纸面/输入框 |
| `--surface-sunken` | `--paper-100` | 沉入区 |
| `--surface-inverse` | `--ink-900` | 反色表面 |
| `--surface-card` | `rgba(251, 249, 244, 0.58)` | 卡片默认 |
| `--surface-card-medium` | `rgba(251, 249, 244, 0.62)` | 中等卡片 |
| `--surface-card-strong` | `rgba(251, 249, 244, 0.66)` | 强卡片/后台分区 |
| `--surface-panel` | `rgba(251, 249, 244, 0.72)` | 大面板/侧栏卡片 |
| `--surface-search-panel` | `rgba(238, 232, 219, 0.42)` | 搜索浮层底栏 |
| `--surface-control-rest / hover / active` | `white .32 / .56 / .55` | 玻璃控制层按钮/胶囊 |
| `--surface-field-subtle / hover` | `ink .05 / .10` | 表单小控件 |
| `--text` | `#172321` | 纸面正文 |
| `--text-secondary` | `--ink-400 #46524e` | 纸面次级正文 |
| `--text-muted` | `--ink-300 #5f6a64` | 纸面弱化小字（仅限 `paper-25/50/100` 与浅色玻璃） |
| `--text-on-dark` 系列 | `paper-75` / `.86` / `.76` / `.68` / `#a9bbb5` / `.62` / `.56` / `.42` | 深色舞台层级：主文/强/次/柔/指定浅青/安静/弱/装饰幽灵 |
| `--text-illustration` | `rgba(23, 35, 33, 0.055)` | 空态水印插画 |

**深底文字规则**：小号文字最低使用 `--text-on-dark-faint`（0.56，实测 4.83–5.61，达 AA）；`--text-on-dark-ghost`（0.42，3.36–3.64）仅用于装饰编号/水印/非正文，不得承载说明文字。

### 2.3 世界主题 `[data-world]`

| 世界 | `--world-accent` | `--world-soft` | `--world-deep` |
| --- | --- | --- | --- |
| atlas | `--ochre-400` | `rgba(208, 162, 107, 0.14)` | `--mineral-700` |
| roam | `--ochre-500` | `rgba(187, 134, 73, 0.13)` | `--ochre-800` |
| museum | `--clay-500` | `rgba(167, 97, 77, 0.12)` | `--clay-700` |
| chronicle | `--slate-500` | `rgba(93, 113, 144, 0.13)` | `--slate-700` |
| system | `--mineral-500` | `rgba(47, 107, 100, 0.1)` | `--mineral-700` |
| admin | `--mineral-300` | `rgba(141, 178, 170, 0.12)` | `--ink-800` |

默认 `:root` 回退为 `--world-accent: --ochre-500`、`--world-soft: rgba(187, 134, 73, 0.12)`、`--world-deep: --mineral-700`。`eyebrow` 等强调文字使用 `--world-deep`，全部深色 deep 值在 `paper-50` 上对比度 ≥7.6:1。

### 2.4 状态语义

状态色采用「前景色 + 浅色背景 + 低透明边框」三元组，组件必须同时渲染文本和圆点/形状：

| 状态 | 前景 Token（色值） | 背景 | 边框 | 合成背景对比度（纸面） |
| --- | --- | --- | --- | --- |
| Live / 实时 | `--status-live-fg` → `--mineral-700` `#1f4945` | `rgba(47, 107, 100, 0.08)` | `rgba(31, 73, 69, 0.32)` | 7.96:1 |
| Delayed / 延迟 | `--status-delayed-fg` → `--ochre-700` `#855b2c` | `rgba(187, 134, 73, 0.1)` | `rgba(154, 106, 52, 0.34)` | 4.81:1 |
| Historical / 历史 | `--status-historical-fg` → `--slate-600` `#475a75` | `rgba(93, 113, 144, 0.1)` | `rgba(71, 90, 117, 0.34)` | 5.53:1 |
| Demo | `--status-demo-fg` → `--clay-600` `#8a4e3c` | `rgba(167, 97, 77, 0.09)` | `rgba(138, 78, 60, 0.34)` | 5.18:1 |
| Pending / 待接入 | `--status-pending-fg` → `--text-secondary` `#46524e` | `--ink-a04` | `--line-strong` | 6.71:1 |
| Curated / 策展 | `--status-curated-fg` → `--ochre-700` `#855b2c` | 同 Delayed | 同 Delayed | 4.81:1 |
| Soon / Coming Soon | `--status-soon-fg` → `--clay-600` `#8a4e3c` | 同 Demo | 同 Demo | 5.18:1 |
| On Dark | `--status-on-dark-fg` → `--ochre-300` `#e3c69c` | `rgba(227, 198, 156, 0.08)` | `rgba(227, 198, 156, 0.35)` | 7.23:1（叠加 `music` 深底） |

兼容别名：`--status-preview-*` 指向 live；`--status-curated-*` 指向 ochre-700；`--status-soon-*` 指向 clay-600。`StatusChip.module.css` 只消费这些语义 Token。

### 2.5 动作与焦点

- 动作：`--action-primary-*`（ink-900 底 / paper-25 字）、`--action-accent-*`（ochre-300 底 / ink-950 字）、`--action-ghost-*`、`--action-on-dark-*` 均成组定义背景、前景、边框与 hover 状态。
- 焦点：`--focus: var(--ochre-600)`（`#9a6a34`，纸面 4.15:1，≥3:1 非文字要求）、`--focus-on-dark: var(--ochre-300)`（`#e3c69c`，对 `ink-950` 11.67:1）；焦点环宽度 `--focus-ring-width: 2px`、偏移 `--focus-ring-offset: 3px`。
- 选区：`--selection-bg: --ochre-300`、`--selection-fg: --ink-950`。

### 2.6 数据可视化色板（8 色分类 + 7 级连续/发散）

数据图层不使用装饰性的浅矿绿/浅赭石作为前景文本色，而使用独立高对比度数据色板：

| # | 浅底 `--viz-light-*` | 对 `paper-50` 对比度 | 深底 `--viz-dark-*` | 对 `ink-950` 对比度 |
| --- | --- | --- | --- | --- |
| 1 | `#2f6b64` | 5.47:1 | `#68b3a8` | 7.83:1 |
| 2 | `#9a6a34` | 4.15:1 | `#d8a564` | 8.63:1 |
| 3 | `#475a75` | 6.24:1 | `#91a8cb` | 7.88:1 |
| 4 | `#8a4e3c` | 5.76:1 | `#d99580` | 7.79:1 |
| 5 | `#4f7040` | 5.00:1 | `#a8c58d` | 10.04:1 |
| 6 | `#725287` | 5.69:1 | `#c0a5d1` | 8.68:1 |
| 7 | `#8a6a1f` | 4.48:1 | `#e0c166` | 10.91:1 |
| 8 | `#2f6b7c` | 5.30:1 | `#85bccb` | 9.15:1 |

- 分类色板满足图形/标记 ≥3:1；浅底 min 4.15（第 2 色）、深底 min 7.79，且色相拉开花青/赭/蓝/陶土/苔绿/紫/金/青，后续图表需配合图例与纹理/形状，不仅靠颜色区分。
- 连续色阶 `--viz-seq-1…7`：`#dbe8e4 → #b6d2cc → #8db2aa → #5b9088 → #2f6b64 → #1f4945 → #163b37`。
- 发散色阶 `--viz-div-neg-3…--viz-div-pos-3`：陶土端 `#8a4e3c → #be7c66 → #e8c8bb`，中点 `--viz-div-mid #fbf9f4`，矿绿端 `#b6d2cc → #5b9088 → #1f4945`。

---

## 3. 字体与排版系统

### 3.1 字体家族与授权策略

| Token | 字体栈（系统优先 + 回退） | 角色与授权 |
| --- | --- | --- |
| `--font-serif` | `"Noto Serif SC", "Source Han Serif SC", "STZhongsong", "Songti SC", "SimSun", Georgia, "Times New Roman", serif` | 世界级/页面级标题、展馆标题；Noto Serif SC 与 Source Han Serif SC 为 SIL OFL 1.1 开源字体，其余为系统字体 |
| `--font-sans` | `"Segoe UI Variable Text", "Segoe UI", "Microsoft YaHei UI", "Microsoft YaHei", "PingFang SC", "Hiragino Sans GB", system-ui, -apple-system, sans-serif` | 正文、UI 控件；系统 UI 字体仅在用户设备本地渲染，不随项目再分发 |
| `--font-mono` | `"Cascadia Code", "SFMono-Regular", "JetBrains Mono", Consolas, "Liberation Mono", monospace` | 索引标签、路由编号、数据标注；Cascadia Code 与 JetBrains Mono 为 SIL OFL 1.1，其余为系统字体 |

**加载政策**：

- 当前不自托管字体二进制、不写 `@font-face`、不请求第三方 CDN（测试断言所有 CSS 不含 `@import` 与 `http(s)://`）。
- 若后续为跨平台一致性需要自托管，优先选择 **Noto Serif SC（OFL 1.1）** 与 **JetBrains Mono（OFL 1.1）** 的 woff2 子集，并通过 `@font-face` + `font-display: swap` 本地托管，保留许可文件与来源登记；不得使用未授权商业字体或第三方私有 CDN。
- 字体度量以系统字体为基线；`font-feature-settings` 预留 `--font-feature-tabular: "tnum" 1, "lnum" 1` 供数据表格使用。

### 3.2 字重、字号、行高与字距

- **字重**：`--weight-regular: 400`、`--weight-medium: 500`、`--weight-semibold: 600`、`--weight-bold: 700`、`--weight-extrabold: 800`。壳层主要使用 600/700。
- **静态字号**：
  - `--type-4xs .56rem`、`--type-3xs .62rem`、`--type-2xs .68rem`、`--type-xs .72rem`、`--type-sm .8rem`、`--type-ui .875rem`、`--type-body-sm .94rem`、`--type-body 1rem`、`--type-body-lg 1.125rem`、`--type-h4 1.3rem`、`--type-h3 1.5rem`。
- **流式字号**：
  - `--type-lede clamp(.96rem, 1.2vw, 1.06rem)`、`--type-h2 clamp(1.45rem, 2.4vw, 2rem)`、`--type-h2-wide clamp(1.8rem, 4vw, 2.6rem)`；
  - `--type-h1-compact`、`--type-h1-editorial`、`--type-h1`、`--type-h1-wide`、`--type-hero`、`--type-hero-compact`、`--type-hero-compact-sm`、`--type-display`、`--type-error-code`、`--type-watermark`、`--type-watermark-xl`。
- **行高**：`--leading-watermark .88 / none 1 / tight 1.08 / title 1.2 / heading 1.35 / ui 1.5 / copy 1.65 / body 1.7 / relaxed 1.8 / loose 1.9`。正文保持 1.7–1.9，标题 1.08–1.35。
- **字距**：`--tracking-display -.035em / tight -.015em / normal 0 / ui .03em / label .08em / wide .12em / widest .16em / brand .24em`。
- **行宽**：`--measure-prose 68ch`、`--measure-lede 60ch`、`--measure-title 18em`。

迁移时将原有 54 个散落字号归并为 25 个字号 Token，误差控制在约 ±0.04rem（个别标题 0.1rem）内；不改变页面层级，只消除任意数值。

---

## 4. 间距与布局系统

### 4.1 4px 网格 + 2px 半步

`--space-0` 到 `--space-32` 覆盖 0–128px，其中 `--space-1 = 4px`、`--space-4 = 16px`、`--space-6 = 24px`、`--space-8 = 32px`、`--space-12 = 48px`、`--space-16 = 64px`、`--space-24 = 96px`、`--space-32 = 128px`；半步 `--space-0-5 = 2px`、`--space-1-5 = 6px` 等用于紧凑标签与微调。奇数 px（3/5/7/9/11/13）已就近归并到偶数网格（误差 ≤1px）。

### 4.2 壳层与版式几何

| Token | 值 | 用途 |
| --- | --- | --- |
| `--rail-width` | `78px`（`<900px` 为 `0px`） | 桌面 WorldRail 宽度 |
| `--topbar-height` | `64px` | 桌面 ContextBar 高度 |
| `--mobile-top-height` / `--mobile-bar-height` | `56px` / `68px` | 移动端顶栏/底栏 |
| `--content-max` / `--content-wide` / `--content-medium` | `1280px` / `1480px` / `1120px` | 内容/宽屏/错误页容器 |
| `--content-form` / `--content-reading` / `--content-narrow` | `680px` / `720px` / `560px` | 表单/阅读/窄列 |
| `--page-gutter` | `clamp(20px, 4.2vw, 64px)` | 页面水平留白 |
| `--section-gap-sm/md/lg` | `clamp(22px, 3vw, 32px)` / `clamp(24px, 3vw, 34px)` / `clamp(28px, 4vw, 44px)` | 区块间距 |
| `--touch-target` | `44px` | 触控最小目标 |

---

## 5. 形状、阴影与玻璃材质

### 5.1 圆角与控件几何

`--radius-3xs: 2px`、`--radius-2xs: 4px`、`--radius-xs: 8px`、`--radius-sm: 12px`、`--radius-md: 18px`、`--radius-lg: 28px`、`--radius-xl: 36px`、`--radius-pill: 999px`、`--radius-round: 50%`。控制几何：`--border-hairline: 1px`、`--control-height-sm: 36px`、`--control-height-md: 44px`、`--touch-target: 44px`。拒绝把所有卡片做成胶囊/全圆角。

### 5.2 阴影

| Token | 值 | 用途 |
| --- | --- | --- |
| `--shadow-soft` | `0 18px 45px rgba(8,17,18,.12)` | 一般卡片 |
| `--shadow-panel` | `0 28px 80px rgba(4,10,11,.35)` | 浮层/搜索/侧栏 |
| `--shadow-dock` | `0 14px 40px rgba(2,9,10,.34)` | 场景 Dock |
| `--shadow-card` | `0 12px 32px rgba(8,17,18,.05)` | 系统页卡片 |
| `--shadow-card-hover` | `0 10px 26px rgba(8,17,18,.05)` | 卡片 hover |
| `--shadow-rail-active` | `0 8px 22px rgba(0,0,0,.28)` | WorldRail 激活项 |
| `--shadow-field-focus` | `inset 0 -2px 0 var(--world-accent)` | 搜索输入聚焦下划线 |
| `--shadow-focus-ring` | `0 0 0 4px var(--world-soft)` | 搜索触发器聚焦 |
| `--shadow-card-focus` | `0 0 0 2px var(--world-soft), 0 10px 26px rgba(8,17,18,.05)` | 系统搜索卡片聚焦 |

### 5.3 液态玻璃（仅控制层）

> Task 2.4 校准：浅色玻璃 alpha 由 `0.72` 提升至 `0.82`，保证叠在 `ink-950` 最坏深底时 `--text-secondary` 仍达 AA（4.97:1）；`--text-muted` 在深底玻璃上不达 AA，禁止用于玻璃正文。完整材质规范见 [`LIQUID_GLASS_MATERIAL.md`](./LIQUID_GLASS_MATERIAL.md)。

| Token | 值 |
| --- | --- |
| `--glass` | `rgba(247, 243, 234, 0.82)` |
| `--glass-strong` | `rgba(248, 245, 238, 0.9)` |
| `--glass-border` | `rgba(255, 255, 255, 0.46)` |
| `--glass-dark` | `rgba(10, 22, 23, 0.62)`（仅深色沉浸舞台） |
| `--glass-dark-border` | `rgba(241, 236, 223, 0.16)` |
| `--glass-blur` / `--glass-saturate` | `18px` / `138%` |
| `--glass-sheen-light` / `--glass-sheen-dark` | 顶/底静态高光渐变 |
| `--glass-refraction-light` / `--glass-refraction-dark` | 112° 静态折射带 |
| `--glass-pointer-light` / `--glass-pointer-dark` | `rgba(255, 255, 255, 0.36)` / `rgba(227, 198, 156, 0.2)` |
| `--glass-pointer-size` / `--glass-pointer-stop` | `240px` / `72%` |
| `--glass-spot-x` / `--glass-spot-y` / `--glass-spot-opacity` | `50%` / `0%` / `0`（运行时默认值） |
| `--glass-inner-light` / `--glass-inner-dark` | 1px 内高光 + 底缘内阴影 |
| `--shadow-glass-bar` / `--shadow-glass-bar-top` | `0 10px 28px rgba(8, 17, 18, 0.08)` / `0 -10px 28px …` |
| `--scrim-search` | `rgba(6, 14, 15, 0.56)` |

**降级**：`@media (prefers-reduced-transparency: reduce)` 将 `--glass` → `--paper-50`、`--glass-strong` → `--paper-25`、`--glass-dark` → `--ink-900`、`--glass-border` → `--line`、`--glass-dark-border` → `--line-on-dark`，并把 `--glass-blur: 0px`、`--glass-saturate: 100%`、`--glass-spot-opacity: 0`；`@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px)))` 在首屏前把玻璃元素降级为不透明纸/墨。`global.css` 的 `.glassSurface` 仅在支持 `backdrop-filter` 时启用 blur/saturate，且在减少透明度下关闭模糊与光学伪层。

### 5.4 场景材质与插画渐变

| 场景 | Token | 说明 |
| --- | --- | --- |
| ATLAS 舞台 | `--atlas-stage-bg`、`--atlas-grid-dot`、`--atlas-orbit-mask`、`--atlas-orbit-border`、`--atlas-orbit-shadow`、`--atlas-horizon-rule` | 深墨矿绿径向/线性叠加，点阵、轨道环、地平线细线 |
| 地球预览 | `--globe-glow`、`--globe-glow-blur`、`--globe-stop-1…4`、`--globe-shadow`、`--globe-highlight`、`--globe-night` | 径向球体、夜面、高光、外发光；SVG 内通过 CSS 变量引用 |
| MUSIC 舞台 | `--music-stage-bg`、`--music-grid-dot`、`--music-orbit-mask`、`--music-orbit-border`、`--music-orbit-shadow`、`--music-disc-1…3` | 深矿绿舞台 + 赭石光晕 + 唱片插画 |
| MUSEUM 门区 | `--museum-page-glow`、`--gate-real-bg`、`--gate-virtual-bg/border`、`--gate-film-bg`、`--gate-music-bg/border` | 真实=暖纸、虚拟=深墨、影视=胶片纸、音乐=陶土纸 |
| 壳层 Chrome | `--rail-bg/border/divider/separator`、`--rail-item-bg`、`--rail-item-active-bg`、`--admin-shell-bg`、`--admin-border` | 深色导航轨与后台侧栏 |
| 纸感与反馈 | `--paper-art-panel-bg`、`--sheen-soft/subtle/medium/strong`、`--empty-panel-bg`、`--skeleton-shimmer`、`--error-page-glow` | 高光叠层、空态面板、骨架屏、错误页 |
| 品牌字标 | `BrandMark.module.css` 直接组合 `--ochre-300`、`--mineral-700`、`--paper-50`、`--ink-900`、`--text-on-dark` | 不再使用内联样式与原始 hex |

### 5.5 光场动态背景（Task 2.5，仅 ATLAS 首页舞台底层）

> Task 2.5 新增 10 个 `--light-field-*` Token（Task 2.5 完成时总 Token 438；Task 2.6 后为 450；Task 2.7 后为 463；Task 2.8 后为 493）；完整 Shader、交互、可读性与降级规范见 [`DYNAMIC_BACKGROUND_AND_LIGHT_FIELD.md`](./DYNAMIC_BACKGROUND_AND_LIGHT_FIELD.md)。光场不是 `.glassSurface`，不新增 `backdrop-filter` 模糊层。

| Token | 值 | 用途 |
| --- | --- | --- |
| `--light-field-ink` | `#081112` | Shader 底色（与 `ink-950` 同值） |
| `--light-field-cool` | `#2f6b64` | 左下冷矿绿光斑 |
| `--light-field-warm` | `#d0a26b` | 右上暖赭石光斑 |
| `--light-field-strata` | `#e3c69c` | 细矿层线 |
| `--light-field-opacity` | `0.82` | canvas / 静态降级层 opacity |
| `--light-field-veil-strong` | `rgba(8, 17, 18, 0.88)` | 遮罩强区（90°，顶部/文字密集区） |
| `--light-field-veil-mid` | `rgba(8, 17, 18, 0.78)` | 遮罩过渡区（46%） |
| `--light-field-veil-soft` | `rgba(8, 17, 18, 0.72)` | 遮罩弱区（底部/光场露出区） |
| `--light-field-veil-mobile` | `rgba(8, 17, 18, 0.8)` | ≤899px 移动端遮罩 |
| `--light-field-fallback-bg` | 两层径向渐变 | 静态降级背景（无 WebGL / reduced-motion / reduced-transparency / shader-error / context-lost） |

运行时遥测变量（非设计 Token，`design-tokens.test.ts` 白名单）：`--light-pointer-x`、`--light-pointer-y`、`--light-pointer-speed`、`--light-scroll`、`--light-input`；输入/滚动/指针信号同时写 DOM 属性 `data-light-signal="idle|pointer|scroll|input"`，每 100ms 最多更新一次。

---

## 6. 动效基础 Token

| Token | 值 | 说明 |
| --- | --- | --- |
| `--dur-instant` | `0.001ms` | reduced-motion 降级时长 |
| `--dur-fast` | `160ms` | hover/焦点/按钮反馈 |
| `--dur-medium` | `300ms` | 卡片/倾斜预览过渡 |
| `--dur-slow` | `560ms` | 大布局过渡预留 |
| `--dur-shimmer` | `1.6s` | 骨架屏 shimmer |
| `--ease-out` | `cubic-bezier(0.22, 0.61, 0.36, 1)` | 默认减速曲线 |
| `--ease-spring` | `cubic-bezier(0.2, 0.8, 0.2, 1)` | 弹性/回弹曲线预留 |
| `--ease-linear` | `linear` | 循环 shimmer |

基础时长/缓动之上，Task 2.6 新增 12 个动效编排 Token，覆盖揭示、路由进入与视差；完整契约见 [`SCROLL_AND_MOTION_SYSTEM.md`](./SCROLL_AND_MOTION_SYSTEM.md)。

### 6.1 动效编排 Token（Task 2.6，+12）

| Token | 值 | 说明 |
| --- | --- | --- |
| `--dur-reveal` | `480ms` | `[data-reveal]` 揭示动画时长 |
| `--dur-page` | `280ms` | `[data-route-view]` 路由进入时长 |
| `--ease-reveal` | `cubic-bezier(0.16, 1, 0.3, 1)` | 揭示与路由进入共用缓动 |
| `--motion-reveal-distance` | `14px` | full 模式揭示位移 |
| `--motion-reveal-distance-lite` | `8px` | lite 模式揭示位移 |
| `--motion-reveal-stagger` | `60ms` | `data-reveal-order="1..5"` 错峰步长 |
| `--motion-page-distance` | `10px` | 路由进入位移 |
| `--motion-parallax-far` | `18px` | 远景装饰视差幅度（保留） |
| `--motion-parallax-near` | `10px` | 近景装饰视差幅度 |
| `--motion-parallax-art` | `12px` | 展馆插画视差幅度 |
| `--motion-parallax-orbit` | `24px` | 首页舞台轨道 `::after` 视差幅度 |
| `--motion-progress-height` | `2px` | ContextBar 底部滚动进度条高度 |

`prefers-reduced-motion: reduce` 下上述时长退化为 `--dur-instant`，全部距离 Token 归零；运行时白名单新增 `--scroll-progress`、`--scroll-damped`、`--scroll-velocity`、`--parallax-progress`。Task 2.6 不新增颜色/模糊/圆角 Token。

### 6.2 地球底图与叠加 Token（Task 2.7，+13）

| Token | 值 | 说明 |
| --- | --- | --- |
| `--globe-map-water` | `#071314` | MapLibre `background` 与圆形容器底色 |
| `--globe-map-land` | `#2b4f49` | 陆地填充（`fill-opacity: 0.96`） |
| `--globe-map-land-outline` | `rgba(227, 198, 156, 0.42)` | 陆地描边（`line-width: 0.9`） |
| `--globe-map-graticule` | `rgba(241, 223, 194, 0.16)` | 30° 经纬网线 |
| `--globe-map-tropic` | `rgba(227, 198, 156, 0.28)` | 南北回归线虚线 |
| `--globe-map-axis` | `rgba(208, 162, 107, 0.52)` | 赤道与本初子午线 |
| `--globe-map-sky` | `#0b2526` | MapLibre `sky-color` |
| `--globe-map-horizon` | `#2c5f59` | `horizon-color` |
| `--globe-map-fog` | `#0a191a` | `fog-color` 与相机读数胶囊底色 |
| `--globe-map-rim` | `rgba(241, 223, 194, 0.3)` | 圆形外框、内框与读数胶囊描边 |
| `--globe-map-shadow` | `rgba(2, 10, 11, 0.7)` | 圆形容器内阴影 |
| `--globe-map-sheen` | `radial-gradient(circle at 32% 26%, rgba(241, 223, 194, 0.2), transparent 42%)` | 球面高光叠加层 |
| `--globe-map-shade` | `radial-gradient(circle at 72% 78%, rgba(2, 10, 11, 0.58), transparent 60%)` | 球面暗部叠加层 |

> Token 总数由 Task 2.6 的 450 个增至 **463 个**（+13）。`globeStyle.ts` 在运行时通过 `getComputedStyle(document.documentElement)` 读取 9 个底图色，不在 TSX/TS 硬编码颜色；`AtlasGlobe.module.css` 只消费 Token；完整约束见 [`ATLAS_GLOBE_PROTOTYPE.md`](./ATLAS_GLOBE_PROTOTYPE.md)。

### 6.3 MUSEUM 展馆舞台、图版与导览 Token（Task 2.8，+30）

| 分组 | Token | 默认（`ink-mineral`）值 | 说明 |
| --- | --- | --- | --- |
| 舞台（18） | `--museum-stage-bg` | `var(--ink-950)` → `#081112` | 展馆舞台底 |
| 舞台 | `--museum-stage-surface` | `var(--ink-900)` → `#0c1718` | 面板/卡片底 |
| 舞台 | `--museum-stage-surface-raised` | `var(--ink-800)` → `#132324` | 浮起表面 |
| 舞台 | `--museum-stage-wall` | `var(--mineral-800)` → `#163b37` | 展厅主墙面（同步给 3D 材质） |
| 舞台 | `--museum-stage-wall-alt` | `var(--mineral-700)` → `#1f4945` | 侧墙/次级墙面 |
| 舞台 | `--museum-stage-floor` | `#0a1c1d` | 展厅地面 |
| 舞台 | `--museum-stage-ceiling` | `var(--ink-800)` → `#132324` | 天花与顶部结构 |
| 舞台 | `--museum-stage-accent` | `var(--ochre-300)` → `#e3c69c` | 展馆强调/选中 |
| 舞台 | `--museum-stage-accent-soft` | `rgba(227, 198, 156, 0.14)` | 强调柔光底 |
| 舞台 | `--museum-stage-text` | `var(--paper-75)` → `#f1ecdf` | 舞台主文字 |
| 舞台 | `--museum-stage-text-secondary` | `var(--paper-a76)` | 舞台次级文字 |
| 舞台 | `--museum-stage-text-muted` | `var(--paper-a68)` | 舞台弱化文字 |
| 舞台 | `--museum-stage-border` | `var(--paper-a16)` | 分隔/描边 |
| 舞台 | `--museum-stage-border-strong` | `var(--paper-a34)` | 强描边 |
| 舞台 | `--museum-stage-frame` | `var(--ochre-500)` → `#bb8649` | 画框金棕 |
| 舞台 | `--museum-stage-focus` | `var(--ochre-300)` → `#e3c69c` | 舞台焦点环 |
| 舞台 | `--museum-stage-glow` | `rgba(208, 162, 107, 0.18)` | 顶灯暖光 |
| 舞台 | `--museum-stage-shadow` | `rgba(2, 10, 11, 0.55)` | 舞台阴影 |
| 图版（7） | `--museum-art-bg` | `var(--ink-900)` → `#0c1718` | 原创图版底色 |
| 图版 | `--museum-art-bg-alt` | `var(--ink-800)` → `#132324` | 图版次层底 |
| 图版 | `--museum-art-grid` | `var(--paper-a12)` | 图版经纬/网格线 |
| 图版 | `--museum-art-ink` | `var(--paper-200)` → `#e2d9c7` | 图版主墨线 |
| 图版 | `--museum-art-line` | `var(--paper-a34)` | 图版结构线 |
| 图版 | `--museum-art-accent` | `var(--ochre-300)` → `#e3c69c` | 图版主强调 |
| 图版 | `--museum-art-accent-2` | `var(--mineral-300)` → `#8db2aa` | 图版次强调 |
| 导览（5） | `--museum-guide-overlay-bg` | 暖纸径向 + 线性渐变（`#f7f3ea → #ede6d8`） | M04 沉浸层纸面底 |
| 导览 | `--museum-guide-panel-bg` | `rgba(245, 241, 232, 0.94)` | 导览信息面板 |
| 导览 | `--museum-guide-ink` | `var(--ink-800)` → `#132324` | 导览主文字 |
| 导览 | `--museum-guide-muted` | `var(--ink-300)` → `#5f6a64` | 导览弱化文字 |
| 导览 | `--museum-guide-rule` | `var(--ink-a14)` | 导览分隔线 |

**四主题覆盖（`data-museum-theme` 白名单，仅覆盖 30 个 Token 的默认值，不新增 Token）**：

| 主题 | bg / surface / raised | accent / text | 最低对比度 |
| --- | --- | --- | --- |
| `ink-mineral`（默认） | `#081112` / `#0c1718` / `#132324` | `#e3c69c` / `#f1ecdf` | 7.05:1（muted on raised） |
| `plaster` | `#eee8db` / `#f5f1e8` / `#fbf9f4` | `#855b2c` / `#132324` | 4.61:1（muted on bg） |
| `clay` | `#4f2a21` / `#5c3328` / `#6b3c2f` | `#e3c69c` / `#f5f1e8` | 4.70:1（muted on raised） |
| `night` | `#04090a` / `#081213` / `#0d1b1c` | `#e3c69c` / `#f5f1e8` | 7.75:1（muted on raised） |

> Token 总数由 Task 2.7 的 463 个增至 **493 个**（+30：舞台 18、图版 7、导览 5）。MUSEUM 原型不新增玻璃/模糊 Token；3D 场景墙面、地面、画框与光照色通过 `museumStagePalette.ts` 运行时读取上述 Token，不在 three 场景代码中硬编码颜色；完整约束见 [`MUSEUM_IMMERSIVE_PROTOTYPE.md`](./MUSEUM_IMMERSIVE_PROTOTYPE.md)。

---

## 7. 无障碍对比度审计（WCAG 2.2 AA）

计算方式：sRGB 相对亮度公式；半透明前景先与目标背景做 alpha 合成，半透明背景先与 `--paper-50` 或舞台底色合成后再计算。所有数值由 `frontend/src/tests/design-tokens.test.ts` 自动复算。

### 7.1 关键修复与文本

| 组合 | 对比度 | 结论 |
| --- | --- | --- |
| 旧 `--text-muted #6b756f` / `paper-50` | 4.23:1 | 不达 AA（已修复） |
| 新 `--text-muted #5f6a64` / `paper-50` | **4.99:1** | AA（≥4.5） |
| 新 `--text-muted` / `paper-25` / `paper-100` | 5.35 / 4.61 | AA |
| 新 `--text-muted` / 玻璃（`.82` 叠加 `paper-50`） | 5.08 | AA |
| 旧赭石 `--ochre-600 #9a6a34` / `paper-50` | 4.15:1 | 不作为小号文字（改为焦点环/非文字） |
| 新语义赭石 `--ochre-700 #855b2c` / `paper-50` | **5.28:1** | AA |
| `--ochre-700` / `paper-25` / `paper-100` / `ochre-100` | 5.65 / 4.87 / 4.79 | AA |
| `--text` / `--paper-50` | 14.34:1 | AAA |
| `--text-secondary` / `--paper-50` | 7.23:1 | AAA |
| `--accent-clay` / `--paper-50` | 5.76:1 | AA |
| `--accent-slate` / `--paper-50` | 6.24:1 | AA |
| `--accent-mineral` / `--paper-50` | 8.88:1 | AAA |

**使用边界**：`--text-muted` 在 `paper-200` 上 4.01:1、`--ochre-700` 在 `paper-200` 上 4.24:1，因此 `paper-200`/`ochre-200` 等较深纸面不用于小号 `--text-muted` 或赭石文字，改用 `--text-secondary` / `--text`。深色舞台上的 `--text-on-dark-faint`（0.56）在 `ink-950`/`ink-900`/ATLAS 舞台/MUSIC 舞台上分别为 5.61/5.50/5.40/4.83；`--text-on-dark-ghost`（0.42）为 3.64/3.62/3.61/3.36，仅装饰用。

### 7.2 玻璃与焦点

| 组合 | 对比度 |
| --- | --- |
| `--text` / `--glass`（`.82`）叠加 `paper-50` | 14.60:1 |
| `--text-secondary` / `--glass` 叠加 `paper-50` | 7.36:1 |
| `--text-muted` / `--glass` 叠加 `paper-50` | 5.08:1 |
| `--text` / `--glass` 叠加 `ink-950`（最坏深底） | 9.86:1 |
| `--text-secondary` / `--glass` 叠加 `ink-950` | 4.97:1 |
| `--text-muted` / `--glass` 叠加 `ink-950` | 3.43:1（不用于玻璃正文） |
| `--text-on-dark` / `--glass-dark` 叠加 `ink-950` | 15.86:1 |
| `--text-on-dark-secondary` / `--glass-dark` 叠加 `ink-950` | 9.39:1 |
| `--text-on-dark-secondary` / `--glass-dark` 叠加 `paper-50`（禁止） | 3.52:1 |
| `--focus`（`ochre-600`） / `paper-50` | 4.15:1（非文字 ≥3:1） |
| `--focus-on-dark`（`ochre-300`） / `ink-950` | 11.67:1 |

### 7.3 光场最坏情况（Task 2.5）

最坏 Shader 输出 RGB（`0.627 / 0.587 / 0.467`）以 `--light-field-opacity: 0.82` 叠 `ink-950`，再叠 90° 遮罩；最弱 `--light-field-veil-soft: 0.72` 区域下：`--text-on-dark` **7.19:1**、`--text-on-dark-strong` 8.93:1、`--text-on-dark-secondary` 7.34:1、`--text-on-dark-soft` 6.21:1、`--text-on-dark-muted` 6.76:1、`--text-on-dark-quiet` 5.44:1、`--text-on-dark-faint` **4.73:1**、`--text-on-dark-ghost` **3.34:1**；其余区域（mid 0.78 / strong 0.88 / mobile 0.80）更高。正文全部 ≥4.5:1、ghost ≥3:1，由 `design-tokens.test.ts` 自动断言。

### 7.4 MUSEUM 四主题（Task 2.8）

四主题的 5 个前景色（`--museum-stage-accent`、`--museum-stage-text`、`--museum-stage-text-secondary`、`--museum-stage-text-muted`、`--museum-guide-muted`）分别在 3 个表面（`--museum-stage-bg`、`--museum-stage-surface`、`--museum-stage-surface-raised`）上做 alpha 合成后复算，全部 ≥4.5:1：

| 主题 | 最低组合 | 最低值 | 正文 / bg |
| --- | --- | --- | --- |
| `ink-mineral` | muted / raised | 7.05:1 | 16.20:1 |
| `plaster` | muted / bg | **4.61:1** | 13.30:1 |
| `clay` | muted / raised | 4.70:1 | 11.05:1 |
| `night` | muted / raised | 7.75:1 | 17.77:1 |

> 由 `design-tokens.test.ts` 对 4 主题 × 5 前景 × 3 表面逐项断言；`tokens.css` 的 theme 块只允许 `data-museum-theme` 的 4 个白名单值。

---

## 8. 迁移与实现记录

### 8.1 统计

- CSS 文件共 **34 个**（1 个 `tokens.css` + 33 个页面/模块/全局/动效样式，包括 Task 2.5 `LightField.module.css`、Task 2.6 `motion.css` 与 Task 2.8 MUSEUM 原型样式）；TSX/TS 源文件（不含测试）72 个。
- `tokens.css` 当前共 **493 个唯一 Token 声明**（`--space-*` 42 个、`--type-*` 25 个、`--status-*` 27 个、`--viz-*` 30 个、`--globe-map-*` 13 个、`--museum-*` 30 个；Task 2.4 新增/校准玻璃光学与阴影 Token 15 个；Task 2.5 新增光场 Token 10 个；Task 2.6 新增动效编排 Token 12 个；Task 2.7 新增地球底图与叠加 Token 13 个；Task 2.8 新增 MUSEUM 舞台/图版/导览 Token 30 个）。
- 迁移前非 token CSS 有 **99 个唯一原始颜色值 / 126 次出现**；迁移后全部为 **0**。
- TSX 原始颜色全部清零（`GlobePreview`、`MusicComingSoonPage`、`MuseumOverviewPage`、`RoamPage`、`BrandMark`）；`BrandMark` 抽出 `BrandMark.module.css`；`AdminPages`、`Chronicle`、`Roam`、`MuseumOverview`、`MuseumSectionPage`、`MePage`、`RoutePlaceholder`、`SearchPage` 内联间距/字号/宽度改为 CSS Module 类或 Token；`SearchPage` 仅保留使用 Token 的 `style={{ color: 'var(--text)' }}`。

### 8.2 主要文件

| 路径 | 变更 |
| --- | --- |
| `frontend/src/styles/tokens.css` | 全量重写：8 层 Token 架构、对比度修复、数据色板、场景材质、字体/间距/圆角/阴影/动效、世界主题、reduced-transparency 降级 |
| `frontend/src/styles/global.css` | 壳层基础样式 Token 化；焦点、选区、按钮动作、玻璃、reduced-motion 与移动端 skip link 统一 |
| `frontend/src/styles/tokens.css`、`global.css`、`frontend/src/shared/hooks/useGlassSpotlight.ts`（Task 2.4） | `--glass` alpha 0.82 校准；新增 sheen/refraction/pointer/spot/inner/shadow 光学 Token；`.glassSurface` 伪元素层、dark tone、指针高光、层级预算与三层降级；完整说明见 [`LIQUID_GLASS_MATERIAL.md`](./LIQUID_GLASS_MATERIAL.md) |
| `frontend/src/styles/tokens.css`、`frontend/src/shared/light/**`、`frontend/src/shared/components/LightField.{tsx,module.css}`（Task 2.5） | 新增 `--light-field-*` 10 个光场 Token（调色、canvas opacity、90° 遮罩三档/移动端、静态降级背景）；`LightField` 仅作 ATLAS 首页舞台底层，不新增 `.glassSurface`/模糊层；完整说明见 [`DYNAMIC_BACKGROUND_AND_LIGHT_FIELD.md`](./DYNAMIC_BACKGROUND_AND_LIGHT_FIELD.md) |
| `frontend/src/styles/tokens.css`、`frontend/src/styles/motion.css`、`frontend/src/shared/motion/**`、`AppShell` / `ContextBar` / `AtlasHomePage` / `MuseumOverviewPage` / `PageIntro` / `RoutePlaceholder`（Task 2.6） | 新增 12 个动效编排 Token（Task 2.6 时总数 450）与 reduced-motion 归零；`motion.css` 提供 reveal / route / parallax / reduced 原语；运行时白名单新增 `--scroll-progress`、`--scroll-damped`、`--scroll-velocity`、`--parallax-progress`；不新增颜色/玻璃/模糊；完整说明见 [`SCROLL_AND_MOTION_SYSTEM.md`](./SCROLL_AND_MOTION_SYSTEM.md) |
| `tokens.css`、`AtlasGlobe.module.css`、`globeStyle.ts`、`AtlasHomePage.module.css`（Task 2.7） | 新增 13 个 `--globe-map-*` 地球底图与叠加 Token（总数 463）；`globeStyle.ts` 运行时读取 9 个底图色，`AtlasGlobe.module.css` 仅消费 Token；不新增玻璃/模糊 Token；完整说明见 [`ATLAS_GLOBE_PROTOTYPE.md`](./ATLAS_GLOBE_PROTOTYPE.md) |
| `tokens.css`、`frontend/src/features/museum/prototype/**`、`MuseumOverviewPage.*`、`MuseumSectionPage.*`、`AppShell.*`、`WorldRail.*`、`ContextBar.*`、`MobileBars.*`（Task 2.8） | 新增 30 个 `--museum-stage-*` / `--museum-art-*` / `--museum-guide-*` Token（总数 493）与 `[data-museum-theme]` 四主题（`ink-mineral` / `plaster` / `clay` / `night`）；`museumStagePalette.ts` 运行时读取 Token 供 Three 场景着色，`tokens.css` 之外 CSS 与 TSX 零原始颜色；不新增玻璃/模糊 Token；完整说明见 [`MUSEUM_IMMERSIVE_PROTOTYPE.md`](./MUSEUM_IMMERSIVE_PROTOTYPE.md) |
| `frontend/src/shared/components/StatusChip.module.css` | 全部状态 Chip 改为 `--status-*` 语义 Token；修复小字对比度 |
| `frontend/src/shared/styles/editorial.module.css` | 页面/卡片/图版 Token 化；新增 `.sectionBlock`、`.plainCard h3` 统一间距 |
| `frontend/src/features/{atlas,museum,shell,admin,system,roam,chronicle}/**/*.module.css` | 场景渐变、边框、阴影、圆角、动效、排版、间距全部 Token 化；各页面原始颜色清零 |
| `frontend/src/app/{AppShell,ErrorPages}.module.css` | 壳层与错误页 Token 化 |
| `frontend/src/shared/components/{BrandMark,EmptyStatePanel,PageFooter,PageIntro,PageLoading}.{tsx,module.css}` | 品牌字标抽 CSS Module；空态/页脚/页头/骨架屏 Token 化 |
| `frontend/src/features/atlas/GlobePreview.tsx`、`features/museum/{MuseumOverviewPage,MusicComingSoonPage}.tsx`、`features/roam/RoamPage.tsx` | SVG 颜色改为 CSS Token（`var(--...)`） |
| `frontend/src/features/{admin/AdminPages,chronicle/ChroniclePage,museum/MuseumSectionPage,roam/RoamPage,system/MePage,system/RoutePlaceholder,system/SearchPage}.tsx` | 移除硬编码内联样式，改用语义词 / CSS Module 类 |
| `frontend/src/tests/design-tokens.test.ts` | 新增 17 项自动化测试：Token 完整性、对比度、字体策略、降级、硬编码清零、Token 引用解析 |

### 8.3 自动门禁

`design-tokens.test.ts` 会检查：

1. Token 必需家族与关键值（含 `--text-muted #5f6a64`、`--ochre-700 #855b2c`、`--focus #9a6a34`）；
2. 所有关键组合对比度（文本、状态、深色舞台、玻璃合成、焦点、数据色板）；
3. 字体栈与无第三方 CDN（`@import` / `http(s)://`）；
4. `prefers-reduced-transparency` 与 `prefers-reduced-motion` 降级；
5. `tokens.css` 之外 CSS 不得出现原始颜色、px 间距、字号/字重/行高/字距、圆角（`var(--radius-*)` / `0` / `inherit` 例外）、阴影颜色、blur、时长与缓动字面量；
6. 所有 CSS/TSX 中引用的 `var(--*)` 必须定义（仅白名单运行时局部变量 `--tilt-x` / `--tilt-y` / `--light-pointer-x` / `--light-pointer-y` / `--light-pointer-speed` / `--light-scroll` / `--light-input` / `--scroll-progress` / `--scroll-damped` / `--scroll-velocity` / `--parallax-progress`）；TSX 不得出现 `#hex`/`rgba()` 或硬编码内联布局值；
7. **Task 2.5 新增**：`--light-field-*` 10 个 Token 完整存在；最坏 Shader RGB × opacity 0.82 × 遮罩 soft/mid/strong/mobile 下全部深色文字 ≥4.5:1、`--text-on-dark-ghost` ≥3:1；光场不引入新的原始颜色或模糊字面量。
8. **Task 2.6 新增**：12 个动效编排 Token 完整存在；`motion.css` 包含 full/lite reveal 隐藏、`atlas-reveal` 揭示、`atlas-page-enter` 路由进入、`--motion-parallax-orbit` 视差与 reduced-motion `translate: none !important` 契约；`tokens.css` 的 reduced-motion 媒体查询把动效距离 Token 归零；全量 Vitest 24 项 Design Token 测试通过；
9. **Task 2.7 新增**：13 个 `--globe-map-*` Token 完整存在，底图 9 色对比度与 `AtlasGlobe.module.css` 叠加层约束通过，`maplibre-gl` 仅由 `AtlasGlobeCanvas` 懒加载且显式绑定 worker；`design-tokens.test.ts` 扩至 25 项并全部通过。
10. **Task 2.8 新增**：30 个 `--museum-*` Token 完整存在；四主题 `data-museum-theme` 白名单内覆盖值存在，4 主题 × 5 前景 × 3 表面全部 ≥4.5:1；`VirtualPavilionPage` 懒加载、不直引 `three`/空间块通过 portal 挂载，`VirtualHall3D` 使用 `frameloop` 隐藏停帧与 `webglcontextlost` 监听；`design-tokens.test.ts` 扩至 28 项并全部通过（`MuseumPrototype` 另 12 项）。

---

## 9. 已知限制与交接

- **字体二进制未自托管**：当前依赖系统字体 + OFL 回退声明，Windows 开发机展示为系统宋体/微软雅黑/Cascadia/Consolas 等；未下载或打包字体文件，因此不涉及新增许可文件，但跨平台视觉会有差异。后续若需统一，按 3.1 的 OFL 自托管策略实施并登记许可。
- **无像素级视觉回归**：本任务通过三视口 Playwright 视觉截图、布局无横向溢出断言与人工视觉走查验证，不引入 screenshot diff 基线；Task 2.9 再做专项响应式与无障碍扫描。
- **Token 不能代替组件规范**：Task 2.3 负责导航/布局/基础交互组件；Task 2.4 负责 Liquid Glass 组件效果与性能（已完成）；Task 2.5 负责动态背景与光场交互原型（已完成，用户 2026-12-23 回复「继续2.6」验收通过）；Task 2.6 负责滚动与完整动效编排（已完成，用户 2026-12-23 回复「继续2.7」验收通过）；Task 2.7 负责三维地球原型（已完成，用户 2026-12-23 回复「继续2.8，加油」验收通过）；Task 2.8 负责 MUSEUM 沉浸式展馆原型（已交付，待用户验收）；本任务只冻结基础 Token。
- **局部运行时变量**：`GlobePreview` 的 `--tilt-x` / `--tilt-y` 是鼠标倾斜响应的运行时自定义属性，不是设计 Token，测试已白名单；Task 2.5 的 `--light-pointer-x/y/speed`、`--light-scroll`、`--light-input` 与 Task 2.6 的 `--scroll-progress`、`--scroll-damped`、`--scroll-velocity`、`--parallax-progress` 同属运行时视觉/遥测变量，测试已白名单。
- **Token 规模**：`tokens.css` 当前 493 个唯一 Token（Task 2.8 新增 30 个 MUSEUM Token；主 CSS 74.02 kB / gzip 14.35 kB）；后续若增加主题需继续复用原语并运行测试门禁；MUSEUM 四主题只通过 `[data-museum-theme]` 覆盖既有 30 个 Token，不得在组件 CSS 中另写主题色。

---

## 10. 交付校验摘要

| 校验项 | 结果 |
| --- | --- |
| TypeScript 类型检查 `tsc --noEmit` | 通过（0 error） |
| ESLint `eslint .` | 通过（0 error） |
| Vitest | **107 / 107 通过**（12 个测试文件；`design-tokens.test.ts` 28 项，含 Task 2.4 4 项玻璃可读性/降级断言、Task 2.5 2 项光场 Token/最坏可读性断言、Task 2.6 动效编排 Token/原语/reduced 契约断言、Task 2.7 地球 13 Token/对比/懒加载/worker 契约断言与 Task 2.8 MUSEUM 30 Token/四主题对比/懒加载/portal/frameloop/contextlost 契约断言；`museumPrototype.test.tsx` 12 项） |
| Playwright E2E（Edge，三视口） | **171 条：136 通过，35 跳过**（`--workers=4`；跳过项为 tablet/mobile 上仅桌面精细指针/非移动/WebGL 能力测试；含 `material.spec.ts` 15 条、`light-field.spec.ts` 18 条、`motion.spec.ts` 18 条、Task 2.7 `atlas-globe.spec.ts` 21 条与 Task 2.8 `museum-immersive.spec.ts` 33 条） |
| Vite production build | 成功（711 modules；主 CSS 74.02 kB / gzip 14.35 kB；`VirtualHall3D-*.js` 948.45 kB / gzip 250.51 kB 按需加载；`AtlasGlobeCanvas-*.js` 1,127.73 kB / gzip 316.60 kB） |
| 后端 Maven 测试 | 6 / 6 通过（后端未改动，仅回归确认） |
| 硬编码清零 | `tokens.css` 之外 33 个 CSS 零原始颜色/字号/间距/圆角/阴影颜色/模糊/时长字面量（圆角允许 `inherit`），含 `motion.css` 与 Task 2.8 MUSEUM 原型 CSS 同样通过门禁；TSX 零原始颜色；保护 CSV/名单未改动 |

---

## 11. 相关文档

- [`BRAND_VISUAL_DIRECTION.md`](BRAND_VISUAL_DIRECTION.md)：方向、色彩/字体/材质/版式基准与反模式
- [`MOODBOARD.md`](MOODBOARD.md)：情绪板与视觉 DNA
- [`MODULE_VISUAL_BASELINE.md`](MODULE_VISUAL_BASELINE.md)：14 模块/层视觉基准
- [`LIQUID_GLASS_MATERIAL.md`](LIQUID_GLASS_MATERIAL.md)：Task 2.4 Liquid Glass 材质、可读性、层级预算与性能证据（已完成）
- [`DYNAMIC_BACKGROUND_AND_LIGHT_FIELD.md`](DYNAMIC_BACKGROUND_AND_LIGHT_FIELD.md)：Task 2.5 动态背景与光场 Shader、交互、可读性、降级与性能证据（已完成）
- [`SCROLL_AND_MOTION_SYSTEM.md`](SCROLL_AND_MOTION_SYSTEM.md)：Task 2.6 滚动阻尼、视差、揭示、路由进入与 reduced-motion 降级规范（已完成）
- [`ATLAS_GLOBE_PROTOTYPE.md`](ATLAS_GLOBE_PROTOTYPE.md)：Task 2.7 三维地球视觉与交互原型规范、13 个地球 Token、单上下文与性能降级（已完成）
- [`MUSEUM_IMMERSIVE_PROTOTYPE.md`](MUSEUM_IMMERSIVE_PROTOTYPE.md)：Task 2.8 MUSEUM 沉浸式展馆视觉原型规范、30 个展馆 Token 与四主题、M04/M07、按需 Three/R3F 空间展厅与降级（待用户验收）
- [`NAVIGATION_AND_COMPONENTS.md`](NAVIGATION_AND_COMPONENTS.md)：Task 2.3 导航、布局与基础组件规范
- [`frontend/src/styles/tokens.css`](../../frontend/src/styles/tokens.css)：Token 实现
- [`frontend/src/tests/design-tokens.test.ts`](../../frontend/src/tests/design-tokens.test.ts)：设计系统自动门禁
