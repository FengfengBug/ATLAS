# ATLAS 领域模型与限界上下文设计

> 文档编号：ATLAS-ARCH-DOMAIN-001\
> 版本：v0.1.0（Task 1.4 交付）\
> 建立日期：2026-12-22\
> 当前状态：已完成（Task 1.4 已经用户验收）\
> 所属任务：Task 1.4 核心业务领域建模与模块边界确定\
> 上游依据：`PROJECT_GUIDE.md` 第 2、4、5、9.3、10 节；`docs/design/INFORMATION_ARCHITECTURE.md` 第 2.2、6、8 节\
> 配套文件：`docs/architecture/MODULE_BOUNDARIES.md`、`docs/architecture/domain-model-index.csv`、`docs/architecture/module-dependency-index.csv`\
> 范围说明：本文档只定义限界上下文、领域对象、不变量、跨上下文引用与领域事件；不定义数据库表、REST API 字段、代码结构或最终技术实现。

---

## 0. 一页结论

1. **11 个限界上下文 + 1 个共享内核**：核心探索上下文 4 个（`atlas`、`roam`、`museum`、`chronicle`），支撑/通用上下文 7 个（`identity`、`media`、`collection`、`community`、`notification`、`search`、`admin`），另设不含业务实体的 `shared` 共享内核。
2. **四个探索世界不共享业务实体**：全球区域、现代城市地点、真实场馆、历史地点是不同语义对象，通过不可变 ID 引用连接，不能合并成一张「地点表」或复制同一详情数据。
3. **MUSEUM 内部严格分为三个子域**：`museum.real`（真实场馆/展览/作品）、`museum.virtual`（用户策展虚拟展馆）、`museum.film`（用户名单驱动的影视作品）；音乐展馆只保留 UI Coming Soon，不建立领域模型；NEXUS 不建模。
4. **新增 `community` 上下文**：评论、评分与关注独立成界，不塞进 `collection`，也不让各业务模块直接维护评论表；跨模块互动统一通过 `EntityRef` 引用目标实体。
5. **`media` 管资产、许可与来源**：`MediaAsset`、`RightsRecord`、`SourceRecord` 为全站提供可追溯的来源与版权记录；任何对外发布内容必须能指向已核实版权或明确占位。
6. **`collection` 只引用、不拥有目标实体**：`CollectionItem` 通过 `EntityRef` 与展示快照引用跨模块内容；目标实体下架/转私有后，公开收藏集不得继续泄露内容。
7. **领域不变量围绕真实性设置**：真实场馆不得伪装虚拟、虚拟展馆不得冒充官方、影视作品只能来自用户 `film-tv-list.txt`、历史地图不得套用现代国界、Demo 必须显式标识、未核实版权素材只能用占位。
8. **聚合边界就是事务边界**：一次事务只修改一个聚合根（或同一聚合内的子实体）；跨聚合/跨上下文一致性通过应用服务编排与领域事件实现，初期不做分布式事务。
9. **依赖方向单向无环**：`shared` ← `identity` / `media` ← 核心探索上下文 ← 个人与支撑上下文 ← `admin`；核心之间只允许少量只读查询端口（`atlas → roam`、`roam → museum`、`chronicle → roam`），禁止反向写入。
10. **本任务是模型基线，不是最终数据库/API**：持久化方案、ID 生成、事件传输、认证与模块边界强制手段在 Task 1.7 形成 ADR，在 Task 3.x 落地。

---

## 1. 设计目标、依据与方法

### 1.1 设计输入

| 来源 | 已确认内容 | 对领域模型的约束 |
| --- | --- | --- |
| `PROJECT_GUIDE.md` 第 2 节 | 两条统一维度：地理空间链与时间链；所有模块共享位置、时间、账户、搜索、收藏与内容资源 | 空间与时间以共享值对象表达，不作为某个模块私有字段散落 |
| `PROJECT_GUIDE.md` 第 4 节 | ATLAS、ROAM、MUSEUM 四类展馆、CHRONICLE 的定位与边界 | 核心上下文拆分与子域边界 |
| `PROJECT_GUIDE.md` 第 5 节 | 核心联动链路、共享平台能力、模块化单体原则 | 跨上下文引用与只读查询端口 |
| `PROJECT_GUIDE.md` 第 10 节 | 实时/延迟/历史/Demo 标识、版权与来源记录、影视名单规则 | `DataStatus`、`SourceRecord`、`RightsRecord`、`FilmWork` 不变量 |
| `docs/design/INFORMATION_ARCHITECTURE.md` 第 2.2 节 | 权威实体归属与唯一权威页面 | 领域对象归属与路由不重复 |
| Task 1.4 任务清单 | 领域模型、限界上下文、模块职责与依赖规则 | 本文档与 `MODULE_BOUNDARIES.md` 的直接验收依据 |

### 1.2 设计方法

- 采用 DDD 战略设计确定限界上下文与上下文映射，再用战术设计定义聚合、实体、值对象、不变量与领域事件；
- 以「业务不变量放在哪个聚合内」「谁拥有写权限」「跨模块只通过什么契约通信」为核心判断标准；
- 不提前按数据库表或前端页面切分领域对象；页面与路由只是领域模型的视图；
- 不为 Task 1.4 之外的未来功能建空模块：音乐展馆、NEXUS 只记录边界，不建立领域对象。

### 1.3 与 `PROJECT_GUIDE.md` 建议模块的差异

`PROJECT_GUIDE.md` 第 9.3 节列出的候选业务模块为：Identity、Atlas、Roam、Museum、Chronicle、Collection、Notification、Admin。Task 1.4 在此基础上明确：

- **Media**：原先作为「Media / Asset」共享能力列出；现确立为独立支撑上下文，统一管理媒体资产、版权记录与外部来源记录，避免各模块各自保存来源与许可而导致不可追溯；
- **Community**：将 Task 8.4 / 8.5 的评论、评分、关注从 Collection 与各业务模块中独立出来，避免业务模块直接承担社区写入与审核状态；
- **Search**：明确为只读查询/投影模块，不是数据所有者；只保存可重建的 `SearchDocument`；
- **Admin**：定位为后台编排与治理模块，通过各业务模块的公开应用服务执行操作，不直接拥有场馆、作品、历史内容等业务实体；
- 以上差异在正式验收后更新 `PROJECT_GUIDE.md` 第 9.3 节；正式模块边界的技术实现由 Task 1.7 ADR 固化。

---

## 2. 通用语言与关键概念区分

### 2.1 核心术语

