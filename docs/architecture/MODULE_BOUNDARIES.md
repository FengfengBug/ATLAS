# ATLAS 模块边界、职责与依赖规则

> 文档编号：ATLAS-ARCH-MODULE-001\
> 版本：v0.1.0（Task 1.4 交付）\
> 建立日期：2026-12-22\
> 当前状态：已完成（Task 1.4 已经用户验收）\
> 所属任务：Task 1.4 核心业务领域建模与模块边界确定\
> 上游依据：`PROJECT_GUIDE.md` 第 5、9.3、10 节；`docs/architecture/DOMAIN_MODEL.md`\
> 配套文件：`docs/architecture/domain-model-index.csv`、`docs/architecture/module-dependency-index.csv`\
> 范围说明：定义模块职责、公开接口边界、数据所有权、依赖方向与协作规则；不创建 Java 工程、包目录、数据库或部署配置。

---

## 0. 一页结论

1. **采用模块化单体（Modular Monolith）**：初期一个后端部署单元、按限界上下文划分为 11 个业务/支撑模块加 1 个共享内核；不拆微服务、不引入消息队列、不做跨库分布式事务。
2. **模块清单**：`identity`、`media`、`museum`（含 `real`/`virtual`/`film` 三个隔离子域）、`roam`、`atlas`、`chronicle`、`collection`、`community`、`notification`、`search`、`admin`，以及 `shared` 共享内核。
3. **每个模块拥有自己的数据与写入口**：一个聚合只有一个所有者模块；跨模块只能通过公开 `api` 的查询/命令契约、领域事件或明确 SPI 交互；禁止跨模块直接访问数据表、仓储或领域对象。
4. **依赖方向单向无环**：分层顺序为 `shared` → `identity` / `media` → 核心探索上下文（`museum` → `roam` → `atlas` / `chronicle`） → 支撑/下游上下文（`collection`、`community`、`notification`、`search`） → `admin`。允许的只读查询仅限 `atlas → roam`、`roam → museum`、`chronicle → roam` 三条核心链路。
5. **禁止反向依赖**：核心业务模块不得依赖 `collection`、`community`、`notification`、`search`、`admin`；`search` 不得被任何模块作为数据源；`admin` 不被任何业务模块依赖。
6. **MUSEUM 子域隔离**：`museum.real`、`museum.virtual`、`museum.film` 不共享聚合和写入口；`museum.music` 不建模块，仅保留前端占位。
7. **跨模块协作只允许四种方式**：只读查询端口（同步）、公开应用服务编排（同模块事务）、集成事件（异步、幂等）、应用层适配的 SPI（供 Collection/Community/Search 解耦）。
8. **数据所有权独立于物理存储**：初期可使用单一数据库，但必须按模块划分 schema/表前缀，禁止跨模块外键；物理方案在 Task 1.7 决定。
9. **治理动作经公开命令**：`admin` 通过各模块的应用服务执行下架/隐藏/暂停等动作，写 `AuditEntry`，不能直接改领域表。
10. **本文件是模块边界基线**：正式 ADR 与包名/构建强制方式在 Task 1.7 / 3.4 固化；Task 1.4 不创建任何业务工程文件。

---

## 1. 模块化单体的边界原则

| 原则 | 规则 | 违例示例 |
| --- | --- | --- |
| 单一所有者 | 每个聚合/实体由唯一模块拥有写权限；其他模块只读或引用 ID | `roam` 直接更新 `museum.real` 的场馆名称 |
| API 即契约 | 跨模块只能用对方 `api` 包的公开接口、DTO 与事件；不暴露实体/聚合 | `collection` 导入 `roam.domain.Route` |
| 数据不跨界 | 不跨模块查询表/视图/仓储；不建立跨模块外键；不共享可变实体缓存 | `search` 直接 JOIN `museum_work` |
| 事务有边界 | 一次数据库事务只修改一个模块；跨模块通过编排/事件最终一致 | 发布虚拟展馆时在同一事务同时改 `media` 版权表 |
| 依赖单向 | 依赖图必须无环，且遵守 `module-dependency-index.csv` | `atlas` 依赖 `collection` 获取收藏数 |
| 共享内核最小化 | `shared` 只放通用值对象/错误/事件信封，不放业务实体与业务服务 | 把 `Venue` 放到 `shared` 供多模块共用 |
| 变更可追踪 | 新增跨模块依赖/事件/数据所有权变化须更新文档、索引与 Worklog；架构变化按 AGENTS 记录 ADR | 私下新增 `roam → community` 调用 |
| 不提前微服务化 | 初期进程内模块；接口设计保持边界清晰，但不得提前引入服务发现、RPC、消息队列 | 为 NFT/音乐占位新建独立服务 |

