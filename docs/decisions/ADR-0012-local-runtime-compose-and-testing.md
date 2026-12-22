# ADR-0012：本地运行 Compose、配置与测试/CI 门禁

> 状态：待用户验收\
> 日期：2026-12-22\
> 决策类型：工程基础设施 / 可复现性 / 测试策略\
> 影响任务：Task 3.1–3.8、9.10 及所有需要本地验证的任务\
> 关联验收：`Q-01`、`Q-02`、`Q-03`、`Q-04`、`Q-05`、`Q-06`、`I-04`\
> 上游依据：[`PROJECT_GUIDE.md`](../../PROJECT_GUIDE.md) 第 8/15 节；[`MVP_SCOPE_AND_ACCEPTANCE.md`](../product/MVP_SCOPE_AND_ACCEPTANCE.md) 第 6/9 节；[`VERSION_MATRIX.md`](../architecture/VERSION_MATRIX.md)；[`SYSTEM_ARCHITECTURE.md`](../architecture/SYSTEM_ARCHITECTURE.md) 第 11 节

## 背景

Task 1.6 要求从干净环境可启动前后端与数据库、执行种子/迁移后主流程可用、依赖版本固定、缺失环境变量有说明、不要求真实付费 API key 才能启动演示；后端/前端测试与 E2E 冒烟测试必须存在并通过且可统一执行。Task 1.7 需确定本地拓扑：使用 Docker Compose 还是等效方案；当前开发机没有 Docker（R-02/R-21），JDK/Node 也低于新基线；对象存储选择 RustFS 后需要容器运行；测试需验证 PostgreSQL/PostGIS 行为而非内存数据库；CI 需在 Task 3.8 落地。还需明确环境变量方案与无 Docker 时的处理边界。

## 决策

1. **本地拓扑（开发 profile）**：
   - 基础设施通过 Docker Compose 启动：`infra/compose.yaml` 定义 PostgreSQL 18.7 + PostGIS 3.7（固定 tag，端口 5432）与 RustFS 1.x（固定 tag/digest，S3 端口 9000，控制台 9001 仅本地）；
   - 后端 Spring Boot 单体在本地进程运行（`./mvnw spring-boot:run` / `./mvnw -DskipTests package && java -jar ...`），端口 8080；
   - 前端 Vite dev server 端口 5173，代理 `/api` → `http://localhost:8080`，前后端同源（Cookie/CSRF 简化）；
   - 一键辅助脚本（PowerShell 与 shell 等价说明）由 Task 3.5/3.7 提供，命令写入 README；不引入 Nginx/Redis/MQ。
2. **演示/单机生产-like（MVP 后期）**：
   - 构建前端产物并作为 Spring Boot 静态资源（`backend/src/main/resources/static` 或配置外部目录），产出单 JAR；同一进程提供 `/` SPA 路由回退（非 `/api`、非静态资源路径回退 `index.html`）与 `/api/v1`；
   - 基础设施仍可由 Compose 提供；HTTPS/反向代理/监控/备份/公网部署属于 P2（Task 9.9），MVP 不宣称生产高可用。
3. **配置与环境变量**：
   - 配置使用 Spring `@ConfigurationProperties` + Bean Validation；`.env.example` 提交（仅占位/说明），`.env` 在 `.gitignore`；Compose 读取 `.env`；
   - 必需变量：数据库连接与凭据（`ATLAS_DB_URL/USERNAME/PASSWORD`）、对象存储端点/凭据/桶（`ATLAS_STORAGE_*`）、公开基础 URL（生产/演示）；缺失时启动失败并输出可操作错误提示（不打印敏感值）；
   - 可选/首启变量：`ATLAS_BOOTSTRAP_ADMIN_EMAIL/PASSWORD`（仅首次种子创建 ADMIN，不写日志）、外部调度开关/间隔、P1 外部源开关（默认关闭；Open-Meteo 商业化配置校验拒绝启用）、前端构建公开变量 `VITE_API_BASE`/`VITE_MAP_STYLE_URL`；
   - 不提供默认生产密钥；本地 Compose 使用明确标注为本地开发的非生产凭据；外部 P0 源（USGS/EONET/OpenFreeMap）无需付费 key 即可运行；P1 源无需 key 也能启动（默认关闭）。
