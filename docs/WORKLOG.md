# ATLAS 开发日志与跨 AI 交接（WORKLOG）

> 最后更新：2026-12-23
> 维护规则：每个任务开始、结束、阻塞、验收或架构变化后必须同步更新本文件；下一个接手的 AI 必须首先阅读本文件确认状态。
> 长期规则见 [`../PROJECT_GUIDE.md`](../PROJECT_GUIDE.md) 与 [`../AGENTS.md`](../AGENTS.md)。

---

## 1. 当前快照

| 字段 | 当前值 |
| --- | --- |
| 项目名称 | ATLAS |
| 英文副标题 | A Living Atlas of Earth, Places & Culture. |
| 项目绝对路径 | `D:\Project\Java\ATLAS` |
| GitHub 仓库 | <https://github.com/FengfengBug/ATLAS>（public，Task 1.1 按用户补充指令创建） |
| 项目版本阶段 | 阶段二：视觉设计系统（Task 2.8 待用户验收） |
| 当前任务编号 | **Task 2.8 MUSEUM 沉浸式展馆视觉原型** |
| 当前任务状态 | **待用户验收** |
| 已完成任务 | Task 1.1–1.8 已完成；Task 2.1–2.7 已完成（Task 2.7 于 2026-12-23 由用户回复「继续2.8，加油」验收通过） |
| 下一项任务 | Task 2.9 响应式设计和无障碍交互检查（**未开始**；仅在 Task 2.8 经用户验收并同意后开始） |
| 当前可运行产品 | Task 1.8 已通过用户验收：前端 Web 应用壳层（React 19 + Vite 8，48 条 P0 路由壳、搜索浮层、三视口响应式壳层、独立管理后台壳层）与后端 Spring Boot 4.2.1 + Modulith 2.2.0 最小健康检查骨架（仅 `/actuator/health`）；Task 2.1 已交付品牌视觉方向文档与原创情绪图；Task 2.2 已将现有壳层样式迁移为 Design Token（Task 2.8 后共 493 个唯一 Token）；Task 2.3 已交付导航/布局/基础组件规范与共享组件（已完成）；Task 2.4 已交付 Liquid Glass 材质规范、材质样例板、性能审计、`useGlassSpotlight` 与壳层/组件玻璃落地（已完成）；Task 2.5 已交付动态背景与光场规范、样例板、性能审计与 WebGL1 光场（已完成）；Task 2.6 已交付滚动/视差/动效规范、样例板、性能审计、`motionPolicy.ts`/`motionEngine.ts`、`motion.css`、12 个动效 Token、路由视图/滚动进度条与 reveal/视差标记（已完成）；Task 2.7 已交付 MapLibre GL JS 6.23.1 `globe` 三维地球原型、本地 Public Domain Natural Earth 1:110m 陆地底图、13 个地球 Token、三档画质与性能降级、无 WebGL 2 等价 fallback、单 WebGL 上下文与光场静态让位联动、规范/样例板/截图/审计（Vitest 92/92，Playwright 138 条中 118 通过 / 20 跳过；已完成）；Task 2.8 已交付 MUSEUM 沉浸展馆视觉原型（M04 真实导览 3 章 × 2 原创 SVG 图版、M07 虚拟展馆“潮线之间” 5 件作品与四主题、按需 Three/R3F 空间展厅、30 个 MUSEUM Token、规范/样例板/20 张截图/性能审计；Vitest 107/107，Playwright 171 用例中 136 通过 / 35 跳过，Maven 6/6；待用户验收），未改后端与业务；仍无数据库、无业务数据、无认证、无外部数据接入 |

---

## 2. 任务状态总览

| 任务 | 名称 | 状态 |
| --- | --- | --- |
| 1.1 | 项目目录初始化与开发基线建立 | 已完成 |
| 1.2 | 优秀设计案例研究与视觉参考库建立 | 已完成 |
| 1.3 | 产品信息架构与全局导航体系设计 | 已完成 |
| 1.4 | 核心业务领域建模与模块边界确定 | 已完成 |
| 1.5 | 外部数据来源、API 和版权合规研究 | 已完成 |
| 1.6 | MVP 范围与各模块验收标准确定 | 已完成 |
| 1.7 | 关键技术架构方案与 ADR 文档制定 | 已完成 |
| 1.8 | Web 应用壳层与初始工程脚手架（阶段一衔接任务，纳入后总任务 80 项） | 已完成 |
| 2.1 | 品牌视觉方向与设计基准确定 | 已完成 |
| 2.2 | 色彩、字体、间距和材质设计 Token 建立 | 已完成 |
| 2.3 | 导航、布局和基础交互组件设计 | 已完成 |
| 2.4 | Liquid Glass 材质和组件效果实现 | 已完成 |
| 2.5 | 动态背景和光场交互原型 | 已完成 |
| 2.6 | 滚动阻尼、视差与动画系统 | 已完成 |
| 2.7 | ATLAS 三维地球视觉原型 | 已完成 |
| 2.8 | MUSEUM 沉浸式展馆视觉原型 | **待用户验收** |
| 2.9–9.10 | 其余阶段任务（详见 `PROJECT_GUIDE.md` 第 15 节） | 未开始 |

> 状态规则：开始前改「进行中」；完成后改「待用户验收」；只有用户明确接受上一任务后，才改为「已完成」并进入下一任务。AI 不得自行宣布任务已完成。

---

## 3. 当前技术方案（Task 1.7 已定基线，已通过用户验收）

| 领域 | 当前基线 | 状态 |
| --- | --- | --- |
| 前端 | Node 24 LTS；React 19.3；TypeScript 6.0.x；Vite 8.4；React Router 8.5；TanStack Query 5.108；MapLibre GL JS 6.23（ATLAS 地球 globe / ROAM 地图 mercator）；three 0.188.0 + @react-three/fiber 9.8.2（Task 2.8 锁定，仅 MUSEUM 非地理沉浸场景、按需懒加载）；Motion for React 15；CSS Variables / CSS Modules；GSAP/Lenis 仅条件引入 | ADR-0001/ADR-0011 已接受；Task 1.8 预锁定骨架版本，Task 2.7 / 2.8 已安装并验证地图与 3D 依赖，Task 3.3 复核 |
| 后端 | JDK 25 LTS；Spring Boot 4.2.1；Spring Modulith 2.2.0；Spring Security 7 / Session JDBC；JPA + Hibernate Spatial 7 + JdbcClient；Spring MVC；Maven 3.9.9 Wrapper；springdoc-openapi 3.3.0（OpenAPI 3.1 / RFC 9457）；Flyway；Caffeine；TwelveMonkeys 3.15.3；AWS SDK v2 S3 2.58.x | ADR-0001/0003/0004/0005 已接受；Task 1.8 预锁定骨架版本，Task 3.1 复核；回退组合 4.1.4 + Modulith 2.1.3 |
| 数据库与对象存储 | PostgreSQL 18.7 + PostGIS 3.7.0 + pg_trgm（每模块独立 schema + `platform`，无跨模块 FK/JOIN）；RustFS 1.x 私有桶（替代 MinIO OSS）；Caffeine 仅短缓存 + PostgreSQL 持久快照 | 尚未安装或初始化；Task 3.5/3.7 处理；当前机器无 Docker（R-21，用户已授权后续任务按需自行安装） |
| 消息与异步 | MVP 不引入 Redis/MQ；搜索投影使用事务内同步应用事件；外部数据由模块内定时/导入任务写持久快照；P2 通知再评估 Spring Modulith 持久化事件/轮询 | ADR-0006/0007 已接受 |
| 部署与测试 | 开发：Vite 5173 代理 + Spring Boot 8080 + Compose PostgreSQL/RustFS；演示：单 JAR 同源托管 SPA；MVP 不引入 Nginx；JUnit/AssertJ/Testcontainers + Modulith/ArchUnit + Vitest/Testing Library + Playwright 三视口/WebGL 禁用/axe；CI 在 Task 3.8 落地 | ADR-0012 已接受；Docker 缺失为前置阻塞 R-21（已获用户安装授权） |
| 架构模式 | 模块化单体（Modular Monolith）+ 外层 `app` 组合根；11 个业务/支撑模块 + `shared`；E01–E39 依赖边不变；两项白名单跨模块事务（首次建馆授予 CREATOR、管理员治理+审计）；Spring Modulith + ArchUnit 自动强制 | ADR-0002/0004/0008/0009/0010 已接受；Task 3.4 落地架构测试 |

---

## 4. 已确定的关键决策与原则

1. **文档即事实来源**：`PROJECT_GUIDE.md`、`AGENTS.md`、`docs/WORKLOG.md`、`docs/decisions/`、`docs/research/` 共同承担跨 AI 交接，不依赖聊天记忆。
2. **一次只执行一个子任务**，完成后必须进入「待用户验收」，等待用户明确同意后才能标记「已完成」并开始下一任务。
3. **Java 主体 + 模块化单体**：初期不拆微服务，不为技术名词提前引入消息队列、数字孪生等复杂组件。
4. **真实数据与 Demo 严格区分**：实时、延迟、历史、Demo 四类状态要有明确标识；来源与版权可追溯。
5. **影视展馆严格由用户策展**：唯一入口为 `data/curation/film-tv-list.txt`；AI 不得擅自添加影视作品或未授权图片；当前名单为空。
6. **真实场馆与用户虚拟展馆严格区分**，不得造成虚假机构背书；音乐展馆当前只预留 Coming Soon 入口，不实现播放/音乐库/音乐管理功能。
7. **NEXUS 为未来扩展方向**，当前不建立正式任务、不开发数字孪生与智能建筑业务。
8. **视觉与交互是一等要求**：拒绝管理后台模板、廉价霓虹、过度粒子、全站玻璃和无意义动画；前端必须实际运行并视觉检查。
9. **Task 1.1 仅建立初始化基线**：只做环境真实检查、目录、治理文档、影视名单模板、参考索引与用户补充要求的 GitHub 仓库创建；不提前创建完整前后端工程、数据库或 Docker 环境。
10. **GitHub 仓库按用户补充要求创建**：`https://github.com/FengfengBug/ATLAS`（public）。正式分支、提交、PR 与版本管理规范仍属于 Task 3.2，保持「未开始」。
11. **Task 1.4 领域建模基线（已通过用户验收）**：11 个限界上下文 + `shared` 共享内核；核心探索 4 个（`atlas`/`roam`/`museum`/`chronicle`），支撑/通用 7 个（`identity`/`media`/`collection`/`community`/`notification`/`search`/`admin`）；35 个聚合根 + 1 个只读搜索投影。
12. **领域边界与真实性规则模型化**：`media` 统一拥有 `MediaAsset`/`RightsRecord`/`SourceRecord`；`museum.real`/`museum.virtual`/`museum.film` 严格隔离，音乐仅 Coming Soon 无领域模型；`Chronicle` 历史地点/时间不使用现代区域边界；`collection` 只存 `EntityRef` 与展示快照；`community` 独立承接评论/评分/关注。
13. **模块依赖单向无环**：`shared` → `identity`/`media` → 核心上下文（`museum` → `roam` → `atlas`/`chronicle`）→ 下游支撑（`collection`/`community`/`notification`/`search`）→ `admin`；核心只读端口仅 `atlas → roam`、`roam → museum`、`chronicle → roam` 三条；禁止跨模块直表/跨模块写事务。
14. **Task 1.5 外部数据与版权基线（已通过用户验收）**：24 个候选来源完成官方条款核查并写入 `docs/research/data-source-registry.csv`；采用 USGS、Natural Earth、Met、Cleveland 等明确开放来源；有条件接入 NASA EONET/GIBS、Open-Meteo（仅非商业免费档）、OpenFreeMap、OSM ODbL、AIC/Smithsonian/Europeana 与逐条权利来源；**拒绝 Nominatim 公共实例、OSRM Demo、TMDB API**；影视仅名单驱动 + 原创占位；所有外部来源/媒体必须分别关联 `SourceRecord`/`RightsRecord`，密钥仅环境变量。
15. **Task 1.6 MVP 范围与验收基线（已通过用户验收）**：`docs/product/MVP_SCOPE_AND_ACCEPTANCE.md` 与 `mvp-acceptance-index.csv` 定义 68 条验收项（P0 64、P1 4）；61 条受控路由中 48 条 P0 启用、1 条 P1（`AD03` 只读来源台账）、12 条 P2 隐藏；种子下限为 ≥3 城市（≥2 国、每城 ≥6 地点）、≥4 真实场馆、≥8 件 CC0/公有领域作品（≥2 开放来源）、≥2 个真实导览（每个 ≥3 作品）、≥3 文明/≥6 事件/≥4 人物/≥3 时期；影视真实名单保持为空；`CREATOR` 为 MVP 简化能力角色（首次创建虚拟展馆时服务端授予，Task 8.2 复核）；现有 79 项任务编号与顺序不变，P2 不进入 MVP 导航。
16. **Task 1.7 架构方案与 ADR 基线（已通过用户验收）**：采用模块化单体 + 外层 `app` 组合根、11 模块独立 PostgreSQL schema（无跨模块 FK/JOIN）、JDK 25 LTS + Spring Boot 4.2.1 + Spring Modulith 2.2.0、Spring Session JDBC + Cookie 会话（无 JWT/Redis）、RustFS 1.x 私有桶（替代 MinIO OSS）、PostgreSQL `pg_trgm` 同步事务搜索投影、外部数据持久快照+Caffeine+按源降级、MapLibre 与 R3F 不同页分工+无 WebGL 等价 DOM 视图、本地 Compose + Testcontainers/Playwright 测试门禁；12 篇 ADR（ADR-0001–ADR-0012）记录全部决策，39 条模块依赖边不变；两项跨模块事务白名单（首次建馆授予 CREATOR、管理员治理+审计）。
17. **Task 1.8 Web 应用壳层与初始工程脚手架（已通过用户验收）**：前端落地 React 19.3.1 / TypeScript 6.0.3 / Vite 8.4.5 / React Router 8.5.5 / TanStack Query 5.108.9 / Motion 15.0.3，采用暖纸编辑式页面 + ATLAS 深色球体几何舞台 + 克制液态玻璃（仅 ContextBar、搜索浮层、场景 Dock），实现 48 条 P0 路由壳（P1 AD03 与 12 条 P2 不暴露）、桌面 WorldRail / ContextBar 与移动端顶栏/底栏、搜索浮层（Ctrl/⌘+K、Esc 焦点还原）、独立管理后台壳层、错误边界与 403/404/500、无 WebGL 静态降级、诚实空态；后端落地单 Maven 模块 Spring Boot 4.2.1 + Spring Modulith 2.2.0 + JDK 25 骨架，含 `app` 开放模块、`shared` 共享模块与 11 个模块 `api`/`internal` 包骨架，仅暴露 `/actuator/health`，不接数据库/认证/业务 API；JDK 25（Temurin 25.0.5.1+2）已安装，Node 24.15.0 可显式调用；Task 1.8 写入 `PROJECT_GUIDE.md` 后任务总数为 80 项；用户 2026-12-22 回复「继续执行2.1」视为验收通过。
18. **Task 2.1 品牌视觉方向与设计基准（已完成）**：选定「活态矿物图集（The Living Mineral Atlas）」为最终方向，核心视觉公式为「经纬 × 地层 × 纸页」；对比 A 活态矿物图集（28/30，选定）/ B 沙漠田野手记（22/30，辅语言）/ C 空灵潮汐仪器（20/30，辅语言）；输出 `BRAND_VISUAL_DIRECTION.md`、`MOODBOARD.md`、`MODULE_VISUAL_BASELINE.md`、14 行 `module-visual-baseline-index.csv`、8 张原创情绪图与资产说明；沿用 Task 1.8 暖纸编辑/矿绿深墨舞台/克制玻璃，并发现登记 Task 2.2 必须修正的对比度问题（`--text-muted` 在 `paper-50` 上 4.23:1、`--ochre-600` 4.15:1）；Task 2.1 不改前端/后端代码与 Design Token；用户 2026-12-22 回复「继续2.2」视为验收通过。
19. **Task 2.2 Design Token 系统（已完成）**：`frontend/src/styles/tokens.css` 重写为 8 层 413 个唯一 Token（Primitives / Semantic / Material / Typography / Spacing / Shape / Elevation / Motion），单一事实来源；延续暖纸 + 深墨舞台 + 矿绿/赭石/陶土/石板蓝世界强调，玻璃仅控制层（blur 18px、saturate 138%，`prefers-reduced-transparency` 降级为不透明纸/墨）；`--text-muted` 改为 `#5f6a64`（paper-50 4.99:1）、赭石语义文字/状态改为 `--ochre-700 #855b2c`（5.28:1）、`--focus` 用 `--ochre-600 #9a6a34`（非文字 4.15:1）、深底焦点 `--ochre-300`（11.67:1）；7 类状态 Chip 合成背景 4.81–7.96:1、深底文字 0.56 以上 ≥4.83:1；新增 `--viz-light/dark-1..8` 分类色板（浅底 ≥4.15、深底 ≥7.79）与连续/发散色阶；字体采用系统栈 + OFL 1.1 开源回退，不加载第三方 CDN/二进制；全部 22 个非 token CSS 与 41 个 TSX 原始颜色/字号/间距/圆角/阴影/模糊/动效字面量清零；新增 17 项 `design-tokens.test.ts` 门禁、`DESIGN_TOKEN_SYSTEM.md` 与 Token 样例板；不实现 Task 2.3+ 组件/原型/业务；用户 2026-12-23 回复「继续2.3」视为验收通过。
20. **Task 2.3 导航、布局与基础组件（已完成）**：壳层切换点定为 `900px`（<900px 使用移动顶栏/底栏，≥900px 使用 WorldRail + ContextBar）；WorldRail 保持手动折叠不做、创建入口不加、激活项三重视觉编码（文字/矿绿标记/背景 + `aria-current`）；ContextBar 使用 `ContextBreadcrumb`（≤4 级全显、>4 级首级 + `…` 展开 + 末两级）；移动顶栏在非世界首页显示「返回{世界名}首页」，底栏保留 5 项；基础组件统一为 `Button` / `ButtonLink` / `ButtonAnchor`（primary/accent/ghost/ghostDark、md 44px / sm 36px）、`IconButton`（必填 `label`）、`Kbd`、`ModuleTabs`（最多 5 项，MuseumTabs 改薄封装）、`SceneDock`、`PageFrame`；旧 `.btn` 全局类清零并全页面迁移；新增 `docs/design/NAVIGATION_AND_COMPONENTS.md`、`docs/evidence/task-2.3/` 样例板与 8 项 `components.test.tsx`；不改后端、路由结构与业务边界；用户 2026-12-23 回复「通过，继续2.4」验收通过。
21. **Task 2.4 Liquid Glass 材质与组件效果（已完成）**：采用 CSS `backdrop-filter` + 分层渐变 + 指针高光路线，不采用 SVG 位移滤镜或 WebGL 折射，不宣称复刻 Apple 原生材质；`--glass` 由 0.72 校准为 `rgba(247, 243, 234, 0.82)`，新增 sheen/refraction/pointer/spot/inner 与 bar 阴影共 15 个 Token（Task 2.4 后总 Token 428）；`global.css` 的 `.glassSurface` 由基底 + `::before` 折射/sheen + `::after` 指针径向高光 + `@supports` 模糊组成，伪层 `z-index:-1`、`pointer-events:none`；`useGlassSpotlight` 以 ref + 单次 rAF 写 CSS 变量，无 React state、无循环动画，在 reduced-motion / reduced-transparency / coarse pointer / touch 下禁用；`SceneDock` 新增 `tone="light|dark"`，首页切 `tone="dark"` 并配 `StatusChip onDark`；`ContextBar`、`MobileBars`、`SearchOverlay`、按钮/键帽/标签页接入内高光与文字对比度修正；搜索打开时 `AppShell` 写 `data-search-open="true"` 暂停壳层模糊、只保留 `.glassOverlay` 1 层；≤899px 关闭 `#main-content .glassSurface` 模糊，保证任意视图可见模糊 ≤2 层；三层降级（`@supports not` 不透明纸/墨、`prefers-reduced-transparency` 关模糊与伪层、`prefers-reduced-motion`/粗指针关高光）；可读性实测浅色玻璃最坏深底正文 9.86:1 / 次级 4.97:1，深色玻璃仅深舞台且次级 ≥8.04:1，玻璃正文禁用 `--text-muted`；新增 `LIQUID_GLASS_MATERIAL.md`、`docs/evidence/task-2.4/` 材质样例板（1600×2544）与 `performance-audit.json`（3 轮 × 2.4s：静止/交互 0 长任务、0 超 33ms 帧、布局 0）；Vitest 59/59、Playwright 81 条中 77 通过 / 4 条仅桌面测试跳过、Vite build 成功、Maven 6/6；用户 2026-12-23 回复「确认验收，继续2.5」验收通过。
22. **Task 2.5 动态背景与光场交互原型（已完成）**：采用 WebGL1（GLSL ES 1.00）单全屏 quad 片元 Shader，无新依赖；仅作用于 ATLAS 首页 `.stage` 最底层（`z-index: 0`、`aria-hidden`、`pointer-events: none`、`contain: layout paint`），不新增 `.glassSurface` 或模糊层；调色来自 4 个新 Token（ink `#081112`、cool `#2f6b64`、warm `#d0a26b`、strata `#e3c69c`），Shader 输出 clamp 至 `vec3(0.62, 0.58, 0.46)`（含半粒噪点最坏值 0.627/0.587/0.467）；新增 10 个光场 Token（总 Token 438），运行时变量白名单新增 `--light-pointer-x/y/speed`、`--light-scroll`、`--light-input`；性能预算为 30fps 绘制上限（`LIGHT_FIELD_FRAME_CAP`）、≤360,000 后备像素（`LIGHT_FIELD_MAX_PIXELS`）、DPR ≤1.25，页面隐藏/舞台不可见即停 rAF，`webglcontextlost` 降级；canvas opacity 0.82 + 90° 遮罩（strong 0.88 → mid 0.78 @46% → soft 0.72，≤899px mobile 0.80）保证最坏边界下正文 7.19:1、次级 7.34:1、最弱 `--text-on-dark-faint` 4.73:1、ghost 3.34:1；输入响应为指针视差 + 短时 flare、滚动纵向相位 + 矿层漂移、`SearchOverlay` 非空输入触发事件总线 → 同心纹 ripple；遥测写本地白名单 CSS 变量与 `data-light-signal`（idle|pointer|scroll|input），每 100ms 最多一次；能力检测顺序 `prefers-reduced-motion` → `prefers-reduced-transparency` → WebGL，五类静态降级（no-webgl / reduced-motion / reduced-transparency / shader-error / context-lost），静态路径不创建 canvas；真实 Edge 159 headless 验证 WebGL1 ANGLE RTX 4060 Laptop 进入 shader 模式、缓冲 765×470（359,550 px）、CSS 1362×836；新增 `lightField.test.tsx` 6 项、`design-tokens.test.ts` 两项（共 23）、`e2e/light-field.spec.ts` 18 条；性能审计 3 阶段 ×3 轮 ×2.4s：rAF 中位 165.2/164.7/165.2 fps，Shader 绘制 27.5/27.5/29.1 draws·s⁻¹（≤30），长任务 0/0/0，输入阶段 3 帧 >33ms 来自测试脚本高频输入/清空触发的搜索浮层重排；Vitest 67/67、Playwright 99 条中 93 通过 / 6 跳过、Vite build 674 modules、Maven 6/6；新增 `DYNAMIC_BACKGROUND_AND_LIGHT_FIELD.md`、`docs/evidence/task-2.5/` 光场样例板（1600×2580）与 `performance-audit.json`；不提前实现 Task 2.6 动效编排、Task 2.7–2.8 三维原型或业务功能。用户 2026-12-23 回复「继续2.6」验收通过，`DYNAMIC_BACKGROUND_AND_LIGHT_FIELD.md` 已同步为已完成并注明 Task 2.6 未改光场文件。
23. **Task 2.6 滚动、视差与动效编排（已完成；用户 2026-12-23 回复「继续2.7」验收通过）**：不引入 Lenis/GSAP，采用原生滚动 + 单个应用级轻量运行时；新增 `motionPolicy.ts`（`MotionMode='full'|'lite'|'reduced'`，`resolveMotionMode` 优先级 reduced-motion → `reduced`、粗指针或宽度 `<900` → `lite`、否则 `full`；常量 `MOTION_DAMPING_RATE=11`、`MOTION_MAX_FRAME_DELTA_MS=50`、`MOTION_FRAME_INTERVAL_MS=1000/60`、`MOTION_SETTLE_EPSILON=0.0008`、`MOTION_MAX_PARALLAX_NODES=12`、`MOTION_BREAKPOINT_PX=900`、`MOTION_VELOCITY_CLAMP=2`；纯函数 `normalizeScrollProgress`、`dampScroll`、`scrollVelocity`、`computeParallaxProgress`）与 `motionEngine.ts`（`mountMotionSystem`：passive `scroll`/`resize`、两个 `matchMedia` change、`MutationObserver`；不调用 `preventDefault`、不改写原生滚动位置；full 下滚动/收敛期间 rAF、60fps 节流、dt 截断 50ms、指数阻尼无过冲、收敛吸附并停 rAF，写 `<html>` 的 `--scroll-progress`/`--scroll-damped`/`--scroll-velocity` 与最多 12 个视差节点局部 `--parallax-progress`；lite 不启动 rAF/视差仅同步原始进度；reduced 不启动 rAF、无视差、揭示元素直接 visible；IO threshold 0.08、rootMargin `0px 0px -6% 0px`，visible 后 unobserve；卸载清理）；新增 `motion.css`（reveal/page-enter keyframes、`data-reveal-order="1..5"` 60ms 错峰、full 视差原语、reduced 与 `@media (prefers-reduced-motion: reduce)` 强制 animation/transition/translate none 与 reveal opacity 1；不含 `backdrop-filter`/`.glassSurface`）；新增 12 个 Token（总 Token 450，`--dur-reveal`、`--dur-page`、`--ease-reveal`、`--motion-reveal-distance`、`--motion-reveal-distance-lite`、`--motion-reveal-stagger`、`--motion-page-distance`、`--motion-parallax-far/near/art/orbit`、`--motion-progress-height`，reduced-motion 下时长退化、距离归零），运行时白名单新增 `--scroll-progress`、`--scroll-damped`、`--scroll-velocity`、`--parallax-progress`；`AppShell` 增加 `.routeView`（`key={location.pathname}`、`data-route-view`）、根节点 `data-motion-root` 与路由切换 `window.scrollTo({top:0,left:0,behavior:'instant'})`，`ContextBar` 末尾增加 `data-testid="scroll-progress"` 2px 进度条，`PageIntro`/`AtlasHomePage`/`MuseumOverviewPage`/`RoutePlaceholder` 挂 reveal 与视差标记；曾试给根变量加 `@property` 并把进度条改局部变量，性能审计发现滚动阶段 RecalcStyle 升至约 1362.96ms/404 次、Task 1472.7ms，已全部回退并在规范如实记录；最终性能审计 3 阶段 ×3 轮：idle 165.1fps / 0 长任务 / 0 掉帧、scroll 159.5fps / 0 长任务 / 0 掉帧 / RecalcStyle 392.6ms/456 次 / Layout 0、settled 165.1fps / 0 长任务；Vitest 76/76（10 文件）、Playwright 117 条中 107 通过 / 10 跳过（`--workers=4`）、Vite build 677 modules（主 CSS 69.13 kB / gzip 13.57 kB）、Maven 6/6；新增 `SCROLL_AND_MOTION_SYSTEM.md`、`docs/evidence/task-2.6/` 动效样例板（1600×2892）与 `performance-audit.json`；不提前实现 Task 2.7–2.8 或业务功能。

---

## 5. 实际开发环境检查记录（2026-12-22）

### 5.1 系统与路径

| 检查项 | 实际结果 |
| --- | --- |
| 操作系统 | Microsoft Windows 11 家庭版 中文版，版本 `10.0.26200`，64 位 |
| Shell | PowerShell 7.6.4（当前执行环境） |
| `D:\Project\Java` 是否存在 | 存在（目录）；原有内容：`.idea`、`Java-homework`、`qizhao`、`products.txt`，本次未修改或删除其中任何用户文件 |
| `D:\Project\Java\ATLAS` 是否存在（开始前） | 不存在；已新建 |
| 读写权限 | 对 `D:\Project\Java` 创建/写入/读取/删除探针文件成功（`RW_OK`）；ATLAS 目录内文件均实际写入并校验 |
| 当前环境时间 | 2026-12-22 17:56（UTC+8，China Standard Time） |

### 5.2 工具版本

| 工具 | 是否检测到 | 实际版本 | 解析路径 / 备注 |
| --- | --- | --- | --- |
| Java（java） | 是 | 21.0.5 LTS（2024-10-15 LTS） | `C:\Program Files\Java\jdk-21\bin\java.exe`；`JAVA_HOME=C:\Program Files\Java\jdk-21`；**尚未安装 JDK 25** |
| javac | 是 | 21.0.5 | `C:\Program Files\Java\jdk-21\bin\javac.exe` |
| Maven（mvn） | 是 | Apache Maven 3.9.9 | `E:\Maven\apache-maven-3.9.9\bin\mvn.cmd`；运行于 Java 21.0.5 |
| Node.js（node） | 是 | v22.23.2 | 当前 PATH 解析为 `C:\Users\XieYufeng\AppData\Local\Doubao\User Data\sandbox_runtime\bases\443d029cf52a32ab98529bf54f395ce1\node\node.exe`；系统另存在 `C:\nvm4w\nodejs\node.exe` 与 `C:\Program Files\nodejs\node.exe`（版本未在本次确认） |
| npm | 是 | 10.9.8 | 当前解析为 sandbox_runtime 下 `npm.ps1` |
| pnpm | 否 | — | 未检测到（`NOT_FOUND`） |
| Git | 是 | 2.50.1.windows.1 | `F:\Git_\Git\cmd\git.exe`；凭据助手为 `manager` |
| Git 全局身份 | 未配置 | — | 全局 `user.name` / `user.email` 为空；仅配置了 `credential.https://github.com.username=FengfengBug`、`init.defaultBranch=main` 等 |
| Python（python） | 是 | 3.13.16 | 当前 PATH 解析为 sandbox_runtime 下 `python.exe` |
| Python Launcher（py） | 是 | 3.10.6 | `C:\Windows\py.exe` |
| Docker | 否 | — | 未检测到（`NOT_FOUND`） |
| GitHub 账号 | 是 | `FengfengBug`（GitHub user id: 336442376） | 通过 GitHub 连接器确认；已创建 public 仓库 `FengfengBug/ATLAS` |

> 说明：以上为 Task 1.1 开始时的历史环境记录。Task 1.8 已按用户明确授权安装 JDK 25（Eclipse Temurin 25.0.5.1+2，`D:\Tools\Java\jdk-25.0.5.1+2`），并实际使用 Node 24.15.0（`C:\nvm4w\nodejs\node.exe`）完成前端构建、测试与视觉走查；Docker 仍未安装，用户已授权在后续 Task 3.5/3.7 需要时自行安装。详见 5.3。

### 5.3 Task 1.8 环境更新（2026-12-22）

| 工具 | 更新结果 |
| --- | --- |
| JDK | Eclipse Temurin **25.0.5.1+2 LTS** 已安装到 `D:\Tools\Java\jdk-25.0.5.1+2`；用户级 `JAVA_HOME` 与 PATH 已更新；后端 Maven 编译、测试、打包与 `java -jar` 启动均实际通过 |
| Maven | Apache Maven 3.9.9（`E:\Maven\apache-maven-3.9.9\bin\mvn.cmd`）在 JDK 25 下执行正常；已在 `backend/` 生成 Maven Wrapper 3.3.4（`mvnw`、`mvnw.cmd`、`.mvn/wrapper/maven-wrapper.properties`，`distributionType=only-script`，指向 Maven 3.9.9），并实际执行 `.\mvnw.cmd -v` 验证成功（发行包下载至 `C:\Users\XieYufeng\.m2\wrapper\dists`） |
| Node.js / npm | 系统 `C:\nvm4w\nodejs\node.exe` 实测为 **v24.15.0**、npm 10.9.8；Agent 默认 PATH 可能命中内置 Node 22.23.2，Task 1.8 均通过显式 `C:\nvm4w\nodejs\node.exe` 或在命令前拼接 PATH 执行 |
| 浏览器自动化 | `frontend/node_modules` 已安装 `@playwright/test 1.66.1`；Playwright Chromium 下载较慢，本机端到端与截图验证使用已安装 Microsoft Edge（`PW_CHANNEL=msedge`）；项目默认仍为 Chromium，其他环境执行 `npx playwright install chromium` 后可直接运行 |
| Docker | 仍未安装；Task 1.8 不依赖 Docker；用户已明确授权后续任务按需自行安装 Docker 等工具（见 R-21） |

---

## 6. Task 1.1 执行记录（历史）

### 6.1 任务信息

- **任务编号**：Task 1.1
- **任务名称**：项目目录初始化与开发基线建立
- **阶段**：阶段一：产品定义与项目治理
- **开始执行时间**：2026-12-22 17:56（UTC+8）
- **开始状态**：进行中
- **执行完成时间**：2026-12-22 18:00（UTC+8，收尾校验阶段）
- **执行完成状态**：**待用户验收**
- **边界**：仅环境检查、目录初始化、治理文档、影视名单模板、参考资料索引，以及用户明确补充的 GitHub 仓库创建；不包含前后端业务工程。

### 6.2 本次新增文件

| 文件 | 作用 |
| --- | --- |
| `AGENTS.md` | 未来 AI 入口规则、阅读顺序、单任务与验收制度、交接检查清单 |
| `README.md` | 项目简介、愿景、模块、技术栈概览、目录说明、开发阶段与当前真实状态 |
| `PROJECT_GUIDE.md` | 完整项目开发说明书、设计/技术/数据/安全/工程规范、跨 AI 协作与完整 79 项任务清单（Task 1.1 执行时状态；现已由用户验收为已完成，见 6.6） |
| `.gitignore` | 环境密钥、IDE、依赖、构建产物、缓存与临时文件忽略规则 |
| `.editorconfig` | UTF-8、LF、缩进与语言格式约定 |
| `data/curation/film-tv-list.txt` | 用户手动填写的影视展馆名单模板；UTF-8；初始名单为空，仅注释说明与格式示例 |
| `docs/WORKLOG.md` | 本文件：当前状态、环境实测、Task 1.1 记录、风险与交接 |
| `docs/research/REFERENCES.md` | 官方技术文档、设计平台与 9 个公开设计案例研究及 ATLAS 应用结论 |
| `frontend/.gitkeep`、`backend/.gitkeep`、`infra/.gitkeep`、`assets/references/.gitkeep`、`assets/licensed/.gitkeep`、`docs/design/.gitkeep`、`docs/architecture/.gitkeep`、`docs/decisions/.gitkeep` | 保留空目录占位；对应目录尚无业务实现 |

### 6.3 本次新增目录

`frontend/`、`backend/`、`infra/`、`data/curation/`、`assets/references/`、`assets/licensed/`、`docs/design/`、`docs/architecture/`、`docs/decisions/`、`docs/research/`。

### 6.4 GitHub 仓库（用户补充指令）

- 远程仓库：<https://github.com/FengfengBug/ATLAS>
- 创建结果：成功，public，`autoInit=false`，默认分支 `main`（空仓库）
- 本地 Git 与远程同步：已完成本地基线与首次推送。本地仓库初始化于 `main` 分支，初始提交为 `802260a`（`chore: initialize ATLAS governance baseline (Task 1.1)`），`origin` 指向 <https://github.com/FengfengBug/ATLAS.git> 并已推送至 `origin/main`；
- 仓库级 Git 身份：仅在本仓库设置 `user.name=FengfengBug`、`user.email=336442376+FengfengBug@users.noreply.github.com`，未修改全局 Git 身份；
- 边界说明：本次仅为同步 Task 1.1 基线做最小 Git 初始化；正式的分支、提交、PR 与版本管理规范仍属于 **Task 3.2（未开始）**。