---

## 2. 模块职责与公开接口

### 2.1 模块总表

| 模块代码 | 模块名称 | 层/角色 | 拥有数据（聚合/投影） | 公开接口（逻辑名称，非代码） | 允许依赖（仅 `api`/共享） | 不负责 |
| --- | --- | --- | --- | --- | --- | --- |
| `shared` | 共享内核 | 值对象与公共契约 | 无业务表 | `GeoPoint`、`GeoBounds`、`TimeRange`、`HistoricalDateRange`、`DataStatus`、`EntityRef`、`ExternalRef`、`MediaRef`、`SourceRef`、`DomainError`、`IntegrationEvent` 信封 | 无 | 业务实体、持久化、业务规则 |
| `identity` | 账户与身份 | 通用支撑/基础层 | `User` | `IdentityQuery`（用户摘要/公开主页）、`UserCommandService`（注册/资料/角色/状态）、`AuthService`（认证入口） | `shared` | 业务内容的收藏/评论/权限细则 |
| `media` | 媒体、来源与版权 | 支撑/基础层 | `MediaAsset`、`RightsRecord`、`SourceRecord` | `MediaAssetService`、`MediaAssetQuery`、`RightsRecordService`、`SourceRegistryService`、`SourceQuery` | `shared` | 场景内容、作品/展品本体、对象存储运维细节 |
| `museum`（`real`） | 真实场馆与展览 | 核心/中游 | `Venue`、`Exhibition`、`RealWork` | `MuseumVenueQuery`、`MuseumRealCommandService`、`MuseumRealModerationService`、事件发布 | `shared`、`media` | 用户虚拟展馆、影视条目、ROAM 地点 |
| `museum`（`virtual`） | 虚拟展馆 | 核心/中游 | `VirtualPavilion`、`VirtualWork` | `VirtualPavilionQuery`、`VirtualPavilionCommandService`、`VirtualPavilionModerationService` | `shared`、`media`、`museum` 内应用编排（不依赖 `real`/`film` 内部） | 真实场馆认证、音乐播放、跨子域实体复制 |
| `museum`（`film`） | 影视展馆 | 核心/中游 | `FilmWork` | `FilmWorkQuery`、`FilmCurationSyncService`、`FilmWorkModerationService` | `shared`、`media` | 用户自由添加影片、音乐/视频播放服务 |
| `roam` | 城市探索 | 核心/中游 | `City`、`Place`、`Route`、`ExplorationNote` | `RoamCityQuery`、`RoamPlaceQuery`、`RoamCommandService`、`RoamModerationService` | `shared`、`media`、`museum`（只读 `MuseumVenueQuery`） | 真实场馆内容本体、历史地点、收藏集 |
| `atlas` | 全球自然探索 | 核心/中游 | `DataLayer`、`ObservationBatch`、`NaturalEvent`、`Region`、`CustomLayerPreset` | `AtlasDataQuery`、`AtlasEventQuery`、`AtlasRegionQuery`、`AtlasCommandService` | `shared`、`media`、`roam`（只读 `RoamCityQuery`） | 城市地点/路线、历史文明、数据供应商实现细节 |
| `chronicle` | 历史与文明 | 核心/中游 | `HistoricalPeriod`、`Civilization`、`HistoricalEvent`、`HistoricalPerson`、`HistoricalPlace`、`Topic` | `ChronicleQuery`、`HistoricalPlaceQuery`、`TopicQuery`、`ChronicleCommandService` | `shared`、`media`、`roam`（只读 `RoamPlaceQuery`） | 现代地点/城市实体、现代区域边界、场馆内容 |
| `collection` | 收藏与个人内容 | 支撑/下游 | `Collection`、`ExplorationRecord` | `CollectionCommandService`、`CollectionQuery`、`ExplorationRecordService`；`EntitySummaryResolver` SPI | `shared`、`identity`（只读用户） | 收藏目标实体本体、评论/关注 |
| `community` | 社区互动 | 支撑/下游 | `Comment`、`Rating`、`Follow` | `CommunityCommandService`、`CommunityQuery`、`CommunityModerationService`；`EntityAccessChecker` SPI | `shared`、`identity`（只读用户） | 目标内容本体、收藏集、通知投递实现 |
| `notification` | 通知与订阅 | 通用/下游 | `Subscription`、`Notification` | `NotificationCommandService`、`NotificationQuery`、`SubscriptionQuery` | `shared`、`identity`（只读用户）、`atlas`（只读/事件契约） | 自然事件数据、站外推送渠道实现（后续任务） |
| `search` | 搜索投影 | 查询/下游 | `SearchDocument`（投影） | `SearchQueryService`、`SearchIndexRebuildService`（内部/后台） | `shared`、各公开内容模块查询/事件契约 | 任何业务实体的源数据、写入业务模块 |
| `admin` | 后台治理 | 编排/最外层 | `ModerationCase`、`AuditEntry`、`OperationSetting` | `ModerationService`、`AuditQuery`、`OperationSettingService` | `shared`、`identity`、`media` 及所有业务模块公开 `api` | 替代模块领域规则、直接访问业务表、绕过审计 |

