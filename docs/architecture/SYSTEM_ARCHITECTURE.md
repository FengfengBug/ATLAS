# ATLAS 系统总体架构方案

> 文档编号：ATLAS-ARCH-SYSTEM-001\
> 文档版本：v1.0（Task 1.7 交付稿）\
> 文档状态：**已通过用户验收**（2026-12-22 回复「继续1.8」）\
> 编制日期：2026-12-22\
> 适用任务：Task 1.7 关键技术架构方案与 ADR 文档制定\
> 上游依据：[`PROJECT_GUIDE.md`](../../PROJECT_GUIDE.md)、[`MODULE_BOUNDARIES.md`](MODULE_BOUNDARIES.md)、[`DOMAIN_MODEL.md`](DOMAIN_MODEL.md)、[`MVP_SCOPE_AND_ACCEPTANCE.md`](../product/MVP_SCOPE_AND_ACCEPTANCE.md)、[`DATA_SOURCES_AND_COMPLIANCE.md`](../research/DATA_SOURCES_AND_COMPLIANCE.md)、[`navigation-route-index.csv`](../design/navigation-route-index.csv)\
> 配套文件：[`VERSION_MATRIX.md`](VERSION_MATRIX.md)、[`version-matrix.csv`](version-matrix.csv)、[`../decisions/README.md`](../decisions/README.md)（ADR-0001–ADR-0012）\
> 边界说明：本文档定义架构、边界、数据流、验证方式与任务接口；**不创建任何前后端工程、数据库、Docker 配置、依赖锁文件或业务代码**，不改变 `mvp-acceptance-index.csv` 的「未验证」状态。

---

## 0. 结论摘要

1. **架构形态**：模块化单体（Modular Monolith）。一个 Spring Boot 后端部署单元 + 同源托管的 React SPA；按业务边界划分为 11 个业务/支撑模块与 `shared` 共享内核，最外层由 `app` 包承担 HTTP 入口、安全配置、DTO、用例编排与 SPI 适配。
2. **语言与运行时**：Java 25 LTS + Spring Boot 4.2.1 + Spring Modulith 2.2.0 + Maven 3.9.9（Wrapper）；前端 Node 24 LTS + React 19.3 + TypeScript 6.0 + Vite 8.4 + React Router 8.5 + TanStack Query 5.108。完整版本与回退方案见 `VERSION_MATRIX.md`。
3. **数据库**：单 PostgreSQL 18.7 实例（PostGIS 3.7.0 + `pg_trgm`），每个模块独立 schema，另设 `platform` schema 放会话与 Flyway 历史；**禁止跨模块外键与跨 schema 联表**；Flyway 全局时间戳迁移，每个迁移只改一个模块 schema。
4. **认证与会话**：Spring Security 7 + Spring Session JDBC，服务端会话 Cookie `ATLAS_SESSION`（HttpOnly / SameSite=Lax / 生产 Secure），CSRF 双提交 Cookie（`XSRF-TOKEN` + `X-XSRF-TOKEN`）；密码 Argon2id；无 JWT、无 Redis。
5. **跨模块一致性**：模块间只通过公开 `api`、只读查询端口、事务内应用事件、SPI 交互，禁止共享仓储/实体/表。搜索投影通过**同步事务内事件**与业务写入同提交、同回滚，另提供幂等重建；不引入 Elasticsearch。
6. **外部数据**：所有外部 API 仅由模块内适配器在服务端拉取/策展导入，**不在用户请求路径中同步调用**；持久快照 + Caffeine 进程内短缓存；过期快照标注 `DELAYED`/`HISTORICAL` 与 `stale=true`，无快照则诚实空态；地图瓦片由浏览器直连 OpenFreeMap/OSM 并展示署名。
7. **媒体与版权**：RustFS 私有桶存储，应用经 AWS SDK v2 S3 适配器访问；上传限额 ≤5 MiB，魔数+解码+像素上限校验，TwelveMonkeys 解码并重编码展示图/缩略图去除 EXIF/GPS；公共媒体只经后端控制器校验后流式输出，不使用公开预签名 URL；**无有效 `RightsRecord` 不公开，无 `SourceRecord` 不发布事实型内容**。
8. **对象存储选型**：RustFS 1.x 替代已归档的 MinIO OSS；通过 `ObjectStoragePort` 隔离，若 Task 3.7/用户环境无法运行 Docker 或 RustFS，需新 ADR 评估替代方案。
9. **前端与降级**：MapLibre GL JS 负责 ATLAS 地球与 ROAM 地图；Three.js/R3F 只用于 MUSEUM 非地理沉浸场景，**同页不同时运行两套 WebGL**；WebGL 不可用/context lost 时自动进入可操作的列表/画廊/2D/文本等价视图，核心数据与操作不丢失；Motion 为默认动效，GSAP/Lenis 默认不引入。
10. **运行与测试**：本地 Compose 启动 PostgreSQL 18/PostGIS 与 RustFS（当前机器**尚未安装 Docker**，是 Task 3.5/3.7 的前置阻塞项）；后端 JUnit + Testcontainers、Modulith/ArchUnit 架构测试；前端 Vitest + Testing Library + Playwright（含三视口与 WebGL 禁用模拟）；CI 在 Task 3.8 落地。

---

## 1. 架构目标、约束与质量属性

### 1.1 目标与非目标

| 类别 | 内容 |
| --- | --- |
| **架构目标** | ① 严格守住 Task 1.4 模块边界与 Task 1.5 版权/来源红线；② 支撑 Task 1.6 的 64 条 P0 验收项与黄金路径；③ 本地可复现、单机可运行、无需付费 API key；④ 可测试、可追踪、可替换外部依赖；⑤ 为未来多实例/更多模块演进保留边界，但不提前复杂化 |
| **非目标（MVP）** | 微服务拆分、服务发现、消息队列/Kafka、Redis、Elasticsearch、多租户、全文多语言分词引擎、JWT/OAuth 第三方登录、自主注册 ADMIN、公开预签名 URL、影视外部元数据抓取、音乐播放、NEXUS、高可用集群、CDN、生产公网 HTTPS 运维（P2） |
| **成功判据** | 架构测试自动强制模块依赖；主流程端到端可运行；任何外部源故障不白屏且不伪造数据；无 WebGL 仍可完成浏览/收藏/路线/展馆浏览；下架/撤回/暂停立即从公开页与搜索消失；所有公开事实与媒体有来源/权利可查 |

### 1.2 硬约束

| 编号 | 约束 | 来源 |
| --- | --- | --- |
| C-01 | 后端主体 Java 21+（基线 JDK 25 LTS），Spring Boot 4.x；前端 React + TypeScript + Vite | `PROJECT_GUIDE.md` 第 9 节 |
| C-02 | 模块化单体、模块优先包结构、单向无环依赖；禁止提前微服务化 | `MODULE_BOUNDARIES.md` |
| C-03 | 每个聚合只有一个所有者模块；跨模块只读/命令仅经公开 `api` | `MODULE_BOUNDARIES.md` 第 4–5 节 |
| C-04 | 无 WebGL/地图失败必须提供等价列表/画廊视图；核心数据不丢失 | Task 1.6 `G-05`、`A-01`、`R-02`、`MV-03`、`C-01` |
| C-05 | 真实/虚拟/影视/音乐边界：虚拟展馆始终标注「用户策展 · 虚拟展馆」；音乐 Coming Soon 无播放器；影视仅名单驱动，默认空态 | `PROJECT_GUIDE.md`、Task 1.6 |
| C-06 | 无有效 `RightsRecord` 不公开媒体；无 `SourceRecord` 不发布公开事实型内容；外部数据必须显示 `REALTIME`/`DELAYED`/`HISTORICAL`/`DEMO` | Task 1.3/1.5/1.6 |
| C-07 | 禁止运行时接入 TMDB、Nominatim 公共实例、OSRM Demo；Open-Meteo Free 仅非商业可选；地图瓦片需署名且可降级 | `DATA_SOURCES_AND_COMPLIANCE.md` |
| C-08 | 公开仓库不含密钥、第三方未授权截图/素材、用户隐私数据；配置走 `.env`（gitignore）+ `.env.example` | `PROJECT_GUIDE.md`、Task 1.6 `I-04` |
| C-09 | 当前开发机：Windows 11 中文、PowerShell 7.6.4、JDK 21.0.5、Maven 3.9.9、Node 22.23.2、npm 10.9.8、**无 Docker** | Task 1.7 环境检查 |
| C-10 | MVP 不要求付费 API key；USGS/EONET/OpenFreeMap 可匿名使用；P1 外部源与自托管 OSRM 默认关闭 | Task 1.5/1.6 |

### 1.3 质量属性场景

| 质量属性 | 可验证场景 | 架构响应 | 验收映射 |
| --- | --- | --- | --- |
| **可修改性** | 新增一个模块或只读查询端口的实现，不触碰其他模块内部 | `api`/`internal` 包隔离、Spring Modulith + ArchUnit 自动校验、`module-dependency-index.csv` 作为唯一依赖清单 | `Q-02`、架构测试 |
| **一致性/隐私** | 虚拟展馆发布→撤回/暂停后，公开页、搜索、收藏视图不再泄露内容 | 事务内同步事件更新搜索投影；收藏按需解析当前可用性；未公开内容不产生搜索文档；媒体引用移除 | `MV-04`、`AD-02`、`S-03`、`U-01`、`MF-04` |
| **版权合规** | 导入/发布缺少有效权利的媒体或无来源的事实型内容被拒绝 | 统一发布门禁调用 `media` 的 `RightsRecordService` / `SourceQuery` 公开 API，在模块命令边界失败；不依赖前端校验 | `D-01`、`D-02`、`MR-05`、`MV-02` |
| **容错/降级** | USGS/EONET 超时或返回 5xx，页面仍可打开并说明数据状态 | 请求路径不访问外部 API；调度拉取→持久快照→页面读本地；最后成功快照在允许陈旧窗口内以 `DELAYED`/`stale=true` 展示，否则诚实空态；单源隔离 | `A-02`、`A-03`、`D-04` |
| **可用性/无障碍** | 禁用 WebGL 时首页、城市页、虚拟展馆、CHRONICLE 仍可操作；键盘完成主要操作 | 路由级能力检测与懒加载；等价 DOM 视图；三视口响应式；语义化与焦点管理 | `G-03`、`G-04`、`G-05`、`C-01` |
| **性能** | 首屏不被地图/3D 大包阻塞；搜索与列表响应稳定 | 路由级代码拆分；MapLibre/R3F 独立懒加载块；搜索投影索引；媒体缩略图；服务端读模型走 JdbcClient | `Q-04` |
| **可复现/可运维** | 干净环境一条命令启动数据库/存储/后端/前端并跑通黄金路径 | Compose 固定镜像 tag、Maven Wrapper、npm lockfile、`.env.example`、迁移脚本、结构化日志与 traceId | `Q-01`、`Q-02`、`Q-06` |

---

## 2. 系统上下文与容器

### 2.1 系统上下文图

```mermaid
flowchart LR
    ACTORS["访客 / EXPLORER / CREATOR / ADMIN"]

    subgraph APP["ATLAS 单体应用（Spring Boot 4.2）"]
        SPA["React 19 SPA 构建产物<br/>同源静态托管"]
        WEB["app 层 REST API /api/v1<br/>安全、DTO、用例编排、SPI 适配"]
        MODS["11 个领域模块 + shared<br/>api / internal"]
        WEB --> MODS
    end

    PG[("PostgreSQL 18.7 + PostGIS 3.7<br/>模块 schema + platform")]
    OBJ[("RustFS 1.x 私有桶<br/>atlas-media")]
    EXT["外部数据源（仅后端调度/导入）<br/>USGS / EONET / NASA / 博物馆开放 API"]
    TILES["OpenFreeMap / OSM 瓦片<br/>（浏览器直连，展示署名）"]

    ACTORS -->|"HTTPS"| SPA
    SPA -->|"同源 /api/v1<br/>Cookie 会话 + CSRF"| WEB
    MODS -->|"JPA / JdbcClient"| PG
    MODS -->|"S3 API（仅 media 模块适配器）"| OBJ
    MODS -->|"RestClient + 定时/导入任务"| EXT
    SPA -->|"瓦片 HTTP"| TILES
```