### 6.5 验收标准对照（Task 1.1 执行时点）

| 验收项 | 状态 |
| --- | --- |
| 成功确认项目目录实际访问情况与读写权限 | 已完成（见第 5 节） |
| 项目基础目录已建立 | 已完成 |
| `PROJECT_GUIDE.md` 完整创建并包含详细产品、规则和完整任务清单 | 已完成 |
| `AGENTS.md` 已建立 | 已完成 |
| `README.md` 已建立 | 已完成 |
| `film-tv-list.txt` 已建立且初始名单为空 | 已完成（UTF-8 校验后确认） |
| `WORKLOG.md` 已建立并正确记录环境与执行状态 | 已完成 |
| `REFERENCES.md` 已建立 | 已完成 |
| 所有任务状态初始正确（仅 Task 1.1 待验收） | 已完成 |
| 文档内容无明显相互矛盾 | 已完成（当时核对；79 项任务为 Task 1.1 待验收、其余 78 项未开始，后于 6.6 由用户验收 Task 1.1） |
| 中文无乱码、文件可正常打开 | 已完成（8 个文本文件均严格按 UTF-8 解码成功，无 BOM、无替换字符，LF 换行） |
| 所有目录和文件已通过实际检查 | 已完成（目录、文件清单、影视名单为空、Git 状态与远程推送均已检查） |
| GitHub 仓库已创建 | 已完成（public；`main` 分支已推送，初始提交 `802260a`） |

### 6.6 用户验收（2026-12-22）

- 用户明确回复「继续执行1.2」，按验收制度视为接受 Task 1.1 的执行结果；
- Task 1.1 状态由「待用户验收」更新为 **「已完成」**；
- 按规则开始下一项 **Task 1.2 优秀设计案例研究与视觉参考库建立**，并先标记为「进行中」。

---

## 7. Task 1.2 执行记录

### 7.1 任务信息

- **任务编号**：Task 1.2
- **任务名称**：优秀设计案例研究与视觉参考库建立
- **阶段**：阶段一：产品定义与项目治理
- **开始执行时间**：2026-12-22 18:06（UTC+8）
- **开始状态**：进行中
- **执行完成时间**：2026-12-22 18:16（UTC+8）
- **执行完成状态**：**待用户验收**
- **边界**：仅完成设计案例研究、模式提炼、视觉参考库与来源/版权记录，以及对应文档状态同步；未进入 Task 1.3，未编写业务工程代码。

### 7.2 研究方法与产出结构

- 采用「总纲 + 分类案例卡片 + 结构化索引 + 原创视觉归纳图 + 素材库规则」五层结构；
- 筛选并研究 **16 个案例**，划分为 5 类：地球与时间数据叙事（4）、文明与地点叙事（3）、博物馆与沉浸式展览（5）、城市与建筑空间（1）、材质与界面交互（3）；
- 每个案例记录：名称、机构/创作者、类型、主要链接、证据链接、设计亮点、可借鉴交互、对 ATLAS 的原则迁移、风险/限制、版权状态；
- 按内部 1–5 分启发式评估空间性、时间性、交互性、视觉度、可迁移性、证据度，并划分 P0（7 个）/ P1（8 个）/ P2（1 个）优先级；
- 提炼 **11 个跨案例设计模式（P01–P11）**，覆盖地球即入口、时间轴主交互、分层揭示、WebGL 与 DOM/SVG 分工、真实性透明、编辑设计、Liquid Glass 克制使用、滚动镜头驱动、上下文连续性、性能降级、微交互阈值；
- 形成对 ATLAS、ROAM、MUSEUM（真实/虚拟/影视/音乐入口）、CHRONICLE、Global 的模块化设计启发与反模式/禁区清单。

### 7.3 本次新增文件

| 文件 | 作用 |
| --- | --- |
| `docs/design/VISUAL_REFERENCE_LIBRARY.md` | Task 1.2 总纲：研究方法、分类与评分矩阵、11 个跨案例模式、视觉语言发现、模块设计启发、风险禁区、Task 2.1 / 1.5 衔接 |
| `docs/design/reference-cases/earth-and-time.md` | E01–E04：NASA Eyes on the Earth、earth.nullschool.net、Google Earth Timelapse、Shopify Live Globe 2025 |
| `docs/design/reference-cases/civilization-and-place.md` | C01–C03：The Museum of the World、Persepolis Reimagined、In the footsteps of Battuta |
| `docs/design/reference-cases/museum-and-exhibition.md` | M01–M05：UNESCO 被盗文化财产虚拟博物馆、Deep Beauty、Monet 100、100 Lost Species、Noomo Labs — The Jellyfish |
| `docs/design/reference-cases/city-and-architecture.md` | R01：Likova（建筑、互动场地规划与周边地图） |
| `docs/design/reference-cases/material-and-interaction.md` | I01–I03：Apple Liquid Glass / HIG、iyO 3D 爆炸视图、Heidelberg CCUS |
| `assets/references/visual-reference-index.csv` | 16 个案例的结构化索引（14 列：ID、标题、创作者、年份/奖项、链接、类别、标签、模块、动效强度、玻璃使用、视觉基调、优先级、版权状态等） |
| `assets/references/README.md` | 参考素材库版权边界、来源登记、入库流程与维护规则；当前仅登记 1 张原创归纳图 |
| `assets/references/atlas-visual-synthesis-board.jpg` | 原创研究归纳示意（Mineral / Desert / Ethereal 三栏），**非网站截图、非最终品牌稿**，无第三方素材 |

### 7.4 本次修改/清理的文件

| 文件 | 变更 |
| --- | --- |
| `docs/research/REFERENCES.md` | 顶部补充 Task 1.2 扩展说明与视觉参考库入口，保留原有官方技术文档与初始参考 |
| `PROJECT_GUIDE.md` | Task 1.1 → 已完成；Task 1.2 → 待用户验收；更新文档版本 v0.1.2、当前任务与状态 |
| `AGENTS.md` | 更新当前基线：Task 1.1 已完成、Task 1.2 待用户验收、Task 1.3 未开始 |
| `README.md` | 更新当前状态、目录说明与文档导航，增加视觉参考库入口与 Task 1.2 产物说明 |
| `docs/WORKLOG.md` | 补充用户验收记录、Task 1.2 执行记录、校验结果、风险与交接提示 |
| `docs/design/.gitkeep`、`assets/references/.gitkeep` | 目录已有实质内容，移除本项目自建的占位文件 |

### 7.5 实际执行的校验与结果

| 校验项 | 结果 |
| --- | --- |
| 索引 CSV 解析（Python `csv.DictReader`） | 通过：16 行、14 个字段、16 个唯一 ID；所有必填字段非空 |
| 优先级/分类分布 | P0=7、P1=8、P2=1；地球与时间=4、文明与地点=3、博物馆与展览=5、城市与建筑=1、材质与界面=3 |
| 案例卡片与索引一致性 | 通过：5 个分类文件共 16 个案例标题 ID（E01–E04、C01–C03、M01–M05、R01、I01–I03），与 CSV 16 个 ID 完全一致，无缺失/多余 |
| URL 格式与数量 | 通过：设计文档 + 素材库 README/CSV 共 55 个唯一 URL，均为合法 `http/https` 地址、无格式错误 |
| 相对 Markdown 链接 | 通过：全仓库相对链接检查无断链（最终校验结果见第 10 节） |
| 原创归纳图 | 已下载并核对为 JPEG（文件头 `FFD8`），大小 454,853 字节，2730×1536；不含文字/Logo/截图；文档与 CSV 中文件名已统一为 `.jpg` |
| 版权边界 | 通过：未下载、未打包任何第三方网站截图、视频、模型或字体；仅保存链接、文字分析与 1 张原创 AI 归纳图，来源已在 `assets/references/README.md` 登记 |
| UTF-8 / BOM / 换行 / 代码围栏 | 通过：全部新增与修改文本文件严格 UTF-8 解码成功，无 BOM、无替换字符，LF 换行，Markdown 代码围栏成对 |
| 任务清单状态 | 通过：79 项任务中 Task 1.1 已完成、Task 1.2 待用户验收、其余 77 项未开始 |
| 越界检查 | 通过：`frontend/`、`backend/`、`infra/` 仍仅含 `.gitkeep`，未创建 React/Spring Boot 工程、数据库或 Docker 配置 |

### 7.6 已知问题与限制

- 评分矩阵为内部研究判断，不是官方评分或无障碍/性能审计结论；
- 个别奖项与数据来自制作方页面自述（如 Noomo、Likova），已在卡片与 CSV 中标注来源；
- 案例链接与奖项信息核对日期为 2026-12-22，未逐站做登录/地区限制下的可用性审计，后续使用前需再次核验；
- 本任务未保存第三方截图，视觉参考库以链接、文字卡片和 1 张原创归纳图构成；这符合公开仓库版权边界，但后续 Task 2.1 若制作内部情绪板，需要按 `assets/references/README.md` 规则管理素材；
- 本任务未定稿品牌视觉、色彩 Token、字体或组件实现，均留待 Task 2.1 / 2.2。

### 7.7 用户验收（2026-12-22）

- 用户明确回复「继续执行1.3」，按验收制度视为接受 Task 1.2 的执行结果；
- Task 1.2 状态由「待用户验收」更新为 **「已完成」**；`docs/design/VISUAL_REFERENCE_LIBRARY.md` 的文档状态同步为「已完成」；
- 按规则开始下一项 **Task 1.3 产品信息架构与全局导航体系设计**，并先标记为「进行中」。

---

## 8. 已知风险与待解决问题

| 编号 | 风险 / 问题 | 影响 | 建议处理时机 |
| --- | --- | --- | --- |
| R-01 | 当前开发机只有 JDK 21.0.5，未安装 JDK 25 | Task 1.7 已定 JDK 25 LTS 基线（ADR-0001）；Task 1.8 已安装 Eclipse Temurin 25.0.5.1+2 到 `D:\Tools\Java\jdk-25.0.5.1+2`，并完成后端编译/测试/打包/运行验证 | 已处理 / Task 3.1 固化 CI 与文档 |
| R-02 | 未安装 pnpm 与 Docker | 前端已决定使用 npm（不引入 pnpm）；Docker 仍未安装，形成 R-21 阻塞 Task 3.5/3.7 | 前端已定 / Docker 见 R-21 |
| R-03 | Node.js 当前 PATH 指向 sandbox_runtime 内置版本（22.23.2），系统另有 Node 24.15.0（`C:\nvm4w\nodejs`） | 后续工程命令若直接使用默认 PATH 可能落到 Node 22，造成引擎警告或版本不一致；Task 1.8 已显式用 Node 24 路径完成全部前端校验 | 已部分处理 / Task 3.1、3.3 固化 PATH 与 CI 配置 |
| R-04 | Git 全局 `user.name` / `user.email` 未配置 | 本地提交需配置仓库级身份；本次仅在 ATLAS 仓库内配置，不修改全局配置 | 已在仓库级处理 / Task 3.2 规范 |
| R-05 | GitHub 仓库为 public，而项目尚在治理阶段、许可协议未确定 | 当前仅含治理文档、参考索引与原创归纳图；若需转 private、补充 LICENSE 或移除归纳图由用户决定 | 立即由用户知悉 / 后续治理任务 |
| R-06 | 设计参考中的案例图片/视频/商标再分发许可未核验 | Task 1.2 已采用「仅链接 + 文字卡片 + 1 张原创归纳图」策略，未打包任何第三方素材；后续若需截图/模型，必须按 `assets/references/README.md` 登记许可与使用范围，授权素材另入 `assets/licensed/` | 已建立规则 / 后续 Task 1.5、2.x、6.9 |
| R-07 | 外部数据源条款、配额与素材权利可能变化，Task 1.5 仅完成核对时点（2026-12-22）的结论 | 已形成 24 项注册表与分模块合规结论；但 Europeana/Smithsonian/LoC 的最终额度、UNESCO 条款、具体馆藏条目权利仍需接入前复核，条款变化可能导致既有方案失效 | 已部分处理 / 各模块接入前复核 |
| R-16 | Open-Meteo Free API 仅非商业；OSM ODbL 对衍生数据库有 share-alike 要求；OpenFreeMap 公共实例无 SLA | 商业化、生产部署或数据结构设计不当可能引发违约、许可不合规或底图服务中断 | Task 1.7 已定 ADR-0006：P1 默认关闭、Open-Meteo 商业化配置拒绝启用、地图失败显示基图不可用并可走列表/无 WebGL 降级；接入前继续复核条款 |
| R-17 | 博物馆开放 API 存在“同一 API 混合开放与非开放权利”的情况，Wikimedia Commons 逐文件许可可能被错标或变更 | 若不做逐条 `RightsRecord` 校验或误用媒体，会侵犯版权/肖像/商标权；必须只接入明确 CC0/公有领域并保留许可证据 | Task 1.6 已写入 MR-03/MR-05/D-02 版权门禁；MUSEUM-Real/CHRONICLE 接入前继续逐条复核 |
| R-18 | 外部 API 在中国大陆的网络可达性、延迟与稳定性尚未实测 | 可能影响演示与国内部署体验；需在部署前实测 USGS、NASA、OpenFreeMap、博物馆 API、Europeana，并准备缓存/代理/替代数据源 | Task 1.6 已写入 A-02/A-03/A-05/D-04 缓存与失败隔离、Q-01 本地可复现；正式部署前实测 |
| R-08 | Task 1.7 版本核查时间为 2026-12-22，Task 3.1/3.3 安装时可能出现更新补丁或生态兼容变化 | 锁定补丁与验证结果需回填版本矩阵；若 4.2.1 有阻塞冲突需切换到回退组合并记录 | 已部分处理（VERSION_MATRIX/ADR-0001）/ Task 3.1、3.3 |
| R-09 | 视觉参考库的评分与优先级是研究判断，部分制作方奖项/数据为自述，链接未做逐站可用性审计 | 不应把评分当作验收或选型唯一依据；对外引用奖项前需复核官方记录，Task 2.1 需实际体验 P0 案例后再定品牌方向 | Task 2.1 及后续设计任务 |
| R-10 | 原创研究归纳图由 AI 生成，仅表达研究归纳而非真实网站或最终品牌稿 | 不得作为最终品牌视觉、界面截图或对外宣称的「获奖案例」；Task 2.1 需另行比较并定稿 2–3 套品牌视觉方向 | Task 2.1 |
| R-11 | Task 1.3 的 61 条路由、URL 参数与上下文包是 IA 级草案；Task 1.4 已按实体归属对齐领域对象边界 | slug/ID 主键策略、最终 API 仍需确认；若直接编码可能产生 URL 主键、权限守卫或字段边界偏差 | Task 1.6 已划定 48/1/12 路由范围；Task 1.7 / 3.3 继续复核并同步更新 `INFORMATION_ARCHITECTURE.md` 与路由索引 |
| R-12 | 路由索引包含后续阶段能力（社区公开主页、后台、展馆工作台等），当前尚无实现 | 可能误把「已规划」当作「已可用」；Task 1.6 已明确 MVP 可见范围，实现前不得在公开导航暴露未实现入口（仅保留已批准的 MUSEUM 音乐 Coming Soon） | Task 1.6 已完成范围定义；对应模块任务持续执行 P0/P1/P2 门禁 |
| R-13 | 移动端复杂拖拽编辑、沉浸场景降级与 `prefers-reduced-transparency` 的真机表现尚未验证 | Task 2.4 已在 Edge Chromium 通过 CDP 模拟验证 `prefers-reduced-transparency` / `prefers-reduced-motion` 降级，但移动端真机、Safari/Firefox 与复杂沉浸场景仍需在原型/验收任务实测 | Task 2.7 / 2.8 / 2.9 / 9.5 |
| R-14 | Task 1.4 的模块依赖与数据所有权此前仅由文档约束 | 已决定以 Spring Modulith 2.2 + ArchUnit 自动强制（ADR-0002），并冻结两项跨模块事务白名单；尚未落地测试 | 决策已定 / Task 3.4 落地 |
| R-15 | `Comment`/`Rating` 开放目标类型、`Search`/`Notification` 后续扩展事件边界、聚合 ID 与 `slug` 策略尚未最终冻结 | 可能影响 Task 8.4 / 8.6 与 API 契约；后续任务变更需同步更新 `DOMAIN_MODEL.md`/`MODULE_BOUNDARIES.md` 与依赖索引并复核无环 | Task 1.6 已将评论/评分/关注/通知/订阅划为 P2；启动 Task 8.4/8.6 前重新评估并更新领域文档 |
| R-19 | Task 1.6 的 P0/P1/P2 范围是门禁，不自动跳过现有 79 项任务编号（Task 1.8 新增后共 80 项） | 若后续仍按编号连续执行 P2 任务，MVP 范围可能被稀释或验收时点延后；AI 不得自行跳过任务 | 到达 P1/P2 任务前由用户确认「MVP 后置或照常执行」；无论是否执行，P2 不得预先暴露于导航（Task 1.8 已确认 48 条 P0 入壳、P1 AD03 与 12 条 P2 未注册） |
| R-20 | `CREATOR` 能力在 MVP 采用“首次创建虚拟展馆时服务端授予”的简化规则 | 若 Task 8.2 未复核，角色模型可能与完整权限体系不一致或产生越权缝隙 | Task 8.2 权限设计必须复核并保持服务端唯一授权、不授予 `ADMIN` |
| R-21 | 当前开发机未安装 Docker / Compose v2 | Task 3.5/3.7 的 PostgreSQL/PostGIS Compose、RustFS 容器与 Testcontainers 无法直接验证，影响 `Q-01`/`Q-02` | **用户 2026-12-22 已明确授权后续任务按需自行安装 Docker 等工具**；Task 3.5/3.7 前安装 Docker Desktop + WSL2 并验证，若不可安装再按新 ADR 评估降级，不得静默使用 H2/SQLite |
| R-22 | 当前 JDK 21.0.5、Node 22.23.2 低于 ADR-0001 基线（JDK 25 LTS、Node 24 LTS） | Task 1.8 已安装 JDK 25（Temurin 25.0.5.1+2）并验证 Node 24.15.0 可用；Agent 默认 PATH 仍可能命中内置 Node 22，需显式使用系统 Node 24 | 已部分处理 / Task 3.1 固化环境 |
| R-23 | 首次建馆授予 CREATOR（`app`）与管理员治理+审计（`admin`）是两项跨模块本地事务白名单 | 若后续新增跨模块事务例外会侵蚀模块边界/数据所有权 | 仅允许这两项；新增必须新写 ADR 并更新架构测试；其他跨模块写入走各自事务+事件/补偿 |
| R-24 | RustFS 1.x 较新，S3 兼容细节、容器镜像稳定性与测试工具支持需实测 | 可能阻塞 Task 3.7 上传与媒体代理链路 | `ObjectStoragePort` 隔离；Task 3.7 固定 tag/digest 并验证 Put/Get/Delete/Head/List/path-style；失败时新 ADR 评估替代 |
| R-25 | 本机 Playwright Chromium 浏览器二进制下载较慢，Task 1.8 使用系统已安装 Microsoft Edge（`PW_CHANNEL=msedge`）完成端到端与截图验证 | 若新环境未安装 Playwright 浏览器且未设置 `PW_CHANNEL=msedge`，`npm run test:e2e` 会提示缺少浏览器 | 已在 `playwright.config.ts` 支持 `PW_CHANNEL` 覆盖；CI 或新机器先运行 `npx playwright install chromium`；Task 3.8 固化 CI |
| R-26 | Task 2.2 字体采用系统栈 + OFL 1.1 回退声明，未自托管/打包字体二进制，也未加载第三方 CDN | 不同操作系统/设备可能出现宋体、无衬线、等宽字形与度量差异；若后续自行引入字体文件，可能涉及许可登记或性能问题 | 当前不随仓库分发字体；后续任务如需自托管，优先选择 Noto Serif SC / JetBrains Mono 的 OFL 1.1 woff2 子集并登记许可、来源与 `font-display: swap`；跨平台一致性列入 Task 2.3/2.9 检查 |
| R-27 | Task 2.2 的 `--text-muted`（`#5f6a64`）与 `--ochre-700`（`#855b2c`）在 `paper-200` 上对比度为 4.01/4.24，未达小号正文 AA 4.5:1 | 若把弱化文字或赭石小字放在 `paper-200`/`ochre-200` 等较深纸面，仍会不达标 | 已在 `DESIGN_TOKEN_SYSTEM.md` 明确使用边界；较深纸面改用 `--text` / `--text-secondary`，Task 2.3 组件继续按白名单/深底 Token 使用，Task 2.9 无障碍检查继续复测 |
| R-28 | Task 2.4 玻璃性能审计仅在桌面 headless Edge（165Hz 输出、16 核）3 轮短时采样，未覆盖低端移动设备、Safari/Firefox 与高 DPI 场景 | 不能把“0 长任务、0 掉帧”外推为所有设备保证；性能不当可能出现在低端 GPU 或多层模糊滥用时 | 保持每视图 ≤2 层模糊的 E2E 门禁；Task 2.5/2.6 新增玻璃或动效必须重跑 `material.spec.ts` 与性能采样；Task 2.9 补真机/跨浏览器走查，必要时调整 `--glass-blur` 或关闭内容区玻璃 |
| R-29 | Task 2.5 光场性能审计仅在桌面 headless Edge（165Hz、RTX 4060 Laptop、1440×900 DPR 1）采样，且没有 Safari/Firefox、集成显卡、低端手机与高 DPR 真机数据；`searchInputPulse` 阶段 3 个 >33ms 帧来自自动化高频输入/清空触发的搜索浮层重排，未在真实用户节奏下单独隔离测量 | 不能把 27.5–29.1 draws·s⁻¹、长任务 0 外推为所有设备保证；若后续放宽像素/帧率上限或叠加新循环，低端 GPU 可能掉帧；WebGL 上下文丢失目前只降级不自动重建 | 保持 `design-tokens.test.ts` 与 `light-field.spec.ts` 对帧率、像素、输出边界和降级路径的门禁；Task 2.6 不得新增玻璃层或同类高频 rAF/指针内联样式写入；Task 2.9 补真机与跨浏览器走查，必要时降低 `LIGHT_FIELD_MAX_PIXELS` / `LIGHT_FIELD_FRAME_CAP` |
| R-30 | Task 2.6 性能审计仅在桌面 headless Edge（1440×900 DPR 1、165Hz）3 阶段 ×3 轮采样；本机默认 8 workers 全量 Playwright 两次各出现 1 个偶发超时（responsive teardown 关闭超时、tablet light-field 输入用例超时），`--workers=4` 全量 117 条稳定 107 通过 / 10 跳过；未覆盖低端移动真机、Safari/Firefox 与高刷新率之外的低帧率屏 | 不能把 0 长任务 / 0 掉帧外推为所有设备；全量 E2E 在资源紧张时可能偶发超时，误判为功能回归 | 保持 `motionSystem.test.tsx`、`motion.spec.ts` 对模式判定、阻尼收敛、视差上限、reduced-motion 与滚动不劫持的门禁；本机全量 E2E 优先 `--workers=4`，CI 仍需 Task 3.8 固化；Task 2.9 补真机与跨浏览器走查；若调整阻尼/模式/阈值须同步 `SCROLL_AND_MOTION_SYSTEM.md` 与性能审计 |
| R-31 | Task 2.7 地球性能审计与真实截图仅在本机桌面 Edge/Chromium headless（与平板/手机视口模拟）完成；`AtlasGlobeCanvas` 懒加载块 decoded 约 1.13 MB（gzip 316.6 kB），Vite 提示 >500 kB；运行时帧预算降档在桌面 0 帧 >33ms 下未真实触发；全量 E2E 曾出现 1 次 `responsive.spec.ts` 48 路由超时、单跑与最终全量通过 | 不能把 165 fps / 0 长任务外推至低端手机、集显、Safari/Firefox；MapLibre 块继续加图层可能突破首屏/懒加载预算；真机若频繁降档可能影响观感 | 保持 `detectWebGL2Support` 预检、`AtlasGlobeCanvas` 懒加载、`scrollZoom:false`、单 WebGL 上下文与无 WebGL 2 零 MapLibre 请求门禁；新增图层/插件前重跑 `atlas-globe.spec.ts` 与性能审计；Task 2.9/9.5 补真机与跨浏览器验证；若拆分 MapLibre 包须保持显式 worker 与本地底图不回归 |
| R-32 | Task 2.8 空间展厅性能与 3D 降级证据仅在本机桌面 Edge/Chromium headless（165Hz 级、1440×900、平板/手机视口模拟）完成；`VirtualHall3D-*.js` decoded 948.45 kB（gzip 250.51 kB），Vite 仍提示 >500 kB；M04 静止阶段 1.8s 内有 2 帧短暂 >33ms（页面稳定期，无 long task）；3D 场景为静态展陈室 + 相机移动，不含碰撞物理、raycast 热点、音频/视频/全景；真实场馆与用户上传未接入 | 不能把 165 fps、451.5ms 入口耗时与 0 长任务外推为低端手机/集显/Safari/Firefox 保证；后续增加作品或写实纹理可能放大 chunk、纹理内存与首帧开销；当前结构样张文案与图版不可作为真实馆藏或作者信息引用 | 保持能力判定顺序 `mobile ≤899px → reduced-motion → saveData → WebGL2`、阻断路径零 3D chunk、`VirtualHall3D` 懒加载、画质档 DPR 上限 2/1.5/1、`frameloop` 隐藏停帧、context lost / chunk 失败降级与焦点归还门禁；新增作品或上传业务前重跑性能审计、`museum-immersive.spec.ts` 与全量 E2E；真机与跨浏览器验证留 Task 2.9 / 9.5；Task 6.1 接入真实数据时保留结构样张 / 空态与来源许可字段 |

---

## 9. 下一步接手提示（给下一位 AI）

1. 先阅读 `AGENTS.md`、`PROJECT_GUIDE.md`、本文件，以及 `docs/design/BRAND_VISUAL_DIRECTION.md`、`docs/design/MOODBOARD.md`、`docs/design/MODULE_VISUAL_BASELINE.md`、`docs/design/module-visual-baseline-index.csv`、`docs/design/DESIGN_TOKEN_SYSTEM.md`、`docs/design/NAVIGATION_AND_COMPONENTS.md`、`docs/design/LIQUID_GLASS_MATERIAL.md`、`docs/design/DYNAMIC_BACKGROUND_AND_LIGHT_FIELD.md`、`docs/design/SCROLL_AND_MOTION_SYSTEM.md`、`docs/design/ATLAS_GLOBE_PROTOTYPE.md`、`docs/design/MUSEUM_IMMERSIVE_PROTOTYPE.md`、`docs/design/INFORMATION_ARCHITECTURE.md`；涉及领域/模块时读 `DOMAIN_MODEL.md`、`MODULE_BOUNDARIES.md` 及对应索引；涉及 MVP/架构/数据来源时分别读对应基线文档与索引；Task 1.8 壳层现状见 `docs/evidence/task-1.8/VISUAL_WALKTHROUGH.md` 与 `frontend/`；Token 实现以 `frontend/src/styles/tokens.css` 为唯一事实来源；共享组件位于 `frontend/src/shared/components/`，玻璃材质入口为 `frontend/src/styles/global.css` 与 `frontend/src/shared/hooks/useGlassSpotlight.ts`，光场入口为 `frontend/src/shared/light/` 与 `frontend/src/shared/components/LightField.tsx`，滚动/动效入口为 `frontend/src/shared/motion/` 与 `frontend/src/styles/motion.css`，三维地球入口为 `frontend/src/features/atlas/AtlasGlobe*.tsx`、`globeQuality.ts`、`globeStyle.ts` 与 `frontend/src/assets/atlas/`，MUSEUM 沉浸原型入口为 `frontend/src/features/museum/prototype/` 与 `docs/evidence/task-2.8/`；
2. **当前 Task 2.8 状态为「待用户验收」**：等待用户检查并确认；不要开始 Task 2.9，除非用户明确表示验收通过；
3. 用户验收后：将 `PROJECT_GUIDE.md`、`AGENTS.md`、`README.md`、`docs/design/MUSEUM_IMMERSIVE_PROTOTYPE.md` 与本文件中 Task 2.8 状态改为「已完成」，并在启动 Task 2.9 前将 Task 2.9 标记为「进行中」且同步文档；
4. 若用户要求修改 Task 2.8：仅修改 `frontend/src/features/museum/prototype/`、`MuseumOverviewPage.tsx` / `MuseumSectionPage.tsx` / `MuseumSections.tsx` 的原型入口、`routes.tsx` 的 M04/M07 注册、`AppShell` / `ShellProvider` / `shellContext.ts` / `WorldRail` / `ContextBar` / `MobileBars` 的 focus mode 支持、30 个 MUSEUM Token 与四主题（总 493）、`museumPrototype.test.tsx` / `design-tokens.test.ts` / `e2e/museum-immersive.spec.ts`、样例板 / 20 张截图 / 性能审计与 `MUSEUM_IMMERSIVE_PROTOTYPE.md`，并重新运行全量前端/后端校验、真实浏览器截图、性能采样与重新汇报；不得进入 Task 2.9；不得改动受保护 CSV、影视名单与 Task 1.8 视觉证据；任何调整须继续保持「能力判定顺序与阻断路径零 3D chunk、`VirtualHall3D` 懒加载、四主题 ≥4.5:1、等价文字/画廊视图、焦点归还与降级重试、不新增玻璃层、单 WebGL 上下文」；
5. Task 2.8 以 Task 2.1–2.7 为直接输入并已交付验收包：MUSEUM 原型为结构样张，不指向真实场馆、用户或馆藏，来源字段保留「待 Task 6.1 接入真实数据」；3D 只用于非地理 MUSEUM 场景且不得与 MapLibre 同页同时持有 WebGL 上下文；后续 Task 6.1 接入真实数据、上传与账户时，不得删除结构样张披露、空态、来源/许可字段、等价文字视图与无障碍/降级契约；Task 2.9 做响应式与无障碍专项时不得打破能力判定顺序、阻断零 3D chunk、焦点归还与四主题对比度门禁；
6. Task 3.1/3.3/3.5/3.7 的关键前置：
   - JDK 25（Temurin 25.0.5.1+2）已安装、Node 24.15.0 已验证，但 Agent 默认 PATH 可能命中 Node 22，需固化显式路径并核对版本证据（R-03/R-22）；
   - 安装/验证 Docker Desktop + WSL2 并跑通 Compose PostgreSQL 18/PostGIS + RustFS（R-21，用户已授权后续任务按需自行安装）；失败须新 ADR，不得静默改用 H2；
   - 再次核对 2026-12-22 版本基线的补丁与官方兼容性，锁定精确版本并回填 `version-matrix.csv`；Boot 4.2.1/Modulith 2.2.0 已在 Task 1.8 实测可编译、测试、启动，若后续业务依赖出现阻塞冲突，整体回退 4.1.4 + 2.1.3 并记录；
   - 仅白名单事务点允许跨两个模块 schema 写入：`app` 的首次建馆授予 CREATOR、`admin` 的治理+审计；其他跨模块只能公开 API 只读/各自事务+同步事件/SPI；
7. 不可放松的合规底线：无有效 `RightsRecord` 不公开媒体、无 `SourceRecord` 不发布事实型内容、外部数据必须有真实 `DataStatus` 与快照降级、不接入 TMDB/Nominatim 公共实例/OSRM Demo、影视仅名单驱动且当前为空、音乐仅 Coming Soon、虚拟展馆始终用户策展、无 WebGL 必须等价可用、搜索仅公开内容且撤回/暂停立即移除；
8. 每项任务结束按治理流程校验、更新状态文档、提交推送 `origin/main`、通过 `present_files` 交付产物并等待用户验收；不自行宣布任务完成，不修改 `mvp-acceptance-index.csv` 的 `status`（保持「未验证」直到实际验收）。

---

## 10. 收尾记录（Task 1.2，历史）

- **交付时状态**：待用户验收；
- **验收结果**：2026-12-22 用户回复「继续执行1.3」验收通过，状态更新为「已完成」（见 7.7）；
- **新增文件**：`docs/design/VISUAL_REFERENCE_LIBRARY.md`、`docs/design/reference-cases/` 下 5 个分类文件、`assets/references/visual-reference-index.csv`、`assets/references/README.md`、`assets/references/atlas-visual-synthesis-board.jpg`；
- **移除占位**：`docs/design/.gitkeep`、`assets/references/.gitkeep`；
- **更新文件**：`docs/research/REFERENCES.md`、`PROJECT_GUIDE.md`、`AGENTS.md`、`README.md`、`docs/WORKLOG.md`；
- **任务清单状态（交付时点）**：79 项任务编号完整；Task 1.1 已完成（1 项）、Task 1.2 待用户验收（1 项）、其余 77 项未开始；
- **主要校验**：CSV 16 行/14 字段/16 唯一 ID；16 个案例标题 ID 与 CSV 完全一致；55 个唯一 URL 格式合法；相对 Markdown 链接无断链；全部文本严格 UTF-8、LF、无 BOM；代码围栏成对；无越界工程代码；
- **Git 同步**：Task 1.2 产物与文档状态已提交并推送至 `origin/main`（<https://github.com/FengfengBug/ATLAS>），详细提交记录见 `git log`；
- **最终确认**：交付时保持「待用户验收」；用户验收后已按制度更新为「已完成」。

---

## 11. Task 1.3 执行记录与收尾

### 11.1 任务信息

- **任务编号**：Task 1.3
- **任务名称**：产品信息架构与全局导航体系设计
- **阶段**：阶段一：产品定义与项目治理
- **开始执行时间**：2026-12-22 18:23（UTC+8）
- **开始状态**：进行中
- **执行完成时间**：2026-12-22 18:30（UTC+8，收尾校验阶段）
- **执行完成状态**：**待用户验收**
- **边界**：仅完成产品信息架构、全局导航模型、跨模块上下文、页面层级与路由索引设计；未进入 Task 1.4，未创建任何前后端工程、数据库、Docker 或业务代码。

### 11.2 实际完成内容

- 建立心智模型：「空间轴 × 时间轴 × 四世界 + 个人层」，明确 `ATLAS`、`ROAM`、`MUSEUM`、`CHRONICLE`、`我的图集` 的职责边界；
- 明确实体权威页面归属，避免同一实体在多个模块复制详情；NEXUS 不进入本版导航；
- 完成站点地图：文本树、Mermaid 总图、分模块路径表与 `navigation-route-index.csv`（61 条受控路由，14 个字段）；
- 建立五层导航框架：全局层（`WorldRail` + `ContextBar`）→ 模块层（`ModuleTabs`）→ 场景层（`SceneDock`）→ 内容层（面包屑/页内索引/展览前后篇）→ 工具与反馈层；
- 定义桌面壳层、平板与移动端导航（底部五项世界栏、底部抽屉）、聚焦模式、键盘/焦点与组件规范；
- 定义跨模块上下文包（地点、时间、图层/筛选、视图、来源/返回、草稿、登录回跳）、8 条传递规则、12 条跳转矩阵与浏览器历史/URL 策略；
- 定义 L1–L5 页面层级、7 类页面原型（画布工作区、编辑式目录、权威实体详情、沉浸展览/叙事、个人与收藏、创作工作台、工具与事务）与页面规则；
- 定义角色可见性（访客/探索者/创作者/社区/管理员）、真实/虚拟/影视/Demo 标识、空/错/403/404/无 WebGL 降级与无障碍约束；
- 给出到 Task 1.4 / 1.5 / 1.6 / 1.7 / 2.3 / 3.3 的交接输入与 6 个待确认问题。