> `museum` 在构建/部署上仍是一个模块代码，内部按 `real`、`virtual`、`film` 三个隔离子包组织；`museum.real` 与 `museum.virtual` 之间不直接引用领域对象，只允许模块内应用服务通过公开摘要端口进行受控关联校验（Task 6.12 细化）。

### 2.2 明确不建立的模块

| 名称 | 当前处理 | 理由 |
| --- | --- | --- |
| `music` | 不建模块/聚合/服务；仅 `/museum/music` 前端 Coming Soon 占位 | Task 6.13 明确暂不实现播放、曲库、上传与管理 |
| `nexus` | 不建模型/路由/模块 | 未来扩展方向，Task 1.3 已决定不进入本版导航 |
| `community` 以外的社交子模块（如 IM、私信） | 不在本版 | 无对应任务要求，避免范围膨胀 |
| 独立 `source` 模块 | 不单列；`SourceRecord` 归属 `media` | 来源与版权记录同属内容合规链，避免多一个碎模块 |

---

## 3. 模块依赖规则

### 3.1 允许的依赖图

```mermaid
flowchart BT
    SHARED["shared"]
    ID["identity"]
    MEDIA["media"]
    MUSEUM["museum"]
    ROAM["roam"]
    ATLAS["atlas"]
    CHRON["chronicle"]
    COLL["collection"]
    COMM["community"]
    NOTIF["notification"]
    SEARCH["search"]
    ADMIN["admin"]

    ID --> SHARED
    MEDIA --> SHARED
    MUSEUM --> SHARED
    MUSEUM --> MEDIA
    ROAM --> SHARED
    ROAM --> MEDIA
    ROAM --> MUSEUM
    ATLAS --> SHARED
    ATLAS --> MEDIA
    ATLAS --> ROAM
    CHRON --> SHARED
    CHRON --> MEDIA
    CHRON --> ROAM
    COLL --> SHARED
    COLL --> ID
    COMM --> SHARED
    COMM --> ID
    NOTIF --> SHARED
    NOTIF --> ID
    NOTIF --> ATLAS
    SEARCH --> SHARED
    SEARCH -.-> MUSEUM
    SEARCH -.-> ROAM
    SEARCH -.-> ATLAS
    SEARCH -.-> CHRON
    SEARCH -.-> ID
    SEARCH -.-> COLL
    SEARCH -.-> COMM
    ADMIN --> SHARED
    ADMIN --> ID
    ADMIN --> MEDIA
    ADMIN --> MUSEUM
    ADMIN --> ROAM
    ADMIN --> ATLAS
    ADMIN --> CHRON
    ADMIN --> COLL
    ADMIN --> COMM
    ADMIN --> NOTIF
    ADMIN --> SEARCH
```

### 3.2 依赖矩阵（规则表）

