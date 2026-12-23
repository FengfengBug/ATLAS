# ATLAS 三维地球视觉与交互原型规范

> 文档版本：v0.1.1（Task 2.7 交付稿；验收后补充 Task 2.8 交接状态）\
> 更新日期：2026-12-23\
> 状态：已完成（用户 2026-12-23 回复「继续2.8，加油」验收通过）\
> 上游依据：[品牌视觉方向](./BRAND_VISUAL_DIRECTION.md)、[模块视觉基准](./MODULE_VISUAL_BASELINE.md)、[Design Token 系统](./DESIGN_TOKEN_SYSTEM.md)、[Liquid Glass 材质与组件效果规范](./LIQUID_GLASS_MATERIAL.md)、[动态背景与光场交互原型规范](./DYNAMIC_BACKGROUND_AND_LIGHT_FIELD.md)、[滚动、视差与动效编排规范](./SCROLL_AND_MOTION_SYSTEM.md)、[ADR-0011 前端渲染与 WebGL 降级](../decisions/ADR-0011-frontend-rendering-and-webgl-fallback.md)。\
> 实现基线：[`AtlasGlobe.tsx`](../../frontend/src/features/atlas/AtlasGlobe.tsx)、[`AtlasGlobeCanvas.tsx`](../../frontend/src/features/atlas/AtlasGlobeCanvas.tsx)、[`AtlasGlobe.module.css`](../../frontend/src/features/atlas/AtlasGlobe.module.css)、[`globeQuality.ts`](../../frontend/src/features/atlas/globeQuality.ts)、[`globeStyle.ts`](../../frontend/src/features/atlas/globeStyle.ts)、[`atlasGlobeTypes.ts`](../../frontend/src/features/atlas/atlasGlobeTypes.ts)、[`AtlasHomePage.tsx`](../../frontend/src/features/atlas/AtlasHomePage.tsx)、[`LightField.tsx`](../../frontend/src/shared/components/LightField.tsx)、[`tokens.css`](../../frontend/src/styles/tokens.css)。\
> 底图资产：[`natural-earth-land-110m.json`](../../frontend/src/assets/atlas/natural-earth-land-110m.json)（138,160 bytes，127 个 features，Public Domain），登记说明见 [`assets/atlas/README.md`](../../frontend/src/assets/atlas/README.md)。\
> 视觉样例：[Task 2.7 地球样例板](../evidence/task-2.7/atlas-globe-specimen.html)（截图 [`atlas-globe-specimen-board.png`](../evidence/task-2.7/atlas-globe-specimen-board.png)，1600×5291；实拍截图位于 [`screenshots/`](../evidence/task-2.7/screenshots)）。\
> 自动校验：[`atlasGlobe.test.tsx`](../../frontend/src/tests/atlasGlobe.test.tsx)、[`webgl.test.tsx`](../../frontend/src/tests/webgl.test.tsx)、[`lightField.test.tsx`](../../frontend/src/tests/lightField.test.tsx)、[`shell.test.tsx`](../../frontend/src/tests/shell.test.tsx)、[`design-tokens.test.ts`](../../frontend/src/tests/design-tokens.test.ts)、[`atlas-globe.spec.ts`](../../frontend/e2e/atlas-globe.spec.ts)、[`light-field.spec.ts`](../../frontend/e2e/light-field.spec.ts)。\
> 性能证据：[`performance-audit.json`](../evidence/task-2.7/performance-audit.json)。

## 0. 一页结论