### 11.3 本次新增/修改文件

| 文件 | 变更 |
| --- | --- |
| `docs/design/INFORMATION_ARCHITECTURE.md` | **新增**：Task 1.3 信息架构与全局导航体系总纲（五层导航、站点地图、上下文矩阵、页面原型、权限与降级规则） |
| `docs/design/navigation-route-index.csv` | **新增**：61 条受控路由索引（route_id、path、页面、世界、层级、原型、权限、父级、URL 状态、动作、移动端模式、降级、归属任务、备注） |
| `docs/design/VISUAL_REFERENCE_LIBRARY.md` | 状态同步为「已完成（Task 1.2 已经用户验收）」 |
| `PROJECT_GUIDE.md` | Task 1.2 已完成、Task 1.3 待用户验收；更新文档版本 v0.1.3、当前任务与第 16 节交付范围 |
| `AGENTS.md` | 更新当前基线：Task 1.1/1.2 已完成、Task 1.3 待用户验收、Task 1.4–9.10 未开始 |
| `README.md` | 更新当前状态、阶段进度、目录说明、文档导航与仓库说明，增加信息架构与路由索引入口 |
| `docs/WORKLOG.md` | 同步 Task 1.2 验收记录、Task 1.3 记录、风险 R-11–R-13、交接提示与收尾记录 |

### 11.4 校验结果

| 校验项 | 结果 |
| --- | --- |
| 路由索引 CSV 解析 | 通过：61 行、14 字段、61 个唯一 route_id、61 个唯一 path；无空字段 |
| 路由分布 | 核心世界：ATLAS 4（含根入口）、ROAM 10、MUSEUM（总览+四馆）11 + Studio 2、CHRONICLE 6；Global/Auth/个人/社区 21；Admin 7；合计 61 |
| 页面层级分布 | L1=9、L2=12、L3=17、L4=7、L5=16；7 类原型均有对应页面 |
| 文档与索引一致性 | 通过：信息架构总纲中出现的路径全部能在 CSV 找到对应模式；未知路由 0 |
| 根入口唯一性 | 通过：`/`、`/roam`、`/museum`、`/chronicle`、`/me`、`/create`、`/search`、`/sources` 均各出现 1 次 |
| Markdown 结构 | 通过：信息架构文档代码围栏成对（10 处），Mermaid 图语法已人工核对；UTF-8、无 BOM、LF、无替换字符 |
| 全仓相对链接 | 通过：全部 Markdown 相对链接断链 0（校验脚本结果） |
| 任务清单状态 | 通过：79 项任务中 Task 1.1/1.2 已完成（2 项）、Task 1.3 待用户验收（1 项）、其余 76 项未开始 |
| 越界检查 | 通过：`frontend/`、`backend/`、`infra/` 仍仅含 `.gitkeep`；影视名单仍为空；未新增业务代码或依赖 |
| Git 检查 | `git diff --check` 通过；工作区提交后干净 |

### 11.5 已知问题与限制

- 61 条路由、URL 参数与上下文字段均为 IA 级草案，尚未与领域模型、最终 API 契约或 MVP 范围对齐（R-11）；
- 路由索引包含后续阶段能力（社区公开主页、后台、展馆工作台等），当前尚未实现，不得在真实前端中暴露未实现入口（R-12）；
- 移动端复杂拖拽编辑、沉浸场景降级与透明度降级仍需原型实测（R-13）；
- 路由索引中的角色权限（如 `creator`、`owner`）为 IA 级动作语义，最终角色体系由 Task 1.4 / 8.2 确定；
- 本任务未确定公共 URL 使用 ID 还是 slug 作为唯一主键，也未定搜索索引方案（见总纲 11.3 待确认问题）。

### 11.6 验收标准对照

| 验收关注点 | 状态 |
| --- | --- |
| 站点地图完整、覆盖全部产品模块 | 已完成（总纲第 3 节 + CSV 61 条路由） |
| 全局导航模型清晰（全局/模块/场景/内容/工具） | 已完成（总纲第 4 节） |
| 跨模块上下文与返回规则明确 | 已完成（总纲第 6 节，含 12 条跳转矩阵） |
| 页面层级与页面模板明确 | 已完成（总纲第 7 节，L1–L5 + 7 类原型） |
| 真实/虚拟/影视/音乐与 Demo 标识不混淆 | 已完成（总纲第 2、5、9 节） |
| 角色权限与响应式/无障碍约束 | 已完成（总纲第 4、8、10 节） |
| 未提前进入 Task 1.4、未创建工程 | 已完成 |

### 11.7 收尾确认

- **Task 1.3 状态**：**待用户验收**（交付时点）；
- **验收结果**：2026-12-22 用户回复「继续1.4」视为验收通过，Task 1.3 状态更新为「已完成」（见第 12 节收尾记录）；
- **Git 同步**：Task 1.3 产物与状态文档已提交并推送至 `origin/main`，详细提交见 `git log`；
- **注意**：Task 1.3 验收后已按制度进入 Task 1.4；Task 1.4 验收前不得开始 Task 1.5，不得更新 `frontend/`、`backend/`、`infra/` 为工程内容。

---

## 12. Task 1.4 执行记录与收尾

### 12.1 任务信息

- **任务编号**：Task 1.4
- **任务名称**：核心业务领域建模与模块边界确定
- **阶段**：阶段一：产品定义与项目治理
- **开始执行时间**：2026-12-22 18:37（UTC+8）
- **开始状态**：进行中
- **执行完成时间**：2026-12-22 18:49（UTC+8，收尾校验阶段）
- **执行完成状态**：**待用户验收**
- **边界**：仅完成限界上下文、领域模型、模块职责、数据所有权与依赖规则设计；未进入 Task 1.5，未创建 Java 工程、数据库、Docker、API 代码或正式 ADR。

### 12.2 实际完成内容

- 建立 **11 个限界上下文 + 1 个共享内核**的领域模型：
  - 核心探索上下文 4 个：`atlas`、`roam`、`museum`、`chronicle`；
  - 支撑/通用上下文 7 个：`identity`、`media`、`collection`、`community`、`notification`、`search`、`admin`；
  - `shared` 共享内核只放地理/时间/引用/错误/事件信封等值对象，不含业务实体；
- 形成 **35 个聚合根 + 1 个只读搜索投影**（共 36 个对象），包括 `User`、`MediaAsset`、`RightsRecord`、`SourceRecord`、`DataLayer`、`ObservationBatch`、`NaturalEvent`、`Region`、`CustomLayerPreset`、`City`、`Place`、`Route`、`ExplorationNote`、`Venue`、`Exhibition`、`RealWork`、`VirtualPavilion`、`VirtualWork`、`FilmWork`、`HistoricalPeriod`、`Civilization`、`HistoricalEvent`、`HistoricalPerson`、`HistoricalPlace`、`Topic`、`Collection`、`ExplorationRecord`、`Comment`、`Rating`、`Follow`、`Subscription`、`Notification`、`SearchDocument`、`ModerationCase`、`AuditEntry`、`OperationSetting`；
- 明确实体归属与边界：ATLAS 区域、ROAM 城市地点、MUSEUM 真实场馆/虚拟展馆/影视作品、CHRONICLE 历史地点是不同语义对象，通过 `EntityRef`/ID 只读引用连接，不合并成共享表、不复制权威实体；
- 明确 **MUSEUM 三个隔离子域**：`museum.real`、`museum.virtual`、`museum.film`；`museum.music` 只保留 Coming Soon，无领域模型；NEXUS 不建模；
- 将真实性与版权底线写入领域模型与不变量：`DataStatus` 四态、`SourceRecord`/`RightsRecord`/`MediaAsset` 分离、真实场馆与用户虚拟展馆分型、影视作品仅由 `film-tv-list.txt` 同步、无授权媒体使用占位、历史时间近似/争议与边界说明、重要治理操作写 `AuditEntry`；
- 定义跨上下文 `EntityRef` 公共类型表、初始可评论/评分目标、10 条核心不变量（INV-01–INV-10）、主要领域事件与事件信封约定、聚合事务与乐观并发规则；
- 形成 `MODULE_BOUNDARIES.md`：11 个业务/支撑模块 + `shared` 的职责、公开接口、不负责事项、数据所有权、权限/可见性与审计边界；
- 确定模块依赖图与 39 条允许依赖边（`module-dependency-index.csv`）：`shared` → `identity`/`media` → 核心探索上下文（`museum` → `roam` → `atlas`/`chronicle`）→ `collection`/`community`/`notification`/`search` → `admin`；核心只读端口仅 `atlas → roam`、`roam → museum`、`chronicle → roam` 三条；
- 定义四种跨模块协作方式（只读查询端口、公开应用服务编排、集成事件、应用层 SPI 适配）、业务链路映射、四层内部包结构约定、后续架构测试强制方案与 ADR 交接事项。

### 12.3 本次新增/修改文件

| 文件 | 变更 |
| --- | --- |
| `docs/architecture/DOMAIN_MODEL.md` | **新增**：限界上下文、通用语言、35 个聚合根 + 1 个投影、上下文映射、EntityRef、不变量、领域事件与验收对照 |
| `docs/architecture/MODULE_BOUNDARIES.md` | **新增**：模块职责、公开接口、依赖规则、数据所有权、跨模块协作、内部结构与边界强制约定 |
| `docs/architecture/domain-model-index.csv` | **新增**：36 个聚合/投影对象的结构化索引（13 字段） |
| `docs/architecture/module-dependency-index.csv` | **新增**：39 条允许模块依赖边（8 字段，DAG 无环） |
| `docs/architecture/.gitkeep` | **移除**：目录已有正式设计文档，与既有任务清理占位规则一致 |
| `docs/design/INFORMATION_ARCHITECTURE.md` | 验收后状态同步为「已完成（Task 1.3 已经用户验收）」 |
| `PROJECT_GUIDE.md` | 版本 v0.1.4、Task 1.3 已完成、Task 1.4 待用户验收、第 9.3 节更新为 Task 1.4 模块边界提案（待验收）、第 16 节更新本次交付范围 |
| `AGENTS.md` | 当前基线更新：Task 1.1–1.3 已完成、Task 1.4 待用户验收、Task 1.5–9.10 未开始；下一步等待验收 Task 1.4 |
| `README.md` | 更新状态徽标与项目状态、目录说明、文档导航（新增 4 个架构文件）、仓库说明 |
| `docs/WORKLOG.md` | 同步验收状态、Task 1.4 快照/记录、新增决策 11–13、风险 R-11 更新与 R-14/R-15、下一步交接与第 12 节 |

### 12.4 校验结果

| 校验项 | 结果 |
| --- | --- |
| 领域索引 CSV | 通过：36 行、13 字段、36 个唯一 `entity_id`；无空字段；35 个聚合根 + 1 个只读投影；归并 `museum.*` 子域后正好 11 个限界上下文 |
| 模块依赖 CSV | 通过：39 行、8 字段、39 个唯一 `edge_id`、无重复边、无自环、模块名全部合法 |
| 依赖图无环校验 | 通过：Kahn 拓扑校验 12 个节点全部出队，无环；合法依赖先行顺序示例：`shared → identity → media → museum → roam → atlas → chronicle → collection → community → notification → search → admin` |
| 文档一致性 | 通过：`DOMAIN_MODEL.md` 与 `MODULE_BOUNDARIES.md` 中 11 个上下文、36 个对象、39 条依赖边与两份 CSV 一致；11 个模块代码均在文档中说明 |
| Markdown 结构 | 通过：全部 Markdown 代码围栏成对；相对链接断链 0（15 个 Markdown 文件检查）；Mermaid 语法已人工核对 |
| 文件编码/换行 | 通过：新增与修改的架构文件为 UTF-8、无 BOM、LF、无替换字符、末尾有换行 |
| 任务清单状态 | 通过：79 项任务中 3 项已完成（Task 1.1–1.3）、1 项待用户验收（Task 1.4）、75 项未开始 |
| 越界检查 | 通过：`frontend/`、`backend/`、`infra/` 仍仅含 `.gitkeep`；`docs/decisions/` 仍仅含 `.gitkeep`（未提前写 ADR）；`data/curation/film-tv-list.txt` 仍无非注释行；未新增业务代码或依赖 |
| Git 检查 | `git diff --check` 通过；产物与状态文档提交并推送至 `origin/main` 后工作区干净 |

### 12.5 已知问题与限制

- 本次输出是待验收的领域模型与模块边界设计基线，不是最终数据库/API/代码架构；正式 ADR 与实现约束在 Task 1.7 固化；
- 聚合 ID 生成策略、数据库 schema/表前缀物理实现、事件传输/outbox、搜索索引实现、认证与会话方案仍待 Task 1.7 决定；
- `Comment`/`Rating` 的最终目标类型、审核流程与 `ExplorationRecord` 隐私/保留策略待 Task 8.4 / 8.7 / 8.3 细化；
- `VirtualPavilion` 与真实地点/场馆关联的审核状态机待 Task 6.12 细化；
- 模块依赖与边界尚无工程级架构测试强制，必须在 Task 3.4 落地并接入检查（R-14）；
- 默认收藏集、通知、搜索等跨模块快照均为最终一致，API/MVP 需在 Task 1.6 / 1.7 复核可见性延迟与降级（R-11 / R-15）。

### 12.6 验收标准对照

| 验收关注点 | 状态 |
| --- | --- |
| 领域模型完整（通用语言、聚合、值对象、不变量） | 已完成（`DOMAIN_MODEL.md` + `domain-model-index.csv`） |
| 限界上下文清晰且与 IA 实体归属一致 | 已完成（11 个上下文 + 共享内核；权威页面归属对齐） |
| 模块职责明确且无重叠/遗漏 | 已完成（`MODULE_BOUNDARIES.md` 第 2 节；新增 Media/Community/Search/Admin 职责界定） |
| 依赖规则可检查、单向无环 | 已完成（第 3 节 + 39 条依赖 CSV + DAG 校验） |
| 数据所有权与跨模块协作规则明确 | 已完成（第 4、5、7、8 节） |
| 真实/虚拟/影视/音乐与 Demo/版权/来源边界守住 | 已完成（第 4.5 节、INV-01–INV-06；音乐仅占位、影视仅名单驱动） |
| 未提前进入 Task 1.5、未创建工程/数据库 | 已完成（仅新增架构文档与索引） |

### 12.7 收尾确认

- **Task 1.4 状态**：**待用户验收**（交付时点）；
- **验收结果**：2026-12-22 用户回复「继续1.5」视为验收通过，Task 1.4 状态更新为「已完成」（验收记录见第 13.1 节与顶部快照）；
- **Git 同步**：Task 1.4 产物与状态文档已提交并推送至 `origin/main`（提交 `54e0b80`）；
- **注意**：Task 1.4 验收后已按制度进入 Task 1.5；Task 1.5 验收前不得开始 Task 1.6，不得更新 `frontend/`、`backend/`、`infra/` 为工程内容或提前写入 ADR。

---

## 13. Task 1.5 执行记录与收尾

### 13.1 任务信息

- **任务编号**：Task 1.5
- **任务名称**：外部数据来源、API 和版权合规研究
- **阶段**：阶段一：产品定义与项目治理
- **开始执行时间**：2026-12-22 18:52（UTC+8）
- **开始状态**：进行中
- **执行完成时间**：2026-12-22 19:04（UTC+8，收尾校验阶段）
- **执行完成状态**：**待用户验收**
- **验收前置事件**：2026-12-22 用户回复「继续1.5」，按制度视为验收通过 Task 1.4；Task 1.4 状态由「待用户验收」更新为「已完成」，`DOMAIN_MODEL.md` 与 `MODULE_BOUNDARIES.md` 头部状态同步为已完成。
- **边界**：仅完成外部数据源、API、许可/署名、配额、缓存/再分发与分模块合规研究；未进入 Task 1.6，未接入任何真实数据，未下载任何第三方素材，未创建前后端工程、数据库、Docker、业务代码或 ADR。

### 13.2 实际完成内容

- 建立 **24 个候选来源 × 21 字段**的结构化注册表 `docs/research/data-source-registry.csv`，覆盖 ATLAS、ROAM、MUSEUM-Real、MUSEUM-Film、CHRONICLE、Search/Media；MUSEUM-Virtual 无外部数据源并按用户上传/权利声明单独给出结论；
- 完成结论分类：`ADOPT` 4 项（USGS Feeds、Natural Earth、Met、Cleveland）、`ADOPT_WITH_CONDITIONS` 14 项、`PROTOTYPE_ONLY` 1 项（Photon 公共实例）、`REFERENCE_ONLY` 2 项（Wikipedia、UNESCO）、`REJECT` 3 项（Nominatim 公共实例、OSRM Demo、TMDB API）；
- 核实并记录：
  - 地球/自然：NASA EONET v3、NASA GIBS、NASA Image and Video Library、USGS 地震 Feeds/Catalog、Natural Earth、Open-Meteo；
  - 地图/路线：OpenStreetMap ODbL、OpenFreeMap 公共实例、Nominatim 政策、Photon 公共实例、OSRM Demo 与自托管 OSRM；
  - 真实馆藏：Met、AIC、Smithsonian、Cleveland、Europeana 的 CC0/开放字段、key 与配额；
  - 影视与历史：TMDB 拒绝依据、Wikidata、Wikipedia、Wikimedia Commons、Library of Congress、UNESCO；
- 明确关键结论：
  - TMDB 不接入，影视图片不抓取，默认原创占位，仅用户名单驱动；
  - Open-Meteo Free API 仅非商业；商业化前切换付费计划；
  - 不调用 Nominatim 公共实例做自动补全，不调用 OSRM Demo，生产采用自托管方案；
  - 开放馆藏仅导入明确 CC0/公有领域且通过逐项权利字段校验的对象；
  - 使用 OSM 数据须处理 ODbL 署名与衍生数据库 share-alike；
  - 所有外部来源必须关联 `SourceRecord`，所有外部媒体必须关联有效 `RightsRecord`；API key 只放环境变量；
- 建立 `SourceRecord`/`RightsRecord`/`MediaAsset`/`DataStatus` 与注册表字段的映射、缓存/配额/降级建议、占位策略与后续任务实施清单；
- 更新 `docs/research/REFERENCES.md`，补充 Task 1.5 研究入口与官方条款索引；同步更新 `PROJECT_GUIDE.md`、`AGENTS.md`、`README.md` 与本文件状态为「待用户验收」。

### 13.3 本次新增/修改文件

| 文件 | 变更 |
| --- | --- |
| `docs/research/DATA_SOURCES_AND_COMPLIANCE.md` | **新增**：Task 1.5 外部数据来源、API 与版权合规研究总纲（24 源摘要、分模块结论、字段映射、缓存/占位策略、风险与验收对照） |
| `docs/research/data-source-registry.csv` | **新增**：24 个来源 × 21 字段结构化注册表（许可/署名/key/配额/缓存/状态/结论/风险） |
| `docs/research/REFERENCES.md` | **更新**：顶部说明与新增第 6 节 Task 1.5 研究入口及官方条款索引 |
| `docs/architecture/DOMAIN_MODEL.md` | **状态同步**：Task 1.4 已通过用户验收，状态改为已完成 |
| `docs/architecture/MODULE_BOUNDARIES.md` | **状态同步**：Task 1.4 已通过用户验收，状态改为已完成 |
| `PROJECT_GUIDE.md` | 版本 v0.1.6；Task 1.5 待用户验收；更新 ATLAS/CHRONICLE 数据方向与第 9.3 外部数据合规基线、第 15 节状态、第 16 节交付范围 |
| `AGENTS.md` | 当前基线更新：Task 1.1–1.4 已完成、Task 1.5 待用户验收、Task 1.6–9.10 未开始；下一步等待验收 Task 1.5 |
| `README.md` | 状态徽标/项目状态/阶段行/目录说明/文档导航/仓库说明更新为 Task 1.5 待用户验收，新增研究总纲与注册表入口 |
| `docs/WORKLOG.md` | 快照/状态表/决策 14/R-07/R-16–R-18/交接提示更新，新增第 13 节任务执行记录与收尾 |

### 13.4 校验结果

| 校验项 | 结果 |
| --- | --- |
| 数据源注册表 CSV | 通过：24 行、21 字段、24 个唯一 `source_id`；无空字段；结论分布 `ADOPT`=4、`ADOPT_WITH_CONDITIONS`=14、`PROTOTYPE_ONLY`=1、`REFERENCE_ONLY`=2、`REJECT`=3 |
| 来源覆盖 | 通过：`module_scope` 覆盖 ATLAS、ROAM、MUSEUM_REAL、MUSEUM_FILM、CHRONICLE、SEARCH_MEDIA；MUSEUM_Virtual 无外部源已在总纲单列 |
| 字段枚举 | 通过：`api_key_required` 仅 `NO`/`YES`/`CONDITIONAL`；`decision` 仅上述五类；`data_status_fit` 仅使用 `REALTIME`/`DELAYED`/`HISTORICAL` |
| 文档与索引一致性 | 通过：总纲结论分布、重点来源结论、`SourceRecord`/`RightsRecord`/`DataStatus` 映射与 CSV 一致；研究报告中的相对链接 0 缺失 |
| Markdown 结构 | 通过：新增研究总纲代码围栏成对；`REFERENCES.md` 与 `README.md` 相对链接 0 缺失；无未闭合 HTML/代码围栏 |
| 文件编码/换行 | 通过：新增与修改的 Markdown/CSV 均为 UTF-8、无 BOM、LF、无替换字符、末尾有换行 |
| 任务清单状态 | 通过：79 项任务编号完整；Task 1.1–1.4 已完成（4 项）、Task 1.5 待用户验收（1 项）、其余 74 项未开始 |
| 越界检查 | 通过：`frontend/`、`backend/`、`infra/`、`docs/decisions/`、`assets/licensed/` 仍仅含 `.gitkeep`；`data/curation/film-tv-list.txt` 仍无非注释行；未新增业务代码、依赖或第三方素材 |
| Git 检查 | 通过：`git diff --check` 无输出；产物与状态文档已提交并推送至 `origin/main`，工作区干净（提交哈希见交付说明与 `git log`） |

### 13.5 已知问题与限制

- 本研究仅完成 2026-12-22 时点的官方文档与条款核对，未做业务接入测试、压力测试或中国大陆网络可达性实测；条款变化风险由 D-01 与 R-16–R-18 跟踪；
- Europeana 的具体频控、Smithsonian 的 api.data.gov 账户额度、UNESCO 条款全文未完全确认，必须在对应模块接入前复核；
- Open-Meteo Free API 仅限非商业；若项目后续商业化，必须采购付费计划或替换来源（R-16）；
- OSM ODbL 对衍生数据库的 share-alike 影响、OpenFreeMap 无 SLA 的生产可用性，需要在 Task 1.6/1.7/3.x 进一步设计和验证；
- 博物馆/Commons 条目存在逐条权利差异，任何批量导入或图片下载都仍须逐条 `RightsRecord` 校验（R-17）；
- 本任务输出的“采用”仅是进入后续任务设计的允许清单，不等于已完成 API 接入或已取得任何媒体授权。

### 13.6 验收标准对照

| 验收关注点 | 状态 |
| --- | --- |
| 数据源清单完整、可检索 | 已完成（`DATA_SOURCES_AND_COMPLIANCE.md` 第 3 节 + `data-source-registry.csv` 24 项） |
| API 能力/许可/署名/配额评估 | 已完成（第 3、4 节与 CSV 21 字段） |
| 缓存、再分发、商业使用与密钥规则 | 已完成（第 4、5、6 节；仅环境变量，无密钥入库） |
| 分模块合规结论 | 已完成（ATLAS、ROAM、MUSEUM-Real、MUSEUM-Virtual、MUSEUM-Film、CHRONICLE、Search/Media） |
| 真实/虚拟/影视/Demo 与版权边界守住 | 已完成（拒绝 TMDB、不抓图、占位策略、CC0 过滤、OSM/NASA/USGS 署名与数据状态） |
| 未提前进入 Task 1.6、未接入真实数据/素材或创建工程 | 已完成（仅文档/CSV 与治理同步；业务目录保持 `.gitkeep`） |

### 13.7 收尾确认

- **Task 1.5 状态**：**待用户验收**（交付时点）；
- **待用户操作**：请确认是否验收 Task 1.5；验收通过后再启动 Task 1.6（MVP 范围与各模块验收标准确定）；
- **Git 同步**：Task 1.5 产物与状态文档提交并推送至 `origin/main`，具体提交哈希见交付说明与 `git log`；
- **注意**：Task 1.5 验收前不得开始 Task 1.6，不得更新 `frontend/`、`backend/`、`infra/` 为工程内容，不得写入外部真实数据或任何未经授权媒体。

---

## 14. Task 1.6 执行记录与收尾

### 14.1 任务信息

- **任务编号**：Task 1.6
- **任务名称**：MVP 范围与各模块验收标准确定
- **阶段**：阶段一：产品定义与项目治理
- **开始执行时间**：2026-12-22 19:05（UTC+8）
- **开始状态**：进行中
- **执行完成时间**：2026-12-22 19:20（UTC+8，收尾校验阶段）
- **执行完成状态**：**待用户验收**
- **验收前置事件**：2026-12-22 用户回复「继续1.6」，按制度视为验收通过 Task 1.5；Task 1.5 状态由「待用户验收」更新为「已完成」；同时启动 Task 1.6 并标记「进行中」。
- **边界**：仅完成 MVP 边界、优先级、种子内容下限、全局与模块验收标准、质量门禁与任务映射；未进入 Task 1.7，未创建前后端工程、数据库、Docker 或业务代码，未接入真实数据，未下载或打包任何第三方素材，未修改影视真实名单。

### 14.2 实际完成内容

- 新增 Task 1.6 主交付文档 `docs/product/MVP_SCOPE_AND_ACCEPTANCE.md`，共 10 个章节，覆盖：
  - MVP 定义、裁剪原则、P0/P1/P2 优先级与门禁、明确不做清单；
  - 按模块的 MVP 范围矩阵（核心/P1 可选/P2 后置/关联任务）；
  - 角色权限与 `CREATOR` 简化规则、核心场景、10 步黄金路径；
  - 61 条路由的 48 条 P0 启用 / 1 条 P1 可选 / 12 条 P2 隐藏划分及导航规则；
  - 种子内容最低下限、允许来源与明确拒绝来源、`DataStatus` 与 Demo 规则；
  - 全局、Identity、ATLAS、ROAM、MUSEUM-Real/Virtual/Film、Music、CHRONICLE、Search、Personal、Admin、Data Governance、Quality 的验收摘要；
  - 分层验收流程、证据清单、判定规则、范围变更规则与验收状态口径；
  - 79 项任务保持不变的执行关系、任务到验收域映射、交给 Task 1.7 的 6 个架构问题、Task 1.6 验收对照；
- 新增结构化验收索引 `docs/product/mvp-acceptance-index.csv`，修复初稿 12 列表头/11 列数据行的结构错误，形成 **68 行 × 12 列**：
  - 字段：`acceptance_id,domain,module,priority,gate,criterion,verification_method,evidence_required,owner_tasks,primary_route,status,notes`；
  - `P0` 64 条（`MVP_BLOCKER`）、`P1` 4 条（`MVP_OPTIONAL`），全部 68 个 ID 唯一，无空字段，初始 `status` 均为 `未验证`；
  - 分布：`GLOBAL` 7、`IDENTITY` 4、`ATLAS` 7 P0 + 2 P1、`ROAM` 6 P0 + 1 P1、`MUSEUM-REAL` 5、`MUSEUM-VIRTUAL` 6、`MUSEUM-FILM` 4、`CHRONICLE` 5、`SEARCH` 3、`PERSONAL` 4、`ADMIN` 3 P0 + 1 P1、`DATA_GOVERNANCE` 4、`QUALITY` 6；
- 关键口径：
  - 种子下限：≥3 城市（≥2 国、每城 ≥6 个有来源地点）、≥4 真实场馆、≥8 件 CC0/公有领域作品（≥2 个开放来源）、≥2 个真实展览导览（每个 ≥3 作品）、≥3 文明 / ≥6 事件 / ≥4 人物 / ≥3 时期；真实影视名单保持为空；
  - P1 仅 4 项：NASA GIBS 图层、Open-Meteo 气象图层（仅非商业）、自托管 OSRM 路线距离/耗时、`/admin/sources` 只读来源/版权台账；未实现时入口隐藏；
  - P2 明确后置：社区评论/评分/关注、公开收藏集、公开用户主页、通知订阅、完整后台、`/create` 聚合入口、完整账户设置、历史专题、外部影视元数据、多展厅/自由布局、生产部署与实时推送等；
  - 现有 79 项任务编号与顺序不变；P2 任务不得由 AI 自行跳过；到达 P1/P2 任务时由用户确认是否后置；
  - Task 1.7 待决：持久化与模块所有权强制、认证/角色与会话、外部 API 适配/缓存/降级、搜索投影/收藏引用/审计/上传存储、WebGL/地图降级、本地可复现启动与 CI。
- 同步更新治理文档状态：`PROJECT_GUIDE.md` 版本 v0.1.7（Task 1.6 待用户验收）、任务表 1.6 状态与第 16 节；`AGENTS.md` 当前基线与阅读入口；`README.md` 徽标、项目状态、目录树、文档导航与仓库说明；本文件快照、任务总览、决策 15、风险 R-11/R-12/R-15/R-16/R-17/R-18/R-19/R-20、第 9 节交接提示及第 14 节。

### 14.3 本次新增/修改文件

| 文件 | 变更 |
| --- | --- |
| `docs/product/MVP_SCOPE_AND_ACCEPTANCE.md` | **新增**：Task 1.6 MVP 范围与验收总纲（范围矩阵、角色、黄金路径、48/1/12 路由划分、种子下限、分模块验收摘要、门禁、P2 清单、任务映射与 Task 1.7 输入） |
| `docs/product/mvp-acceptance-index.csv` | **新增**：68 条验收项（64 P0 + 4 P1）× 12 字段结构化索引；已修复初稿列数不一致问题 |
| `PROJECT_GUIDE.md` | **状态同步/更新**：v0.1.7（Task 1.6 待用户验收）；第 4 节 MVP 说明、第 15 节状态说明与任务表、第 16 节当前状态与本次交付范围 |
| `AGENTS.md` | **状态同步**：Task 1.6 待用户验收；阅读入口补充 `docs/product/`；当前基线、下一步与文档同步规则更新 |
| `README.md` | **状态同步/更新**：状态徽标、项目状态、目录树（新增 `docs/product/`）、阶段行、文档导航与仓库说明 |
| `docs/WORKLOG.md` | **更新**：快照、任务总览、架构模式说明、决策 15、风险 R-11/R-12/R-15/R-16–R-20、第 9 节交接提示，新增第 14 节执行记录与收尾 |

### 14.4 校验结果

| 校验项 | 结果 |
| --- | --- |
| 验收索引结构 | 通过：68 行 × 12 字段，68 个唯一 `acceptance_id`，无空字段；P0=64、P1=4；门禁映射 P0→`MVP_BLOCKER`、P1→`MVP_OPTIONAL`；所有 `status` 初始为 `未验证`；每条 `criterion` 以句号结束且 `verification_method` 非空 |
| 领域分布一致性 | 通过：总纲第 6 节各域数量与 CSV 一致（GLOBAL 7、IDENTITY 4、ATLAS 9、ROAM 7、MUSEUM-REAL 5、MUSEUM-VIRTUAL 6、MUSEUM-FILM 4、CHRONICLE 5、SEARCH 3、PERSONAL 4、ADMIN 4、DATA_GOVERNANCE 4、QUALITY 6） |
| 路由覆盖 | 通过：`navigation-route-index.csv` 61 条全部被划分且无遗漏/多余：48 条 P0 + 1 条 P1（`AD03`）+ 12 条 P2（`G07`、`G08`、`G12`、`G16`、`G17`、`G18`、`G19`、`C02`、`C03`、`AD02`、`AD05`、`AD06`） |
| 验收 ID 引用 | 通过：总纲中出现的验收 ID 均存在于 CSV，无未知 ID |
| 文档结构与链接 | 通过：新增总纲相对链接 0 缺失；README 新增 `docs/product/` 目录与两份文档路径均存在；Markdown 代码围栏成对 |
| 文件编码/换行 | 通过：新增/修改的 Markdown/CSV 均为 UTF-8 无 BOM、LF、无替换字符、末尾换行；未新增含尾随空格的行 |
| 任务清单 | 通过：`PROJECT_GUIDE.md` 任务表仍为 79 项；Task 1.1–1.5 已完成、Task 1.6 待用户验收、Task 1.7–9.10 未开始 |
| 越界检查 | 通过：`frontend/`、`backend/`、`infra/`、`docs/decisions/`、`assets/licensed/` 仍仅 `.gitkeep`；`data/curation/film-tv-list.txt` 无非注释行；未新增业务代码、依赖、数据库脚本或第三方素材 |
| Git 检查 | 通过：`git diff --check` 无输出；Task 1.6 产物与状态文档已提交并推送至 `origin/main`，工作区干净（提交哈希见交付说明与 `git log`） |

### 14.5 已知问题与限制

- 本任务只定义范围与验收标准，**未实现任何功能**；68 条验收项的 `status` 均为 `未验证`，不得把“标准已定义”误读为“功能已通过”；
- 种子内容最低数量（城市、场馆、作品、历史内容等）是验收下限，尚待阶段四至七实际导入后做数据审计；
- P0/P1/P2 是对现有任务的裁剪视图，不自动删除现有 79 项任务；若后续按编号连续执行 P2 任务，需在到达时由用户确认是否延后（R-19）；
- `CREATOR` 能力采用 MVP 简化授予规则，尚待 Task 8.2 权限设计复核（R-20）；
- 中国大陆网络可达性、外部 API 实际配额与条款变化仍未实测，须在接入与部署前复核（R-16–R-18）；
- 公网生产部署、备份、监控告警、实时推送、完整多浏览器矩阵和最终宣传材料均明确后置，不属于 MVP 验收范围。

### 14.6 验收标准对照

| 验收关注点 | 状态 |
| --- | --- |
| MVP 边界与优先级清晰 | 已完成（总纲第 1–3、8 节；P0 64 / P1 4 / P2 明确清单） |
| 各模块验收标准可验证 | 已完成（`mvp-acceptance-index.csv` 68 条，每条有 criterion/verification_method/evidence_required/owner_tasks/primary_route） |
| 种子内容与合规下限明确 | 已完成（总纲第 5 节；对齐 Task 1.5 允许/拒绝来源与 `SourceRecord`/`RightsRecord`/`DataStatus`） |
| 导航与路由范围一致 | 已完成（61 条 = 48 P0 + 1 P1 + 12 P2 隐藏，脚本核对通过） |
| 质量门禁与验收流程明确 | 已完成（总纲第 7 节；Q-01–Q-06 与任务映射） |
| 后续任务可衔接 | 已完成（总纲第 9 节：79 项任务不变、阶段二/三使能、Task 1.7 待决问题） |
| 未提前进入 Task 1.7 或创建工程/数据 | 已完成（仅新增产品文档与验收索引；业务目录保持 `.gitkeep`，影视名单保持为空） |

### 14.7 收尾确认

- **Task 1.6 状态**：**已完成**（交付时点待验收；2026-12-22 用户回复「继续1.7」视为验收通过，已更新为「已完成」）；
- **Git 同步**：Task 1.6 产物与状态文档提交 `48401ff` 并推送至 `origin/main`；
- **注意**：Task 1.7 验收前不得开始 Task 1.8，不得提前创建前后端工程、数据库或写入真实数据/第三方素材；后续任务必须遵循本文件与 `docs/product/` 确定的 P0/P1/P2 门禁。

