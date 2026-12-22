# ADR-0003：PostgreSQL schema 所有权、JPA/JdbcClient 与 Flyway

> 状态：待用户验收\
> 日期：2026-12-22\
> 决策类型：数据持久化 / 数据库架构\
> 影响任务：Task 3.4、3.5 及所有领域模块数据任务\
> 关联验收：`Q-01`、`Q-02`、`D-01`–`D-04`、`A-06`、`R-05`、`C-03`\
> 上游依据：[`MODULE_BOUNDARIES.md`](../architecture/MODULE_BOUNDARIES.md) 第 4 节；[`DOMAIN_MODEL.md`](../architecture/DOMAIN_MODEL.md)；[`SYSTEM_ARCHITECTURE.md`](../architecture/SYSTEM_ARCHITECTURE.md) 第 4 节

## 背景

Task 1.4 确定了每个聚合只有一个所有者模块、跨模块只存 ID、不建跨模块外键与 JOIN，但把物理实现留到 Task 1.7。备选包括：单库多 schema、单 schema 多前缀、每模块独立数据库。项目需在单机演示与未来演进之间平衡，同时支持 PostGIS 地理查询、全文/模糊搜索、关系型约束、Flyway 版本迁移与测试可重复。业务中存在可并发编辑的聚合（虚拟展馆、收藏集、路线、笔记），以及按 slug/UUID 访问的公开页面。

## 决策

1. **单 PostgreSQL 18.7 实例 + 单数据库 + 每模块独立 schema**：
   - 业务 schema：`identity`、`media`、`museum`、`roam`、`atlas`、`chronicle`、`collection`、`community`、`notification`、`search`、`admin`；
   - 基础设施 schema：`platform`（Spring Session JDBC 表、Flyway 历史）；
   - `shared` 无 schema/无业务表；`museum` 单 schema 内按 `real_`、`virtual_`、`film_` 表前缀与子包隔离三个子域。
2. **禁止跨模块外键与联表**：表间引用保存 UUID 或 `(entity_type, entity_id)` 值引用，由应用层调用公开 API 校验；不创建跨 schema FK，不在 SQL 中 JOIN 其他模块 schema；每条 SQL 只命中一个 schema（白名单事务中可按顺序访问多个 schema，但不得一条 SQL 跨 schema 联表）。
3. **逻辑隔离优先于物理账号隔离**：MVP 使用单一应用数据库账号，schema 所有权由模块代码、Flyway 脚本约定和架构/迁移测试强制；数据库分角色最小权限、只读报表账号等后置到生产化任务，不阻塞 MVP。
4. **持久化访问分工**：
   - **写模型/聚合**：Spring Data JPA + Hibernate ORM 7（Boot BOM 管理）+ Hibernate Spatial；聚合实体与仓储实现只在模块 `internal.infrastructure`；不以 JPA 实体作为跨模块 DTO；
   - **读模型/投影/批量**：Spring JDBC `JdbcClient`（如 `search.search_document`、复杂列表/地理过滤、重建批次）；不引入 MyBatis 或第二套 ORM；
   - 生产/集成 profile 使用 `ddl-auto=validate`，禁止 Hibernate 自动改表；表结构只由 Flyway 迁移创建。
5. **Flyway 迁移**：
   - 文件位于 `backend/src/main/resources/db/migration`，命名 `V<UTC时间戳>__<module>_<desc>.sql`（如 `V20270115090000__museum_virtual_init.sql`）；
   - 每个迁移只修改一个模块 schema（`platform` 基础设施迁移除外）；
   - 已应用迁移不可修改/删除，修复通过新迁移；CI 在干净数据库上重放全部迁移；
   - 扩展创建（`postgis`、`pg_trgm`）在最早的 `platform`/`media`/`search` 相关迁移中显式 `CREATE EXTENSION IF NOT EXISTS`，并验证版本。
6. **主键与公开标识**：内部主键 UUID v4（应用层生成，DB `uuid`）；公开页面使用受控 `slug` 或 UUID 参数（按 `navigation-route-index.csv`）；唯一约束按作用域：城市/场馆/真实作品/影视作品/历史实体 slug 全局唯一，地点 `(city_id, slug)` 唯一，虚拟展馆已发布范围唯一、草稿按所有者可重名（Task 6.x 按路由细化）；slug 小写 ASCII kebab-case。
7. **乐观锁与并发**：可并发编辑聚合带 `version` 字段（JPA `@Version`）；写请求携带期望版本或 `If-Match`，冲突返回 409 `ATLAS_VERSION_CONFLICT`；发布/撤回/暂停/恢复等状态操作要求状态机合法且幂等（重复调用返回当前状态或统一成功响应）。
8. **地理与时间**：坐标 `geometry(Point,4326)`、范围 `geometry(Polygon/MultiPolygon,4326)` 存于 PostGIS 列，建 GiST 索引；距离用 `ST_Distance(geography)`/`ST_DWithin(geography)`，并与应用辅助函数保持测试容差一致；列表/地图查询使用 `ST_DWithin` 与 GiST；时间戳用 `timestamptz` UTC，历史日期用结构化区间（起止是否近似、不确定性）与文本说明。
9. **事务与外部 I/O**：默认 `READ_COMMITTED`；模块应用服务开启 `@Transactional`；**绝不在数据库事务内调用外部 HTTP、对象存储或长耗时图片解码**（上传先处理/暂存，再用短事务落库；外部拉取先完成再短事务写入）；搜索投影与业务同事务同步更新（见 ADR-0007）。
10. **审计/摘要表约束**：`admin.audit_entry` 只追加（仓储无 update/delete，数据库权限/触发器保护后置 Task 8.7）；`search.search_document` 为可重建投影，允许清理/重建；`collection_item` 存 `snapshot_json` 快照，不替代源数据。

