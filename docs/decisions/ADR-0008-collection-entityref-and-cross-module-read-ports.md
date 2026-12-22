# ADR-0008：收藏 `EntityRef`、快照与跨模块 SPI

> 状态：待用户验收\
> 日期：2026-12-22\
> 决策类型：模块协作 / 个人数据 / 隐私\
> 影响任务：Task 3.4、8.3、5.7、9.x 收藏与个人图集任务\
> 关联验收：`U-01`、`U-02`、`U-03`、`U-04`、`S-03`、`Q-02`\
> 上游依据：[`MODULE_BOUNDARIES.md`](../architecture/MODULE_BOUNDARIES.md) 第 2/3/5 节；[`DOMAIN_MODEL.md`](../architecture/DOMAIN_MODEL.md) `collection.*`；[`module-dependency-index.csv`](../architecture/module-dependency-index.csv) E14/E15；[`SYSTEM_ARCHITECTURE.md`](../architecture/SYSTEM_ARCHITECTURE.md) 第 8.2 节

## 背景

收藏模块允许用户把地点、自然事件、真实场馆/作品、历史实体、公开虚拟展馆/展品、影视作品等跨模块实体收藏到默认/自定义收藏集。但 `collection` 在 Task 1.4 中只允许依赖 `shared` 与 `identity`，不能依赖 `museum`/`roam`/`atlas`/`chronicle` 的实体或仓储；同时需要验证目标当前公开、展示标题/缩略图/路径，且目标撤回/私有化/暂停后不得泄露内容。Task 1.6 第 9.3 节要求说明 `EntityRef` 解析与存储方案，并保证个人数据隐私与收藏状态持久化（`U-01`–`U-04`）。

## 决策

1. **引用值对象**：跨模块引用统一使用 `shared` 中的 `EntityRef { entityType, entityId }`（`entityType` 受控枚举，`entityId` 为 UUID）；收藏条目不建立指向其他模块表的外键，也不复制目标实体。
2. **`collection` 数据模型**：
   - `collection`：`id`、`ownerId`、`name`、`isDefault`、`createdAt`、`updatedAt`、`version`；
   - `collection_item`：`id`、`collection_id`、`entity_type`、`entity_id`、`display_snapshot_json`（标题/副标题/缩略图引用/路由路径/world/快照时间）、`added_at`、`sort_order`；唯一约束 `(collection_id, entity_type, entity_id)`，同一条目不重复；排序字段可扩展（`U-02` 要求条目管理，MVP 支持移出/查看；若 Task 1.6 无收藏内手动排序要求，默认按添加时间排序，后续再加排序）；`exploration_record` 单独表，只追加、仅本人可读。
   - 默认收藏集：每用户唯一（部分唯一索引 `UNIQUE(owner_id) WHERE is_default = true`），不可删除/重命名；自定义收藏集仅所有者可重命名/删除（确认后），删除级联清理条目。
3. **`EntitySummaryResolver` SPI**：
   - 接口定义在 `collection.api.spi`（由 `collection` 拥有）：`Optional<EntitySummary> resolve(EntityRef ref)` 与批量解析（避免 N+1），返回 `title`、`subtitle`、`thumbnailRef`、`routePath`、`world`、`dataStatus`、`hasSource` 等公开摘要；不可用/私有/不存在返回 `Optional.empty()`；
   - **实现放在 `app.adapter.CollectionEntitySummaryResolver`**：由 `app` 注入各上游模块公开查询 API（`RoamPlaceQuery`/`MuseumVenueQuery`/`VirtualPavilionQuery`/`FilmWorkQuery`/`AtlasEventQuery`/`ChronicleQuery` 等），编译期 `app` 依赖上游；`collection` 只依赖自身接口，不 import 上游模块，不新增任何依赖边（保持 E14/E15）；
   - runtime DI 将 `app` 的适配器注入 `collection` 应用服务；Task 3.4 ArchUnit 验证 `collection` 不直接依赖核心模块，SPI 实现位于 `app`。
4. **添加收藏校验**：
   - 登录用户调用收藏命令时，`collection` 通过 `EntitySummaryResolver` 验证目标**当前存在且公开**；任何私有、草稿、暂停、撤回、不存在或未知类型→拒绝写入（统一不可用错误，不泄露存在性/标题）；对访问权限/私密性判断由上游公开查询 API 完成（查询强制过滤公开状态）；
   - 成功后保存 `EntityRef` + 当次公开摘要快照；用户未登录触发收藏→前端跳登录并带安全 `returnTo`（见 ADR-0004）。
5. **展示与不可用降级**：
   - 返回收藏集时，`collection`（或 `app` BFF 聚合）再次通过 `EntitySummaryResolver` 批量解析当前公开状态：可用则刷新快照展示；不可用则条目仍保留记录但响应只包含泛化提示「该内容已不可用或已撤回」与移出操作，**不返回旧标题/摘要/缩略图/路径**；
   - 默认/私有收藏集只对所有者可见；公开收藏集 P2 默认不启用；任何收藏集不进入全局搜索（除非 Task 1.6 明确启用公开收藏集搜索，当前不作为 MVP 范围）；
   - 目标私有化/撤回不主动删除用户收藏条目（避免用户丢失整理），但展示降级；`ExplorationRecord` 不保存私有内容正文，仅 `EntityRef` + 上下文摘要，仅本人可读。