---

## 15. Task 1.7 执行记录（关键技术架构方案与 ADR 文档制定，待用户验收）

### 15.1 任务信息

- **任务编号/名称**：Task 1.7 关键技术架构方案与 ADR 文档制定
- **所属阶段**：阶段一「产品定义与项目治理」
- **前置验收**：用户回复「继续1.7」，视为 Task 1.6 验收通过（2026-12-22）
- **开始时间**：2026-12-22（用户回复「继续1.7」后）
- **完成时间**：2026-12-22 19:45（UTC+8，收尾校验完成时点）
- **当前状态**：**待用户验收**
- **任务边界**：仅交付架构方案、版本矩阵、ADR 与治理文档同步；不进入 Task 1.8，不创建前后端工程、数据库、Compose/Docker 配置、真实数据或第三方素材。

### 15.2 实际完成内容

1. **系统总体架构方案** `docs/architecture/SYSTEM_ARCHITECTURE.md`（752 行，14 个章节编号 0–13，含 4 幅 Mermaid 图）：
   - 架构目标、约束与质量属性；系统上下文与本地容器图；
   - 模块化单体 + 外层 `app` 组合根；11 个业务/支撑模块 + `shared`；模块 `api`/`internal` 包结构与 E01–E39 依赖边不变；Spring Modulith 2.2.0 + ArchUnit 自动强制；
   - PostgreSQL 单实例单库、每模块独立 schema（11 个模块 schema + `platform`）、无跨模块 FK/JOIN；JPA + Hibernate Spatial 写聚合，JdbcClient 读投影；Flyway 全局时间戳迁移，每迁移只改一个 schema；UUIDv4 + 公开 slug + 乐观锁；
   - 会话认证：Spring Security 7 + Spring Session JDBC，Cookie `ATLAS_SESSION`（HttpOnly/SameSite=Lax/生产 Secure）、CSRF `XSRF-TOKEN` + `X-XSRF-TOKEN`、Argon2id、登录失败限流、安全 `returnTo`、ADMIN 仅经环境变量首启种子创建；无 JWT/Redis；
   - REST `/api/v1`、RFC 9457 ProblemDetail + 稳定业务错误码、OpenAPI 3.1/springdoc 3.3.0、分页上限、CSP 与安全头；
   - 外部数据：请求路径不调用外部 API；模块内适配器写 PostgreSQL 持久快照 + Caffeine 短缓存；RestClient 3s 连接/8s 读取、GET 最多重试 1 次带抖动、4xx 不重试；来源白名单/SSRF 防护；USGS/EONET 陈旧窗口 24h，Open-Meteo（P1）6h；失败展示 `DELAYED`/`stale=true` 或诚实空态，不伪造；OpenFreeMap/OSM 瓦片浏览器直连并署名，失败可降级；
   - 搜索：`search.search_document`（`pg_trgm` + `simple` tsvector）；发布/撤回/暂停/恢复通过事务内同步 `@EventListener` 更新/清除投影，与业务同提交/回滚；`SearchIndexRebuildService` 幂等重建；不引入 Elasticsearch；查询 `q` 2–100、`size` 最大 50；
   - 收藏：`EntityRef` + `DisplaySnapshot`；`collection` 定义 `EntitySummaryResolver` SPI，实现位于 `app.adapter.CollectionEntitySummaryResolver`，不新增依赖边；撤回/私有/暂停目标展示泛化不可用文案；默认收藏集每用户唯一；
   - 媒体：RustFS 私有桶 `atlas-media`；`ObjectStoragePort` + AWS SDK v2 S3；上传 ≤5 MiB、魔数校验、TwelveMonkeys 解码、最大宽高 8192px/总像素 ≤40MP、重编码 display≤1600px/thumb≤480px 去 EXIF/GPS、原图私有、SHA-256 同所有者去重；公共媒体经后端控制器校验后流式返回，不使用公开预签名 URL；发布/导入强制 `RightsRecordService`/`SourceQuery` 门禁，无权利不公开、无来源不发布；
   - 管理治理：ADMIN 经公开治理命令执行暂停/恢复等；`AuditEntry` 只追加、同事务写入、脱敏，不记录密码/Cookie/token/邮箱/正文；非 ADMIN 不泄露管理数据；
   - 前端：React 19.3 / TypeScript 6.0.x / Vite 8.4 / React Router 8.5 / TanStack Query 5.108；MapLibre 6.23（ATLAS globe / ROAM mercator）；R3F 9.8 仅 MUSEUM 非地理沉浸且不与 MapLibre 同页同时运行；先 `useWebGLSupport()` 检测再动态 import，失败/context lost 渲染等价列表/画廊/2D/文本视图；Motion 默认并尊重 `prefers-reduced-motion`；URL 承载筛选与时间上下文；三视口及键盘无障碍；
   - 本地运行/测试：Vite 5173 代理 `/api` → Boot 8080；Compose PostgreSQL 18/PostGIS + RustFS；单 JAR 同源托管 SPA；环境变量校验；JUnit/AssertJ/Mockito/Testcontainers/Modulith/ArchUnit + Vitest/Testing Library + Playwright（三视口/WebGL 禁用/axe）；CI 在 Task 3.8；无 Docker 风险 R-21 要求 Task 3.5/3.7 安装验证，否则须新 ADR，不得用 H2/SQLite 替代；
   - 两项跨模块本地事务白名单：① `app.usecase.CreateVirtualPavilionUseCase` 同事务调用 `identity.api.UserCapabilityService.grantCreatorIfAbsent(userId)` → `museum.api.VirtualPavilionCommandService.createDraft(userId, cmd)`；② `admin` 治理服务同事务调用目标模块公开治理命令 + 写 `admin.audit_entry`；作为 Task 1.4“事务只改一个模块”的最小必要例外记录于 ADR-0002/0004/0010 与 R-23。
2. **版本矩阵** `docs/architecture/VERSION_MATRIX.md` 与 `docs/architecture/version-matrix.csv`：
   - CSV 为 **32 行（V01–V32）× 9 列**（`component_id,component,category,version_baseline,version_status,official_source,checked_at,compatibility_notes,owed_lock_task`），全量加引号、LF、无空字段，核查日期均为 2026-12-22；
   - 关键基线：JDK 25 LTS；Spring Boot 4.2.1 + Spring Modulith 2.2.0（回退 4.1.4 + 2.1.3）；Maven 3.9.9；PostgreSQL 18.7 + PostGIS 3.7.0 + pg_trgm；RustFS 1.x（替代已归档 MinIO OSS）；TwelveMonkeys 3.15.3；AWS SDK v2 S3 2.58.x；springdoc 3.3.0；Node 24 LTS；React 19.3；TypeScript 6.0.x；Vite 8.4；React Router 8.5.5；TanStack Query 5.108.9；MapLibre 6.23.1；R3F 9.8.2；Motion 15.0.3；
   - 明确排除 Redis/MQ/Elasticsearch/MinIO/TMDB/Nominatim 公共实例/OSRM Demo；GSAP + ScrollTrigger、Lenis 仅条件引入、不默认安装；
   - 记录当前本机与基线差距：JDK 21.0.5、Node 22.23.2、未安装 Docker（R-21/R-22），并标注各项待锁定任务（Task 3.1/3.3/3.5/3.6/3.7）。
3. **关键架构决策 ADR**：
   - 新增 `docs/decisions/README.md`（索引、状态与治理规则、模板、Task 1.6 第 9.3 节对应关系）与 12 篇 ADR（ADR-0001–ADR-0012），全部状态为「待用户验收」；
   - ADR-0001 技术栈版本基线；ADR-0002 模块化单体与边界强制；ADR-0003 持久化 schema 所有权与迁移；ADR-0004 会话认证、权限与 CREATOR 授予；ADR-0005 REST、ProblemDetail 与 OpenAPI；ADR-0006 外部数据适配、缓存与降级；ADR-0007 搜索投影一致性；ADR-0008 收藏 `EntityRef` 与跨模块读端口；ADR-0009 媒体对象存储、上传与权利门禁；ADR-0010 管理治理与审计；ADR-0011 前端渲染与 WebGL 降级；ADR-0012 本地运行、Compose 与测试；
   - 删除 `docs/decisions/.gitkeep`（目录现有 13 个 Markdown 文件，不再保留占位文件）。
4. **治理文档同步**：
   - `README.md`：状态徽标改为 `Task 1.7-待用户验收`，同步项目状态、技术栈概览、目录树、文档导航与仓库说明；
   - `PROJECT_GUIDE.md`：升级为 v0.1.8（Task 1.7 待用户验收），第 9.2–9.7 节替换为已定技术基线，任务表 1.6 已完成 / 1.7 待用户验收，第 15、16 节同步交付范围与下一项 Task 1.8；
   - `AGENTS.md`：最后更新改为 Task 1.7 待用户验收，当前基线与下一步同步（仅待用户验收后才进入 Task 1.8）；
   - `docs/WORKLOG.md`：更新快照、任务总览、第 3 节技术方案、决策 11/15 为已通过用户验收并新增决策 16、风险 R-01/R-02/R-08/R-14/R-16 更新并新增 R-21（无 Docker）、R-22（JDK/Node 低于基线）、R-23（跨模块事务白名单）、R-24（RustFS 较新），重写第 9 节交接提示，补充 14.7 验收说明并新增本节。
5. **版本事实核查（2026-12-22 官方信息）**：
   - Spring Boot 4.0.11 OSS 支持已于 2026-12-17 结束；4.2.1 与 4.1.4 于 2026-12-17 发布；
   - PostgreSQL 19 已发布，但 Flyway 2026-12-11 支持表仅列到 18，故选 PostgreSQL 18.7；PostGIS 3.7.0 支持 PostgreSQL 14–19；
   - MinIO OSS 社区仓库已归档/仅源码，选择 Apache 2.0 的 RustFS 1.x（1.0.0 GA 2026-09-16），Task 3.7 固定 tag/digest；
   - 以上结论与来源 URL 均写入 `VERSION_MATRIX.md`、`version-matrix.csv` 与相关 ADR。

### 15.3 本次新增/修改/删除文件

| 文件 | 变更 |
| --- | --- |
| `docs/architecture/SYSTEM_ARCHITECTURE.md` | **新增**：系统总体架构方案（13 节 + 摘要，含 4 幅 Mermaid 图与验收对照） |
| `docs/architecture/VERSION_MATRIX.md` | **新增**：版本矩阵说明、环境差距、兼容性决策、锁定规则与官方来源 |
| `docs/architecture/version-matrix.csv` | **新增**：32 行（V01–V32）× 9 列版本索引 |
| `docs/decisions/README.md` | **新增**：ADR 索引、状态治理规则与模板 |
| `docs/decisions/ADR-0001` … `ADR-0012`（12 篇） | **新增**：覆盖技术基线、模块边界、持久化、认证权限、API、外部数据、搜索、收藏、媒体、治理审计、前端渲染、本地运行与测试 |
| `docs/decisions/.gitkeep` | **删除**：已有实际 ADR 文档，不再保留占位文件 |
| `README.md` | **更新**：状态徽标、项目状态、技术栈、目录树、文档导航、仓库说明 |
| `PROJECT_GUIDE.md` | **更新**：v0.1.8；第 5.3、9.2–9.7、15、16 节与任务表状态 |
| `AGENTS.md` | **更新**：最后更新时间、当前基线（Task 1.7 待用户验收）与下一步门禁 |
| `docs/WORKLOG.md` | **更新**：快照、任务总览、技术方案、决策 16、风险 R-21–R-24、第 9 节、14.7、新增第 15 节 |

**边界核查**：`frontend/`、`backend/`、`infra/`、`assets/licensed/` 仍仅 `.gitkeep`；未新增业务代码、构建配置、数据库脚本、Compose 文件、真实数据或第三方素材；`data/curation/film-tv-list.txt` 无非注释行；`docs/product/mvp-acceptance-index.csv` 未改动（68 条全部 `status=未验证`）；`MODULE_BOUNDARIES.md` 与 E01–E39 39 条依赖边保持不变。

### 15.4 校验结果

> 本任务为架构与文档任务，无代码构建或单元测试；以下为文档结构、数据索引、状态一致性与仓库边界校验结果。

| 校验项 | 结果 |
| --- | --- |
| 新增文档编码与格式 | 通过：16 个新增文档（15 个 Markdown + 1 个 CSV，含架构文档 2 篇、ADR 索引 1 篇、ADR 12 篇）均为 UTF-8 无 BOM、LF、无替换字符、末尾换行；新增文档无尾随空格（0 警告）；修正了初始写入时 15 个 Markdown 文件缺少末尾换行的问题后才完成提交 |
| Markdown 链接与围栏 | 通过：19 个相关 Markdown（新增文档 + README/PROJECT_GUIDE/AGENTS/WORKLOG）相对链接全部可解析，代码围栏成对；`SYSTEM_ARCHITECTURE.md` 含 4 个 `mermaid` 代码块 |
| 版本矩阵 CSV | 通过：32 数据行 × 9 列，V01–V32 唯一，无空字段，`checked_at` 均为 2026-12-22，表头与文档一致 |
| ADR 完整性与索引 | 通过：`docs/decisions/` 共 13 个 Markdown（README + 12 篇 ADR），文件名符合 `ADR-NNNN-kebab-case.md`；12 篇均含状态「待用户验收」及背景/决策/后果/替代方案/验证方式章节，全部在 `README.md` 与 `SYSTEM_ARCHITECTURE.md` 中索引；无 `.gitkeep` |
| 任务清单与状态 | 通过：`PROJECT_GUIDE.md` 任务表共 79 项；Task 1.1–1.6 `已完成`、Task 1.7 `待用户验收`、其余 72 项 `未开始`；治理文档无矛盾旧状态（历史章节除外） |
| 规范与边界 | 通过：`frontend/`、`backend/`、`infra/`、`assets/licensed/` 仅 `.gitkeep`；`film-tv-list.txt` 非注释行为 0；`mvp-acceptance-index.csv` 无 git 改动且 68 条全部 `未验证`；未新增代码/数据库/依赖/Compose 或第三方素材 |
| Git 检查与同步 | 通过：`git diff --check` 无输出；Task 1.7 全部产物与状态文档提交并推送至 `origin/main`（提交哈希见交付报告与 `git log`），工作区干净 |

### 15.5 已知问题与限制

- **尚未通过运行时验证**：本任务只制定架构与版本基线，没有创建或运行任何工程代码；所有版本兼容性与运行假设需在 Task 3.1（JDK/Node/Maven）、3.3（前端）、3.5（PostgreSQL/PostGIS）、3.6（上传/API）、3.7（RustFS）实测确认；
- **Spring Boot 4.2.1 验证与回退**：4.2.1 + Spring Modulith 2.2.0 为选定基线，若 Task 3.x 发现阻塞性兼容问题，整体回退 4.1.4 + Modulith 2.1.3（需写入 ADR/版本矩阵并保留证据）；
- **本机环境差距**：当前 JDK 21.0.5、Node 22.23.2 低于基线（R-22）；当前未安装 Docker（R-21），Task 3.5/3.7 前必须安装 Docker Desktop + WSL2 并验证，若无法安装须新增 ADR 评估原生 PostgreSQL + 本地文件系统降级，不得用 H2/SQLite 替代；
- **RustFS 较新**（R-24）：需在 Task 3.7 固定 tag/digest 并验证 S3 操作，`ObjectStoragePort` 隔离替代风险；
- **跨模块事务白名单**（R-23）：仅允许首次建馆授予 CREATOR 与管理员治理+审计两处，需在 Task 3.4 用 Spring Modulith + ArchUnit 自动强制；如新增例外必须新写 ADR；
- **交付时状态**：12 篇 ADR 状态为「待用户验收」；用户 2026-12-22 回复「继续1.8」验收通过后已按治理流程更新为「已接受」；
- **外部数据条款**：Open-Meteo 非商业限制、OSM ODbL、OpenFreeMap 无 SLA 等需在接入/商业化前复核，契约与降级要求见 ADR-0006；本任务未安装依赖、未访问或下载外部素材。

### 15.6 验收标准对照

| 验收关注点 | 状态 |
| --- | --- |
| 总体架构覆盖各模块、关键流程、数据、接口、部署与质量属性 | 已完成（`SYSTEM_ARCHITECTURE.md` 第 0–13 节，含上下文/容器/关键流程 Mermaid 图） |
| 版本矩阵有官方依据并与环境兼容 | 已完成（`VERSION_MATRIX.md` + 32 条 CSV，来源与核查日期 2026-12-22，记录环境差距与回退组合） |
| 关键技术决策均有 ADR 且可追溯 | 已完成（`docs/decisions/README.md` + ADR-0001–ADR-0012，状态均为待用户验收） |
| 与已验收领域模型、模块边界和 MVP 范围一致 | 已完成（11 模块 + `shared`，E01–E39 依赖边不变，合规/路由/MVP 门禁沿用 Task 1.4–1.6） |
| 不提前进入 Task 1.8、不创建工程/数据库/真实数据 | 已完成（业务目录保持 `.gitkeep`，无新增代码/数据库/Compose/素材） |
| 治理文档同步、校验与提交推送 | 已完成（README/PROJECT_GUIDE/AGENTS/WORKLOG 同步，全部校验通过并推送 `origin/main`） |

### 15.7 收尾确认

- **交付时状态**：待用户验收（2026-12-22 交付）；
- **验收结果**：用户回复「继续1.8」视为 Task 1.7 验收通过，状态更新为「已完成」，12 篇 ADR 更新为「已接受」（见任务 1.8 状态同步记录）；
- **Git 同步**：Task 1.7 产物与状态文档已提交并推送至 `origin/main`（提交 `b49f293`），后续状态同步改动随 Task 1.8 提交推送，详细提交记录见 `git log`；
- **注意**：本任务保持「待用户验收 → 已完成」闭环，后续任务不得回退其架构/版本基线；Task 1.7 验收后已于 Task 1.8 按授权创建初始工程骨架与壳层，但业务实现仍按任务清单推进。

---

## 16. Task 1.8 Web 应用壳层与初始工程脚手架（已完成）

### 16.1 任务信息

| 字段 | 内容 |
| --- | --- |
| 任务编号 | Task 1.8 |
| 任务名称 | Web 应用壳层与初始工程脚手架 |
| 任务目标 | 创建可运行的最小前端、后端初始工程骨架与 Web 应用壳层，建立 P0 路由壳、响应式壳层导航、搜索浮层、管理后台壳层、错误边界、基础测试与三视口视觉走查证据，为后续任务提供可运行基线 |
| 开始时间 | 2026-12-22（用户回复「继续1.8」并明确授权后续任务按需自行安装 Docker 等工具） |
| 交付时间 | 2026-12-22 |
| 当前状态 | **待用户验收** |
| 范围边界 | 仅壳层与初始脚手架；不实现业务数据、认证登录、数据库、对象存储、外部数据接入或任何 Task 2.1 及之后的设计/业务内容 |

### 16.2 完成内容

1. **前端工程脚手架（`frontend/`）**：
   - 技术栈：React 19.3.1、TypeScript 6.0.3、Vite 8.4.5、React Router 8.5.5、TanStack Query 5.108.9、Motion 15.0.3；样式采用 CSS Variables + CSS Modules，无 Tailwind/Redux；`package.json` 与 `package-lock.json` 锁定精确版本；Node 引擎声明 `>=24.0.0`；
   - 工具链：Vitest 5.1.2、Testing Library、jsdom 31.3.0、ESLint 10.17.0、typescript-eslint 8.77.0、Playwright 1.66.1、`@types/node` 26.6.12；`vite.config.ts` 固定 dev 端口 5173、preview 端口 4173，均将 `/api`、`/actuator` 代理到 `VITE_API_PROXY_TARGET ?? http://127.0.0.1:8080`；`vitest.config.ts` 使用 jsdom、globals、`src/tests/setup.ts`、`css:false`；`tsconfig.json` 严格模式且覆盖 `src`、配置文件与 `e2e`；
2. **壳层视觉与设计系统**：
   - 自然博物馆级编辑设计 + 可操作空间 + 克制液态玻璃方向；基调为墨色、暖纸、矿物绿、赭石、陶土、石板蓝；正文页面采用暖纸编辑式排版，ATLAS 首页为深色球体几何舞台；玻璃仅用于顶部 `ContextBar`、搜索浮层与场景 Dock，不使用全站玻璃；尊重 `prefers-reduced-motion` 与 `prefers-reduced-transparency`；
   - 首页内联 SVG 静态几何球体（经纬网与轨道，无真实地理点），含轻度鼠标倾斜（reduced-motion 禁用）；`useWebGLSupport` 检测 WebGL 并给出可用/不可用降级文案，无 WebGL 时页面仍完整渲染；Dock 诚实标注「图层/时间轴待接入」；
3. **路由与导航壳层**：
   - `frontend/src/app/routeManifest.ts` 定义 48 条 P0 路由（G/A/R/M/C/AD，含 G22 `*`），`routes.tsx` 自动映射定制页面或 `RoutePlaceholder`；P1 AD03 与 12 条 P2 路由不注册、不进入公开导航（`/reset-password`、`/me/settings`、`/collections/:id`、`/u/:handle`、`/create`、`/me/subscriptions`、`/me/notifications`、`/chronicle/topics`、`/chronicle/topics/:topicId`、`/admin/content`、`/admin/users`、`/admin/operations`）；
   - 桌面端 `WorldRail` + `ContextBar`，移动端顶栏 + 底栏；`/admin` 使用独立 `AdminShell`（AD01 `/admin`、AD04 `/admin/moderation`、AD07 `/admin/audit`），根路径下未匹配显示 404；
   - 搜索：壳层 `SearchOverlay` 支持 Ctrl/⌘+K 打开、Esc 关闭与焦点还原、壳层路由匹配；`/search` 支持 `?q=`、提交、清除与结果空态；仅为壳层导航匹配，不搜索业务数据；
   - 页面：ROAM/CHRONICLE/MUSEUM 各含自绘 SVG 研究图与诚实空态；MUSEUM 区分真实场馆/虚拟展馆用户策展/影视名单/音乐 Coming Soon 四入口，音乐页无播放器/试听/曲库/上传；`/sources` 解释实时/延迟/历史/Demo 与发布规则并展示来源空态；`/about` 通过 TanStack Query 请求 `/actuator/health` 展示后端在线/离线并说明壳层能力、不包含内容与快捷键；`/me` 为受保护空态并引导 `/login?returnTo=%2Fme`；`/login`、`/register` 无虚假表单；403/404/500 文案分离且不暴露堆栈；
4. **前端测试与视觉走查**：
   - Vitest 6 个测试文件 28 项测试全部通过；TypeScript `tsc --noEmit` 0 错误；ESLint 0 错误；生产构建通过并按路由懒加载拆包；
   - Playwright 端到端覆盖 3 个项目（desktop-1440x900、tablet-768x1024、mobile-390x844）：`shell.spec.ts` 11 项 + `responsive.spec.ts` 48 条 P0 路由逐条检查 + `visual.spec.ts` 10 个画面截图，合计 22 项/项目，共 **66/66 通过**（本机通过 `PW_CHANNEL=msedge` 使用 Microsoft Edge 执行）；
   - `docs/evidence/task-1.8/visual/` 下保存三视口各 10 张 JPEG 截图（共 30 张），并生成 `contact-sheet-1.jpg`（01–05）与 `contact-sheet-2.jpg`（06–10）人工查看，结论与修复记录写入 `docs/evidence/task-1.8/VISUAL_WALKTHROUGH.md`；
5. **后端工程脚手架（`backend/`）**：
   - 单 Maven 模块，parent Spring Boot 4.2.1，Java 25，import Spring Modulith BOM 2.2.0；依赖 `spring-boot-starter-webmvc`、`spring-boot-starter-actuator`、`spring-modulith-starter-core`，测试依赖 `spring-boot-starter-test`、`spring-modulith-starter-test`；
   - `AtlasApplication` 使用 `@SpringBootApplication` + `@Modulithic(systemName = "ATLAS", sharedModules = "shared")`；`com.atlas.app` 为 `@ApplicationModule(type = OPEN)` 并含 `web` 子包；`com.atlas.shared.api` 为 `@NamedInterface("api")`；11 个模块（identity、media、museum、roam、atlas、chronicle、collection、community、notification、search、admin）各自建立 `api`（`@NamedInterface("api")`）与 `internal` 包及 `package-info.java`；无业务类、控制器、数据库或认证实现；
   - `application.yml`：开启虚拟线程、端口 8080、错误响应不包含 message/stacktrace/exception、仅暴露 Actuator `health`、`show-details: never`、`info.app` 标识 shell-scaffold / task 1.8 / data-connected false；
   - 后端测试 6/6 通过：上下文加载 1 项、Modulith 模块结构校验 2 项、Actuator 健康与端点暴露边界 3 项；`mvn -DskipTests package` 生成可执行 JAR `backend/target/atlas-backend-0.1.0-SNAPSHOT.jar`（27,372,019 bytes）；
   - Maven Wrapper 已生成（`mvnw`、`mvnw.cmd`、`.mvn/wrapper/maven-wrapper.properties`，wrapper 3.3.4、Maven 3.9.9、`only-script`）；已实际执行 `.\mvnw.cmd -v` 验证通过，成功下载并在 JDK 25 下运行 Maven 3.9.9；
6. **前后端联通验证**：
   - 使用 JDK 25 启动后端可执行 JAR 到 8080，`/actuator/health` 返回 200 与 `UP`；
   - 启动 `vite preview` 到 4173，确认 `http://127.0.0.1:4173/actuator/health` 经代理返回 200 UP；用 Playwright + Edge 访问 `/about` 确认页面显示「后端骨架在线」，并保存截图 `docs/evidence/task-1.8/live-about-backend-online-1440x900.jpg`；验证结束后已停止临时进程并确认端口关闭；
7. **治理与文档同步**：
   - Task 1.7 验收结果同步：`PROJECT_GUIDE.md` 将 Task 1.7 标为已完成并将 Task 1.8 纳入任务表（任务总数 79→80）；12 篇 ADR 状态更新为「已接受」；`SYSTEM_ARCHITECTURE.md`、`VERSION_MATRIX.md`、`docs/decisions/README.md` 状态同步为已通过用户验收；
   - `README.md` 更新徽标、项目状态、技术栈实际落地情况、快速运行说明、目录树、证据导航；新增 `backend/README.md`、`docs/evidence/task-1.8/VISUAL_WALKTHROUGH.md`；本文件新增第 16 节；
   - `PROJECT_GUIDE.md`、`AGENTS.md`、`README.md`、本文件统一将 Task 1.8 状态写为「待用户验收」，沿用「不自行宣布完成」规则；
   - 环境更新：JDK 25（Temurin 25.0.5.1+2）已安装并实测；Node 24.15.0 可通过 `C:\nvm4w\nodejs` 显式调用；Docker 仍未安装，用户已授权后续任务按需自行安装。

### 16.3 新增与修改文件

| 路径 | 类型 | 说明 |
| --- | --- | --- |
| `frontend/package.json`、`frontend/package-lock.json`、`frontend/index.html`、`frontend/vite.config.ts`、`frontend/vitest.config.ts`、`frontend/tsconfig.json`、`frontend/eslint.config.js`、`frontend/playwright.config.ts`、`frontend/public/favicon.svg` | 新增 | 前端工程配置、依赖锁定、构建/测试/E2E 配置与静态图标 |
| `frontend/src/`（`main.tsx`、`styles/`、`app/`、`shared/`、`features/`、`tests/`） | 新增 | 壳层入口、全局样式与设计令牌、路由清单与壳层布局、搜索浮层、各模块壳层页面/空态、API 客户端与 6 组单元测试 |
| `frontend/e2e/{shell,responsive,visual}.spec.ts` | 新增 | Playwright 三视口壳层交互、48 条 P0 路由响应式检查与 10 个画面截图测试 |
| `frontend/.gitkeep` | 删除 | 由实际前端工程替代 |
| `backend/pom.xml`、`backend/mvnw`、`backend/mvnw.cmd`、`backend/.mvn/wrapper/maven-wrapper.properties` | 新增 | 后端 Maven 工程定义与 Maven Wrapper 3.3.4 |
| `backend/src/main/java/com/atlas/`（`AtlasApplication`、`app/`、`shared/api/`、11 个模块 `api` 与 `internal` 的 `package-info.java`）与 `backend/src/main/resources/application.yml` | 新增 | Spring Boot + Spring Modulith 初始包骨架与配置，仅健康检查，无业务实现 |
| `backend/src/test/java/com/atlas/{AtlasApplicationTests,ModularStructureTests,ActuatorHealthTest}.java` | 新增 | 上下文、Modulith 结构、Actuator 暴露边界共 6 项测试 |
| `backend/README.md` | 新增 | 后端骨架环境、命令、Wrapper 使用与阶段边界说明 |
| `backend/.gitkeep` | 删除 | 由实际后端工程替代 |
| `docs/evidence/task-1.8/VISUAL_WALKTHROUGH.md`、`contact-sheet-1.jpg`、`contact-sheet-2.jpg`、`live-about-backend-online-1440x900.jpg`、`visual/<3 个项目>/*.jpg` | 新增 | 三视口 30 张截图、两张拼图、联通验证截图与视觉走查记录 |
| `README.md`、`PROJECT_GUIDE.md`、`AGENTS.md`、`docs/WORKLOG.md` | 修改 | Task 1.8 交付状态、运行说明、环境更新、任务与交接同步 |
| `docs/architecture/SYSTEM_ARCHITECTURE.md`、`docs/architecture/VERSION_MATRIX.md`、`docs/decisions/README.md`、`docs/decisions/ADR-0001`–`ADR-0012` | 修改 | 记录 Task 1.7 通过用户验收、12 篇 ADR 状态更新为「已接受」 |

### 16.4 校验结果

| 校验项 | 结果 |
| --- | --- |
| 前端类型检查 | 通过：`node node_modules/typescript/bin/tsc --noEmit` 0 错误 |
| 前端代码规范 | 通过：`node node_modules/eslint/bin/eslint.js .` 0 错误 |
| 前端单元测试 | 通过：Vitest 6 个测试文件 **28/28** 通过 |
| 前端生产构建 | 通过：`vite build` 成功；路由懒加载拆包 |
| 前端端到端测试 | 通过：Playwright 三视口 **66/66**（`PW_CHANNEL=msedge`；每项目 22 项：shell 11 + responsive 1 + visual 10） |
| 后端单元/集成测试 | 通过：`mvn -B -ntp test` **6/6** 通过（上下文 1、Modulith 结构 2、Actuator 边界 3） |
| 后端打包 | 通过：`mvn -B -ntp -DskipTests package` 成功，生成可执行 JAR（27,372,019 bytes） |
| Maven Wrapper | 通过：`.\mvnw.cmd -v` 成功下载并运行 Maven 3.9.9（Temurin Java 25.0.5.1） |
| 前后端联通 | 通过：后端 8080 `/actuator/health` 返回 200 UP；Vite preview 4173 代理返回 200 UP；浏览器 `/about` 显示「后端骨架在线」并留存截图 |
| 视觉走查 | 通过：30 张截图与 2 张拼图已生成并人工查看，无明显裁切/溢出/白屏；修复点见 `VISUAL_WALKTHROUGH.md`（嵌套 `<main>`、搜索 `autoFocus` 焦点、移动端滚动标签误报、首页等待文案） |
| 范围边界 | 通过：未实现业务数据、认证登录、数据库、对象存储、外部数据接入或 Task 2.1；P1 AD03 与 12 条 P2 路由未注册；音乐页为 Coming Soon；影视名单保持空 |
| 文档与 Git | 通过：README/PROJECT_GUIDE/AGENTS/WORKLOG/backend README/VISUAL_WALKTHROUGH 状态同步；最终编码、链接与 `git status` 检查见收尾记录与交付报告 |

### 16.5 已知问题与限制

- **当前仅为壳层与骨架**：所有页面均为壳层、静态几何预览、壳层导航匹配与诚实空态，不代表真实地图、实时数据、业务 API 或 AI 功能已实现；
- **Playwright 默认浏览器**：本机使用系统 Microsoft Edge（`PW_CHANNEL=msedge`）完成验证；默认 Chromium 二进制下载较慢，未在本机完成默认通道复测，新环境需运行 `npx playwright install chromium` 或设置 `PW_CHANNEL=msedge`（R-25）；
- **Maven Wrapper 首次运行网络**：Wrapper 已实测可用；首次执行需下载 Maven 3.9.9 发行包（约 9MB），本机已缓存至 `C:\Users\XieYufeng\.m2\wrapper\dists`，干净环境离线时需提前准备缓存或使用本机 Maven；
- **Docker 仍未安装**：Task 1.8 不依赖 Docker；用户已授权后续任务按需自行安装，Task 3.5/3.7 前需安装并验证（R-21）；
- **Node PATH 差异**：Agent 默认 PATH 可能命中内置 Node 22，前端校验均显式使用 `C:\nvm4w\nodejs` 下 Node 24.15.0；后续需在 Task 3.1/3.3 固化（R-03/R-22）；
- **依赖与版本**：前端与后端骨架依赖按 2026-12-22 查证版本锁定，但正式业务依赖与补丁锁定仍按 Task 3.1/3.3 复核；若 Spring Boot 4.2.1 + Modulith 2.2.0 后续出现阻断冲突，按 ADR-0001 回退 4.1.4 + 2.1.3 并记录。

### 16.6 验收标准对照

| 验收关注点 | 状态 |
| --- | --- |
| 可运行的前后端初始骨架（无业务实现） | 已交付：前端 Vite dev/preview 可运行，后端测试、打包、JAR 启动与 `/actuator/health` 验证通过 |
| 48 条 P0 路由壳、P1/P2 未提前暴露 | 已交付：`routeManifest.ts` 48 条 P0 路由与 404；P1 AD03 与 12 条 P2 不注册，测试覆盖 |
| 桌面、平板、移动端壳层导航与响应式 | 已交付：WorldRail/ContextBar、移动顶栏/底栏；三视口 66 项 E2E 无溢出、无页面错误 |
| 搜索浮层、错误边界与错误页 | 已交付：SearchOverlay 快捷键/Esc/焦点还原、`/search` 查询；403/404/500 文案分离且不暴露堆栈 |
| 管理后台壳层与诚实空态 | 已交付：独立 AdminShell；`/admin`、`/admin/moderation`、`/admin/audit` 展示权限与数据空态，无假操作 |
| 测试与三视口视觉证据 | 已交付：前端 tsc/eslint/Vitest 28/28/Playwright 66/66，后端 mvn test 6/6/打包；30 张截图、拼图与 `VISUAL_WALKTHROUGH.md` |
| 不实现业务数据、认证、数据库、外部数据接入或 Task 2.1 | 已遵守：无数据库/认证/业务类/外部接入；影视名单为空，音乐 Coming Soon |
| 治理文档同步与 Git 提交推送 | 已同步并待提交收尾（最终哈希与工作区状态见交付报告及 `git log`） |

### 16.7 收尾确认

- **交付时状态**：待用户验收（2026-12-22）；
- **验收结果**：用户 2026-12-22 回复「继续执行2.1」视为 Task 1.8 验收通过，状态更新为「已完成」（见 17.1/17.7 状态同步）；
- **Git 同步**：Task 1.8 全部代码、测试证据与治理状态文档已提交并推送至 `origin/main`（提交 `b1c22a4`），后续状态同步改动随 Task 2.1 提交推送，详细提交记录见 `git log`；
- **下一步**：Task 2.1 品牌视觉方向与设计基准确定已按用户指示启动；Task 2.1 交付后保持待用户验收，不自行进入 Task 2.2。