| 模块 | 允许依赖 | 其中只读/事件契约 | 明确禁止 |
| --- | --- | --- | --- |
| `shared` | 无 | — | 依赖任何业务模块；持久化；包含业务实体 |
| `identity` | `shared` | — | 依赖业务模块；保存内容数据 |
| `media` | `shared` | — | 依赖业务模块；决定内容发布状态 |
| `museum` | `shared`、`media` | `media` 仅资产/来源/版权只读与绑定 | 依赖 `roam`/`atlas`/`chronicle`/下游模块；直接引用 `roam.Place` 等 |
| `roam` | `shared`、`media`、`museum` | `museum` 仅 `MuseumVenueQuery` 场馆摘要查询，只读 | 写场馆；依赖 `atlas`/`chronicle`/下游模块；把虚拟展馆当真实场馆 |
| `atlas` | `shared`、`media`、`roam` | `roam` 仅 `RoamCityQuery` 城市目录，只读 | 写城市/地点；依赖 `chronicle`/下游模块；把现代 `Region` 当历史边界 |
| `chronicle` | `shared`、`media`、`roam` | `roam` 仅 `RoamPlaceQuery` 地点校验，只读 | 写现代地点；依赖 `atlas`/下游模块；复用 `Region` 边界表示历史疆域 |
| `collection` | `shared`、`identity` | `identity` 仅用户状态/摘要只读 | 直接依赖核心业务模块实体；写目标实体；向其他模块暴露仓储 |
| `community` | `shared`、`identity` | `identity` 仅用户摘要/状态只读 | 直接依赖核心业务模块实体；写目标实体；绕过审核删除原始内容 |
| `notification` | `shared`、`identity`、`atlas` | `identity` 只读；`atlas` 只读/事件契约 | 写 Atlas 数据；依赖 `museum`/`roam`/`chronicle`（初始未开放，后续须登记）；携带敏感信息 |
| `search` | `shared` 及各公开内容模块的查询/事件契约 | 所有上游均为只读/事件投影 | 被任何业务模块依赖；写入业务实体；索引私有/草稿内容 |
| `admin` | `shared`、`identity`、`media` 及各业务模块公开 `api` | 治理命令经公开应用服务 | 被任何业务模块依赖；直接访问其他模块仓储/数据库；绕过审计 |
| 任何模块 | 不得依赖 | — | `search`、`admin` 作为反向依赖；`shared` 作为业务实体垃圾桶 |

> 完整逐边清单（用于机器校验）见 `docs/architecture/module-dependency-index.csv`。任何新增依赖必须先更新该 CSV 和本文档，再在实现中引入。

### 3.3 依赖方向约束（可自动检查）

1. **拓扑顺序**：`shared` → `identity` / `media` → `museum` → `roam` → `atlas` / `chronicle` → `collection` / `community` / `notification` / `search` → `admin`；允许同层内仅按第 3.2 节已列出的方向依赖；
2. **不允许环**：以 `module-dependency-index.csv` 进行有向无环图校验；任何环都视为架构错误；
3. **只能引用公开 `api`**：允许依赖某模块时，只可访问其 `api` 包的公开接口、DTO、事件；禁止访问 `domain`、`application`、`infrastructure` 包；
4. **禁止跨模块事务/连接**：不得通过共享数据库连接直接操作其他模块表；如确有读写组合需求，由下游应用服务编排或事件实现；
5. **禁止依赖倒置滥用**：不允许为了绕开依赖规则把业务实体/服务塞进 `shared`；跨模块抽象必须登记在对应模块的 `spi`/`api` 并有明确适配器归属。

### 3.4 核心只读查询端口（三条核心链路）

| 调用方 | 提供方 | 端口（逻辑） | 用途 | 约束 |
| --- | --- | --- | --- | --- |
| `atlas` | `roam` | `RoamCityQuery` | 地球入口展示公开城市目录、按坐标范围查询城市摘要 | 只读；不返回城市内部草稿/私有内容；不写回 |
| `roam` | `museum` | `MuseumVenueQuery` | 地点关联真实场馆时校验 ID 并获取展示摘要 | 只读；只返回 `museum.real` 公开/核验场馆摘要；不返回虚拟展馆 |
| `chronicle` | `roam` | `RoamPlaceQuery` | 历史地点可选关联现代地点时的存在性/公开性校验与摘要 | 只读；仅返回公开地点摘要；不修改现代地点 |

> 除上述三条外，核心探索上下文之间不新增同步依赖；跨模块展示优先由前端/API 组合或事件投影完成。新增只读端口须更新依赖 CSV 与 Worklog。

---

## 4. 数据所有权与存储边界

### 4.1 所有权矩阵