6. **所有权与授权**：所有 `collection` 命令/查询必须带当前登录用户 `ownerId`；越过所有者的操作统一 404/拒绝；默认收藏集由注册后首次收藏/访问时惰性创建（`ensureDefaultCollection(userId)`，唯一约束幂等）；不依赖 `admin` 直接改用户收藏。

## 后果

### 正面

- 严格保持 `collection` 只依赖 `shared`/`identity`，不新增反向依赖，符合 Task 1.4 边界；
- 收藏持久化保存用户整理结果，同时目标下架/撤回不泄露内容；
- SPI 位于下游、实现位于 `app`，未来新增可收藏实体类型只需扩展 `EntitySummaryResolver` 适配与类型枚举，不改 `collection → 核心模块` 依赖；
- 唯一约束 + 惰性默认收藏集避免重复条目与并发重复创建；
- 私有收藏集不进入搜索，减少隐私面。

### 负面 / 权衡

- 展示收藏时需批量解析当前公开状态，若收藏条目多会产生多次上游调用；通过批量接口/并行查询/限制单页数量缓解，种子规模下可接受；
- 快照可能过时，但最终以解析器当前状态为准；不可用降级不保留旧快照展示，用户可能不知道原内容标题（隐私优先权衡）；
- `app` 需维护各模块类型的解析映射，测试需覆盖所有允许的 `EntityType`，漏映射需在类型枚举/架构测试中拦截；
- 依赖 runtime DI 注入 SPI 实现，若启动时缺少实现 bean 会导致创业失败，应在 Task 8.3 配置测试校验；
- 不保存完整目标副本，若上游模块查询接口变化需同步维护适配器。

## 替代方案

| 方案 | 不选原因 |
| --- | --- |
| 让 `collection` 直接依赖 `museum`/`roam`/`atlas`/`chronicle` | 违反 Task 1.4 依赖边，形成下游→上游反向耦合，导致变更与构建边界破坏 |
| 在 `collection` 中保存目标实体全量副本 | 数据重复、同步困难、下架后可能泄露旧标题/正文；快照仅作展示缓存且不可在不可用时展示 |
| 只用 `EntityRef` 不存快照 | 每次展示都跨模块查询压力大，列表页需要标题/缩略图；快照提升体验，但以解析器当前状态为准 |
| 把 SPI 定义在上游模块并让 `collection` 调用 | 不符合“SPI 由下游定义、实现放应用层”的解耦方式，会引入上游对下游集合概念的依赖 |
| 目标撤回后自动删除用户收藏条目 | 用户整理结果丢失，且难以区分主动删除与自动清理；采用保留条目但内容不可用降级 |
| 用数据库外键约束收藏引用 | 跨模块外键被禁止；目标删除/状态变化由应用层解析处理 |
| 允许公开收藏集进入搜索 | 涉及隐私/范围扩大，Task 1.6 当前 P0 仅私人收藏集；如未来开放需单独任务与 ADR |

## 合规、边界与验收映射

- `U-01`：登录后跨模块实体收藏/取消收藏、状态持久化、访客重定向登录带安全 `returnTo`；
- `U-02`：默认/自定义收藏集管理、默认唯一不可删除、仅所有者可操作、唯一约束；
- `U-03`/`U-04`：个人页汇总/私有内容不泄露；`S-03`：失效/无权限实体在搜索结果不泄露（与搜索联动）；
- 与 `S-03`/Task 1.6 隐私边界一致：不可用条目不返回旧标题/缩略图；符合 E14/E15 依赖边。

## 验证方式

- 架构测试：`collection` 模块不依赖 `museum`/`roam`/`atlas`/`chronicle`/`search`/`admin`；`CollectionEntitySummaryResolver` 位于 `app` 且实现 `collection.api.spi` 接口；
- 集成测试：
  - 新用户首次收藏自动创建唯一默认收藏集；同一 `EntityRef` 重复收藏不产生重复条目；重复调用幂等；
  - 非所有者访问他人收藏集/删除/重命名返回 404/403 且不泄露数据；
  - 收藏公开实体后，目标撤回/隐藏/暂停/删除→查询返回不可用泛化文案、无旧标题/摘要/缩略图，仍可移出；
  - 尝试收藏私有/草稿/不存在/未知类型被拒绝且不泄露目标存在性；
  - 并发收藏同一实体唯一约束兜底；
- E2E：地点/事件/真实作品/虚拟展馆/历史实体收藏→`/me/collections` 展示→管理员暂停虚拟展馆→收藏集显示不可用→恢复后重新可见。

## 参考来源

- Task 1.4 模块边界与 SPI： [`MODULE_BOUNDARIES.md`](../architecture/MODULE_BOUNDARIES.md) 第 2、5 节；[`module-dependency-index.csv`](../architecture/module-dependency-index.csv) E14/E15
- 领域模型 `Collection`/`CollectionItem`/`ExplorationRecord`：[`DOMAIN_MODEL.md`](../architecture/DOMAIN_MODEL.md)
- 系统架构收藏流：[`SYSTEM_ARCHITECTURE.md`](../architecture/SYSTEM_ARCHITECTURE.md) 第 8.2 节
- 认证与安全回跳：[`ADR-0004`](ADR-0004-session-authentication-authorization-and-creator-grant.md)