---

## 17. Task 2.1 品牌视觉方向与设计基准确定（已完成）

### 17.1 任务信息

| 字段 | 内容 |
| --- | --- |
| 任务编号 | Task 2.1 |
| 任务名称 | 品牌视觉方向与设计基准确定 |
| 阶段 | 阶段二：视觉设计系统 |
| 任务目标 | 在 Task 1.2 视觉参考库、Task 1.3 信息架构与 Task 1.8 壳层基础上，比较并确定 ATLAS 品牌视觉方向，形成可指导后续视觉设计任务的原创情绪板、设计基准与模块视觉基准 |
| 开始时间 | 2026-12-22（用户回复「继续执行2.1」，同时视为 Task 1.8 验收通过） |
| 交付时间 | 2026-12-22 |
| 当前状态 | **已完成**（交付时待用户验收；2026-12-22 用户回复「继续2.2」视为验收通过） |
| 范围边界 | 仅品牌视觉方向、情绪板、模块视觉基准、结构化索引与原创品牌情绪图；不修改前端/后端代码、Design Token、组件库或任何业务功能；不进入 Task 2.2–2.9 |

### 17.2 完成内容

1. **状态与治理同步（Task 1.8 → Task 2.1）**：
   - 用户回复「继续执行2.1」视为 Task 1.8 验收通过；`PROJECT_GUIDE.md`、`AGENTS.md`、`README.md`、本文件将 Task 1.8 标记为「已完成」，将当前阶段推进到阶段二「视觉设计系统」，将 Task 2.1 标记为「待用户验收」；
   - Task 1.1–2.1 任务总表保持 80 项，状态为 8 项已完成、Task 2.1 待用户验收、其余 71 项未开始；`docs/product/mvp-acceptance-index.csv`、`docs/design/navigation-route-index.csv`、`assets/references/visual-reference-index.csv` 与 `data/curation/film-tv-list.txt` 未修改；
2. **品牌视觉方向主文档（`docs/design/BRAND_VISUAL_DIRECTION.md`）**：
   - 继承 Task 1.2 核心命题「自然博物馆级编辑设计 + 可操作空间 + 克制液态玻璃」与 Task 1.3 四世界/五层导航，比较三套候选方向：A 活态矿物图集 The Living Mineral Atlas（28/30，选定）、B 沙漠田野手记 Desert Field Journal（22/30，辅语言）、C 空灵潮汐仪器 Ethereal Tidal Instrument（20/30，辅语言）；
   - 确定最终方向「活态矿物图集」，核心视觉公式「经纬 × 地层 × 纸页」，设计原则「空间是舞台，纸张是阅览室，玻璃是控制层」；
   - 建立色彩工作色板与比例（墨/暖纸/矿绿/赭石/陶土/石板蓝）、世界环境色与四类数据状态语义色、字体角色与排版方向、版式页面原型、材质与光照规则、图形母题与图像真实性边界、动效气质、文案语气、可访问性与性能底线；
   - 文档化对比度实测与 Task 1.8 壳层审查发现：`--text-muted`（`#6b756f`）在 `paper-50` 上 4.23:1、`--ochre-600`（`#9a6a34`）在 `paper-50` 上 4.15:1，均低于普通文字 AA 4.5:1；给出工作替代值 `#5f6a64`（4.99:1）与 `#855b2c`（5.28:1），登记为 Task 2.2 必改项；本任务不改代码；
   - 列出反模式红线与 Task 2.2–2.9 交接输入；
3. **情绪板专册与 8 张原创视觉资产**：
   - `docs/design/MOODBOARD.md` 说明读取方式、候选/主/世界情绪图的视觉意图与「可取/不可取」，并提炼 8 条视觉 DNA；
   - `assets/brand/moodboards/` 新增 8 张 1920×1080 JPEG（约 3.1 MB）：3 张候选方向情绪板（A/B/C）、1 张选定主情绪板、4 张世界视觉基准图（ATLAS/ROAM/MUSEUM/CHRONICLE）；
   - 全部为 ATLAS 项目 2026-12-22 使用 AI 图像生成工具制作的原创视觉方向示意，无第三方截图/人物/影视物料/真实数据/品牌标识；`assets/brand/README.md` 明确登记资产性质、规格、许可与维护边界，禁止当作真实记录或最终 UI 截图；
4. **模块视觉基准**：
   - `docs/design/MODULE_VISUAL_BASELINE.md` 覆盖全局壳层、ATLAS 地球、ROAM 城市、MUSEUM 总览及真实/虚拟/影视/音乐四馆、CHRONICLE 文明、我的图集、全局搜索、数据与来源/关于、管理后台、错误页，共 14 个模块/层；逐项定义定位、表面与光、色彩、主视觉、排版、材质/玻璃、动效、真实性/降级、反模式、参考模式与下游任务；
   - `docs/design/module-visual-baseline-index.csv` 提供 14 行 × 15 字段结构化索引（module_id、world_code、surface_mode、palette、signature_element、typography_role、glass_rule、motion_rule、data_truth_rule、patterns、reference_cases、baseline_moodboard、handoff_tasks 等），供 Task 2.2–2.9 检索；
   - 跨模块一致性检查表统一共享纸/墨/字体/语义状态/玻璃/形状/交互/真实性/响应式规则，允许世界间变化的仅为环境光、强调色、主视觉与局部材质；
5. **范围与真实性控制**：
   - 未修改 `frontend/`、`backend/` 任何代码、样式或依赖，未创建 Design Token、组件库、Liquid Glass、动态背景、三维地球/展馆原型或业务功能；
   - 情绪图与文档不使用外部抓取图片，不新增第三方素材入库；后续真实历史/场馆/作品/影视物料仍须来源与授权；
   - Task 1.8 已验收的壳层实现与本方向一致，Task 2.1 将其上升为明确基准并指出后续 Token 任务需修正的对比度问题。

### 17.3 新增与修改文件

| 路径 | 类型 | 说明 |
| --- | --- | --- |
| `docs/design/BRAND_VISUAL_DIRECTION.md` | 新增 | 品牌视觉方向主文档：方向比较、选定方向、色彩/字体/版式/材质/动效/语言基准、验收对照 |
| `docs/design/MOODBOARD.md` | 新增 | 情绪板专册：8 张原创情绪图读取说明、视觉 DNA 与资产登记 |
| `docs/design/MODULE_VISUAL_BASELINE.md` | 新增 | 14 个模块/层的视觉基准、跨模块一致性表与下游交接清单 |
| `docs/design/module-visual-baseline-index.csv` | 新增 | 14 行 × 15 字段结构化索引，全部字段非空、ID 唯一 |
| `assets/brand/README.md` | 新增 | 原创品牌情绪图资产说明、AI 辅助声明、使用边界与维护规则 |
| `assets/brand/moodboards/01-direction-a-mineral-living-atlas.jpg` | 新增 | 候选方向 A 情绪板（1920×1080 JPEG） |
| `assets/brand/moodboards/02-direction-b-desert-field-journal.jpg` | 新增 | 候选方向 B 情绪板（1920×1080 JPEG） |
| `assets/brand/moodboards/03-direction-c-ethereal-tidal-instrument.jpg` | 新增 | 候选方向 C 情绪板（1920×1080 JPEG） |
| `assets/brand/moodboards/04-selected-brand-moodboard.jpg` | 新增 | 选定主情绪板（1920×1080 JPEG） |
| `assets/brand/moodboards/05-world-atlas.jpg` | 新增 | ATLAS 世界视觉基准图（1920×1080 JPEG） |
| `assets/brand/moodboards/06-world-roam.jpg` | 新增 | ROAM 世界视觉基准图（1920×1080 JPEG） |
| `assets/brand/moodboards/07-world-museum.jpg` | 新增 | MUSEUM 世界视觉基准图（1920×1080 JPEG） |
| `assets/brand/moodboards/08-world-chronicle.jpg` | 新增 | CHRONICLE 世界视觉基准图（1920×1080 JPEG） |
| `README.md`、`PROJECT_GUIDE.md`、`AGENTS.md`、`docs/WORKLOG.md` | 修改 | Task 1.8 转已完成、Task 2.1 转待用户验收、阶段推进到阶段二、导航与交接同步 |

### 17.4 校验结果

| 校验项 | 结果 |
| --- | --- |
| 文本编码/换行 | 全部 17 个新增/修改文本文件 UTF-8 无 BOM、LF、末尾换行；无异常尾随空白（Markdown 仅保留既有两空格硬换行） |
| Markdown 链接与图片 | 全仓库 38 个 Markdown、204 个链接/图片目标全部可解析，无断链；代码围栏全部成对 |
| 三套方向比较 | 已比较 A/B/C 三套方向并给出 6 维内部评分、P01–P11 解释与取舍；选定 A，B/C 明确定位为辅助语言 |
| 情绪板 | 8 张 JPEG 全部 1920×1080、可正常解码、总大小 3,138,006 bytes（约 3.1 MB）；内容与文件命名一致，无第三方截图/水印/可读乱码文字 |
| 模块视觉索引 | CSV 14 行、15 列、14 个唯一 module_id、无空单元格；14 行与 `MODULE_VISUAL_BASELINE.md` 覆盖模块一致 |
| 任务表 | `PROJECT_GUIDE.md` 80 项任务：已完成 8（Task 1.1–1.8）、待用户验收 1（Task 2.1）、未开始 71；Task 1.8/2.1 状态在 README、AGENTS、PROJECT_GUIDE、WORKLOG 一致 |
| 对比度核验 | 已复算文档所列关键组合：`#6b756f/#f5f1e8` 4.23、`#9a6a34/#f5f1e8` 4.15、建议值 `#5f6a64` 4.99、`#855b2c` 5.28，与文档一致 |
| 范围与保护文件 | `frontend/`、`backend/` 无任何变更；`mvp-acceptance-index.csv`、`navigation-route-index.csv`、`visual-reference-index.csv`、`film-tv-list.txt` 未改动；未新增业务/Token/组件/原型代码 |
| Git 与文档检查 | 最终 `git diff --check` 干净、工作区状态见交付报告与 `git log`；Task 2.1 产物与状态文档提交并推送至 `origin/main` |

### 17.5 已知问题与限制

- **情绪图性质**：8 张情绪板为 AI 辅助原创视觉方向示意，不是真实地球数据图、场馆照片、历史地图或最终 UI 截图；其中大陆/地图/建筑/器物为氛围示意，产品内真实数据与素材仍需按 Task 1.5 来源/授权规则接入；
- **对比度遗留（已由 Task 2.2 修复）**：Task 1.8 壳层中 `--text-muted`（4.23:1）与 `--ochre-600`（4.15:1）在 `paper-50` 上未达普通文字 AA；Task 2.1 只登记工作建议值、未改代码，Task 2.2 已在 Token 层修复（`#5f6a64` 4.99:1、`--ochre-700 #855b2c` 5.28:1、`--focus` 非文字 4.15:1）并复测玻璃/半透明合成背景；
- **最终 Token 未定稿**：色阶数量/命名、语义 Token、间距/字号字重阶梯、圆角/阴影/模糊参数、数据图层色盲可辨色板均留待 Task 2.2；
- **字体未最终选型**：当前只确定衬线/无衬线/等宽角色与系统回退方向；字体授权、子集、加载与性能需 Task 2.2 确认，且不得使用未授权字体或第三方私有 CDN；
- **品牌字标/图标未定稿**：本任务不制作最终 Logo，保留现有 `ATLAS` 文字标与星形/罗盘标记方向；
- **无代码与测试套件改动**：Task 2.1 仅文档与视觉资产，不涉及前端/后端构建与测试变更；Task 1.8 已验证的 28 项 Vitest / 66 项 Playwright / 6 项后端测试仍为最近一次代码测试结果，状态文档变更不影响代码。

### 17.6 验收标准对照

| 验收关注点 | 状态 |
| --- | --- |
| 依据 Task 1.2 参考库与信息架构形成清晰品牌视觉方向 | 已交付：明确三套方向、评分取舍与最终「活态矿物图集」定位 |
| 提供至少 2–3 套方向比较与设计原则 | 已交付：A/B/C 比较、P01–P11 对应、五性格与反模式红线 |
| 情绪板能指导后续设计且视觉质量达标 | 已交付：3 候选 + 1 主情绪板 + 4 世界基准图，共 8 张 1920×1080 原创情绪图，附读取说明与 DNA |
| 模块视觉基准完整覆盖核心模块 | 已交付：14 个模块/层逐项基准 + 跨模块一致性表 + 14 行 CSV 索引 |
| 与四世界/五层导航/无 WebGL 降级/真实性/版权边界一致 | 已遵守：无真实数据伪造、无第三方素材入库、无 WebGL 等价路径与诚实空态写进模块基准 |
| 不提前实现 Task 2.2–2.9 或业务功能 | 已遵守：未修改代码与 Token，未实现组件/材质/原型/业务功能 |
| 审查现有壳层并给后续任务明确输入 | 已交付：Task 1.8 一致性评估、Task 2.2 对比度必改项与 Task 2.2–2.9 交接表 |
| 状态文档、提交推送与交付 | 已同步并待提交收尾（提交哈希与工作区状态见交付报告与 `git log`） |

### 17.7 收尾确认

- **Task 2.1 状态**：**已完成**（交付时「待用户验收」，2026-12-22 用户回复「继续2.2」视为验收通过）；
- **Git 同步**：Task 2.1 全部设计文档、原创情绪图与治理状态文档已提交并推送至 `origin/main`（提交 `3025ce6`）；
- **用户操作**：已通过验收并指示继续 Task 2.2；
- **下一步**：Task 2.2 已按用户指示启动并交付，保持「待用户验收」；Task 2.3 须待 Task 2.2 验收通过后开始。

---

## 18. Task 2.2 色彩、字体、间距和材质设计 Token 建立（已完成）

### 18.1 任务信息

| 字段 | 内容 |
| --- | --- |
| 任务编号 | Task 2.2 |
| 任务名称 | 色彩、字体、间距和材质设计 Token 建立 |
| 阶段 | 阶段二：视觉设计系统 |
| 任务目标 | 在 Task 2.1 品牌方向「活态矿物图集 / The Living Mineral Atlas」与 Task 1.8 前端壳层基础上，交付完整 Design Token 规范与可复用 CSS 变量，修正遗留对比度问题，并清理前端散落的硬编码颜色、圆角、阴影、材质参数和动效参数 |
| 开始时间 | 2026-12-22（用户回复「继续2.2」，同时视为 Task 2.1 验收通过） |
| 交付时间 | 2026-12-22 |
| 当前状态 | **已完成**（交付时待用户验收；2026-12-23 用户回复「继续2.3」视为验收通过） |
| 范围边界 | 仅 Design Token 规范、`tokens.css`、现有壳层 CSS/TSX 的 Token 化迁移、Token 自动化测试、Token 样例板与治理状态同步；不实现导航/组件库（Task 2.3）、Liquid Glass 组件效果（Task 2.4）、动态背景（Task 2.5）、动画编排（Task 2.6）、三维地球/展馆原型（Task 2.7/2.8）或任何业务功能；不改后端/API/数据库/认证 |

### 18.2 完成内容

1. **状态与治理同步（Task 2.1 → Task 2.2）**：
   - 用户回复「继续2.2」视为 Task 2.1 验收通过；`PROJECT_GUIDE.md`、`AGENTS.md`、`README.md`、本文件将 Task 2.1 标记为「已完成」，将 Task 2.2 交付状态标记为「待用户验收」；
   - 任务总表保持 80 项，状态更新为 9 项已完成、Task 2.2 待用户验收、70 项未开始；受保护文件 `docs/product/mvp-acceptance-index.csv`、`docs/design/navigation-route-index.csv`、`docs/design/module-visual-baseline-index.csv`、`assets/references/visual-reference-index.csv` 与 `data/curation/film-tv-list.txt` 未修改；
2. **Design Token 分层架构（`frontend/src/styles/tokens.css`，413 个唯一 Token）**：
   - 1) Primitives：Ink/Paper/Mineral/Ochre/Clay/Slate 完整尺度与 `--ink-a*`、`--paper-a*`、`--white-a*` 透明度原语，以及 `--viz-light/dark-1..8`、`--viz-seq-1..7`、`--viz-div-*` 数据可视化色板；
   - 2) Semantic：`--surface-*`、`--text-*`（含深底 7 级文字）、`--line-*`、`--action-*`、`--status-*`、`--focus*`、`--selection-*` 与 `[data-world]` 世界主题；
   - 3) Material：玻璃（`--glass*`、`--scrim-*`、blur/saturate）、ATLAS 舞台、地球预览、MUSIC 舞台、MUSEUM 四馆门区、WorldRail/Admin 壳层、纸感高光、空态/骨架/错误页与 SVG illustration stops；
   - 4) Typography：字体栈、字重、25 个静态/流式字号、行高、字距与行宽；系统字体优先 + OFL 1.1 开源回退（Noto Serif SC / Source Han Serif SC / Cascadia Code / JetBrains Mono），不加载第三方 CDN、不打包字体二进制；
   - 5) Spacing：4px 网格 + 2px 半步，共 42 个 `--space-*` 与壳层/内容几何（rail/topbar/mobile bar/content 宽度/page gutter/section gap/touch target）；
   - 6) Shape：9 个圆角、边框与控件高度；7) Elevation：9 个阴影与焦点环；8) Motion：`--dur-instant/fast/medium/slow/shimmer` 与 `--ease-out/spring/linear`；
   - 9) 降级：`@media (prefers-reduced-transparency: reduce)` 将玻璃降级为不透明纸/墨并将 `--glass-blur` 归零、`--glass-saturate` 归 100%；`@media (max-width: 899px)` 将 `--rail-width` 设为 0；`prefers-reduced-motion` 使用 `--dur-instant`；
3. **对比度遗留修复（Task 2.1 必改项）**：
   - `--text-muted` 由 `#6b756f`（4.23:1）改为 `--ink-300 #5f6a64`：对 `paper-50` 4.99:1、`paper-25` 5.35:1、`paper-100` 4.61:1、玻璃（`--glass` 0.72 叠 `paper-50`）5.04:1；
   - 赭石语义文字/状态由 `--ochre-600` 改为新增 `--ochre-700 #855b2c`：对 `paper-50` 5.28:1、`paper-25` 5.65:1、`paper-100` 4.87:1、`ochre-100` 4.79:1；`--focus` 仍使用 `--ochre-600 #9a6a34`（对 `paper-50` 4.15:1，满足非文字 3:1），深底焦点 `--focus-on-dark` 使用 `--ochre-300 #e3c69c`（对 `ink-950` 11.67:1）；
   - 状态 Chip 合成背景对比度：live 7.96:1、delayed 4.81:1、historical 5.53:1、demo 5.18:1、curated 4.81:1、soon 5.18:1、pending 6.71:1、on-dark 叠 music 舞台 7.23:1；状态仍强制颜色 + 文案 + 形状；
   - 深底文字新增 `--text-on-dark-faint`（0.56，4.83–5.61:1，可用于小号正文）与 `--text-on-dark-ghost`（0.42，3.36–3.64:1，仅装饰/水印）；
   - 数据可视化 8 色分类色板浅底 4.15–6.24:1（均 ≥3:1 图形要求）、深底 7.79–10.91:1；文档明确 `--viz-light-2` 等浅底色仅作 marks，不用于小号文字；
4. **硬编码迁移与清理**：
   - `global.css`、`StatusChip.module.css` 重写；其余 CSS Modules 经脚本 + 人工复核迁移，场景渐变/遮罩改场景材质 Token，阴影/圆角/字号/行高/字距/字重/间距/时长/缓动改对应 Token；`ContextBar` 负 margin 改为 `calc(var(--space-1) * -1)`、系统页卡片阴影/焦点与剩余 rgba 改为语义 Token；
   - TSX：`GlobePreview.tsx`、`MusicComingSoonPage.tsx`、`MuseumOverviewPage.tsx`、`RoamPage.tsx` 的 SVG 原始颜色改 `var(--*)`；`BrandMark.tsx` 重写并新增 `BrandMark.module.css`；`AdminPages`、`ChroniclePage`、`RoamPage`、`MuseumOverviewPage`、`MuseumSectionPage`、`MePage`、`RoutePlaceholder`、`SearchPage` 的硬编码内联布局/字号/宽度改为 CSS Module 类或 Token 变量（`SearchPage` 仅保留 Token 化 `style={{ color: 'var(--text)' }}`）；
   - 统计：`tokens.css` 之外 22 个 CSS 文件（含 `global.css` 与新增 `BrandMark.module.css`）原始颜色、字号、间距、圆角、阴影颜色、blur、时长/缓动字面量清零；41 个 TSX 无 `#hex`/`rgba()` 原始色；
5. **自动化测试与证据**：
   - 新增 `frontend/src/tests/design-tokens.test.ts`（17 项）：Token 家族/必需值、对比度（文本/状态/深底/玻璃合成/焦点/数据色板）、字体无 CDN/@import、reduced-transparency 与 reduced-motion 降级、非 Token CSS 原始字面量清零、CSS/TSX 变量引用存在性、TSX 无原始颜色与内联布局值；
   - 新增 `docs/design/DESIGN_TOKEN_SYSTEM.md`（v0.1.0）：完整 Token 规范、8 层结构、世界主题、状态语义、数据色板、字体授权/加载政策、间距/形状/阴影/玻璃降级、对比度审计、迁移记录、已知限制与门禁说明；
   - 新增 `docs/evidence/task-2.2/token-specimen.html` 与 `token-specimen-board.png`（1600×1180 渲染截图，实际加载 `tokens.css` 展示色板、状态、排版、间距、材质与对比度）；
   - Playwright `visual.spec` 运行时会重写 `docs/evidence/task-1.8/visual/*`；已检查迁移后首页/展馆/搜索/后台截图无明显回归后执行 `git checkout -- docs/evidence/task-1.8/visual` 恢复历史证据，当前该目录无 diff。

### 18.3 新增与修改文件

| 路径 | 类型 | 说明 |
| --- | --- | --- |
| `frontend/src/styles/tokens.css` | 修改（重写） | 413 个唯一 Token、8 层结构、世界主题、材质、排版、间距、圆角、阴影、动效与降级 |
| `frontend/src/styles/global.css` | 修改（重写） | 全局基础样式、焦点/选区/动作/玻璃/降级 Token 化 |
| `frontend/src/shared/components/StatusChip.module.css` | 修改 | 状态 Chip 改为 `--status-*` 语义 Token 并修复对比度 |
| `frontend/src/shared/components/BrandMark.module.css` | 新增 | 品牌字标 tone 样式使用 Token，移除 TSX 原始 hex 与内联样式 |
| `frontend/src/shared/components/BrandMark.tsx` | 修改 | 重写字标结构与样式引用 |
| `frontend/src/tests/design-tokens.test.ts` | 新增 | 17 项 Design Token 自动化门禁 |
| `frontend/src/app/AppShell.module.css`、`frontend/src/app/ErrorPages.module.css` | 修改 | 壳层与错误页 Token 化 |
| `frontend/src/features/admin/AdminPages.module.css`、`AdminShell.module.css`、`AdminPages.tsx` | 修改 | 后台页面/壳层 Token 化，移除内联布局样式 |
| `frontend/src/features/atlas/AtlasHomePage.module.css`、`GlobePreview.module.css`、`GlobePreview.tsx` | 修改 | ATLAS 首页与地球预览样式 Token 化，SVG 颜色 Token 化 |
| `frontend/src/features/museum/MuseumOverviewPage.module.css`、`MuseumOverviewPage.tsx`、`MuseumSectionPage.tsx`、`MuseumTabs.module.css`、`MusicComingSoonPage.module.css`、`MusicComingSoonPage.tsx` | 修改 | 展馆总览/分馆/音乐 Coming Soon 样式与内联样式 Token 化，SVG 颜色 Token 化 |
| `frontend/src/features/shell/ContextBar.module.css`、`MobileBars.module.css`、`SearchOverlay.module.css`、`WorldRail.module.css` | 修改 | 壳层控制层样式 Token 化 |
| `frontend/src/features/roam/RoamPage.tsx`、`frontend/src/features/chronicle/ChroniclePage.tsx` | 修改 | 移除内联/原始 SVG 颜色并改 `editorial.sectionBlock` 等类 |
| `frontend/src/features/system/MePage.tsx`、`RoutePlaceholder.tsx`、`SearchPage.tsx`、`SystemPages.module.css` | 修改 | 移除内联间距/字号/宽度，改 CSS Module 类与 Token |
| `frontend/src/shared/components/{EmptyStatePanel,PageFooter,PageIntro,PageLoading}.module.css`、`frontend/src/shared/styles/editorial.module.css` | 修改 | 共享组件与编辑排版样式 Token 化 |
| `docs/design/DESIGN_TOKEN_SYSTEM.md` | 新增 | Task 2.2 Design Token 系统规范 |
| `docs/evidence/task-2.2/token-specimen.html`、`token-specimen-board.png` | 新增 | 真实消费 `tokens.css` 的 Token 样例板与渲染截图 |
| `README.md`、`PROJECT_GUIDE.md`、`AGENTS.md`、`docs/WORKLOG.md` | 修改 | Task 2.1 转已完成、Task 2.2 转待用户验收，任务表、基线、风险与交接同步 |

### 18.4 校验结果

| 校验项 | 结果 |
| --- | --- |
| Token 统计 | `tokens.css` 413 个唯一 Token；`--space-*` 42、`--type-*` 25、`--status-*` 27、`--viz-*` 30、`--font-*` 4、`--shadow-*` 9；全量 `[data-world]`/媒体查询覆写不新增名称 |
| 对比度审计 | 自动复算通过：`--text-muted` paper-50 4.99、`paper-25` 5.35、`paper-100` 4.61、玻璃合成 5.04；`--ochre-700` paper-50 5.28、`paper-25` 5.65、`paper-100` 4.87、`ochre-100` 4.79；状态 4.81–7.96、on-dark 7.23；深底 faint 4.83–5.61；`--focus` 4.15、`--focus-on-dark` 11.67；viz light 4.15–6.24、viz dark 7.79–10.91 |
| 硬编码审计 | 非 token CSS 原始颜色 0、原始字号/行高/字距/字重 0、px 间距 0、圆角字面量 0、阴影颜色 0、blur 字面量 0（`@supports` feature query 除外）、时长/缓动字面量 0；TSX 无 `#hex`/`rgba()`，无内联布局数值（保留 Token 化 `color: var(--text)`）；所有 `var(--*)` 引用存在（运行时 `--tilt-x/--tilt-y` 白名单） |
| 类型与 Lint | `tsc --noEmit` 0 error；`eslint .` 0 error |
| 单元测试 | Vitest **45/45 通过**（7 个测试文件，其中 `design-tokens.test.ts` 17 项全部通过） |
| 端到端测试 | Playwright `PW_CHANNEL=msedge` **66/66 passed**（三视口路由响应式、搜索、降级与视觉走查；`/actuator/health` 代理 ECONNREFUSED 为后端未启动时的预期警告） |
| 生产构建 | `vite build` 成功（656 modules，主 CSS 64.04 kB / gzip 12.43 kB） |
| 后端回归 | `mvn -B -ntp test` **6/6 passed**（后端与 API 未改动） |
| 证据与保护文件 | Token 样例板 PNG 1600×1180 已渲染并实图复核；`docs/evidence/task-1.8/visual/*` 已恢复无 diff；受保护 CSV 与 `film-tv-list.txt` 未改动 |
| 文档与 Git 检查 | Markdown 相对链接可解析、UTF-8 无 BOM/LF；`git diff --check` 通过；Task 2.2 产物与状态文档提交并推送至 `origin/main`（提交哈希见交付报告与 `git log`） |

### 18.5 已知问题与限制

- **字体二进制未自托管**：当前采用系统栈 + OFL 1.1 回退声明，不请求 CDN、不随仓库分发字体；跨平台字形/度量会有差异。后续若自托管，优先 Noto Serif SC / JetBrains Mono 的 OFL 1.1 woff2 子集并登记许可与来源（R-26）；
- **较深纸面上的使用边界**：`--text-muted` 在 `paper-200` 上 4.01:1、`--ochre-700` 在 `paper-200` 上 4.24:1，不达小号正文 AA；使用规则已写入规范，较深纸面改用 `--text` / `--text-secondary`（R-27）；
- **局部几何 px 与运行时变量**：间距、排版、颜色、圆角、阴影颜色、模糊、动效时长已清零；组件宽度/最小高度/1px 边框/media 查询/点阵尺寸等非间距几何 px 按组件需要保留，留待组件任务继续收敛；`--tilt-x`/`--tilt-y` 为 GlobePreview 鼠标倾斜运行时变量，不是设计 Token；
- **无像素级截图 diff**：本任务用三视口 Playwright 视觉截图、无横向溢出断言与人工目检，不引入 screenshot diff 基线；Task 2.9 再做专项响应式、无障碍扫描；
- **范围边界**：本任务不实现基础组件库、Liquid Glass 组件效果、动态背景、滚动/动画编排或三维原型；当前壳层视觉行为在 Token 化后保持既有结构，仅个别卡片标题上间距、阴影/边框视觉有细微收敛；
- **无需 Docker**：本任务不新增数据库/后端/Compose 依赖，Docker 仍未安装，按既定授权留待 Task 3.5/3.7 需要时执行。

### 18.6 验收标准对照

| 验收关注点 | 状态 |
| --- | --- |
| 建立完整 Design Token 规范与可复用 CSS 变量 | 已交付：`tokens.css` 413 个唯一 Token / 8 层 + `DESIGN_TOKEN_SYSTEM.md` + Token 样例板 |
| 修复 `--text-muted` 与赭石小字 AA 对比度问题 | 已交付：`--text-muted #5f6a64` 4.99:1、`--ochre-700 #855b2c` 5.28:1、`--focus #9a6a34` 4.15:1（非文字）并自动复测 |
| 补齐深/浅色、玻璃合成背景与数据图层色板 | 已交付：深底 7 级文字、玻璃合成对比度、8 色分类 + 连续/发散数据色板与使用规则 |
| 清理硬编码颜色、字号、间距、圆角、阴影、材质与动效 | 已完成：22 个非 token CSS 与 TSX 原始颜色/布局/动效字面量清零，自动化门禁持续约束 |
| 字体授权与加载策略明确 | 已交付：系统栈 + OFL 1.1 回退，无 CDN/@font-face/字体二进制；后续自托管规则写入规范 |
| 验证视觉与功能不回归 | 已验证：tsc/eslint 0、Vitest 45/45、Playwright 66/66、Vite build 成功、后端 6/6；历史 Task 1.8 视觉证据恢复 |
| 不提前实现 Task 2.3+ 或业务功能 | 已遵守：未实现组件库、Liquid Glass 组件、动态背景、动画编排、三维原型或业务功能 |
| 状态文档、提交推送与交付 | 已同步并待提交收尾（提交哈希与工作区状态见交付报告与 `git log`） |

### 18.7 收尾确认

- **Task 2.2 状态**：**已完成**（交付时待用户验收；2026-12-23 用户回复「继续2.3」视为验收通过）；
- **Git 同步**：Task 2.2 全部 Token、样式迁移、测试、规范、样例板与治理状态文档提交并推送至 `origin/main`（提交哈希见 `git log` 与交付报告）；
- **后续**：Task 2.3 已按用户指示启动并交付，详见 §19。

---

## 19. Task 2.3 导航、布局和基础交互组件设计（已完成）

### 19.1 任务信息

| 字段 | 内容 |
| --- | --- |
| 任务编号 | Task 2.3 |
| 任务名称 | 导航、布局和基础交互组件设计 |
| 阶段 | 阶段二：视觉设计系统 |
| 任务目标 | 基于 Task 1.3 信息架构、Task 2.1 品牌视觉基准与 Task 2.2 Design Token 系统，建立导航、布局框架和基础交互组件规范，落地可复用的共享组件并完成现有壳层/页面迁移，保证状态、无障碍与键盘契约一致 |
| 开始时间 | 2026-12-23（用户回复「继续2.3」，同时视为 Task 2.2 验收通过） |
| 交付时间 | 2026-12-23 |
| 当前状态 | **已完成**（交付时待用户验收；2026-12-23 用户回复「通过，继续2.4」验收通过） |
| 范围边界 | 仅导航壳层、布局框架、基础交互组件、状态规范、组件样例板与现有页面迁移；不实现 Liquid Glass 组件效果（Task 2.4）、动态背景（Task 2.5）、动画编排（Task 2.6）、三维地球/展馆原型（Task 2.7/2.8）或任何业务功能；不改后端/API/数据库/认证，不修改受保护 CSV 与影视名单 |

### 19.2 完成内容

1. **状态与治理同步（Task 2.2 → Task 2.3）**：
   - 用户回复「继续2.3」视为 Task 2.2 验收通过；`PROJECT_GUIDE.md`、`AGENTS.md`、`README.md`、本文件统一将 Task 2.2 标记为「已完成」，将 Task 2.3 交付状态标记为「待用户验收」；
   - 任务总表保持 80 项，状态更新为 10 项已完成、Task 2.3 待用户验收、69 项未开始；受保护文件 `docs/product/mvp-acceptance-index.csv`、`docs/design/navigation-route-index.csv`、`docs/design/module-visual-baseline-index.csv`、`assets/references/visual-reference-index.csv` 与 `data/curation/film-tv-list.txt` 未修改；
2. **导航壳层调整**：
   - 桌面/移动壳层切换点统一为 `900px`；WorldRail 保持不加手动折叠与创建入口，继续使用激活三重视觉编码（文字/矿绿标记/背景 + `aria-current`）；
   - `ContextBar` 改用 `ContextBreadcrumb` 与 `Kbd`：≤4 级全部展示，当前页为文本并标记 `aria-current="page"`；>4 级显示首级 + `…` 展开按钮（`aria-expanded`）+ 末两级，点击后展开全部；搜索快捷键在 ≤1100px 隐藏；
   - `MobileTopBar` 在非世界首页且存在路由时显示「返回{世界名}首页」链接与当前页标题，否则显示 BrandMark + ATLAS；搜索按钮改 `IconButton`；顶栏三列网格居中截断；`MobileBars` 底栏保留 5 项；
   - `SearchOverlay` 关闭按钮改 `IconButton variant="soft"`，底部键位改 `Kbd`；搜索打开/Esc/焦点还原契约保持不变；
3. **共享基础组件落地**（`frontend/src/shared/components/`）：
   - `Button` 导出 `Button`、`ButtonLink`（React Router Link）、`ButtonAnchor`（原生 a）；变体 `primary/accent/ghost/ghostDark`，尺寸 `md`（44px）/`sm`（36px），支持 `fullWidth`、`loading`（禁用 + `aria-busy` + Token 化旋转环，reduced-motion 降级为静态虚线环）、`disabled`；默认 `type="button"`；
   - `IconButton` 必填 `label` 转为 `aria-label`，变体 `plain/soft`，尺寸 `md/sm`；`Kbd` 使用 `<kbd>` 语义；`ContextBreadcrumb` 支持 `maxItems`（默认 4，最小 3）；`ModuleTabs` 最多 5 项（组件强制截断），支持 `to`/`label`/`index`/`badge`/`disabled`，≤639px 横向滚动不隐藏项，≥760px 显示分区标签；
   - `SceneDock` 导出 `SceneDock`（`role="group"` + 玻璃表面 + `aria-label`）、`SceneDockItem`、`SceneDockLink`、`SceneDockDivider`；`MuseumTabs` 改为 `ModuleTabs` 薄封装并删除 `MuseumTabs.module.css`；
   - `PageFrame` 封装 `editorial.page` + `editorial.container`；`AtlasHomePage` 改用 `SceneDock`；既有 `StatusChip`、`PageIntro`、`EmptyStatePanel`、`PageFooter`、`PageLoading`、`BrandMark`、`Icons` 保持复用；
