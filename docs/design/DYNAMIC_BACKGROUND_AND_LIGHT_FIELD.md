# ATLAS 动态背景与光场交互原型规范

> 文档版本：v0.1.3（Task 2.5；2026-12-23 用户回复「继续2.6」验收通过；Task 2.6、Task 2.7 与 Task 2.8 边界已同步）\
> 更新日期：2026-12-23\
> 状态：已完成（用户 2026-12-23 回复「继续2.6」验收通过；Task 2.6 动效编排未修改光场；Task 2.7 新增 `suspended` 静态让位与无障碍理由优先，不创建第二套 WebGL 上下文）\
> 上游依据：[品牌视觉方向](./BRAND_VISUAL_DIRECTION.md)、[Design Token 系统](./DESIGN_TOKEN_SYSTEM.md)、[Liquid Glass 材质与组件效果规范](./LIQUID_GLASS_MATERIAL.md)、[模块视觉基准](./MODULE_VISUAL_BASELINE.md)、[导航、布局与基础组件规范](./NAVIGATION_AND_COMPONENTS.md)。\
> 实现基线：[`lightFieldShader.ts`](../../frontend/src/shared/light/lightFieldShader.ts)、[`lightFieldEngine.ts`](../../frontend/src/shared/light/lightFieldEngine.ts)、[`lightFieldBus.ts`](../../frontend/src/shared/light/lightFieldBus.ts)、[`LightField.tsx`](../../frontend/src/shared/components/LightField.tsx)、[`LightField.module.css`](../../frontend/src/shared/components/LightField.module.css)、[`AtlasHomePage.tsx`](../../frontend/src/features/atlas/AtlasHomePage.tsx)、[`SearchOverlay.tsx`](../../frontend/src/features/shell/SearchOverlay.tsx)、[`tokens.css`](../../frontend/src/styles/tokens.css)。\
> 视觉样例：[Task 2.5 光场样例板](../evidence/task-2.5/light-field-specimen.html)（截图 [`light-field-specimen-board.png`](../evidence/task-2.5/light-field-specimen-board.png)，1600×2580）。\
> 自动校验：[`lightField.test.tsx`](../../frontend/src/tests/lightField.test.tsx)、[`design-tokens.test.ts`](../../frontend/src/tests/design-tokens.test.ts)、[`light-field.spec.ts`](../../frontend/e2e/light-field.spec.ts)。\
> 性能证据：[`performance-audit.json`](../evidence/task-2.5/performance-audit.json)。

## 0. 一页结论

1. **技术路线**：采用 **WebGL1（GLSL ES 1.00）单全屏 quad 片元 Shader**，无新依赖；只绘制一张柔和矿物氛围底。不采用全屏粒子、多 pass 后处理或 WebGL2 特性，避免填充率与刷新率失控。
2. **作用范围**：光场只作用于 **ATLAS 首页 `.stage` 沉浸舞台的最底层**（`z-index: 0`），不铺到其他路由、阅读内容、表格或后台；不新增 `.glassSurface` 或 `backdrop-filter` 模糊层，首页静止玻璃层数仍为 2。
3. **调色与输出边界**：颜色全部来自 Token——ink `#081112`、cool `#2f6b64`、warm `#d0a26b`、strata `#e3c69c`；Shader 输出 clamp 到 `vec3(0.62, 0.58, 0.46)`，含半粒噪点的最坏值 `LIGHT_FIELD_WORST_CASE_RGB = [0.627, 0.587, 0.467]`。
4. **性能预算**：单 canvas；后备缓冲 **≤360,000 像素**（`LIGHT_FIELD_MAX_PIXELS`）、DPR 上限 **1.25**（`LIGHT_FIELD_MAX_DPR`）、绘制上限 **30fps**（`LIGHT_FIELD_FRAME_CAP`，间隔 33.33ms）；页面隐藏或舞台离开视口立即停止 rAF。桌面 1440×900 实测缓冲 **765×470（359,550 px）**，CSS 尺寸 1362×836。
5. **可读性**：canvas 以 `--light-field-opacity: 0.82` 叠在 `ink-950` 上，上方覆盖 90° 三层遮罩（strong 0.88 → mid 0.78 @46% → soft 0.72，≤899px 用 mobile 0.80）。在最坏光场输出 + 最弱 soft 0.72 遮罩下，正文 `--text-on-dark` 7.19:1、次级 7.34:1、最弱文字 `--text-on-dark-faint` 4.73:1（≥ AA 4.5），非正文 `--text-on-dark-ghost` 3.34:1（≥ 3:1）；由 `design-tokens.test.ts` 自动断言。
6. **交互响应**：指针移动 → 光斑视差 + 短时赭石 flare；页面滚动 → 光斑纵向相位 + 矿层漂移；`SearchOverlay` 非空输入 → 指针位置同心纹 ripple 与矿层微亮。所有响应只写本地遥测变量 `--light-pointer-x/y`、`--light-pointer-speed`、`--light-scroll`、`--light-input` 和 `data-light-signal`（每 100ms 最多更新一次），不进入业务状态。
7. **降级路径**：检测顺序 `prefers-reduced-motion` → `prefers-reduced-transparency` → `detectWebGLSupport()`；对应 `static/reduced-motion`、`static/reduced-transparency`、`static/no-webgl`。挂载失败降级 `static/shader-error`，上下文丢失降级 `static/context-lost`。所有静态路径渲染 CSS 径向渐变光场 + 遮罩，不创建 canvas，文字与交互保持完整。两个媒体查询变化时动态重算。
8. **性能实测**：生产预览在 Edge 159 headless、1440×900、RTX 4060 Laptop 环境 3 轮 × 2.4s 采样：静止 / 指针 / 搜索输入三阶段 rAF 中位 165.2 / 164.7 / 165.2 fps，实际 Shader 绘制 **27.5 / 27.5 / 29.1 draws·s⁻¹**（≤30 上限），长任务均 0；输入阶段有 3 帧 >33ms（测试脚本高频输入/清空触发的搜索浮层重排，非光场绘制）。
9. **范围边界**：本任务不实现 Task 2.6 完整动画编排、Task 2.7–2.8 三维原型与展馆、任何业务功能；不修改受保护索引与数据文件。用户 2026-12-23 回复「继续2.6」视为验收通过；Task 2.6 已交付滚动、视差与动效编排，未修改光场 Shader、帧率/像素预算与降级路径，详见 [`SCROLL_AND_MOTION_SYSTEM.md`](./SCROLL_AND_MOTION_SYSTEM.md)。