## 后果

### 正面

- 在单库/单实例低运维成本下保留清晰的数据所有权边界；
- PostGIS/GiST 与 `pg_trgm` 原生支持地理筛选与搜索，无需额外存储或搜索引擎；
- Flyway + Testcontainers 可验证迁移可重复、表结构可预期；
- UUID + slug 避免可枚举主键并支持稳定公开链接；
- 乐观锁避免用户编辑虚拟展馆/路线/收藏集时静默覆盖；
- 读模型使用 JdbcClient 避免 JPA 复杂 JOIN/投影性能与边界问题。

### 负面 / 权衡

- 单数据库账号无法从数据库权限层阻止跨 schema 写；需要依赖代码规范、架构测试和迁移审查；生产化时可拆分为每模块角色；
- 无跨模块外键使引用完整性由应用层保证，下架/删除需要状态机和事件协调；需在模块服务中避免悬空引用；
- JPA 与 JdbcClient 双栈需要团队约定清楚边界（写聚合 vs 读投影），避免重复实现；
- 无跨模块 JOIN 使部分聚合展示需多次查询/应用层组装，种子规模下可接受，大数据量时按投影优化；
- Flyway 暂时不支持 PostgreSQL 19，锁定 18.7，未来需安排升级。

## 替代方案

| 方案 | 不选原因 |
| --- | --- |
| 单 schema + 表前缀（如 `identity_users`） | 与单库多 schema 相比隔离感弱、权限后置困难；schema 更直观映射模块所有权 |
| 每模块独立 PostgreSQL 实例/库 | 单机资源与测试复杂度高，跨模块事务/查询更难；违背单机可复现 MVP 目标 |
| 用 Hibernate 自动建表（`ddl-auto=update`） | 不可审计、不可重复、易破坏生产数据；必须以 Flyway 为唯一结构来源 |
| 引入 MyBatis 或 jOOQ | 增加第二套持久化技术栈；JPA + JdbcClient 已覆盖写/读需求 |
| 使用 JWT/无状态替代 Session | 与认证决策无关但影响数据表；会话表在 platform schema 由 JDBC 管理 |
| 使用 PostgreSQL 19 | Flyway 官方支持表尚未列出，成熟度与工具链风险高 |
| 只存经纬度 double precision 不用 PostGIS | 失去空间函数/索引能力，范围查询和未来几何扩展困难 |

## 合规、边界与验收映射

- 符合 Task 1.4 数据所有权与“引用用稳定 ID、投影可重建、对象存储只存 blob”；
- `SourceRecord`/`RightsRecord` 由 `media` schema 唯一拥有，其他模块不复制存储（见 ADR-0009）；
- 搜索投影可重建，不替代业务源数据（见 ADR-0007）；
- 支持 `A-06`（时间筛选/时区）、`R-05`（直线距离估算）、`C-03`（历史示意边界与现代区域分离）、`Q-01`/`Q-02`。

## 验证方式

- Task 3.4/3.5：Testcontainers 启动干净 PostgreSQL 18/PostGIS，执行全部 Flyway 迁移；断言 `postgis`/`pg_trgm` 扩展、schema 列表、关键唯一约束与 GiST 索引存在；
- 重复执行 `flyway:migrate` 无变更；`ddl-auto=validate` 通过；
- 架构测试：禁止跨 schema 的 SQL/JPA `@Table` 错误归属、禁止跨模块 JPA 实体引用；
- 集成测试：覆盖乐观锁冲突 409、slug 唯一冲突、默认收藏集唯一、PostGIS 距离/半径过滤、时间范围筛选；
- 迁移静态检查：解析迁移文件名与 SQL 中 target schema，断言每个业务迁移只触碰一个模块 schema；
- 数据一致性测试：删除/撤回上游内容后 Collection/Search 不泄露并显示不可用。

## 参考来源

- PostgreSQL 18 文档：<https://www.postgresql.org/docs/18/>
- PostGIS 3.7.0 发布：<https://www.postgis.net/2026/10/PostGIS-3.7.0/>
- pg_trgm：<https://www.postgresql.org/docs/18/pgtrgm.html>
- Flyway 支持的数据库：<https://documentation.red-gate.com/fd/supported-databases-and-versions-143754067.html>
- Spring Data JPA / Boot BOM：<https://spring.io/projects/spring-boot>
- Task 1.4 数据边界：[`MODULE_BOUNDARIES.md`](../architecture/MODULE_BOUNDARIES.md) 第 4 节