**关键边界**：

- 浏览器只与 ATLAS 同源应用、OpenFreeMap/OSM 瓦片通信；不直连数据库、对象存储或外部数据 API（地图瓦片除外）。
- 外部数据源永不在用户请求路径同步阻塞；由后端调度任务或离线策展/种子导入拉取并持久化到模块自有快照表。
- 对象存储只由 `media` 模块的内部适配器访问；其他模块只处理 `MediaAsset`/`SourceRecord`/`RightsRecord` 的公开摘要与 ID 引用。

### 2.2 本地开发容器视图（Task 3.x 落地目标）

```mermaid
flowchart LR
    BROW["浏览器"]
    VITE["Vite Dev Server<br/>localhost:5173"]
    BOOT["Spring Boot 单体<br/>localhost:8080"]
    PG[("PostgreSQL 18.7 + PostGIS 3.7<br/>localhost:5432")]
    RUST[("RustFS 1.x<br/>S3 API :9000 / 控制台 :9001")]
    EXT["外部 API"]
    TILES["OpenFreeMap / OSM 瓦片"]

    BROW -->|"页面资源"| VITE
    VITE -->|"代理 /api → :8080"| BOOT
    BOOT -->|"JDBC"| PG
    BOOT -->|"S3 API"| RUST
    BOOT -.->|"调度/导入 出站 HTTPS"| EXT
    BROW -.->|"瓦片"| TILES
```

- 开发期 Vite 代理 `/api` 到 8080，前后端同源，Cookie/CORS 简单且与生产一致；
- 生产/演示 profile 由 Spring Boot 同源托管 `frontend/dist` 静态产物，无需 Nginx（P2 生产部署再引入反向代理/HTTPS）；
- PostgreSQL 与 RustFS 由 `infra/compose.yaml` 定义（Task 3.5/3.7 创建），镜像 tag/digest 固定；**当前机器无 Docker，需 Task 3.5 前安装 Docker Desktop + WSL2 或记录降级 ADR**。

### 2.3 信任边界与请求路径

| 区域 | 组件 | 信任级别 | 规则 |
| --- | --- | --- | --- |
| 公网/客户端 | 浏览器、SPA 包、地图瓦片 | 不可信 | 所有输入服务端校验；不存放密钥；Cookie 会话不可被 JS 读取；CSRF 保护写请求 |
| 应用边界 | Spring Security 过滤器链、`app.web` | 边界检查点 | 认证/CSRF/授权/速率限制/请求大小限制/安全响应头/ProblemDetail 统一异常 |
| 应用内部 | 领域模块 `api`/`internal` | 受信但隔离 | 模块只能调对方 `api`；发布门禁与所有权校验在服务端执行；`app` 不直接操作仓储 |
| 数据区 | PostgreSQL、RustFS 私有桶 | 私有 | 仅应用网络可达；对象存储不公开匿名读；媒体经后端授权流式输出 |
| 外部网络 | USGS/EONET/NASA/博物馆 API、OpenFreeMap | 不可信 | 出站白名单、固定主机、超时/重试/大小上限；禁止用户自填 URL；API key 仅环境变量 |

---

## 3. 模块化单体与代码组织

### 3.1 模块与数据所有权

| 模块 | schema | 拥有的数据（写主） | 架构职责与关键约束 |
| --- | --- | --- | --- |
| `shared` | — | 无业务表 | 仅值对象与公共契约：`GeoPoint`、`GeoBounds`、`TimeRange`、`HistoricalDateRange`、`DataStatus`、`EntityRef`、`MediaRef`、`SourceRef`、`DomainError`、`IntegrationEvent` 信封；禁止放业务实体/仓储 |
| `identity` | `identity` | `User`、角色/能力、能力授予历史 | 注册/登录/会话主体、`EXPLORER`/`CREATOR`/`ADMIN`；`UserCapabilityService.grantCreatorIfAbsent` 是 CREATOR 唯一写入入口 |
| `media` | `media` | `MediaAsset`、`RightsRecord`、`SourceRecord` | 对象存储唯一端口；上传校验/重编码/去重；权利与来源登记及发布门禁查询 `RightsRecordService`、`SourceRegistryService`、`SourceQuery` |
| `museum` | `museum` | 子域表前缀：`real_*`（`Venue`/`Exhibition`/`RealWork`）、`virtual_*`（`VirtualPavilion`/`VirtualWork`）、`film_*`（`FilmWork`） | 三个子域不共享聚合与写入口；虚拟展馆始终用户策展；影视仅名单同步；`roam` 只可只读 `MuseumVenueQuery` |
| `roam` | `roam` | `City`、`Place`、`Route`、`ExplorationNote` | 城市/地点/路线/笔记；`linkedVenueRef` 只校验真实场馆；直线距离估算；公开过滤与审核隐藏 |
| `atlas` | `atlas` | `DataLayer`、`ObservationBatch`、`NaturalEvent`、`Region`、`CustomLayerPreset` | 自然现象图层与事件、外部数据适配器（USGS/EONET/NASA P1）、快照与 `DataStatus`；仅只读 `RoamCityQuery` |
| `chronicle` | `chronicle` | `HistoricalPeriod`、`Civilization`、`HistoricalEvent`、`HistoricalPerson`、`HistoricalPlace`、`Topic` | 历史时间/文明/人物/事件/专题；历史疆域为示意，不套用现代 `Region`；仅只读 `RoamPlaceQuery` |
| `collection` | `collection` | `Collection`、`ExplorationRecord` | 收藏集/默认收藏集/个人探索记录；通过 `EntitySummaryResolver` SPI 解析目标公开摘要与可用性；禁止依赖核心模块 |
| `community` | `community` | `Comment`、`Rating`、`Follow` | P2 能力；通过 `EntityAccessChecker` SPI 判断目标可互动性；MVP 建表/模块骨架可保留但默认隐藏入口，不提前实现 |
| `notification` | `notification` | `Subscription`、`Notification` | P2 能力；MVP 不实现调度/推送；后续基于 Spring Modulith 持久化事件或 DB 轮询，不引入 MQ |
| `search` | `search` | `SearchDocument`（可重建投影） | 查询公开内容；同步事务内事件更新 + 幂等重建；不读业务表、不写业务实体、不被业务模块依赖 |
| `admin` | `admin` | `ModerationCase`、`AuditEntry`、`OperationSetting` | 后台治理编排：经各模块公开治理命令执行并写只追加 `AuditEntry`；不直接改业务表/不冒充所有者；不被任何业务模块依赖 |

> 上表与 `MODULE_BOUNDARIES.md` 第 2/4 节及 `domain-model-index.csv` 完全对应；`museum` 单 schema 内用 `real_`/`virtual_`/`film_` 前缀区隔三个子域，迁移脚本仍按 `museum` 模块整体管理。

### 3.2 代码目录与包结构

```text
backend/
├── pom.xml                         # 单 Maven 模块（模块化单体，打包为可执行 JAR）
├── mvnw / mvnw.cmd
└── src/
    ├── main/java/com/atlas/
    │   ├── AtlasApplication.java   # @SpringBootApplication + @Modulithic
    │   ├── app/                    # 外层适配与组合根（非业务模块）
    │   │   ├── web/                # REST 控制器、请求/响应 DTO、ProblemDetail 异常处理
    │   │   ├── security/           # SecurityFilterChain、会话/CSRF、登录限流
    │   │   ├── usecase/            # 跨模块用例编排（首次建馆授予 CREATOR 等）
    │   │   ├── adapter/            # SPI 适配实现（EntitySummaryResolver、EntityAccessChecker）
    │   │   └── config/             # 配置属性、Jackson、OpenAPI、静态资源、调度配置
    │   ├── shared/api/             # 值对象、EntityRef、DomainError、事件信封（无业务实体）
    │   ├── identity/
    │   │   ├── api/                # IdentityQuery、UserCommandService、UserCapabilityService、events
    │   │   └── internal/           # domain（User 聚合）、application、infrastructure（JPA 仓储）
    │   ├── media/{api,internal}/
    │   ├── museum/
    │   │   ├── api/                # MuseumVenueQuery、VirtualPavilionCommandService、FilmWorkQuery、events
    │   │   └── internal/
    │   │       ├── real/{domain,application,infrastructure}/
    │   │       ├── virtual/{domain,application,infrastructure}/
    │   │       ├── film/{domain,application,infrastructure}/
    │   │       └── config/
    │   ├── roam/{api,internal}/    # internal 含 route/distance、公开过滤、JPA 仓储
    │   ├── atlas/{api,internal}/   # internal 含 external 适配器、调度、快照仓储
    │   ├── chronicle/{api,internal}/
    │   ├── collection/{api,internal}/
    │   ├── community/{api,internal}/
    │   ├── notification/{api,internal}/
    │   ├── search/{api,internal}/  # 监听器、SearchDocument 投影、JdbcClient、重建服务
    │   └── admin/{api,internal}/   # 治理编排、审计只追加、运营配置
    ├── main/resources/
    │   ├── application.yml
    │   ├── application-local.yml
    │   ├── db/migration/           # V<timestamp>__<module>_<desc>.sql（每次只改一个 schema）
    │   └── static/                 # 构建时注入的 SPA 产物（生产/演示 profile）
    └── test/java/com/atlas/        # 单元、模块切片、集成、架构测试
frontend/
├── package.json / package-lock.json
├── vite.config.ts / tsconfig*.json
└── src/
    ├── app/                        # 入口、路由树、Providers、ErrorBoundary
    ├── shared/                     # API client、CSRF、QueryClient、auth 状态、设计令牌
    ├── features/
    │   ├── atlas/                  # 地球、事件、图层、时间筛选、无 WebGL 列表视图
    │   ├── roam/                   # 城市、地点、路线编辑/展示、笔记
    │   ├── museum/                 # 真实/虚拟/影视，R3F 沉浸场景与画廊降级
    │   ├── chronicle/              # 时间轴、文明、事件、人物、专题
    │   ├── search/                 # 分组搜索
    │   ├── personal/               # 我的图集、收藏集、路线、笔记、展馆
    │   └── admin/                  # 治理、审核、审计、来源台账只读
    ├── ui/                         # 通用组件：按钮、表单、对话框、空态、状态徽标
    └── styles/                     # CSS Variables 设计令牌 + CSS Modules
```

**包规则**：

1. 每个模块的公开契约只放在 `api` 包（含 DTO、应用服务接口、领域事件记录、查询接口）；`internal` 完全隐藏，包含实体/仓储/内部服务。`app` 也不得引用任何模块的 `internal`；
2. `museum` 内部 `real`/`virtual`/`film` 子包不互相引用内部类型；虚拟展馆关联真实地点/场馆的校验与审核在 Task 6.12 通过公开只读端口 + `app` 编排细化，禁止跨子域注入仓储；
3. `shared` 只依赖 JDK 与校验注解，不依赖 Spring 业务模块，不放实体、不建表；`DomainError` 只表达通用错误类别，业务错误码由各模块 `api` 常量定义；
4. 单 Maven 模块 + 包级隔离优先：减少多模块构建复杂度，由 Spring Modulith + ArchUnit 自动强制；若未来构建隔离确有需要，再评估 Maven 多模块化（需 ADR）。

### 3.3 外层 `app`：允许做什么、禁止做什么