4. **全页面迁移与样式清理**：
   - 将 `app/AppErrorBoundary.tsx`、`app/ErrorPages.tsx`、`app/RouteErrorPage.tsx`、`features/admin/AdminPages.tsx`、`features/chronicle/ChroniclePage.tsx`、`features/museum/MuseumSectionPage.tsx`、`features/museum/MusicComingSoonPage.tsx`、`features/roam/RoamPage.tsx`、`features/system/AboutPage.tsx`、`AuthPage.tsx`、`MePage.tsx`、`RoutePlaceholder.tsx`、`SearchPage.tsx`、`SourcesPage.tsx` 共 14 个文件 48 处 `.btn btn--*` 迁移为 `Button`/`ButtonLink`/`ButtonAnchor`；
   - `global.css` 删除 `.btn`/`.btn--primary/accent/ghost/ghostDark` 及 reduced-motion 下 `.btn:hover`；`SystemPages.module.css` 将 `.searchForm .btn` 改为 `.searchForm button` 并删除 `.kbd` 样式（由 `Kbd` 取代）；`ContextBar.module.css`、`MobileBars.module.css`、`SearchOverlay.module.css`、`AtlasHomePage.module.css` 删除被共享组件接管的重复样式；
   - `AboutPage`、`AuthPage`、`MePage`、`RoutePlaceholder`、`SearchPage`、`SourcesPage`、`MusicComingSoonPage` 迁移到 `PageFrame`，清理未使用 `Link`/`editorial` 导入；
   - 所有新增/修改样式只消费 `tokens.css` 变量，无原始颜色、字号、间距、圆角、时长硬编码；
5. **规范与证据**：
   - 新增 `docs/design/NAVIGATION_AND_COMPONENTS.md`（v0.1.0，待用户验收）：范围边界、设计原则、导航五层/WorldRail/ContextBar/Breadcrumb/MobileBars/ModuleTabs/SceneDock/SearchOverlay/ReturnChip 与 ImmersiveExit 契约、布局框架（900px 壳层切换点/PageFrame/editorial/页面类型/玻璃纪律）、基础组件、状态矩阵、无障碍与键盘、实现对照、验收清单、已知限制与交接；
   - 新增 `docs/evidence/task-2.3/component-specimen.html`（相对路径加载真实 `tokens.css`）与 `component-specimen-board.png`（1600×1678，Playwright 实际渲染截取 `.board`），覆盖 WorldRail、ContextBar/面包屑/按钮/状态胶囊/SearchOverlay、ModuleTabs、SceneDock 深色舞台与移动深色 dock、MobileBars、状态矩阵；
6. **自动化测试**：
   - 新增 `frontend/src/tests/components.test.tsx`（8 项）：Button type/loading、ButtonLink/ButtonAnchor、IconButton/Kbd、ContextBreadcrumb ≤4 级与 >4 级折叠展开、ModuleTabs 上限 5/禁用/当前项、SceneDock 分组语义/链接，以及移动端 `返回MUSEUM 展馆首页` 链接。

### 19.3 新增与修改文件

| 路径 | 类型 | 说明 |
| --- | --- | --- |
| `frontend/src/shared/components/Button.tsx`、`Button.module.css` | 新增 | 按钮/链接按钮/锚点按钮与 Token 化变体、尺寸、loading 状态 |
| `frontend/src/shared/components/IconButton.tsx`、`IconButton.module.css` | 新增 | 必填 `aria-label` 的图标按钮，plain/soft |
| `frontend/src/shared/components/Kbd.tsx`、`Kbd.module.css` | 新增 | 键盘键帽语义组件 |
| `frontend/src/shared/components/ContextBreadcrumb.tsx`、`ContextBreadcrumb.module.css` | 新增 | 上下文面包屑与 >4 级折叠展开 |
| `frontend/src/shared/components/ModuleTabs.tsx`、`ModuleTabs.module.css` | 新增 | 模块分区标签，最多 5 项、禁用态与横向滚动 |
| `frontend/src/shared/components/SceneDock.tsx`、`SceneDock.module.css` | 新增 | 场景 Dock 分组、链接项与分隔线，玻璃表面 |
| `frontend/src/shared/components/PageFrame.tsx` | 新增 | 编辑式页面外框与内容容器封装 |
| `frontend/src/features/museum/MuseumTabs.tsx`、`MuseumTabs.module.css` | 修改/删除 | 改为 `ModuleTabs` 薄封装；删除重复 CSS Module |
| `frontend/src/features/shell/ContextBar.tsx`、`ContextBar.module.css` | 修改 | 使用 `ContextBreadcrumb`/`Kbd`，移除重复面包屑与键帽样式 |
| `frontend/src/features/shell/MobileBars.tsx`、`MobileBars.module.css` | 修改 | 移动顶栏返回当前世界首页、三列网格、`IconButton` 搜索按钮 |
| `frontend/src/features/shell/SearchOverlay.tsx`、`SearchOverlay.module.css` | 修改 | 关闭按钮改 `IconButton`、底部键位改 `Kbd`，移除重复样式 |
| `frontend/src/features/atlas/AtlasHomePage.tsx`、`AtlasHomePage.module.css` | 修改 | 首页 Dock 改用 `SceneDock` 并删除旧 Dock 样式 |
| `frontend/src/features/system/SystemPages.module.css` | 修改 | 搜索表单按钮改原生选择器，移除 `.kbd` 样式 |
| `frontend/src/styles/global.css` | 修改 | 删除 `.btn` 全系列全局样式 |
| `frontend/src/app/{AppErrorBoundary,ErrorPages,RouteErrorPage}.tsx`、`frontend/src/features/admin/AdminPages.tsx`、`frontend/src/features/chronicle/ChroniclePage.tsx`、`frontend/src/features/museum/{MuseumSectionPage,MusicComingSoonPage}.tsx`、`frontend/src/features/roam/RoamPage.tsx`、`frontend/src/features/system/{AboutPage,AuthPage,MePage,RoutePlaceholder,SearchPage,SourcesPage}.tsx` | 修改 | `.btn` 迁移到共享按钮组件；相关页面迁移 `PageFrame` 并清理未使用导入 |
| `frontend/src/tests/components.test.tsx` | 新增 | 8 项导航/布局/基础组件自动化测试 |
| `docs/design/NAVIGATION_AND_COMPONENTS.md` | 新增 | Task 2.3 导航、布局与基础组件规范（v0.1.0） |
| `docs/evidence/task-2.3/component-specimen.html`、`component-specimen-board.png` | 新增 | 真实消费 `tokens.css` 的组件样例板与 1600×1678 渲染截图 |
| `README.md`、`PROJECT_GUIDE.md`、`AGENTS.md`、`docs/WORKLOG.md` | 修改 | Task 2.2 转已完成、Task 2.3 转待用户验收，任务表、基线、文档导航、风险与交接同步 |

### 19.4 校验结果

| 校验项 | 结果 |
| --- | --- |
| 类型与 Lint | `tsc --noEmit` 0 error；`eslint .` 0 error |
| 单元测试 | Vitest **53/53 通过**（8 个测试文件，其中 `components.test.tsx` 8 项、`design-tokens.test.ts` 17 项全部通过） |
| 端到端测试 | Playwright `PW_CHANNEL=msedge` **66/66 passed**（三视口 48 条 P0 路由响应式、搜索、降级与视觉走查；`/actuator/health` 代理 ECONNREFUSED 为后端未启动时的预期警告） |
| 生产构建 | `vite build` 成功（668 modules，主 CSS 62.18 kB / gzip 12.31 kB） |
| 后端回归 | `mvn -B -ntp test` **6/6 passed**（后端与 API 未改动） |
| 样式门禁 | 新增/修改 CSS 全部 Token 化；`design-tokens.test.ts` 17 项通过（变量存在性、无原始颜色/间距/字号/圆角/时长硬编码等） |
| 证据与保护文件 | 组件样例板 PNG 1600×1678 已渲染并复核；Playwright 重写的 `docs/evidence/task-1.8/visual/*` 已恢复无 diff；受保护 CSV 与 `film-tv-list.txt` 未改动 |
| 文档与 Git 检查 | Markdown 相对链接可解析、UTF-8 无 BOM/LF/末尾换行、代码围栏成对；`git diff --check` 通过；Task 2.3 产物与状态文档提交并推送至 `origin/main`（提交哈希见交付报告与 `git log`） |

### 19.5 已知问题与限制

- **WorldRail 不提供手动折叠与「创建」入口**：按信息架构/视觉基准保持固定左轨与激活三重视觉编码，不新增业务入口；若后续需要折叠，应在 Task 2.4+ 单独评估并更新 `NAVIGATION_AND_COMPONENTS.md`；
- **移动端底栏固定 5 项、ModuleTabs 最多 5 项**：超出项由组件上限强制截断；≤639px 的模块标签横向滚动而不隐藏，后续若增加分区需重新评估优先级；
- **字体跨平台差异（R-26 延续）**：仍采用系统栈 + OFL 1.1 回退，不加载 CDN/字体二进制；组件样例板使用本机 Edge 截图，其他系统字形/度量可能略有差异；
- **无像素级截图基线**：E2E 继续使用三视口断言与视觉走查截图，不引入像素 diff 基线；Task 2.9 再做专项响应式与无障碍扫描；
- **Playwright 会重写历史视觉证据**：`visual.spec.ts` 运行时会重写 `docs/evidence/task-1.8/visual/*`，本任务已执行 `git checkout -- docs/evidence/task-1.8/visual` 恢复，后续运行 E2E 后同样需恢复；
- **无需 Docker**：本任务未引入数据库/后端/Compose 依赖，Docker 仍未安装，按用户授权留待 Task 3.5/3.7 需要时执行。

### 19.6 验收标准对照

| 验收关注点 | 状态 |
| --- | --- |
| 导航五层与跨模块上下文契约 | 已交付：`NAVIGATION_AND_COMPONENTS.md` 第 2 节与 `ContextBreadcrumb`/`ContextBar`/`MobileBars` 实现 |
| 布局框架与壳层切换规则 | 已交付：900px 壳层切换点、`PageFrame`/`editorial` 页面框架与页面类型约束 |
| 基础交互组件与状态规范 | 已交付：`Button`/`IconButton`/`Kbd`/`ModuleTabs`/`SceneDock`/`ContextBreadcrumb`/`PageFrame`、状态矩阵与实现对照 |
| 无障碍与键盘契约 | 已交付：`aria-label`/`aria-current`/`aria-expanded`/`aria-busy`、焦点与 reduced-motion 规则，组件测试覆盖 |
| 视觉与功能不回归 | 已验证：tsc/eslint 0、Vitest 53/53、Playwright 66/66、Vite build 成功、后端 6/6；历史 Task 1.8 视觉证据恢复 |
| 不提前实现 Task 2.4+ 或业务功能 | 已遵守：未实现 Liquid Glass 组件、动态背景、动画编排、三维原型或业务功能 |
| 状态文档、提交推送与交付 | 已同步并提交推送 `origin/main`（提交哈希见交付报告与 `git log`） |

### 19.7 收尾确认

- **Task 2.3 状态**：**已完成**（交付时待用户验收；2026-12-23 用户回复「通过，继续2.4」验收通过）；
- **Git 同步**：Task 2.3 全部组件、迁移、测试、规范、样例板与治理状态文档已提交并推送至 `origin/main`（`5b866c5 feat(design): complete task 2.3 navigation and base components`）；
- **验收结果**：用户已确认通过并授权进入 Task 2.4；`NAVIGATION_AND_COMPONENTS.md` 状态同步为已完成并补充 Task 2.4 材质交接说明；
- **后续**：Task 2.4 已按用户指示启动并交付，详见 §20。

---

## 20. Task 2.4 Liquid Glass 材质和组件效果实现（已完成，交付时待用户验收）

### 20.1 任务信息

| 字段 | 内容 |
| --- | --- |
| 任务编号 | Task 2.4 |
| 任务名称 | Liquid Glass 材质和组件效果实现 |
| 阶段 | 阶段二：视觉设计系统 |
| 任务目标 | 在 Task 2.2 Design Token 与 Task 2.3 导航/组件基线之上，实现只用于控制层的 Liquid Glass 材质、组件效果、指针高光、可读性校准、性能与降级验证，并产出材质规范、样例板与性能证据 |
| 开始时间 | 2026-12-23（用户回复「通过，继续2.4」，同时视为 Task 2.3 验收通过） |
| 交付时间 | 2026-12-23 |
| 当前状态 | **待用户验收** |
| 范围边界 | 仅玻璃材质 Token/光学层、控制层壳层与组件效果、指针高光、可读性/对比度、性能与降级验证、样例板与规范；不实现动态背景/光场交互（Task 2.5）、滚动/动画编排（Task 2.6）、三维原型（Task 2.7/2.8）或任何业务功能；不改后端/API/数据库/认证，不修改受保护 CSV 与影视名单 |

### 20.2 完成内容

- **技术路线**：采用 CSS `backdrop-filter` + 分层渐变（`::before` 折射/sheen）+ 指针径向高光（`::after`）；明确不采用 SVG `feDisplacementMap` 或 WebGL/WebGPU 折射，不宣称复刻 Apple 原生 Liquid Glass 材质，不做自动循环动画，不把玻璃铺到内容卡片、列表或表格。
- **Token 校准与扩充（`tokens.css`，667 行，428 个唯一 Token，较 Task 2.2 增加 15 个）**：
  - `--glass: rgba(247, 243, 234, 0.82)`（由 `0.72` 校准）、`--glass-strong: rgba(248, 245, 238, 0.9)`、`--glass-dark: rgba(10, 22, 23, 0.62)`、`--glass-border`、`--glass-dark-border`、`--glass-blur: 18px`、`--glass-saturate: 138%`；
  - 新增 `--glass-sheen-light/dark`、`--glass-refraction-light/dark`、`--glass-pointer-light/dark`、`--glass-pointer-size: 240px`、`--glass-pointer-stop: 72%`、`--glass-spot-x/y/opacity`、`--glass-inner-light/dark`、`--shadow-glass-bar`、`--shadow-glass-bar-top`；
  - `@media (prefers-reduced-transparency: reduce)` 将 `--glass` 降为 `paper-50`、`--glass-strong` 降为 `paper-25`、`--glass-dark` 降为 `ink-900`、边框降为 `line`、`--glass-blur: 0px`、`--glass-saturate: 100%`、`--glass-spot-opacity: 0`；
  - 新增 `@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px)))`，不支持模糊的浏览器首屏前降级为不透明纸/墨。
- **全局材质（`global.css`）**：`.glassSurface` 使用 `isolation: isolate`，`::before`（refraction + sheen）与 `::after`（径向指针高光）绝对铺满、`z-index: -1`、`border-radius: inherit`、`pointer-events: none`；`[data-glass-tone="dark"]` 切换深色光学层；`@supports` 下启用 `backdrop-filter: blur(var(--glass-blur)) saturate(var(--glass-saturate))`；`[data-search-open="true"] .glassSurface:not(.glassOverlay)` 关闭壳层模糊；`@media (max-width: 899px)` 下关闭 `#main-content .glassSurface` 模糊；reduced-transparency 下显式关闭模糊并隐藏伪层。
- **指针高光 Hook**：`frontend/src/shared/hooks/useGlassSpotlight.ts` 返回 `{ ref, spotlightProps }`；`pointermove` 仅写 ref 并经单次 `requestAnimationFrame` 写 CSS 变量，无 React state、无常驻循环；`pointerleave`/`pointercancel` 淡出；卸载取消 rAF；`prefers-reduced-motion`、`prefers-reduced-transparency`、`(pointer: coarse)` 或触摸指针下禁用。
- **组件/壳层落地**：`SceneDock` 新增 `tone?: 'light' | 'dark'` 与 `data-glass-tone`、接入 spotlight 与深浅 tone 样式；`AtlasHomePage` 使用 `<SceneDock tone="dark">` 与 `StatusChip onDark`；`ContextBar` / `MobileBars` 接入浅色 tone、spotlight、阴影与对比度修正；`SearchOverlay` 面板使用 `glassOverlay` + light tone，合并焦点陷阱与 spotlight 的 panel 节点引用（确保焦点陷阱覆盖输入框与关闭按钮）；`AppShell` 根节点输出 `data-search-open`；`Button` / `IconButton` / `Kbd` / `ModuleTabs` 仅增加 `--glass-inner-*` 内高光，不新增模糊层。
- **可读性复算（真实计算）**：`--glass 0.82` 叠 `paper-50` 正文 14.60 / 次级 7.36 / muted 5.08；叠 `paper-200` 13.98 / 7.05 / 4.87；叠 `ochre-200` 14.02 / 7.07 / 4.88；叠 `ink-950` 9.86 / 4.97 / 3.43；叠 `mineral-700` 10.76 / 5.42 / 3.74；`--glass-strong 0.90` 叠 `ink-950` 12.02 / 6.06 / 4.18；`--glass-dark 0.62` 叠 `ink-950` 15.86 / 9.39 / 9.32；叠 `ink-900` 15.60 / 9.33 / 9.17；叠 `mineral-700` 12.96 / 8.04 / 7.62；叠 `paper-50` 仅 4.76 / 3.52（禁止使用）。旧 `--glass 0.72` 叠 `ink-950` 为 7.76 / 3.91 / 2.70，故上调 alpha 至 0.82，且玻璃正文禁用 `--text-muted`。
- **层级预算**：桌面首页静止 2 层（ContextBar + dark SceneDock）；桌面其他路由 1 层（ContextBar）；搜索打开仅 1 层（`SearchOverlay` 的 `glassOverlay`，壳层暂停模糊）；移动首页 2 层（top + bottom，内容区不模糊）；其他路由 ≤2 层；reduced-transparency 或不支持 `backdrop-filter` 时为 0 层。
- **材质证据**：`docs/evidence/task-2.4/material-specimen.html` 消费真实 `tokens.css` 与 `global.css`，渲染为 `material-specimen-board.png`（CSS 高度 2543.1875，导出 1600×2544 PNG），脚本检查 `overflow: 0`、`clipped: []`；包含真实 `.glassSurface` 舞台、材质解剖、三层状态、可读性表、层级预算、降级流程、Token 表、边界与页脚。
- **性能审计（`docs/evidence/task-2.4/performance-audit.json`）**：Edge 159 headless、1440×900 DPR 1、16 逻辑核/16GB、生产 Vite preview、页面可见 2 层（均 `blur(18px) saturate(1.38)`），3 轮 × 2.4s：
  - 静止：1191 帧，中位 FPS 165.2，P95 6.3ms，P99 6.7ms，最大 7.5ms，>33ms/>50ms 帧 0，长任务 0，Layout 0，heap 5.12MB；
  - 指针扫 `SceneDock`（78 次/轮）：1191 帧，中位 FPS 165.1，P95 6.3ms，P99 6.4ms，最大 6.7ms，>33ms/>50ms 帧 0，长任务 0，Script 20.2ms，RecalcStyle 29.94ms / 142 次，Layout 0，heap 5.05MB。
- **文档与测试同步**：新增 `docs/design/LIQUID_GLASS_MATERIAL.md`（v0.1.0，待用户验收，11 节）；`DESIGN_TOKEN_SYSTEM.md` 更新至 v0.1.1；`NAVIGATION_AND_COMPONENTS.md` 更新至 v0.1.1；`README.md` 同步；`design-tokens.test.ts` 新增 4 项（共 21 项，并允许 `border-radius: inherit`）；`components.test.tsx` 新增 2 项（共 10 项）；新增 `frontend/e2e/material.spec.ts` 5 条 × 3 项目 = 15 条。

### 20.3 增改文件

- **新增**：`docs/design/LIQUID_GLASS_MATERIAL.md`；`docs/evidence/task-2.4/material-specimen.html`；`docs/evidence/task-2.4/material-specimen-board.png`；`docs/evidence/task-2.4/performance-audit.json`；`frontend/src/shared/hooks/useGlassSpotlight.ts`；`frontend/e2e/material.spec.ts`；
- **修改（代码/样式/测试）**：`frontend/src/styles/tokens.css`；`frontend/src/styles/global.css`；`frontend/src/app/AppShell.tsx`；`frontend/src/features/atlas/AtlasHomePage.tsx`；`frontend/src/features/shell/ContextBar.tsx`、`ContextBar.module.css`；`frontend/src/features/shell/MobileBars.tsx`、`MobileBars.module.css`；`frontend/src/features/shell/SearchOverlay.tsx`、`SearchOverlay.module.css`；`frontend/src/shared/components/SceneDock.tsx`、`SceneDock.module.css`；`frontend/src/shared/components/Button.module.css`、`IconButton.module.css`、`Kbd.module.css`、`ModuleTabs.module.css`；`frontend/src/tests/design-tokens.test.ts`；`frontend/src/tests/components.test.tsx`；
- **修改（规范/治理文档）**：`docs/design/DESIGN_TOKEN_SYSTEM.md`；`docs/design/NAVIGATION_AND_COMPONENTS.md`；`README.md`；`PROJECT_GUIDE.md`（v0.3.4）；`AGENTS.md`；`docs/WORKLOG.md`；
- **未修改（受保护）**：`docs/product/mvp-acceptance-index.csv`、`docs/design/navigation-route-index.csv`、`docs/design/module-visual-baseline-index.csv`、`assets/references/visual-reference-index.csv`、`data/curation/film-tv-list.txt`、`docs/evidence/task-1.8/visual/*`；后端代码未改。

### 20.4 校验结果

- `tsc --noEmit`：0 error；
- `eslint .`：0 error；
- Vitest：**59/59 通过**（8 文件：`design-tokens` 21、`components` 10、`shell` 10、`search` 5、`routeManifest` 5、`webgl` 4、`api` 3、`errorBoundary` 1）；
- Vite build：成功（669 modules，主 CSS 65.02 kB / gzip 12.82 kB）；
- Playwright 全量：**81 条，77 通过，4 跳过**（跳过项均为非桌面项目的仅桌面测试；`material.spec.ts` 15 条中 11 执行 / 4 跳过；`/actuator/health` ECONNREFUSED 为后端未启动的预期警告）；运行结束后已 `git checkout -- docs/evidence/task-1.8/visual` 恢复受保护视觉证据；
- Maven 后端回归（JDK 25，`mvn -B -ntp test`）：**6/6 通过**；
- 材质样例板复核：1600×2544 PNG，`overflow: 0`、`clipped: []`，实图检查通过；
- 性能审计：静止与指针扫 `SceneDock` 各 1191 帧，0 长任务、0 超 33ms/50ms 帧、Layout 0；
- 文档终检：UTF-8 无 BOM、LF、末尾换行、代码围栏成对、相对链接可解析、Markdown 无新增尾随空格（历史 README/AGENTS 硬换行除外）、`git diff --check` 通过（见收尾记录）。

### 20.5 已知问题

- 当前实现为 CSS 近似玻璃（分层渐变 + 模糊 + 指针高光），不等同于 Apple 原生 Liquid Glass 的实时折射/色散；已在 `LIQUID_GLASS_MATERIAL.md` 明确边界，不对外宣称复刻；
- 性能数据仅在桌面 headless Edge（165Hz 输出、16 核）3 轮短时采样，不能外推为低端移动设备/Safari/Firefox 的真机保证（R-28）；`material.spec.ts` 的 `prefers-reduced-transparency` 也只在 Edge Chromium 通过 CDP 模拟验证（R-13 仍待 Task 2.9 真机/跨浏览器复审）；
- 桌面首页静止有 2 层可见模糊（ContextBar + dark SceneDock），属于已批准的预算上限；搜索打开时壳层模糊暂停、仅保留 1 层 `glassOverlay`；
- 深色玻璃（`--glass-dark`）只能叠在深舞台（`ink-950`/`ink-900`/`mineral-700`），禁止叠浅色纸/赭石；玻璃表面正文不能使用 `--text-muted`；
- 前端 E2E 运行后仍会重写 Task 1.8 受保护视觉截图，已按流程恢复；后续运行全量 E2E 必须重复该恢复步骤；
- 无未决用户问题。

### 20.6 验收标准对照

| 验收关注点 | 状态 |
| --- | --- |
| 材质原型（只用于控制层） | 已交付：`.glassSurface` 四层光学材质、浅/深 tone、`LIQUID_GLASS_MATERIAL.md` 第 1–4 节 |
| 组件效果 | 已交付：`SceneDock` 深/浅 tone、`ContextBar`、`MobileBars`、`SearchOverlay`、`Button`/`IconButton`/`Kbd`/`ModuleTabs` 内高光，不新增模糊层 |
| 可读性验证 | 已交付并复算：浅色玻璃最坏深底正文 9.86:1 / 次级 4.97:1，深色玻璃深舞台次级 ≥8.04:1，浅底正文 ≥13.98:1；深色玻璃叠浅纸禁止 |
| 任意视图可见模糊 ≤2 层 | 已验证：`material.spec.ts` 静止 2 层、搜索 1 层、代表路由 ≤2 层、移动内容区不模糊、reduced-transparency/不支持浏览器 0 层 |
| 降级可验证 | 已交付：`@supports not`、`prefers-reduced-transparency`、`prefers-reduced-motion` 与 coarse pointer/touch；E2E 通过 CDP 模拟验证 |
| 性能 | 已交付：3 轮 × 2.4s 静止与交互采样，0 长任务、0 掉帧、Layout 0，`performance-audit.json` 留档；headless 结果边界已声明 |
| 视觉证据 | 已交付：`docs/evidence/task-2.4/material-specimen-board.png`（1600×2544），真实消费 `tokens.css` + `global.css` |
| 不提前实现 Task 2.5+ 或业务功能 | 已遵守：未实现动态背景/光场、动画编排、三维原型或业务功能；未改后端/API/DB |
| 回归与质量门禁 | 已通过：tsc/eslint 0、Vitest 59/59、Playwright 81 条（77 通过 / 4 跳过）、Vite build 成功、Maven 6/6 |
| 状态文档、提交推送与交付 | 状态文档已同步，提交并推送 `origin/main`；通过 `present_files` 交付规范文档并通过 `<RichMediaCard>` 交付材质样例板；等待用户验收 |

### 20.7 收尾确认

- **Task 2.4 状态**：**已完成**（交付时待用户验收；2026-12-23 用户回复「确认验收，继续2.5」验收通过）；
- **Git 同步**：Task 2.4 代码、样式、测试、材质规范、样例板、性能证据与治理状态文档已提交并推送至 `origin/main`（`933c949 feat(design): complete task 2.4 liquid glass material and component effects`）；
- **验收结果**：用户已确认通过并授权进入 Task 2.5；`LIQUID_GLASS_MATERIAL.md` 状态在 Task 2.5 启动时同步为已完成；
- **后续**：Task 2.5 已按用户指示启动，详见 §21。

---

## 21. Task 2.5 动态背景和光场交互原型（已完成）

### 21.1 任务信息

| 字段 | 内容 |
| --- | --- |
| 任务编号 | Task 2.5 |
| 任务名称 | 动态背景和光场交互原型 |
| 阶段 | 阶段二：视觉设计系统 |
| 任务目标 | 在 Task 2.4 Liquid Glass 材质与 Task 2.2 Design Token 基线之上，交付服务 ATLAS 首页内容、不妨碍文字阅读的 Shader 背景与鼠标/输入/滚动响应原型，并完成性能、可读性、降级与文档证据 |
| 开始时间 | 2026-12-23（用户回复「确认验收，继续2.5」，同时视为 Task 2.4 验收通过） |
| 交付时间 | 2026-12-23 |
| 当前状态 | **已完成**（用户 2026-12-23 回复「继续2.6」验收通过） |
| 范围边界 | 仅 ATLAS 首页舞台 WebGL1 光场 Shader/引擎/输入总线/组件/遮罩、10 个光场 Token、SearchOverlay 输入脉冲、可读性/性能/降级验证、样例板与规范；不实现 Task 2.6 完整动效编排、Task 2.7–2.8 三维原型/展馆或任何业务功能；不改后端/API/数据库/认证，不修改受保护 CSV 与影视名单 |

### 21.2 完成内容

- **技术路线**：采用 WebGL1（GLSL ES 1.00）单全屏 quad 片元 Shader，无新依赖；不采用全屏粒子、多 pass 后处理或 WebGL2 特性，避免填充率与刷新率失控。Shader 只作为 ATLAS 首页 `.stage` 最底层（`z-index: 0`、`aria-hidden="true"`、`pointer-events: none`、`contain: layout paint`），不新增 `.glassSurface` 或 `backdrop-filter` 模糊层。
- **Shader（`frontend/src/shared/light/lightFieldShader.ts`）**：顶点阶段为覆盖全屏的 `TRIANGLE_STRIP`；片元阶段包含双噪声域扭曲、低频冷暖光斑（左下冷矿绿 / 右上暖赭石）、细矿层 strata 线、指针速度短时 flare、输入同心纹 ripple、时间量化到 10Hz 的轻颗粒与暗角；颜色全部读取 `:root` Token（ink `#081112`、cool `#2f6b64`、warm `#d0a26b`、strata `#e3c69c`）；输出 clamp 至 `vec3(0.62, 0.58, 0.46)`，最坏常量 `LIGHT_FIELD_WORST_CASE_RGB = [0.627, 0.587, 0.467]`；常量 `LIGHT_FIELD_MAX_PIXELS = 360000`、`LIGHT_FIELD_MAX_DPR = 1.25`、`LIGHT_FIELD_FRAME_CAP = 30`、`LIGHT_FIELD_FRAME_INTERVAL_MS = 1000 / 30`。
- **输入事件总线（`frontend/src/shared/light/lightFieldBus.ts`）**：`LIGHT_FIELD_INPUT_EVENT = 'atlas:light-field-input'`；`emitLightFieldInput(length)` 将长度夹到 1–120 后派发；`subscribeLightFieldInput(handler)` 返回取消订阅函数；`SearchOverlay` 查询非空时派发，不改变搜索过滤、焦点陷阱或路由语义。
- **WebGL 引擎（`frontend/src/shared/light/lightFieldEngine.ts`）**：`mountLightField({ canvas, root, onContextLost })` 返回 cleanup 或 `null`；`computeLightFieldBufferSize(cssW, cssH, dpr)` 使用 `floor` + 循环递减严格保证 `width * height <= 360000`；读取 `:root` Token 调色板，编译/链接/缓冲/调色板失败安全返回 `null`；请求 `powerPreference: 'low-power'`、关闭 antialias/depth/stencil 与混合；30fps 限帧；监听 `pointermove`（忽略 touch）、`pointerup`、`blur`、`pointerleave`、`scroll`、`resize`、`ResizeObserver`、`IntersectionObserver`、`visibilitychange`；`webglcontextlost` 阻止默认、停止循环并通知降级；卸载清理所有监听与 rAF。
- **`LightField` 组件与遮罩（`LightField.tsx` / `LightField.module.css`）**：能力检测顺序 `prefers-reduced-motion` → `prefers-reduced-transparency` → `detectWebGLSupport()`；挂钩两个媒体查询 `change` 动态重算；挂载失败降级 `static/shader-error`，上下文丢失降级 `static/context-lost`；DOM 输出 `data-testid="light-field"`、`aria-hidden="true"`、`data-light-field-mode="shader|static"`、`data-light-field-reason`、`data-light-frame-cap="30"`（仅 shader），shader 时单 `<canvas data-light-canvas="true">`，static 时为 `<div data-light-static>`，始终有 `<div data-light-veil="true">`。canvas/静态层 `opacity: var(--light-field-opacity)` 0.82；遮罩 90° 渐变 strong 0.88 → mid 0.78 @46% → soft 0.72，≤899px 切换 `--light-field-veil-mobile` 0.80；`prefers-reduced-transparency` 下 canvas opacity 0 双保险。
- **Token 扩充（`tokens.css`，428→438，+10）**：`--light-field-ink #081112`、`--light-field-cool #2f6b64`、`--light-field-warm #d0a26b`、`--light-field-strata #e3c69c`、`--light-field-opacity: 0.82`、`--light-field-veil-strong rgba(8,17,18,0.88)`、`--light-field-veil-mid rgba(8,17,18,0.78)`、`--light-field-veil-soft rgba(8,17,18,0.72)`、`--light-field-veil-mobile rgba(8,17,18,0.8)`、`--light-field-fallback-bg`（两层径向渐变）；`design-tokens.test.ts` 运行时变量白名单新增 `--light-pointer-x`、`--light-pointer-y`、`--light-pointer-speed`、`--light-scroll`、`--light-input`。
- **首页集成**：`AtlasHomePage.tsx` 在 `.stage` 首位渲染 `<LightField />`，facts 新增第 4 项 `Light field / 光场` → `Shader 光场原型 · 可静态降级`；`AtlasHomePage.module.css` 为 `.stage` 增加 `isolation: isolate`，`.stage::before/::after` z-index 1、`.stageInner` 与 `.cornerMark` z-index 2、`.dockWrap` z-index 3；`.facts` 改为 2×2 网格，避免四项信息出现孤立尾项。
- **可读性（真实计算 + 自动断言）**：最坏 Shader RGB 以 opacity 0.82 叠 `ink-950`，再叠各遮罩 alpha，最弱 soft 0.72 下 `--text-on-dark` 7.19:1、`--text-on-dark-strong` 8.93:1、`--text-on-dark-secondary` 7.34:1、`--text-on-dark-soft` 6.21:1、`--text-on-dark-muted` 6.76:1、`--text-on-dark-quiet` 5.44:1、`--text-on-dark-faint` 4.73:1、`--text-on-dark-ghost` 3.34:1；mid/strong/mobile 更高（见规范 §3.2）。`design-tokens.test.ts` 新增两项断言（Token 完整性与低强度预算；最坏光场下全部深色文字 ≥4.5:1、ghost ≥3:1）。
- **真实浏览器验证**：生产 preview 在 Edge 159 headless（WebGL1 ANGLE，NVIDIA RTX 4060 Laptop GPU，D3D11）进入 `shader` 模式；1440×900 下 canvas 缓冲 765×470（359,550 px）、CSS 1362×836；指针移动、搜索输入、页面滚动分别驱动 `data-light-signal="pointer|input|scroll"` 与对应遥测变量；reduced-motion、no-webgl 注入均进入 `static` 且无 canvas；无控制台错误。
- **性能审计（`docs/evidence/task-2.5/performance-audit.json`）**：Edge 159 headless、1440×900 DPR 1、16 逻辑核/16GB、生产 Vite preview、3 阶段 ×3 轮 ×2.4s，拦截 `WebGLRenderingContext.prototype.drawArrays` 统计真实绘制：
  - 静止基线：rAF 中位 165.2 fps，Shader 绘制 27.5 draws·s⁻¹，最差单帧 6.8ms，>33ms 帧 0，长任务 0，Task/Script 82.4/11.9ms，RecalcStyle/Layout 1.43/0ms，heap 7.63MB；
  - 指针扫过舞台：rAF 中位 164.7 fps，Shader 绘制 27.5 draws·s⁻¹，最差单帧 30.2ms，>33ms 帧 0，长任务 0，Task/Script 205.9/24.4ms，RecalcStyle/Layout 34.78/0.33ms，heap 6.64MB；
  - 搜索输入脉冲：rAF 中位 165.2 fps，Shader 绘制 29.1 draws·s⁻¹，最差单帧 84.8ms，>33ms 帧 3、>50ms 帧 2（测试脚本高频输入/清空触发的搜索浮层重排），长任务 0，Task/Script 235.9/45.3ms，RecalcStyle/Layout 9.34/11.05ms，heap 7.61MB。
