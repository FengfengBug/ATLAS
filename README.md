# ATLAS

> **A Living Atlas of Earth, Places & Culture.**  
> 一个以三维地球为入口，融合全球自然现象探索、城市探索、实体与虚拟艺术博物馆、影视文化展览以及历史文明叙事的交互式数字世界。

[![阶段](https://img.shields.io/badge/阶段-2%20视觉设计系统-6b7f6b)](#开发阶段)
[![状态](https://img.shields.io/badge/Task%202.8-%E5%BE%85%E7%94%A8%E6%88%B7%E9%AA%8C%E6%94%B6-b08a5e)](#当前项目状态)
[![License](https://img.shields.io/badge/许可-待确定-8a8f98)](#版权与数据说明)

---

## 当前项目状态

**ATLAS 目前处于项目初始化与产品定义阶段，已交付可运行的 Web 应用壳层与前后端初始工程骨架，尚未开发业务功能。** 截至 2026-12-23：

- 阶段一「产品定义与项目治理」已启动；
- **Task 1.1 项目目录初始化与开发基线建立** 已通过用户验收，状态为 **已完成**；
- **Task 1.2 优秀设计案例研究与视觉参考库建立** 已通过用户验收，状态为 **已完成**；
- **Task 1.3 产品信息架构与全局导航体系设计** 已通过用户验收，状态为 **已完成**；
- **Task 1.4 核心业务领域建模与模块边界确定** 已通过用户验收，状态为 **已完成**；
- **Task 1.5 外部数据来源、API 和版权合规研究** 已通过用户验收，状态为 **已完成**；
- **Task 1.6 MVP 范围与各模块验收标准确定** 已通过用户验收，状态为 **已完成**；
- **Task 1.7 关键技术架构方案与 ADR 文档制定** 已通过用户验收，状态为 **已完成**（12 篇 ADR 已接受）；
- **Task 1.8 Web 应用壳层与初始工程脚手架** 已通过用户验收，状态为 **已完成**；
- **Task 2.1 品牌视觉方向与设计基准确定** 已通过用户验收，状态为 **已完成**；
- **Task 2.2 色彩、字体、间距和材质设计 Token 建立** 已通过用户验收，状态为 **已完成**；
- **Task 2.3 导航、布局和基础交互组件设计** 已通过用户验收，状态为 **已完成**；
- **Task 2.4 Liquid Glass 材质和组件效果实现** 已通过用户验收，状态为 **已完成**；
- **Task 2.5 动态背景和光场交互原型** 已通过用户验收，状态为 **已完成**（用户 2026-12-23 回复「继续2.6」验收通过）；
- **Task 2.6 滚动、视差与动效编排** 已通过用户验收，状态为 **已完成**（用户 2026-12-23 回复「继续2.7」验收通过）；
- **Task 2.7 ATLAS 三维地球视觉原型** 已通过用户验收，状态为 **已完成**（用户 2026-12-23 回复「继续2.8，加油」验收通过）；
- **Task 2.8 MUSEUM 沉浸式展馆视觉原型** 已交付，状态为 **待用户验收**；
- 已建立项目目录、治理文档、影视名单模板、16 个设计案例研究、可检索视觉参考索引、原创研究归纳图、产品信息架构与 61 条导航路由索引、领域模型/模块边界文档与索引、24 个外部数据来源的合规研究与注册表，MVP 范围与 68 条验收标准（64 条 P0 + 4 条 P1），系统总体架构方案、32 项技术栈版本矩阵与 12 篇架构决策记录（ADR）；
- Task 1.8 已交付可运行的 React 19 + Vite 8 Web 应用壳层（48 条 P0 路由壳、桌面/平板/移动端导航、全局搜索浮层、独立管理后台壳层、错误边界、诚实空态与 WebGL 降级）与 Spring Boot 4.2.1 + Spring Modulith 2.2.0 后端骨架（仅 `/actuator/health`），并完成前端单元测试、后端测试、三视口 Playwright 端到端测试与视觉走查截图；
- Task 2.1 已确定「活态矿物图集（The Living Mineral Atlas）」品牌视觉方向与「经纬 × 地层 × 纸页」核心公式，交付品牌视觉方向主文档、情绪板专册、模块视觉基准文档与 14 行结构化索引、8 张原创情绪图及资产说明；
- Task 2.2 已建立 Design Token 系统并交付 `docs/design/DESIGN_TOKEN_SYSTEM.md` 规范与 Token 样例板（Task 2.8 后共 **493 个唯一 Token**）；修复 `--text-muted`（`#5f6a64`，4.99:1）与赭石小字（`--ochre-700 #855b2c`，5.28:1）对比度问题，补齐状态语义、数据可视化、深/浅色舞台、玻璃降级与排版/间距/圆角/阴影/动效 Token；全部现有 CSS/TSX 硬编码颜色、字号、间距、圆角、时长已迁移清零并新增 Design Token 自动化测试；
- Task 2.3 已交付 `docs/design/NAVIGATION_AND_COMPONENTS.md` 规范与组件样例板；落地可复用 `Button` / `ButtonLink` / `ButtonAnchor`、`IconButton`、`Kbd`、`ContextBreadcrumb`（>4 级折叠）、`ModuleTabs`（最多 5 项）、`SceneDock`、`PageFrame` 组件，旧 `.btn` 全局类清零；统一桌面/移动双层导航与移动返回入口；
- Task 2.4 已交付 `docs/design/LIQUID_GLASS_MATERIAL.md` 规范、材质样例板与性能审计 JSON；以 CSS `backdrop-filter` + 四层光学结构实现控制层玻璃材质，`--glass` 校准为 `0.82`，首页 `SceneDock` 切深色玻璃并使用指针高光 Hook `useGlassSpotlight`；任意视图可见模糊层 ≤2（搜索打开时仅 1 层、移动内容区不模糊）；浅/深玻璃可读性达到 WCAG 2.2 AA 并由单测复算，支持 `prefers-reduced-transparency`、`prefers-reduced-motion` 与不支持 `backdrop-filter` 三层降级；新增 `material.spec.ts` 15 条三视口 E2E 与 3 轮性能采样（0 长任务、0 掉帧）；
- Task 2.5 已交付 `docs/design/DYNAMIC_BACKGROUND_AND_LIGHT_FIELD.md` 规范、光场样例板与性能审计 JSON；以 WebGL1 单全屏 quad 片元 Shader 实现 ATLAS 首页沉浸舞台的柔和矿物光场，支持指针视差 / flare、滚动纵向相位与搜索输入脉冲；帧率封顶 30fps、后备缓冲 ≤360,000 像素、DPR ≤1.25，遥测仅写入白名单本地 CSS 变量；输出 clamp 到最坏 RGB 边界，遮罩下深色舞台全部文字仍达 WCAG 2.2 AA；支持 `no-webgl`、`prefers-reduced-motion`、`prefers-reduced-transparency`、`shader-error` 与 `context-lost` 五类静态降级，不新增玻璃层；新增 `light-field.spec.ts` 18 条三视口 E2E（6 条 ×3 项目）与 3 阶段 ×3 轮性能采样（Shader 实际绘制 27.5 / 27.5 / 29.1 draws·s⁻¹，长任务 0）；
- Task 2.6 已交付 `docs/design/SCROLL_AND_MOTION_SYSTEM.md` 规范、动效样例板与性能审计 JSON；采用原生滚动 + 单个应用级轻量运行时（不引入 Lenis/GSAP），`full`/`lite`/`reduced` 三档模式按 reduced-motion、粗指针与 900px 断点自动切换；滚动采用指数阻尼平滑减速、60fps 节流、无过冲并在收敛后停止 rAF，最多 12 个视差节点，不调用 `preventDefault`、不劫持搜索浮层/键盘/触控滚动；新增 12 个动效编排 Token（Task 2.6 时总数 450）、`[data-reveal]` 揭示与路由进入动画、ContextBar 底部滚动进度条及完整 reduced-motion 降级；新增 `motionSystem.test.tsx` 8 项单测与 `motion.spec.ts` 18 条三视口 E2E，性能审计 3 阶段 ×3 轮全程 0 掉帧、0 长任务，不新增玻璃层；
- Task 2.7 已交付 `docs/design/ATLAS_GLOBE_PROTOTYPE.md` 规范、地球样例板与性能审计 JSON；基于 MapLibre GL JS 6.23.1 的 `globe` 投影实现 ATLAS 首页可交互三维地球，离线消费本地 Natural Earth 1:110m 陆地（138,160 B / 127 features / Public Domain）与 19 条经纬网，不请求外部瓦片；新增 `AtlasGlobe` / `AtlasGlobeCanvas` / 档位与底图样式模块、13 个 `--globe-map-*` Token（Task 2.7 时总数 463）；支持 4 个镜头预设、缩放/重置/经纬网/拖拽/键盘、`high`/`balanced`/`lite` 三档画质（DPR 上限 2 / 1.5 / 1.25）、16 帧均值 >28ms 单向降档、离屏/隐藏暂停与无 WebGL 2 等价静态 fallback（零 MapLibre 请求）；单 WebGL 上下文与光场静态让位联动，context lost 可重试；新增 `atlasGlobe.test.tsx` 11 项与 `atlas-globe.spec.ts` 21 条三视口 E2E，性能审计 3 阶段 ×3 轮 0 帧 >33ms / 0 长任务，无 WebGL 2 节省 459,444 B JS transfer；不新增玻璃层；
- Task 2.8 已交付 `docs/design/MUSEUM_IMMERSIVE_PROTOTYPE.md` 规范、展馆样例板与性能审计 JSON；M04 真实展览导览原型含 3 章 × 2 原创抽象 SVG 图版（R-01…R-06，`<defs>` 渐变 `useId` 隔离）、画廊/文字等价视图、`?chapter`/`?view` 可分享状态与 `real-immersive` 全屏沉浸层（焦点陷阱、Esc/退出同动作、body 滚动锁定、焦点归还、←/→ 切章）；M07 用户策展虚拟展馆「潮线之间」含 5 件原创图版、7:5 主样张与四列次作、详情与完整权利声明、文字视图、四主题（`ink-mineral`/`plaster`/`clay`/`night`）与按需 Three 0.188.0 + R3F 9.8.2 空间展厅（能力判定 `mobile ≤899px → reduced-motion → saveData → WebGL2`，阻断零 3D chunk；12 × 11.6 × 4.4 m 展陈室、5 件挂画与投影热点、拖拽/方向键/自动巡游开关、三档画质 DPR 2/1.5/1、`frameloop` 隐藏停帧、context lost / chunk 失败降级重试、portal overlay 复用焦点契约）；新增 30 个 `--museum-*` Token（总数 **493**，四主题最低对比度 4.61:1）；Vitest 107/107、Playwright 171 条（136 通过 / 35 跳过 / 0 失败）、性能 17/17 checks；不新增玻璃层；
- **仍不包含**数据库、认证/权限、对象存储、外部数据接入、业务 API、真实内容数据或 Docker/Compose 环境；所有内容页保持诚实空态，不渲染虚构数据；
- 后续任务将在用户逐项验收后按顺序推进。

---

## 项目愿景

ATLAS 不是传统数据管理后台，也不是单纯的 3D 展示网站，而是围绕两个统一维度构建的交互式数字世界：

- **地理空间维度**：地球 → 国家或地区 → 城市 → 街区 → 建筑或场所 → 展览空间；
- **时间维度**：当前实时数据 → 历史数据 → 历史事件 → 文明发展与时间演变。

用户不只是浏览数据，而是可以探索、发现、收藏、创作和分享。所有模块共享地理位置、时间范围、用户账户、搜索、收藏及内容资源，是同一个数字世界中的不同探索层。

---

## 核心功能模块（规划）

| 模块 | 定位 | 当前状态 |
| --- | --- | --- |
| **ATLAS** | 全球三维地球与自然现象探索入口：地球交互、搜索定位、气象/地震图层、时间轴回放、收藏与提醒 | 规划中，尚未开发 |
| **ROAM** | 城市探索与文化漫游：城市地图、街区与 POI、地点详情、漫游路线、探索笔记与分享 | 规划中，尚未开发 |
| **MUSEUM** | 真实场馆目录 + 用户创建的数字展馆 + 影视展馆 + 音乐展馆 Coming Soon 入口 | 规划中，尚未开发 |
| **CHRONICLE** | 历史与文明探索：时间轴、历史人物与事件、古代文明分布、历史地图与时间轴联动 | 规划中，尚未开发 |
| **NEXUS** | 数字孪生与智能建筑 | 未来扩展方向，暂不开发 |

### 关键产品原则

- **真实与演示严格区分**：真实实时数据、延迟数据、历史数据与 Demo 模拟数据必须明确标识，禁止伪装实时数据；
- **版权可追溯**：影视作品仅展示用户在 `data/curation/film-tv-list.txt` 中明确填写的作品；图片与数据来源、许可、署名必须记录；无法确认授权时使用占位素材；
- **高级视觉体验**：强调空间感、编辑设计、有机动效、Liquid Glass 材质与有意义的交互，拒绝后台模板与廉价霓虹科技风；
- **模块化单体架构**：Java 主体后端，清晰业务边界，按实际需求演进，不提前堆叠微服务或中间件。

---

## 技术栈概览（Task 1.7 已定基线；Task 1.8 已锁定骨架版本）

> 完整兼容性、官方来源、回退方案与锁定任务见 [`docs/architecture/VERSION_MATRIX.md`](docs/architecture/VERSION_MATRIX.md)。Task 1.8 已在 `frontend/` 与 `backend/` 落地初始骨架并实际构建测试；MapLibre GL JS 6.23.1 已在 Task 2.7 安装并验证，three 0.188.0 + @react-three/fiber 9.8.2 已在 Task 2.8 安装并验证；Spring Security、JPA、Flyway 等业务阶段依赖尚未安装，将在 Task 3.1 / 3.3 / 3.5 / 3.7 等任务中按架构锁定。

| 层面 | 选定基线 | 当前实际状态 |
| --- | --- | --- |
| 前端 | Node 24 LTS、React 19.3、TypeScript 6.0、Vite 8.4、React Router 8.5、TanStack Query 5.108、MapLibre GL JS 6.23、three 0.188 + @react-three/fiber 9.8（仅非地理沉浸场景）、Motion 15、CSS Variables / CSS Modules；GSAP/Lenis 仅在确有复杂叙事需求时引入 | 已落地 React 19.3.1、TypeScript 6.0.3、Vite 8.4.5、React Router 8.5.5、TanStack Query 5.108.9、Motion 15.0.3、Vitest 5.1.2、Playwright 1.66.1；Task 2.7 已安装 MapLibre GL JS 6.23.1；Task 2.8 已安装 three 0.188.0、@react-three/fiber 9.8.2、@types/three 0.188.0（仅 MUSEUM 空间展厅按需懒加载） |
| 后端 | JDK 25 LTS、Spring Boot 4.2.1、Spring Modulith 2.2.0、Spring Security 7 / Session JDBC、JPA + Hibernate Spatial 7、JdbcClient、Spring MVC、Maven 3.9.9 Wrapper、springdoc-openapi 3.3.0（OpenAPI 3.1 / RFC 9457） | 已落地 JDK 25、Spring Boot 4.2.1、Spring Modulith 2.2.0、Spring MVC、Actuator 与 Maven Wrapper 3.3.4；仅 `/actuator/health`，其余待后续任务 |
| 数据与基础设施 | PostgreSQL 18.7 + PostGIS 3.7.0 + pg_trgm、Flyway、RustFS 1.x（S3 兼容对象存储，替代 MinIO OSS）、Caffeine（进程内缓存）；Docker / Docker Compose 为本地运行前置（当前开发机尚未安装，用户已授权后续按需安装）；MVP 不引入 Redis / 消息队列 / Elasticsearch / Nginx | 尚未安装或接入；Task 3.5 / 3.7 处理 |
| 架构 | 模块化单体（Modular Monolith）+ 外层 `app` 组合根；11 个业务/支撑模块 + `shared`；Spring Modulith + ArchUnit 强制边界；同源托管 React SPA | 已建立 `app`、`shared` 与 11 个模块的 `api`/`internal` 包骨架，Modulith 结构测试通过；尚无跨模块依赖边与业务实现 |

---

## 快速运行（Task 1.8 壳层）

前置工具：JDK 25（本机 `D:\Tools\Java\jdk-25.0.5.1+2`）与 Node 24（本机 `C:\nvm4w\nodejs`）；更详细说明见 [`backend/README.md`](backend/README.md)。

```powershell
# 1) 启动后端骨架（端口 8080，仅 /actuator/health）
cd backend
$env:JAVA_HOME = 'D:\Tools\Java\jdk-25.0.5.1+2'
$env:Path = "$env:JAVA_HOME\bin;$env:Path"
mvn test
mvn -DskipTests package
java -jar target\atlas-backend-0.1.0-SNAPSHOT.jar

# 2) 另开终端启动前端开发服务器（端口 5173，代理 /api 与 /actuator 到 8080）
cd frontend
$env:Path = "C:\nvm4w\nodejs;$env:Path"
npm install
npm run dev
```

- 浏览器访问 <http://127.0.0.1:5173/>：根路径即 ATLAS 地球画布壳层；
- 访问 <http://127.0.0.1:5173/about>：查看前端通过代理探测后端骨架的在线/离线状态；
- 前端校验：`npm run typecheck`、`npm run lint`、`npm run test`（Vitest，107 项，含 28 项 Design Token、9 项光场测试、11 项三维地球测试、12 项博物馆沉浸原型测试、10 项导航/组件测试、8 项动效系统测试）、`npm run build`；
- 端到端与三视口视觉走查：`npm run test:e2e`（Playwright，3 视口共 171 条：含 `material.spec.ts` 15 条、`light-field.spec.ts` 18 条、`motion.spec.ts` 18 条、`atlas-globe.spec.ts` 21 条与 `museum-immersive.spec.ts` 33 条；35 条仅桌面精细指针/非移动/WebGL 能力测试在平板/移动跳过；默认使用 Chromium，可先执行 `npx playwright install chromium`；本机已验证可用 `PW_CHANNEL=msedge` 复用已安装 Edge；建议本机使用 `--workers=4` 避免高并发 teardown 偶发超时；全量 E2E 后如改动受保护截图，执行 `git checkout -- docs/evidence/task-1.8/visual` 恢复）；
- 视觉走查截图与记录：`docs/evidence/task-1.8/VISUAL_WALKTHROUGH.md`。

> 当前壳层没有业务数据、认证、数据库或外部数据接入；`/me`、`/studio`、`/admin` 只展示权限边界与空态，音乐展馆保持 Coming Soon，所有页面均不伪造内容或数据。

---

## 项目目录说明

```text
ATLAS/
├── AGENTS.md                    # 所有未来 AI 的入口规则与协作约束
├── README.md                    # 项目概览与当前状态（本文件）
├── PROJECT_GUIDE.md             # 项目开发说明书与完整任务清单（长期事实来源）
├── .gitignore                   # Git 忽略规则
├── .editorconfig                # 跨编辑器编码与格式规范
│
├── frontend/                    # React 19 + Vite 8 Web 应用壳层（Task 1.8 初始骨架）
│   ├── src/                     # 路由清单、壳层导航、搜索浮层、世界页面壳与测试
│   ├── e2e/                     # Playwright 三视口端到端与视觉走查
│   └── package.json             # 锁定依赖与 typecheck/lint/test/build/test:e2e 脚本
├── backend/                     # Spring Boot 4.2.1 + Modulith 2.2.0 初始骨架（Task 1.8）
│   ├── src/main/java/com/atlas/ # app、shared、11 个模块 api/internal 包骨架
│   ├── src/test/java/com/atlas/ # 上下文、Modulith 结构、Actuator 健康测试
│   └── mvnw / mvnw.cmd          # Maven Wrapper 3.3.4（Maven 3.9.9）
├── infra/                       # 部署、容器、数据库与环境配置（待阶段三）
│
├── data/
│   └── curation/
│       └── film-tv-list.txt     # 用户人工填写的影视展馆名单（初始为空）
│
├── assets/
│   ├── references/              # 视觉参考索引、来源说明与原创研究归纳图（不打包第三方截图）
│   ├── brand/                   # Task 2.1 原创品牌情绪图与资产说明（AI 辅助原创视觉示意）
│   └── licensed/                # 已核实许可、可追踪来源的授权素材
│
└── docs/
    ├── WORKLOG.md               # 开发日志、环境记录与跨 AI 交接信息
    ├── evidence/                # 任务证据（Task 1.8 三视口视觉走查截图、拼图与 live 联通截图；Task 2.2 Token 样例板；Task 2.3 组件样例板；Task 2.4 材质样例板与性能审计；Task 2.5 光场样例板与性能审计；Task 2.6 动效样例板与性能审计；Task 2.7 地球样例板、实拍截图与性能审计；Task 2.8 展馆样例板、20 张实拍截图与性能审计）
    ├── design/                  # 设计文档：Task 1.2 参考库、Task 1.3 信息架构、Task 2.1 品牌视觉方向/情绪板/模块视觉基准、Task 2.2 Design Token 系统、Task 2.3 导航/布局/基础组件规范、Task 2.4 Liquid Glass 材质规范、Task 2.5 动态背景与光场规范、Task 2.6 滚动与动效系统规范、Task 2.7 三维地球视觉与交互原型规范、Task 2.8 MUSEUM 沉浸式展馆视觉原型规范
    ├── architecture/            # 领域模型、模块边界、系统总体架构、版本矩阵（Task 1.4 / 1.7）
    │   ├── SYSTEM_ARCHITECTURE.md  # Task 1.7 系统总体架构方案
    │   ├── VERSION_MATRIX.md       # Task 1.7 技术栈版本矩阵
    │   └── version-matrix.csv      # 32 项版本/排除项结构化索引
    ├── product/                 # MVP 范围、优先级与验收标准（Task 1.6）
    │   ├── MVP_SCOPE_AND_ACCEPTANCE.md  # MVP 边界、优先级、种子下限与验收门禁
    │   └── mvp-acceptance-index.csv     # 68 条验收项索引（64 P0 + 4 P1）
    ├── decisions/               # 架构决策记录（Task 1.7：ADR-0001–ADR-0012 与索引 README）
    └── research/
        ├── DATA_SOURCES_AND_COMPLIANCE.md  # Task 1.5 外部数据来源、API 与版权合规研究总纲
        ├── data-source-registry.csv        # Task 1.5 24 个来源的结构化注册表
        └── REFERENCES.md                   # 官方技术文档与初始研究参考索引
```

---

## 开发阶段

项目按以下十个阶段推进，每个阶段拆分为独立子任务，逐项执行并由用户验收：

1. **阶段一：产品定义与项目治理**（已完成，Task 1.1–1.8）
2. **阶段二：视觉设计系统**（当前阶段，Task 2.8 待用户验收）
3. **阶段三：工程基础设施**
4. **阶段四：ATLAS 全球探索核心模块**
5. **阶段五：ROAM 城市探索模块**
6. **阶段六：MUSEUM 数字艺术博物馆模块**
7. **阶段七：CHRONICLE 历史文明模块**
8. **阶段八：用户系统与社区**
9. **阶段九：数据、性能与完整性**
10. **阶段十：未来扩展（暂不执行：NEXUS 数字孪生与智能建筑、音乐展馆正式开放）**

完整任务清单见 [`PROJECT_GUIDE.md`](PROJECT_GUIDE.md) 第 15 节。

---

## 文档导航

- [`PROJECT_GUIDE.md`](PROJECT_GUIDE.md)：产品定位、模块说明、UI/UX 规范、技术基线、数据与版权、工程守则、任务清单；
- [`AGENTS.md`](AGENTS.md)：AI 协作入口规则、阅读顺序、验收制度；
- [`docs/WORKLOG.md`](docs/WORKLOG.md)：当前进度、环境检查结果、风险与交接信息；
- [`docs/evidence/task-1.8/VISUAL_WALKTHROUGH.md`](docs/evidence/task-1.8/VISUAL_WALKTHROUGH.md)：Task 1.8 三视口视觉走查记录与截图清单；
- [`backend/README.md`](backend/README.md)：后端初始骨架说明、Maven Wrapper 与健康检查运行方式；
- [`docs/design/BRAND_VISUAL_DIRECTION.md`](docs/design/BRAND_VISUAL_DIRECTION.md)：Task 2.1 品牌视觉方向、三套方向比较与设计基准；
- [`docs/design/MOODBOARD.md`](docs/design/MOODBOARD.md)：Task 2.1 情绪板专册（8 张原创情绪图与视觉 DNA）；
- [`docs/design/MODULE_VISUAL_BASELINE.md`](docs/design/MODULE_VISUAL_BASELINE.md)：Task 2.1 逐模块视觉基准与跨模块一致性规则；
- [`docs/design/module-visual-baseline-index.csv`](docs/design/module-visual-baseline-index.csv)：14 行模块视觉基准结构化索引；
- [`docs/design/DESIGN_TOKEN_SYSTEM.md`](docs/design/DESIGN_TOKEN_SYSTEM.md)：Task 2.2 Design Token 系统规范（分层、色板、状态、排版、间距、材质、对比度与迁移记录）；
- [`docs/evidence/task-2.2/token-specimen-board.png`](docs/evidence/task-2.2/token-specimen-board.png)：Task 2.2 Token 样例板预览图（由 `token-specimen.html` 真实消费 `tokens.css` 渲染）；
- [`docs/design/NAVIGATION_AND_COMPONENTS.md`](docs/design/NAVIGATION_AND_COMPONENTS.md)：Task 2.3 导航、布局框架与基础交互组件规范（导航五层、断点、状态矩阵、无障碍与实现对照）；
- [`docs/evidence/task-2.3/component-specimen-board.png`](docs/evidence/task-2.3/component-specimen-board.png)：Task 2.3 导航与基础组件样例板预览图（由 `component-specimen.html` 消费 `tokens.css` 渲染）；
- [`docs/design/LIQUID_GLASS_MATERIAL.md`](docs/design/LIQUID_GLASS_MATERIAL.md)：Task 2.4 Liquid Glass 材质规范（技术选型、Token、可读性、层级预算、降级、性能与实现清单）；
- [`docs/evidence/task-2.4/material-specimen-board.png`](docs/evidence/task-2.4/material-specimen-board.png)：Task 2.4 材质样例板预览图（由 `material-specimen.html` 真实消费 `tokens.css` 与 `global.css` 渲染）；
- [`docs/evidence/task-2.4/performance-audit.json`](docs/evidence/task-2.4/performance-audit.json)：Task 2.4 性能审计原始数据（3 轮静止/指针交互采样）；
- [`docs/design/DYNAMIC_BACKGROUND_AND_LIGHT_FIELD.md`](docs/design/DYNAMIC_BACKGROUND_AND_LIGHT_FIELD.md)：Task 2.5 动态背景与光场交互原型规范（Shader 结构、Token、最坏可读性、信号契约、降级、性能与实现清单）；
- [`docs/evidence/task-2.5/light-field-specimen-board.png`](docs/evidence/task-2.5/light-field-specimen-board.png)：Task 2.5 光场样例板预览图（由 `light-field-specimen.html` 实时渲染同一 Shader 与 Token 生成，1600×2580）；
- [`docs/evidence/task-2.5/performance-audit.json`](docs/evidence/task-2.5/performance-audit.json)：Task 2.5 性能审计原始数据（3 阶段 ×3 轮：静止 / 指针 / 搜索输入）；
- [`docs/design/SCROLL_AND_MOTION_SYSTEM.md`](docs/design/SCROLL_AND_MOTION_SYSTEM.md)：Task 2.6 滚动、视差与动效编排规范（技术选型、12 个动效 Token、三档模式、阻尼公式、Reveal/Route/Parallax 契约、无障碍、性能与实测）；
- [`docs/evidence/task-2.6/motion-specimen-board.png`](docs/evidence/task-2.6/motion-specimen-board.png)：Task 2.6 滚轮与动效样例板预览图（由 `motion-specimen.html` 消费真实 `tokens.css` / `global.css` / `motion.css` 生成，1600×2892）；
- [`docs/evidence/task-2.6/performance-audit.json`](docs/evidence/task-2.6/performance-audit.json)：Task 2.6 性能审计原始数据（3 阶段 ×3 轮：静止 / 滚动交互 / 收敛后静止）；
- [`docs/design/ATLAS_GLOBE_PROTOTYPE.md`](docs/design/ATLAS_GLOBE_PROTOTYPE.md)：Task 2.7 三维地球视觉与交互原型规范（MapLibre 6.23.1 路线、13 个地球 Token、单 WebGL 上下文、镜头与交互、三档画质与帧预算、降级、无障碍、性能与实现清单）；
- [`docs/evidence/task-2.7/atlas-globe-specimen-board.png`](docs/evidence/task-2.7/atlas-globe-specimen-board.png)：Task 2.7 地球样例板预览图（由 `atlas-globe-specimen.html` 引用真实预览截图与 Token 生成，1600×5291）；
- [`docs/evidence/task-2.7/performance-audit.json`](docs/evidence/task-2.7/performance-audit.json)：Task 2.7 性能审计原始数据（3 阶段 ×3 轮：静止 / 镜头与缩放交互 / 收敛后静止，含 DPR 2 与无 WebGL 2 降级对比）；
- [`docs/design/MUSEUM_IMMERSIVE_PROTOTYPE.md`](docs/design/MUSEUM_IMMERSIVE_PROTOTYPE.md)：Task 2.8 MUSEUM 沉浸式展馆视觉原型规范（M04 真实导览 3 章 × 2 图版与沉浸层、M07 虚拟展馆 5 件作品与四主题、按需 Three/R3F 空间展厅、能力判定与降级、30 个 MUSEUM Token、无障碍与性能实测）；
- [`docs/evidence/task-2.8/museum-immersive-specimen-board.png`](docs/evidence/task-2.8/museum-immersive-specimen-board.png)：Task 2.8 展馆样例板预览图（由 `museum-immersive-specimen.html` 引用 20 张正式截图与性能/测试数据生成，1600×6397）；
- [`docs/evidence/task-2.8/performance-audit.json`](docs/evidence/task-2.8/performance-audit.json)：Task 2.8 性能审计原始数据（M04 导览/沉浸层/图版切换、M07 画廊/主题/3D 空间入口/拖拽/收敛、DPR 2 与 `lite` 缓冲、3D chunk 传输与四类阻断/降级检查，17/17 checks）；
- [`assets/brand/README.md`](assets/brand/README.md)：Task 2.1 原创品牌情绪图资产登记与使用边界；
- [`docs/design/VISUAL_REFERENCE_LIBRARY.md`](docs/design/VISUAL_REFERENCE_LIBRARY.md)：Task 1.2 视觉参考库总纲、16 案例矩阵、跨案例设计模式与模块启发；
- [`docs/design/reference-cases/`](docs/design/reference-cases/)：按主题分类的 16 个详细案例卡片；
- [`docs/design/INFORMATION_ARCHITECTURE.md`](docs/design/INFORMATION_ARCHITECTURE.md)：Task 1.3 产品信息架构、五层导航模型、跨模块上下文矩阵与页面原型；
- [`docs/design/navigation-route-index.csv`](docs/design/navigation-route-index.csv)：61 条受控导航路由索引（页面原型、权限、URL 状态与归属任务）；
- [`docs/architecture/DOMAIN_MODEL.md`](docs/architecture/DOMAIN_MODEL.md)：Task 1.4 限界上下文、领域对象、通用语言、跨上下文引用与领域事件；
- [`docs/architecture/MODULE_BOUNDARIES.md`](docs/architecture/MODULE_BOUNDARIES.md)：Task 1.4 模块职责、公开接口、数据所有权、依赖规则与跨模块协作；
- [`docs/architecture/domain-model-index.csv`](docs/architecture/domain-model-index.csv)：36 个聚合/投影对象的结构化索引；
- [`docs/architecture/module-dependency-index.csv`](docs/architecture/module-dependency-index.csv)：39 条允许模块依赖边及只读/治理范围（已通过无环校验）；
- [`docs/architecture/SYSTEM_ARCHITECTURE.md`](docs/architecture/SYSTEM_ARCHITECTURE.md)：Task 1.7 系统总体架构（上下文/容器、模块包结构、数据、认证、API、外部数据、搜索/收藏、媒体、前端降级、部署与测试）；
- [`docs/architecture/VERSION_MATRIX.md`](docs/architecture/VERSION_MATRIX.md)：Task 1.7 技术栈版本矩阵（兼容性、环境差距与锁定规则）；
- [`docs/architecture/version-matrix.csv`](docs/architecture/version-matrix.csv)：32 项组件/标准/排除项的结构化版本索引；
- [`docs/decisions/README.md`](docs/decisions/README.md)：Task 1.7 ADR 索引与治理规则（含 ADR-0001–ADR-0012 链接）；
- [`assets/references/README.md`](assets/references/README.md)：参考素材库版权与维护规则、结构化索引与原创视觉归纳图说明；
- [`docs/research/DATA_SOURCES_AND_COMPLIANCE.md`](docs/research/DATA_SOURCES_AND_COMPLIANCE.md)：Task 1.5 外部数据来源、API/许可/署名/配额评估与分模块合规结论；
- [`docs/research/data-source-registry.csv`](docs/research/data-source-registry.csv)：24 个候选来源 × 21 字段的结构化注册表（含采用/条件/拒绝结论）；
- [`docs/research/REFERENCES.md`](docs/research/REFERENCES.md)：官方技术文档与初始研究参考索引；
- [`docs/product/MVP_SCOPE_AND_ACCEPTANCE.md`](docs/product/MVP_SCOPE_AND_ACCEPTANCE.md)：Task 1.6 MVP 范围、优先级、路由启用范围、种子内容下限、质量门禁与验收规则；
- [`docs/product/mvp-acceptance-index.csv`](docs/product/mvp-acceptance-index.csv)：68 条结构化验收项（64 条 P0 + 4 条 P1）；
- [`data/curation/film-tv-list.txt`](data/curation/film-tv-list.txt)：影视展馆名单模板（请由用户手动填写）。

---

## 版权与数据说明

- 本项目目前尚未接入任何外部业务数据、实时事件、影视元数据或未授权图片资源；Task 2.7 原型仅随包使用 Public Domain 的 Natural Earth 1:110m 陆地轮廓作离线视觉基线（见 `frontend/src/assets/atlas/README.md`）；Task 2.8 的 6 张导览图版与 5 件虚拟展馆作品均为本仓库内原创 SVG / CanvasTexture 结构样张，不代表真实馆藏、场馆或用户上传内容；
- 未来接入的所有数据与媒体资源必须记录来源、作者/版权方、许可或服务条款及署名信息；
- 所有 API 密钥与敏感配置只通过环境变量或安全配置提供，不提交到仓库；
- 项目代码许可协议尚未确定，将在后续治理任务中明确。

---

## 仓库

GitHub：<https://github.com/FengfengBug/ATLAS>

> 当前仓库包含 Task 1.1 项目治理基线、Task 1.2 设计研究基线、Task 1.3 信息架构基线、Task 1.4 领域模型/模块边界基线、Task 1.5 外部数据来源与版权合规研究基线、Task 1.6 MVP 范围与验收标准、Task 1.7 系统架构方案/版本矩阵/12 篇 ADR、Task 1.8 Web 应用壳层与前后端初始工程骨架（已通过验收），以及 Task 2.1 品牌视觉方向、情绪板与模块视觉基准（已完成）、Task 2.2 Design Token 系统与 CSS Token 迁移（已完成）、Task 2.3 导航/布局/基础交互组件规范与共享组件实现（已完成）、Task 2.4 Liquid Glass 材质与组件效果（已完成）、Task 2.5 动态背景与光场交互原型（已完成）、Task 2.6 滚动、视差与动效编排（已完成）、Task 2.7 ATLAS 三维地球视觉原型（已完成）、Task 2.8 MUSEUM 沉浸式展馆视觉原型（待用户验收）。项目正在按任务清单逐步构建，所有未完成模块均未对外宣称可用。