## 1. 技术选型与边界

### 1.1 路线对比

| 路线 | 视觉收益 | 性能 / 风险 | 兼容与降级 | 维护成本 | 结论 |
| --- | --- | --- | --- | --- | --- |
| **WebGL1 单 quad 片元 Shader** | 可表达低频冷暖光斑、细矿层、视差 flare 与输入 ripple，足以服务首页氛围 | 1 draw / 帧、≤360k 像素、30fps 封顶；无依赖 | WebGL 可用即启用；无 WebGL / 减少动态 / 降低透明 / 编译失败 / 上下文丢失均可静态回退 | 纯 TS 字符串 + 小引擎，无构建链与资产 | **采用** |
| 纯 CSS 渐变 + CSS 动画 | 静态氛围可做；难以做视差、flare、输入涟漪 | 低开销，但持续动画会占用合成层与大面积重绘 | 天然兼容；无需能力检测 | Token 化容易，但表达力有限 | **静态降级路径** |
| WebGL2 / 全屏粒子 / 多 pass 后处理 | 粒子、景深、折射上限更高 | 填充率与帧率压力大，低端设备风险高 | 能力依赖更强，回退面更大 | Shader 资产、renderer、更多测试面 | 不采用 |

### 1.2 明确不宣称与不做

- **不做无节制全屏粒子或高频重渲染**：没有粒子系统，没有每帧修改 DOM 的动画；唯一高频动作是受限帧率的单次 `drawArrays`。
- **不遮挡、不改写内容**：光场层 `aria-hidden="true"`、`pointer-events: none`、`contain: layout paint`，不进入焦点顺序，不拦截点击与文本选择。
- **不新增玻璃/模糊层**：光场不是 `.glassSurface`，不叠加新的 `backdrop-filter`；Task 2.4 的“任意视图 ≤2 层”继续成立。
- **不把光场当 3D 场景**：光场只做舞台氛围底；Task 2.5 时球体为静态几何预览，三维地球交互已在 Task 2.7 以独立 MapLibre 地球实现，并通过 `LightField suspended` 静态让位保持单 WebGL 上下文。
- **不把遥测当业务数据**：`data-light-signal` 与 `--light-*` 变量只是原型本地观测值，不写入存储、不上报、不驱动业务逻辑。

### 1.3 范围边界

| 属于 Task 2.5 | 不属于 Task 2.5（留待后续） |
| --- | --- |
| WebGL1 光场 Shader、引擎、输入事件总线、`LightField` 组件与遮罩；ATLAS 首页集成；`SearchOverlay` 输入脉冲；10 个光场 Token；可读性推导；单测 / E2E / 性能审计；规范与样例板 | Task 2.6 滚动阻尼、视差与完整动效编排；Task 2.7 三维地球交互；Task 2.8 展馆原型；除搜索输入脉冲外的业务交互、数据接入、认证、搜索投影、后台功能 |

## 2. Token 与 Shader 结构

### 2.1 光场 Token（单一来源 `tokens.css`）

| 类别 | Token | 值 | 用途 |
| --- | --- | --- | --- |
| 调色 | `--light-field-ink` | `#081112` | Shader 基底色（与 `ink-950` 同源） |
| 调色 | `--light-field-cool` | `#2f6b64` | 左上低频冷矿绿环境光 |
| 调色 | `--light-field-warm` | `#d0a26b` | 右上暖赭石侧光 / flare / ripple |
| 调色 | `--light-field-strata` | `#e3c69c` | 细矿层线，低对比慢漂移 |
| 强度 | `--light-field-opacity` | `0.82` | canvas / 静态光场层透明度 |
| 遮罩 | `--light-field-veil-strong` | `rgba(8, 17, 18, 0.88)` | 桌面遮罩左侧（文字起点） |
| 遮罩 | `--light-field-veil-mid` | `rgba(8, 17, 18, 0.78)` | 桌面遮罩 46% 过渡带 |
| 遮罩 | `--light-field-veil-soft` | `rgba(8, 17, 18, 0.72)` | 桌面遮罩右侧最弱边界 |
| 遮罩 | `--light-field-veil-mobile` | `rgba(8, 17, 18, 0.80)` | ≤899px 全宽遮罩 |
| 降级 | `--light-field-fallback-bg` | 两层径向渐变（暖 0.18 / 冷 0.24） | 静态光场的 CSS 氛围底 |