| 允许 | 禁止 |
| --- | --- |
| 暴露 REST 控制器、DTO 校验、ProblemDetail 映射 | 直接注入/操作任何模块仓储、JPA 实体或 `internal` 服务 |
| 配置 Spring Security、会话、CSRF、CORS/静态资源、Jackson、OpenAPI | 自己实现领域规则（如发布门禁、权利校验、所有权判断由模块执行） |
| 编排需要同时调用多个模块公开 API 的用例（白名单见 3.4） | 成为绕过模块边界的“上帝服务” |
| 实现 `collection`/`community` 定义的 SPI，调用上游公开查询 API | 被任何领域模块依赖（领域模块不得 import `com.atlas.app`） |
| 提供跨模块查询响应组装（如首页需要城市列表 + 事件列表） | 把公共查询结果写回业务表或建立跨模块缓存实体 |

Spring Modulith 验证规则：

- 每个业务模块根包声明命名接口：`@NamedInterface("api")` 暴露 `api` 包；`app` 声明为 `OPEN` 模块（组合根可访问所有模块 `api`）；`internal` 不导出；
- `ApplicationModules.of(AtlasApplication.class).verify()` 在测试中运行：禁止模块依赖未声明的方向、禁止访问 `internal`、禁止环；
- **ArchUnit** 补充测试：
  - 领域模块不得依赖 `..app..`；
  - 只允许 `..api..` 类型跨模块被引用，禁止 `..internal..`；
  - 禁止跨模块 JPA Repository/Entity 引用；
  - 禁止业务模块引用 `search`/`admin`/`notification`（按 `module-dependency-index.csv` 方向校验，允许 `search` 对上游事件/查询契约的投影契约与 `admin` 对下游的编排契约）；
  - 禁止在控制器之外暴露实体，Controller 方法只返回 DTO/ProblemDetail。

> 实现细节：Task 3.4 落地架构测试并把 `module-dependency-index.csv` 的 39 条边编码为允许依赖列表；新增边必须先改 CSV 与架构文档，再改测试。`package-info.java` 的 `@ApplicationModule`/`@NamedInterface` 注解由 Task 3.1/3.4 按实际 Spring Modulith 2.2 API 编写并验证。

### 3.4 跨模块协作与白名单事务

**默认规则**（延续 Task 1.4）：模块所有权内的命令在单模块事务中完成；跨模块展示用只读查询或前端/API 聚合；跨模块副作用用事件/SPI；禁止直接表访问。

**两项必要的原子跨模块用例**（本 ADR 明确为白名单，不允许扩展）：

| 用例 | 编排归属 | 事务行为 | 为什么必须原子 | 后续演进 |
| --- | --- | --- | --- | --- |
| 首次创建虚拟展馆并授予 `CREATOR`（`I-02`、`MV-01`） | `app.usecase.CreateVirtualPavilionUseCase` | 单一本地事务内依次调用 `identity.api.UserCapabilityService.grantCreatorIfAbsent(userId)` → `museum.api.VirtualPavilionCommandService.createDraft(userId, cmd)`；任一步失败全部回滚 | 不能出现“建馆成功但无 CREATOR”或“无展馆却获得能力”的不一致；同一用户并发首次建馆由 identity 唯一约束与事务保证只授予一次 | Task 8.2 可替换为邀请/申请制，但 `UserCapabilityService` 契约与审计历史保留 |
| 管理员治理动作 + 审计（`AD-02`、`AD-01`、`AD-03`） | `admin` 模块的 `ModerationService`/治理应用服务（`admin` 本身是编排层） | 单一本地事务内调用目标模块公开治理命令（如 `VirtualPavilionModerationService.suspend`）+ `admin` 写 `AuditEntry`；任一步失败全部回滚 | 治理动作不能没有审计，审计不能记录未生效动作 | 若未来引入独立审计存储，改为持久化事件+补偿并新增 ADR |

> 说明：这是对 Task 1.4「一次事务只修改一个模块」规则的**最小必要例外**，由 ADR-0002/ADR-0004/ADR-0010 记录。只有以上两类用例允许在单本地事务内跨两个 schema 写入，且仅通过公开 `api`，不得直接访问对方表；其余跨模块写入仍走各自模块事务 + 同步/异步事件。数据库本地事务保证 ACID，不引入分布式事务。

**只读查询与 SPI 协作**：

| 场景 | 调用链 | 规则 |
| --- | --- | --- |
| 首页地球城市目录 | `app` 或前端调用 `atlas` / `roam` 公开查询；`atlas` 内部只用 `RoamCityQuery` 读取公开城市摘要 | 不复制城市实体；仅公开数据 |
| 地点关联真实场馆 | `roam` 调 `MuseumVenueQuery` 校验并取摘要 | 只接受 `museum.real` 已核验/公开场馆；拒绝虚拟展馆 |
| 历史地点关联现代地点 | `chronicle` 调 `RoamPlaceQuery` | 只读公开地点；不覆盖现代地点 |
| 收藏 `EntityRef` 解析/行为 | `collection` 调用自身定义的 `EntitySummaryResolver`；实现在 `app.adapter.CollectionEntitySummaryResolver`，调用各模块公开查询 API | `collection` 不 import 核心模块；下架/私有目标返回不可用；不泄露标题/摘要/缩略图 |
| 评论/评分目标授权（P2） | `community` 调 `EntityAccessChecker`；实现在 `app.adapter` | 只有公开且允许互动的目标可通过 |
| 搜索投影 | `search` 监听上游 `api` 事件 + 通过公开查询重建；无 UI 直接写业务表 | 只索引公开实体；撤回/暂停立即移除 |

### 3.5 回应 Task 1.6 第 9.3 节 6 项待决架构问题

| # | Task 1.6 问题 | Task 1.7 决策 | 详见 |
| --- | --- | --- | --- |
| 1 | 持久化如何支持模块数据所有权；`SourceRecord`/`RightsRecord` 强制校验位置 | 单 PostgreSQL 实例、每模块独立 schema、无跨模块 FK/JOIN；JPA 管聚合写、JdbcClient 管投影读；Flyway 每迁移只动一个 schema；`media` 是来源/权利唯一所有者，发布/导入/上传命令在领域模块服务边界调用 `media.api` 的 `RightsRecordService`/`SourceQuery` 强制校验 | 第 4、7 节；ADR-0003、ADR-0009 |
| 2 | 认证/会话方案与角色模型，及首次建馆授予 CREATOR 的简化实现与可替换性 | Spring Security + Spring Session JDBC + Cookie 会话 + CSRF；角色为 `EXPLORER`/`CREATOR`/`ADMIN`；首次建馆由 `app` 事务用例调用 `identity` 唯一授权入口授予 `CREATOR` 并记录能力历史；不授予 ADMIN、不允许客户端指定角色；Task 8.2 可在不破坏 API 下替换为邀请制 | 第 5 节；ADR-0004 |
| 3 | 外部 API 适配层超时、退避、缓存与降级（USGS/EONET/OpenFreeMap，P1 GIBS/Open-Meteo/OSRM） | 模块内适配器 + 定时拉取/离线导入，用户请求不访问外部 API；RestClient 连接 3s/读取 8s、GET 最多 1 次带抖动重试（4xx 不重试）、响应大小上限；每源独立调度与失败记录；快照持久化 + Caffeine 短缓存；失败时在允许陈旧窗口内展示 `DELAYED`/`stale=true`，否则空态；地图瓦片浏览器直连 OpenFreeMap 并署名，失败显示基图不可用但列表可用 | 第 7 节；ADR-0006 |
| 4 | 搜索投影、收藏 `EntityRef` 解析、审计日志、服务端文件上传的存储方案 | 搜索：`search` schema 投影 + 同步事务内事件 + 幂等重建；收藏：`EntityRef` + 快照 + `EntitySummaryResolver` SPI（实现在 `app`）；审计：`admin.audit_entry` 只追加，治理命令同事务写入，不记敏感原文；上传：`media` 统一上传端点/对象存储私有桶/大小与解码校验/重编码展示图与缩略图 | 第 4、6、8、10 节；ADR-0007、ADR-0008、ADR-0009、ADR-0010 |
| 5 | WebGL/地图渲染降级边界、对象存储与媒体去重/校验 | MapLibre 负责地理地图/地球，R3F 仅博物馆非地理沉浸且不同页；无 WebGL/地图失败渲染等价列表/画廊/2D/文本；RustFS 私有桶 + 后端媒体代理；≤5MiB、魔数+解码+尺寸/像素上限、SHA-256 同所有者去重、原图私有/展示图与缩略图重编码去 EXIF/GPS | 第 9、10 节；ADR-0008、ADR-0011 |
| 6 | 本地可复现启动与 CI 测试工程结构（Docker Compose 或等效，环境无 Docker 替代路径） | 本地 Compose 提供 PostgreSQL 18/PostGIS + RustFS；后端 Maven Wrapper，前端 npm lockfile；统一测试/CI 阶段（后端单元/集成/架构、前端 Vitest、Playwright 三视口+WebGL 禁用）；当前无 Docker 为已知阻塞 R-21，Task 3.5/3.7 必须解决，否则需新 ADR 改用原生数据库+文件存储适配器，并说明无法运行 Testcontainers 的替代验证范围 | 第 11 节；ADR-0012；WORKLOG R-21 |

---

## 4. 数据与持久化架构

### 4.1 PostgreSQL 布局与 schema 所有权

| schema | 所有者 | 主要表（逻辑） | 说明 |
| --- | --- | --- | --- |
| `platform` | 基础设施 | `spring_session`、`spring_session_attributes`、`flyway_schema_history` | Spring Session JDBC 表与 Flyway 历史；不属于任何业务模块 |
| `identity` | `identity` | `users`、`user_capabilities`、`capability_grants`、`user_profiles`（可并入 users） | 用户名/邮箱唯一索引（规范化）；密码哈希仅 `password_hash`；能力授予历史只追加 |
| `media` | `media` | `media_asset`、`rights_record`、`source_record`、`asset_variant`（可用列存于 asset） | 资产状态/校验和/存储键/所有者；权利与来源；API key 不入库 |
| `museum` | `museum` | `real_venue`、`real_exhibition`、`real_exhibition_chapter`、`real_work`、`virtual_pavilion`、`virtual_work`、`film_work` | 子域前缀隔离；slug 唯一约束分范围（venue/work/film 全局，pavilion 在已发布范围唯一/草稿按所有者）；`film_work` 由名单同步维护 |
| `roam` | `roam` | `city`、`place`、`route`、`route_stop`、`exploration_note`、`note_place` | `Place(city_id, slug)` 唯一；`route_stop` 顺序唯一；slug 唯一 |
| `atlas` | `atlas` | `data_layer`、`observation_batch`、`natural_event`、`region`、`custom_layer_preset`、`ingest_run`（运维） | 图层 `key` 唯一；事件 revision 保留；`ingest_run` 记录外部源最近成功/失败、数据状态与快照窗口 |
| `chronicle` | `chronicle` | `historical_period`、`civilization`、`historical_event`、`historical_person`、`historical_place`、`topic`、`topic_section` | 历史日期范围/不确定性结构化；`modern_place_ref` 仅存 UUID 引用不建外键 |
| `collection` | `collection` | `collection`、`collection_item`、`exploration_record` | 默认收藏集每用户唯一（部分唯一索引）；`collection_item(collection_id, entity_type, entity_id)` 唯一；`snapshot_json`/`snapshot_version` |
| `community` | `community` | `comment`、`rating`、`follow` | P2 预留；唯一约束按领域模型 |
| `notification` | `notification` | `subscription`、`notification` | P2 预留；去重键唯一 |
| `search` | `search` | `search_document` | 可重建投影；`entity_type+entity_id` 唯一；FTS + trigram GIN 索引 |
| `admin` | `admin` | `moderation_case`、`audit_entry`、`operation_setting` | `audit_entry` 只追加（应用层禁止 update/delete，DB 权限后置）；`operation_setting` 只允许白名单键 |

**跨 schema 规则**：

