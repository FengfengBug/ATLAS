# ADR-0011：前端渲染边界、地图/3D 与 WebGL 降级

> 状态：待用户验收\
> 日期：2026-12-22\
> 决策类型：前端架构 / 渲染 / 无障碍与降级\
> 影响任务：Task 2.3–2.9、3.3、9.5–9.8 及所有前端页面任务\
> 关联验收：`G-03`、`G-04`、`G-05`、`G-06`、`G-07`、`A-01`、`R-02`、`MV-03`、`MV-05`、`C-01`、`Q-04`\
> 上游依据：[`PROJECT_GUIDE.md`](../../PROJECT_GUIDE.md) UI/UX 与第 9 节；[`INFORMATION_ARCHITECTURE.md`](../design/INFORMATION_ARCHITECTURE.md)；[`navigation-route-index.csv`](../design/navigation-route-index.csv)；[`MVP_SCOPE_AND_ACCEPTANCE.md`](../product/MVP_SCOPE_AND_ACCEPTANCE.md)；[`SYSTEM_ARCHITECTURE.md`](../architecture/SYSTEM_ARCHITECTURE.md) 第 9 节

## 背景

ATLAS 强调以三维地球为入口、城市地图、虚拟展馆和 CHRONICLE 时间轴的沉浸体验，但 Task 1.6 明确要求：禁用 WebGL 或不支持 WebGL 时，首页地球、城市地图、虚拟展馆与 CHRONICLE 时间轴都要有可操作替代视图（2D/画廊/列表/文本），核心数据不丢失；三视口响应式与键盘无障碍；性能上避免大资源阻塞首屏。若同时把 MapLibre（地球/地图）和 Three.js/R3F（3D 场景）加载到同一页面，会争抢 WebGL 上下文、增大包体、移动端崩溃风险高。还需要决定动效库（Motion vs GSAP/Lenis）的默认边界，保证页面动效有质感但不牺牲可访问性。

## 决策

1. **技术基线**：React 19.3 + TypeScript 6.0（strict）+ Vite 8.4 + React Router 8.5（数据路由/SPA）+ TanStack Query 5.108；CSS Variables + CSS Modules 设计系统（不使用 Tailwind 类模板）；不启用 SSR/Next.js、不引入 Redux/Zustand。
2. **状态归属**：
   - 服务器状态统一由 TanStack Query 管理（查询键分层、失效策略、Mutation 后更新/失效相关查询）；
   - 可分享的 UI 状态（搜索词 `q`、筛选、时间范围、图层开关、分类、时期、分页、上下文返回参数）放 URL Search Params；
   - 认证状态经 `/api/v1/auth/me` 查询 + Cookie 会话，不存 localStorage token；仅无害 UI 偏好（面板折叠等）可写 localStorage；
   - 表单使用：前端校验提升体验 + 服务端校验为准；ProblemDetail `errors[]` 映射到字段错误。
3. **地图渲染边界**：
   - **MapLibre GL JS 6.23** 统一负责所有地理类渲染：ATLAS 首页使用 `globe` 投影（合规底图/基础光照/事件标记），ROAM 城市页使用 `mercator`；地图只在一个页面实例化一个地图实例；
   - 地图组件必须 `React.lazy` 动态导入（含 MapLibre JS/CSS/worker 由 Vite 打包本地资源），不得进入首屏主包；
   - 地图样式/瓦片来自配置的 OpenFreeMap/OSM 白名单域名；署名控件（OpenFreeMap/OpenStreetMap）默认可见、不可被遮挡；
   - 地图交互必须配套等价 DOM 列表/筛选/详情入口；地图标记点击对应列表项选中并同步 URL 或面板状态。
4. **3D 渲染边界**：
   - Three.js + @react-three/fiber 9.8 仅用于**非地理**的 MUSEUM 虚拟展馆/主视觉等沉浸场景（按需、可选渐进增强）；不得在 ATLAS/ROAM 地理页与 MapLibre 同时运行；同一页面任何时刻最多一套 WebGL 上下文；
   - R3F/Three 模块同样 `React.lazy` 动态导入，仅在用户进入沉浸模式/支持 WebGL 时加载；默认以 DOM 画廊视图呈现展馆与展品（顺序、主题、封面、权利声明、收藏）；
   - 无 WebGL 时跳过 3D 加载请求，不显示空白 canvas 或转圈。