- **视觉证据**：`docs/evidence/task-2.5/light-field-specimen.html` 内嵌与生产同源的 GLSL 与 Token 变量，实时渲染可交互光场并显示遥测，包含 5 状态降级条、技术路线对比、预算护栏、调色板与遮罩、最坏可读性表、输入响应契约、性能摘要与范围边界；导出 `light-field-specimen-board.png`（CSS 高度 2579.515625，PNG 1600×2580），脚本检查 `overflow: 0`、`clipped: []`、无控制台错误。
- **测试与构建**：Vitest 67/67 通过（9 文件；`design-tokens` 23、`lightField` 6、`components` 10、`shell` 10、`search` 5、`routeManifest` 5、`webgl` 4、`api` 3、`errorBoundary` 1）；Playwright 全量 99 条中 93 通过 / 6 跳过（新增 `light-field.spec.ts` 6 条 ×3 项目 = 18 条，16 通过 / 2 跳过；原 Task 2.4 与壳层回归 81 条 77 通过 / 4 跳过）；Vite build 成功 674 modules（主 CSS 65.45 kB / gzip 12.94 kB；`AtlasHomePage` CSS 8.67 kB / gzip 2.27 kB、JS 20.87 kB / gzip 7.67 kB；入口 JS 141.86 kB / gzip 47.88 kB）；Maven 后端回归 6/6。
- **文档同步**：新增 `docs/design/DYNAMIC_BACKGROUND_AND_LIGHT_FIELD.md`（v0.1.0，待用户验收，10 节）；更新 `DESIGN_TOKEN_SYSTEM.md`、`LIQUID_GLASS_MATERIAL.md`（状态同步为已完成并注明 Task 2.5 边界）、`README.md`、`PROJECT_GUIDE.md`（v0.3.5）、`AGENTS.md`、本文件。

### 21.3 增改文件

- **新增（代码/测试）**：`frontend/src/shared/light/lightFieldShader.ts`；`frontend/src/shared/light/lightFieldEngine.ts`；`frontend/src/shared/light/lightFieldBus.ts`；`frontend/src/shared/components/LightField.tsx`；`frontend/src/shared/components/LightField.module.css`；`frontend/src/tests/lightField.test.tsx`；`frontend/e2e/light-field.spec.ts`；
- **修改（代码/样式/测试）**：`frontend/src/styles/tokens.css`；`frontend/src/tests/design-tokens.test.ts`；`frontend/src/features/atlas/AtlasHomePage.tsx`；`frontend/src/features/atlas/AtlasHomePage.module.css`；`frontend/src/features/shell/SearchOverlay.tsx`；
- **新增（规范/证据）**：`docs/design/DYNAMIC_BACKGROUND_AND_LIGHT_FIELD.md`；`docs/evidence/task-2.5/light-field-specimen.html`；`docs/evidence/task-2.5/light-field-specimen-board.png`；`docs/evidence/task-2.5/performance-audit.json`；
- **修改（规范/治理文档）**：`docs/design/DESIGN_TOKEN_SYSTEM.md`；`docs/design/LIQUID_GLASS_MATERIAL.md`；`README.md`；`PROJECT_GUIDE.md`；`AGENTS.md`；`docs/WORKLOG.md`；
- **未修改（受保护）**：`docs/product/mvp-acceptance-index.csv`、`docs/design/navigation-route-index.csv`、`docs/design/module-visual-baseline-index.csv`、`assets/references/visual-reference-index.csv`、`data/curation/film-tv-list.txt`、`docs/evidence/task-1.8/visual/*`；后端代码未改。

### 21.4 校验结果

- `tsc --noEmit`：0 error；
- `eslint .`：0 error；
- Vitest：**67/67 通过**（9 文件：`design-tokens` 23、`lightField` 6、`components` 10、`shell` 10、`search` 5、`routeManifest` 5、`webgl` 4、`api` 3、`errorBoundary` 1）；
- Vite build：成功（674 modules；主 CSS 65.45 kB / gzip 12.94 kB）；
- Playwright 全量：**99 条，93 通过，6 跳过**（跳过项均为非桌面项目的仅桌面精细指针测试；Task 2.5 新增 18 条中 16 通过 / 2 跳过；`/actuator/health` ECONNREFUSED 为后端未启动的预期警告）；运行结束后已 `git checkout -- docs/evidence/task-1.8/visual` 恢复受保护视觉证据；
- Maven 后端回归（JDK 25，`mvn -B -ntp test`）：**6/6 通过**；
- 光场样例板复核：1600×2580 PNG，`overflow: 0`、`clipped: []`，实时 WebGL 渲染与遥测正常，无控制台错误；
- 性能审计：3 阶段 ×3 轮 ×2.4s，Shader 绘制 27.5 / 27.5 / 29.1 draws·s⁻¹（上限 30），长任务 0 / 0 / 0；静止/指针 >33ms 帧 0；输入阶段 3 帧 >33ms 已在规范与 JSON 如实标注；
- 文档终检：UTF-8 无 BOM、LF、末尾换行、代码围栏成对、相对链接可解析、Markdown 无新增尾随空格（历史 README/AGENTS 硬换行除外）、`git diff --check` 通过（见收尾记录）。

### 21.5 已知问题

- 光场仅验证 Edge / Chromium（Edge 159 headless，Windows，RTX 4060 Laptop），未覆盖 Safari、Firefox、集成显卡、低端手机与高 DPR 真机；Task 2.9 需补跨浏览器/真机走查（R-29）；
- 性能审计为桌面 headless 3 阶段 ×3 轮短时采样，不能外推为所有设备保证；`searchInputPulse` 的 3 个慢帧来自自动化脚本高频输入/清空触发的搜索浮层重排，不是光场绘制，真实用户节奏下未单独隔离测量；
- 光场仅作用于 ATLAS 首页舞台，不提供全局背景开关或用户偏好面板（仅遵循系统媒体查询）；搜索输入是当前唯一业务信号原型，事件总线为进程内 `window` 事件；
- `webglcontextlost` 后进入静态光场，不实现上下文自动重建，用户刷新或媒体偏好改变可重新检测；
- 高 DPR 屏幕按 1.25 上限与 360,000 像素截断，实际渲染低于物理分辨率，视觉依靠柔和光场与遮罩掩盖；后续若提高预算需重算性能与可读性；
- 前端 E2E 运行后仍会重写 Task 1.8 受保护视觉截图，已按流程恢复；后续运行全量 E2E 必须重复该恢复步骤；
- 无未决用户问题。

### 21.6 验收标准对照

| 验收关注点 | 状态 |
| --- | --- |
| Shader 背景原型 | 已交付：WebGL1 单 quad 片元 Shader（双噪声域、冷暖光斑、矿层、flare、ripple、量化颗粒、输出 clamp），真实浏览器进入 `shader` 模式 |
| 鼠标/输入/滚动响应 | 已交付：指针视差 + speed flare、滚动纵向相位 + 矿层漂移、SearchOverlay 非空输入脉冲；遥测仅写本地白名单 CSS 变量与 `data-light-signal` |
| 服务内容、不妨碍阅读 | 已交付并复算：仅作首页舞台最底层；最坏 Shader + soft 0.72 遮罩下正文 7.19:1、次级 7.34:1、最弱文字 4.73:1、ghost 3.34:1；`design-tokens.test.ts` 自动断言 |
| `prefers-reduced-motion` 与无 WebGL 降级 | 已交付：reduced-motion 优先于 WebGL 检测、不创建 canvas；no-webgl / reduced-transparency / shader-error / context-lost 均进入静态渐变 + 遮罩；单测与三视口 E2E 覆盖 |
| 不得无节制粒子/高频重渲染 | 已交付：无粒子；单 canvas；30fps 上限、≤360,000 像素、DPR ≤1.25；页面隐藏/舞台不可见即停 rAF；实测 Shader 绘制 27.5 / 27.5 / 29.1 draws·s⁻¹，长任务 0 |
| 性能、可读性与降级验证 | 已交付：`performance-audit.json`、`lightField.test.tsx`、`light-field.spec.ts`、`design-tokens.test.ts`、`DYNAMIC_BACKGROUND_AND_LIGHT_FIELD.md` 第 3/5/6 节 |
| 不新增玻璃层 | 已遵守：光场不是 `.glassSurface`，无 `backdrop-filter`；`light-field.spec.ts` 与 `material.spec.ts` 断言静止 2 / 搜索 1 / 其他 ≤2 层不回归 |
| 不提前实现 Task 2.6+ 或业务功能 | 已遵守：未实现完整动画编排、三维原型/展馆或业务功能；未改后端/API/DB |
| 回归与质量门禁 | 已通过：tsc/eslint 0、Vitest 67/67、Playwright 99 条（93 通过 / 6 跳过）、Vite build 成功、Maven 6/6 |
| 状态文档、提交推送与交付 | 状态文档已同步，提交并推送 `origin/main`；通过 `present_files` 交付规范文档、样例板 HTML 与性能 JSON，通过 `<RichMediaCard>` 交付样例板 PNG；用户 2026-12-23 回复「继续2.6」验收通过 |

### 21.7 收尾确认

- **Task 2.5 状态**：**已完成**（交付时待用户验收；用户 2026-12-23 回复「继续2.6」验收通过）；
- **Git 同步**：Task 2.5 代码、样式、测试、规范、样例板、性能证据与治理状态文档提交并推送至 `origin/main`（提交 `1d342c7`，`feat(design): complete task 2.5 dynamic background and light field prototype`）；
- **验收结果**：用户已确认通过并授权进入 Task 2.6；`DYNAMIC_BACKGROUND_AND_LIGHT_FIELD.md` 已同步为「已完成」并注明 Task 2.6 未修改光场文件；
- **后续**：Task 2.6 已按用户「继续2.6」指令启动并交付，详见 §22。

---

## 22. Task 2.6 滚动、视差与动效编排（已完成）

### 22.1 任务信息

| 字段 | 内容 |
| --- | --- |
| 任务编号 | Task 2.6 |
| 任务名称 | 滚动阻尼、视差与动画系统 |
| 阶段 | 阶段二：视觉设计系统 |
| 任务目标 | 在 Task 2.4 Liquid Glass 与 Task 2.5 光场基线之上，交付自然惯性、平滑减速与舒适阻尼的滚动编排、视差、揭示与路由进入动效，同时不劫持原生滚动、尊重键盘/触控/搜索浮层内部滚动与 `prefers-reduced-motion`，完成性能、降级与文档证据 |
| 开始时间 | 2026-12-23（用户回复「继续2.6」，同时视为 Task 2.5 验收通过） |
| 交付时间 | 2026-12-23 |
| 当前状态 | **已完成**（用户 2026-12-23 回复「继续2.7」验收通过） |
| 范围边界 | 仅前端滚动/视差/揭示/路由进入运行时与样式、12 个动效编排 Token、路由视图滚动复位、ContextBar 滚动进度条、页面 reveal/视差标记、性能/降级验证、样例板与规范；不引入 Lenis/GSAP 等新依赖，不新增玻璃/模糊层，不实现 Task 2.7–2.8 三维原型或任何业务功能；不改后端/API/数据库/认证，不修改受保护 CSV 与影视名单 |

### 22.2 完成内容

- **技术路线**：未引入 Lenis/GSAP，采用原生滚动 + 单个应用级轻量运行时（`mountMotionSystem`）；所有滚动监听为 passive，不调用 `preventDefault`、不改写原生滚动位置，不拦截搜索浮层内部列表或输入框的滚轮/键盘/触控滚动。
- **模式策略（`frontend/src/shared/motion/motionPolicy.ts`）**：`MotionMode = 'full' | 'lite' | 'reduced'`；`resolveMotionMode` 优先级 `prefers-reduced-motion` → `reduced`，粗指针或视口宽度 `<900px` → `lite`，否则 `full`；常量 `MOTION_DAMPING_RATE = 11`、`MOTION_MAX_FRAME_DELTA_MS = 50`、`MOTION_FRAME_INTERVAL_MS = 1000 / 60`、`MOTION_SETTLE_EPSILON = 0.0008`、`MOTION_MAX_PARALLAX_NODES = 12`、`MOTION_BREAKPOINT_PX = 900`、`MOTION_VELOCITY_CLAMP = 2`；纯函数 `normalizeScrollProgress`、`dampScroll`、`scrollVelocity`、`computeParallaxProgress`。
- **运行时引擎（`frontend/src/shared/motion/motionEngine.ts`）**：`mountMotionSystem({ root, onChange? })` 监听 passive `scroll`/`resize`、两个 `matchMedia` 变更与 `MutationObserver`；`full` 下在滚动与收敛期间启动 rAF，60fps 节流、`dt` 截断 50ms、指数阻尼平滑减速且无过冲，收敛到 ≤0.0008 后吸附并停止 rAF，`data-scroll-state="idle"`；写 `<html>` 的 `--scroll-progress`、`--scroll-damped`、`--scroll-velocity`，最多 12 个 `[data-parallax]` 节点写局部 `--parallax-progress`；`lite` 不启动 rAF、不写视差，仅同步原始进度；`reduced` 不启动 rAF、无视差，全部 `[data-reveal]` 直接 visible；揭示使用 IntersectionObserver（threshold 0.08、rootMargin `0px 0px -6% 0px`，visible 后 unobserve）；无 IO 时全部直接 visible；卸载清理属性、变量、观察器与 reveal 状态。
- **动效样式（`frontend/src/styles/motion.css`）**：lite 下 `--motion-reveal-distance` 改用 lite 距离；reveal 与 page-enter keyframes；`[data-reveal-order="1..5"]` 60ms 错峰；视差仅在 `full` 下按 far/near/art 与 orbit `::after` 使用独立 `translate`；reduced 与 `@media (prefers-reduced-motion: reduce)` 强制 `animation` / `transition` / `translate: none !important` 与 reveal `opacity: 1 !important`；不含 `backdrop-filter` 或 `.glassSurface`，不新增玻璃层。
- **Token（`tokens.css`，438→450，+12）**：`--dur-reveal: 480ms`、`--dur-page: 280ms`、`--ease-reveal: cubic-bezier(0.16, 1, 0.3, 1)`、`--motion-reveal-distance: 14px`、`--motion-reveal-distance-lite: 8px`、`--motion-reveal-stagger: 60ms`、`--motion-page-distance: 10px`、`--motion-parallax-far: 18px`、`--motion-parallax-near: 10px`、`--motion-parallax-art: 12px`、`--motion-parallax-orbit: 24px`、`--motion-progress-height: 2px`；reduced-motion 下时长退化为 `--dur-instant`、全部距离归零；`design-tokens.test.ts` 运行时白名单新增 `--scroll-progress`、`--scroll-damped`、`--scroll-velocity`、`--parallax-progress`。
- **壳层与页面集成**：`AppShell` 在 `main` 内渲染 `<div key={location.pathname} className={styles.routeView} data-route-view={location.pathname}>`，使用 `useLayoutEffect` 挂载运行时、根节点写 `data-motion-root="true"`，路由切换执行 `window.scrollTo({ top: 0, left: 0, behavior: 'instant' })`；`ContextBar` 末尾新增 `data-testid="scroll-progress"`、`aria-hidden="true"` 的 2px 进度条，`transform: scaleX(var(--scroll-progress, 0))`；`PageIntro` 头部、`AtlasHomePage` 眉题/标题/导语/操作/事实与地球列/控制条、`MuseumOverviewPage` 四个门与脚注、`RoutePlaceholder` 头部与元信息网格挂载 reveal 与 1–5 错峰；视差节点为 `AtlasHomePage` 的 `.stage` orbit 与 `.globeParallax`（near）及 `MuseumOverviewPage` 的 4 个 `svg.gateArt`（art），合计 6 个，低于 12 上限。
- **性能优化尝试与回退（如实记录）**：曾给 `--scroll-progress` / `--scroll-damped` / `--scroll-velocity` 添加 `@property { syntax: "<number>"; inherits: false; initial-value: 0 }` 并把进度条改为局部变量，重跑性能审计发现滚动阶段 RecalcStyle 反而升至约 1362.96ms / 404 次、rAF 中位 133 fps、Task 1472.7ms，因此全部回退到继承根变量写法；回退后审计恢复良好（见 22.4）。
- **真实浏览器探针（`probe_task26.cjs`）**：Edge headless 1440×620，`/` 为 `full`、`routeAnim=atlas-page-enter`、orbit `0px -5.064px`、near `0px -1.55px`；`/museum` 滚动到 45% 时为 `state=scrolling`、`p=0.7379`、`damped=0.5866`、`v=0.921`，900ms 后 `idle` 且 `p=damped=0.7379`、`v=0`，4 个 art 视差分别 `0px 10.092px` ×2 与 `0px -2.328px` ×2；移动视口进入 `lite`（无 parallax）；reduced-motion 进入 `reduced`、`routeAnim=none`、6/6 reveal visible、无 parallax、stage `::after` `translate` 为 `none`；0 console/page errors。
- **性能审计（`docs/evidence/task-2.6/performance-audit.json`）**：Edge headless 1440×900 DPR 1、`/museum`、3 阶段 ×3 轮：
  - 静止基线（idleBaseline）：rAF 中位 165.1 fps，P95/P99/最大 6.3/6.4/6.8ms，>33ms / >50ms 帧 0/0，长任务 0，滚动写入 0，Task/Script 60.8/8.1ms，RecalcStyle 0/0，Layout 0/0，heap 4.10MB；
  - 滚动交互（scrollInteraction）：rAF 中位 159.5 fps，P95/P99/最大 6.3/12.2/12.3ms，>33ms / >50ms 帧 0/0，长任务 0，写入 496 次，Task/Script 518.9/21.8ms，RecalcStyle 392.6ms / 456 次，Layout 0/0，heap 4.40MB；
  - 收敛后静止（settledIdle）：rAF 中位 165.1 fps，P95/P99/最大 6.2/6.4/13.8ms，>33ms / >50ms 帧 0/0，长任务 0，写入 0，Task/Script 46.8/6.1ms，RecalcStyle/Layout 0/0，heap 4.01MB。
- **视觉证据（`docs/evidence/task-2.6/motion-specimen.html`）**：1600px 宽样例板，引用本地 `tokens.css` / `global.css` / `motion.css`，包含可滚动 Live motion stage、三档模式、阻尼曲线与常量、12 个 Token、Reveal/Route/Parallax 契约、性能审计表、真实探针结果与 Guardrails；使用与生产相同的 motion.css 视差原语与阻尼公式，滚动至 68% 后展示 target=damped=0.6798、velocity 0.000、parallax 0.557 / 2 nodes、orbit `0px 8.64px`；导出 `motion-specimen-board.png`（1600×2892，约 888KB），脚本检查 `overflow: 0`、`clipped: []`、无错误。
- **文档与测试同步**：新增 `docs/design/SCROLL_AND_MOTION_SYSTEM.md`（v0.1.0，待用户验收，10 节）；`DYNAMIC_BACKGROUND_AND_LIGHT_FIELD.md` 更新为 v0.1.1 已完成；`DESIGN_TOKEN_SYSTEM.md` 更新至 v0.1.3（450 Token、§6.1 动效编排 Token、Vitest 76、E2E 117）；`NAVIGATION_AND_COMPONENTS.md` 更新至 v0.1.3；`LIQUID_GLASS_MATERIAL.md` 更新至 v0.1.2 并新增 §6.3 边界核对；`README.md`、`PROJECT_GUIDE.md`（v0.3.6）、`AGENTS.md`、本文件同步；`design-tokens.test.ts` 更新至 24 项，新增 `motionSystem.test.tsx` 8 项与 `e2e/motion.spec.ts` 18 条三视口测试。

### 22.3 增改文件

- **新增（代码/测试）**：`frontend/src/shared/motion/motionPolicy.ts`；`frontend/src/shared/motion/motionEngine.ts`；`frontend/src/styles/motion.css`；`frontend/src/tests/motionSystem.test.tsx`；`frontend/e2e/motion.spec.ts`；
- **修改（代码/样式/测试）**：`frontend/src/styles/tokens.css`；`frontend/src/tests/design-tokens.test.ts`；`frontend/src/app/AppShell.tsx`、`AppShell.module.css`；`frontend/src/features/shell/ContextBar.tsx`、`ContextBar.module.css`；`frontend/src/features/atlas/AtlasHomePage.tsx`、`AtlasHomePage.module.css`；`frontend/src/features/museum/MuseumOverviewPage.tsx`；`frontend/src/shared/components/PageIntro.tsx`；`frontend/src/features/system/RoutePlaceholder.tsx`；`frontend/src/main.tsx`；`frontend/e2e/light-field.spec.ts`（保持既有光场测试与断言通过）；
- **新增（规范/证据）**：`docs/design/SCROLL_AND_MOTION_SYSTEM.md`；`docs/evidence/task-2.6/motion-specimen.html`；`docs/evidence/task-2.6/motion-specimen-board.png`；`docs/evidence/task-2.6/performance-audit.json`；
- **修改（规范/治理文档）**：`docs/design/DESIGN_TOKEN_SYSTEM.md`；`docs/design/NAVIGATION_AND_COMPONENTS.md`；`docs/design/LIQUID_GLASS_MATERIAL.md`；`docs/design/DYNAMIC_BACKGROUND_AND_LIGHT_FIELD.md`；`README.md`；`PROJECT_GUIDE.md`；`AGENTS.md`；`docs/WORKLOG.md`；
- **未修改（受保护）**：`docs/product/mvp-acceptance-index.csv`、`docs/design/navigation-route-index.csv`、`docs/design/module-visual-baseline-index.csv`、`assets/references/visual-reference-index.csv`、`data/curation/film-tv-list.txt`、`docs/evidence/task-1.8/visual/*`；后端代码未改。

### 22.4 校验结果

- `tsc --noEmit`：0 error；
- `eslint .`：0 error；
- Vitest：**76/76 通过**（10 文件：`design-tokens` 24、`lightField` 6、`motionSystem` 8、`components` 10、`shell` 10、`search` 5、`routeManifest` 5、`webgl` 4、`api` 3、`errorBoundary` 1）；`motionSystem.test.tsx` 的 React `act(...)` 警告已修复，最终输出无警告；
- Vite build：成功（677 modules；主 CSS 69.13 kB / gzip 13.57 kB；入口 JS 146.82 kB / gzip 49.41 kB；`react-shell` 314.13 kB / gzip 98.78 kB；`AtlasHomePage` CSS 8.70 kB / gzip 2.27 kB、JS 21.28 kB / gzip 7.76 kB）；
- Playwright 全量：**117 条，107 通过，10 跳过，0 失败**（`--workers=4`，约 1.7 分钟；新增 `motion.spec.ts` 18 条；本机默认 8 workers 两次各偶发 1 个超时，单跑相关用例通过，已记入 R-30）；运行结束后已 `git checkout -- docs/evidence/task-1.8/visual` 恢复受保护视觉证据；
- Maven 后端回归（JDK 25，`mvn -B -ntp test`）：**6/6 通过**（后端未改动，仅回归确认）；
- 真实浏览器探针：desktop full / mobile lite / reduced 均通过，滚动阻尼 900ms 收敛到目标、0 控制台错误；
- 性能审计：3 阶段 ×3 轮，rAF 中位 165.1 / 159.5 / 165.1 fps，>33ms 帧 0 / 0 / 0，长任务 0 / 0 / 0，Layout 0 / 0 / 0；滚动阶段 RecalcStyle 392.6ms / 456 次（每次约 0.86ms）已在规范与 JSON 如实记录；
- 样例板复核：1600×2892 PNG，`overflow: 0`、`clipped: []`，实图检查版式完整；
- 文档终检：UTF-8 无 BOM、LF、末尾换行、代码围栏成对、相对链接可解析、Markdown 无新增尾随空格（历史 README/AGENTS 硬换行除外）、`git diff --check` 通过（见收尾记录）。

### 22.5 已知问题

- 性能审计仅在桌面 headless Edge（1440×900 DPR 1、165Hz）采样，未覆盖低端移动真机、Safari/Firefox 与低帧率屏；不能把 0 掉帧 / 0 长任务外推为所有设备保证（R-30）；
- 滚动阶段存在样式重算（RecalcStyle 392.6ms / 456 次，平均约 0.86ms/次），主要来自滚动进度与阻尼变量写入触发的样式计算，帧间隔与长任务指标正常；曾尝试 `@property` 隔离但实测更差并已回退；
- 全量 Playwright 在本机默认 8 workers 下出现过 1 个偶发 teardown/输入超时，`--workers=4` 全量稳定通过；尚未修改 `playwright.config.ts` 的本地 workers 默认值，留待 Task 3.8 CI 固化；
- `lite` 档（粗指针或 `<900px`）不提供视差与阻尼平滑，仅保留原始进度与更短 reveal；`reduced` 档完整关闭动效，符合降级预期但无用户手动切换开关；
- 视差目前仅用于装饰层（首页轨道/地球列、展馆插画），不承载功能信息；新增视差节点需保持 ≤12 并同步 `SCROLL_AND_MOTION_SYSTEM.md` 与测试；
- 前端 E2E 运行后仍会重写 Task 1.8 受保护视觉截图，已按流程恢复；后续运行全量 E2E 必须重复该恢复步骤；
- 无未决用户问题。

### 22.6 验收标准对照

| 验收关注点 | 状态 |
| --- | --- |
| 自然惯性、平滑减速与舒适阻尼 | 已交付：指数阻尼 `MOTION_DAMPING_RATE=11`、60fps 节流、`dt` 截断 50ms、无过冲、收敛吸附停 rAF；真实浏览器探针滚动 45% 后 900ms 收敛到 `0.7379/0.7379/0`；纯函数与引擎单测覆盖 |
| 不劫持原生滚动 | 已遵守：passive 监听、不调用 `preventDefault`、不改写 `scrollTop`；不拦截键盘/触控/搜索浮层内部滚动；路由切换仅 `scrollTo instant` 复位顶部；单测与 E2E 验证 `preventDefault` 未调用 |
| 视差与内容层次 | 已交付：最多 12 个视差节点（当前 6 个），仅 full 模式下按 far/near/art/orbit 独立 `translate` 驱动；探针与样例板展示真实视差像素；移动/reduced 无视差 |
| 动效与 reduced-motion 降级 | 已交付：三档模式 `full/lite/reduced`；12 个动效编排 Token 与 reduced-motion 距离归零；reduced 下 routeAnim none、6/6 reveal visible、无 parallax、`translate: none` 断言通过；`motion.css` 不含玻璃/模糊 |
| 不新增玻璃层、不破坏既有约束 | 已遵守：`motion.css` 不含 `backdrop-filter`/`.glassSurface`，玻璃预算仍为静止 2 / 搜索 1 / 移动 2；光场未修改；`material.spec.ts` 15 条与 `light-field.spec.ts` 18 条回归通过 |
| 性能 | 已交付：3 阶段 ×3 轮性能审计（idle 165.1 fps / scroll 159.5 fps / settled 165.1 fps；>33ms 帧 0/0/0；长任务 0/0/0；Layout 0/0/0），`performance-audit.json` 与规范如实记录 RecalcStyle 及 `@property` 回退尝试 |
| 视觉证据 | 已交付：`docs/evidence/task-2.6/motion-specimen-board.png`（1600×2892）与 `motion-specimen.html`，真实消费 `tokens.css` / `global.css` / `motion.css` |
| 不提前实现 Task 2.7–2.8 或业务功能 | 已遵守：未实现三维地球/展馆原型、业务数据、认证或数据库；未改后端/API |
| 回归与质量门禁 | 已通过：tsc/eslint 0、Vitest 76/76、Playwright 117 条（107 通过 / 10 跳过 / 0 失败）、Vite build 成功、Maven 6/6、文档终检通过 |
| 状态文档、提交推送与交付 | 状态文档已同步，提交并推送 `origin/main`；通过 `present_files` 交付规范文档、样例板 HTML 与性能 JSON，通过 `<RichMediaCard>` 交付样例板 PNG；用户 2026-12-23 回复「继续2.7」验收通过 |

### 22.7 收尾确认

- **Task 2.6 状态**：**已完成**（交付时待用户验收；用户 2026-12-23 回复「继续2.7」验收通过，AI 未自行提前标记完成）；
- **Git 同步**：Task 2.6 代码、样式、测试、规范、样例板、性能证据与治理状态文档提交并推送至 `origin/main`（提交 `7dff3f9`，`feat(motion): complete task 2.6 scroll parallax and motion orchestration`）；
- **验收结果**：用户已确认通过并授权进入 Task 2.7；`SCROLL_AND_MOTION_SYSTEM.md` 与治理文档已同步为「已完成」；
- **后续**：Task 2.7 已按用户「继续2.7」指令启动并交付，详见 §23。

---

## 23. Task 2.7 ATLAS 三维地球视觉原型（待用户验收）

### 23.1 任务信息

| 字段 | 内容 |
| --- | --- |
| 任务编号 | Task 2.7 |
| 任务名称 | ATLAS 三维地球视觉原型 |
| 阶段 | 阶段二：视觉设计系统 |
| 任务目标 | 在已验收的光场、玻璃与动效基线之上，把 ATLAS 首页的主视觉从静态几何预览升级为可交互三维地球原型；同时解决单 WebGL 上下文冲突、WebGL 2 不可用等价降级、三档画质与帧预算降级、无障碍与性能可测，并交付规范、样例板、真实浏览器截图与性能审计 |
| 开始时间 | 2026-12-23（用户回复「继续2.7」，同时视为 Task 2.6 验收通过） |
| 交付时间 | 2026-12-23 |
| 当前状态 | **待用户验收** |
| 范围边界 | 仅 ATLAS 首页三维地球视觉与交互原型、性能降级、单上下文协调、样例板/规范与测试；不实现 Task 2.8 MUSEUM 展馆或 Task 2.9 响应式无障碍专项；不接外部瓦片/实时数据/业务 API/数据库/认证；不新增玻璃层；不改受保护 CSV、影视名单与 Task 1.8 视觉证据 |

### 23.2 完成内容

- **技术选型与本地底图**：新增锁定依赖 `maplibre-gl: 6.23.1`，使用 `globe` 投影；`tsconfig.json` 开启 `resolveJsonModule`；本地底图 `frontend/src/assets/atlas/natural-earth-land-110m.json` 为 Natural Earth 1:110m Land（Public Domain，138,160 bytes，127 features），登记于 `frontend/src/assets/atlas/README.md`；不请求 OpenFreeMap/OSM/字体/第三方脚本，底图仅陆地轮廓与数学经纬网，不含国界、城市、事件或实时数据。
- **组件与样式**：新增 `atlasGlobeTypes.ts`、`globeQuality.ts`（预设、缩放、像素比、档位、帧预算、坐标格式、设备信号纯函数）、`globeStyle.ts`（Token 调色读取、19 条经纬网 GeoJSON、MapLibre v8 style）、`AtlasGlobeCanvas.tsx`（懒加载 MapLibre、显式 worker URL、相机 API、帧预算降档、可见性/IntersectionObserver 暂停、context lost 上报、清理）、`AtlasGlobe.tsx`（WebGL 2 预检、错误边界、fallback、重试、控件、状态与自定义署名）与 `AtlasGlobe.module.css`；`AtlasHomePage` 接入并维护 `globeActive`，桌面地球最大宽度收紧至 500px（模块间距 `--space-2`、首页内边距收紧、Dock 底部间距 `--space-5`），使 1440×900 下页面高度 904px、SceneDock 首屏可见；`GlobePreview` 移除重复 captionAnchor 并保留静态几何预览。
- **Token（450→463，+13）**：`--globe-map-water #071314`、`land #2b4f49`、`land-outline rgba(227,198,156,0.42)`、`graticule rgba(241,223,194,0.16)`、`tropic rgba(227,198,156,0.28)`、`axis rgba(208,162,107,0.52)`、`sky #0b2526`、`horizon #2c5f59`、`fog #0a191a`、`rim rgba(241,223,194,0.3)`、`shadow rgba(2,10,11,0.7)`、`sheen`/`shade` 径向叠加渐变；`globeStyle.ts` 运行时读取 9 个底图色，`AtlasGlobe.module.css` 仅消费 Token。
- **底图图层与经纬网**：MapLibre v8 style 含 6 层（`background`、`land`、`land-outline`、`graticule-grid`、`graticule-tropic`、`graticule-axis`）；经纬网 19 个 LineString features（经线 11 条 -180°..150° 每 30°、纬线 4 条 -60°..60° 每 30°、赤道与本初子午线 2 条、南北回归线 ±23.436° 虚线 2 条）；经纬网开关只切 `visibility`。
- **镜头与交互**：4 个预设 `asia [104,24] z1.35`（默认）、`europe-africa [20,12] z1.35`、`americas [-82,8] z1.35`、`global [12,14] z0.95`；缩放 0.7–4.4、按钮步长 0.55；`easeTo` 镜头切换 680ms / 缩放 260ms（reduced-motion 下 0ms）；`scrollZoom:false`、`dragRotate:false`、`boxZoom:false`、`touchPitch:false`、`doubleClickZoom:true`、`keyboard:true`、`touchZoomRotate:true`、`renderWorldCopies:true`、`attributionControl:false`、`maplibreLogo:false`；地面只支持旋转/平移，相机读出节流 80ms；预设/缩放/拖拽/方向键与 `+`/`-` 后把视角标记为 `custom`；不自动旋转、不劫持页面滚动，滚轮照常滚动页面；`touch-action: pan-y`。
- **单 WebGL 上下文与光场联动**：`detectWebGL2Support()` 先建临时 canvas 探测；`AtlasGlobe` 只在 `phase !== 'fallback'` 时以 `onActiveChange(true)` 占用上下文；`AtlasHomePage` 用 `webgl2Supported` 初始化 `globeActive`，`LightField` 在 `suspended` 时渲染 `StaticLightField`（不探测 WebGL、不创建 canvas）；`LightField` 重构为 `StaticLightField` / `ActiveLightField` 以避免 effect 内 setState；`suspended` 时理由按无障碍优先标记 `reduced-motion` → `reduced-transparency` → `globe-active`；`webglcontextlost` 触发统一 fallback 并卸载 MapLibre，重试重新加载；E2E 与探针确认任意时刻 canvas 数 ≤1、无 WebGL 2 零 MapLibre 请求、context lost 后光场恢复 1 个 WebGL1 canvas、重试恢复单一 MapLibre canvas。
- **降级与错误恢复**：覆盖 `no-webgl2`、`load-error`、`init-error`、`style-error`、`context-lost`；fallback 显示静态几何预览、明确中文原因、canary「重试三维地球」按钮与 `webgl-status`；loading 阶段显示预览与「正在加载三维地球」；错误边界捕获动态块导入/渲染异常；根节点 `data-globe-state`、`data-globe-quality`、`data-globe-pixel-ratio`、`data-globe-pr-cap`、`data-globe-motion`、`data-globe-view`、`data-globe-center`、`data-globe-zoom`、`data-globe-graticule` 供可访问性与测试使用。
- **三档画质与帧预算**：`resolveGlobeQuality`：`saveData` / `deviceMemory ≤2` / `hardwareConcurrency ≤2` / 视口 `<600` → `lite`；粗指针 / `deviceMemory ≤4` / `hardwareConcurrency ≤4` / 视口 `<1024` → `balanced`；其余 `high`；DPR 上限 2 / 1.5 / 1.25；`lite` 关闭抗锯齿、`powerPreference: 'low-power'`、`maxTileCacheSize: 4`，其余 `high-performance`、缓存 12；`render` 事件在间隔 `<240ms` 时采样，16 帧均值 `>28ms` 触发单向降档（`high→balanced→lite`）并 `map.setPixelRatio`；页面隐藏或地球离开视口（threshold 0.01）时 `map.stop()` 并写 `data-globe-paused="true"`，恢复时 `triggerRepaint()`。
- **无障碍**：MapLibre canvas `role="region"` + 中文 `aria-label`；默认控件隐藏；自定义署名与「不含实时事件数据」说明可见；控制组/预设组带中文 `aria-label`，按钮 `aria-pressed`，触摸目标 ≥44px，`:focus-visible` 焦点环；状态行 `role="status" aria-live="polite"`；reduced-motion 下按钮过渡与相机动画全部即时；无 WebGL 2 时状态同步「WebGL 2 不可用」、控件禁用但重试可用。
- **性能审计（`docs/evidence/task-2.7/performance-audit.json`）**：Edge 159 headless、1440×900 DPR 1、16 核 / 16 GB、生产 preview、3 阶段 ×3 轮（静止 2.4s / 镜头与缩放交互 2.4s / 回落 1.8s）：
  - 静止 `idleBaseline`：rAF 中位 165.1 fps，P95/P99/max 6.2/6.3/6.4ms，>33ms / >50ms 帧 0/0，长任务 0，Task/Script 58.1/10.9ms，RecalcStyle/Layout 0/0，heap 15.77 MB；
  - 镜头与缩放 `interaction`：rAF 中位 165.0 fps，P95/P99/max 6.2/6.2/6.2ms，>33ms / >50ms 帧 0/0，长任务 0，Task/Script 541.2/302.5ms，RecalcStyle 28.94ms/302 次，Layout 6.46ms/41 次，heap 16.90 MB；
  - 回落 `settledIdle`：rAF 中位 165.3 fps，P95/P99/max 6.2/6.3/13.3ms，>33ms / >50ms 帧 0/0，长任务 0，Task/Script 44.5/8.4ms，RecalcStyle/Layout 0/0，heap 17.48 MB；
  - 资源：首屏 16 个同源资源 668,330 B transfer / 2,329,620 B decoded，10 个脚本 637,750 B transfer / 2,170,300 B decoded；地球 3 个懒加载资源共 469,862 B transfer（`AtlasGlobeCanvas-*.js` 313,874 B / decoded 1,127,735 B；worker 145,570 B / decoded 506,836 B；CSS 10,418 B / decoded 71,203 B）；TTFB 7.6ms、DCL 60.6ms、Load 68.3ms、FCP 868ms；页面高度 904px；
  - 无 WebGL 2：8 个脚本 178,306 B transfer / 535,729 B decoded（相比 live 节省 459,444 B JS transfer），0 MapLibre 请求，rootCanvasCount 0，光场 shader canvas 1，runtimeErrors 0；
  - DPR 2 画质对比：`high` 像素比 2、缓冲 996×996 = 992,016 px；注入 `hardwareConcurrency=2` 的 `lite` 像素比 1.25、缓冲 623×623 = 388,129 px（为 high 的 39.1%）；CSS 舞台保持 498×498。