1. 不创建任何跨 schema 外键；表间引用用 UUID/`entity_type+entity_id` 值引用 + 应用层公开 API 校验；
2. 不在 SQL 中 JOIN 其他模块 schema；报表/重建按模块 API 分步读取；允许在同一连接中按顺序访问多个 schema（出于事务边界例外），但每条 SQL 只命中一个 schema；
3. 物理实现使用 `schema.table`；JPA 实体 `@Table(schema = "...")`；Flyway 通过 `spring.flyway.schemas` 检测或脚本显式 `schema.table`；数据库用户 MVP 为单应用账号，逻辑隔离由模块代码/架构测试/迁移约定保证（分角色最小权限后置 P2）；
4. `platform` schema 的会话表由 Spring Session 初始化 SQL/迁移维护，不放入业务迁移逻辑；与业务模块无外键。

### 4.2 主键、公共标识与 URL

| 项 | 规则 |
| --- | --- |
| 内部主键 | UUID v4（应用层生成，数据库 `uuid`），不暴露自增 ID，不可枚举 |
| 公开 URL 标识 | 城市、场馆、真实作品、虚拟展馆、影视作品、历史实体等按 `navigation-route-index.csv` 使用 `slug` 或 `:eventId`/`:personId`；slug 小写 ASCII kebab-case，全局或作用域内唯一（城市全局、地点 `city_id+slug`、虚拟展馆已发布范围唯一、作品全局唯一） |
| 路由参数 | 详情路径参数为 slug 或 UUID（以路由索引为准）；API 同时接受 UUID 与 slug 时以接口契约为准，不在前端推断主键类型 |
| `EntityRef` | `{entityType, entityId}`，`entityType` 使用受控枚举（`CITY`、`PLACE`、`REAL_VENUE`、`REAL_WORK`、`VIRTUAL_PAVILION`、`VIRTUAL_WORK`、`FILM_WORK`、`NATURAL_EVENT`、`HISTORICAL_EVENT`、`HISTORICAL_PERSON`、`CIVILIZATION`、`HISTORICAL_PLACE`、`TOPIC`、`ROUTE`、`EXPLORATION_NOTE`、`COLLECTION`、`USER` 等）；跨模块不传实体对象 |
| 乐观锁 | 可并发编辑聚合（`VirtualPavilion`、`Collection`、`Route`、`ExplorationNote`、`User` 等）带 `version` 字段；写请求携带期望版本或 `If-Match`，冲突返回 409 `ATLAS_VERSION_CONFLICT`；避免最后写入静默覆盖 |
| 时间与地理 | 时间戳 `timestamptz` 存 UTC；历史日期用结构化区间 + 文本说明（允许近似/不确定性）；坐标 `geometry(Point,4326)`，范围 `geometry(Polygon/MultiPolygon,4326)`，GiST 索引；距离计算用 `ST_Distance(geography)` / `ST_DWithin(geography)` 与统一辅助函数，直线距离明确标注为非实际路线 |
| 删除策略 | 公开内容以状态机（`WITHDRAWN`/`HIDDEN`/`SUSPENDED`）下架并保留来源追溯；用户私有内容删除按 Task 8.7 规则；`AuditEntry` 不可删除；`SearchDocument` 可重建/清理 |

### 4.3 迁移与事务

- **Flyway**：迁移文件放 `backend/src/main/resources/db/migration`，命名 `V<UTC时间戳>__<module>_<desc>.sql`（如 `V20270115090000__identity_init.sql`）；每个文件只操作一个模块 schema（`platform` 迁移除外，仅用于基础设施表）；禁止修改已应用迁移，修复用新迁移；
- **迁移测试**：Testcontainers 启动干净 PostgreSQL 18/PostGIS，执行全部迁移并校验 schema/扩展（`postgis`、`pg_trgm`）与约束；再验证 JPA 校验（`ddl-auto=validate`，禁止生产 `update`）；
- **事务边界**：默认 `READ_COMMITTED`；模块命令 `@Transactional` 位于模块应用服务；`app`/`admin` 仅对白名单用例开启事务；不在事务中调用外部 HTTP 或对象存储（上传先落临时/完成后写元数据；外部数据拉取在事务外，再短事务落库）；对同一聚合并发用乐观锁；幂等发布/撤回通过状态机+版本+唯一约束实现；
- **外部快照表**：`atlas.observation_batch`/`natural_event` 等保存 `source_id`、`data_status`、`observed_at`、`retrieved_at`、`revision`；`atlas.ingest_run` 记录 `source_key`、`last_success_at`、`last_attempt_at`、`last_error_code`、`consecutive_failures`、`next_allowed_at`；失败时保留旧批次不变；旧批次展示时由查询层根据 `now - last_success_at` 与陈旧窗口计算 `stale` 与 `DELAYED` 展示状态。

---

## 5. 认证、会话与权限

### 5.1 认证与会话

| 项 | 决策 |
| --- | --- |
| 方案 | Spring Security 7 + Spring Session JDBC（PostgreSQL `platform` schema）；服务端会话，不使用 JWT，不引入 Redis |
| Cookie | 名称 `ATLAS_SESSION`；`HttpOnly=true`；`SameSite=Lax`；生产 `Secure=true`；Path=`/`；仅同源发送；会话 ID 不写日志/URL |
| 会话生命周期 | 登录成功执行会话固定防护（轮换 session id）；默认空闲 8 小时后过期（可配置）；退出立即失效并删除服务端会话；用户被 `SUSPENDED` 时下一次请求即拒绝写入/访问受保护接口并吊销其会话（通过 `SessionRegistry`/查询或短缓存，Task 8.2 细化） |
| CSRF | `CookieCsrfTokenRepository`（Cookie `XSRF-TOKEN` 可被 JS 读取，仅作双提交令牌非机密）；前端在写请求携带 `X-XSRF-TOKEN` 头；登录/注册/退出/所有非 GET 请求均校验；生产仅同源无 CORS；开发 Vite 代理保持同源 |
| 密码 | Argon2id（Spring Security `Argon2PasswordEncoder`，需引入 BouncyCastle 依赖，版本随安全库锁定）；密码长度 8–128（服务端校验，超长拒绝防 DoS）；仅存哈希；不回显/不记录；注册与登录统一耗时策略降低枚举风险 |
| 登录失败限流 | 进程内 Caffeine 滑动窗口：同一账号+IP 15 分钟内失败 5 次后锁定 15 分钟（返回统一 429 `ATLAS_AUTH_RATE_LIMITED`），账号不存在与密码错误统一 401 提示；注册接口同 IP 限流；单实例 MVP 足够，多实例化时再考虑共享存储 |
| 安全回跳 | `returnTo` 仅允许站内白名单路径（必须以 `/` 开头且不以 `//` 开头，拒绝编码绕过/外站/危险协议）；否则回退 `/` 或 `/me` |
| 启动管理员 | 仅通过环境变量 `ATLAS_BOOTSTRAP_ADMIN_EMAIL`/`ATLAS_BOOTSTRAP_ADMIN_PASSWORD` 的显式种子命令创建；仅当系统无 ADMIN 时执行一次；不写日志、不入库明文；未提供则跳过并提示；注册/普通接口永不授予 ADMIN |
| 401/403 | 未登录访问受保护 API 返回 401 `ATLAS_UNAUTHENTICATED`；无权限/非所有者访问具体资源返回 404（避免存在性泄露）或 403 通用码（仅角色门禁，如非 ADMIN 访问 `/api/v1/admin/**`）；不返回堆栈/内部类名 |

**配置要点**：`SessionCreationPolicy.IF_REQUIRED`；`formLogin`/`httpBasic` 禁用；认证使用自定义 JSON 登录/注册端点（或 `AuthenticationFilter` 等价实现）写 SecurityContext 并保存到 Session；静态资源与 `/actuator/health` 公开，`/api/v1/admin/**` 需 `ADMIN`，`/api/v1/auth/**` 按端点公开/登录后可访问，其余 API 默认公开读、写需登录/角色/所有权。Spring Security 7 配置类位于 `app.security`。

### 5.2 角色、所有权与授权矩阵

| 主体 | 能力 | 关键限制 |
| --- | --- | --- |
| 访客 | 浏览公开 ATLAS/ROAM/MUSEUM/CHRONICLE/搜索/`/sources`/`/about` | 不能收藏/建路由/笔记/展馆；触发登录动作携带安全 `returnTo` |
| `EXPLORER` | 访问公开内容 + 管理自己的收藏集、路线、笔记、探索记录；浏览与收藏公开实体 | 不能进入 `/admin`；不能编辑他人内容；默认注册获得 |
| `CREATOR` | 在 `EXPLORER` 基础上创建/编辑/发布/撤回自己的虚拟展馆与展品 | 仅本人所有权；公开页始终「用户策展 · 虚拟展馆」；不能冒充真实机构；能力仅由 `identity.UserCapabilityService` 授予 |
| `ADMIN` | 访问 `/admin`；暂停/恢复已发布虚拟展馆；查看只追加审计；P1 只读来源/权利台账 | 不直接改表、不冒充所有者改正文；所有治理动作通过目标模块公开命令 + 写 `AuditEntry`；不能自助注册 |

**授权实现层次**：

1. **路由级**（`@PreAuthorize` / SecurityFilterChain）：是否登录、是否要求 `ADMIN`；
2. **用例级**（模块应用服务）：所有权（`ownerId == currentUserId`）、状态机（草稿才能改、已发布才能撤回/暂停）、能力（发布虚拟展馆需 `CREATOR`）；
3. **数据级**（仓储查询）：公开查询强制过滤 `publish_status=PUBLISHED` 且非 `HIDDEN`/`SUSPENDED`；私有内容查询必须带 `ownerId` 参数；
4. **对象级**（`media`）：公共媒体流式接口校验资产 `READY` + `RightsRecord` 可公开；owner 管理接口校验归属；对象键永不返回客户端。

**首次创建虚拟展馆授予 CREATOR 时序**：

```mermaid
sequenceDiagram
    actor U as 已登录 EXPLORER
    participant W as app.web
    participant UC as app.CreateVirtualPavilionUseCase
    participant ID as identity.UserCapabilityService
    participant MU as museum.VirtualPavilionCommandService
    participant PG as PostgreSQL

    U->>W: POST /api/v1/museum/virtual/pavilions (CSRF + 表单)
    W->>UC: createDraft(userId, cmd)
    UC->>ID: grantCreatorIfAbsent(userId)
    ID->>PG: 插入 capability_grants（唯一约束，幂等）+ 授予 CREATOR
    UC->>MU: createDraft(userId, cmd)
    MU->>PG: 校验输入 + 写 virtual_pavilion DRAFT
    alt 全部成功
        PG-->>U: 201 Created（草稿摘要）
    else 任一步失败
        PG-->>UC: 回滚整个本地事务
        UC-->>W: DomainError
        W-->>U: ProblemDetail（校验/冲突/错误码）
    end
```

> 说明：`grantCreatorIfAbsent` 的授予历史写入 `identity` 自有表（记录 `userId`、原因 `FIRST_VIRTUAL_PAVILION`、时间、是否已存在），用于 Task 1.6 要求的“用户历史/审计”；不与 `admin.AuditEntry` 混用，避免依赖 `admin`。后续请求 Security 重新加载权限即可看到 `ROLE_CREATOR`；当前创建响应不需要重新登录。

---

## 6. API 契约与错误模型

### 6.1 REST 约定

