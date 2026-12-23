# ATLAS 技术栈版本矩阵

> 文档编号：ATLAS-ARCH-VERSION-001\
> 文档版本：v1.0（Task 1.7 交付稿）\
> 文档状态：**已通过用户验收**（2026-12-22 回复「继续1.8」）\
> 核查日期：2026-12-22\
> 配套结构化数据：[`version-matrix.csv`](version-matrix.csv)（32 行 × 9 字段）\
> 关联文档：[`SYSTEM_ARCHITECTURE.md`](SYSTEM_ARCHITECTURE.md)、[`../decisions/README.md`](../decisions/README.md)\
> 边界：本任务仅确定版本基线、兼容性与升级/锁定规则，**不安装 JDK/Node/Docker，不创建工程、数据库、依赖文件或 lockfile**。实际安装与精确补丁锁定在 Task 3.1 / 3.3 / 3.5 / 3.7 执行。

---

## 1. 版本结论（一页速览）

| 层面 | 选定基线 | 关键说明 |
| --- | --- | --- |
| 后端运行时 | **JDK 25 LTS（Eclipse Temurin 25）** | LTS，支持至 2033；Spring Boot 4.1/4.2 兼容 Java 17–27；当前机器 JDK 21.0.5 低于基线，Task 3.1 安装并验证 |
| 后端框架 | **Spring Boot 4.2.1** + **Spring Modulith 2.2.0** | 4.2.1 为 2026-12-17 最新补丁；4.0 OSS 支持已于 2026-12-17 结束；回退组合为 4.1.4 + Modulith 2.1.3 |
| 安全/会话 | **Spring Security 7.2.x** + **Spring Session JDBC 4.2.x**（均由 Boot BOM 管理） | 服务端会话存 PostgreSQL，不使用 JWT / Redis |
| 构建工具 | **Maven 3.9.9 + Maven Wrapper** | 当前机器已安装 3.9.9；Boot 4.2 要求 Maven 3.6.3+ |
| 持久化 | **Spring Data JPA + Hibernate ORM/Spatial 7.x**（BOM 管理）+ **JdbcClient** | JPA 负责聚合写模型；JdbcClient 负责搜索投影/读模型；不混用 MyBatis |
| 数据库 | **PostgreSQL 18.7 + PostGIS 3.7.0 + pg_trgm** | 18.7 为成熟受支持分支；PostgreSQL 19 刚发布（2026-11-19）且 Flyway 支持表暂列至 18；PostGIS 3.7 支持 14–19 |
| 迁移/API 文档 | **Flyway（Boot BOM，13.x）** + **springdoc-openapi 3.3.0** + **OpenAPI 3.1 / RFC 9457** | Flyway 使用 `spring-boot-starter-flyway` + `flyway-database-postgresql`；springdoc 3.3.0 兼容 Spring Boot 4.2.x |
| 对象存储 | **RustFS 1.x（1.0.0 GA 基线，Task 3.7 固定 tag/digest）** + AWS SDK for Java v2 S3 2.58.x | Apache 2.0、S3 兼容；MinIO OSS 社区仓库已归档，不选用 |
| 媒体校验 | **TwelveMonkeys ImageIO 3.15.3**（JPEG/PNG/WebP 读取） | WebP 只读；解码后生成 PNG/JPEG 展示图与缩略图，原图私有保存 |
| 前端运行时/UI | **Node.js 24 LTS**、**React 19.3.0**、**TypeScript 6.0.x** | Node 22.23.2 满足 Vite 最低要求但低于 24 LTS 基线；TS 7.1 仍是 RC，不采用 |
| 前端构建/路由/状态 | **Vite 8.4.0**、**React Router 8.5.5**、**TanStack Query 5.108.9** | 纯 SPA，不引入 Next.js / Redux |
| 地图与 3D | **MapLibre GL JS 6.23.1**；**three 0.188.0 + @react-three/fiber 9.8.2**（+ `@types/three` 0.188.0） | MapLibre 负责 ATLAS 地球与 ROAM 地图；R3F 仅用于 MUSEUM 沉浸场景，且不同页同时运行；Task 2.7 已安装 MapLibre 6.23.1，Task 2.8 已安装 Three/R3F 并按需懒加载 |
| UI 动效 | **Motion for React 15.0.3** | 默认动效方案；GSAP/ScrollTrigger、Lenis 仅在原型有明确需求时引入 |
| 本地基础设施 | **Docker Engine 24+ / Compose v2**、PostgreSQL 18 + PostGIS 3.7、RustFS 1.x | 当前开发机未安装 Docker；Task 3.5 / 3.7 必须解决，否则需新 ADR 记录原生降级方案 |
| 明确不引入（MVP） | **Redis、消息队列、Elasticsearch、MinIO OSS、TMDB、Nominatim 公共实例、OSRM Demo** | 会话→JDBC、缓存→Caffeine + PG 快照、搜索→pg_trgm、对象存储→RustFS |