5. **先检测、后加载（WebGL 降级协议）**：
   - `useWebGLSupport()` 在渲染地图/3D 前创建测试 canvas 尝试 `getContext('webgl2') || getContext('webgl')`，并监听目标 canvas 的 `webglcontextlost`/`webglcontextrestored`；
   - 支持：动态 `import` 地图/3D 模块；加载失败或运行中 context lost：卸载 WebGL 组件、保留/切换到等价 DOM 视图、显示非阻塞提示与重试按钮；重试重新检测；
   - 不支持/禁用：直接渲染等价视图，**不下载** MapLibre/Three chunk；
   - 等价视图必须保留核心数据与操作：
     - ATLAS 首页：自然事件列表 + 城市目录 + 图层开关 + 时间筛选（近 24h/7 天）+ 状态/来源徽标 + 进入详情/城市；地图区域替换为说明卡与重试；
     - ROAM 城市：城市地点分类筛选 + 列表 + 详情入口 + 来源/数据状态；地图标记选择通过列表项实现；
     - ROAM 路线：DOM 站点列表 + 拖拽/键盘上移下移按钮 + 直线距离估算标注（始终标注非实际路线）；
     - 虚拟展馆公开页/工作台：DOM 画廊/列表视图 + 顺序/主题/封面/权利声明/收藏 + 工作台拖拽与键盘按钮排序；
     - CHRONICLE：DOM/SVG 时间轴 + 时期切换驱动文明/事件/人物/列表同步；
     - 影视展馆：天然 DOM，无 WebGL 依赖；空名单诚实空态。
6. **动效策略**：
   - **Motion for React 15.0.3** 作为默认 UI 动效（页面过渡、悬停、展开、布局/拖拽反馈），按需引入/LazyMotion 控制包体；
   - GSAP + ScrollTrigger、Lenis **不纳入默认依赖**：仅在 Task 2.x 原型确有复杂滚动叙事场景并获用户确认后引入；不得与 Motion 重复叠加，不接管/劫持页面原生滚动；
   - 所有动效尊重 `prefers-reduced-motion`（禁用/降级非必要位移/缩放/视差）；页面不可见（`document.visibilityState === 'hidden'`）时暂停循环动画与轮询；不做持续粒子/整站玻璃/廉价霓虹。
7. **无障碍与响应式**：
   - 语义化 landmark/标题层级/表格/表单 label、可见 focus 样式、跳至主内容链接、路由切换聚焦管理/标题更新；键盘可完成主导航、搜索、筛选、表单、弹窗关闭、拖拽重排（提供上/下移按钮）、地图替代列表操作；
   - 弹窗/抽屉焦点陷阱与 Esc 关闭、恢复触发点焦点；错误提示 `role=alert`/`aria-live`；确保 1440×900、768×1024、390×844 三视口无横向溢出、主操作不被遮挡；
   - 颜色对比度与 Liquid Glass 材质按设计系统在浅/深/高对比下可读，不依赖颜色单独传达状态（实时/延迟/历史/Demo 徽标同时有文字/图标）。
8. **路由与权限/错误**：
   - 路由树按 `navigation-route-index.csv` 定义，只注册 Task 1.6 启用的 48 P0 + 1 P1 公开路由与必要个人/管理路由；P2 路由不暴露可点击入口或仅 Coming Soon（音乐）；未匹配路由 404 页面；
   - 受保护路由用 loader/守卫调用 `/auth/me`，未登录重定向 `/login?returnTo=<safePath>`；非 ADMIN 访问 `/admin` 显示通用 403/404；
   - 每个路由级 ErrorBoundary 捕获渲染错误（配合根错误页）并显示返回所属世界/搜索/首页；所有请求状态有 loading/empty/error/降级提示，不无限转圈。
9. **API 客户端与安全**：
   - 统一 `fetch` 封装：同源 `credentials: 'include'`、解析 ProblemDetail、携带 CSRF 头（读 `XSRF-TOKEN` Cookie → `X-XSRF-TOKEN`）、401 跳登录（安全 returnTo）；
   - 文本均以 React 文本节点渲染，禁止 `dangerouslySetInnerHTML`；如未来引入 Markdown 必须 sanitize；不在前端存储密码/令牌；`VITE_*` 仅公开配置，不含密钥；构建产物不泄漏 API key。
10. **性能与包体**：
    - 路由级代码拆分；MapLibre/Three 独立懒加载块；图片使用后端 `thumb`/`display` 变体并设置尺寸/懒加载/alt；避免大列表一次渲染；
    - 设计目标：初始壳层 JS（gzip）≤300KB；地图/3D 不阻塞首屏；列表/搜索响应快；动画暂停机制；Task 9.5/9.6 量化测量并记录。

## 后果

### 正面

- MapLibre 与 Three 职责清晰，避免同页 WebGL 上下文冲突与移动端崩溃；
- 先检测后懒加载避免无 WebGL 用户下载大块代码，且首屏快；
- 所有核心页面都有等价 DOM 视图，满足 `G-05`，对 SEO/键盘/读屏/低端设备友好；
- 虚拟展馆始终有 DOM 画廊，不把关键功能绑定在 3D 成功上；
- 默认只引入 Motion 控制包体和动效风格一致性；尊重减少动效与可见性暂停；
- URL 承载筛选/时间上下文，可分享、可返回、可测试。