| 项 | 约定 |
| --- | --- |
| 基础路径 | `/api/v1`；JSON UTF-8；资源名复数 kebab-case（如 `/api/v1/museum/virtual/pavilions`） |
| 认证端点 | `POST /api/v1/auth/register`、`POST /api/v1/auth/login`、`POST /api/v1/auth/logout`、`GET /api/v1/auth/me`；登录成功返回当前用户摘要 + 角色；`me` 返回 `id`、`handle`、`roles`、`capabilities` 等非敏感字段；不返回邮箱给其他用户 |
| 读接口 | 仅公开字段；列表分页 `page`（0-based，默认 0）+ `size`（默认 20，最大 50 或 100 按端点，搜索最大 50）+ `sort` 白名单；返回 `items`、`page`、`size`、`total`、`hasNext`；时间参数 ISO-8601 带时区/UTC，服务端统一转 UTC |
| 写接口 | 幂等语义：发布/撤回/暂停/恢复/收藏添加/移除等重复调用返回当前状态或 200/204 一致结果；创建展馆/路线/笔记等以 `Idempotency-Key` 可选？MVP 通过数据库唯一约束 + 客户端防重复提交兜底；关键资源可用 `version` 乐观锁返回 409；写请求必须带 CSRF 头 |
| 媒体上传 | `POST /api/v1/media` multipart/form-data，仅登录用户；返回 `201` 资产摘要（id、width、height、mime、variants 的 URL 路径），不返回对象存储键；服务端限制请求体大小，超限返回 413 `ATLAS_PAYLOAD_TOO_LARGE` |
| OpenAPI | springdoc-openapi 3.3.0 生成 OpenAPI 3.1；`/v3/api-docs` 开发/文档 profile 可访问，生产按配置关闭或仅 ADMIN；前端通过 `openapi-typescript` 生成类型（Task 3.6 验证）；契约测试保证实现与文档一致 |
| 实时推送 | MVP 不引入 SSE/WebSocket；ATLAS 事件页基于 TanStack Query 定时刷新（如 60s）与手动刷新；P2 Task 9.2 再评估 |

### 6.2 错误模型（RFC 9457）

所有 4xx/5xx 返回 `application/problem+json`：

```json
{
  "type": "urn:atlas:problem:validation-failed",
  "title": "请求校验失败",
  "status": 400,
  "detail": "请检查标记的字段",
  "instance": "/api/v1/roam/cities/paris/routes",
  "code": "ATLAS_VALIDATION_FAILED",
  "traceId": "b7c2d9f4e1a3",
  "errors": [{"field": "title", "code": "REQUIRED", "message": "标题不能为空"}]
}
```

| HTTP | 稳定业务码示例 | 场景 | 页面行为 |
| --- | --- | --- | --- |
| 400 | `ATLAS_VALIDATION_FAILED`、`ATLAS_MALFORMED_REQUEST` | 字段校验/JSON 解析失败 | 表单字段错误提示；不返回堆栈 |
| 401 | `ATLAS_UNAUTHENTICATED`、`ATLAS_AUTH_INVALID_CREDENTIALS` | 未登录/登录失败（统一提示，不区分账号是否存在） | 跳转登录并保留安全 `returnTo` |
| 403 | `ATLAS_FORBIDDEN`、`ATLAS_ROLE_REQUIRED` | 角色门禁/CSRF 失败 `ATLAS_CSRF_INVALID`（403） | 通用无权限说明；不泄露资源细节 |
| 404 | `ATLAS_NOT_FOUND` | 不存在、未公开、非所有者访问私有资源统一返回 | 404 页面（含返回世界/搜索/首页入口） |
| 409 | `ATLAS_VERSION_CONFLICT`、`ATLAS_DUPLICATE_RESOURCE`、`ATLAS_INVALID_STATE` | 乐观锁/唯一冲突/状态机不允许（如空展馆发布） | 提示刷新或修正状态 |
| 413 | `ATLAS_PAYLOAD_TOO_LARGE` | 上传/请求超限 | 上传大小提示 |
| 415 | `ATLAS_UNSUPPORTED_MEDIA_TYPE` | 非 JPEG/PNG/WebP 或伪造 MIME | 明确支持格式 |
| 422 | `ATLAS_RIGHTS_INVALID`、`ATLAS_SOURCE_REQUIRED`、`ATLAS_PUBLISH_GATE_FAILED` | 版权/来源/发布门禁失败 | 显示缺失项与处理建议，不展示内部数据 |
| 429 | `ATLAS_RATE_LIMITED`、`ATLAS_AUTH_RATE_LIMITED` | 限流/登录失败过多 | 稍后重试提示 |
| 500 | `ATLAS_INTERNAL_ERROR` | 未预期服务端错误（日志含 traceId，响应不含细节） | 通用 500 页面 + 返回入口 |

**安全响应头**：Spring Security 默认 + 定制 CSP（`default-src 'self'`；`img-src 'self' data: blob: https://tiles.openfreemap.org https://*.tile.openstreetmap.org` 按实际瓦片域名白名单；`style-src 'self' 'unsafe-inline'` 视 CSS/MapLibre 需要评估；`script-src 'self'`；`connect-src 'self'` + 瓦片域名；`worker-src 'self' blob:` 兼容 MapLibre worker；`frame-ancestors 'none'`）；`X-Content-Type-Options: nosniff`；`Referrer-Policy: strict-origin-when-cross-origin`；生产 HSTS；不暴露 `X-Powered-By`。CSP 必须在 Task 3.3/3.6 用真实地图与 SPA 构建验证，不使用宽松 `*`。

---

## 7. 外部数据适配、缓存与降级

### 7.1 统一接入规则

1. **请求路径无外部依赖**：页面/API 只读本地数据库；外部数据由定时任务或显式导入/种子任务拉取；地图瓦片是唯一浏览器直连外部的资源；
2. **适配器归属**：消费该数据的模块拥有端口与适配器——`atlas.internal.external`（USGS、EONET、NASA GIBS P1、Open-Meteo P1）、`museum.internal.external`（博物馆 API 策展导入）、`chronicle`/`roam` 离线策展导入；`media` 提供来源/权利/媒体登记 API；
3. **HTTP 客户端**：Spring MVC 阻塞栈 + 虚拟线程可选启用；使用 `RestClient`；连接超时 3s、读取超时 8s、响应体大小上限（如 5 MB）；GET 仅对网络错误/5xx/429 最多重试 1 次并带抖动退避（约 300ms–1s），4xx（除 429）不重试；遵守 `Retry-After`（若提供且不超过上限，否则跳过/标记限流）；设置可识别的 `User-Agent: ATLAS/0.x (+repo URL)`；
4. **每源隔离**：每个来源独立调度周期、独立 `ingest_run` 状态与失败计数、独立限流/退避；单源失败不影响其他源、页面或其他模块；同一时刻同一来源任务通过 PostgreSQL advisory lock 防重叠（单实例 MVP 亦可本地锁，DB 锁为多实例留余地）；
5. **白名单与 SSRF 防护**：外部主机/路径模板硬编码在适配器配置白名单；**不接受用户提交 URL**；禁止访问私网/环回/链路本地地址（解析后校验 IP），仅 HTTPS；API key 只从环境变量读取，不写入 `SourceRecord`/日志/响应；
6. **数据归一化与来源**：每批数据写入 `source_id`、`data_status`、`observed_at`、`retrieved_at`、`revision`、`checksum`；更新以 revision/批次追加，发布后不原地改写观测；源数据异常超阈值（如批量格式错误）整批拒绝并记录错误，不部分污染；
7. **缓存**：Caffeine 仅用于无害的公开元数据/配置短缓存（TTL 1–5 分钟，最大条目与权重上限）；不缓存用户私有数据；外部数据持久快照在模块表，不依赖内存缓存；Node/前端 TanStack Query 缓存只作 UI 层，staleTime 按端点配置，搜索/收藏等敏感状态短缓存或失效重取。

### 7.2 分来源策略

| 来源 | 消费模块 | 拉取方式与频率 | 超时/重试 | 允许陈旧窗口与降级 | 数据状态 |
| --- | --- | --- | --- | --- | --- |
| USGS GeoJSON Feeds（近 24h/7d 地震） | `atlas` | 调度每 5 分钟拉取；手动刷新可触发但服务端限频 | 3s/8s；GET 1 次重试 | 最近成功快照 ≤24h 展示为 `DELAYED` + `stale=true`；>24h 或从未成功则空态（说明源不可用与最后尝试时间），不伪造事件 | 实时批次 `REALTIME`；陈旧展示 `DELAYED` |
| USGS Catalog（可选查询） | `atlas` | 仅按需服务端定时/管理导入，不在用户请求时直连 | 同上 | 无快照则明确不可用；查询结果缓存 ≤5 分钟 | `HISTORICAL`/`DELAYED` 按结果时间 |
| NASA EONET v3 事件 | `atlas` | 调度每 15 分钟拉取开放/关闭事件 | 同上 | 最近成功 ≤24h 以 `DELAYED` 展示；更久空态；原始来源提供方与链接必须保留 | `REALTIME`/`DELAYED` |
| NASA GIBS（P1，默认关闭） | `atlas` | 配置开关开启后按图层日期/瓦片 URL 由前端或刷新任务，仅非商业配置；显示署名与日期 | 前端瓦片失败隐藏图层并提示 | 图层不可用不影响底图与列表 | `HISTORICAL`/`REALTIME` 按图层 |
| Open-Meteo Free（P1，默认关闭） | `atlas` | 非商业配置且显式开启；每 10–15 分钟拉取；显示「Weather data by Open-Meteo.com」与 CC BY 4.0 链接 | 3s/8s；1 次重试 | 快照 ≤6h `DELAYED`；商业化部署配置校验直接拒绝启用 | `REALTIME`/`DELAYED` |
| 自托管 OSRM（P1，默认关闭） | `roam` | 由部署方自托管服务提供；仅显式配置后启用；一次路线矩阵查询 | 3s/8s；失败不重试超过 1 次 | 失败回退直线距离估算并标注非实际路线；不展示伪路线 | `DELAYED`/估算标注 |
| OpenFreeMap / OSM 瓦片 | 前端 ATLAS/ROAM | 浏览器直连（公共实例无 SLA）；不代理 | 前端瓦片失败事件 | 显示「基图暂不可用」，列表/筛选/搜索/详情照常可用；始终显示 OpenFreeMap/OSM 署名 | 不适用，非业务数据 |
| 博物馆开放 API（Met/Cleveland/AIC 等） | `museum`/`media` | 离线/种子导入 + 管理端限量同步；不在用户请求时访问 | 导入脚本 3s/8s、1 次重试、并发限流 | 已导入内容本地提供；导入失败保留旧数据并报告缺失；无快照不伪造作品 | 按来源标注（真实馆藏为来源数据；无实时状态则不加 REALTIME 标记） |
| Europeana/Wikimedia Commons 等 | `media`/策展导入 | 仅在 Task 1.5 条件允许且逐条权利核验后导入；否则不启用 | 同上 | 权利不明即拒绝；不使用占位冒充 | 来源/权利记录决定 |
| Wikidata | 离线策展 | 只用于人工核对元数据，不做运行时依赖 | — | — | 不作为公开事实唯一来源 |
| 明确拒绝：TMDB、Nominatim 公共实例、OSRM Demo | — | 禁止配置/代码引用 | — | — | — |

> 外部源的最终许可/配额以 `docs/research/data-source-registry.csv` 与各模块接入前复核为准；本表是架构行为约定，不替代法律意见。Task 1.5 已拒绝的来源不得因实现方便重新引入。

### 7.3 失败状态与前端呈现

| 状态 | 判定 | 展示 |
| --- | --- | --- |
| 正常实时 | 最近成功在新鲜窗口内 | `REALTIME·刚刚/时间` 徽标 + 来源链接 |
| 延迟/陈旧 | 最近成功在允许陈旧窗口内但超过新鲜窗口，或本次拉取失败 | `DELAYED·快照于 <时间>` + `stale=true` 提示 + 来源链接；列表/地图/详情一致 |
| 历史 | 归档/按日期查询结果 | `HISTORICAL·观测于 <时间>` |
| 演示 | 仅测试/演示夹具，明确标记 | `DEMO·示例数据`，不混入真实内容 |
| 不可用 | 无任何快照或超过允许窗口 | 空态/降级态：说明「数据源暂不可用，最后尝试 <时间>」，提供重试/查看来源；不显示旧数据冒充实时，不返回 500 白屏 |

---

## 8. 搜索、收藏与治理数据流

### 8.1 搜索投影（`search` schema）