| 数据对象 | 所有者模块 | 写入口 | 其他模块读取方式 | 逻辑表/前缀（概念） |
| --- | --- | --- | --- | --- |
| `User` / 角色 / 主页 | `identity` | `UserCommandService` | `IdentityQuery` 只读 DTO | `identity_*` |
| `MediaAsset` / `RightsRecord` / `SourceRecord` | `media` | `media` 应用服务 | `MediaAssetQuery` / `SourceQuery` 只读摘要；内容聚合只存 ID | `media_*`；对象存储桶另行配置 |
| `Venue` / `Exhibition` / `RealWork` | `museum.real` | `MuseumRealCommandService` | `MuseumVenueQuery` 等公开查询；仅摘要 DTO | `museum_real_*` |
| `VirtualPavilion` / `VirtualWork` | `museum.virtual` | `VirtualPavilionCommandService` | `VirtualPavilionQuery` 公开摘要 | `museum_virtual_*` |
| `FilmWork` | `museum.film` | `FilmCurationSyncService`（仅名单同步）/审核命令 | `FilmWorkQuery` 公开摘要 | `museum_film_*` |
| `City` / `Place` / `Route` / `ExplorationNote` | `roam` | `RoamCommandService` | `RoamCityQuery` / `RoamPlaceQuery` 等公开摘要 | `roam_*` |
| `DataLayer` / `ObservationBatch` / `NaturalEvent` / `Region` / `CustomLayerPreset` | `atlas` | `AtlasCommandService` / 数据导入应用服务 | `AtlasDataQuery` / `AtlasEventQuery` / `AtlasRegionQuery` | `atlas_*` |
| 历史时期/文明/事件/人物/地点/专题 | `chronicle` | `ChronicleCommandService` | `ChronicleQuery` / `HistoricalPlaceQuery` / `TopicQuery` | `chronicle_*` |
| `Collection` / `ExplorationRecord` | `collection` | `CollectionCommandService` | `CollectionQuery`；公开收藏可进搜索投影 | `collection_*` |
| `Comment` / `Rating` / `Follow` | `community` | `CommunityCommandService` | `CommunityQuery` | `community_*` |
| `Subscription` / `Notification` | `notification` | `NotificationCommandService` | `NotificationQuery` / `SubscriptionQuery` | `notification_*` |
| `SearchDocument` 投影 | `search` | `SearchIndexRebuildService` / 事件消费者 | `SearchQueryService` 查询 | `search_*`（可重建） |
| `ModerationCase` / `AuditEntry` / `OperationSetting` | `admin` | `ModerationService` / `OperationSettingService` | `AuditQuery`；管理后台接口 | `admin_*` |

### 4.2 数据边界规则

1. **逻辑所有权先于物理实现**：无论 Task 1.7 最终选单库多 schema、单 schema 多前缀还是其他形式，表/集合的所有权不得跨模块；禁止跨模块 FOREIGN KEY 与跨模块 JOIN 写入路径；
2. **引用用稳定 ID**：跨模块引用保存不可变 ID（`EntityRef` 或 `UserId`/`AssetId`/`SourceId` 等）；不保存另一模块可变标题作为唯一关联依据（展示快照属于投影，允许过期但可刷新）；
3. **禁止共享可变仓储**：每个模块只定义自己的仓储接口，禁止让其他模块注入使用；
4. **投影可重建**：`SearchDocument` 与 `CollectionItem.snapshot` 是投影/快照，可重建、可丢弃，不替代源数据；
5. **对象存储只存 blob**：`MediaAsset.storageRef` 指向对象存储键；业务表不保存二进制大对象；文件访问与授权策略在 Task 1.7 / 6.5 细化；
6. **软删除与保留**：被收藏/评论引用的公开实体下架或删除前先更新状态并发布事件；Collection 读取端按公开状态过滤；用户删除数据的最终保留策略在 Task 8.7 / 9.x 确认。

---

## 5. 跨模块协作模式

### 5.1 四种允许的协作方式

| 方式 | 使用场景 | 事务/一致性 | 例子 | 禁止 |
| --- | --- | --- | --- | --- |
| 只读查询端口（同步） | 校验 ID 是否存在、获取展示摘要、构建导航/目录 | 只读；不参与调用方写事务 | `roam` 调 `MuseumVenueQuery` 校验真实场馆 | 调用对方命令接口修改数据；在大查询中循环调用 |
| 公开应用服务编排 | 同一模块内的跨聚合用例；`admin` 触发治理动作 | 单模块事务或幂等命令；跨模块用补偿/事件 | 发布虚拟展馆前检查作品归属；管理员隐藏评论 | 直接注入其他模块仓储/实体 |
| 集成事件（异步） | 搜索索引、通知、快照刷新、审计/统计等副作用 | 至少一次投递；消费者幂等；可重试 | 消费 `NaturalEventPublished` 生成通知与搜索文档 | 把事件当同步查询用；在事件里携带敏感信息 |
| 应用层 SPI 适配 | `collection`/`community` 需要解析任意 `EntityRef`、判断公开性 | 只读适配器，绑定在下游应用层 | `EntitySummaryResolver` 调上游查询服务 | 把 SPI 实现放回上游模块内部形成反向依赖 |