> Token 总数由 Task 2.4 的 428 个增至 **438 个**（+10）。`design-tokens.test.ts` 继续校验 Token 完整性、引用解析、非 token CSS 原始值清零与运行时变量白名单；白名单新增 `--light-pointer-x`、`--light-pointer-y`、`--light-pointer-speed`、`--light-scroll`、`--light-input`。

### 2.2 Shader 结构

`lightFieldShader.ts` 导出 `LIGHT_FIELD_VERTEX_SHADER` 与 `LIGHT_FIELD_FRAGMENT_SHADER`（GLSL ES 1.00，`precision mediump float`）：

1. **顶点阶段**：`a_position` 为 `[-1,-1, 1,-1, -1,1, 1,1]` 的 `TRIANGLE_STRIP`，覆盖全屏单 quad，无 MVP、无顶点动画。
2. **片元阶段**：以 `uv` / 归一化坐标 `p` 计算；时间 `t = u_time * 0.05` 驱动低频漂移；`drift` 叠加 `u_pointer * (0.12, 0.08)` 视差。
3. **双噪声域扭曲**：2 次 value noise（`noise` + `hash`）得到 `warp`，分别扭曲矿层波与冷光斑强度；无多层 FBM，控制片元成本。
4. **矿层线**：`sin((p.y + scroll + warp.y * 0.26) * 9.0 + n1 * 2.4 + t * 1.1)` 经 `smoothstep(0.76, 0.98, …)` 提取细线；`scroll = u_scroll * 0.42` 提供垂直相位。
5. **两处高斯光斑**：冷矿绿中心 `(-0.58, -0.26 + scroll*0.12) + pointer*(-0.09,-0.05)`；暖赭石中心 `(0.64, 0.32 - scroll*0.16) + pointer*(0.13,0.08)`；用 `exp(-dot(d,d)*k)` 计算，避免高对比硬边。
6. **交互项**：`flare = u_speed * smoothstep(0.85, 0.0, pointerDistance) * 0.22`；`ripple = u_input * (0.5 + 0.5*sin(pointerDistance*22 - u_time*3.2)) * smoothstep(0.9, 0.0, pointerDistance)`；两者只叠在暖色与矿层上，有明确上限。
7. **暗角与颗粒**：`color *= 1.0 - dot(centered, centered) * 0.5`；颗粒为 `(hash(gl_FragCoord.xy + floor(u_time*10.0)) - 0.5) * 0.014`，时间量化到 10Hz 台阶，避免高频闪烁。
8. **输出钳制**：`color = min(color, vec3(0.62, 0.58, 0.46)); gl_FragColor = vec4(color, 1.0);`——这是可读性证明的前置条件，不得在未重算遮罩的情况下提高。

| Uniform | 类型 | 来源 | 说明 |
| --- | --- | --- | --- |
| `u_resolution` | `vec2` | canvas 后备缓冲尺寸 | 单位换算与坐标居中 |
| `u_time` | `float` | 引擎累计秒 | 低频漂移、矿层相位、量化颗粒 |
| `u_pointer` | `vec2` | 指针事件归一化并夹紧 | 视差与交互中心 |
| `u_speed` | `float` | 指针位移速度平滑值 | flare 强度，指数衰减 |
| `u_scroll` | `float` | `scrollY / maxScroll` 平滑值 | 光斑纵向相位与矿层漂移 |
| `u_input` | `float` | 输入事件总线脉冲 | ripple 与矿层微亮 |
| `u_ink` / `u_cool` / `u_warm` / `u_strata` | `vec3` | 启动时从 `:root` 读取 Token 并转为 0–1 RGB | Shader 不硬编码调色板；解析失败则挂载返回 `null` → `shader-error` |

### 2.3 帧率、像素与运行时预算

- **缓冲计算**：`computeLightFieldBufferSize(cssW, cssH, dpr)`：`pixelScale = sqrt(360000 / (cssW * cssH))`；`scale = clamp(min(1.25, dpr, pixelScale), 0.1, …)`；宽高 `floor` 后再循环递减较大边，严格保证 `width * height <= 360000`。桌面 1440×900 实测舞台 1362×836 → 缓冲 765×470 = 359,550 px。
- **限帧**：`LIGHT_FIELD_FRAME_INTERVAL_MS = 1000 / 30 ≈ 33.33ms`；`requestAnimationFrame` 回调若距上次绘制不足 `interval - 1ms` 直接跳过，只在下一次回调重试。165Hz 屏幕上实际呈现约 27.5fps（每 6 个刷新周期绘制一次），稳定 ≤30fps。
- **上下文属性**：`alpha: false, antialias: false, depth: false, stencil: false, preserveDrawingBuffer: false, powerPreference: 'low-power'`；关闭 `DEPTH_TEST` 与 `BLEND`。
- **暂停与清理**：`visibilitychange` 隐藏时 `cancelAnimationFrame`；`IntersectionObserver` 舞台不可见时停止；`ResizeObserver` 与 `resize` 重算缓冲与滚动归一化；卸载时移除全部监听、断开 observer、停止 rAF、取消输入订阅。`webglcontextlost` 阻止默认行为、停止循环并通知 React 切到静态。

### 2.4 舞台层级集成

`AtlasHomePage.module.css` 为 `.stage` 增加 `isolation: isolate`；`LightField` 为 `position: absolute; inset: 0; z-index: 0; overflow: hidden; pointer-events: none; contain: layout paint`。其余层级保持：