1. **技术路线**：采用 **MapLibre GL JS 6.23.1** 的 `globe` 投影承载 ATLAS 首页三维地球原型；底图是随包发布的 Natural Earth 1:110m 陆地轮廓（127 个 features），不请求任何在线瓦片、字体或第三方脚本。Maplibre 动态块与 worker 显式绑定并按需懒加载，首屏不进入主入口包。
2. **单 WebGL 上下文**：页面遵循 ADR-0011「同一页面任何时刻最多一套 WebGL 上下文」。`AtlasGlobe` 在渲染 `React.lazy` 之前先用 `detectWebGL2Support()` 探测；加载或 live 阶段通过 `onActiveChange(phase !== 'fallback')` 通知首页，光场组件改为不探测、不创建 canvas 的静态让位。浏览器 8ms 轮询与性能审计均确认最大 canvas 数始终为 1；上下文丢失后卸载 MapLibre 再切静态预览，重试后恢复单一 MapLibre canvas。
3. **等价降级**：WebGL 2 不可用、动态块加载失败、初始化失败、底图初始化失败与上下文丢失五类原因，均回退到既有 `GlobePreview` 静态几何预览并给出明确中文状态；`no-webgl` 场景零 MapLibre 资源请求、控件禁用但保留重试按钮。减少动态效果或减少透明度偏好优先于「地球占用」标注，光场仍不创建 canvas。
4. **交互**：首页支持 4 个镜头预设（亚洲、欧洲与非洲、美洲、全球）、缩放 0.7–4.4（步长 0.55）、重置、经纬网开关、指针拖拽旋转、双击放大与键盘方向键/`+`/`-`；相机读出实时更新经纬度与缩放，拖动或键盘操作后把视角标记为 `custom`。不自动旋转，不劫持页面滚动（`scrollZoom: false`，滚轮照常滚动文档）。
5. **画质档位**：`high` / `balanced` / `lite` 三档由设备信号与视口自动判定；像素比上限分别为 `2` / `1.5` / `1.25`。MapLibre `render` 事件以约 240ms 窗口采样 16 帧，均值超过 28ms 时单向降档 `high → balanced → lite`；`lite` 关闭抗锯齿、使用 `low-power`，瓦片缓存上限由 12 降为 4。页面隐藏或地球离开视口时 `map.stop()`，回到可见后 `triggerRepaint()`。
6. **Token**：新增 13 个 `--globe-map-*` 地球底图与玻璃叠加 Token，Token 总数由 450 增至 **463**；地图 9 色全部在运行时从 `tokens.css` 读取，TSX/TS 不硬编码原始颜色。
7. **视觉**：深墨矿绿水面、矿绿陆地、赭石色赤道/本初子午线与南北回归线、米白经纬网；9 色底图叠加上下两层径向渐变（高光/暗部）、圆形细框、`FIG. 01` 图版标记与底部胶囊相机读数。桌面 1440×900 下舞台仍保持首屏可见 SceneDock，地球浏览器舞台为 498×498。
8. **性能实测**：生产预览、Edge 159 headless、1440×900 DPR 1、3 阶段 ×3 轮：静止 165.1 fps、镜头/缩放交互 165.0 fps、操作后回落 165.3 fps；三阶段 0 帧 >33ms、0 长任务、0 Layout；首屏 16 个资源共 668,330 B transfer / 2,329,620 B decoded；无 WebGL 2 时只加载 8 个脚本（178,306 B transfer / 535,729 B decoded），节省 459,444 B JS transfer 且零 MapLibre 请求。DPR 2 下 `high` 缓冲 996×996（992,016 px），低端注入下 `lite` 缓冲 623×623（388,129 px，为 `high` 的 39.1%）。
9. **验证结果**：`tsc --noEmit` 0 error、`eslint .` 0 error；Vitest **92/92**（11 文件，`atlasGlobe` 11、`lightField` 9、`design-tokens` 25）；Playwright 全量 **138 条：118 通过 / 20 跳过 / 0 失败**（新增 `atlas-globe.spec.ts` 21 条中 11 通过 / 10 跳过）；Vite build 成功；Maven 后端回归 6/6。样例板 1600×5291，`overflow: 0`、`clipped: []`、图片 0 破损、0 console/page error。
10. **范围边界**：本任务不实现 Task 2.8 MUSEUM 展馆原型、Task 2.9 响应式与无障碍专项，不接入实时事件、城市点、气象/地震数据或任何业务 API/数据库/认证；交付时曾保持「待用户验收」，用户 2026-12-23 回复「继续2.8，加油」后验收通过，Task 2.8 已另行交付（见 [`MUSEUM_IMMERSIVE_PROTOTYPE.md`](./MUSEUM_IMMERSIVE_PROTOTYPE.md)）。

## 1. 技术选型与边界

### 1.1 路线对比

| 路线 | 视觉收益 | 性能 / 风险 | 兼容与降级 | 维护成本 | 结论 |
| --- | --- | --- | --- | --- | --- |
| **MapLibre GL JS 6.23.1（`globe` 投影 + 本地 GeoJSON）** | 真实球面投影、连续缩放/旋转、大气与雾化、矢量线层清晰；可继续叠加 Task 4.x 数据图层 | 动态块约 1.13 MB decoded（懒加载，不阻塞首屏）；单 canvas；帧预算自动降档；需要 WebGL 2 | 原生 WebGL 2 探测 + 等价静态 DOM 预览；context lost 可重试；无外部请求 | 官方 TypeScript 类型，样式为纯 JSON，图层与相机 API 清晰 | **采用** |
| Three.js / @react-three/fiber 手搓地球 | 材质与后期自由度高 | 需要自建纹理/投影/标注/拖拽/命中体系；包体与维护成本更高 | 需要自行实现全部降级 | 高；与 Task 4.x 地图数据图层不直接复用 | 不采用 |
| CesiumJS | 地理坐标系与大规模 3D 数据能力强 | 体积与运行开销大，超出当前原型范围 | 偏重 | 高 | 不采用 |
| 仅静态 SVG / 图片球体 | 零 WebGL 成本 | 无法提供球面旋转、缩放与经纬网图层 | 无交互 | 低 | 保留为降级视图，不作为主路径 |

### 1.2 明确不宣称与不做

- **不宣称实时地球或实时数据**：页面状态与底部署名均明确「非实时事件数据」「不含实时事件数据」；底图只有公开领域陆地几何与纯数学经纬网，没有国家边界、城市点、事件点、气象或地震数据。
- **不请求外部瓦片**：原型不使用 OpenFreeMap、OSM 或第三方字体/脚本；若后续 Task 3.3 接入真实瓦片，必须同步署名、缓存、可离线测试与降级说明。
- **不自动旋转**：地图无 `autoRotate`；只有用户触发或预置/重置时移动相机。
- **不劫持页面滚动**：`scrollZoom: false`、`boxZoom: false`、`dragRotate: false`、`touchPitch: false`；滚轮用于滚动页面，地球通过按钮、双击、拖拽与键盘操作。
- **不堆叠 WebGL 上下文**：不让 MapLibre 与光场 Shader 同时创建 canvas；光场在地球加载或 live 时静态让位，在地球降级后恢复。
- **不提前进入 Task 2.8**：`/museum`、展馆、影视/音乐与业务数据不在本任务范围。

### 1.3 范围边界

| 属于 Task 2.7 | 不属于 Task 2.7（留待后续） |
| --- | --- |
| MapLibre `globe` 三维地球、懒加载动态块与显式 worker；本地 Natural Earth 陆地底图；9 色底图调色与 19 条经纬网；镜头预设/缩放/重置/经纬网/拖拽/键盘；三档画质与帧预算降级；无 WebGL 2 等价 fallback、错误边界与 context lost 重试；单上下文协调；13 个地球 Token；单测 / E2E / 真实浏览器截图 / 性能审计 / 样例板 / 规范 | Task 2.8 MUSEUM 沉浸式展馆视觉原型；Task 2.9 响应式与无障碍专项；Task 3.x / 4.x 真实瓦片、气象/地震数据、城市/事件搜索、时间轴与收藏；任何业务 API、数据库、认证、搜索投影或后台功能 |