### 5.2 关键业务链路的模块协作

| 业务链路 | 数据流与边界 | 说明 |
| --- | --- | --- |
| 自然事件 → 城市 → 真实场馆 → 展览/作品 | `atlas` 发布事件 → 前端/应用组合 `roam` 城市与 `museum.real` 场馆/展览；`roam.Place.linkedVenueRef` 只存场馆 ID | 不在任一模块内复制完整场馆/事件对象；跳转使用权威详情页路由 |
| 城市地点 → 历史背景 | `chronicle.HistoricalPlace.modernPlaceRef` 只读引用 `roam` 地点；历史地点页可反查关联专题/事件 | 历史时间与边界独立保存，不用现代 `Region` 几何替代 |
| 媒体资源与来源 | `media` 拥有 `MediaAsset`/`RightsRecord`/`SourceRecord`；内容模块只存资产/来源 ID 并在发布前通过 `RightsRecord` 检查 | 版权状态变化通过事件提示复核；无授权使用占位 |
| 真实场馆 ≠ 虚拟展馆 | `museum.real` 与 `museum.virtual` 独立聚合；虚拟展馆页始终带用户策展标识；可选关联真实地点/场馆时仅存只读 ID 并经审核 | 不得把虚拟展馆挂入真实场馆的官方展览列表而不加区分 |
| 影视名单策展 | 外部同步任务读取 `film-tv-list.txt` → `FilmCurationSyncService` 协调 `FilmWork`；元数据补充需有 `SourceRecord` | 无网页自由录入入口；名单撤回则 `FilmWork` 隐藏 |
| 收藏与展示快照 | 任意上下文公开实体 → `EntityRef` → `collection` 默认/自定义收藏集；`EntitySummaryResolver` 解析标题/徽标/缩略图 | 公开收藏集过滤私有/下架实体；快照过期可刷新 |
| 评论、评分与关注 | `community` 以 `EntityRef` 指向目标公开实体；`EntityAccessChecker` 校验类型与可见性 | 不直接写入目标模块；审核通过 `ModerationCase` 调 `CommunityModerationService` |
| 全局搜索 | 上游集成事件/公开查询 → `search` 投影 `SearchDocument`；返回带类型/世界的命中项 | 只索引公开内容；重建不依赖业务表直读 |
| 通知与订阅 | 用户创建 `Subscription`（引用 Atlas 区域/事件筛选）→ `atlas.NaturalEventPublished` → `notification` 生成去重 `Notification` | 初始仅自然事件提醒；扩展事件类型须登记依赖 |
| 后台审核与配置 | 管理员创建 `ModerationCase` → 调用目标模块治理命令（如隐藏评论/暂停展馆）→ 写 `AuditEntry` | 治理动作可追踪；不得直接改表；不同模块状态即时/最终一致按事件处理 |

### 5.3 跨模块调用实现约定

- **DTO 不可泄露实体**：查询端口返回记录型 DTO（后续实现时使用 Java record/不可变对象），包含 `id`、名称、状态、徽标等展示所需最小字段，不返回聚合内部结构；
- **批量与去重**：下游一次只读调用只解析一个上下文；避免 N+1 查询；`search`/`collection` 批量解析由应用层缓存/编排控制，不把关联查询压进上游领域；
- **失败处理**：同步只读查询失败不伪造数据；展示侧降级为不可用/重试，写操作跨模块失败不回滚已完成的上游事件，由幂等重试/人工修复；
- **幂等键**：命令与事件消费者以幂等键/事件 ID 去重；通知以 `(recipientId, dedupeKey)` 去重；发布/撤回命令允许重复调用不产生重复结果。

---

## 6. 模块内部结构与边界强制（概念约定）

> 本节仅定义命名与分层约定，不创建目录、包或代码；实际包根与构建插件在 Task 1.7 / 3.4 决定。

### 6.1 每个模块的四层内部结构