4. **数据初始化**：
   - 启动时 Flyway 自动迁移（可配置）；种子/导入脚本通过显式命令或 profile 触发（不每次启动重复全量导入），幂等可重跑；
   - 种子数据须满足 Task 1.6 下限（≥3 城市、≥4 真实场馆、≥8 CC0/公有领域作品、≥2 导览、≥3 文明/6 事件/4 人物/3 时期；影视名单真实为空）；所有公开事实有 `SourceRecord`，公开媒体有 `RightsRecord`；种子命令不绕过应用门禁；
   - 外部数据首次拉取失败不阻止应用启动，页面显示诚实空态；演示步骤在 README 说明如何触发首次拉取/等待调度。
5. **测试分层与工具**：
   - 后端：JUnit 5 + AssertJ + Mockito；Spring Modulith `@ApplicationModuleTest` 模块切片；`@SpringBootTest` 集成测试；Testcontainers 启动 PostgreSQL 18/PostGIS（以及 RustFS 容器）验证 Flyway、JPA、PostGIS、`pg_trgm`、上传流；外部适配器用本地 stub server（不依赖公网）；架构测试 Modulith + ArchUnit（ADR-0002）；
   - 前端：Vitest + Testing Library 单元/组件测试；ESLint + Prettier + `tsc --noEmit`；Playwright E2E（桌面/平板/移动三视口、WebGL 启用与禁用、axe 可访问性）；构建产物检查；
   - 统一验证入口（Task 3.8 脚本）：`backend` `./mvnw verify`；`frontend` `npm ci && npm run lint && npm run typecheck && npm run test && npm run build`；E2E 在 Compose/测试环境运行 `npm run e2e`；一键脚本汇总本地证据；
   - 不为了“测试快”使用 H2 替代 PostgreSQL/PostGIS（行为不一致，会漏掉 PostGIS/trgm/迁移问题）；纯领域单元测试可不启数据库。
6. **CI（Task 3.8 落地）**：
   - 建议 GitHub Actions 作业：后端 verify（含 Testcontainers）/ 前端 lint+typecheck+unit+build / E2E（Compose 或 service containers 启动 PostgreSQL+PostGIS+RustFS）/ 依赖漏洞审计（Maven/npm 检查并记录 critical/high）/ 架构测试门禁；
   - CI 必须设置锁文件与 Wrapper（`./mvnw`、`npm ci`）；缓存依赖但不缓存构建产物；失败时上传测试报告/截图/trace（Playwright）；
   - 依赖审计发现问题：critical/high 必须修复，暂不能修复的必须在 WORKLOG/任务报告记录影响与缓解（对应 `Q-03`）。
7. **当前环境差距与无 Docker 路径（R-21）**：
   - 当前机器无 Docker，JDK 21.0.5 < JDK 25，Node 22.23.2 < Node 24；Task 3.1 安装/验证 JDK 25 与 Node 24；Task 3.5/3.7 安装 Docker Desktop + WSL2 并验证 Compose/Testcontainers/RustFS；
   - 若无法安装 Docker：必须新写 ADR 并由用户确认，评估“原生 PostgreSQL 18/PostGIS 安装 + 本地文件系统/兼容 S3 服务替代 RustFS”的降级路径；测试 profile 可指向本机独立测试库，但不得改用 H2，且 `Q-01` 的“干净环境一键启动”需调整并明确告知用户；
   - 在未获批新 ADR 前，Task 3.5/3.7 应报告阻塞，不得静默跳过或改用 SQLite/H2。
8. **测试证据与文档**：
   - 每个任务结束记录：实际执行命令、通过/失败数量、关键输出/截图位置、未覆盖项与原因；`docs/testing/` 在 Task 3.8/9.10 建立索引；
   - README 必须包含：环境要求/版本、启动步骤（本地 + 演示）、环境变量示例、迁移/种子命令、MVP 功能边界、已知限制、黄金路径演示步骤、测试命令与故障排查；
   - 所有验收项按 `mvp-acceptance-index.csv` 关联自动化测试或走查证据，不自行修改其 `status`（由验收流程决定）。

## 后果

### 正面

- Compose 固定 PostgreSQL/PostGIS 与 RustFS，环境一致、可在干净机器复现；
- 开发期 Vite 代理与生产同源托管保持 Cookie/CSRF 语义一致，减少环境差异 bug；
- 真实 PostgreSQL/PostGIS + Testcontainers 测试有可信度，不用 H2 掩盖空间/搜索差异；
- 环境变量校验早失败且说明清晰，避免运行时神秘错误；
- 测试分层清晰：快单元测试 + 代表性集成 + 少量黄金路径 E2E，兼顾速度与覆盖；
- CI 门禁把架构/测试/依赖审计变成可执行要求（Q-02/Q-03）。

