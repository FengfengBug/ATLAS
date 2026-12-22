# ADR-0002：模块化单体、外层 `app` 与边界强制

> 状态：待用户验收\
> 日期：2026-12-22\
> 决策类型：应用架构 / 模块边界\
> 影响任务：Task 3.1、3.4 及全部业务模块任务\
> 关联验收：`Q-02`、`I-02`、`Q-05`、`AD-02`\
> 上游依据：[`MODULE_BOUNDARIES.md`](../architecture/MODULE_BOUNDARIES.md)、[`module-dependency-index.csv`](../architecture/module-dependency-index.csv)、[`SYSTEM_ARCHITECTURE.md`](../architecture/SYSTEM_ARCHITECTURE.md) 第 3 节

## 背景

Task 1.4 已确定 11 个业务/支撑模块 + `shared` 共享内核及 39 条允许依赖边（E01–E39），但当时未决定：模块在代码上如何组织（单 Maven 模块还是多模块）、Web/安全/DTO 放在哪、`collection` 等下游如何在不违反依赖方向的情况下解析跨模块 `EntityRef`、以及外部入口如何编排跨模块用例。Task 1.6 又提出“首次创建虚拟展馆时服务端授予 CREATOR”与“管理员治理动作必须写审计”，涉及两个模块的原子性，需要在不破坏模块所有权的前提下明确解决。此外，Task 1.4 的规则目前只有文档约束（R-14），需要工程级自动强制。

## 决策

1. **架构形态**：模块化单体。后端为一个 Spring Boot 应用（单 Maven 模块、打包可执行 JAR），前端为同源托管的 React SPA；不拆微服务、不建服务发现/RPC/消息队列。
2. **模块集合不变**：`shared` + `identity`、`media`、`museum`（内部 `real`/`virtual`/`film` 子域）、`roam`、`atlas`、`chronicle`、`collection`、`community`、`notification`、`search`、`admin`，共 11 个业务/支撑模块与 1 个共享内核。`museum` 的 `real_*`/`virtual_*`/`film_*` 在一个 `museum` 模块/schema 内按表前缀和子包隔离。
3. **外层 `app` 组合根**：`com.atlas.app` 是框架适配/组合层，不是业务模块，负责：
   - REST 控制器、请求/响应 DTO、ProblemDetail 统一异常；
   - Spring Security、会话、CSRF、静态资源、OpenAPI、配置属性；
   - 白名单跨模块用例编排；
   - SPI 适配实现（如 `CollectionEntitySummaryResolver`、`EntityAccessChecker`）；
   - 不直接注入/访问任何模块 `internal` 或仓储，不实现领域规则，**不得被任何领域模块依赖**。
4. **模块包结构**：每个模块根包 `com.atlas.<module>` 下分 `api` 与 `internal`：
   - `api`：公开应用服务接口、查询接口、DTO、领域事件记录、错误码常量；通过 `@NamedInterface("api")` 导出；
   - `internal`：`domain`（聚合/值对象/领域服务/仓储接口）、`application`（应用服务实现、事务）、`infrastructure`（JPA/JdbcClient 实现、外部适配器）；
   - 跨模块只允许引用对方 `api`，禁止引用 `internal`、实体、仓储；`app` 同样只引用 `api`。
5. **依赖边冻结**：Task 1.7 不新增、不删除 `module-dependency-index.csv` 的 39 条边；`app` 作为 OPEN 组合根不被领域模块依赖，故不需要新增模块边。`collection` 的 `EntitySummaryResolver` SPI 定义在 `collection.api.spi`，实现在 `app.adapter`，由 runtime DI 注入，不产生 `collection → 核心模块` 依赖。
6. **两项跨模块事务白名单例外**（对 Task 1.4“一次事务只修改一个模块”的最小必要例外，仅此两项，不得扩大）：
   - **首次创建虚拟展馆授予 CREATOR**：`app.usecase.CreateVirtualPavilionUseCase` 在单一本地事务中调用 `identity.api.UserCapabilityService.grantCreatorIfAbsent(userId)` → `museum.api.VirtualPavilionCommandService.createDraft(userId, cmd)`；任一步失败整体回滚；不新增 `museum → identity` 依赖；能力历史写入 `identity` 自有表，不依赖 `admin`；
   - **管理员治理 + 审计**：`admin` 模块的治理应用服务（如 `ModerationService`）在单一本地事务中调用目标模块公开治理命令（如 `museum.api.VirtualPavilionModerationService.suspend/restore`）+ 写 `admin.audit_entry`；任一步失败整体回滚。
   - 除以上两项外，跨模块写入仍遵循“模块自有事务 + 同步/异步事件/补偿”，只读查询用公开端口或 `app` 聚合。