| 层 | 选择器 | z-index | 说明 |
| --- | --- | --- | --- |
| 光场底 | `.field`（LightField） | 0 | canvas 或静态 CSS，+ veil |
| 舞台纹理伪层 | `.stage::before` / `.stage::after` | 1 | 既有等距圆环 / 点阵，不接收事件 |
| 内容层 | `.stageInner` | 2 | 英雄文案与球体列 |
| 角标 | `.cornerMark` | 2 | 装饰性坐标 |
| 底部场景 dock | `.dockWrap` | 3 | 深色玻璃控制层，保持 2 层玻璃预算 |

首页 facts 新增第 4 项 `Light field / 光场` → `Shader 光场原型 · 可静态降级`；`.facts` 由 `auto-fit` 改为 2×2 网格，使四项信息在桌面与移动端都成对排布、不留孤立尾项。

## 3. 可读性验证（WCAG 2.2 AA）

### 3.1 计算口径

- 使用 sRGB 相对亮度公式；先按 `opacity 0.82` 将最坏 Shader 输出 `(0.627, 0.587, 0.467)` 合成到 `ink-950`，再按 alpha 将遮罩合成到该结果；若文字本身半透明（如 `--paper-a76`），再按文字 alpha 合成到背景后计算对比度。
- 阈值：正文 / 次级文字目标 ≥ 4.5:1（`--text-on-dark` 实测 ≥7:1）；非正文装饰性 ghost ≥ 3:1。
- `design-tokens.test.ts` 中 Task 2.5 两项断言直接读取 Token 与 `LIGHT_FIELD_WORST_CASE_RGB` 复算，不依赖目测。

### 3.2 最坏光场边界对比度

| 深色舞台 Token | soft 0.72（最弱） | mid 0.78 | strong 0.88 | mobile 0.80 | 用途 |
| --- | --- | --- | --- | --- | --- |
| `--text-on-dark` | **7.19:1** | 7.73:1 | 8.56:1 | 7.91:1 | 正文 / 标题 |
| `--text-on-dark-strong` | 8.93:1 | 9.68:1 | 10.89:1 | 9.93:1 | 强调正文 |
| `--text-on-dark-secondary` | 7.34:1 | 7.90:1 | 8.76:1 | 8.08:1 | 次级正文 |
| `--text-on-dark-soft` | 6.21:1 | 6.63:1 | 7.27:1 | 6.77:1 | 辅助说明 |
| `--text-on-dark-muted` | 6.76:1 | 7.39:1 | 8.44:1 | 7.61:1 | 弱化文字 |
| `--text-on-dark-quiet` | 5.44:1 | 5.77:1 | 6.26:1 | 5.88:1 | 最小号说明 |
| `--text-on-dark-faint` | **4.73:1** | 4.99:1 | 5.36:1 | 5.07:1 | AA 最小余量 |
| `--text-on-dark-ghost` | 3.34:1 | 3.46:1 | 3.61:1 | 3.50:1 | 仅非正文（≥3:1） |

对照：无光场时 `ink-950` 上 `--text-on-dark-faint` 为 5.60:1、正文 9.31:1。光场 + 最弱遮罩使最弱文字从 5.60 降至 4.73，仍有 0.23 余量；任何提高 `--light-field-opacity`、提高 Shader clamp 或降低遮罩 alpha 的改动都必须先重算本表并更新测试，否则门禁失败。

### 3.3 落地约束

- 遮罩 `.veil` 始终渲染在 canvas / 静态光场之上、内容层之下，`aria-hidden="true"` 且不接收事件；即使 Shader 编译失败进入 `static`，遮罩仍存在。
- `design-tokens.test.ts` 锁定 `--light-field-opacity` 在 `(0.6, 0.85]`，`--light-field-veil-strong ≥ 0.85`、`mid ≥ 0.75`、`soft ≥ 0.7`，`LIGHT_FIELD_FRAME_CAP ≤ 30`，`LIGHT_FIELD_MAX_PIXELS ≤ 400000`。
- `prefers-reduced-transparency: reduce` 下除组件已直接切到 `static` 外，`LightField.module.css` 仍保留 `@media (prefers-reduced-transparency: reduce) { .canvas { opacity: 0; } }` 作为双保险。

## 4. 交互响应契约

### 4.1 信号矩阵

| 信号 | 来源 | Uniform / 遥测 | 视觉表现 | 衰减与限制 |
| --- | --- | --- | --- | --- |
| 指针移动 | `root` 级 `pointermove`，`pointerType === 'touch'` 忽略；事件需在舞台外扩 120px 内 | `u_pointer`（±0.65 / ±0.55）、`u_speed`；`--light-pointer-x/y`、`--light-pointer-speed` | 冷暖光斑反向/同向轻微视差；指针附近短时赭石 flare | 位置指数平滑 `140ms`；目标速度衰减 `190ms`、当前速度平滑 `90ms`；flare 乘 `0.22`；`pointerup` / `blur` / `pointerleave` 重置 |
| 页面滚动 | `scroll` 监听，`scrollY / max(1, scrollHeight - innerHeight)` 夹到 0–1 | `u_scroll`；`--light-scroll` | 光斑纵向相位移动、矿层整体上下漂移 | 当前值向目标按 `160ms` 平滑；仅舞台可见时绘制 |
| 搜索输入 | `SearchOverlay` 的 `onChange` 在查询非空时调用 `emitLightFieldInput(length)` | `u_input`；`--light-input` | 指针位置扩散同心纹 ripple + 矿层微亮 | 长度 `clamp(1..120)` → 目标 `0.55 + len*0.02`（0.55–0.90）；目标按 `280ms` 衰减，当前值平滑 `70ms`；空输入不触发 |
| 空闲 | `u_time` | `u_time` | 低频 noise 漂移、矿层慢波、时间量化颗粒 | 30fps 封顶；无粒子、无 DOM 采样 |
| 上下文丢失 | `webglcontextlost` | 无 | 停止 rAF，切换静态光场 | 置 `data-light-field-mode="static"`、`data-light-field-reason="context-lost"` |

