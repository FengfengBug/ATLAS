# ADR-0007：搜索投影、公开可见性与同步事务一致性

> 状态：待用户验收\
> 日期：2026-12-22\
> 决策类型：查询架构 / 数据一致性 / 隐私\
> 影响任务：Task 3.6、4.8、5.x、6.x、7.x、8.x、9.x 的发布/下架/搜索任务\
> 关联验收：`S-01`、`S-02`、`S-03`、`MV-04`、`AD-02`、`MF-04`、`Q-02`\
> 上游依据：[`DOMAIN_MODEL.md`](../architecture/DOMAIN_MODEL.md) 的 `search.search-document`；[`MODULE_BOUNDARIES.md`](../architecture/MODULE_BOUNDARIES.md) 第 3/5 节；[`SYSTEM_ARCHITECTURE.md`](../architecture/SYSTEM_ARCHITECTURE.md) 第 8.1 节；[`VERSION_MATRIX.md`](../architecture/VERSION_MATRIX.md)

## 背景

Task 1.4 将 `SearchDocument` 定义为 `search` 模块拥有的可重建只读投影，依赖各公开内容模块的公开查询/事件契约，不直接读业务表，不被业务模块反向依赖。MVP 需要支持城市、地点、真实场馆/作品、公开自然事件、历史事件/人物/文明、已发布虚拟展馆/影视条目等检索（以 `S-01` 为准），分组显示来源与数据状态，不一次返回无限条目。关键工程问题是：发布/撤回/暂停/下架后搜索投影如何更新；使用事件异步最终一致会在延迟窗口内泄露已撤回/暂停内容（违反 `MV-04`/`AD-02`/`S-03`“不泄露”要求）；是否引入 Elasticsearch。Task 1.6 第 9.3 节要求给出搜索投影存储与一致性方案。

## 决策

1. **不引入 Elasticsearch / 外部分词服务**：使用 PostgreSQL `search` schema 的 `search_document` 表 + `pg_trgm` + 内置 `tsvector`（`simple` 配置）完成搜索；种子数据规模下性能足够，保持单机可复现与运维简单。
2. **投影表结构（逻辑）**：
   - 列：`id`、`entity_type`、`entity_id`、`world`、`title`、`subtitle`、`summary`、`keywords`、`route_path`、`data_status`、`has_source`、`updated_at`、`search_vector tsvector`、`status`（`INDEXED`/`REMOVED`）；
   - 约束：`UNIQUE(entity_type, entity_id)`；GiST/GIN 索引：`GIN(search_vector)`、`GIN((title || ' ' || coalesce(subtitle,'')) gin_trgm_ops)`；按 `world`/`entity_type` 建 B-tree 辅助过滤；
   - 仅存公开字段摘要，不存私有/草稿/正文全文/邮箱等敏感信息；`route_path` 由路由索引模板生成。
3. **索引范围与公开门禁**：只索引公开且已发布/未隐藏/未暂停/未撤回的实体：城市、地点、真实场馆/作品、公开自然事件（含来源与 `data_status`）、历史事件/人物/文明/专题（按 `S-01`/`C-*` 范围）、已发布虚拟展馆及影视条目（`CURATED_READY`）；公开路线/笔记/收藏集/用户主页等不因“已有模型”而自动索引，是否开放依 Task 1.6 P0/P2 范围；任何草稿、私有、暂停、撤回、隐藏内容不得存在可检索文档。
4. **更新机制：事务内同步应用事件**：
   - 领域模块（museum/virtual/film、roam、atlas、chronicle 等）在状态变更事务内通过 Spring `ApplicationEventPublisher` 发布公开事件（如 `CityPublished`、`PlacePublished`、`RealWorkPublished`、`VirtualPavilionPublished/Unpublished/Suspended/Restored`、`FilmWorkWithdrawn`、`NaturalEventPublished/Withdrawn`、`HistoricalEventPublished/Withdrawn` 等，事件记录定义在上游 `api`）；
   - `search` 中的监听器使用同步 `@EventListener`（或同事务 `BEFORE_COMMIT` 事务监听器），在同一线程、同一数据库事务中 upsert 或移除 `search_document`；**不使用 `AFTER_COMMIT` 异步事件**作为主路径；
   - 发布/恢复：通过事件载荷的公开摘要或调用上游公开查询 API 组装文档并 UPSERT；
   - 撤回/暂停/下架/隐藏/删除：清除可检索字段并置 `REMOVED`（或物理删除），查询强制 `status='INDEXED'`；任何搜索/列表接口立即不返回；
   - 若监听器写入失败，异常传播导致业务事务整体回滚（避免“正文已撤回但索引仍可搜”）；失败由业务请求返回错误并可重试；
   - `search` 只依赖上游 `api` 事件/查询契约（E22–E28），不引用 `internal`、不跨 schema 查询、不 JOIN 业务表。
5. **幂等重建**：
   - `SearchIndexRebuildService` 通过各上游公开查询分页拉取公开实体，按 `entity_type+entity_id` 批量 upsert，删除无主/不再公开文档；重建期间可分批提交并记录结果统计；
   - 提供管理命令/CLI 触发（Task 4.8/8.7/9.x 细化入口）与测试调用接口；启动时只做轻量一致性检查或显式开关，不在每次启动自动全量重建（避免拖慢启动）；
   - 所有投影更新幂等可重放，重复事件/重建结果一致。