**表结构（逻辑）**：`search_document`（`id`、`entity_type`、`entity_id`、`world`、`title`、`subtitle`、`summary`、`keywords` 文本/数组、`route_path`、`data_status`、`has_source`、`updated_at`、`search_vector tsvector`、`status`）。`UNIQUE(entity_type, entity_id)`；`GIN(search_vector)`；`GIN((title || ' ' || coalesce(subtitle,'')) gin_trgm_ops)`。中文/多语言用 PostgreSQL 简单配置（`simple`）+ trigram 匹配，种子规模不引入外部分词器；Task 3.6 验证中英文查询效果。

**索引范围**：仅公开且已发布/未隐藏的：城市、地点、路线（公开）、笔记（公开，P2 范围按 Task 1.6 中笔记 P0 可搜索？Task 1.6 S-01 列出的可检索实体不含笔记/路线，以 S-01 为准，MVP 索引城市、地点、真实场馆/作品、公开自然事件、历史事件/人物/文明、已发布虚拟展馆/影视条目、公开收藏集/用户主页按 P2 可隐藏；实现按 `search` 投影契约与验收 S-01 执行，不超范围暴露风险）。不索引草稿、私有、暂停、撤回、隐藏内容；公开用户主页/评论等为 P2，默认不建索引入口。

**更新流程（发布/撤回/暂停/恢复）**：

```mermaid
sequenceDiagram
    participant APP as app.web / 模块命令
    participant MOD as 领域模块（如 museum）
    participant PG as 模块 schema
    participant EV as Spring 应用事件（事务内）
    participant SRCH as search 监听器
    participant SPG as search.search_document

    APP->>MOD: publish/withdraw/suspend/restore 命令
    MOD->>PG: 更新聚合状态（发布/撤回/暂停/恢复）
    MOD-->>EV: 发布公开领域事件（如 VirtualPavilionPublished/Unpublished/Suspended）
    EV->>SRCH: 同步 @EventListener（同一线程/事务）
    alt 发布/恢复
        SRCH->>SRCH: 通过公开查询/事件摘要组装 SearchDocument
        SRCH->>SPG: UPSERT search_document（status=INDEXED）
    else 撤回/暂停/下架
        SRCH->>SPG: 清除可检索字段并置 REMOVED（或物理删除），不在查询返回
    end
    Note over MOD,SPG: 监听器异常 → 整个业务事务回滚，避免发布成功但索引残留
    PG-->>APP: 提交成功
```

- 使用 Spring `ApplicationEventPublisher` 在**模块事务内**发布事件；`search` 监听器用同步 `@EventListener`（或同事务 `BEFORE_COMMIT` 监听器）写入投影，与业务同提交/回滚；**不是** `AFTER_COMMIT` 异步事件；
- `search` 只依赖上游 `api` 事件记录与公开查询接口（契约由上游 `api` 暴露，符合 E22–E28 的 `projection_contract`）；不引用上游 `internal`、不跨 schema 查询；
- 事件失败策略：投影写入失败导致业务事务回滚（MVP 可接受且保证无残留）；若未来事件通知（P2）需容错，再启用持久化事件发布表，不影响搜索强一致；
- **幂等重建**：`SearchIndexRebuildService` 通过各模块公开查询分页拉取公开实体，批量 upsert，删除无主文档；可通过管理命令/CLI 触发并在启动自检中记录差异；用于迁移、故障恢复与测试 `S-03`；
- 查询：`q` 去空白后长度 2–100；`type/world` 过滤；`page` + `size`（最大 50）；空/过短查询返回提示与推荐动作；无结果给予明确说明；不调用 Nominatim；查询异常返回空态友好错误（不返回堆栈）。

### 8.2 收藏与 `EntityRef` 解析

- `collection` 拥有 `Collection`、`CollectionItem`、`ExplorationRecord`；条目存 `EntityRef` + `DisplaySnapshot`（标题、副标题、缩略图引用、路由路径、world、快照时间）；
- 添加条目时 `collection` 调用 SPI `EntitySummaryResolver.resolve(ref)`（`app.adapter.CollectionEntitySummaryResolver` 实现），由实现调用对应模块公开查询 API 验证实体**当前公开且可用**；私有/草稿/不存在返回不可用，不写入收藏（可返回统一 404/422 不泄露存在性）；
- 展示收藏集时 `app`/`collection` 再次通过解析器刷新可用性：目标撤回/私有化/暂停/删除后，条目保留但显示泛化文案「该内容已不可用或已撤回」，不泄露标题/摘要/缩略图，并提供移出收藏操作；用户私有收藏集不进入搜索、不公开；
- 默认收藏集：每个用户有且仅有一个（唯一部分索引），不可删除/重命名；自定义收藏集可重命名/删除（需确认）；公开收藏集 P2 默认不开放，避免隐私泄露；
- 路由/笔记/虚拟展馆的 `ownerId` 授权在各自模块校验，不依赖集合模块。

### 8.3 管理治理与审计

- 管理员入口仅 `/api/v1/admin/**`（`ROLE_ADMIN`）；`/admin` 前端路由守卫；非 ADMIN 访问前端显示通用 403/404 页面，不加载管理数据；
- **暂停/恢复虚拟展馆**：`app.web.admin` → `admin.ModerationService`（`@Transactional`）→ `museum.VirtualPavilionModerationService.suspend(id, reason, actorId)`（校验状态、写 `SUSPENDED`、发布事件）→ `search` 同步移除投影 → `admin` 追加 `AuditEntry`（`actorId`、`action=SUSPEND_VIRTUAL_PAVILION`、`targetType=VIBR` 等受控枚举、`targetId`、`reason`、`outcome`、`traceId`、`occurredAt`、脱敏摘要）；任一步失败整体回滚；
- 恢复同理，恢复后按原发布状态可见；不会把草稿/未发布展馆“恢复”为公开；
- `AuditEntry` **只追加**：应用层无更新/删除 API，仓储不暴露 update/delete，Task 8.7 可加数据库权限/触发器防篡改；不记录密码、Cookie、令牌、完整邮箱或正文原文；
- 审计列表/查询 `/api/v1/admin/audit` 分页只读，仅 ADMIN；P1 来源/版权只读台账也走 ADMIN 权限并复用 `media` 公开查询；
- 其他治理（用户停用、来源/权利复核、评论隐藏 P2 等）均走“目标模块公开治理命令 + 同事务审计”模式。

### 8.4 媒体上传与权利门禁（概览，详细决策见 ADR-0009）

1. 登录用户 POST multipart 到 `/api/v1/media`；Servlet 容器与过滤器限制总请求 ≤5 MiB；控制器以流式写临时文件；
2. `media` 校验魔数/容器头（JPEG `FF D8 FF`、PNG 签名、WebP `RIFF....WEBP`），拒绝伪造 MIME；
3. TwelveMonkeys 解码（JPEG/PNG/WebP；WebP 只读）；限制最大宽高（如 8192px）与总像素（≤40MP），拒绝多帧/异常文件，防解压炸弹；
4. 重编码生成 `display`（长边 ≤1600px，JPEG/PNG，保留必要透明度）与 `thumb`（长边 ≤480px）；剥离 EXIF/GPS/ICC 中不必要元数据；原图不公开展示，仅私有保留用于追溯；
5. 计算 SHA-256；同一所有者相同校验和+mime 的 READY 资产可复用（去重），不跨用户复用避免存在性侧信道；对象 key：`{env}/{ownerId}/{assetId}/original|display|thumb.{ext}`，UUID 不可枚举；
6. 对象写入 RustFS 私有桶；元数据与状态 `UPLOADED → PROCESSING → READY`；失败置 `FAILED/QUARANTINED` 并清理（对象删除失败有补偿清理日志）；
7. 权利记录：外部导入/策展资产须有 `RightsRecord`（`VERIFIED`/`PUBLIC_DOMAIN`/`OWNED`/`PROVIDER_TERMS` 且署名满足）；用户虚拟展品必须填权利声明，`media` 创建/更新 `RightsRecord`（权利人为上传者、声明内容、状态按校验结果；未达到可公开状态只能使用占位且发布被拒）；`UNKNOWN/PENDING/RESTRICTED/EXPIRED` 一律不可公开；
8. 公共读取 `GET /api/v1/media/{assetId}/{variant}`：仅 `display`/`thumb`；校验资产 `READY`、公开标记、权利可公开；从 RustFS 流式返回并设置 ETag/`Cache-Control`；不暴露原始对象 URL、不使用公开预签名 URL；owner 私有原图访问需登录且校验归属；
9. 发布门禁：虚拟展馆/作品、真实作品、路线/笔记媒体等发布或导入时，由模块应用服务调用 `media.api.RightsRecordService.assertPublishable(assetId)`（或批量摘要查询），失败抛 `ATLAS_RIGHTS_INVALID`/`ATLAS_PUBLISH_GATE_FAILED`；事实型内容必须校验 `SourceRecord` 存在且 `status=ACTIVE/STALE`（按规则）并有 URL/采集时间；门禁不通过不得通过前端绕过。

### 8.5 虚拟展馆发布/撤回/暂停路径摘要

| 动作 | 前置校验（模块内 + 公开 API） | 写入 | 搜索/公开效果 | 验收 |
| --- | --- | --- | --- | --- |
| 创建草稿 | 已登录；标题/主题/介绍校验；首次创建由 `app` 授予 `CREATOR` | `museum.virtual_pavilion` 状态 `DRAFT`；identity 能力历史 | 不索引、不公开 | `I-02`、`MV-01` |
| 编辑/排序/主题/封面 | 仅所有者；乐观锁 `version`；作品权利声明必填 | `virtual_pavilion`/`virtual_work` 更新 | 草稿标签；公开页仍不可访问 | `MV-02`、`MV-03` |
| 发布 | 所有者 + 至少 1 件可用作品 + 标题/主题 + slug 唯一 + 媒体权利通过 + 来源（如事实性说明） | 状态 `PUBLISHED`；发布事件 | `search` 同步插入文档；公开页可访客访问 | `MV-04`、`MV-05` |
| 撤回 | 所有者；状态允许 | `UNPUBLISHED`；事件 | 公开访问立即 404；搜索删除/清空；收藏显示不可用 | `MV-04`、`U-01`、`S-03` |
| 管理员暂停/恢复 | ADMIN；状态机；`ADMIN` 不得冒充所有者 | `SUSPENDED`/恢复原状态；`AuditEntry` 同事务 | 暂停：公开页不可见/审核态；搜索移除；恢复：重建投影 | `AD-02` |
| 影视名单同步 | 仅解析 `data/curation/film-tv-list.txt`；空名单空态；非法行报行号；冲突人工处理；不使用 TMDB | `film_work` 状态 `CURATED_READY`/`PARTIAL`/`WITHDRAWN` | 移除条目→`WITHDRAWN` 从公开与搜索移除；收藏不可用 | `MF-01`–`MF-04` |

---

## 9. 前端架构与 WebGL 降级

### 9.1 技术组成与职责