### 4.2 事件总线

`lightFieldBus.ts` 提供极简进程内事件总线：

- `LIGHT_FIELD_INPUT_EVENT = 'atlas:light-field-input'`；
- `emitLightFieldInput(length: number)`：将长度夹到 `1..120` 后派发到 `window`；
- `subscribeLightFieldInput(handler)`：返回取消订阅函数，引擎卸载时调用。

`SearchOverlay` 仅在输入非空时派发；不改变搜索过滤、结果列表、焦点陷阱或路由跳转语义。

### 4.3 遥测与 DOM 属性

引擎每 ≥100ms 写入一次本地遥测（不写业务状态）：

| 名称 | 位置 | 含义 |
| --- | --- | --- |
| `--light-pointer-x` / `--light-pointer-y` | `LightField` 根元素内联样式 | 平滑后的指针归一化坐标（-0.65..0.65 / -0.55..0.55） |
| `--light-pointer-speed` | 同上 | 平滑后的指针速度（0..1） |
| `--light-scroll` | 同上 | 平滑后的滚动归一化值（0..1） |
| `--light-input` | 同上 | 当前输入脉冲强度（0..0.9） |
| `data-light-signal` | 同上 | `idle` / `pointer` / `scroll` / `input`，按输入 > 滚动 > 指针优先级归类 |
| `data-light-field-mode` | 根元素 | `shader` 或 `static` |
| `data-light-field-reason` | 根元素（仅 static） | `reduced-motion` / `reduced-transparency` / `no-webgl` / `shader-error` / `context-lost` |
| `data-light-frame-cap` | 根元素（仅 shader） | 固定 `"30"`，便于 E2E 守卫帧率契约 |
| `data-light-canvas` / `data-light-static` / `data-light-veil` | 子元素 | 供结构断言，不承担样式职责 |

## 5. 降级与可访问性

### 5.1 状态矩阵

| 检测 / 事件 | `data-light-field-mode` | `data-light-field-reason` | 渲染内容 | 说明 |
| --- | --- | --- | --- | --- |
| 标准环境（WebGL 可用） | `shader` | — | `<canvas data-light-canvas>` + veil | 仅此状态存在 `data-light-frame-cap="30"` |
| `prefers-reduced-motion: reduce` | `static` | `reduced-motion` | 静态渐变 div + veil | **优先于** WebGL 检测，不调用 `getContext`（单测断言） |
| `prefers-reduced-transparency: reduce` | `static` | `reduced-transparency` | 静态渐变 div + veil | 不创建 canvas；CSS 另保留 canvas opacity 0 双保险 |
| `detectWebGLSupport()` 为 false | `static` | `no-webgl` | 静态渐变 div + veil | `detectWebGLSupport` 为假时不创建 canvas |
| 上下文/程序/调色板/缓冲创建失败 | `static` | `shader-error` | 卸载 canvas 后渲染静态 div + veil | 引擎返回 `null` 或上下文不完整，不抛异常 |
| `webglcontextlost` | `static` | `context-lost` | 清理后静态 div + veil | 阻止默认、停止循环、通知 React 切换 |

两个媒体查询（reduced-motion / reduced-transparency）在组件挂载后监听 `change`，偏好改变时重新调用 `detectLightFieldCapability()`；`shader` → `static` 时引擎 cleanup 先执行，`static` → `shader` 时重新挂载。

### 5.2 可访问性保持

- 根元素 `aria-hidden="true"`，内部 canvas / 静态层 / 遮罩均不暴露给辅助技术；不新增标题、链接、按钮或 tabindex。
- `pointer-events: none` 确保 hero 文案、`ButtonLink`、`SceneDock`、搜索浮层等既有点击目标不受影响；E2E 在无 WebGL 与 reduced-motion 下断言 CTA、SceneDock、搜索仍可用。
- 不改变 `SearchOverlay` 焦点陷阱、Esc 关闭、键盘快捷键与 `aria-*` 属性；输入脉冲不触发布局变化。
- 玻璃层预算：光场不是 `.glassSurface`；`light-field.spec.ts` 三视口重新断言静止态可见模糊层仍为 2 层，Task 2.4 的 `material.spec.ts` 全套回归通过。

## 6. 性能审计

### 6.1 方法与环境

- 工具：Playwright（Edge channel 159 headless）+ Chromium CDP `Performance` 域 + `PerformanceObserver(longtask)` + `requestAnimationFrame` 间隔采样 + 拦截 `WebGLRenderingContext.prototype.drawArrays` 统计真实绘制次数。
- 页面：`http://127.0.0.1:4173/`（Vite production preview，对应 `vite build` 产物）。
- 环境：Windows、1440×900、DPR 1、`hardwareConcurrency 16`、`deviceMemory 16 GB`、WebGL1 ANGLE（NVIDIA GeForce RTX 4060 Laptop GPU，D3D11）、`data-light-field-mode="shader"`、`data-light-frame-cap="30"`、缓冲 765×470 / CSS 1362×836。
- 阶段：3 轮 × 2.4s：`idleBaseline`（指针停在 (20,20)）；`pointerInteraction`（鼠标沿舞台横向扫动）；`searchInputPulse`（打开搜索浮层并循环输入/清空 `mineral `）。每轮之间等待 200–350ms 复位。