| 术语 | 定义 | 所属上下文 | 不等于 |
| --- | --- | --- | --- |
| `Region` / 区域 | 现代地理目录中的国家或地区实体，用于 ATLAS 区域概览与筛选 | `atlas` | ROAM 的 `City`/`Place`，CHRONICLE 的 `HistoricalPlace` |
| `City` / 城市 | ROAM 中可探索的城市入口，拥有坐标范围与城市内容 | `roam` | ATLAS 的 `Region` |
| `Place` / 地点 | 城市内的建筑、景点、文化场所等 POI | `roam` | 真实场馆内容本体；`Place` 只保存可选 `linkedVenueRef` |
| `RealVenue` / 真实场馆 | 现实中存在且经来源核验的文化场馆 | `museum.real` | `VirtualPavilion`、`FilmWork` |
| `VirtualPavilion` / 虚拟展馆 | 注册用户策展并发布的数字展馆 | `museum.virtual` | 真实场馆；必须显示用户策展标识 |
| `FilmWork` / 影视作品 | 用户名单中明确列出的电影/剧集条目及其元数据 | `museum.film` | 用户自定义展品；不得由 AI 添加 |
| `HistoricalPlace` / 历史地点 | 特定历史时期存在或发生变化的地点/区域 | `chronicle` | 现代 `Place`、`Region` |
| `Route` / 漫游路线 | 同一城市内有顺序的 `Place` 序列及计算出的距离/耗时 | `roam` | 无序收藏集 |
| `Collection` / 收藏集 | 跨模块实体的用户分组，引用目标实体而非拥有目标实体 | `collection` | 实体本体；不能修改被收藏内容 |
| `SourceRecord` / 来源记录 | 一条外部资料/数据提供方的可追溯记录（名称、URL、条款、访问时间） | `media` | `RightsRecord`：来源说明不等于取得再分发许可 |
| `RightsRecord` / 版权记录 | 某项媒体资产的版权方、许可类型、署名与可用范围 | `media` | `SourceRecord`：权限记录必须可对应资产 |
| `MediaAsset` / 媒体资产 | 存储在对象存储中的图片、视频、音频或模型文件元数据 | `media` | 业务实体；作品/展品通过资产引用绑定 |
| `EntityRef` / 实体引用 | `(entityType, entityId)` 的只读引用，用于跨上下文引用任意公开实体 | `shared` | 对象引用；跨上下文不直接持有对方领域对象 |
| `DataStatus` | `REALTIME` / `DELAYED` / `HISTORICAL` / `DEMO` 四类数据状态 | `shared` | 页面视觉主题 |
| `HistoricalDateRange` | 支持公元前/公元后、近似值、不确定性与纪年说明的历史时间范围 | `shared` | 现代 `LocalDate` 区间 |
| `EntityOwner` / 所有者 | 用户内容（展馆、路线、笔记、收藏集）的创建者/唯一可编辑者 | 各所属上下文 | 管理员；管理员通过治理命令处理，不直接冒充所有者 |

### 2.2 身份与角色约定

- **访客 Guest**：未认证，无 `User` 实体，只能访问公开内容与公开搜索；
- **`User` 账户角色**（`Role`）：默认 `EXPLORER`；`CREATOR` 允许创建/发布虚拟展馆；`ADMIN` 允许进入治理后台。角色最终权限矩阵由 Task 8.2 细化；
- **社区成员不是独立持久化角色**：注册 `EXPLORER` 默认可参与社区互动（评论/评分/关注）；违规通过 `User.status` 或 `ModerationCase` 处理，不另建重复账户；
- **创作者身份**：`CREATOR` 是 `User` 的能力角色或授权状态，不另建创作者表；`VirtualPavilion.ownerId`、`Route.ownerId` 等只存 `UserId`。

### 2.3 真实性状态与归属规则

1. **来源不可省略**：所有现实世界事实型内容（自然事件、场馆、展览、历史事件、人物、文明、影视元数据）发布时必须至少关联一条 `SourceRecord`；
2. **版权先于公开**：任何公开页面绑定的 `MediaAsset` 必须存在有效 `RightsRecord`（`VERIFIED`、`PUBLIC_DOMAIN`、`OWNED` 或 `PROVIDER_TERMS`）；否则只能使用明确占位资源；
3. **真实/虚拟/影视严格分型**：三者不是同一聚合加一个布尔字段，而是独立类型；真实场馆不得被用户编辑成虚拟展馆，虚拟展馆不得声明官方身份；
4. **Demo 与历史状态不可隐藏**：`DataStatus.DEMO` 与 `HISTORICAL` 必须随实体/批次持久化并在读取时返回，不依赖前端自行标注；
5. **历史不确定性持久化**：历史时间范围允许 `approximate = true`、`disputed = true` 与说明文本；文明/历史地点边界必须带 `boundaryNote`；
6. **影视名单唯一来源**：`FilmWork` 只能由 `film-tv-list.txt` 同步产生；名单移除后条目进入 `WITHDRAWN`，不再对公众展示，不删除用户收藏引用（收藏集显示不可用）。

---

## 3. 限界上下文与上下文映射

### 3.1 上下文清单

| 代码 | 名称 | 类型 | 核心职责 | 主要聚合/模型 | 上游依赖（只读） |
| --- | --- | --- | --- | --- | --- |
| `identity` | 账户与身份 | 通用支撑 | 账户、认证、角色、公开主页、隐私 | `User` | `shared` |
| `media` | 媒体、来源与版权 | 支撑 | 媒体资产、版权许可、外部来源登记 | `MediaAsset`、`RightsRecord`、`SourceRecord` | `shared` |
| `museum` | 数字展馆 | 核心 | 真实场馆/展览/作品；虚拟展馆；影视作品 | `Venue`、`Exhibition`、`RealWork`、`VirtualPavilion`、`VirtualWork`、`FilmWork` | `shared`、`media` |
| `roam` | 城市探索 | 核心 | 城市、地点、路线、探索笔记 | `City`、`Place`、`Route`、`ExplorationNote` | `shared`、`media`、`museum`（只读场馆摘要） |
| `atlas` | 全球自然探索 | 核心 | 地球图层、观测批次、自然事件、现代区域 | `DataLayer`、`ObservationBatch`、`NaturalEvent`、`Region`、`CustomLayerPreset` | `shared`、`media`、`roam`（只读城市目录） |
| `chronicle` | 历史与文明 | 核心 | 历史时期、文明、历史事件/人物/地点、专题 | `HistoricalPeriod`、`Civilization`、`HistoricalEvent`、`HistoricalPerson`、`HistoricalPlace`、`Topic` | `shared`、`media`、`roam`（只读地点校验） |
| `collection` | 收藏与个人内容 | 支撑 | 跨模块收藏集、个人探索记录 | `Collection`、`ExplorationRecord` | `shared`、`identity`（只读用户校验） |
| `community` | 社区互动 | 支撑 | 评论、评分、关注、分享主体内容 | `Comment`、`Rating`、`Follow` | `shared`、`identity`（只读用户校验） |
| `notification` | 通知与订阅 | 通用支撑 | 自然事件订阅、站内通知 | `Subscription`、`Notification` | `shared`、`identity`、`atlas`（事件/订阅目标） |
| `search` | 搜索投影 | 查询支撑 | 可重建的全局搜索索引与查询 | `SearchDocument`（只读投影） | `shared` 及各公开内容上下文的查询/事件契约 |
| `admin` | 后台治理 | 编排支撑 | 审核个案、审计日志、运营配置；调用各模块应用服务 | `ModerationCase`、`AuditEntry`、`OperationSetting` | 所有模块的公开应用服务（不直接访问领域内部） |
| `shared` | 共享内核 | 共享内核 | 地理、时间、引用与通用错误值对象 | 值对象/枚举，无独立业务聚合 | 无 |

### 3.2 上下文映射关系