| 关注点 | 选型 | 约定 |
| --- | --- | --- |
| 构建/语言 | Vite 8.4 + React 19.3 + TypeScript 6.0（strict） | 纯 SPA；无 Next.js/SSR；路由级 `React.lazy`；构建时注入 `VITE_API_BASE`（默认空=同源 `/api`）与 `VITE_MAP_STYLE_URL` 等公开配置 |
| 路由 | React Router 8.5 数据路由 | 61 条路由按 `navigation-route-index.csv` 落地；只暴露 Task 1.6 允许的 48 P0 + 1 P1 入口；P2 路由不注册或隐藏且不产生空壳链接；页面级 ErrorBoundary + 404/403 页面 |
| 服务器状态 | TanStack Query 5.108 | 所有 API 读/写走 Query/Mutation；按端点设 staleTime；失效刷新（发布/撤回后更新相关 query）；不在客户端持久化敏感数据 |
| 本地/全局状态 | React Context + URL Search Params + 组件状态 | 筛选、时间范围、图层开关、搜索词、上下文返回参数以 URL 为可分享来源；不引入 Redux/Zustand；仅 UI 偏好（如面板折叠）可存 localStorage |
| 地图 | MapLibre GL JS 6.23 | ATLAS 首页 globe 投影；ROAM 城市 mercator 投影；单页仅一个地图实例；MapLibre worker/CSS 由 Vite 打包本地资源，无 CDN；样式源与署名按 Task 1.5 |
| 非地理 3D | @react-three/fiber 9.8 + 匹配 Three.js | 仅 MUSEUM 虚拟展馆/主视觉的移除非地理沉浸（可选），**不与 MapLibre 同页**；只做渐进增强，默认 DOM 画廊可用；3D 块独立 `React.lazy` |
| UI 动效 | Motion for React 15 | 默认；`LazyMotion`/按需引入控制包体；尊重 `prefers-reduced-motion`；页面切换不阻塞导航；GSAP/ScrollTrigger、Lenis 不默认安装 |
| 样式/设计系统 | CSS Variables 令牌 + CSS Modules | 基于 Task 2.x 定稿的品牌令牌（颜色/字阶/间距/圆角/材质/阴影/动效时长）；禁止 Tailwind 模板感；Liquid Glass 材质仅用于导航/浮层等指定层级，不整站玻璃；焦点环、对比度、三视口断点统一 |
| 测试 | Vitest + Testing Library + Playwright | 组件/逻辑单测；E2E 黄金路径 + 三视口 + 键盘 + WebGL 禁用；`@axe-core/playwright` 可访问性；不把快照当唯一断言 |

### 9.2 渲染边界与 WebGL 降级

**能力检测**：`useWebGLSupport()` 在挂载前尝试创建 canvas WebGL2/WebGL 上下文并监听 `webglcontextlost`/`webglcontextrestored`；支持时动态 import 地图/3D 模块；失败立即渲染降级视图，不下载 MapLibre/Three 大块（先检测再 import）。

| 页面/场景 | 主渲染 | 无 WebGL / 地图初始化失败 / context lost | 必须保留的能力 |
| --- | --- | --- | --- |
| `/` ATLAS 地球 | MapLibre globe + 事件标记/图层 | 降级为「事件列表 + 城市目录 + 图层开关 + 时间筛选」DOM 视图；显示说明与重试按钮；不显示空白 canvas | 搜索、事件筛选/列表、进入城市/区域/事件、来源与状态徽标 |
| `/atlas/...` 事件/区域 | MapLibre（若有定位）+ 详情面板 | 详情与来源完整可读；地图替换为坐标/区域信息卡与返回入口 | `A-02`–`A-07` |
| `/roam/:citySlug` | MapLibre mercator + 标记/列表联动 | 列表/分类筛选仍完整；标记点击改为列表项展开/选中；可进入详情 | `R-01`–`R-03` |
| ROAM 路线 | 地图预览可选 + DOM 站点列表/拖拽排序 | DOM 列表支持拖拽与键盘上/下按钮重排；距离估算仍可计算展示 | `R-04`、`R-05`、`G-04` |
| 虚拟展馆公开页 | DOM 画廊 + 可选 R3F 沉浸（同一时刻一种） | 始终可用的画廊/文字列表视图；展品顺序/主题/封面/权利声明可见；无展板空白 | `MV-03`、`MV-05`、`MV-06` |
| 展馆工作台 | DOM 布局编辑/排序/主题选择 | 本身不依赖 WebGL；3D 预览仅增强；拖拽必须有键盘等价按钮 | `MV-03`、`G-04` |
| CHRONICLE 时间轴 | SVG/DOM 时间轴 + 地图/列表 | 时间轴切换驱动列表/文明/事件/人物同步；无地图仍可用文本/2D 示意 | `C-01`–`C-05` |
| 影视展馆 | DOM 列表/详情/占位 | 完全无 3D/地图依赖；空名单诚实空态 | `MF-01`–`MF-04` |

**错误与空态规范**：

- 路由级 ErrorBoundary 捕获渲染错误，显示所属世界、搜索/首页入口与 traceId（不含堆栈）；
- 404/403/500 页面不显示内部类名/SQL/密钥；API 错误统一映射为可读提示；
- 图片破图有占位与 alt；媒体加载失败显示占位与说明；
- 所有异步加载有 loading/empty/error 三态；不无限转圈或无限重试；外部数据状态徽标（实时/延迟/历史/Demo）全局一致；
- 移动端 390×844、平板 768×1024、桌面 1440×900 无横向溢出；地图/3D 在移动端遵循触控与降级；音乐 `/museum/music` 仅 Coming Soon 静态页，无播放器/曲库/管理入口。

### 9.3 API 客户端与安全

- `fetch` 封装：`credentials: 'include'`，同源；请求携带 `X-Request-Id` 由前端或后端生成；写请求从 `XSRF-TOKEN` Cookie 读取并设置 `X-XSRF-TOKEN`；401 统一跳转登录并带安全 `returnTo`（只允许站内路径）；403/404 按页面处理；
- 不把 token 放入 localStorage；不在前端保存密码/敏感资料；错误提示不回显敏感后端消息；
- 文本均以 React 文本节点渲染（自动转义），禁止 `dangerouslySetInnerHTML`；如未来引入 Markdown，必须 sanitize 后再渲染；
- 环境变量 `VITE_*` 仅放公开配置，绝不放密钥；构建产物不得包含 API key/管理口令。

---

## 10. 媒体、对象存储与上传流水线

（详见 ADR-0009；本节补充存储与代码边界）

- **桶与密钥**：RustFS 私有桶 `atlas-media`（env 可覆盖）；禁止匿名公共读；CORS 仅后端；开发端口 9000/9001，生产只允许应用网络访问；对象键 `{env}/{ownerId}/{assetId}/{variant}.{ext}` 不含原始文件名/PII；服务端生成；
- **访问路径**：客户端→`app` 媒体控制器→`media` 应用服务校验→`ObjectStoragePort`→RustFS；媒体控制器不直接依赖 AWS SDK；`media.internal.infrastructure.storage` 实现适配（AWS SDK v2 S3，path-style）；
- **上传流水线**：临时文件/内存阈值→魔数与解码校验→像素上限→重编码 display/thumb→SHA-256→S3 写入→元数据落库；任何一步失败清除已写对象并置失败状态；
- **原始文件**：仅私有保存，不通过公开接口返回；保留供来源/版权核验；`READY` 后文件与校验和不可变，替换即新资产；
- **媒体引用**：各内容聚合只存 `MediaAsset` ID/`MediaRef`；发布门禁通过 `media.api` 校验，内容模块不直接访问对象存储或媒体表；
- **去重**：同所有者、同 sha256+mime 的 READY 资产复用，避免重复上传；不同用户不共享资产元数据，避免存在性泄露；
- **清理**：未绑定/失败的上传临时资产由定时任务清理（后续任务）；删除走引用检查，不直接删仍被公开内容引用的资产。

---

## 11. 运行、配置、测试与可观测性

### 11.1 本地运行与配置（Task 3.x 落地）

| 环境 | 组成 | 端口/命令（规划） |
| --- | --- | --- |
| 开发 | Vite dev server + Spring Boot（local profile）+ Compose 基础设施 | `docker compose -f infra/compose.yaml up -d`；`cd backend && ./mvnw spring-boot:run`；`cd frontend && npm run dev`；访问 `http://localhost:5173`；Vite 代理 `/api` → `http://localhost:8080` |
| 演示/单机生产-like（P2 前） | 构建前端→拷入 Spring Boot `static/`（或外部静态目录）→一个 JAR + Compose（PostgreSQL + RustFS） | `./mvnw -Pprod package` 产出单 JAR；后端同源托管 SPA 与 `/api/v1`；仍不引入 Nginx（P2 再加 HTTPS/反向代理） |
| CI | Compose/Testcontainers 提供 PostgreSQL 18/PostGIS + RustFS；后端与前端容器或 runner 原生 | Task 3.8 配置 GitHub Actions：后端 verify + 前端 lint/typecheck/test/build + Playwright E2E + 依赖审计 |

**环境变量（`.env.example` 仅占位，不含真实值）**：

| 变量 | 必需 | 说明 |
| --- | --- | --- |
| `ATLAS_DB_URL` / `ATLAS_DB_USERNAME` / `ATLAS_DB_PASSWORD` | 是 | PostgreSQL/PostGIS 连接；本地默认指向 Compose |
| `ATLAS_STORAGE_ENDPOINT` / `ATLAS_STORAGE_ACCESS_KEY` / `ATLAS_STORAGE_SECRET_KEY` / `ATLAS_STORAGE_BUCKET` | 是 | RustFS S3 连接；bucket 默认 `atlas-media`；密钥不提交 |
| `ATLAS_PUBLIC_BASE_URL` | 是（生产/演示） | 生成公开链接、CSP/Cookie 策略；本地默认 `http://localhost:5173`/`8080` |
| `ATLAS_BOOTSTRAP_ADMIN_EMAIL` / `ATLAS_BOOTSTRAP_ADMIN_PASSWORD` | 否（仅首次种子） | 显式创建首个 ADMIN；缺失则跳过；不写入日志 |
| `ATLAS_INGEST_*`（各源开关/间隔） | 否 | 外部源调度配置；P1 源默认关闭；配置校验禁止生产 P1 违约项 |
| `ATLAS_OPTIONAL_GEOCODING` 等 | 否 | 不引入 Nominatim；仅保留明确允许的白名单配置 |
| `VITE_API_BASE` / `VITE_MAP_STYLE_URL` | 否 | 前端构建时公开配置，默认同源与 OpenFreeMap 样式 URL |

配置绑定使用 `@ConfigurationProperties` + Bean Validation；缺失必需配置启动失败并给出可操作提示（`I-04`、`Q-01`）；**不提供任何默认生产密钥**。开发 profile 可提供本地非敏感默认值但数据库/存储密钥须来自 `.env` 或 Compose 默认非生产账号说明。

### 11.2 测试策略

| 层 | 工具/范围 | 必测内容 | 验收映射 |
| --- | --- | --- | --- |
| 后端单元 | JUnit 5 + AssertJ + Mockito | 聚合不变量（发布至少 1 作品、路线 ≥2 站同城不重复、收藏唯一、历史日期范围）、状态机、距离计算、文件名解析（影视名单）、错误码映射 | `Q-02`、各域 |
| 架构测试 | Spring Modulith `ApplicationModules.verify()` + ArchUnit | 39 条边、无环、`internal` 不可访问、`app` 不被依赖、跨模块实体/仓储禁止、白名单事务用例限定 | `Q-02`；ADR-0002 |
| 后端集成 | `@SpringBootTest` / `@ApplicationModuleTest` + Testcontainers PostgreSQL 18/PostGIS（及 RustFS） | Flyway 迁移、JPA 映射、PostGIS 查询、搜索投影同步与重建、权限/所有权、CSRF/会话、版权/来源门禁、上传校验与重编码、外部适配器失败快照/空态（WireMock 或本地 stub server，不联网） | `I-01`–`I-04`、`D-01`–`D-04`、`Q-02` |
| 前端单元 | Vitest + Testing Library | API client/CSRF、错误映射、表单校验、状态徽标、无 WebGL 降级分支、时间轴筛选状态同步、拖拽键盘排序组件 | `G-04`、`G-05`、`Q-02` |
| E2E | Playwright（桌面 1440×900、平板 768×1024、移动 390×844；WebGL 启用与禁用两套上下文；axe） | 黄金路径 `Q-05`：首页→事件→搜索城市/真实场馆→CC0 作品→登录收藏→路线/笔记→创建发布虚拟展馆→未登录访问公开链接→暂停/撤回验证→CHRONICLE；无 WebGL 等价视图；三视口无溢出；键盘可达 | `G-03`–`G-05`、`Q-02`、`Q-05` |
| 质量门禁 | `mvn verify`、`npm run lint`、`typecheck`、`test`、`build`；依赖审计（Maven/npm，记录 critical/high 与缓解） | 无硬编码密钥；无未处理严重漏洞；构建可复现 | `Q-03` |
| 走查证据 | 截图/记录放 `docs/testing/`（Task 3.8/9.10 创建） | 每项 P0 验收项可追溯到自动化或走查记录 | `Q-06`、`mvp-acceptance-index.csv` |