### 6.2 结果

| 阶段 | rAF 中位 FPS | Shader 绘制 / s（上限 30） | 最差单帧 | >33ms 帧 / >50ms 帧 | 长任务 | Task / Script 中位 | Recalc Style / Layout 中位（次数） | Heap 中位 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 静止基线 `idleBaseline` | 165.2 | **27.5** | 6.8 ms | 0 / 0 | 0 | 82.4 / 11.9 ms | 1.43 ms / 0 ms（11 / 0） | 7.63 MB |
| 指针扫过 `pointerInteraction` | 164.7 | **27.5** | 30.2 ms | 0 / 0 | 0 | 205.9 / 24.4 ms | 34.78 ms / 0.33 ms（295 / 2） | 6.64 MB |
| 搜索输入 `searchInputPulse` | 165.2 | **29.1** | 84.8 ms | 3 / 2 | 0 | 235.9 / 45.3 ms | 9.34 ms / 11.05 ms（141 / 80） | 7.61 MB |

三阶段合计 3,536 个 rAF 采样帧（1191 / 1184 / 1161），rAF 最差 P99 帧间隔分别 6.5 / 6.4 / 10.41 ms；Shader 绘制总数 199 / 198 / 208，均低于 30fps × 2.4s ≈ 72 次/轮的上限。原始 JSON 见 [`performance-audit.json`](../evidence/task-2.5/performance-audit.json)。

### 6.3 解读与限制

- **绘制上限生效**：165Hz 屏幕下 rAF 采样为 165 fps，而 Shader 实际绘制稳定在 27.5–29.1 draws/s，说明限帧逻辑有效；27.5 而非 30 是 33.33ms 间隔与 6.06ms 刷新周期取整的结果，不是掉帧。
- **指针阶段**：布局仅 2 次、长任务 0；样式重算 295 次/34.78ms 来自既有的 `useGlassSpotlight` 指针聚光与 `LightField` 遥测写内联变量的叠加，仍在可接受范围；后续 Task 2.6 不应再叠加同类 per-pointer 样式写入。
- **输入阶段**：3 个慢帧（最大 84.8ms）出现在自动化脚本对搜索框高频 `keyboard.type` + `fill('')` 时，伴随 80 次布局变化（搜索浮层结果列表重排），Shader 绘制仍为 29.1/s 且长任务 0；这是测试脚本输入节奏造成的搜索浮层 DOM 工作，不是光场绘制。真实用户输入节奏更慢，但该观察已如实记录在 JSON 与本表，不夸大结论。
- **环境限制**：桌面 headless + 独立显卡数据只代表相对开销低，不等于低端手机 / 集显 / 高 DPR 真机表现；Task 2.9 响应式与无障碍走查应补真机样本。缓冲与 DPR 上限已作结构性约束，但未做真机帧率采样。

## 7. 实现与测试清单

### 7.1 变更文件

| 类型 | 文件 | 说明 |
| --- | --- | --- |
| 新增 | `frontend/src/shared/light/lightFieldShader.ts` | 顶点/片元 Shader、最坏 RGB、像素/DPR/帧率常量 |
| 新增 | `frontend/src/shared/light/lightFieldEngine.ts` | WebGL 引擎、缓冲计算、限帧、事件、遥测、清理 |
| 新增 | `frontend/src/shared/light/lightFieldBus.ts` | 输入脉冲事件总线 |
| 新增 | `frontend/src/shared/components/LightField.tsx` | 能力检测、动态偏好监听、降级与 DOM 结构 |
| 新增 | `frontend/src/shared/components/LightField.module.css` | 定位、透明度、遮罩与 reduced-transparency 双保险 |
| 新增 | `frontend/src/tests/lightField.test.tsx` | 6 项单测：降级、能力顺序、缓冲预算、输入总线 |
| 新增 | `frontend/e2e/light-field.spec.ts` | 6 条 E2E ×3 项目：Shader 契约、降级、指针/滚动、输入脉冲 |
| 修改 | `frontend/src/styles/tokens.css` | 新增 10 个光场 Token（428→438） |
| 修改 | `frontend/src/tests/design-tokens.test.ts` | 运行时变量白名单 + Task 2.5 两项断言（共 23 项） |
| 修改 | `frontend/src/features/atlas/AtlasHomePage.tsx` | 挂载 `<LightField />`、新增第 4 项 facts |
| 修改 | `frontend/src/features/atlas/AtlasHomePage.module.css` | 分层 `isolation` / z-index，facts 2×2 网格 |
| 修改 | `frontend/src/features/shell/SearchOverlay.tsx` | 输入非空时 `emitLightFieldInput` |
| 新增 | `docs/design/DYNAMIC_BACKGROUND_AND_LIGHT_FIELD.md` | 本规范 |
| 新增 | `docs/evidence/task-2.5/light-field-specimen.html` | 自包含样例板（实时 Shader、遥测、可读性、性能） |
| 新增 | `docs/evidence/task-2.5/light-field-specimen-board.png` | 样例板截图（1600×2580） |
| 新增 | `docs/evidence/task-2.5/performance-audit.json` | 三阶段性能审计原始数据 |
| 修改 | `README.md`、`PROJECT_GUIDE.md`、`AGENTS.md`、`docs/WORKLOG.md`、`docs/design/DESIGN_TOKEN_SYSTEM.md`、`docs/design/LIQUID_GLASS_MATERIAL.md` | 状态、计数、记录与文档导航同步 |

