# ATLAS

> **A Living Atlas of Earth, Places & Culture.**  
> 一个以三维地球为入口，融合全球自然现象探索、城市探索、实体与虚拟艺术博物馆、影视文化展览以及历史文明叙事的交互式数字世界。

[![阶段](https://img.shields.io/badge/阶段-1%20产品定义与项目治理-6b7f6b)](#开发阶段)
[![状态](https://img.shields.io/badge/Task%201.6-待用户验收-b08a5e)](#当前项目状态)
[![License](https://img.shields.io/badge/许可-待确定-8a8f98)](#版权与数据说明)

---

## 当前项目状态

**ATLAS 目前处于项目初始化与产品定义阶段，尚未开发完成。** 截至 2026-12-22：

- 阶段一「产品定义与项目治理」已启动；
- **Task 1.1 项目目录初始化与开发基线建立** 已通过用户验收，状态为 **已完成**；
- **Task 1.2 优秀设计案例研究与视觉参考库建立** 已通过用户验收，状态为 **已完成**；
- **Task 1.3 产品信息架构与全局导航体系设计** 已通过用户验收，状态为 **已完成**；
- **Task 1.4 核心业务领域建模与模块边界确定** 已通过用户验收，状态为 **已完成**；
- **Task 1.5 外部数据来源、API 和版权合规研究** 已通过用户验收，状态为 **已完成**；
- **Task 1.6 MVP 范围与各模块验收标准确定** 已交付，状态为 **待用户验收**；
- 已建立项目目录、治理文档、影视名单模板、16 个设计案例研究、可检索视觉参考索引、原创研究归纳图、产品信息架构与 61 条导航路由索引、领域模型/模块边界文档与索引、24 个外部数据来源的合规研究与注册表，以及 MVP 范围与 68 条验收标准（64 条 P0 + 4 条 P1）；
- **尚无**可运行的 Web 应用、后端服务、数据库、部署环境或演示地址；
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

## 技术栈概览（待验证基线）

> 以下为 `PROJECT_GUIDE.md` 中经用户确认的候选技术方向，具体版本与兼容性将在 Task 1.7 与阶段三核实后冻结。当前仓库**尚未包含**这些工程代码。

| 层面 | 候选技术 |
| --- | --- |
| 前端 | React 19、TypeScript、Vite、React Router、MapLibre GL JS、Three.js / React Three Fiber 9、Motion for React、GSAP + ScrollTrigger、Lenis、CSS Variables / CSS Modules |
| 后端 | Java、JDK 25 LTS（优先评估；当前开发机为 JDK 21.0.5）、Spring Boot 4.x（或成熟 3.5.x）、Spring Security、JPA 或 MyBatis、RESTful API、WebSocket/SSE、Maven、OpenAPI |
| 数据与基础设施 | PostgreSQL + PostGIS、Redis、S3 兼容对象存储（MinIO）、Docker / Docker Compose、Nginx（按需引入） |
| 架构 | 模块化单体（Modular Monolith），清晰前后端 API 边界 |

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
├── frontend/                    # 前端工程（待阶段三初始化）
├── backend/                     # Java 后端工程（待阶段三初始化）
├── infra/                       # 部署、容器、数据库与环境配置（待阶段三）
│
├── data/
│   └── curation/
│       └── film-tv-list.txt     # 用户人工填写的影视展馆名单（初始为空）
│
├── assets/
│   ├── references/              # 视觉参考索引、来源说明与原创研究归纳图（不打包第三方截图）
│   └── licensed/                # 已核实许可、可追踪来源的授权素材
│
└── docs/
    ├── WORKLOG.md               # 开发日志、环境记录与跨 AI 交接信息
    ├── design/                  # 设计文档：视觉参考库、案例卡片、信息架构与 61 条导航路由索引
    ├── architecture/            # 领域模型、模块边界、系统架构、数据与接口设计（Task 1.4 已产出领域模型与模块边界）
    ├── product/                 # MVP 范围、优先级与验收标准（Task 1.6）
    │   ├── MVP_SCOPE_AND_ACCEPTANCE.md  # MVP 边界、优先级、种子下限与验收门禁
    │   └── mvp-acceptance-index.csv     # 68 条验收项索引（64 P0 + 4 P1）
    ├── decisions/               # 架构决策记录（ADR，待后续任务）
    └── research/
        ├── DATA_SOURCES_AND_COMPLIANCE.md  # Task 1.5 外部数据来源、API 与版权合规研究总纲
        ├── data-source-registry.csv        # Task 1.5 24 个来源的结构化注册表
        └── REFERENCES.md                   # 官方技术文档与初始研究参考索引
```

---

## 开发阶段

项目按以下十个阶段推进，每个阶段拆分为独立子任务，逐项执行并由用户验收：

1. **阶段一：产品定义与项目治理**（当前阶段，Task 1.6 待用户验收，Task 1.7 未开始）
2. **阶段二：视觉设计系统**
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
- [`docs/design/VISUAL_REFERENCE_LIBRARY.md`](docs/design/VISUAL_REFERENCE_LIBRARY.md)：Task 1.2 视觉参考库总纲、16 案例矩阵、跨案例设计模式与模块启发；
- [`docs/design/reference-cases/`](docs/design/reference-cases/)：按主题分类的 16 个详细案例卡片；
- [`docs/design/INFORMATION_ARCHITECTURE.md`](docs/design/INFORMATION_ARCHITECTURE.md)：Task 1.3 产品信息架构、五层导航模型、跨模块上下文矩阵与页面原型；
- [`docs/design/navigation-route-index.csv`](docs/design/navigation-route-index.csv)：61 条受控导航路由索引（页面原型、权限、URL 状态与归属任务）；
- [`docs/architecture/DOMAIN_MODEL.md`](docs/architecture/DOMAIN_MODEL.md)：Task 1.4 限界上下文、领域对象、通用语言、跨上下文引用与领域事件；
- [`docs/architecture/MODULE_BOUNDARIES.md`](docs/architecture/MODULE_BOUNDARIES.md)：Task 1.4 模块职责、公开接口、数据所有权、依赖规则与跨模块协作；
- [`docs/architecture/domain-model-index.csv`](docs/architecture/domain-model-index.csv)：36 个聚合/投影对象的结构化索引；
- [`docs/architecture/module-dependency-index.csv`](docs/architecture/module-dependency-index.csv)：39 条允许模块依赖边及只读/治理范围（已通过无环校验）；
- [`assets/references/README.md`](assets/references/README.md)：参考素材库版权与维护规则、结构化索引与原创视觉归纳图说明；
- [`docs/research/DATA_SOURCES_AND_COMPLIANCE.md`](docs/research/DATA_SOURCES_AND_COMPLIANCE.md)：Task 1.5 外部数据来源、API/许可/署名/配额评估与分模块合规结论；
- [`docs/research/data-source-registry.csv`](docs/research/data-source-registry.csv)：24 个候选来源 × 21 字段的结构化注册表（含采用/条件/拒绝结论）；
- [`docs/research/REFERENCES.md`](docs/research/REFERENCES.md)：官方技术文档与初始研究参考索引；
- [`docs/product/MVP_SCOPE_AND_ACCEPTANCE.md`](docs/product/MVP_SCOPE_AND_ACCEPTANCE.md)：Task 1.6 MVP 范围、优先级、路由启用范围、种子内容下限、质量门禁与验收规则；
- [`docs/product/mvp-acceptance-index.csv`](docs/product/mvp-acceptance-index.csv)：68 条结构化验收项（64 条 P0 + 4 条 P1）；
- [`data/curation/film-tv-list.txt`](data/curation/film-tv-list.txt)：影视展馆名单模板（请由用户手动填写）。

---

## 版权与数据说明

- 本项目目前尚未接入任何外部数据、影视元数据或图片资源；
- 未来接入的所有数据与媒体资源必须记录来源、作者/版权方、许可或服务条款及署名信息；
- 所有 API 密钥与敏感配置只通过环境变量或安全配置提供，不提交到仓库；
- 项目代码许可协议尚未确定，将在后续治理任务中明确。

---

## 仓库

GitHub：<https://github.com/FengfengBug/ATLAS>

> 当前仓库包含 Task 1.1 项目治理基线、Task 1.2 设计研究基线、Task 1.3 信息架构基线、Task 1.4 领域模型/模块边界基线、Task 1.5 外部数据来源与版权合规研究基线，以及 Task 1.6 MVP 范围与验收标准（待用户验收）。项目正在按任务清单逐步构建，所有未完成模块均未对外宣称可用。