7. **协作方式**：只读查询端口（同步只读）、模块内公开应用服务编排（含 `admin` 治理）、集成事件（MVP 搜索投影为事务内同步监听，P2 通知可用持久化事件/轮询）、应用层 SPI（`collection`/`community`）；禁止直接调用其他模块命令写数据（除白名单与 `admin` 公开治理契约外）。
8. **工程级强制**：
   - Spring Modulith 2.2：各模块 `package-info.java` 声明 `@ApplicationModule` 与 `@NamedInterface`，`app` 为 OPEN 模块；测试执行 `ApplicationModules.of(AtlasApplication.class).verify()`；
   - ArchUnit：校验允许依赖列表（由 `module-dependency-index.csv` 编码）、禁止环、禁止 `..internal..` 跨模块引用、禁止领域模块引用 `..app..`、禁止领域模块引用 `search`/`admin`/`notification` 的反向依赖、禁止 Controller 返回实体；
   - 白名单事务点通过架构/测试约束：仅允许 `app.usecase.CreateVirtualPavilionUseCase` 与 `admin` 治理/审计服务开启跨模块 `@Transactional`，其他跨模块命令调用引起评审失败。

## 后果

### 正面

- 单进程/单 JAR 部署简单，本地启动与 CI 成本低，符合 MVP 单机可复现要求；
- 保留 Task 1.4 的全部所有权/边界成果，39 条边不变；
- `app` 集中承载 Web/安全/DTO，领域模块保持技术无关，方便测试与替换传输层；
- 两项原子用例在不新增模块依赖的前提下获得 ACID 保障，不会出现“有展馆无 CREATOR”或“治理无审计”；
- Modulith + ArchUnit 将文档规则变成可执行测试（关闭 R-14）。

### 负面 / 权衡

- 跨模块事务白名单是对 Task 1.4 规则的明确例外；若后续随意增加，会侵蚀模块边界，必须严格控制；
- 单一 Maven 模块无法在编译期从类路径层面隔离 `internal`，依赖架构测试与包命名纪律；若未来需要更强构建隔离，可评估 Maven 多模块（需新 ADR）；
- `app` 若不加约束容易膨胀成“上帝层”，需通过 Controller 只做 DTO/参数映射、领域规则留在模块来防止；
- Spring Modulith 对 `app` 这类组合根需要正确声明 OPEN 与命名接口，Task 3.1 首次配置需要仔细验证。

## 替代方案

| 方案 | 不选原因 |
| --- | --- |
| 微服务拆分（每个模块独立服务） | 超出 MVP 范围，增加网络/部署/分布式事务复杂度，违背“不提前微服务化” |
| 多 Maven 模块强制编译期隔离 | 初期增加构建复杂度与循环依赖处理成本；单模块 + Modulith/ArchUnit 已能强制边界，保留未来演进空间 |
| 将 CREATOR 授予放在 `museum` 并新增 `museum → identity` 边 | 会改动 Task 1.4 已验收的 39 条边，并仍需要跨模块事务；`app` 编排不新增边即可达成同样原子性 |
| 用事件最终一致地授予 CREATOR | 用户首次建馆后立即需要创建/继续操作，最终一致会导致权限延迟/重试复杂，且可能出现建馆成功但长期无权限 |
| 由 `identity` 主动查询 `museum` 判断是否有展馆 | 形成 `identity → museum` 反向依赖并破坏分层；identity 不应了解 museum |
| 不引入架构测试，仅靠文档/评审 | 已经存在实现漂移风险（R-14），不符合“可验证、可自动检查”目标 |

## 合规、边界与验收映射

- 对应 Task 1.4 依赖边 E01–E39 与数据所有权矩阵；不改变 79 项任务清单；
- CREATOR 规则对应 `I-02`、`MV-01`，管理员治理对 `AD-01`、`AD-02`、`AD-03`；
- 后续 Task 8.2 可替换 CREATOR 获取方式（如邀请/申请），但保持 `UserCapabilityService` 与服务端唯一授权点；
- 不在 `shared` 放业务实体，不通过共享内核绕过边界。

## 验证方式

- Task 3.4 编写 `ModularArchitectureTest`：
  - `ApplicationModules.of(AtlasApplication.class).verify()` 通过；
  - ArchUnit 从 `module-dependency-index.csv` 读取允许边，断言不存在未允许的跨模块依赖；
  - 断言领域模块不引用 `com.atlas.app..`，不引用其他模块 `..internal..`，不引用 `search`/`admin`/`notification` 的反向；
  - 断言 `collection` 不依赖 `museum`/`roam`/`atlas`/`chronicle`；
  - 断言 `CreateVirtualPavilionUseCase` 与 `admin` 治理服务集成测试具备事务回滚语义（模拟第二步抛错后第一步写入不存在）；
- 测试/CI 脚本执行上述测试，失败即阻塞合并；
- 人工检查任务实现未新增白名单事务点（代码评审检查 `@Transactional` 使用位置）。

## 参考来源

- Spring Modulith 文档与 2.2 版本：<https://spring.io/projects/spring-modulith>；<https://docs.spring.io/spring-modulith/docs/2.2.x/api/allclasses-index.html>
- Task 1.4 模块边界与依赖：[`MODULE_BOUNDARIES.md`](../architecture/MODULE_BOUNDARIES.md)；[`module-dependency-index.csv`](../architecture/module-dependency-index.csv)
- 白名单用例验收依据：[`MVP_SCOPE_AND_ACCEPTANCE.md`](../product/MVP_SCOPE_AND_ACCEPTANCE.md) 第 3.1 节、第 9.3 节