### 负面 / 权衡

- 需要安装 Docker Desktop/JDK 25/Node 24，增加本机准备成本，且 Docker Desktop 在 Windows 需 WSL2/虚拟化支持；已有 R-21/R-22 记录；
- Testcontainers 与 E2E 启动较慢，CI 时间较长；通过缓存依赖、按需并行/模块切片缓解；
- RustFS 容器镜像与 `Testcontainers` 通用 S3 模块不一定直接支持，可能需自定义 GenericContainer 启动 RustFS；Task 3.7 验证并记录；
- 外部源调度/首次拉取不自动保证有数据，演示需按 README 等待/触发拉取，增加演示步骤；
- 单 JAR 演示无反向代理/HTTPS，不能直接作为公网生产部署；P2 再补；
- Playwright 三视口 + WebGL 禁用组合增加测试维护与运行时间，但这是 G-03/G-05 验收所必需。

## 替代方案

| 方案 | 不选原因 |
| --- | --- |
| 只写“自行安装 PostgreSQL/RustFS”的手工步骤 | 不满足 Q-01 干净环境可复现，版本/配置易漂移；Compose 为首选 |
| 用 H2/SQLite 作为测试数据库 | 不支持 PostGIS/pg_trgm/真实 SQL 行为，无法作为验收依据 |
| 在开发期让前端直连 `localhost:8080` 跨域 | 需要 CORS 与跨站 Cookie/SameSite 配置，复杂且与生产同源不一致；Vite 代理更简单 |
| 生产开发都引入 Nginx/反向代理 | MVP 无需，增加配置；单 JAR 同源托管足够演示，P2 再加 |
| 用 Redis 缓存/会话简化测试 | 增加了一个必须运行的容器，违背单机最小依赖；JDBC/Caffeine 已满足 |
| 在应用启动时自动全量抓取所有外部数据/重建搜索 | 启动慢且依赖外网，演示/测试不稳定；改为显式种子/调度 |
| 把密钥写进 application.yml 或 Compose 默认值 | 违反 I-04 与公开仓库安全；必须环境变量/本地 .env |
| 不设 R-21 降级预案，直接假定 Docker 可用 | 当前机器无 Docker，必须诚实记录阻塞与需用户确认的替代 ADR，不能悄悄跳过 |

## 合规、边界与验收映射

- `Q-01`：干净环境启动/迁移/种子/依赖固定/环境变量说明/无需付费 key；`Q-02`：后端/前端/E2E 测试与统一脚本；`Q-03`：构建/依赖审计/无硬编码密钥；`Q-04`：性能与暂停动画/懒加载（与 ADR-0011 配合）；`Q-05`：黄金路径端到端；`Q-06`：README 与测试证据；
- `I-04`：环境变量缺失校验、日志不打印敏感值、仓库/前端 bundle 无密钥；
- 不创建实际工程/Compose 文件于 Task 1.7；仅给出可执行架构约定，由 Task 3.x 落地并在 task 报告中附证据。

## 验证方式

- Task 3.1：JDK 25 + Maven Wrapper 验证；Node 24 安装验证；配置属性绑定失败用例；
- Task 3.5/3.7：干净机器（或清理卷后）`docker compose up -d` → 健康检查 → Flyway 迁移 → 种子幂等重跑 → 后端/前端启动 → 黄金路径冒烟；RustFS 容器上传/读取集成测试；
- Task 3.8：CI 作业真实运行并保存日志/报告/Playwright trace/截图；本地统一脚本一条命令执行所有检查；依赖漏洞审计记录；
- 验收清单走查：对照 `mvp-acceptance-index.csv` 中 `G-*`/`I-*`/`Q-*`/`D-*` 逐项确认测试或走查证据；
- 故障注入：断开外网访问，确认应用可启动、页面显示空态/快照降级、不白屏、不无限重试。

## 参考来源

- Docker Compose 文档：<https://docs.docker.com/compose/>
- Testcontainers for Java：<https://java.testcontainers.org/>
- Playwright：<https://playwright.dev/>
- Vitest：<https://vitest.dev/>
- GitHub Actions：<https://docs.github.com/en/actions>
- Spring Boot 外部化配置：<https://docs.spring.io/spring-boot/reference/features/external-config.html>
- 版本基线：[`VERSION_MATRIX.md`](../architecture/VERSION_MATRIX.md)
- 验收标准：[`mvp-acceptance-index.csv`](../product/mvp-acceptance-index.csv)