6. **查询语义**：
   - `q` 去除首尾空白后长度 2–100；过短/为空返回明确提示与推荐动作，不报错；`page` 默认 0、`size` 默认 20、最大 50；`world`/`type` 可选过滤；
   - 排序：相关性（`ts_rank`/trigram 相似度）+ 类型/标题稳定次序；分页结果稳定；返回 `entity_type`、`title`、`subtitle`、`world`、`route_path`、`data_status`、`has_source`、`source_summary`/来源信息，由前端分组展示并标注状态/来源；
   - 不调用 Nominatim 或任何外部地理编码；搜索服务异常时 API 返回友好空态/错误（ProblemDetail）而非 500 堆栈，前端展示空态与重试。
7. **消费与显示**：搜索结果点击进入权威详情页，前端保留查询上下文；目标不存在/不可见时按 404 通用处理，不泄露；`search` 不提供“按 ID 拉取私有内容”的接口。

## 后果

### 正面

- 撤回/暂停/下架与搜索移除在**同一事务**完成，没有异步窗口泄露，直接满足 `MV-04`/`AD-02`/`S-03`；
- 无需为 MVP 引入 Elasticsearch，减少部署/运维/数据同步复杂度；
- 同步投影与重建机制简单可测，测试可用真实 PostgreSQL 验证，不依赖 mock 搜索引擎；
- 公开字段白名单明确，隐私风险低；
- 单表投影与 `pg_trgm` 支持中英文子串/模糊搜索，适合种子规模。

### 负面 / 权衡

- 同步监听器在业务事务内增加一次数据库写入延迟与失败耦合（投影写失败会回滚发布/撤回）；MVP 单库本地写入开销很小，可接受；若未来高并发/大批量发布成为瓶颈，可改为 outbox/事务表再新写 ADR；
- 不引入 Elasticsearch 意味着高级分词、同义词、拼写纠错、多语言相关度调优能力有限；MVP 种子规模与验收查询足够，后续可按需演进；
- `simple` 分词对中文按空白/标点切分，依赖 trigram 子串匹配；复杂中文分词需在 Task 3.6/后续验证并可考虑 `pg_jieba`（新 ADR/扩展），不提前引入；
- 重建需遍历上游分页查询，数据量大时耗时；MVP 可接受，后台分批执行；
- 投影表与源数据可能因 bug 偏差，需要重建命令与一致性测试兜底。

## 替代方案

| 方案 | 不选原因 |
| --- | --- |
| Elasticsearch / OpenSearch | 引入额外服务、容器资源与同步/运维复杂度，单机 MVP 无必要；且异步同步增加隐私泄露窗口 |
| 直接在搜索时跨模块查询/数据库视图 | 违反模块边界；无法使用统一相关度排序；跨 schema JOIN 被禁止 |
| 业务模块直接写 `search_document` | 违反所有权，搜索投影修改逻辑分散且易泄露私密字段；坚持只由 `search` 写入 |
| 使用 `@TransactionalEventListener(AFTER_COMMIT)` 异步更新 | 源事务提交后到索引更新前存在窗口，已撤回/暂停内容仍可被搜索，违反 `MV-04`/`AD-02`/`S-03` |
| 数据库触发器同步写搜索表 | 跨模块表耦合，绕过模块 API/权限，迁移与测试困难；不采用 |
| 仅前端过滤隐私内容 | 服务端必须保证搜索结果不返回私有/撤回内容，前端过滤不安全 |
| 使用数据库 `to_tsvector` 但不建 trigram | 中文/部分匹配体验差；使用 trigram + tsvector 组合 |

## 合规、边界与验收映射

- `S-01`：可搜索实体清单与分组/来源/状态展示；`S-02`：空/过短/无结果提示，不调用 Nominatim；`S-03`：结果上限、失效不泄露、服务异常空态；
- `MV-04`：撤回后搜索移除；`MV-05`：公开虚拟展馆可被搜索并带用户策展标识；`MF-04`：影视 WITHDRAWN 移除搜索；`AD-02`：暂停后搜索移除、恢复后回到搜索；
- 符合 Task 1.4 E22–E28 projection_contract 与 `SearchDocument` 投影定义（可重建、非源数据、不索引私有内容）。

## 验证方式

- 集成测试（Testcontainers PostgreSQL）：
  - 发布城市/场馆/作品/虚拟展馆/事件后，同事务提交后立即能在 `search_document` 查到并可搜索；
  - 模拟搜索监听器写失败时，业务发布事务回滚（实体仍未发布）；
  - 撤回/下架/隐藏/暂停后→搜索查询立即不返回，数据库 `search_document` 无敏感字段残留（`status=REMOVED` 或已删除，title/summary 为空）；
  - 重建服务：删除/篡改投影后运行重建，结果与公开实体集合一致且不包含私有/草稿实体；
  - 同义词/中文/英文子串、空查询、过短查询、无结果、分页上限 50；
- API 测试：搜索结果字段不含隐私；`traceId` 可追踪；异常返回非堆栈；
- E2E：发布虚拟展馆→搜索可见→撤回→刷新搜索消失→公开链接 404；管理员暂停→搜索消失→恢复→搜索重现。

## 参考来源

- PostgreSQL 全文检索：<https://www.postgresql.org/docs/18/textsearch.html>
- pg_trgm：<https://www.postgresql.org/docs/18/pgtrgm.html>
- Spring 应用事件：<https://docs.spring.io/spring-framework/reference/core/beans/context-introduction.html#context-functionality-events>
- Task 1.4 搜索投影与依赖：[`DOMAIN_MODEL.md`](../architecture/DOMAIN_MODEL.md)；[`MODULE_BOUNDARIES.md`](../architecture/MODULE_BOUNDARIES.md)
- 系统架构搜索流：[`SYSTEM_ARCHITECTURE.md`](../architecture/SYSTEM_ARCHITECTURE.md) 第 8.1 节