| 关系方向（提供/治理方 → 使用方） | 集成方式 | 传递内容 | 禁止事项 |
| --- | --- | --- | --- |
| `roam` → `atlas` | 只读查询端口 `RoamCityQuery` | 城市 ID、名称、slug、坐标/范围、公开状态 | ATLAS 不得写 ROAM 表或直接持有 `City` 对象 |
| `museum` → `roam` | 只读查询端口 `MuseumVenueQuery` | 真实场馆 ID、名称、位置、来源状态 | ROAM 不得写场馆数据；不得把虚拟展馆当真实场馆 |
| `roam` → `chronicle` | 只读查询端口 `RoamPlaceQuery` | 现代地点 ID、名称、坐标、公开状态 | CHRONICLE 不得修改 ROAM 地点；历史地点不覆盖现代地点 |
| `atlas` → `chronicle`（不建领域依赖） | 仅通过 `EntityRef` 与共享地理值对象 | 区域 ID/坐标（如需展示现代位置参照） | 不得把现代区域边界直接当作历史文明边界；CHRONICLE 不调用 ATLAS 写入 |
| `identity` → 各上下文 | 只读用户查询/安全主体（应用层） | `UserId`、用户公开资料、状态、角色 | 各模块不得保存密码/认证凭据副本 |
| `media` → 各内容上下文 | 只读查询与资产 ID 引用 | `MediaAsset`、`SourceRecord`、`RightsRecord` 摘要与状态 | 业务模块不得直接写资产表或绕过版权检查公开媒体 |
| 核心上下文 → `search` | 集成事件 + 公开查询端口（重建） | 公开实体摘要、状态徽标、搜索关键字 | 核心模块不得依赖 Search；Search 不得反向写业务数据 |
| 核心上下文 / `community` → `notification` | 集成事件（初始仅 Atlas 自然事件）+ 订阅查询 | 事件摘要、目标引用、接收人 | 不能把通知状态写回业务实体；通知不携带敏感信息 |
| 任意公开实体上下文 → `collection` | `EntityRef` + 快照解析 SPI | 公开实体摘要快照、可访问性检查 | Collection 不得反向修改被收藏实体；私有实体不得进入公开收藏集 |
| `admin` → 各内容/支撑上下文 | 公开应用服务/治理命令接口 | 审核决定、下架/隐藏/暂停/配置命令、审计上下文 | 业务模块不得依赖 `admin`；Admin 不得直接操作领域仓储或跨模块数据库 |

### 3.3 核心上下文关系图