| 层 | 职责 | 可见性 | 允许依赖 |
| --- | --- | --- | --- |
| `api` | 公开应用服务接口、命令/查询 DTO、集成事件契约、SPI 接口 | 对整个后端公开（仅此层） | `shared`；推荐独立 API DTO，不直接暴露领域实体 |
| `application` | 用例编排、事务边界、权限校验、SPI 适配 | 模块私有 | 本模块 `domain`、公开 `api`、上游模块 `api`、`shared` |
| `domain` | 聚合、实体、值对象、领域服务、仓储接口、领域事件 | 模块私有 | `shared`（不依赖其他模块，不依赖框架/基础设施） |
| `infrastructure` | 仓储实现、外部 API/对象存储/文件适配、事件发布/订阅实现 | 模块私有 | 本模块 `domain` 端口、`application` 配置、基础设施库 |

**规则**：

- 其他模块唯一可导入的是 `api`；`application`、`domain`、`infrastructure` 均模块私有；
- API 层不直接返回领域实体，返回 DTO 或 ID；命令返回执行结果/ID；
- `domain` 不引用其他模块、HTTP/持久化框架；如使用 ORM 注解与否由 Task 1.7 ADR 决定（若使用必须接受架构测试约束）；
- `museum` 内部 `real`/`virtual`/`film` 各自拥有 `api`/`application`/`domain`/`infrastructure` 子包；子域间不互相引用 `domain`，必须通过 `museum` API 或模块内应用服务接口协调。

### 6.2 模块代码命名约定

- 模块根包占位：`com.atlas.<module>`（最终根包与 groupId 在 Task 1.7 / 3.4 确定）；
- 公开接口以 `Query` / `CommandService` / `ModerationService` 结尾；集成事件用过去式动词命名，如 `NaturalEventPublished`；
- SPI 命名 `EntitySummaryResolver`、`EntityAccessChecker`，接口定义在下游模块 `api.spi`，实现放在下游 `application` 或组合根适配器；
- 不使用 `common`、`util`、`manager` 等模糊命名放业务逻辑；公共工具仅属于 `shared` 且无业务实体。

### 6.3 边界强制方案（后续执行）

1. **架构测试**：Task 3.4 工程初始化后，用架构测试（如 ArchUnit，选型在 Task 1.7 决定）验证：
   - 模块间依赖仅允许矩阵中的边；
   - 禁止跨模块引用 `domain`/`application`/`infrastructure`；
   - `shared` 不依赖业务模块、不包含聚合实体；
   - `domain` 不依赖 `infrastructure`；
2. **构建检查**：将边界测试纳入本地与 CI（若 Task 1.7 建立 CI）；违反即失败；
3. **评审检查**：任何跨模块新增交互必须检查三个问题：谁是数据所有者？是否需要只读端口/事件/SPI？是否更新 `module-dependency-index.csv` 与说明？
4. **动态校验**：当前 Task 1.4 用脚本校验 `module-dependency-index.csv` 无环、模块名合法；结果记录在 `docs/WORKLOG.md` 第 12 节。

---

## 7. 权限、可见性与审计边界

| 角色/主体 | 可写范围 | 读取范围 | 治理能力 |
| --- | --- | --- | --- |
| 访客（未认证） | 无 | 公开已发布实体、公开收藏集、公开搜索、公开主页 | 无 |
| `EXPLORER`（默认注册用户） | 自己的 `Collection`、`ExplorationRecord`、`ExplorationNote`（如允许）、`Comment`/`Rating`/`Follow`、`Subscription`、`Notification` 已读状态 | 公开内容 + 自己的私有内容 | 无 |
| `CREATOR` | 在 `EXPLORER` 基础上创建/发布自己的 `VirtualPavilion`、`VirtualWork` | 同上 + 自己草稿/被暂停展馆的受限视图 | 无 |
| `ADMIN` | 通过 `admin` 应用服务执行审核/配置命令；不直接编辑他人内容 | 审核所需内容与管理数据（敏感字段按需脱敏） | 有，且所有操作写 `AuditEntry` |
| 系统任务 | `media` 资产入库、`museum.film` 名单同步、`search` 重建、`notification` 事件消费 | 任务所需最小范围 | 无用户治理权限；系统行为需可审计 |

**边界规则**：