### 负面 / 权衡

- 维护主渲染与等价 DOM 视图两套展示逻辑，需要组件复用与测试（E2E 必须同时覆盖 WebGL 开/关）；组件设计需以数据/视图模型分离，避免逻辑分叉；
- MapLibre globe 投影与 Three 场景的视觉/性能调优成本高，MVP 先保证可用与降级；GSAP/Lenis 不默认引入可能限制极复杂滚动叙事效果，需原型确认后再加；
- 无 Redux 对复杂跨页草稿状态需要 URL/Context/Query 组合管理，设计需谨慎；
- CSP 对地图瓦片/worker 的白名单需与真实部署域名同步，增加配置维护；
- 纯 SPA 无 SSR，首屏 SEO 非目标（产品 Demo 描述可接受，README/说明诚实）。

## 替代方案

| 方案 | 不选原因 |
| --- | --- |
| Mapbox GL JS | 需要访问令牌/账号与配额条款，违背无需付费/密钥即可启动演示与开源基线 |
| CesiumJS 做地球 | 包体大、学习与配置成本高，MVP 仅需地球交互/图层/时间筛选；MapLibre globe 更轻 |
| Three.js 自建三维地球 | 开发与地理数据/瓦片集成成本高，重复 MapLibre 能力 |
| 同页同时加载 MapLibre + R3F | WebGL 上下文/内存/移动端风险高，性能差且无必要 |
| 包裹整个应用在所有浏览器都使用 DOM 降级 | 失去产品核心沉浸体验；采用“检测支持则增强、否则等价 DOM”渐进增强 |
| 默认引入 GSAP + ScrollTrigger + Lenis | 与 Motion 重叠、增加包体；Lenis 劫持滚动影响无障碍；仅在确有需求并经确认后引入 |
| 使用 Tailwind/组件模板快速搭建 | 与“拒绝快餐模板、高级编辑设计”的产品要求冲突；采用 CSS Modules/Variables 设计系统 |
| JWT/localStorage 存 token | XSS 风险高且与 Cookie 会话决策冲突（见 ADR-0004） |
| WebGL 失败时只显示“浏览器不支持”空白页 | 违反 `G-05`/`G-06`，核心数据与操作不可用 |

## 合规、边界与验收映射

- `G-03`：三视口无溢出/遮挡；`G-04`：键盘可达/语义/可访问性自动化；`G-05`：无 WebGL 等价视图；`G-06`：无空壳，音乐 Coming Soon 无播放器；
- `A-01`/`A-05`/`A-06`：地球加载/失败/无 WebGL 状态、图层面板、时间筛选同步；`R-02`/`R-04`：城市列表降级与路线键盘排序；`MV-03`/`MV-05`：虚拟展馆画廊与升级；`C-01`：时间轴联动/降级；
- `Q-04`：懒加载、暂停不可见动画、无未处理错误；`G-07` 设计走查。

## 验证方式

- 前端单元（Vitest + Testing Library）：
  - `useWebGLSupport` 在 getContext 返回 null/抛错/context lost 时切换降级状态且不调用动态 import；支持时加载模拟组件；
  - API client CSRF/401/ProblemDetail 映射；表单错误映射；时间筛选/URL 同步；键盘排序组件；
- E2E（Playwright）：
  - 正常 WebGL 与注入禁用 WebGL（覆盖 `HTMLCanvasElement.prototype.getContext` 对 webgl/webgl2 返回 null）两套上下文分别跑首页、城市页、虚拟展馆、CHRONICLE；断言核心列表/筛选/详情/收藏/路线/展馆可见可用；
  - 1440×900、768×1024、390×844 三视口截图断言无横向溢出、主操作可见；键盘 Tab/Enter/Esc 流程；`@axe-core/playwright` 无 serious/critical；
  - 模拟 `webglcontextlost` 事件后出现降级视图与提示；拦截地图样式/瓦片请求失败仍可浏览列表；
- 构建产物检查：首屏/地图/3D chunk 分离与 gzip 大小；无 `VITE_*` 密钥；无未处理控制台错误（黄金路径走查）。

## 参考来源

- MapLibre GL JS：<https://maplibre.org/maplibre-gl-js/docs/>
- React Three Fiber 安装/React 19 配对：<https://r3f.docs.pmnd.rs/getting-started/installation>
- Motion for React：<https://motion.dev/docs/react>
- React Router：<https://reactrouter.com/>
- TanStack Query：<https://tanstack.com/query/latest>
- MDN prefers-reduced-motion：<https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion>
- WCAG 2.2：<https://www.w3.org/TR/WCAG22/>
- 信息架构与路由索引：[`INFORMATION_ARCHITECTURE.md`](../design/INFORMATION_ARCHITECTURE.md)；[`navigation-route-index.csv`](../design/navigation-route-index.csv)