## 2. Token 与底图调色

### 2.1 新增地球 Token（单一来源 `tokens.css`）

| 类别 | Token | 值 | 用途 |
| --- | --- | --- | --- |
| 水面 | `--globe-map-water` | `#071314` | MapLibre `background` 与圆形容器底色 |
| 陆地 | `--globe-map-land` | `#2b4f49` | 陆地 `fill` 图层（`fill-opacity: 0.96`） |
| 轮廓 | `--globe-map-land-outline` | `rgba(227, 198, 156, 0.42)` | 陆地描边（`line-width: 0.9`） |
| 经纬网 | `--globe-map-graticule` | `rgba(241, 223, 194, 0.16)` | 30° 网格线 |
| 回归线 | `--globe-map-tropic` | `rgba(227, 198, 156, 0.28)` | 南北回归线虚线 |
| 轴/赤道 | `--globe-map-axis` | `rgba(208, 162, 107, 0.52)` | 本初子午线与赤道 |
| 天空 | `--globe-map-sky` | `#0b2526` | MapLibre `sky-color` |
| 地平线 | `--globe-map-horizon` | `#2c5f59` | `horizon-color` |
| 雾 | `--globe-map-fog` | `#0a191a` | `fog-color` 与相机读数胶囊底色 |
| 边框 | `--globe-map-rim` | `rgba(241, 223, 194, 0.3)` | 圆形外框、内框与读数胶囊描边 |
| 暗角 | `--globe-map-shadow` | `rgba(2, 10, 11, 0.7)` | 圆形容器内阴影 |
| 高光 | `--globe-map-sheen` | `radial-gradient(circle at 32% 26%, rgba(241, 223, 194, 0.2), transparent 42%)` | 叠加层高光 |
| 暗部 | `--globe-map-shade` | `radial-gradient(circle at 72% 78%, rgba(2, 10, 11, 0.58), transparent 60%)` | 叠加层暗部 |

> Token 总数由 Task 2.6 的 450 个增至 **463 个**（+13，全部为 `--globe-map-*`）。`globeStyle.ts` 通过 `getComputedStyle(document.documentElement)` 读取 9 个底图色并构建 MapLibre Style；`AtlasGlobe.module.css` 只引用 Token，不新增硬编码颜色或尺寸。`design-tokens.test.ts` 断言 13 个 Token 存在且数值与底图/对比约束一致。

### 2.2 视觉结构

- **圆形容器**：`.viewport` 为 1:1 圆形，`overflow: hidden`，使用 `--globe-map-rim` 边框、`--globe-map-shadow` 内阴影与 `isolation: isolate`。
- **叠加层**：`.globeLight` 使用 `--globe-map-sheen, --globe-map-shade` 两层径向渐变强化球面高光与暗部；`.globeFrame` 为内缩一圈的细框；两者均为 `pointer-events: none`。
- **相机读数**：底部居中的单行等宽胶囊（`104.00°E · 24.00°N · Z 1.35`），不再放在圆形容器角落，避免被圆形裁切。
- **图版标记**：桌面在顶部 7% 居中显示 `FIG. 01 / MAPLIBRE GLOBE`（降级时 `GEOMETRY STUDY`）；≤899px 隐藏，避免压在球面上。
- **尺寸**：桌面 `.globe` 最大宽度 500px、模块间距 `--space-2`，1440×900 下舞台整体高度 904px（首屏可见 SceneDock，仅余 4px 内边距级滚动）；≤899px 最大宽度 400px。地球 canvas 在桌面实测为 498×498 CSS 像素。

## 3. 单 WebGL 上下文与状态机

### 3.1 组件职责

| 组件 / 模块 | 职责 |
| --- | --- |
| `AtlasGlobe` | 初始化检测 WebGL 2、维护 `loading/live/fallback` 状态、错误边界、重试、预设/缩放/经纬网按钮、状态/署名、读出与根 `data-globe-*` 属性 |
| `AtlasGlobeCanvas` | 懒加载默认导出；仅在此处导入 `maplibre-gl`、worker 与 CSS；创建地图、注册事件、帧预算降档、context lost、可见性/视口暂停、清理时 `map.remove()` |
| `AtlasHomePage` | `useState(webgl2Supported)` 初始化 `globeActive`，把 `LightField` 设为 `suspended={globeActive}`；文案随状态显示「静态让位 / 已在地球降级后恢复 / 可静态降级」 |
| `LightField` | `suspended` 时不探测 WebGL、不创建 canvas，直接渲染 `StaticLightField`；理由按无偏好优先级标记 `reduced-motion` / `reduced-transparency` / `globe-active`；解除 suspend 后重新探测并恢复（或降级） |
| `GlobeCanvasBoundary` | 捕获懒加载模块导入/渲染异常，上报 `load-error` 并卸载动态块 |
| `GlobePreview` | fallback 与 loading 阶段的静态几何球体预览，保留既有 SVG/轨道/经纬示意，不再与地球图版标记重复 |

### 3.2 状态机

```text
loading ──(MapLibre load + palette 可读)──▶ live
   │                                         │
   ├─(WebGL 2 不可用 / 模块加载失败 /          ├─(webglcontextlost)──▶ fallback(context-lost)
   │  初始化失败 / 底图初始化失败)             │
   ▼                                         ▼
fallback ◀───────────────────────────────────┘
   │
   └─(重试：重新检测 WebGL 2，支持则 loading，不支持保持 fallback(no-webgl2))
```