- 领域层不信任调用方已做权限校验：应用服务在调用聚合命令前做角色/所有权校验，聚合内部仍坚持自身不变量；
- 管理员不能借 `admin` 模块直接改写 `ownerId`、正文或历史事实；如需下架/隐藏/暂停，调用所属模块公开治理命令；
- 公开 API/查询端口必须过滤 `DRAFT`、私有、`SUSPENDED`、`WITHDRAWN` 内容；`Collection` 公开读取时重新检查目标可见性；
- 审计记录不保存密码、令牌、完整隐私资料；`AuditEntry` 只追加。

---

## 8. 一致性、事务与事件规则

1. **事务范围**：应用服务开启事务，仅覆盖本模块一个聚合（必要时同模块多个聚合同事务编排）；跨模块一律不在同一数据库事务内；
2. **事件发布**：领域事件在聚合提交后发布；需要可靠投递时，Task 1.7 决定是否采用 outbox/事务消息；本任务不强制引入消息中间件；
3. **消费者幂等**：Search、Notification、Collection 快照刷新以 eventId/业务键去重；失败重试不产生重复数据；
4. **最终一致窗口**：发布内容到搜索/通知/收藏快照可见存在短暂延迟，前端应可处理「发布成功但检索稍后可见」；管理后台提供重建索引入口（Task 1.7 / 6.x 细化）；
5. **补偿**：极少跨模块流程（如管理员暂停展馆并通知所有者）通过顺序命令与事件完成；失败保留待处理状态并记录审计，不使用分布式事务；
6. **并发**：聚合根使用乐观锁版本；发布/撤回/治理命令重复提交幂等；`Collection`、`Route`、`VirtualPavilion` 等编辑冲突返回明确冲突错误。

---

## 9. 验收核对与后续交接

### 9.1 Task 1.4 验收关注点

| 验收关注点 | 本文档对应 | 结果 |
| --- | --- | --- |
| 模块清单完整且与上下文一致 | 第 2.1 节 11 个模块 + `shared`；与 `DOMAIN_MODEL.md` 一致 | 已完成 |
| 职责不重叠、不遗漏 | 第 2.1 节职责与「不负责」列；Media/Community/Search/Admin 边界 | 已完成 |
| 依赖方向明确 | 第 3.1–3.4 节与 `module-dependency-index.csv` | 已完成 |
| 数据所有权清晰 | 第 4 节所有权矩阵与边界规则 | 已完成 |
| 跨模块协作可执行 | 第 5 节四种协作方式与业务链路表 | 已完成 |
| 权限与审计边界明确 | 第 7 节角色写入范围、治理与审计规则 | 已完成 |
| 未提前创建工程/数据库 | 无 `frontend/`、`backend/`、`infra/` 文件新增；仅架构文档与 CSV | 已完成 |

### 9.2 后续任务使用方式

- **Task 1.5**：按第 5.2 节的数据流确认外部数据源、版权与来源登记；`SourceRecord`/`RightsRecord` 字段按调研结果补充；
- **Task 1.6**：按模块依赖与业务链路确定 MVP 最小实现顺序；优先保证核心上下文 + 身份 + 媒体来源/版权基线，再纳入 Collection/Community/Search/Notification；
- **Task 1.7**：为以下事项形成 ADR：模块边界强制工具、持久化所有权实现（单库 schema/前缀）、ID 方案、事件发布/outbox、搜索索引、认证与密钥管理；
- **Task 3.4**：按第 6 节创建包结构与架构测试；不得把 `api` 之外的类型暴露给其他模块；
- **后续实现任务**：新增模块/端口/事件类型前先更新本文件、`module-dependency-index.csv` 与 Worklog。

### 9.3 待确认与风险提示

- 本任务确定的模块边界是待用户验收的设计基线；在用户验收前不作为已冻结的最终架构；
- 依赖图当前不包含 `notification` 对 `museum`/`roam`/`chronicle`/`community` 的事件消费；若 Task 8.6 扩展通知范围，必须登记新边并重新校验无环；
- `search` 对内容模块的读取通过公开查询/事件契约，若后续使用外部搜索引擎或 CDC，需要在 Task 1.7 重新评估数据同步合规性与数据所有权；
- `museum.virtual` 与 `museum.real` 的关联审核规则（Task 6.12）只保留只读 ID 关联方向，尚未定义具体审核状态机；
- `EntityRef` 的合法类型与评论/评分开放类型由 Task 8.4 最终确认。

---

*文档结束。最后核对日期：2026-12-22。*