### 7.2 自动化覆盖

- **Vitest**：9 文件 **67 / 67 通过**——`design-tokens.test.ts` 23、`lightField.test.tsx` 6、`components.test.tsx` 10、`shell.test.tsx` 10、`search.test.tsx` 5、`routeManifest.test.ts` 5、`webgl.test.ts` 4、`api.test.ts` 3、`errorBoundary.test.tsx` 1。
  - `lightField.test.tsx` 覆盖：无 WebGL → static/no-webgl 且不创建 canvas；reduced-motion 不请求 WebGL；reduced-transparency 静态降级；不完整 WebGL 上下文 → static/shader-error；缓冲尺寸 ≤360,000 且 DPR ≤1.25；输入总线夹紧与搜索输入触发。
  - `design-tokens.test.ts` 新增：光场 Token 完整性/低强度预算、最坏光场与遮罩下全部深色文字 ≥4.5:1、ghost ≥3:1。
- **Playwright E2E**：三视口共 **99 条：93 通过，6 跳过**；其中 Task 2.5 新增 18 条（6 条 ×3 项目）：16 通过、2 跳过（跳过项为仅桌面精细指针的指针/滚动测试在 tablet/mobile 上按设计跳过）；既有 Task 2.4 与壳层回归 81 条（77 通过 / 4 跳过）全部保持。
  - `light-field.spec.ts` 覆盖：Shader 激活（在 WebGL 可用环境断言 shader 模式、单 canvas、frame-cap=30、缓冲 ≤360k、opacity ≤0.82、玻璃层数仍 2）；无 WebGL 注入 → static/no-webgl、内容与搜索完整；reduced-motion → static 且无 canvas；reduced-transparency（CDP 模拟）→ static；桌面指针信号与速度回落、缩短视口后滚动信号；搜索输入脉冲出现与衰减。
- **后端回归**：`mvn -B -ntp test` **6 / 6 通过**（ActuatorHealthTest 3、AtlasApplicationTests 1、ModularStructureTests 2）；后端未改动，仅确认无回归。

### 7.3 校验命令

```powershell
cd frontend
node .\node_modules\typescript\bin\tsc --noEmit
node .\node_modules\eslint\bin\eslint.js .
node .\node_modules\vitest\vitest.mjs run
node .\node_modules\vite\bin\vite.js build
$env:PW_CHANNEL = 'msedge'
node .\node_modules\@playwright\test\cli.js test --reporter=line
git checkout -- ..\docs\evidence\task-1.8\visual

cd ..\backend
$env:JAVA_HOME = 'D:\Tools\Java\jdk-25.0.5.1+2'
& 'E:\Maven\apache-maven-3.9.9\bin\mvn.cmd' -B -ntp test
```

## 8. 已知限制与交接

1. **仅验证 Edge / Chromium**：E2E 与性能数据均来自 Edge 159（Chromium，Windows，RTX 4060 Laptop，headless）；Safari、Firefox、移动端 GPU 与低端集显未实测。降级顺序不依赖 WebGL 或模糊，理论上任意浏览器都可读，但跨浏览器走查留待 Task 2.9。
2. **仅作用于 ATLAS 首页舞台**：其他路由、滚动详情区与展馆不启用光场；本任务不提供全局背景开关或用户偏好面板（仅遵循系统媒体查询）。
3. **搜索输入是目前唯一的业务信号原型**：只有 `SearchOverlay` 非空输入派发脉冲，未接入全局键盘、语音、筛选或其他业务动作；事件总线是进程内 `window` 事件，不跨窗口、不持久化。
4. **上下文丢失不自动重建**：`context-lost` 后进入静态光场，不在本任务内实现 WebGL 上下文恢复后重新挂载；用户刷新页面或媒体偏好改变可重新检测。
5. **输入阶段性能数据含测试脚本开销**：`searchInputPulse` 的 3 个 >33ms 帧来自自动化高频输入/清空引发的搜索浮层重排，已在规范与 JSON 中标注；未在真实用户节奏下单独隔离测量。
6. **DPR 与像素上限是结构性截断**：高 DPI 屏幕实际渲染低于物理分辨率，视觉上依靠柔和光场与遮罩掩盖；若未来要提升清晰度，应同时评估填充率与低端设备预算，不可直接取消 `LIGHT_FIELD_MAX_PIXELS` 或 DPR 上限。
7. **后续任务约束**：Task 2.6 不新增 `.glassSurface` 或模糊层，不叠加同类高频 rAF/指针内联样式写入；任何修改 Shader 输出、`--light-field-opacity`、遮罩 alpha、帧率或像素上限的改动，必须同步更新 `design-tokens.test.ts`、`light-field.spec.ts`、本规范与 `performance-audit.json`。Task 2.6 已遵守：仅新增滚动/揭示/视差运行时，光场文件未改。
8. **验收结果**：用户 2026-12-23 回复「继续2.6」验收通过，本规范状态更新为「已完成」；Task 2.6 交付后由用户回复「继续2.7」验收通过。
9. **Task 2.7 单上下文联动（未改 Shader/预算）**：`LightField` 新增 `suspended` 属性并拆分为 `StaticLightField` / `ActiveLightField`；当 MapLibre 地球处于加载或 live 时 `suspended=true`，直接渲染静态光场且不探测 WebGL、不创建 canvas；地球回退后恢复能力探测与 shader 路径。`suspended` 下 `data-light-field-reason` 按 `reduced-motion` → `reduced-transparency` → `globe-active` 的优先级标注，保留 Task 2.5 无障碍语义。`LIGHT_FIELD_FRAME_CAP=30`、`LIGHT_FIELD_MAX_PIXELS=360,000`、DPR ≤1.25、`--light-field-opacity`、遮罩 alpha 与 Shader clamp 均未修改；`lightField.test.tsx` 扩至 9 项、`light-field.spec.ts` 保持 18 条（16 通过 / 2 跳过），`design-tokens.test.ts` 复算光场对比度继续通过。详见 [`ATLAS_GLOBE_PROTOTYPE.md`](./ATLAS_GLOBE_PROTOTYPE.md)。
10. **Task 2.8 展馆边界（未改光场）**：MUSEUM 真实导览与虚拟展馆不挂载 `LightField`、不修改光场 Shader/帧率/像素预算；M07 空间展厅在自己的路由与 portal 内按需创建唯一 R3F canvas，与 ATLAS 首页不同页，未触发 `suspended` 契约变更；`light-field.spec.ts` 18 条与 `lightField.test.tsx` 9 项在 Task 2.8 全量回归中继续通过。详见 [`MUSEUM_IMMERSIVE_PROTOTYPE.md`](./MUSEUM_IMMERSIVE_PROTOTYPE.md)。