**Docker 缺失时的替代路径（R-21）**：

1. **首选**：Task 3.5/3.7 前安装 Docker Desktop（WSL2 后端）并验证 `docker compose`、Testcontainers 与 RustFS 容器；
2. **若用户环境无法安装 Docker**：必须新增 ADR，评估 Windows 原生 PostgreSQL 18 + PostGIS 安装包与本地文件系统/兼容 S3 服务替代 RustFS；此时 Testcontainers 集成测试可改为指向本机测试库的专用 profile，但**不得**用 H2 替代（PostGIS/`pg_trgm` 行为不一致），且 Q-01 的“干净环境一键启动”需降级为明确脚本化步骤交付给用户确认；在未获新 ADR 批准前，Task 3.5/3.7 报阻塞，不静默降级。

### 11.3 日志、可观测性与性能目标

- **结构化日志**：Spring Boot 结构化日志（生产 JSON，开发可读文本）；每条包含 `timestamp`、`level`、`logger`、`message`、`traceId`/`requestId`、`method`、`path`（不含查询参数中的敏感值）、`status`、`durationMs`；用户仅记录内部 `userId`，不记录邮箱/密码/Cookie/令牌/API key/完整请求体；
- **请求追踪**：`OncePerRequestFilter` 生成/校验 `X-Request-Id`（UUID/安全字符），写入 MDC 与 ProblemDetail `traceId`；服务端错误日志保留堆栈，客户端响应不泄露；
- **健康检查**：`/actuator/health` 公开最小 `{"status":"UP"}`（不暴露组件细节）；`/actuator/info`、metrics 等仅本地/管理员；DB/存储/外部源健康在内部健康指示器体现，但外部源故障不使应用 readiness 失败（页面可降级为空态，应用仍运行）；
- **性能设计目标**（Task 9.5/9.6 量化验证）：初始壳层 JS（gzip）≤300KB，路由级懒加载；MapLibre/R3F 块独立懒加载且不阻塞首屏；核心读取 API 种子规模 P95 ≤300ms（本地）；搜索 P95 ≤300ms；5MB 图片处理 ≤3s；页面不可见时暂停动画/轮询（`document.visibilityState`）；列表使用缩略图/懒加载；
- **备份/生产运维**：P2 Task 9.9；MVP 只要求本地数据可重建（迁移+种子脚本+数据库卷说明），不宣称生产高可用。

---

## 12. 治理、ADR 索引与任务接口

### 12.1 ADR 清单

| ADR | 主题 | 状态 | 影响任务 |
| --- | --- | --- | --- |
| [ADR-0001](../decisions/ADR-0001-technology-stack-and-version-baseline.md) | 技术栈与版本基线 | 已接受 | 3.1、3.3、3.5、3.7 |
| [ADR-0002](../decisions/ADR-0002-modular-monolith-and-boundary-enforcement.md) | 模块化单体、外层 `app` 与边界强制 | 已接受 | 3.1、3.4、全部模块 |
| [ADR-0003](../decisions/ADR-0003-persistence-schema-ownership-and-migrations.md) | PostgreSQL schema 所有权、JPA/JdbcClient 与 Flyway | 已接受 | 3.4、3.5、4/5/6/7 数据任务 |
| [ADR-0004](../decisions/ADR-0004-session-authentication-authorization-and-creator-grant.md) | 会话认证、角色模型与首次建馆授予 CREATOR | 已接受 | 3.3、8.1、8.2 |
| [ADR-0005](../decisions/ADR-0005-rest-api-contract-and-error-model.md) | REST `/api/v1`、OpenAPI 3.1 与 RFC 9457 错误模型 | 已接受 | 3.6、全部 API 任务 |
| [ADR-0006](../decisions/ADR-0006-external-data-adapters-cache-and-degradation.md) | 外部数据适配、持久快照与降级 | 已接受 | 4.1–4.5、5.1、5.6、7.1 |
| [ADR-0007](../decisions/ADR-0007-search-projection-and-consistency.md) | 搜索投影、公开可见性与同步事务一致性 | 已接受 | 3.6、4.8、5.x、6.x、7.x、9.x |
| [ADR-0008](../decisions/ADR-0008-collection-entityref-and-cross-module-read-ports.md) | 收藏 `EntityRef`、快照与跨模块 SPI | 已接受 | 3.4、8.3、5.7、9.x |
| [ADR-0009](../decisions/ADR-0009-media-object-storage-upload-and-rights-gate.md) | 对象存储、上传校验与版权/来源门禁 | 已接受 | 3.7、6.5、6.6、6.9、8.3 |
| [ADR-0010](../decisions/ADR-0010-admin-governance-and-audit.md) | 管理治理编排与只追加审计 | 已接受 | 8.7、9.3、9.4 |
| [ADR-0011](../decisions/ADR-0011-frontend-rendering-and-webgl-fallback.md) | 前端渲染边界、地图/3D 与 WebGL 降级 | 已接受 | 2.3–2.9、3.3、9.5–9.8 |
| [ADR-0012](../decisions/ADR-0012-local-runtime-compose-and-testing.md) | 本地运行 Compose、配置与测试/CI 门禁 | 已接受 | 3.1–3.8、9.10 |

### 12.2 ADR 治理规则

1. ADR 位于 `docs/decisions/`，文件名 `ADR-<四位编号>-<kebab-topic>.md`；编号递增，不复用；
2. 状态：`提议中` → `已接受`（用户验收后由 Task 8.7/9.3 治理复核并更新）→ `已取代`（新 ADR 引用旧 ADR，不删除历史）；本次 Task 1.7 交付时统一为 **待用户验收**；
3. 任何跨模块依赖变化、技术栈主版本变化、事务边界例外、数据所有权变化、外部源增删、对象存储/认证方案变更，必须先写/更新 ADR，再改 `module-dependency-index.csv`/版本矩阵/代码；
4. ADR 必须包含：状态、日期、背景、决策、后果（正/负）、替代方案、边界与合规映射、验证方式、涉及验收项、来源；
5. 代码实现与 ADR 不一致时，以验收中的最新 ADR 为准；发现不一致应在当前任务修复并记录 WORKLOG。

### 12.3 任务接口（本轮不提前实现）

| 后续任务 | 需从 Task 1.7 承接的输入 |
| --- | --- |
| Task 1.8 | 应用壳层/初始工程脚手架；不改变本架构，可先创建前后端骨架与路由壳 |
| Task 2.1–2.9 | 设计令牌、视觉系统；遵循 ADR-0011 的前端渲染边界与降级原则 |
| Task 3.1 | 创建后端 Maven Wrapper、Spring Boot 4.2.1/Modulith 2.2.0、JDK 25 安装验证、包结构与 `package-info.java`、配置属性；锁定补丁并回填版本矩阵 |
| Task 3.2 | 编码规范、提交/分支/任务日志约定（不改架构边界） |
| Task 3.3 | 前端 Vite/React/TS 工程、路由骨架、API client/CSRF、WebGL 能力检测、基础测试；Node 24 安装 |
| Task 3.4 | Spring Modulith + ArchUnit 架构测试；schema 迁移基线与 JPA 映射 |
| Task 3.5 | PostgreSQL 18/PostGIS Compose、Flyway 迁移、Docker 环境安装与验证 |
| Task 3.6 | springdoc OpenAPI 3.1、ProblemDetail、搜索索引/API、OpenAPI 生成类型 |
| Task 3.7 | RustFS Compose、S3 适配器、私有桶初始化、上传基础链路 |
| Task 3.8 | CI、测试门禁、依赖审计、测试证据目录 |
| Task 4.x–7.x | 按各模块验收项实现，遵循对应 ADR 与公开 API 契约 |
| Task 8.1–8.7 | 认证细化、CREATOR 复核（ADR-0004 的可替换性）、收藏/路线/笔记、管理治理与审计 |
| Task 9.1–9.10 | 通知（P2 可选）、性能/安全/完整性/无障碍/响应式/动效/文档最终验收 |

### 12.4 未决事项与风险（已同步 WORKLOG）

| 编号 | 风险/待决 | 影响 | 处理 |
| --- | --- | --- | --- |
| R-08 | 版本为 2026-12-22 核查结果，Task 3.1/3.3 安装时可能有补丁更新 | 锁定补丁需回填 | 同 minor 补丁升级并更新 `version-matrix.csv`；跨 minor/major 走 ADR |
| R-21（新） | 当前机器无 Docker | Task 3.5/3.7 的 Compose/Testcontainers/RustFS 无法直接验证 | Task 3.5/3.7 安装 Docker Desktop + WSL2；否则按 11.2 降级方案并新增 ADR，不能静默偏离 |
| R-22（新） | JDK 21.0.5 < JDK 25 LTS 基线，Node 22.23.2 < Node 24 LTS | Task 3.1/3.3 前需安装/切换或记录例外 | 优先安装匹配基线，避免中途换运行时 |
| R-23（新） | 首次建馆授予 CREATOR 与管理员治理+审计为两项跨模块事务白名单例外 | 若后续新增例外会侵蚀模块边界 | 只允许这两项；新增必须 ADR 评审并更新架构测试 |
| R-24（新） | RustFS 1.x 生态较新，S3 兼容细节与长期维护需在 Task 3.7 实测 | 对象存储适配风险 | `ObjectStoragePort` 隔离；Task 3.7 验证 Put/Get/Delete/Head/List 与 path-style；异常时新 ADR |
| R-20（延续） | CREATOR 简化规则需 Task 8.2 复核 | 权限模型演进 | ADR-0004 保留 `UserCapabilityService` 契约与历史记录，不改变当前验收 |
| R-14（延续） | 模块边界当前仅文档约束 | 实现漂移 | Task 3.4 以 Spring Modulith + ArchUnit 固化并纳入 CI |

---

## 13. Task 1.7 验收对照

| 验收关注点 | 完成情况 | 证据 |
| --- | --- | --- |
| 总体架构方案完整（上下文、模块、数据、接口、部署、测试） | 已完成：第 1–11 节 + 两张 Mermaid 图 + 关键流程时序图 | 本文档 |
| 版本矩阵可核查、可执行 | 已完成：32 项组件/标准/排除项，含基线、兼容依据、官方来源、核查日期、锁定任务与回退 | `VERSION_MATRIX.md`、`version-matrix.csv` |
| 关键技术 ADR 覆盖 Task 1.6 第 9.3 节全部 6 问 | 已完成：12 篇 ADR 分别决策技术栈、模块边界、持久化、认证、API、外部数据、搜索、收藏、媒体、治理、前端、本地运行测试 | `docs/decisions/` |
| 架构不违反 Task 1.4 模块边界且无环 | 已完成：保持 39 条依赖边；`app` 为外层，不新增模块边；唯一两项白名单跨模块事务已记录 ADR-0002/0004/0010 | 第 3 节、ADR-0002 |
| 版权/隐私/降级边界延续 Task 1.5/1.6 | 已完成：无权利不公开、无来源不发布、数据状态与快照降级、搜索仅公开、WebGL 全量降级、管理审计 | 第 4、7–10 节及各 ADR |
| 未提前进入 Task 1.8、未创建工程/数据库/Docker | 已完成：仅新增架构文档、版本矩阵与 ADR；`frontend/`/`backend/`/`infra/` 仍仅 `.gitkeep`；未修改验收索引的「未验证」状态 | 校验记录见 WORKLOG |

---

*本文档为 Task 1.7 交付稿，已于 2026-12-22 通过用户验收；Task 1.8 起在不改变本架构的前提下创建初始工程脚手架与 Web 应用壳层。*