```mermaid
flowchart LR
    SHARED["shared 共享内核"]
    ID["identity"]
    MEDIA["media"]
    MUSEUM["museum\nreal / virtual / film"]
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
    SEARCH -. 只读投影 .-> ATLAS
    SEARCH -. 只读投影 .-> ROAM
    SEARCH -. 只读投影 .-> MUSEUM
    SEARCH -. 只读投影 .-> CHRON
    SEARCH -. 只读投影 .-> ID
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

> 完整依赖边与允许的只读/写范围见 `docs/architecture/module-dependency-index.csv` 与 `MODULE_BOUNDARIES.md` 第 3 节。

---

## 4. 各限界上下文领域模型

> 以下对象清单与 `domain-model-index.csv` 一一对应。字段只表达领域含义，不是数据库列定义；金额/长度/权重等数值类型由实现层决定。

### 4.1 `identity` 账户与身份

| 聚合/对象 | 关键字段 | 核心不变量 |
| --- | --- | --- |
| `User`（聚合根） | `id`、`email`、`handle`、`displayName`、`roles`、`status`、`profile`（头像资产引用、简介、公开设置）、`credential`、`createdAt`、`updatedAt` | `email` 规范化后唯一；`handle` 不区分大小写唯一且为保留字黑名单之外；至少拥有 `EXPLORER` 角色；`ADMIN` 只能由管理员命令授予；`SUSPENDED` 用户不可创建/编辑/评论；公开主页只暴露 `PUBLIC` 资料与内容 |

- **说明**：认证凭据（密码哈希等）只存在于 `User` 的认证子对象，禁止出现在日志与 API DTO；`CREATOR` 角色是否自动获得或申请，由 Task 8.2 细化。
- **领域事件**：`UserRegistered`、`UserRoleChanged`、`UserSuspended`、`UserProfileUpdated`。

### 4.2 `media` 媒体、来源与版权

| 聚合/对象 | 关键字段 | 核心不变量 |
| --- | --- | --- |
| `MediaAsset`（聚合根） | `id`、`storageRef`、`mediaType`、`mimeType`、`width/height`、`fileSize`、`checksum`、`status`、`altText`、`caption`、`uploadedBy`、`createdAt` | `READY` 后文件与校验和不可变；替换文件创建新资产；`altText` 可缺失但公开内容发布检查必须提示无障碍替代；访问通过对象存储引用而非公开本地路径 |
| `RightsRecord`（聚合根） | `id`、`assetId`、`rightsHolder`、`licenseType`、`licenseUrl`、`termsSummary`、`attributionText`、`allowedUsages`、`status`、`verifiedAt`、`verifiedBy` | 与一个 `MediaAsset` 对应；公开可见内容只能使用状态为 `VERIFIED` / `PUBLIC_DOMAIN` / `OWNED` / `PROVIDER_TERMS` 的资产；`UNKNOWN` / `PENDING` / `RESTRICTED` 时必须使用明确占位素材；署名要求不能为空 |
| `SourceRecord`（聚合根） | `id`、`name`、`publisher`、`sourceType`、`canonicalUrl`、`termsUrl`、`retrievedAt`、`licenseSummary`、`attributionText`、`status`、`notes` | 外部来源必须有可访问 URL 与访问时间；`sourceType=DEMO` 必须显式标记；不得保存 API 密钥或私密凭据；失效来源标记 `STALE`/`RETIRED` 并触发内容复核 |

- **说明**：媒体文件存储、病毒扫描、缩略图生成等属于基础设施适配器，不在领域模型中展开。
- **领域事件**：`MediaAssetReady`、`MediaAssetQuarantined`、`RightsStatusChanged`、`SourceRetired`。

### 4.3 `atlas` 全球自然探索

| 聚合/对象 | 关键字段 | 核心不变量 |
| --- | --- | --- |
| `DataLayer`（聚合根） | `id`、`key`、`name`、`phenomenonType`、`unit`、`supportedModes`、`sourceId`、`updateCadence`、`coverageBounds`、`status`、`description` | `key` 全局唯一；至少支持一种 `DataStatus`；必须关联 `SourceRecord`；`DEMO` 图层必须显式声明；图层状态变化通过发布事件通知读取端 |
| `ObservationBatch`（聚合根） | `id`、`layerId`、`timeRange`、`observedAt`、`publishedAt`、`status`、`sourceId`、`storageRef`、`checksum`、`revision` | `timeRange` 在图层覆盖范围内；`publishedAt >= observedAt`；发布后不可原地改写，只能发布新 revision；`DEMO`/`HISTORICAL` 批次状态不可丢失 |
| `NaturalEvent`（聚合根） | `id`、`eventType`、`title`、`occurredAt`、`location`、`affectedArea?`、`metrics[]`、`layerId`、`sourceId`、`status`、`publishedAt`、`revision` | 至少包含发生时间、坐标与来源；震级/深度等度量以带单位值对象存储；事实修订以新 revision 保留来源；状态与图层一致，禁止 Demo 伪装实时 |
| `Region`（聚合根） | `id`、`code`、`name`、`level`、`parentRegionId?`、`geometryRef`、`bounds`、`sourceId` | `code` 唯一；几何与边界来自可靠来源；只表示现代地理目录，不用于历史文明边界 |
| `CustomLayerPreset`（聚合根） | `id`、`ownerId`、`name`、`layerKeys[]`、`regionRef?`、`defaultTimeMode`、`visibility`（默认 `PRIVATE`）、`createdAt` | 只能引用存在的官方图层，不修改官方图层元数据；所有者唯一可编辑；不能把预设发布为官方图层 |

- **说明**：实际海量观测点/栅格数据不逐个建模为领域实体，`ObservationBatch` 持有批次与存储引用；具体切分与数据读取由 Task 1.5/4.5 决定。
- **领域事件**：`DataLayerStatusChanged`、`ObservationBatchPublished`、`NaturalEventPublished`、`NaturalEventRevised`、`RegionPublished`。

### 4.4 `roam` 城市探索

| 聚合/对象 | 关键字段 | 核心不变量 |
| --- | --- | --- |
| `City`（聚合根） | `id`、`slug`、`name`、`countryCode`、`regionRef?`、`center`、`bounds`、`timezone`、`summary`、`heroAssetId?`、`sourceIds[]`、`status` | `slug` 唯一；中心和范围有效；发布必须有来源；无可靠数据时保持 `DRAFT`，不虚构城市内容 |
| `Place`（聚合根） | `id`、`cityId`、`slug`、`name`、`category`、`location`、`address`、`summary`、`mediaRefs[]`、`sourceIds[]`、`linkedVenueRef?`、`status` | 属于唯一城市；`cityId` 内 `slug` 唯一；发布必须有来源；`linkedVenueRef` 只能指向已核验真实场馆 ID，不能指向虚拟展馆；来源缺失时不得发布 |
| `Route`（聚合根） | `id`、`cityId`、`ownerId`、`title`、`description`、`visibility`（`PRIVATE`/`PUBLIC`）、`status`、`stops[]`（`RouteStop`）、`metrics`（`distanceMeters`、`durationMinutes`、`calculatedAt`、`providerRef?`）、`publishedAt` | 路线地点必须全部属于同一城市且不重复；`RouteStop` 顺序从 0 连续编号；发布至少 2 个地点；地点变更后旧指标标记失效并重新计算；仅所有者可编辑、发布或撤回 |
| `ExplorationNote`（聚合根） | `id`、`cityId`、`authorId`、`title`、`body`、`placeIds[]`、`mediaRefs[]`、`visibility`、`moderationStatus`、`createdAt`、`updatedAt` | 仅作者可编辑；`placeIds` 必须属于同一城市且公开可见；公开笔记可被管理员隐藏（`HIDDEN`）；正文/媒体发布遵循版权与社区规则 |

- **领域服务**：`RouteMetricsCalculator` 调用外部路由结果并记录提供方引用与计算时间；领域模型不写死供应商（Task 5.6 / 1.5 决定）。
- **领域事件**：`CityPublished`、`PlacePublished`、`PlaceVenueLinked`、`RoutePublished`、`RouteWithdrawn`、`NotePublished`、`NoteHidden`。
- **跨上下文说明**：`Place.linkedVenueRef` 只是 ID 引用；关联前由应用服务通过 `MuseumVenueQuery` 验证目标存在且为真实场馆；`ROAM` 城市详情页展示场馆摘要不复制场馆实体。

### 4.5 `museum` 数字展馆

> `museum` 是同一个模块下的三个隔离子域，**不共享聚合、不互相继承**；音乐展馆不建立领域模型。

#### 4.5.1 `museum.real` 真实场馆与展览

| 聚合/对象 | 关键字段 | 核心不变量 |
| --- | --- | --- |
| `Venue`（聚合根） | `id`、`slug`、`name`、`venueType`、`description`、`location`、`address`、`officialUrl?`、`sourceIds[]`、`verificationStatus`、`mediaRefs[]`、`status` | 只能表示现实存在场馆；发布必须至少一条可核验来源；`slug` 唯一；资料缺失/过期以 `verificationStatus` 与事件提示复核；不包含用户创建入口 |
| `Exhibition`（聚合根） | `id`、`venueId`、`slug`、`title`、`description`、`timeRange?`、`coverAssetId?`、`chapters[]`（`ExhibitionChapter`：标题、正文、`workRefs[]`、媒体引用）、`sourceIds[]`、`status` | 属于唯一真实场馆；章节顺序连续；发布必须有标题与至少一条来源；引用的 `RealWork` 必须公开；展览时间与场馆信息冲突时需在编辑时提示 |
| `RealWork`（聚合根） | `id`、`slug`、`title`、`creatorCredit`、`dateText?`、`medium?`、`dimensions?`、`description`、`holdingVenueRef?`、`assetBindings[]`（资产 + 说明 + alt）、`sourceIds[]`、`status` | 仅为真实馆藏/展品；每个公开绑定资产必须有有效 `RightsRecord`，否则只能占位；`slug` 唯一；同一作品可被多个展览通过 ID 引用，不在展览聚合内复制作品本体 |

#### 4.5.2 `museum.virtual` 用户策展虚拟展馆

| 聚合/对象 | 关键字段 | 核心不变量 |
| --- | --- | --- |
| `VirtualPavilion`（聚合根） | `id`、`ownerId`、`slug`、`title`、`description`、`themeKey`、`coverAssetId?`、`associatedPlaceRef?`、`associatedVenueRef?`、`rooms[]`/`placements[]`（引用 `VirtualWork` ID）、`status`（`DRAFT`/`PUBLISHED`/`UNPUBLISHED`/`SUSPENDED`）、`publishedAt` | 永远标记为「用户策展」；`slug` 在已发布范围内唯一；仅所有者可编辑/发布/撤回；发布前至少有一个可用 `VirtualWork`；不得使用真实机构名称/标识冒充官方；`associatedPlaceRef` 仅可指向公开 ROAM 地点，`associatedVenueRef` 仅可指向 `museum.real` 真实场馆 ID（只读引用，须经关联审核，Task 6.12 细化），不改变两子域实体隔离；被 `SUSPENDED` 后公开页显示审核状态 |
| `VirtualWork`（聚合根） | `id`、`pavilionId`、`ownerId`、`title`、`description`、`mediaBindings[]`、`rightsDeclaration`、`sourceNote?`、`displayOrder` | 属于唯一虚拟展馆；发布必须有权利声明与基本说明；上传者必填来源/版权声明；无授权内容只能占位并标明；不继承或引用真实 `RealWork` 身份 |

- **说明**：布局坐标、缩放、旋转、房间划分属 `VirtualPavilion` 聚合内的值对象/子实体；`VirtualWork` 独立聚合，发布时应用服务校验其归属与可用性；移动端编辑限制在 Task 2.9 验证。

#### 4.5.3 `museum.film` 影视展馆

| 聚合/对象 | 关键字段 | 核心不变量 |
| --- | --- | --- |
| `FilmWork`（聚合根） | `id`、`slug`、`mediaType`（`MOVIE`/`SERIES`）、`curatedTitle`、`releaseYear?`、`curationNote?`、`curationLineRef`、`curationDigest?`、`metadata`（简介、主创、类型、时长等可选）、`assetBindings[]`、`sourceIds[]`、`externalRefs[]`、`status`（`CURATED_READY`/`PARTIAL`/`WITHDRAWN`） | 只能由用户维护的 `film-tv-list.txt` 同步创建；AI 不得新增/补全未列入作品；同名同年份冲突必须人工解决并保留原始条目；无授权图片只能使用占位；从名单移除后进入 `WITHDRAWN` 并从公开页面/搜索移除；`slug` 唯一 |

- **说明**：`film-tv-list.txt` 仍是唯一人工策展入口；解析器/同步服务只读取文件并协调 `FilmWork` 聚合，不提供网页端「AI 自动加片」能力。外部元数据来源与图片条款由 Task 1.5 核实；无来源字段时保持 `PARTIAL`。

#### 4.5.4 `museum.music` 音乐展馆

- **无领域模型、无聚合、无服务**：当前仅为前端/配置层的 Coming Soon 占位页面（`/museum/music`）；不得新增播放器、曲库、上传或音乐管理对象。

**MUSEUM 领域事件**：`RealVenuePublished`、`ExhibitionPublished`、`RealWorkPublished`、`VirtualPavilionPublished`、`VirtualPavilionSuspended`、`VirtualWorkPublished`、`FilmWorkCurated`、`FilmWorkWithdrawn`。

### 4.6 `chronicle` 历史与文明

| 聚合/对象 | 关键字段 | 核心不变量 |
| --- | --- | --- |
| `HistoricalPeriod`（聚合根） | `id`、`slug`、`name`、`timeRange`（`HistoricalDateRange`）、`regionScope?`、`parentPeriodId?`、`description`、`sourceIds[]`、`sortOrder` | 时间段合法且可比较；允许不同地区/学者的时期划分并存；不能使用现代政治边界作为唯一定义 |
| `Civilization`（聚合根） | `id`、`slug`、`name`、`timeRange`、`summary`、`territories[]`（几何/范围引用 + `uncertaintyLevel` + `boundaryNote`）、`sourceIds[]`、`status` | 时间范围与来源必填；文明地理范围为历史示意并必须附边界说明；不得直接套用现代国界；边界争议需显式记录 |
| `HistoricalEvent`（聚合根） | `id`、`slug`、`title`、`time`（`HistoricalDateRange`，支持点时间/范围）、`locationRefs[]`、`civilizationIds[]`、`personInvolvements[]`（人物 ID、角色、确定性）、`summary`、`sourceIds[]`、`controversyNote?`、`status` | 时间与至少一条来源必填；近似/争议时间必须标记；人物/文明引用只存 ID，不直接修改对方聚合；发布后修订保留来源变更 |
| `HistoricalPerson`（聚合根） | `id`、`slug`、`name`、`aliases[]`、`birth?`、`death?`、`civilizationIds[]`、`summary`、`sourceIds[]`、`status` | 姓名、简介与来源必填；生卒时间允许近似与不确定；别名去重；引用文明仅 ID |
| `HistoricalPlace`（聚合根） | `id`、`slug`、`name`、`timeRange`、`location`、`territory?`、`civilizationIds[]`、`modernPlaceRef?`、`sourceIds[]`、`boundaryNote`、`status` | 与现代 `Place` 不同实体；`modernPlaceRef` 只是可选只读引用；历史时间范围和边界说明必填；不得覆盖现代地点 |
| `Topic`（聚合根） | `id`、`slug`、`title`、`summary`、`sections[]`（文本、媒体、实体引用、时间范围）、`coverAssetId?`、`sourceIds[]`、`status` | 编辑式专题；每个历史事实引用须有来源；不修改被引用实体；发布必有标题、至少一节正文与来源；专题实体引用仅可为公开实体 |

- **领域服务**：`HistoricalChronologyPolicy` 校验时间范围、近似度与文明/地点边界说明完整性；具体历史资料与学术规则由 Task 1.5 / 7.2 决定。
- **领域事件**：`HistoricalPeriodPublished`、`CivilizationPublished`、`HistoricalEventPublished`、`HistoricalPersonPublished`、`HistoricalPlacePublished`、`TopicPublished`。
- **跨上下文说明**：`HistoricalPlace.modernPlaceRef` 通过 `RoamPlaceQuery` 校验但仍是只读引用；CHRONICLE 不修改现代地点，也不使用 `Region` 的现代边界作为历史边界。

### 4.7 `collection` 收藏与个人内容

| 聚合/对象 | 关键字段 | 核心不变量 |
| --- | --- | --- |
| `Collection`（聚合根） | `id`、`ownerId`、`title`、`description`、`visibility`（`PRIVATE`/`PUBLIC`）、`isDefaultFavorites`、`items[]`（`CollectionItem`：顺序、`EntityRef`、展示快照、备注、加入时间）、`createdAt`、`updatedAt` | 仅所有者可增删改/排序/切换可见性；同一收藏集内同一 `EntityRef` 不重复；排序连续；公开收藏集只能解析到公开实体，目标实体下架/私有化时隐藏或标记不可用，不得泄露内容；默认收藏集每用户唯一 |
| `ExplorationRecord`（聚合根） | `id`、`ownerId`、`entityRef`、`world`、`contextSnapshot`（空间/时间/筛选摘要）、`viewedAt` | 只读追加；仅本人可读；不得对外公开；保留周期与去重策略由 Task 8.3 细化 |

- **快照规则**：`CollectionItem.snapshot` 仅保存展示所需的标题、类型、所属世界、徽标、缩略图引用与来源摘要；它是可重建投影，不替代目标实体，也不能反向修改目标实体；通过 `EntitySummaryResolver` SPI 在应用层解析并刷新。
- **领域事件**：`CollectionPublished`、`CollectionUnpublished`、`CollectionItemAdded`、`CollectionItemRemoved`、`ExplorationRecorded`。

### 4.8 `community` 社区互动

| 聚合/对象 | 关键字段 | 核心不变量 |
| --- | --- | --- |
| `Comment`（聚合根） | `id`、`authorId`、`targetRef`、`body`、`status`（`VISIBLE`/`HIDDEN`/`DELETED`）、`createdAt`、`updatedAt`、`moderationCaseId?` | 只允许对公开且允许评论的实体类型创建；作者仅可编辑自己的可见评论；管理员通过审核命令隐藏；评论不直接修改目标实体；删除为软删除 |
| `Rating`（聚合根） | `id`、`authorId`、`targetRef`、`score`（1–5 整数）、`createdAt`、`updatedAt` | 同一用户对同一目标最多一个评分；目标必须公开且允许评分；仅本人可修改/撤回；汇总评分由查询投影计算 |
| `Follow`（聚合根） | `id`、`followerId`、`followeeId`、`createdAt` | 不能关注自己；同一关注关系唯一；关注对象须为公开活跃用户；隐私/拉黑规则在 Task 8.5 决定 |

- **分享**：分享本身不建聚合，由「公开可见性 + 规范 URL + 公开主页/分享设置」表达；统计/短链若未来需要另立任务。
- **领域事件**：`CommentCreated`、`CommentHidden`、`RatingChanged`、`FollowCreated`。

### 4.9 `notification` 通知与订阅

| 聚合/对象 | 关键字段 | 核心不变量 |
| --- | --- | --- |
| `Subscription`（聚合根） | `id`、`subscriberId`、`type`（初始 `NATURAL_EVENT_ALERT`）、`filters`（事件类型、区域/坐标范围、图层、阈值等）、`channel`（初始 `IN_APP`）、`enabled`、`createdAt`、`updatedAt` | 订阅者必须是活跃注册用户；至少包含一个有效筛选条件；相同订阅键不得重复创建；订阅目标引用 `Region`/`EntityRef` 只存 ID；不直接写 Atlas 数据 |
| `Notification`（聚合根） | `id`、`recipientId`、`type`、`title`、`body`、`linkRef`（站内路径或 `EntityRef`）、`dedupeKey`、`status`（`UNREAD`/`READ`/`ARCHIVED`）、`createdAt`、`readAt?` | 每个接收人 `dedupeKey` 唯一，事件重投不得生成重复通知；仅接收人可标记已读/归档；正文不包含敏感凭据与未公开内容；删除/归档保留策略由 Task 8.6 决定 |

- **领域事件**：`SubscriptionCreated`、`NotificationCreated`、`NotificationRead`。

### 4.10 `search` 搜索投影

| 投影对象 | 关键字段 | 核心不变量 |
| --- | --- | --- |
| `SearchDocument`（只读投影，非聚合根） | `entityRef`、`entityType`、`world`、`title`、`subtitle`、`summary`、`keywords[]`、`statusBadges[]`、`geoPoint?`、`bounds?`、`timeRange?`、`visibility`、`updatedAt`、`version` | 只索引 `PUBLIC` 且已发布的实体；私有草稿、个人内容、已下架实体不得存在；可从源数据重建；搜索模块不是任何业务实体的数据源；`SearchQuery`/`SearchResultPage` 为查询值对象/DTO |

- **投影更新**：消费上游公开事件或应用层重建；不直接读取业务表。索引实现（PostgreSQL 全文/外部搜索引擎）由 Task 1.7 决定，本任务不选型。

### 4.11 `admin` 后台治理

| 聚合/对象 | 关键字段 | 核心不变量 |
| --- | --- | --- |
| `ModerationCase`（聚合根） | `id`、`targetRef`、`reporterId?`、`reason`、`status`（`OPEN`/`IN_REVIEW`/`RESOLVED_APPROVED`/`RESOLVED_HIDDEN`/`DISMISSED`）、`assignedAdminId?`、`decisionNote?`、`createdAt`、`resolvedAt?` | 目标引用有效且属于允许治理类型；解决时必须调用目标模块公开命令（如隐藏评论/暂停虚拟展馆），禁止直接改业务表；每次状态变更写审计记录 |
| `AuditEntry`（聚合根） | `id`、`actorId`、`module`、`action`、`targetRef?`、`outcome`、`metadata`（脱敏摘要）、`createdAt` | 只追加不修改；不记录密码、令牌或敏感个人信息；按审计查询需要保留索引字段 |
| `OperationSetting`（聚合根） | `key`、`value`、`description`、`updatedBy`、`updatedAt` | 仅允许登记过的配置键（功能开关、公告等）；不得存密钥；变更必须审计并具有校验规则 |

- **领域事件**：`ModerationCaseResolved`、`OperationSettingChanged`。

---

## 5. 跨上下文引用（EntityRef）与公共实体类型

`shared` 提供 `EntityRef(entityType, entityId)`；各下游模块只存引用与展示快照，不持有上游领域对象。公共实体类型与归属如下：

| `EntityType` | 所有者 | 权威页面归属（不在此重复定义路由） | 可作为 Collection 项 | 可作为评论/评分目标 |
| --- | --- | --- | --- | --- |
| `NATURAL_EVENT` | `atlas` | ATLAS 自然事件详情 | 是 | 否（不开放评论） |
| `REGION` | `atlas` | ATLAS 区域详情 | 是 | 否 |
| `CITY` | `roam` | ROAM 城市详情 | 是 | 否 |
| `PLACE` | `roam` | ROAM 地点详情 | 是 | 否 |
| `ROUTE` | `roam` | ROAM 路线详情 | 是 | 是（后续任务确认） |
| `NOTE` | `roam` | ROAM 探索笔记详情 | 是 | 是（后续任务确认） |
| `REAL_VENUE` | `museum.real` | MUSEUM-Real 真实场馆详情 | 是 | 是（后续任务确认） |
| `REAL_EXHIBITION` | `museum.real` | MUSEUM-Real 展览详情 | 是 | 否（导览不开放评论） |
| `REAL_WORK` | `museum.real` | MUSEUM-Real 作品详情 | 是 | 是（后续任务确认） |
| `VIRTUAL_PAVILION` | `museum.virtual` | MUSEUM-Virtual 虚拟展馆详情 | 是 | 是（后续任务确认） |
| `VIRTUAL_WORK` | `museum.virtual` | MUSEUM-Virtual 虚拟展品详情 | 是 | 否（由展馆页统一互动） |
| `FILM_WORK` | `museum.film` | MUSEUM-Film 影视作品详情 | 是 | 是（后续任务确认） |
| `HISTORICAL_EVENT` | `chronicle` | CHRONICLE 历史事件详情 | 是 | 否 |
| `HISTORICAL_PERSON` | `chronicle` | CHRONICLE 历史人物详情 | 是 | 否 |
| `CIVILIZATION` | `chronicle` | CHRONICLE 文明详情 | 是 | 否 |
| `HISTORICAL_PLACE` | `chronicle` | CHRONICLE 历史地点/历史地图定位 | 是 | 否 |
| `TOPIC` | `chronicle` | CHRONICLE 专题详情 | 是 | 是（后续任务确认） |
| `USER_PROFILE` | `identity` | Global 公开用户主页 | 否 | 否 |
| `COLLECTION` | `collection` | 个人/公开收藏集页面 | 否（不嵌套收藏） | 否 |

> 「可作为评论/评分目标」为初始模型边界，最终开放类型与审核策略由 Task 8.4 / 8.7 确认；未列入的类型不得被 `Comment`/`Rating` 引用。

### 5.1 关键跨模块关系链

| 关系链 | 关系表达 | 归属与校验 | 约束 |
| --- | --- | --- | --- |
| 地点—场馆—展览—作品 | `roam.Place.linkedVenueRef` → `museum.real.Venue.id`；`Exhibition.venueId` → `Venue.id`；`ExhibitionChapter.workRefs` → `RealWork.id` | ROAM 保存可选场馆 ID，写入前经 `MuseumVenueQuery` 校验；展馆内部由 `Exhibition` 聚合维护作品引用 | 不复制 `Venue`/`RealWork` 实体；`linkedVenueRef` 不得指向虚拟展馆；场馆也可仅按坐标与附近地点关联 |
| 区域/城市—自然事件 | `roam.City.regionRef?` → `atlas.Region.id`；城市/地点坐标用于查询附近 `NaturalEvent`；`NaturalEvent.location/affectedArea` 独立存储 | 跨模块仅存 ID 或使用坐标范围；`atlas` 通过 `RoamCityQuery` 读取公开城市目录 | `atlas` 不写 ROAM 数据；ROAM 不复制事件/图层数据；不把现代区域边界用于历史 |
| 地点—历史事件/文明 | `chronicle.HistoricalPlace.modernPlaceRef?` → `roam.Place.id`；`HistoricalEvent.locationRefs` → 历史地点/坐标；`HistoricalEvent.civilizationIds` → `Civilization.id` | `chronicle` 内按 ID 引用；`modernPlaceRef` 经 `RoamPlaceQuery` 校验 | 历史时间与边界独立保存；历史事件不修改现代地点；禁止把现代 `Region` 几何直接当作历史疆域 |
| 作品—地理关联 | `museum.real.RealWork.holdingVenueRef?` → `Venue.id`（经场馆获得坐标）；`museum.virtual.VirtualPavilion.associatedPlaceRef?` / `associatedVenueRef?` → 公开 `Place` / `RealVenue`；`museum.film.FilmWork` 无强制地理关联 | 由各作品/展馆所属子域维护只读 ID；关联真实地点/场馆须审核（Task 6.12） | 不建跨模块「作品—地点」全局表；影视作品不得由 AI 自动生成地理关联；虚拟展馆关联不改变其用户策展属性 |
| 媒体/来源—全部内容 | 各内容聚合的 `assetBindings`、`sourceIds` 只保存 `media` 模块 ID | `media` 拥有 `MediaAsset`/`RightsRecord`/`SourceRecord`；内容模块发布前经公开查询检查 | 不复制媒体元数据/版权条款正文；无有效版权或占位规则不得公开 |
| 个人与社区—任意公开实体 | `CollectionItem.entityRef`、`Comment.targetRef`、`Rating.targetRef` | 通过 `EntityRef` 与下游 SPI（`EntitySummaryResolver`/`EntityAccessChecker`）解析校验 | 下游不持有目标领域对象；不得修改目标；公开读取按目标可见性过滤 |

---

## 6. 跨聚合与跨上下文不变量

1. **INV-01 来源可追溯**：所有发布为公开的现实世界事实型聚合必须持有至少一个有效 `SourceRecord` 引用；来源变更或失效需要重新复核。
2. **INV-02 版权先于公开**：公开内容引用的 `MediaAsset` 必须有有效 `RightsRecord`；否则服务端拒绝发布，界面使用明确占位，不允许「先上线后补授权」。
3. **INV-03 真实/虚拟/影视分型**：`Venue`、`VirtualPavilion`、`FilmWork` 属于不同子域，不共享主键空间；审计与页面徽标由类型直接推导。
4. **INV-04 影视名单唯一来源**：`FilmWork` 只能由用户维护的 `film-tv-list.txt` 同步；名单为空则无公开作品；AI 不得补全或猜测条目。
5. **INV-05 所有者与治理边界**：用户内容仅所有者可编辑；管理员通过 `ModerationCase` 对应的模块命令处理，不直接改所有者字段；所有治理动作写 `AuditEntry`。
6. **INV-06 历史不确定性**：历史时间范围必须保留近似/争议标记；文明与历史地点必须带边界说明；禁止把现代国界直接套用于历史图层。
7. **INV-07 路线合法性**：`Route` 内地点同城且不重复；顺序连续；发布至少 2 个地点；地点变化后指标重新计算。
8. **INV-08 收藏不泄密**：`Collection` 公开读取只能解析公开实体；私有/下架/审核中的目标不展示标题快照或媒体；默认收藏集每用户唯一。
9. **INV-09 幂等与去重**：发布/撤回/通知等命令应幂等；`Notification` 按 `(recipientId, dedupeKey)` 去重；Search 投影可重复重建。
10. **INV-10 无跨模块写事务**：任何上下文不得直接写另一个上下文的聚合/表；跨模块一致性通过应用服务编排、领域事件与幂等消费者保证，禁止分布式事务作为默认方案。

---

## 7. 领域事件与集成约定

### 7.1 事件契约原则

- **事件信封（建议）**：`eventId`、`eventType`、`eventVersion`、`occurredAt`、`producerModule`、`aggregateType`、`aggregateId`、`aggregateVersion`、`payload`；仅包含消费者所需的最小字段与 ID 引用，不带密码、令牌、隐私资料或完整正文；
- **发布时机**：领域事件在所属聚合事务提交成功后发布；若未来需要可靠投递，在 Task 1.7 评估 outbox 等方案；不提前引入消息队列；
- **消费语义**：消费者必须幂等（基于 `eventId` 或业务去重键）；消费者失败不回滚生产者事务；搜索/通知/收藏快照允许最终一致；
- **版本演化**：事件字段只增不改语义；破坏性变更升级 `eventVersion` 并保留旧版本过渡期。

### 7.2 主要领域事件清单

| 生产者 | 事件 | 主要载荷 | 主要消费者 |
| --- | --- | --- | --- |
| `identity` | `UserRegistered` / `UserRoleChanged` / `UserSuspended` | userId、角色/状态变化摘要 | `search`（公开主页）、`admin`（审计） |
| `media` | `MediaAssetReady` / `RightsStatusChanged` / `SourceRetired` | assetId/sourceId、状态摘要 | `admin`、依赖该资产/来源的内容模块（触发复核） |
| `atlas` | `NaturalEventPublished` / `NaturalEventRevised` | eventId、类型、时间、坐标、状态徽标 | `search`、`notification`、`collection`（快照刷新） |
| `atlas` | `ObservationBatchPublished` / `DataLayerStatusChanged` | layerId、batchId、时间范围、DataStatus | `search`（图层说明）、`admin` |
| `roam` | `CityPublished` / `PlacePublished` / `PlaceVenueLinked` | cityId/placeId、坐标、关联场馆 ID | `search`、`collection` 快照刷新、`atlas` 查询缓存 |
| `roam` | `RoutePublished` / `RouteWithdrawn` / `NotePublished` / `NoteHidden` | 实体 ID、城市 ID、可见性/审核状态 | `search`、`collection` 快照刷新、`community` |
| `museum.real` | `RealVenuePublished` / `ExhibitionPublished` / `RealWorkPublished` | 实体 ID、场馆 ID、来源/版权状态 | `search`、`roam`（场馆摘要刷新）、`collection` |
| `museum.virtual` | `VirtualPavilionPublished` / `VirtualPavilionSuspended` / `VirtualWorkPublished` | pavilionId、ownerId、状态、用户策展标识 | `search`、`collection`、`admin` |
| `museum.film` | `FilmWorkCurated` / `FilmWorkWithdrawn` | workId、slug、媒体类型、状态 | `search`、`collection`（显示可用/撤回） |
| `chronicle` | `HistoricalEventPublished` / `HistoricalPersonPublished` / `CivilizationPublished` / `TopicPublished` | 实体 ID、slug、时间范围摘要、来源状态 | `search`、`collection` |
| `collection` | `CollectionPublished` / `CollectionUnpublished` | collectionId、ownerId、可见性 | `search`、`admin` |
| `community` | `CommentCreated` / `CommentHidden` / `RatingChanged` | 目标引用、作者 ID、状态摘要 | `admin`（审核）、`notification`（如启用） |
| `admin` | `ModerationCaseResolved` / `OperationSettingChanged` | caseId/settingKey、结果、目标引用 | 目标模块（执行治理效果）、审计 |

> 事件清单是模型层的最小集合；新增事件必须沿用命名规范并在 `MODULE_BOUNDARIES.md` 与对应任务中登记。

---

## 8. 聚合边界与一致性规则

### 8.1 聚合设计规则

1. **一个聚合根一个写入口**：所有修改通过聚合根方法完成；禁止外部直接修改子实体/值对象；
2. **跨聚合只存 ID**：聚合内部不持有其他聚合的对象引用；通过应用服务/领域服务协调；
3. **一次事务一个聚合**：发布状态变更与子实体更新在同一聚合内保持强一致；跨聚合（例如发布虚拟展馆时校验展品）通过应用服务编排并在同一模块事务或补偿流程中完成；
4. **乐观并发**：可编辑聚合使用版本号/乐观锁防止覆盖（`Route`、`VirtualPavilion`、`Collection`、`Topic` 等）；发布/撤回操作需幂等；
5. **软删除与撤回**：用户内容默认软删除/状态迁移，不物理删除被引用实体；公开下架后搜索/收藏读取侧隐藏；
6. **状态机**：`DRAFT → PUBLISHED → WITHDRAWN/SUSPENDED` 等状态迁移由聚合内规则约束，审计/事件记录状态变化。

### 8.2 ID 与 Slug

- 所有聚合使用不可变内部 ID（生成策略在 Task 1.7 决定）；
- 对外可读 `slug` 作为独立属性，在对应聚合或发布范围内唯一；`slug` 可读但不应作为数据库主键/跨模块引用；
- 已发布 `slug` 变更需保留历史别名/重定向策略（具体路由与存储方案由 Task 3.3 / 1.7 决定）；
- 跨模块引用使用 `(entityType, entityId)`，不使用标题或 slug 作为外键。

### 8.3 所有权与共享数据

- 每个聚合只有一个所有者模块，所有者模块拥有写权限与数据表；
- 只读查询端口只能返回面向外部的摘要 DTO，不透露领域内部结构或私有字段；
- `shared` 不存放业务实体、不承担业务规则，只放通用值对象/错误/事件信封；
- 禁止把业务实体塞入 `shared` 作为「共享表」的借口。

---

## 9. 与信息架构、任务清单的对应关系

| 领域上下文 | 权威页面归属（具体路由以 Task 1.3 路由索引为准） | 对应任务阶段 |
| --- | --- | --- |
| `identity` | 登录/注册、个人中心、公开用户主页 | 8.1、8.2、8.7 |
| `atlas` | 根入口 ATLAS 地球、区域、自然事件、图层页面 | 4.1–4.10、1.5 |
| `roam` | ROAM 总览、城市、地点、路线、探索笔记 | 5.1–5.8 |
| `museum.real` | MUSEUM-Real 真实场馆、展览、作品 | 6.1、6.2、6.5 |
| `museum.virtual` | MUSEUM-Virtual 虚拟展馆详情、Studio 展馆创作工作台 | 6.3–6.6、6.12 |
| `museum.film` | MUSEUM-Film 影视展馆与作品 | 6.7–6.10 |
| `museum.music` | MUSEUM-Music Coming Soon | 6.13（仅占位） |
| `chronicle` | CHRONICLE 时间轴、文明、事件、人物、历史地点、专题 | 7.1–7.7 |
| `collection` | 我的图集、收藏集 | 8.3 |
| `community` | 公开实体互动区、公开用户主页 | 8.4、8.5、8.7 |
| `notification` | 个人中心订阅与通知 | 8.6、9.1、9.2 |
| `media` | 来源/版权说明、后台来源与版权管理 | 1.5、6.5、6.9、8.7 |
| `search` | 全局搜索 | 4.8 及全局搜索 |
| `admin` | Admin 后台治理 | 8.7、9.3 |

---

## 10. 验收对照与后续交接

### 10.1 Task 1.4 验收关注点

| 验收关注点 | 对应内容 | 状态 |
| --- | --- | --- |
| 领域模型完整 | 11 个上下文、35 个聚合根 + 1 个只读搜索投影（共 36 个对象），详见本文档与 `domain-model-index.csv` | 已完成 |
| 限界上下文清晰 | 第 3 节上下文清单、上下文映射与 Mermaid 图 | 已完成 |
| 模块职责明确 | `MODULE_BOUNDARIES.md` 第 2 节模块表 | 已完成 |
| 依赖规则可检查 | `MODULE_BOUNDARIES.md` 第 3 节 + `module-dependency-index.csv`（无环校验通过） | 已完成 |
| 真实/虚拟/影视/音乐边界不混淆 | 第 2.3、4.5 节；音乐无模型；影视仅用户名单驱动 | 已完成 |
| 版权、来源、Demo 标识进入模型 | `MediaAsset`/`RightsRecord`/`SourceRecord`/`DataStatus` 与 INV-01–INV-04 | 已完成 |
| 跨模块上下文可交接 | 第 5、6、7 节与 Task 1.3 权威页面映射 | 已完成 |
| 未提前创建工程/数据库/代码 | 仅新增架构文档与索引，业务目录保持 `.gitkeep` | 已完成 |

### 10.2 交给后续任务

- **Task 1.5（数据源与版权）**：以 `SourceRecord`、`RightsRecord`、`DataStatus` 与 `film-tv-list.txt` 规则为输入，核实自然数据、场馆、历史、影视元数据的来源/许可/署名/配额；
- **Task 1.6（MVP）**：按上下文与聚合优先级裁剪首版；至少保留 `atlas` 基础地球、`roam` 城市地点、`museum.real/virtual/film` 身份隔离、`chronicle` 时间轴与 `media` 来源/版权边界；
- **Task 1.7（架构 ADR）**：决定模块边界强制方式、持久化隔离（schema/表所有权）、ID 策略、事件传输/outbox、搜索索引、认证会话方案；
- **Task 3.4（后端初始化）**：按 `MODULE_BOUNDARIES.md` 建立模块目录与包边界；通过架构测试禁止跨模块内部依赖；
- **Task 3.5 / 3.6**：根据聚合归属设计数据库/空间字段与 REST API，不从 IA 路由参数直接生成表结构；
- **Task 4–8**：各模块按本文档不变量实现，不新增未登记的跨上下文直接读写。

### 10.3 待确认问题（后续任务定）

1. 聚合内部 ID 使用 UUID、ULID 还是其他方式（Task 1.7）；
2. `Search` 采用 PostgreSQL 全文索引还是专用搜索引擎（Task 1.7）；
3. 领域事件传输采用进程内事件、事务 outbox 还是后续消息中间件（Task 1.7；初期模块化单体优先简单方案）；
4. `Comment`/`Rating` 最终开放的目标类型与审核流程（Task 8.4 / 8.7）；
5. `ExplorationRecord` 的保留周期、去重与隐私策略（Task 8.3）；
6. 影视元数据外部服务与图片授权条款（Task 1.5 / 6.8 / 6.9）；
7. `RouteMetricsCalculator` 的路由服务选型、配额与缓存策略（Task 1.5 / 5.6）。

---

*文档结束。最后核对日期：2026-12-22。*