- **WebGL 2 预检**：`detectWebGL2Support()` 仅创建临时 canvas 请求 `webgl2` 再释放；失败时不渲染 `LazyGlobeCanvas`，因此零 MapLibre 请求。`detectWebGLSupport()` 继续服务 Task 2.5 光场（WebGL1）。
- **首帧单上下文**：`AtlasHomePage` 以 `webgl2Supported` 初始化 `globeActive`，首帧光场即进入静态分支；`AtlasGlobe` 在 `phase !== 'fallback'` 时通过 `onActiveChange(true)` 保持占用，仅在地球降级时通知 `false`，光场才恢复能力探测。
- **失败清理**：`AtlasGlobe` 把 `phase` 切为 `fallback` 后，条件渲染卸载 `LazyGlobeCanvas`；`AtlasGlobeCanvas` 的 effect cleanup 断开 IntersectionObserver、移除可见性与 context lost 监听、`map.off(...)` 并 `map.remove()`。E2E 观测到 context lost 后 root canvas 数为 0，光场恢复为 1 个 WebGL1 canvas；重试回 live 后恢复为单一 MapLibre canvas。
- **context lost**：canvas 的 `webglcontextlost` 调用 `event.preventDefault()`、`map.stop()` 并上报 `context-lost`；不尝试同一上下文原地复活，而是走统一 fallback + 重试路径。
- **光场理由优先级**：`suspended` 时若 `prefers-reduced-motion: reduce` 成立，光场仍静态且 `data-light-field-reason="reduced-motion"`；其次 `prefers-reduced-transparency: reduce`；否则 `globe-active`。这样既不创建第二个上下文，也不丢失 Task 2.5/2.6 的无障碍语义。
- **销毁安全**：`disposed` 与 `failureReported` 双守卫，避免 `load`/`error`/`contextlost` 重复上报或卸载后写状态。

### 3.3 单上下文不变量

1. 任意时刻 `document.querySelectorAll('canvas').length ≤ 1`；live 为 MapLibre canvas，fallback 为光场 WebGL1 canvas 或 0。
2. 无 WebGL 2 时 `performance.getEntriesByType('resource')` 不含 `AtlasGlobeCanvas` 或 `maplibre`。
3. 加载中与 live 时光场无 canvas；fallback 后光场可按自身能力恢复。
4. 重试按钮只在 `fallback` 显示；重试前重新检测能力与设备档位；不支持时保持 fallback 且不发起 MapLibre 请求。

## 4. 底图、图层与经纬网

### 4.1 本地资产