## 9. 交付校验摘要

| 校验项 | 结果 |
| --- | --- |
| TypeScript `tsc --noEmit` | 通过（0 error） |
| ESLint `eslint .` | 通过（0 error） |
| Vitest | **67 / 67 通过**（9 文件；本轮新增/更新 `lightField.test.tsx` 6、`design-tokens.test.ts` 23） |
| Playwright E2E（Edge，三视口） | **99 条：93 通过，6 跳过**；Task 2.5 新增 18 条中 16 通过 / 2 跳过 |
| Vite production build | 成功（674 modules；主 CSS 65.45 kB / gzip 12.94 kB；`AtlasHomePage` CSS 8.67 kB / gzip 2.27 kB，JS 20.87 kB / gzip 7.67 kB；入口 JS 141.86 kB / gzip 47.88 kB） |
| 后端 Maven 回归 | **6 / 6 通过**（后端未改动） |
| 可读性 | 最坏 Shader + soft 0.72 遮罩：正文 7.19:1、次级 7.34:1、`faint` 4.73:1、ghost 3.34:1；`design-tokens.test.ts` 自动断言 |
| 性能审计 | 3 阶段 × 3 轮 × 2.4s：Shader 绘制 27.5 / 27.5 / 29.1 draws·s⁻¹（≤30）；长任务 0 / 0 / 0；缓冲 765×470 ≤360,000 px；JSON 已存档 |
| 降级 | 单测覆盖无 WebGL / reduced-motion / reduced-transparency / shader-error；E2E 三视口覆盖 no-webgl、reduced-motion、reduced-transparency；`context-lost` 由组件分支与引擎事件实现 |
| 玻璃层预算 | `light-field.spec.ts` 与 `material.spec.ts` 三视口通过，静止 2 / 搜索 1 / 其他 ≤2 不回归 |
| 保护文件 | `docs/product/mvp-acceptance-index.csv`、`docs/design/navigation-route-index.csv`、`docs/design/module-visual-baseline-index.csv`、`assets/references/visual-reference-index.csv`、`data/curation/film-tv-list.txt`、`docs/evidence/task-1.8/visual/*` 未改动；E2E 后已恢复视觉证据 |

## 10. 相关文档与证据

- [`BRAND_VISUAL_DIRECTION.md`](./BRAND_VISUAL_DIRECTION.md)：品牌视觉方向与材质原则
- [`DESIGN_TOKEN_SYSTEM.md`](./DESIGN_TOKEN_SYSTEM.md)：Token 单一来源与对比度约束
- [`LIQUID_GLASS_MATERIAL.md`](./LIQUID_GLASS_MATERIAL.md)：Task 2.4 玻璃材质与层级预算
- [`NAVIGATION_AND_COMPONENTS.md`](./NAVIGATION_AND_COMPONENTS.md)：导航壳层与基础组件规范
- [`MODULE_VISUAL_BASELINE.md`](./MODULE_VISUAL_BASELINE.md)：14 模块/层视觉基准
- [`light-field-specimen.html`](../evidence/task-2.5/light-field-specimen.html) / [`light-field-specimen-board.png`](../evidence/task-2.5/light-field-specimen-board.png)：Task 2.5 光场样例板（1600×2580）
- [`performance-audit.json`](../evidence/task-2.5/performance-audit.json)：Task 2.5 性能审计原始数据
- [`lightFieldShader.ts`](../../frontend/src/shared/light/lightFieldShader.ts) / [`lightFieldEngine.ts`](../../frontend/src/shared/light/lightFieldEngine.ts) / [`LightField.tsx`](../../frontend/src/shared/components/LightField.tsx)：实现入口
- [`light-field.spec.ts`](../../frontend/e2e/light-field.spec.ts) / [`lightField.test.tsx`](../../frontend/src/tests/lightField.test.tsx) / [`design-tokens.test.ts`](../../frontend/src/tests/design-tokens.test.ts)：自动化验证