---

## 2. 当前环境与基线差距

| 组件 | 当前开发机状态（Task 1.1/1.7 已知） | 基线 | 差距/动作 | 责任任务 |
| --- | --- | --- | --- | --- |
| JDK | 21.0.5 | 25 LTS | **低于基线**；Task 3.1 安装 Eclipse Temurin 25 并用 `java -version` 与 Maven 编译验证 | Task 3.1 |
| Maven | 3.9.9 | 3.9.9 + Wrapper | 版本满足；Task 3.1 生成 `mvnw`/`mvnw.cmd` 并提交 | Task 3.1 |
| Node.js | 22.23.2 | 24 LTS | 满足 Vite 8.4 最低要求（>=22.12），但低于基线；Task 3.1 安装 24 LTS 或经用户确认记录例外 | Task 3.1 / 3.3 |
| npm | 10.9.8 | 随 Node 24 自带 | Task 3.1/3.3 统一 npm 版本并提交 `package-lock.json`；不引入 pnpm（避免额外安装，且用户机器尚未安装） | Task 3.1 / 3.3 |
| Docker / Compose | **未安装** | Docker Engine 24+ / Compose v2 | **环境缺口**；Task 3.5/3.7 安装并验证 `docker compose up`；若无法安装，必须新增 ADR 评估原生 PostgreSQL + 本地文件存储降级，不得静默偏离 | Task 3.5 / 3.7 |
| PostgreSQL / PostGIS | 未安装（未创建数据库） | PostgreSQL 18.7 / PostGIS 3.7.0（容器） | 由 Compose 提供服务；Task 3.5 固定镜像 tag 并验证 | Task 3.5 |
| 对象存储 | 未安装 | RustFS 1.x（容器） | 由 Compose 提供服务；Task 3.7 固定 tag/digest 并验证 S3 读写 | Task 3.7 |
| Git | 2.50.1（仓库级用户已配置） | 任意受支持版本 | 无需升级 | 已就绪 |

> **说明**：JDK 25 LTS 与 Spring Boot 4.2.1 是最新 LTS/当前稳定线；如果 Task 3.1 发现任何第三方库（springdoc、Hibernate Spatial、Testcontainers 等）与 Boot 4.2.1 存在阻塞性不兼容，**回退组合为 Spring Boot 4.1.4 + Spring Modulith 2.1.3 + JDK 25 LTS**，并在 WORKLOG 与 ADR 中记录原因；不允许在未记录决定的情况下混搭版本。

---

## 3. 关键兼容性决策与依据

### 3.1 为什么选 Spring Boot 4.2.1 而非 3.5.x / 4.0.x / 4.1.x

- Spring Boot **4.0 OSS 支持已于 2026-12-17 结束**（4.0.11 为此系列最后一个 OSS 版本），不适合作为 2026-12 新项目的长期基线；
- Spring Boot **3.5.x** 已进入生命周期后段，且 Boot 4 已提供 Java 25 一级支持；
- **4.2.1** 是 2026-12-17 发布的最新补丁，包含安全修复，同时 **Spring Modulith 2.2.0** 明确以 Spring Boot 4.2 为基线；
- **4.1.4** 是保守回退选项（搭配 Modulith 2.1.3），适用于 4.2.1 与生态库出现阻塞性兼容问题时。

### 3.2 为什么选 JDK 25 LTS

- Java 25 为 LTS（2025-09-16 GA，Oracle Premier Support 至 2030、Extended 至 2033），适合新项目生命周期；
- Spring Boot 4.1/4.2 官方系统要求兼容 Java 17–27，Java 25 为一级支持版本；
- 虚拟线程在 JDK 21 已转正、JDK 25 进一步成熟；本项目采用 Spring MVC + 阻塞 JDBC（虚拟线程可选启用），无需 WebFlux；
- 当前机器 JDK 21.0.5 与基线不冲突于“可编译”，但**基线统一为 25 LTS**，避免项目开始后中途验证双版本。

### 3.3 为什么选 PostgreSQL 18.7 + PostGIS 3.7.0 而非 PostgreSQL 19

- PostgreSQL 19（2026-11-19 GA）刚发布 1 个月，生态工具兼容仍在跟进；
- Redgate Flyway 官方支持表（2026-12-11 查询）列出的 PostgreSQL 支持版本到 **18**，尚未列 19；
- PostgreSQL **18.7** 于 2026-11-12 发布安全修复，成熟且可满足 PostGIS 3.7.0 的全部需求；
- PostGIS **3.7.0**（2026-10-30）支持 PostgreSQL 14–19，Task 3.5 固定 `postgis/postgis:18-3.7` 类镜像 tag 并验证扩展版本；
- PostgreSQL 19 升级评估列为 MVP 后技术债，待 Flyway 与 Testcontainers 支持表确认后再升级。