- 文件：`frontend/src/assets/atlas/natural-earth-land-110m.json`，138,160 bytes，127 个 GeoJSON features。
- 来源：[Natural Earth 1:110m Land](https://github.com/nvkelso/natural-earth-vector/blob/master/geojson/ne_110m_land.geojson)，Public Domain，下载于 2026-12-23；登记于 [`assets/atlas/README.md`](../../frontend/src/assets/atlas/README.md)。
- 用途：仅作离线陆地/海岸线几何基线；不包含业务点、事件、城市或坐标数据。`vite build` 将 JSON 打进懒加载的 `AtlasGlobeCanvas` 块，不增加首屏主入口请求。

### 4.2 MapLibre Style 结构

- `version: 8`，`name: 'atlas-globe-prototype'`，`projection: { type: 'globe' }`。
- `sky`：`sky-color` / `horizon-color` / `fog-color` 取自 Token，配合 `fog-ground-blend: 0.86`、`horizon-fog-blend: 0.76`、`sky-horizon-blend: 0.64`、`atmosphere-blend: 0.72`。
- 数据源：`land`（本地 GeoJSON）与 `graticule`（运行时生成 FeatureCollection，19 个 LineString features）。
- 图层（6 个）：`background`（水面）、`land`（填充 0.96）、`land-outline`（圆角描边 0.9）、`graticule-grid`（30° 网格 0.55）、`graticule-tropic`（南北回归线虚线 `[2, 3]`、0.65）、`graticule-axis`（赤道与本初子午线 0.85）。

### 4.3 经纬网生成规则

- 经线：`-180°` 到 `150°` 每 30° 一条（跳过 `0°`，由 axis 层绘制），纬度截断 `±84°`，每 2° 采样；共 11 条。
- 纬线：`-60°` 到 `60°` 每 30° 一条（跳过 `0°`），共 4 条。
- 轴线：本初子午线（`0°`）与赤道（`0°`）共 2 条，使用 `--globe-map-axis`。
- 回归线：南北纬 `23.436°` 各 1 条，使用 `--globe-map-tropic` 虚线。
- 经纬网开关只切换三个 graticule 图层的 `visibility`，不重建数据源；状态同步到 `aria-pressed` 与 `data-globe-graticule`。

## 5. 镜头、交互与相机 API

### 5.1 镜头预设

| id | 标签 | 中心经纬度 | 缩放 | 说明 |
| --- | --- | --- | --- | --- |
| `asia`（默认） | 亚洲 | `[104, 24]` | `1.35` | 东亚、南亚与东南亚视角 |
| `europe-africa` | 欧洲与非洲 | `[20, 12]` | `1.35` | 欧洲、地中海与非洲视角 |
| `americas` | 美洲 | `[-82, 8]` | `1.35` | 北美与南美视角 |
| `global` | 全球 | `[12, 14]` | `0.95` | 整球概览视角 |

缩放范围 `0.7–4.4`，按钮步长 `0.55`；`bearing` 恒为 0、`pitch` 恒为 0，不提供倾斜/旋转。

### 5.2 公开 API 与动画

`AtlasGlobeApi`（`AtlasGlobeCanvas` 向父组件暴露）：`setView(view, animate)`、`zoomBy(delta, animate)`、`setGraticuleVisible(visible)`、`getCamera()`。

- 镜头切换 `easeTo({ duration: animate && !reduced ? 680 : 0 })`；缩放 `easeTo({ duration: animate && !reduced ? 260 : 0 })`。
- `prefers-reduced-motion: reduce` 下时长恒为 0（瞬时切换），E2E 断言 350ms 内到达目标中心。
- MapLibre 交互选项：`interactive: true`、`scrollZoom: false`、`boxZoom: false`、`dragRotate: false`、`touchPitch: false`、`doubleClickZoom: true`、`keyboard: true`、`touchZoomRotate: true`、`renderWorldCopies: true`；`attributionControl: false` 与 `maplibreLogo: false` 隐藏默认控件，改由页面底部自定义署名与说明承担来源义务。
- 地图 `fadeDuration`：减少动态效果为 0，否则为 140ms。
- 相机读出节流 80ms 写入 `data-globe-center` / `data-globe-zoom` 与底部胶囊；`moveend` 立即刷新。预设按钮点击更新 `data-globe-view` 为对应 id；缩放按钮、指针拖拽与方向键/`+`/`-` 会把视角标记为 `custom`。

### 5.3 指针与键盘

- 拖拽：MapLibre 内置拖动旋转；`.viewport` 的 `pointerdown` 在 canvas host 上触发 `activeViewId = null`。
- 键盘：canvas 可聚焦；MapLibre `keyboard: true` 支持方向键平移与 `+`/`-` 缩放，外层 `.viewport` 的 `keydown` 同步把视角标记为 `custom`。
- 触控：`touch-action: pan-y` 允许页面纵向滚动，同时保留横向拖拽与双指缩放。
- 页面滚动：桌面滚轮在 canvas 上滚动文档而不是缩放地球，`atlas-globe.spec.ts` 实测滚轮后 `window.scrollY > 40` 且 `data-globe-zoom` 不变。
- 焦点：按钮 `:focus-visible` 使用 `--focus-on-dark` 2px 外描边；canvas `:focus-visible` 使用内描边。

## 6. 画质档位、帧预算与暂停策略

### 6.1 档位判定与参数

`resolveGlobeQuality` 按以下顺序判定：

| 档位 | 触发条件（满足任一） | 像素比上限 | 抗锯齿 | `powerPreference` | 瓦片缓存上限 | 像素比示例（DPR 2） |
| --- | --- | --- | --- | --- | --- | --- |
| `lite` | `saveData`；`deviceMemory ≤ 2`；`hardwareConcurrency ≤ 2`；视口宽度 `< 600` | `1.25` | 关 | `low-power` | `4` | `1.25` |
| `balanced` | 粗指针；`deviceMemory ≤ 4`；`hardwareConcurrency ≤ 4`；视口宽度 `< 1024` | `1.5` | 开 | `high-performance` | `12` | `1.5` |
| `high` | 其余桌面精细指针与足够设备信号 | `2` | 开 | `high-performance` | `12` | `2` |

- `resolveGlobePixelRatio(dpr, quality)` 返回 `clamp(dpr, 1, cap)` 并保留 2 位小数；无效 DPR 退回 1。
- 根节点输出 `data-globe-quality`、`data-globe-pixel-ratio`、`data-globe-pr-cap`、`data-globe-motion`、`data-globe-graticule`、`data-globe-view`，供界面、测试与审计观测。

### 6.2 运行时帧预算降档

- `AtlasGlobeCanvas` 监听 MapLibre `render` 事件；相邻 `render` 间隔 `< 240ms` 时记入样本数组，累计 16 帧后调用 `isGlobeFrameBudgetExceeded`（均值 `> 28ms` 即超预算），随后清空样本重新计数。
- 超预算且当前不是 `lite` 且页面可见时执行 `degradeGlobeQuality`（`high → balanced`，`balanced → lite`，`lite` 保持），调用 `map.setPixelRatio(resolveGlobePixelRatio(dpr, nextQuality))` 并通过 `onQualityChange` 同步根属性与像素比状态。降档为单向，避免在临界值附近振荡。
- 当前 3 阶段 ×3 轮实测无 >33ms 帧，因此运行时降档分支仅由单测与桌面 DPR 2 低端注入场景覆盖，未在真实低端手机触发。

### 6.3 暂停与恢复

- `document.visibilitychange`：页面隐藏时 `map.stop()` 并在 canvas host 标记 `data-globe-paused="true"`；恢复可见时删除标记并 `map.triggerRepaint()`。
- `IntersectionObserver`（threshold `0.01`）：地球离开视口时同样停止绘制并暂停；回到视口后恢复；不支持 IntersectionObserver 时仅保留 visibilitychange 路径。
- 组件卸载时 `map.remove()` 并清理暂停标记。

## 7. 集成范围

| 文件 | 变更 | 说明 |
| --- | --- | --- |
| `frontend/package.json` / `package-lock.json` | 修改 | 新增锁定依赖 `maplibre-gl: 6.23.1` |
| `frontend/tsconfig.json` | 修改 | 开启 `resolveJsonModule: true` 以导入本地 GeoJSON |
| `frontend/src/styles/tokens.css` | 修改 | 新增 13 个 `--globe-map-*` Token（450→463） |
| `frontend/src/assets/atlas/natural-earth-land-110m.json` / `README.md` | 新增 | 本地 Natural Earth 1:110m 陆地底图与许可登记 |
| `frontend/src/features/atlas/atlasGlobeTypes.ts` | 新增 | 档位、阶段、失败原因、相机、视角、API 类型 |
| `frontend/src/features/atlas/globeQuality.ts` | 新增 | 预设、缩放/像素比/档位/帧预算/坐标格式/设备信号纯函数 |
| `frontend/src/features/atlas/globeStyle.ts` | 新增 | Token 调色读取、经纬网 GeoJSON、MapLibre v8 Style |
| `frontend/src/features/atlas/AtlasGlobeCanvas.tsx` | 新增 | 懒加载 MapLibre 画布、worker、API、帧预算、暂停与清理 |
| `frontend/src/features/atlas/AtlasGlobe.tsx` | 新增 | 能力检测、错误边界、fallback、控件、状态与署名 |
| `frontend/src/features/atlas/AtlasGlobe.module.css` | 新增 | 圆形舞台、叠加层、读数、控件、状态与 reduced-motion |
| `frontend/src/features/atlas/AtlasHomePage.tsx` / `.module.css` | 修改 | 接入 `AtlasGlobe` 与 `globeActive`；光场联动；桌面舞台收紧至首屏可见 Dock |
| `frontend/src/features/atlas/GlobePreview.tsx` / `.module.css` | 修改 | 移除被圆形裁切的重复 captionAnchor，保留静态几何预览 |
| `frontend/src/shared/hooks/useWebGLSupport.ts` | 修改 | 新增 `detectWebGL2Support`，保留既有 WebGL1 检测 |
| `frontend/src/shared/components/LightField.tsx` | 修改 | 拆分 Static/Active；`suspended` 不探测、不建 canvas；无障碍理由优先 |
| `frontend/src/tests/atlasGlobe.test.tsx` | 新增 | 11 项：7 个纯函数 + 4 个组件（fallback、live 控件、context lost、reduced-motion/设备信号） |
| `frontend/src/tests/webgl.test.tsx` | 修改 | 新增 WebGL2 检测与 only-WebGL1 回退测试 |
| `frontend/src/tests/lightField.test.tsx` | 修改 | 新增 suspended 让位、解除恢复与无障碍理由优先用例（共 9 项） |
| `frontend/src/tests/shell.test.tsx`、`design-tokens.test.ts` | 修改 | 适配新状态文案/地球根节点；新增 13 Token、对比、懒加载与 worker 契约 |
| `frontend/e2e/atlas-globe.spec.ts` | 新增 | 7 个测试函数 ×3 项目 = 21 条：live 单上下文与本地资源、镜头/缩放/经纬网/拖拽/键盘、原生滚动、无 WebGL2 fallback、context lost 重试、reduced-motion、低端信号 |
| `frontend/e2e/light-field.spec.ts` | 修改 | 新增 `disableWebGL2`（仅屏蔽 WebGL2、保留 WebGL1）并应用到 shader 用例 |
| `frontend/e2e/shell.spec.ts`、`e2e/material.spec.ts`（未改） | 修改 / 回归 | 壳层文案断言适配 `WebGL 2`；材质聚光与动效 reduced-motion 回归通过 |
| `docs/evidence/task-2.7/` | 新增 | 样例板 HTML/PNG、8 张真实浏览器截图、性能审计 JSON |
| `docs/design/ATLAS_GLOBE_PROTOTYPE.md` | 新增 | 本规范 |

> 后端、API、数据库、认证、搜索语义、路由清单与受保护索引均未修改。`docs/product/mvp-acceptance-index.csv`、`docs/design/navigation-route-index.csv`、`docs/design/module-visual-baseline-index.csv`、`assets/references/visual-reference-index.csv`、`data/curation/film-tv-list.txt` 与 `docs/evidence/task-1.8/visual/*` 保持原状。

## 8. 无障碍与降级不变量

1. **画布语义**：MapLibre canvas 设置 `role="region"` 与 `aria-label="ATLAS 三维地球交互原型：拖动旋转地球，使用下方按钮缩放或切换镜头视角；不显示真实事件数据。"`；MapLibre 默认控件容器隐藏，避免未本地化的默认按钮与版权条。
2. **控件语义**：控制组 `role="group" aria-label="ATLAS 三维地球交互控制"`；镜头预设组 `role="group" aria-label="地球镜头视角预设"`；每个按钮有明确 `aria-label`，当前预设与经纬网用 `aria-pressed`；触摸目标最小高度 `--touch-target`（44px）。
3. **动态状态告知**：状态行 `role="status" aria-live="polite"` 播报加载、live、降级原因与重试结果；相机读数变化通过可读文本呈现，不依赖颜色。
4. **键盘可达**：所有控件原生 `<button>` 可 Tab 聚焦与 Space/Enter 触发；canvas 可聚焦并由 MapLibre 键盘处理平移/缩放；`+`/`-` 与方向键在 `.viewport` 上同步 `custom` 状态。
5. **减少动态效果**：`prefers-reduced-motion: reduce` 下相机 `easeTo` 时长 0、地图 `fadeDuration: 0`、按钮过渡 `none`；光场保持静态并标注 `reduced-motion`；地球 Canvas 仍为单上下文，不自动播放镜头动画。
6. **无 WebGL 2 等价**：无 WebGL 2 时静态几何预览可见、说明明确、控件禁用但仍可键盘聚焦获知禁用状态；重试按钮可操作；不发起 MapLibre 请求；`webgl-status` 文本同步为「WebGL 2 不可用」。
7. **错误可恢复**：模块加载/初始化/底图初始化/上下文丢失均回退到同一静态预览，并保留「重试三维地球」；重试只在真实重新检测通过后加载动态块。
8. **玻璃预算不回归**：地球不新增 `.glassSurface` 或 `backdrop-filter` 层；Task 2.4/2.6 的「静止 2 / 搜索 1 / 移动 ≤2」玻璃模糊层预算继续由 `material.spec.ts` 守卫。
9. **不伪装数据**：底部署名与图例均写明底图来源、渲染库版本与「不含实时事件数据」；预设名称只描述相机位置，不表示事件分布。

## 9. 性能审计

测试方法：生产 `vite preview`（`127.0.0.1:4173`）、Edge 159 headless、1440×900 DPR 1、16 逻辑核 / 16 GB；3 个阶段各 3 轮：静止基线 2.4s、镜头/缩放交互 2.4s（每 260ms 点击一次预设或缩放按钮驱动 `easeTo` 重绘）、操作后回落 1.8s。使用 `requestAnimationFrame` 采样帧间隔、`PerformanceObserver('longtask')` 统计长任务、CDP `Performance.getMetrics` 读取 Task/Script/RecalcStyle/Layout 与 JS Heap，并以 8ms 间隔 DOM 计数观测 canvas 峰值。原始数据见 [`performance-audit.json`](../evidence/task-2.7/performance-audit.json)。

| 阶段 | 时长 | rAF 中位 | p95 / p99 / max | >33ms | 长任务 | Task / Script | RecalcStyle / Layout | Heap |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 静止基线 `idleBaseline` | 2.4s | 165.1 fps | 6.2 / 6.3 / 6.4ms | 0 | 0 | 58.1 / 10.9ms | 0ms / 0 次；0ms / 0 次 | 15.77 MB |
| 镜头与缩放 `interaction` | 2.4s | 165.0 fps | 6.2 / 6.2 / 6.2ms | 0 | 0 | 541.2 / 302.5ms | 28.94ms / 302 次；6.46ms / 41 次 | 16.90 MB |
| 操作后回落 `settledIdle` | 1.8s | 165.3 fps | 6.2 / 6.3 / 13.3ms | 0 | 0 | 44.5 / 8.4ms | 0ms / 0 次；0ms / 0 次 | 17.48 MB |

**资源与档位**：

- 首屏（live）：16 个同源子资源，总 transfer 668,330 B / decoded 2,329,620 B；10 个脚本共 637,750 B transfer / 2,170,300 B decoded。懒加载地球相关 3 个资源合计 469,862 B transfer：`AtlasGlobeCanvas-*.js` 313,874 B（decoded 1,127,735 B）、`maplibre-gl-worker-*.mjs` 145,570 B（decoded 506,836 B）、懒加载 CSS 10,418 B（decoded 71,203 B）。
- 无 WebGL 2 fallback：13 个资源中 8 个脚本，脚本 178,306 B transfer / 535,729 B decoded；零 MapLibre 请求，脚本 transfer 相比 live 节省 459,444 B；canvas 数为 1（来自光场 WebGL1），地球根节点 canvas 数为 0。
- DPR 2 画质对比：默认设备信号 `high`、像素比 2、缓冲 996×996 = 992,016 px；注入 `hardwareConcurrency = 2` 后 `lite`、像素比 1.25、缓冲 623×623 = 388,129 px，为 `high` 的 39.1%；CSS 舞台保持 498×498，不改变布局与交互。

**解读与边界**：

- 三阶段均无 >33ms/50ms 帧、无长任务、无布局；交互阶段 `RecalcStyle` 28.94ms / 302 次来自每次相机移动后 DOM 读数与根属性/按钮状态更新，2.4s 内开销低，rAF 仍维持 165fps。
- 交互阶段 Task/Script 541.2 / 302.5ms 高于静止阶段，主要来自连续点击驱动 `easeTo` 重绘与相机事件，仍在 2.4s 窗口余量内；没有持续自动旋转，静止阶段回落至近乎零脚本开销。
- 首屏 `AtlasGlobeCanvas` chunk 经 gzip 后约 316.6 kB（小于 500 kB 警告线的是 decoded 1.13MB，Vite 仍给出大 chunk 提示）；它由 `React.lazy` 异步加载，不阻塞初始 FCP（868ms），且无 WebGL 2 时完全不下载。后续若需进一步降低，可评估 MapLibre 按需构建或子包拆分，但不得破坏 worker 显式绑定与本地底图。
- headless Edge 的多轮计时只代表当前桌面环境相对开销，不等价于真实低端手机、集成显卡或 Safari/Firefox 表现；运行时帧预算降档逻辑已由单测覆盖，真机长稳测试留待 Task 2.9 / 9.5。

## 10. 真实浏览器与自动化验证

### 10.1 真实浏览器截图（Edge headless，生产 preview）

| 文件 | 视口 | 状态 | 观察要点 |
| --- | --- | --- | --- |
| `desktop-live.png` | 1440×900 | live · `high` · DPR 1 | 亚洲预设、498×498 canvas、读出 `104.00°E · 24.00°N · Z 1.35`、圆框与高光/暗部叠加、SceneDock 首屏可见、单 canvas |
| `desktop-americas.png` | 1440×900 | live · `high` | 点击美洲预设后读出 `82.00°W · 8.00°N · Z 1.35`，相机平滑切换完成 |
| `desktop-fallback.png` | 1440×900 | fallback · `no-webgl2` | 静态几何预览、状态文案「WebGL 2 不可用 · 已切换为静态几何预览」、重试按钮可见、无重复说明、无 MapLibre 请求 |
| `desktop-globe.png` | 组件裁切（501×670） | live | 仅地球组件：圆框、图版标记、读数、预设/缩放/经纬网控件、状态与署名；无裁切 |
| `tablet-live.png` / `tablet-globe.png` | 768×1024 | live · `balanced` | 400px 宽球体（裁切图 400×571）；`cornerCaption` 隐藏避免压球；裁切图在隐藏移动底栏后拍摄 |
| `mobile-live.png` / `mobile-globe.png` | 390×844 | live · `lite` | 350px 宽球体；单行读数与按钮不横向溢出；裁切图无底栏遮挡 |

> 截图拍摄时 console/page error 均为 0；桌面/平板/手机三视口分别验证 `high` / `balanced` / `lite` 档位与 `data-globe-pr-cap`。样例板复核：1600×5291 PNG，`overflow: 0`、`clipped: []`、6 张拼板图片全部自然尺寸加载（0 破损）、0 error。

### 10.2 自动化结果

- `tsc --noEmit`：0 error；`eslint .`：0 error。
- Vitest：**92/92 通过**（11 文件）：`api` 3、`atlasGlobe` 11、`components` 10、`design-tokens` 25、`errorBoundary` 1、`lightField` 9、`motionSystem` 8、`routeManifest` 5、`search` 5、`shell` 10、`webgl` 5。
- Playwright 全量：**138 条：118 通过 / 20 跳过 / 0 失败**（`PW_CHANNEL=msedge`、`--workers=4`，耗时约 1.8 分钟）；跳过项均为仅桌面项目执行的用例（拖拽/键盘、低端信号注入、滚轮滚动等）。新增 `atlas-globe.spec.ts` 21 条：11 通过 / 10 跳过；`light-field.spec.ts` 18 条：16 通过 / 2 跳过。运行后已 `git checkout -- docs/evidence/task-1.8/visual` 恢复受保护视觉截图。
- Vite build：成功；入口 JS 146.55 kB / gzip 49.35 kB；`react-shell` 314.13 kB / gzip 98.78 kB；`AtlasGlobeCanvas` 1,127.73 kB / gzip 316.60 kB；懒加载 CSS 71.20 kB / gzip 10.24 kB；地图 worker 独立 chunk。构建仅提示 MapLibre 懒加载块体积 >500 kB，不影响首屏与 fallback。
- Maven 后端回归（JDK 25，`mvn -B -ntp test`）：6/6 通过；后端未改。
- 约束门禁：非 `tokens.css` CSS 不含原始颜色/间距/字号/圆角/时长；TSX 不含 `#hex`/`rgb()`/`rgba()` 与内联布局值；Markdown UTF-8 无 BOM、LF、末尾换行、围栏成对、相对链接可解析；`design-tokens.test.ts` 与 Token 校验脚本通过。

## 11. 已知限制与交接

1. **单平台覆盖**：真实浏览器证据均来自本机 Edge/Chromium headless；未覆盖 Safari、Firefox、真实 iOS/Android 触屏与集成显卡。WebGL 2 能力、`webglcontextlost` 与低端信号通过浏览器 API 模拟验证，真机表现留待 Task 2.9 / 9.5。
2. **底图范围**：当前只有 Natural Earth 1:110m 陆地轮廓与数学经纬网，不含国界、地名、城市点、事件或实时图层；这是原型阶段的真实性边界，不应被解读为产品地理数据。
3. **MapLibre 块体积**：`AtlasGlobeCanvas` decoded 约 1.13 MB、gzip 约 316.6 kB，Vite 构建有 >500 kB 提示；因懒加载且在 fallback 零加载，不阻塞首屏。后续若新增图层/插件需重新审计 chunk 体积与首屏资源预算。
4. **运行时降档未在真机触发**：当前桌面三阶段 0 帧 >33ms，帧预算降档只在单测中验证；低端设备下是否频繁降档、降档后的实际帧率与热稳定性需真机验证。
5. **相机边界**：仅支持球面 `globe` 投影与恒定 pitch/bearing；不支持 3D 地形、倾斜视角、离线瓦片源或自定义标注聚合，这些属于后续数据与地图任务。
6. **外部请求**：原型不请求任何外部资源；若后续接入真实瓦片/字体/图例，必须新增来源、许可、署名、网络失败降级与离线测试。
7. **首屏高度**：1440×900 下页面高度 904px，首屏可见 SceneDock 与说明，仅余 4px 级滚动；更矮桌面视口需滚动查看底部说明，这是可接受的响应式行为。
8. **Task 2.8 已交接（不改变本规范契约）**：MUSEUM 沉浸式展馆原型已交付（待用户验收），其 3D 空间展厅使用 Three/R3F 且仅由 M07 按需入口动态导入，不与本规范的 MapLibre 地球同页同时持有 WebGL 上下文；本规范的地球组件、单上下文协调器、fallback、Token 与无障碍契约保持不变。Task 2.8 不修改 Token 总数 493 的既有地球 Token，详见 [`MUSEUM_IMMERSIVE_PROTOTYPE.md`](./MUSEUM_IMMERSIVE_PROTOTYPE.md)。

## 12. 交付校验摘要

- 需求：ATLAS 首页可交互三维地球、镜头预设/缩放/重置/经纬网/拖拽/键盘、三档画质与帧预算降级、无 WebGL 2 等价降级与 context lost 重试、单 WebGL 上下文、真实浏览器与性能证据、规范与样例板。
- 证据：`docs/design/ATLAS_GLOBE_PROTOTYPE.md`（本文件）、`docs/evidence/task-2.7/atlas-globe-specimen.html`、`atlas-globe-specimen-board.png`（1600×5291）、`screenshots/` 8 张、`performance-audit.json`。
- 测试：Vitest 92/92、Playwright 138 条（118 通过 / 20 跳过 / 0 失败）、Vite build 成功、Maven 6/6、tsc/eslint 0 error。
- 当前状态：**已完成**（用户 2026-12-23 回复「继续2.8，加油」验收通过）；下一项任务为 **Task 2.9 响应式设计和无障碍交互检查**，仅在 Task 2.8 验收通过并明确同意后开始。