- **真实浏览器截图（`docs/evidence/task-2.7/screenshots/`）**：`desktop-live.png`、`desktop-americas.png`、`desktop-fallback.png`、`desktop-globe.png`、`tablet-live.png`、`tablet-globe.png`、`mobile-live.png`、`mobile-globe.png`，拍摄时 0 console/page error；桌面 1440×900/DPR1 为 `high` 且 SceneDock 首屏可见，平板 768×1024 为 `balanced`，手机 390×844 为 `lite`；`desktop-fallback` 无重复文案，`tablet-globe` 与 `mobile-globe` 在隐藏固定移动底栏后重拍无遮挡。
- **样例板（`docs/evidence/task-2.7/atlas-globe-specimen.html` / `.png`）**：1600px 宽、11 个章节，包含桌面 live 实景、状态条、技术选型表、单上下文治理与流程、13 个 Token 色块与 4 个预设、交互/无障碍、三档画质与帧预算、DPR2 缓冲对比、性能统计表、美洲预设与 fallback 对照、三视口裁切、范围说明与页脚；`shoot_task27_specimen.cjs` 实测 `overflow: 0`、`clipped: []`、6 张拼板图片 0 破损、0 error，导出 `atlas-globe-specimen-board.png`（1600×5291，约 2.9 MB）。
- **文档与测试同步**：新增 `docs/design/ATLAS_GLOBE_PROTOTYPE.md`（v0.1.0，待用户验收，12 节）；`SCROLL_AND_MOTION_SYSTEM.md` 更新为「已完成」与 Task 2.7 交接；`DYNAMIC_BACKGROUND_AND_LIGHT_FIELD.md`、`DESIGN_TOKEN_SYSTEM.md`、`LIQUID_GLASS_MATERIAL.md`、`NAVIGATION_AND_COMPONENTS.md`、`VISUAL_REFERENCE_LIBRARY.md`、`REFERENCES.md`、`version-matrix.csv`、`README.md`、`PROJECT_GUIDE.md`（v0.3.7）、`AGENTS.md` 与本文件同步；新增 `atlasGlobe.test.tsx` 11 项、`e2e/atlas-globe.spec.ts` 21 条；更新 `design-tokens.test.ts`（25）、`lightField.test.tsx`（9）、`webgl.test.tsx`（5）、`shell.test.tsx`（10）、`e2e/light-field.spec.ts`（18）与 `e2e/shell.spec.ts` 文案断言。

### 23.3 增改文件

- **新增（代码/资产/测试）**：`frontend/src/features/atlas/atlasGlobeTypes.ts`；`frontend/src/features/atlas/globeQuality.ts`；`frontend/src/features/atlas/globeStyle.ts`；`frontend/src/features/atlas/AtlasGlobeCanvas.tsx`；`frontend/src/features/atlas/AtlasGlobe.tsx`；`frontend/src/features/atlas/AtlasGlobe.module.css`；`frontend/src/assets/atlas/natural-earth-land-110m.json`；`frontend/src/assets/atlas/README.md`；`frontend/src/tests/atlasGlobe.test.tsx`；`frontend/e2e/atlas-globe.spec.ts`；
- **修改（代码/样式/测试）**：`frontend/package.json`；`frontend/package-lock.json`；`frontend/tsconfig.json`；`frontend/src/styles/tokens.css`；`frontend/src/shared/hooks/useWebGLSupport.ts`；`frontend/src/shared/components/LightField.tsx`；`frontend/src/features/atlas/AtlasHomePage.tsx`、`AtlasHomePage.module.css`；`frontend/src/features/atlas/GlobePreview.tsx`、`GlobePreview.module.css`；`frontend/src/tests/webgl.test.tsx`、`shell.test.tsx`、`lightField.test.tsx`、`design-tokens.test.ts`；`frontend/e2e/light-field.spec.ts`、`shell.spec.ts`；
- **新增（规范/证据）**：`docs/design/ATLAS_GLOBE_PROTOTYPE.md`；`docs/evidence/task-2.7/atlas-globe-specimen.html`；`docs/evidence/task-2.7/atlas-globe-specimen-board.png`；`docs/evidence/task-2.7/performance-audit.json`；`docs/evidence/task-2.7/screenshots/` 8 张 PNG；
- **修改（规范/治理文档）**：`docs/design/SCROLL_AND_MOTION_SYSTEM.md`；`docs/design/DYNAMIC_BACKGROUND_AND_LIGHT_FIELD.md`；`docs/design/DESIGN_TOKEN_SYSTEM.md`；`docs/design/LIQUID_GLASS_MATERIAL.md`；`docs/design/NAVIGATION_AND_COMPONENTS.md`；`docs/design/VISUAL_REFERENCE_LIBRARY.md`；`docs/research/REFERENCES.md`；`docs/architecture/version-matrix.csv`；`README.md`；`PROJECT_GUIDE.md`；`AGENTS.md`；`docs/WORKLOG.md`；
- **未修改（受保护）**：`docs/product/mvp-acceptance-index.csv`、`docs/design/navigation-route-index.csv`、`docs/design/module-visual-baseline-index.csv`、`assets/references/visual-reference-index.csv`、`data/curation/film-tv-list.txt`、`docs/evidence/task-1.8/visual/*`；后端代码未改。

### 23.4 校验结果

- `tsc --noEmit`：0 error；`eslint .`：0 error；
- Vitest：**92/92 通过**（11 文件：`api` 3、`atlasGlobe` 11、`components` 10、`design-tokens` 25、`errorBoundary` 1、`lightField` 9、`motionSystem` 8、`routeManifest` 5、`search` 5、`shell` 10、`webgl` 5）；`atlasGlobe.test.tsx` 的 7 个纯函数与 4 个组件测试全部通过；
- Vite build：成功（入口 JS 146.55 kB / gzip 49.35 kB；`react-shell` 314.13 kB / gzip 98.78 kB；`AtlasGlobeCanvas` 1,127.73 kB / gzip 316.60 kB；懒加载 CSS 71.20 kB / gzip 10.24 kB；main CSS 69.17 kB / gzip 13.58 kB；worker 独立 chunk 506.84 kB）；仅 MapLibre 懒加载块 >500 kB 的 Vite 提示；
- Playwright 全量：**138 条，118 通过，20 跳过，0 失败**（`PW_CHANNEL=msedge`、`--workers=4`，约 1.8 分钟）；新增 `atlas-globe.spec.ts` 21 条（11 通过 / 10 跳过，跳过项为仅桌面测试在 tablet/mobile 跳过）；`light-field.spec.ts` 18 条（16 通过 / 2 跳过）；`shell.spec.ts` 与 `material.spec.ts`、`motion.spec.ts` 回归通过；运行结束后已 `git checkout -- docs/evidence/task-1.8/visual` 恢复受保护视觉证据；
- 真实浏览器探针：桌面 live 单 canvas、本地资源 0 外部请求、context lost 后 fallback 且重试恢复单 canvas、键盘/按钮切换 custom、滚轮不缩放只滚动页面、三视口档位 high/balanced/lite、reduced-motion 相机切换 <350ms 且单上下文、低端信号注入 lite，均 0 console/page error；
- 性能审计：3 阶段 ×3 轮，rAF 中位 165.1 / 165.0 / 165.3 fps，>33ms 帧 0/0/0，长任务 0/0/0；DPR2 降档缓冲为 high 39.1%；无 WebGL 2 节省 459,444 B JS transfer、0 MapLibre 请求；审计在最终构建上重跑，样例板数字已同步；
- Maven 后端回归（JDK 25，`mvn -B -ntp test`）：**6/6 通过**（后端未改动，仅回归确认）；
- 样例板复核：1600×5291 PNG，`overflow: 0`、`clipped: []`、6 张拼板图片 0 破损、0 error；实图检查桌面/平板/手机裁切、fallback 与美洲预设对照完整；
- 文档终检：UTF-8 无 BOM、LF、末尾换行、代码围栏成对、相对链接可解析、Markdown 无新增尾随空格（历史 README/AGENTS 硬换行除外）、`git diff --check` 通过。

### 23.5 已知问题

- 性能审计与真实截图仅在本机 Windows Edge 159 / Chromium headless（1440×900 DPR 1，另平板 768×1024、手机 390×844）完成，未覆盖 Safari、Firefox、真实 iOS/Android 触屏与集成显卡；单上下文、context lost、低端信号与 reduced-motion 依赖浏览器 API 模拟，真机走查留待 Task 2.9 / 9.5；
- 底图仅包含 Public Domain Natural Earth 1:110m 陆地与数学经纬网，不含国界、地名、城市点或实时事件；这是原型真实性边界，后续接真实瓦片/数据需补署名、缓存、降级与测试；
- `AtlasGlobeCanvas` 懒加载块 decoded 约 1.13MB / gzip 约 316.6kB，Vite 有 >500kB 提示；因只在 WebGL 2 可用时异步加载且不阻塞首屏，暂不拆包，后续新增图层/插件需重审资源预算；
- 运行时帧预算降档在当前桌面 3 阶段 0 帧 >33ms 下未真实触发，仅由单测覆盖；真机是否频繁降档与降档后热稳定性未验证；
- 1440×900 下首页高度 904px（首屏可见 SceneDock 与说明，仅余 4px 级滚动）；更矮桌面视口需轻微滚动查看底部说明；
- 全量 E2E 本机曾出现 `responsive.spec.ts` 48 路由走查在 4 workers 下 1 次超时、单跑通过（与 Task 2.6 R-30 同类资源竞争）；最终全量 138 条稳定通过，CI 固化仍留待 Task 3.8；E2E 运行后仍会重写 Task 1.8 受保护视觉截图，已恢复；
- `LightField` 在 `suspended` 与 `prefers-reduced-motion` 同时成立时优先标注 `reduced-motion`（仍静态、无 canvas），`data-light-field-reason` 语义从 `globe-active` 调整为无障碍理由优先，已同步单测与 E2E；无未决用户问题。

### 23.6 验收标准对照

| 验收关注点 | 状态 |
| --- | --- |
| 可交互三维地球与视觉品质 | 已交付：MapLibre GL JS 6.23.1 `globe` 投影、本地 Natural Earth 1:110m 陆地、19 条经纬网、9 色 Token 底图与高光/暗部叠加、圆形细框、图版标记与相机读出；真实 Edge 截图 8 张，桌面/平板/手机三视口档位生效；首屏可见 SceneDock |
| 交互与不劫持页面滚动 | 已交付：4 镜头预设、缩放 0.7–4.4、重置、经纬网开关、拖拽/双击/键盘，`custom` 视角状态；`scrollZoom: false`，E2E 验证滚轮只滚动页面不缩放地球；不自动旋转；reduced-motion 相机时长 0 |
| 单 WebGL 上下文 | 已交付：`detectWebGL2Support` 预检 + lazy 动态块；加载/live 光场静态让位；canvas 峰值始终 1；context lost 卸载 MapLibre 后光场恢复 1 个 WebGL1 canvas，重试恢复单一 MapLibre canvas；无 WebGL 2 零 MapLibre 请求 |
| 无 WebGL 2 等价降级 | 已交付：静态几何预览、明确中文原因、`webgl-status`「WebGL 2 不可用」、控件禁用但重试可用；无重复文案；`desktop-fallback.png` 与 E2E 覆盖 |
| 三档画质与帧预算降级 | 已交付：high/balanced/lite 判定、DPR 上限 2/1.5/1.25、16 帧均值 >28ms 单向降档、lite 关抗锯齿/低功耗/缓存 4、离屏与隐藏暂停；DPR2 对比缓冲为 high 39.1%；帧预算降档由单测覆盖 |
| Token 与约束门禁 | 已通过：新增 13 个 `--globe-map-*` Token（450→463）；TSX 无硬编码颜色/内联布局值；非 tokens CSS 无原始设计值；`design-tokens.test.ts` 25 项通过；无新增玻璃层、无新增 `.glassSurface` |
| 无障碍 | 已交付：canvas region/aria-label、按钮 `aria-pressed`、44px 目标、焦点环、`aria-live` 状态、reduced-motion 时长 0、fallback 键盘可达与重试；`lightField` 无障碍理由优先 |
| 性能 | 已交付：3 阶段 ×3 轮 rAF 中位 165.1/165.0/165.3 fps、>33ms 帧 0/0/0、长任务 0/0/0、Layout 0/0/0，资源与降级节省、DPR2 缓冲对比均在 JSON、规范与样例板如实记录 |
| 视觉证据与规范 | 已交付：`ATLAS_GLOBE_PROTOTYPE.md`、`atlas-globe-specimen.html`、`atlas-globe-specimen-board.png`（1600×5291）、8 张真实截图与 `performance-audit.json`；样例板 `overflow: 0`、`clipped: []`、0 破损、0 error |
| 不提前实现 Task 2.8 或业务功能 | 已遵守：未实现 MUSEUM 展馆、实时数据、外部瓦片、业务 API、数据库、认证；后端未改 |
| 回归与质量门禁 | 已通过：tsc/eslint 0、Vitest 92/92、Playwright 138 条（118 通过 / 20 跳过 / 0 失败）、Vite build 成功、Maven 6/6、文档终检通过 |
| 状态文档、提交推送与交付 | 状态文档已同步，提交并推送 `origin/main`；通过 `present_files` 交付规范文档、样例板 HTML 与性能 JSON，通过 `<RichMediaCard>` 交付样例板 PNG；等待用户验收 |

### 23.7 收尾确认

- **Task 2.7 状态**：**已完成**（交付时为待用户验收；用户 2026-12-23 回复「继续2.8，加油」验收通过）；
- **Git 同步**：Task 2.7 代码、样式、测试、规范、样例板、性能证据与治理状态文档提交并推送至 `origin/main`（提交信息：`feat(globe): complete task 2.7 atlas globe prototype`，详细哈希见 `git log`）；
- **验收结果**：用户 2026-12-23 回复「继续2.8，加油」验收通过；Task 2.8 已按该指令启动并交付，详见 §24；
- **后续**：Task 2.9 未开始，等待 Task 2.8 验收通过后再启动。

---

## 24. Task 2.8 MUSEUM 沉浸式展馆视觉原型（待用户验收）

### 24.1 任务概览

| 字段 | 内容 |
| --- | --- |
| 任务编号 | Task 2.8 |
| 任务名称 | MUSEUM 沉浸式展馆视觉原型 |
| 开始时间 | 2026-12-23（用户回复「继续2.8，加油」，同时视为 Task 2.7 验收通过） |
| 完成时间 | 2026-12-23 |
| 交付时状态 | **待用户验收**（AI 不自行标为已完成） |
| 建议提交信息 | `feat(museum): complete task 2.8 museum immersive prototype` |
| 范围边界 | 仅 MUSEUM 沉浸展馆视觉原型（M04 真实展览导览、M07 用户策展虚拟展馆与按需 Three/R3F 空间展厅）、30 个 MUSEUM Token 与四主题、样例板/规范/测试/性能证据与治理同步；不实现 Task 2.9 专项、不接入真实场馆/用户/上传或业务 API/数据库/认证；不改后端、路由清单与受保护索引；不新增玻璃层；不改 Task 1.8 受保护视觉证据 |

### 24.2 核心实现

- **M04 真实展览导览（`MuseumRealGuidePage`）**：3 章（入口 / 展厅 / 离场）× 2 张原创抽象 SVG 图版（R-01…R-06，7 种变体由 `MuseumArtPlate` 绘制，SVG 渐变 `useId` 隔离）；画廊 / 文字等价视图由 `?view=` 与 `?chapter=` 驱动并可刷新还原；每张图版含“结构样张 / 非真实馆藏”题注，详情字段保留作者与年代、材质与机构、来源与许可并显示「待 Task 6.1 接入真实数据」；全屏沉浸层（`real-immersive`）通过 `useImmersiveDialog` 实现焦点陷阱、Esc / 退出按钮同动作、锁定 body 滚动、退出后焦点归还「进入沉浸导览」；dialog 根节点聚焦时 ←/→ 切章，上下章按钮首尾禁用；舞台淡入 `--dur-medium`（300ms）。
- **M07 用户策展虚拟展馆 2D（`VirtualPavilionPage`）**：馆名「潮线之间」，声明 61 字符（≤65ch），常驻「用户策展 · 虚拟展馆」徽标与结构样张披露；五件原创作品（潮线 / 盐霜 / 沉积页 / 回声井 / 退潮之后）；作品 01 为 7:5 横向主样张（CSS grid `0.62fr / 1fr`），作品 02–05 四列并列；点击卡片打开 `virtual-work-detail`（说明、上传者、完整权利声明、上一件/下一件、空间入口），关闭后焦点归还 `[data-work-open="<id>"]`；文字视图为 `ol` 列表、不渲染图版、不依赖 WebGL/自动播放；`?work=` / `?theme=` / `?view=` 可分享；四主题 `ink-mineral`（默认）/ `plaster` / `clay` / `night` 白名单切换。
- **M07 按需 Three/R3F 空间展厅（`VirtualHall3D` + portal overlay）**：能力判定顺序 `(max-width: 899px)` → `prefers-reduced-motion` → `connection.saveData` → `detectWebGL2Support()`，任一阻断保持画廊、点击入口只显示原因、直链 `?view=space` 自动清理且 0 个 3D chunk；能力通过后点击「空间展厅」才动态导入 `VirtualHall3D`（Vite 产物 `VirtualHall3D-zXx7feuY.js`，decoded 948,454 B / gzip 约 250.51 kB）。空间通过 `createPortal` 挂到 `body`（`role="dialog"`、`aria-modal`、`data-testid="virtual-space-overlay"`），复用 `useImmersiveDialog`。静态展陈室 12 × 11.6 × 4.4 m：地板、四面墙、天花、踢脚线、顶灯长条、竖光条、中央长凳、入口引导线；五件 CanvasTexture + 画框 + 标签作品挂后墙左/中/右与左右侧墙；灯光为 ambient + hemisphere + 两 directional + spotLight + 选中 pointLight，颜色来自 `museumStagePalette` 读取的舞台 Token。相机 fov 55、固定眼高 1.65m，入口与五件作品共 6 个停靠点；位置 / 方向以 `1 - exp(-4.8 * dt)` 平滑；支持拖拽 yaw/pitch、方向键与 D-pad 水平移动 0.72m（边界 x ±4.8、z −2.6…5.7）、重置、编号热点（DOM 按钮由 `camera.project` 每帧投影，`aria-pressed`，44px）、自动巡游（默认关，约 4.8s 下一件，任一拖拽/方向键/D-pad/热点/手动下一件立即暂停）。`Canvas` 使用 `frameloop={documentHidden ? 'never' : 'always'}`、`dpr={[1, dprCap]}`、`alpha:false`，high / balanced / lite 画质档像素比上限 2 / 1.5 / 1、纹理 720×900 / 512×640 / 360×450；`onCreated` 挂 `webglcontextlost` 监听。
- **降级与恢复**：3D 懒加载 / 渲染异常由页面内 `MuseumSpaceBoundary` 捕获显示 `space-error-fallback`（重试 `boundaryKey++` / 返回画廊）；`webglcontextlost` 经 `preventDefault` 后卸载 3D、禁用自动巡游 / D-pad / 重置并显示 `space-context-lost-fallback`；Suspense 加载态为 `space-loading`；四条阻断路径均验证 0 canvas、0 3D chunk、0 水平溢出。
- **Token 与主题**：`tokens.css` 新增 30 个 MUSEUM Token（`--museum-stage-*` 18、`--museum-art-*` 7、`--museum-guide-*` 5），Token 总数 463 → **493**；四主题块覆盖默认值，4 主题 × 5 前景 × 3 表面逐项断言 ≥4.5:1（最低 4.61:1 石膏 muted on bg，陶土 4.70:1，墨绿 7.05:1，夜间 7.75:1）；主题只允许 `data-museum-theme` 白名单。
- **壳层与入口**：`routes.tsx` 懒加载注册 M04 / M07（不改 `ROUTE_MANIFEST` 48 条 P0 与 P2 404）；`MuseumOverviewPage` 第二行 footnote 添加两个结构样张链接（`museum-prototype-links`）；`MuseumSectionPage` 增加可选 `prototypeLink` 空态 CTA（`museum-prototype-cta`）；`ShellProvider` / `AppShell` / `WorldRail` / `ContextBar` / `MobileBars` 支持 focus mode，进入沉浸层隐藏 rail / context / mobile bars 并锁定壳层。
- **一处文案纠正**：`museumPrototypeData.ts` 中作品 02 详细说明改为「后墙中央」，作品 03 详细说明改为「后墙右侧」，与 `WORK_PLACEMENTS` 空间位置和作品 01 为画廊主样张的实现一致（不影响测试与截图）。

### 24.3 证据、性能与文档

- **专项规范**：`docs/design/MUSEUM_IMMERSIVE_PROTOTYPE.md`（v0.1.0，待用户验收，12 节）：范围、Token/四主题对比度、M04 章节与沉浸层、M07 2D 与作品、3D 空间/相机/热点/自动巡游、能力判定与降级、无障碍、性能审计、集成文件、20 张截图、自动化验证、已知限制。
- **样例板**：`docs/evidence/task-2.8/museum-immersive-specimen.html` 与 `museum-immersive-specimen-board.png`（1600×6397）；9 个章节：策略与流程、M04 实景、M07 2D、M07 3D、能力与降级矩阵、响应式、四主题色板与对比度、性能审计、测试与收口；引用 20 张正式截图且无重复；脚本 `shoot_task28_specimen.cjs` 实测 `overflow: 0`、`clipped: []`、图片 0 破损、0 console/page error，20 张图片自然尺寸加载。
- **正式截图（`docs/evidence/task-2.8/screenshots/`，20 张，Edge headless 生产 preview，0 error）**：`desktop-real-guide.png`、`desktop-real-immersive.png`、`desktop-real-immersive-text.png`；`desktop-virtual-gallery.png`、`desktop-virtual-gallery-full.png`（1440×2336）、`desktop-virtual-detail.png`、`desktop-virtual-text-plaster.png`、`desktop-virtual-space-entrance.png`、`desktop-virtual-space-work02.png`、`desktop-virtual-space-drag.png`、`desktop-virtual-space-plaster.png`；`desktop-virtual-blocked-webgl2.png`、`desktop-space-context-lost.png`、`desktop-space-chunk-error.png`；`tablet-real-guide.png`、`tablet-real-immersive.png`、`tablet-virtual-gallery.png`；`mobile-real-guide.png`、`mobile-real-immersive.png`、`mobile-virtual-gallery.png`。
- **性能审计（`docs/evidence/task-2.8/performance-audit.json`）**：Edge 159 headless、1440×900 DPR 1、16 核 / 16 GB、生产 preview、`17/17 checks = true`、`errors: []`：
  - M04 导览静止 1.8s：154.7 fps，mean 6.46ms / p95 6.2ms / max 88.2ms（页面稳定期 2 帧 >33ms、0 long task）；进入沉浸层 3.4ms（DOM 出现）；图版切换 5.7ms（DOM 提交，视觉过渡 CSS ≤300ms）；退出后焦点与滚动恢复；
  - M07 画廊静止 1.8s：165.3 fps，mean 6.06ms / p95 6.3ms；0 3D chunk、0 canvas；主题切换 7.5ms；
  - 进入空间展厅 451.5ms（含 chunk 下载与首帧，预算 5000ms）；空间入口 165.3 fps（p95 6.2ms）；拖拽+方向键 2.2s / 14 次交互 165.3 fps（p95 6.1ms、max 6.2ms）；操作后静止 165.1 fps（p95 6.3ms）；三阶段 0 >33ms、0 long task；
  - 3D chunk `VirtualHall3D-zXx7feuY.js`（审计构建；作品 02/03 文案修订后重建为 `VirtualHall3D-CivS4eMO.js`，体积不变）：transfer 248,663 B / encoded 248,363 B / decoded 948,454 B / Resource Timing 22.3ms；进入空间前资源 16 个 / transfer 18,233 B，进入后 20 个 / transfer 268,429 B；
  - DPR 2 高配 `high` 像素比 2（buffer 2076×1578 / 3,275,928 px），低端注入 `lite` 像素比 1（buffer 1038×789 / 818,982 px）；四类阻断 noWebGL2 / reducedMotionDirectUrl / saveData / mobile390 均 0 3D chunk、0 canvas、0 水平溢出、0 error；会话最大 canvas 数 1。
- **文档同步**：新增 `docs/design/MUSEUM_IMMERSIVE_PROTOTYPE.md`；更新 `PROJECT_GUIDE.md`（v0.3.8，Token 493、第 8.8 / 15 / 16 节）、`AGENTS.md`（Task 2.8 待验收与特别约束）、`docs/WORKLOG.md`（本文件 §1 / §2 / §3 / §9 / R-32 / §24）、`docs/design/DESIGN_TOKEN_SYSTEM.md`、`docs/architecture/VERSION_MATRIX.md` 与 `docs/architecture/version-matrix.csv`、`docs/design/VISUAL_REFERENCE_LIBRARY.md`、`docs/research/REFERENCES.md`、`README.md`；`ATLAS_GLOBE_PROTOTYPE.md` 保持 Task 2.7 边界并交接 Task 2.8 规范。

### 24.4 测试与验证

- **`tsc --noEmit`**：0 error；**`eslint .`**：0 error。
- **Vitest**：**12 文件 107/107 通过**。新增 `museumPrototype.test.tsx` 12 项（数据完整性、能力判定顺序短路与画质分档、M04 章节/图版/文字视图/沉浸层焦点/方向键/Esc/退出/URL 还原、M07 画廊/主题/详情/焦点归还/文字视图、能力阻断与 `?view=space` 清理、mock `VirtualHall3D` 的空间 overlay 控制/自动巡游/暂停/主题/上下文丢失禁用与重试）；`design-tokens.test.ts` 追加 3 项至 28 项（30 个 MUSEUM Token、四主题对比度、VirtualPavilionPage 懒加载/portal/不直引 three、VirtualHall3D frameloop 与 contextlost 监听）。
- **Playwright 全量**：**171 用例：136 通过 / 35 跳过 / 0 失败**（`PW_CHANNEL=msedge`、`--workers=4`，约 2.4 分钟）。新增 `museum-immersive.spec.ts` 11 项 × 3 项目：桌面 `10 passed / 1 skipped`，平板 + 手机 `8 passed / 14 skipped`；覆盖入口链接、M04 内联与沉浸层、M07 画廊/主题/详情/文字、按需 3D、拖拽/键盘/自动巡游/暂停、上下文丢失与 chunk 失败降级重试、移动端/减少动态/saveData/无 WebGL2 零 chunk。运行后已 `git checkout -- docs/evidence/task-1.8/visual` 恢复受保护截图。
- **Vite build**：成功；`VirtualHall3D-*.js` 948.45 kB（gzip 250.51 kB）与既有 `AtlasGlobeCanvas-*.js` 1,127.73 kB（gzip 316.60 kB）提示 >500 kB，均按需懒加载；首屏与画廊不加载。
- **Maven 后端回归**：JDK 25，`mvn -B -ntp test` **6/6 通过**；后端未改。
- **样例板校验**：1600×6397 PNG，`overflow: 0`、`clipped: []`、`brokenImages: 0`、`errors: []`、20 张图片且无重复。
- **约束门禁**：`design-tokens.test.ts` 全部通过（非 `tokens.css` 文件无原始颜色/间距/字号/圆角/时长/缓动与 TSX 内联布局值、所有 `var(--...)` 有定义）；Markdown UTF-8 无 BOM、LF、末尾换行、围栏成对与相对链接终检通过；受保护 CSV、影视名单与 Task 1.8 视觉证据未改。

### 24.5 文件清单

- **新增（代码）**：`frontend/src/features/museum/prototype/museumPrototypeData.ts`、`MuseumArtPlate.tsx`、`usePavilionSpace.ts`、`museumStagePalette.ts`、`useImmersiveDialog.ts`、`MuseumRealGuidePage.tsx` / `.module.css`、`VirtualPavilionPage.tsx` / `.module.css`、`VirtualHall3D.tsx` / `.module.css`、`museumArtTexture.ts`；`frontend/src/tests/museumPrototype.test.tsx`；`frontend/e2e/museum-immersive.spec.ts`。
- **新增（规范/证据）**：`docs/design/MUSEUM_IMMERSIVE_PROTOTYPE.md`；`docs/evidence/task-2.8/museum-immersive-specimen.html`；`docs/evidence/task-2.8/museum-immersive-specimen-board.png`；`docs/evidence/task-2.8/performance-audit.json`；`docs/evidence/task-2.8/screenshots/` 20 张 PNG。
- **修改（代码/依赖）**：`frontend/package.json`、`frontend/package-lock.json`（three 0.188.0 / @react-three/fiber 9.8.2 / @types/three 0.188.0）；`frontend/src/styles/tokens.css`（30 Token、四主题）；`frontend/src/app/routes.tsx`；`frontend/src/features/museum/MuseumOverviewPage.tsx`、`MuseumSectionPage.tsx`、`MuseumSections.tsx`；`frontend/src/app/{shellContext.ts,ShellProvider.tsx,AppShell.tsx,AppShell.module.css}` 与 `frontend/src/features/shell/{WorldRail.tsx,ContextBar.tsx,MobileBars.tsx}`；`frontend/src/tests/design-tokens.test.ts`。
- **修改（文档）**：`PROJECT_GUIDE.md`、`AGENTS.md`、`docs/WORKLOG.md`、`docs/design/DESIGN_TOKEN_SYSTEM.md`、`docs/architecture/VERSION_MATRIX.md`、`docs/architecture/version-matrix.csv`、`docs/design/VISUAL_REFERENCE_LIBRARY.md`、`docs/research/REFERENCES.md`、`README.md`、`docs/design/ATLAS_GLOBE_PROTOTYPE.md`（交接边界）、`docs/design/LIQUID_GLASS_MATERIAL.md`、`docs/design/DYNAMIC_BACKGROUND_AND_LIGHT_FIELD.md`、`docs/design/SCROLL_AND_MOTION_SYSTEM.md`、`docs/design/NAVIGATION_AND_COMPONENTS.md`、`docs/design/MODULE_VISUAL_BASELINE.md` 按需补充 Task 2.8 交接。
- **明确未改**：`backend/`；`docs/product/mvp-acceptance-index.csv`、`docs/design/navigation-route-index.csv`、`docs/design/module-visual-baseline-index.csv`、`assets/references/visual-reference-index.csv`、`data/curation/film-tv-list.txt`、`docs/evidence/task-1.8/visual/*`。

### 24.6 约束核对

| 约束 | 结果 |
| --- | --- |
| 不提前实现 Task 2.9 或业务功能 | 已遵守：未实现 Task 2.9 专项、真实场馆/用户/上传、业务 API/数据库/认证；后端未改 |
| 不新增玻璃层 | 已遵守：未新增 `.glassSurface` 或 `backdrop-filter`；沉浸层使用舞台 Token 与纸面/深墨底 |
| 单 WebGL 上下文 | 已遵守：M04/M07 画廊不创建 WebGL；M07 空间同一时刻 1 个 R3F canvas，退出 / context lost 后卸载为 0；ATLAS 地球与 MUSEUM 不同页同时持有上下文 |
| 阻断路径零 3D 请求 | 已遵守：移动端 / reduced-motion / saveData / 无 WebGL2 四条路径 0 个 `VirtualHall3D` 请求、0 canvas，保留画廊/文字等价视图 |
| 来源、权利与结构样张诚实 | 已遵守：所有页面/图版/作品标注结构样张，不指向真实馆藏；M04 字段待 Task 6.1 接入；M07 上传者与权利声明完整可见 |
| 无障碍与焦点契约 | 已遵守：焦点陷阱、Esc / 退出同动作、body 滚动锁定、关闭焦点归还、←/→ 章节切换、canvas `role="img"` + aria-label、44px 目标、reduced-motion 禁用动画与 3D |
| 受保护文件 | 未修改受保护 CSV、影视名单与 Task 1.8 视觉证据；E2E 后已恢复 `docs/evidence/task-1.8/visual` |
| 回归与质量门禁 | 已通过：tsc / eslint 0、Vitest 107/107、Playwright 136 通过 / 35 跳过 / 0 失败、Vite build 成功、Maven 6/6、样例板 0 error、性能 17/17 checks |
| 状态文档、提交推送与交付 | 状态文档已同步；提交并推送 `origin/main`；通过 `present_files` 交付规范、样例板 HTML、性能 JSON，通过 `<RichMediaCard>` 交付样例板 PNG；等待用户验收 |

### 24.7 收尾确认

- **Task 2.8 状态**：**待用户验收**（交付时为待用户验收；AI 不自行宣布完成）；
- **Git 同步**：Task 2.8 代码、样式、测试、规范、样例板、20 张截图、性能证据与治理状态文档提交并推送至 `origin/main`（提交信息：`feat(museum): complete task 2.8 museum immersive prototype`，详细哈希见 `git log`）；
- **验收结果**：等待用户检查并确认；用户验收通过后，才将 Task 2.8 更新为「已完成」并启动 Task 2.9；
- **后续**：Task 2.9 响应式与无障碍专项尚未开始，不提前实现。