### 3.4 为什么不用 Redis / 消息队列 / Elasticsearch

- **会话**：Spring Session JDBC + PostgreSQL，单机本地无需第二个状态组件，且服务端可随时撤销会话；
- **缓存**：Caffeine（短 TTL 进程内）+ PostgreSQL 外部数据快照（持久、可降级），已足够支撑单实例 MVP；Redis 不解决 MVP 的任何真实瓶颈；
- **搜索**：`pg_trgm` + `tsvector` 在 PostgreSQL 内完成，表规模为种子级（城市/场馆/作品/事件/历史实体），无需 Elasticsearch 或单独搜索服务；
- **异步**：搜索投影使用事务内同步事件保持可见性一致；P2 通知可采用 Spring Modulith 持久化事件发布注册表或数据库轮询，不提前引入 Kafka/RabbitMQ；
- 该决策对应 Task 1.6 P0 范围与“不堆中间件”的原则；若未来出现多实例或数据规模瓶颈，再以 ADR 引入 Redis/搜索服务。

### 3.5 为什么选 RustFS 而不是 MinIO

- 2026 年公开资料显示 MinIO 社区版仓库已归档、转为仅源码分发且不再提供维护型社区镜像；
- **RustFS** 为 Apache 2.0 开源、S3 兼容分布式对象存储，**1.0.0 GA** 于 2026-09-16 发布，提供官方 `rustfs/rustfs` Docker 镜像；
- 本项目只用 S3 基础对象 API（Put/Get/Delete/Head/List），RustFS 足够；通过 `ObjectStoragePort` 适配器隔离，未来切换任何 S3 兼容服务只需替换配置与适配器；
- Task 3.7 需固定具体 RustFS 版本 tag/digest，避免 `latest` 漂移，并验证 path-style 访问与启动初始化 bucket。

### 3.6 为什么选 TypeScript 6.0.x 而不是 7.1 RC

- TypeScript 6.0 是 JS 实现代码库的最后一个稳定系列，为 TS 7（Go 原生编译器）做迁移准备；
- TypeScript 7.1 在 2026-12-04 仍是 RC，不满足“只选稳定版”原则；
- Node 24 LTS + Vite 8.4 + React 19.3 + React Router 8.5 均对 TS 6 兼容；Task 3.3 固定精确的 `6.0.x` 版本并记录 lockfile；TS 7 迁移列入 MVP 后。

### 3.7 前端动效/3D 依赖裁剪

- **默认只引入 Motion for React**：承担页面切换、悬停、布局与拖拽反馈；
- **GSAP + ScrollTrigger / Lenis 不纳入默认依赖**：只在 Task 2.x 原型证明确有复杂滚动叙事场景并经用户确认后引入；避免与 Motion 重复及滚动劫持无障碍问题；
- **MapLibre 与 R3F 分工**：MapLibre 承担所有地理地图/地球，Three.js/R3F 只承担非地理的 MUSEUM 沉浸 3D 场景，且两套 WebGL 不在同一页面同时初始化；GSAP/Lenis 不用于绕过此规则。Task 2.7 已在 ATLAS 首页按需引入 `maplibre-gl@6.23.1`（`globe` 投影、显式 worker、无 WebGL 2 等价 fallback），并与光场通过 `suspended` 静态让位保持单 WebGL 上下文；Task 2.8 已引入 `three@0.188.0`、`@react-three/fiber@9.8.2` 与 `@types/three@0.188.0`，仅由 M07 空间入口动态导入 `VirtualHall3D`（`frameloop` 隐藏停帧、`dpr` 画质上限、三档纹理尺寸、context lost 降级），能力阻断路径零 3D chunk，不与 MapLibre 同页运行；Task 3.3 复核锁定与构建配置。

---

## 4. 版本锁定与维护规则

1. **单一事实来源**：版本以 `version-matrix.csv` 为索引、`pom.xml` / `package.json` / `package-lock.json` 与容器镜像 digest 为运行事实；Task 3.1 / 3.3 / 3.5 / 3.7 必须把锁定的精确补丁回填到 `version-matrix.csv` 的 `version_baseline` 或新增“锁定记录”备注；
2. **禁止动态版本**：Maven 不使用 `LATEST`/`RELEASE` 或版本范围；npm 依赖使用精确版本或 lockfile 锁定，`package.json` 不写 `*`/`latest`；
3. **BOM 优先**：Spring 生态库（Security、Session、Data JPA、Hibernate、Caffeine、Flyway、Micrometer 等）一律采用 Spring Boot 4.2.1 管理的版本，不手动覆盖，除非有书面兼容性理由；
4. **最小新增原则**：新增依赖必须说明用途、许可、维护活跃度、与现有技术重叠情况；能用 JDK/Spring 原生能力解决的不加库；
5. **升级规则**：补丁/安全升级可在任务内进行并同步 `version-matrix.csv` 与 WORKLOG；跨 minor/major 升级须新增或更新 ADR，并重跑完整测试与黄金路径；
6. **许可检查**：引入依赖时记录许可证，禁止引入与项目未来许可证（待定）冲突或来源不明组件；前端/后端依赖扫描纳入 Task 3.8 质量门禁；
7. **平台基线**：本地标准环境为 JDK 25、Node 24 LTS、Docker Compose；跨 Windows/Linux 的脚本路径与换行处理在 Task 3.2 / 3.7 验证。

---

## 5. 核查来源（2026-12-22）

| 组件 | 官方/权威来源 |
| --- | --- |
| Java 25 LTS 路线图 | <https://www.oracle.com/java/technologies/java-se-support-roadmap.html> |
| Spring Boot 发布与 4.2.1 / 4.1.4 | <https://spring.io/blog/category/releases/>；<https://spring.io/projects/spring-boot> |
| Spring Boot 系统要求（Java 17–27、Maven 3.6.3+） | <https://docs.spring.io/spring-boot/4.1/system-requirements.html> |
| Spring Modulith 2.2.0 | <https://spring.io/projects/spring-modulith>；<https://spring.io/blog/2026/10/23/spring-modulith-2-2-rc1-2-1-2-2-0-9-and-1-4-14-released/> |
| Spring Security / Spring Session | <https://spring.io/projects/spring-security>；<https://spring.io/projects/spring-session> |
| springdoc-openapi 与 Boot 4.2 兼容表 | <https://springdoc.org/> |
| PostgreSQL 版本与安全发布 | <https://www.postgresql.org/about/newsarchive/pgsql/> |
| PostGIS 3.7.0 | <https://www.postgis.net/2026/10/PostGIS-3.7.0/> |
| Flyway 支持的 PostgreSQL 版本 | <https://documentation.red-gate.com/fd/supported-databases-and-versions-143754067.html> |
| RustFS 1.0.0 GA 与 Docker | <https://www.rustfs.com/blog/announcing-rustfs-1-0-0-ga/>；<https://docs.rustfs.com/en/installation/container/docker> |
| AWS SDK for Java v2 文档历史 | <https://docs.aws.amazon.com/sdk-for-java/latest/developer-guide/document-history.html> |
| TwelveMonkeys ImageIO | <https://mvnrepository.com/artifact/com.twelvemonkeys.imageio?p=1> |
| Caffeine | <https://mvnrepository.com/artifact/com.github.ben-manes.caffeine/caffeine> |
| React 版本 | <https://react.dev/versions> |
| TypeScript 6.0 | <https://www.typescriptlang.org/docs/handbook/release-notes/typescript-6-0.html> |
| Vite 8.4 与支持版本 | <https://main.vitejs.dev/blog/announcing-vite8-4>；<https://main.vitejs.dev/releases> |
| React Router 更新日志 | <https://reactrouter.com/home/changelog> |
| TanStack Query 版本 | <https://www.npmjs.com/package/@tanstack/react-query?activeTab=versions> |
| MapLibre GL JS 版本 | <https://www.npmjs.com/package/maplibre-gl?activeTab=versions> |
| React Three Fiber 安装与 React 19 配对 | <https://r3f.docs.pmnd.rs/getting-started/installation>；<https://www.npmjs.com/package/@react-three/fiber?activeTab=versions> |
| Motion for React 版本 | <https://www.npmjs.com/package/motion> |
| Node.js 版本状态 | <https://nodejs.org/en/about/previous-releases> |
| Docker Compose 文档 | <https://docs.docker.com/compose/> |
| OpenAPI 3.1 规范 | <https://spec.openapis.org/oas/v3.1.1.html> |

> 版本核查具有时效性；Task 3.1（后端工程初始化）与 Task 3.3（前端工程初始化）必须再次核对最新安全补丁并记录锁定结果。若届时官方版本已前进，允许在**同一 minor 线内升级补丁**并同步本文档；跨 minor/major 需 ADR。

---

*本文档为 Task 1.7 交付稿，已于 2026-12-22 通过用户验收；Task 1.8 已预锁定脚手架依赖版本，Task 2.7 已锁定安装 MapLibre GL JS 6.23.1，Task 2.8 已锁定安装 three 0.188.0 / @react-three/fiber 9.8.2 / @types/three 0.188.0；正式环境验证与补丁回填在 Task 3.1/3.3/3.5/3.7 执行。*
