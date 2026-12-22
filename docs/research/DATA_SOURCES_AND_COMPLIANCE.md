# ATLAS 外部数据来源、API 与版权合规研究

> 文档版本：v1.0（Task 1.5 交付稿）\
> 文档状态：**待用户验收**\
> 完成日期：2026-12-22\
> 对应任务：Task 1.5 外部数据来源、API 和版权合规研究\
> 结构化索引：[`data-source-registry.csv`](data-source-registry.csv)（24 个来源 × 21 字段）\
> 研究边界：本任务只做数据源、API、许可、署名、配额、缓存与再分发条款研究和分模块合规结论；**未接入任何外部数据，未下载任何第三方图片/音频/视频/模型，未创建前后端工程、数据库或业务代码**。\
> 重要声明：本报告是工程合规研究，不构成法律意见。所有条款核对日期为 2026-12-22；外部服务条款和配额会变化，正式接入、公开部署、商业化或（如涉及）AI 训练/微调前必须再次核对官方原文，必要时由法务确认。

---

## 1. 执行结论

### 1.1 研究结果概览

- 共评估 **24 个候选来源/服务**，全部写入 `data-source-registry.csv`，每项记录官方入口、条款入口、许可/署名、API key、配额、缓存/再分发、商业使用、数据状态、结论与风险。
- 结论分布：

| 结论 | 数量 | 来源 ID |
| --- | --- | --- |
| `ADOPT`（采用） | 4 | `USGS_EARTHQUAKE_FEEDS`、`NATURAL_EARTH`、`MET_COLLECTION_API`、`CLEVELAND_OPEN_ACCESS` |
| `ADOPT_WITH_CONDITIONS`（有条件采用） | 14 | `NASA_EONET_V3`、`NASA_GIBS`、`NASA_IMAGE_LIBRARY`、`USGS_EARTHQUAKE_CATALOG`、`OPEN_METEO`、`OPENFREEMAP_PUBLIC`、`OSM_ODBL_DATA`、`OSRM_SELF_HOSTED`、`AIC_PUBLIC_API`、`SMITHSONIAN_OPEN_ACCESS`、`EUROPEANA_API`、`WIKIDATA`、`WIKIMEDIA_COMMONS`、`LOC_API` |
| `PROTOTYPE_ONLY`（仅原型） | 1 | `PHOTON_PUBLIC` |
| `REFERENCE_ONLY`（仅参考/外链） | 2 | `WIKIPEDIA`、`UNESCO_WHC` |
| `REJECT`（拒绝接入） | 3 | `NOMINATIM_PUBLIC`、`OSRM_DEMO`、`TMDB_API` |

- 推荐的首版外部数据组合：
  - **ATLAS**：USGS 地震 Feed + USGS Catalog API（查询）、NASA EONET v3（自然事件）、NASA GIBS（卫星影像）、Natural Earth（离线/低带宽底图）、Open-Meteo（仅在非商业前提下使用 Free API）。
  - **ROAM**：OpenFreeMap 公共实例用于 MVP/开发底图；生产准备自托管 OSM 瓦片或保留回退；地理编码原型用 Photon 公共实例但必须防抖和缓存，生产自托管；路线距离/耗时只在后续采用自托管 OSRM，**不调用 OSRM Demo**。
  - **MUSEUM-Real**：Met、Cleveland、AIC、Smithsonian、Europeana 的开放馆藏数据；**只接入明确标记 CC0/公有领域且权利字段通过校验的对象**。
  - **MUSEUM-Virtual**：无外部数据源；只处理用户上传、权利声明、审核与下架。
  - **MUSEUM-Film**：**拒绝 TMDB**；只读取用户维护的 `data/curation/film-tv-list.txt`，未获授权图片一律使用明确占位。
  - **CHRONICLE**：Wikidata 用作结构化线索，Wikipedia 仅作检索入口；历史事实需追溯到官方机构、博物馆、图书馆、Europeana 提供机构等一手/权威来源；图片逐项核权。
  - **Search / Media**：本注册表作为外部来源的允许清单（allowlist）；无 `SourceRecord` 不得发布事实型内容，无有效 `RightsRecord` 不得公开外部媒体。

### 1.2 必须坚持的红线

1. **不接入未知来源，不把搜索到的缩略图、截图或“看起来公开”的图片打包进仓库**；任何下载前必须登记来源与权利记录。
2. **TMDB 不接入**：其条款限制商业使用、限制机器学习/AI 应用、对缓存与图片使用有额外约束，且图片并非开放许可；影视展馆只做用户策展与原创占位。
3. **不把 Open-Meteo Free API 用于商业用途**；当前项目如仅作非商业学习/作品集展示可用免费档，一旦出现广告、付费、商业部署等情形，必须改用付费 API 或停止使用并替换来源。
4. **不把公开 Nominatim 用作运行时搜索/自动补全**；其政策明确禁止自动补全、系统化查询和大规模抓取。
5. **不把 OSRM Demo 作为产品依赖**；只允许后续自托管 OSRM，并在当前 MVP 阶段把路线能力视为可选、可降级能力。
6. **使用 OSM 数据必须处理 ODbL 的署名与衍生数据库义务**；若未来抽取 OSM 数据形成自有地点库，必须做单独合规评审与数据隔离。
7. **API key 只放环境变量/安全配置**；禁止写入仓库、日志、前端代码或截图。
8. **真实/虚拟/影视、实时/延迟/历史/Demo 标识必须持久化并展示**，不得用页面文案绕过。

---

## 2. 研究方法与判定标准

### 2.1 方法

- 以官方文档、官方条款页和官方 API 入口为第一优先；第三方教程、新闻或聚合页面只用于发现线索，不作为条款依据。
- 核对日期统一为 **2026-12-22**；每个来源记录 `canonical_url`、`docs_url`、`terms_url`、`checked_at`。
- 对无法在当前任务中完全机器核验的内容明确标记为“待接入前复核”，不写成确定结论；如 UNESCO 条款页、Europeana 的具体频控、Smithsonian 的 api.data.gov 账户配额。

### 2.2 结论枚举

| 枚举 | 含义 | 使用要求 |
| --- | --- | --- |
| `ADOPT` | 条款清晰、许可开放、无关键阻塞，可直接进入后续任务设计 | 仍须遵守署名、限流与数据状态要求 |
| `ADOPT_WITH_CONDITIONS` | 可以使用，但必须满足来源级条件（CC0 过滤、署名、缓存上限、非商业、自托管、仅元数据等） | 未满足条件前不得上线 |
| `PROTOTYPE_ONLY` | 仅可在本地原型/开发阶段低频使用 | 不作为生产依赖，不作为公开部署依赖 |
| `REFERENCE_ONLY` | 仅做人工研究、事实核验或外链，不自动抓取、不批量入库 | 不得打包其文本或媒体 |
| `REJECT` | 明确不接入 | 需要保留拒绝原因，后续不得被其他任务无意绕过 |

### 2.3 数据状态口径

`data_status_fit` 列允许一个或多个值，用分号分隔，对应领域模型 `DataStatus`：

| 值 | 在本研究中的用法 |
| --- | --- |
| `REALTIME` | 准实时事件/观测，如 USGS GeoJSON Feeds、Open-Meteo 当前/短临预报；必须同时展示观测时间或模型起报时间，不能只写“实时” |
| `DELAYED` | 有策展周期或处理延迟的数据，如 EONET 事件、NASA GIBS 近实时影像、USGS 修订数据 |
| `HISTORICAL` | 历史馆藏、历史地图、归档查询、静态底图快照与历史事实 |
| `DEMO` | 仅用于 ATLAS 自造的演示数据；**任何外部真实来源不得标为 DEMO，Demo 也不得伪装成外部真实数据** |

### 2.4 本次核验的局限

- 未做压力测试、未验证中国大陆网络可达性、未验证最终生产部署的出口 IP 与 CDN 表现；
- 未对每个 API 做业务接入测试；只核对了公开文档和条款，未消耗配额做批量探测；
- Europeana 的具体每秒/每日额度、Smithsonian 通过 api.data.gov 的账户额度、UNESCO 条款全文需要在对应模块接入前再次核对；
- 条款可能变化，2026-12-22 的结论只代表本次核对时点。

---

## 3. 数据源清单摘要

### 3.1 地球、地图与路线来源

| 来源 ID | 名称 | 模块 | 许可/条款要点 | Key 与配额要点 | 结论 |
| --- | --- | --- | --- | --- | --- |
| `NASA_EONET_V3` | NASA EONET v3 | ATLAS、CHRONICLE | NASA 制作内容通常无版权限制；EONET 元数据受其 disclaimer 约束；事件可能来自第三方提供方 | 无 key；无公开硬配额；应缓存与低频轮询 | 有条件采用 |
| `NASA_GIBS` | NASA GIBS | ATLAS、CHRONICLE | NASA Earthdata 开放数据；NASA-led mission 数据默认 CC0；部分底图/图层含第三方数据 | 无 key；未公布瓦片硬配额；必须按层记录署名 | 有条件采用 |
| `NASA_IMAGE_LIBRARY` | NASA Image and Video Library | ATLAS、CHRONICLE | NASA 内容通常无版权限制；第三方素材、NASA 徽标、可识别人像除外 | 公开搜索接口；未见 key 要求；避免批量下载 | 有条件采用 |
| `USGS_EARTHQUAKE_FEEDS` | USGS 地震 GeoJSON Feeds | ATLAS | USGS 制作信息在美国属公有领域；不暗示 USGS 背书 | 无 key；CDN 静态 Feed；需退避 | 采用 |
| `USGS_EARTHQUAKE_CATALOG` | USGS Earthquake Catalog API | ATLAS | 同上 | 无 key；`limit` 最大 20000；默认最近 30 天；时间×面积限制未来可能收紧 | 有条件采用 |
| `NATURAL_EARTH` | Natural Earth | ATLAS、ROAM、CHRONICLE | 所有 raster/vector 地图数据为公有领域；可修改、再分发、商业使用 | 无 key、无配额；本地数据 | 采用 |
| `OPEN_METEO` | Open-Meteo | ATLAS、ROAM | API 数据 CC BY 4.0；**Free API 仅非商业**；商业需付费计划；自托管软件 AGPLv3 | 免费档无 key；付费需要 key；免费档约 600/min、5000/hour、10000/day（另有月额度） | 有条件采用 |
| `OPENFREEMAP_PUBLIC` | OpenFreeMap 公共实例 | ATLAS、ROAM | OSM 数据 ODbL；软件 MIT；公共实例允许商业使用但需遵守 ToS；18+ | 无 key；无公开请求配额；离线下载有 3000 tiles/50 MB 等限制；无 SLA | 有条件采用 |
| `OSM_ODBL_DATA` | OpenStreetMap 数据 | ATLAS、ROAM、CHRONICLE | ODbL 1.0；需署名；衍生数据库可能触发 share-alike | 批量走 planet/extract，不走公共 API；Overpass 仅小查询 | 有条件采用 |
| `NOMINATIM_PUBLIC` | Nominatim 公共实例 | ROAM | OSM ODbL + 公共实例使用政策 | 无 key；最大 1 req/s；要求 UA/Referer；禁止自动补全与系统查询 | 拒绝 |
| `PHOTON_PUBLIC` | Photon 公共实例 | ROAM | OSM ODbL；公共实例仅公平使用 | 无 key；未公布数值配额；无 SLA | 仅原型 |
| `OSRM_DEMO` | OSRM Demo | ROAM | OSM ODbL + demo 政策 | 最大 1 req/s；仅演示；无生产保证 | 拒绝 |
| `OSRM_SELF_HOSTED` | 自托管 OSRM | ROAM | 软件 BSD-2-Clause；路由数据 OSM ODbL | 自管容量；需内部限流 | 有条件采用 |

### 3.2 真实场馆与开放馆藏来源

| 来源 ID | 名称 | 模块 | 许可/条款要点 | Key 与配额要点 | 结论 |
| --- | --- | --- | --- | --- | --- |
| `MET_COLLECTION_API` | The Met Collection API | MUSEUM-Real、CHRONICLE | 公有领域艺术作品图片与基础数据为 CC0；并非全部馆藏图片均开放 | 无 key；官方文档 80 req/s 上限；生产需主动低于上限 | 采用 |
| `AIC_PUBLIC_API` | Art Institute of Chicago Public API | MUSEUM-Real、CHRONICLE | 标注 CC0 的数据与图片可任何用途；其他站点内容仅限非商业教育/个人/合理使用 | 无 key；60 req/min；搜索最多 10000 条 | 有条件采用 |
| `SMITHSONIAN_OPEN_ACCESS` | Smithsonian Open Access | MUSEUM-Real、CHRONICLE | 标记 Open Access/CC0 的资产可复用；并非全部内容 CC0 | 需要 api.data.gov API key；配额以账户为准，接入前复核 | 有条件采用 |
| `CLEVELAND_OPEN_ACCESS` | Cleveland Museum of Art Open Access API | MUSEUM-Real、CHRONICLE | 标记 CC0 的图片与元数据可复用；非全部作品有开放图片 | 无 key；未见明确速率上限；数据按周更新 | 采用 |
| `EUROPEANA_API` | Europeana APIs | MUSEUM-Real、CHRONICLE | 元数据 CC0；媒体逐项看 `edm:rights`；缩略图可能另有条款 | 需要 API key；具体额度见 Knowledge Base，接入前复核 | 有条件采用 |

### 3.3 影视、知识与历史参考来源

| 来源 ID | 名称 | 模块 | 许可/条款要点 | Key 与配额要点 | 结论 |
| --- | --- | --- | --- | --- | --- |
| `TMDB_API` | TMDB API | MUSEUM-Film、Search/Media | 专有条款；商业需书面协议；禁止机器学习/AI 应用；缓存上限 6 个月；图片非开放许可 | 需要 key；不接入 | 拒绝 |
| `WIKIDATA` | Wikidata | CHRONICLE、ROAM、Search/Media | 结构化数据 CC0；需遵守 MediaWiki API 礼仪 | 无 key；无硬读上限；串行请求、UA、`maxlag`、缓存 | 有条件采用 |
| `WIKIPEDIA` | Wikipedia | CHRONICLE | 正文 CC BY-SA 4.0；图片逐文件；转载需署名与相同方式共享 | 无 key；遵守 API 礼仪；不批量抓取 | 仅参考 |
| `WIKIMEDIA_COMMONS` | Wikimedia Commons | CHRONICLE、Search/Media | 每个文件单独许可；只接受自由许可；无 fair use | 无 key；遵守 API 礼仪；禁止批量下载未核验文件 | 有条件采用 |
| `LOC_API` | Library of Congress JSON API / IIIF | CHRONICLE | 无统一许可；按条目 Rights & Access 判断；部分受限 | 无 key；官方建议不超过 10 req/min；长任务可能被封 | 有条件采用 |
| `UNESCO_WHC` | UNESCO World Heritage Centre | CHRONICLE | 条款页本次未能机器核验；未发现公开数据 API；媒体复用需许可 | 仅人工查阅与外链 | 仅参考 |

---

## 4. 分领域研究与合规结论

### 4.1 ATLAS：自然与地球数据

#### 4.1.1 结论

- **地震主源**：USGS GeoJSON Feeds 用作近实时图层，USGS Earthquake Catalog API 用作日期/震级/区域查询；两者均为美国公有领域内容，统一署名 `Earthquake data from U.S. Geological Survey (USGS)`，不暗示 USGS 对 ATLAS 背书。
- **自然事件**：NASA EONET v3 用作林火、风暴、火山、洪水等策展事件源；v2.1 已弃用，禁止新接入。EONET 本身是策展而非原始观测，事件必须保留 `sources` 原始提供方、原始链接、观测时间与关闭状态。
- **卫星影像**：NASA GIBS 作为地球影像/图层主源；GIBS 文档要求署名示例为 “We acknowledge the use of imagery provided by services from NASA's Global Imagery Browse Services (GIBS), part of NASA's Earth Science Data and Information System (ESDIS).” 底图、海岸线、边界等若来自 OpenStreetMap 或美国国务院等，应按图层元数据另附署名。
- **气象**：Open-Meteo 可用于非商业原型/公开非商业展示；必须显示 “Weather data by Open-Meteo.com” 并链接到 Open-Meteo 和 CC BY 4.0 许可页；商业部署前购买付费计划。免费档无 uptime 保证，且官方说明可能因滥用封禁。
- **底图**：Natural Earth 作为离线/低带宽底图与全球宏观参考；public domain，不强制署名，但建议显示 `Made with Natural Earth.`。

#### 4.1.2 API 能力与关键参数

| 来源 | 已核实的接入要点 | 数据状态建议 | 项目内保护措施 |
| --- | --- | --- | --- |
| EONET v3 | `GET https://eonet.gsfc.nasa.gov/api/v3/events`；支持 `source`、`category`、`status`（默认 open，`all` 含 closed）、`limit`、`days`、`start`/`end`、`magID`/`magMin`/`magMax`、`bbox`；GeoJSON 端点与 events 端点分离；API 还提供 categories/sources/layers | `DELAYED`；历史回放标 `HISTORICAL`；不得把全部 EONET 事件标成 `REALTIME` | 后台缓存 5–15 分钟；按 category 限制首屏数量；记录 provider source 与事件链接 |
| GIBS | WMTS/WMS/TWMS/GDAL；支持 EPSG:4326、3857、3413、3031；产品约 3–5 小时可得，部分产品可回看近 30 年；1000+ 图层 | 近实时 `DELAYED`；按日期回放标 `HISTORICAL` | 采用 WMTS 瓦片缓存；只选少量图层；校验每层 attribution；不抓取全部 zoom |
| NASA Images | `GET https://images-api.nasa.gov/search?q=...` 可检索元数据；文档入口 `images.nasa.gov/docs/images-api.html` | `HISTORICAL` | 只存元数据和链接；下载单张前记录 NASA ID、credit、许可检查；禁止把 NASA 徽标当 ATLAS 品牌 |
| USGS Feeds | GeoJSON feeds 入口；适合自动化应用的高频轻量读取 | `REALTIME`（需展示 event time 与 updated time） | 5 分钟缓存；429/5xx 指数退避；保留 “automatic / reviewed” 状态提示 |
| USGS Catalog | FDSN Event Web Service；`format=geojson`；`limit` 最大 20000；默认 `starttime=NOW-30 days`；支持 `eventid`、`minmagnitude`、`alertlevel`、`reviewstatus`、`updatedafter` 等 | `HISTORICAL` / `DELAYED` | 限制最大时间窗与 bbox；用 `count` 先算总量；缓存查询结果；大查询失败时回退更小范围 |
| Natural Earth | 1:10m、1:50m、1:110m 等栅格/矢量数据，本地打包 | `HISTORICAL`（静态底图快照） | 固定版本；记录图层清单；争议边界显示说明；不要把 Natural Earth 当作实时政治边界权威 |
| Open-Meteo | 支持当前、逐小时/逐日预报、历史、空气质量、地理编码、海拔等；Free API 仅非商业；CC BY 4.0 | `REALTIME`（当前）/`DELAYED`（模型预报）/`HISTORICAL`（归档） | 坐标+模型+时间取整缓存；页面保留来源/许可链接；商业化前切换付费端点 |

#### 4.1.3 素材与内容边界

- EONET 页面中的事件描述、原始来源链接与 NASA 图层链接不能等同于“任意转载授权”；只使用 EONET 元数据与经过校验的 NASA 媒体，保留第三方来源。
- NASA 内容通常不受美国版权保护，但 NASA 徽标、标识、第三方版权素材、可识别人物肖像不自动开放；不得暗示 NASA 为 ATLAS 背书。
- USGS 数据不得使用 USGS 徽标作为产品标识；不得改写后仍宣称“USGS 官方数据”。
- 所有事件的观测时间、发布时间、更新时间、状态和来源必须有字段承载；前端只做格式化，不自行补造时间。

### 4.2 ROAM：地理、地图、地理编码与路线

#### 4.2.1 结论

| 能力 | 首版/原型 | 生产方向 | 禁止事项 |
| --- | --- | --- | --- |
| 地图底图 | OpenFreeMap 公共实例 + MapLibre GL JS | 自托管 OSM 瓦片或稳定商业/机构服务（另行评估） | 不抓取公共瓦片、不绕过离线下载限制、不删除署名 |
| 地理数据 | OSM 数据（ODbL）+ Natural Earth | 独立 OSM schema/表；按 ODbL 评估衍生数据库义务 | 不把 OSM 数据与受限数据混合后规避 share-alike |
| 地理编码/自动补全 | Photon 公共实例仅限本地原型（防抖 + 缓存） | 自托管 Photon 或自建地点索引 | 不调用 Nominatim 公共实例做自动补全/系统查询 |
| 路线距离与耗时 | 首版可隐藏/显示“暂无路线估算” | 自托管 OSRM + OSM extract | 不调用 OSRM Demo，不把直线距离冒充路线距离 |
| 城市/POI 事实 | OSM + Wikidata + 官方场馆/政府来源 | 人工/半自动审核，附 `SourceRecord` | 不编造地点、开放时间、票价、交通信息 |

#### 4.2.2 底图与 ODbL

- OpenFreeMap 公共实例条款要点：免费、Commercial allowed、无需 API key、必须显示 `OpenFreeMap © OpenMapTiles Data from OpenStreetMap`；要求集成者年满 18 岁；离线下载上限 3,000 tiles/50 MB、最多 4 个并行请求、禁止批量脚本/爬虫式抓取；服务没有公布的 SLA 或容量承诺。
- 因 OpenFreeMap 是小型公共服务且无 SLA，ATLAS 必须准备降级：
  1. 失败时改用 Natural Earth 离线底图（功能受限但可导航）；
  2. 生产前评估自托管 MapLibre + OSM 瓦片/矢量数据；
  3. 样式 URL、图层版本与 attribution 写入配置，不在前端散落硬编码。
- OSM 数据 ODbL 1.0：
  - 必须保留 `© OpenStreetMap contributors` 并链接到版权页；
  - 若抽取 OSM 数据生成 ATLAS 自己的地点库、路线图或地理数据库，需要评估是否构成 Derivative Database，履行 ODbL 的相同方式共享义务；
  - 工程上建议 OSM 来源表使用独立 schema/前缀（如 `osm_*` 或独立 schema），并在数据导出与 API 响应中保留来源与许可信息；
  - 不在未评审的情况下把 OSM 数据与用户隐私数据或受限第三方数据混入同一衍生库。

#### 4.2.3 地理编码与路线

- Nominatim 公共实例：官方政策规定最大 1 request/s、必须提供有效 User-Agent 或 Referer、必须缓存结果、禁止自动补全、禁止系统性/大规模查询、禁止转售；因此 `REJECT`，不得出现在任何运行时或前端搜索框。
- Photon 公共实例：官方站点说明公共实例仅公平使用、过度使用会被限流、无 SLA；因此只允许本地原型，并要求请求防抖（建议 ≥300 ms）、结果缓存、失败降级；生产必须自托管。
- OSRM Demo：官方 demo 仅用于演示/测试，最多 1 request/s，不保证可用性；`REJECT`。
- 自托管 OSRM：软件 BSD-2-Clause，路由数据受 OSM ODbL 约束；部署成本（内存、抽取更新、健康检查）在后续 MVP/基础设施任务评估；当前不能把“路线导航”作为首版必需能力。
- 路线指标必须标记为“估算”，并保存 OSRM 版本、OSM 快照日期与计算时间；不得伪造实时交通或精确到达时间。

### 4.3 MUSEUM-Real：真实场馆与开放馆藏

#### 4.3.1 结论

- 真实场馆事实信息（名称、地址、开放状态、官网、当前展览）必须来源可核验；**不能仅凭第三方聚合页或模型记忆生成**。首选场馆官方网站与官方页面，并保存 `SourceRecord`。
- 开放馆藏 API 只用于“有明确开放标记的元数据/图片”，并遵循“先元数据、后媒体”的接入顺序：
  1. 先导入/检索元数据与权利状态字段；
  2. 仅对通过权利过滤的记录获取图片；
  3. 写入 `RightsRecord` 后才能公开。
- 不将各博物馆 API 的图片批量下载到公开 GitHub；`assets/licensed/` 只放经核验的授权/CC0 素材，且单条记录必须可追溯到原始对象页。

#### 4.3.2 逐源核验

| 来源 | 必须校验的字段/条件 | 配额与 key | 署名/记录 |
| --- | --- | --- | --- |
| The Met | `isPublicDomain=true`；仅使用开放图片与基础数据；非开放作品只做外链 | 无 key；官方 80 req/s 上限；自限更低 | 记录 objectID、objectURL、creditLine；显示 The Met / CC0 |
| AIC | 元数据使用 CC0 数据；图片必须 `is_public_domain=true` 且明确 CC0；非 CC0 图片一律不取 | 无 key；60 req/min；搜索 10,000 条上限 | 记录 artwork id、api_link、creditLine；显示 Art Institute of Chicago, CC0 |
| Smithsonian | Open Access API 返回中带 CC0/Open Access 标记的项；3D 资源同样逐项检查 | 需要 `SMITHSONIAN_API_KEY`（api.data.gov）；具体配额接入前复核 | 记录 unitCode、object ID、record URL；显示 Smithsonian Open Access CC0 |
| Cleveland | 只取 `share_license_status=CC0` 的图片；元数据可按 OA 使用 | 无 key；无公开速率上限；数据按周刷新 | 记录 accession_number、url、creditLine；显示 Cleveland Museum of Art CC0 |
| Europeana | 必须读取 `edm:rights`；仅用 Rights 为 CC0/PD/CC BY 等允许的项目；缩略图单独核验 | 需要 `EUROPEANA_API_KEY`；具体限额接入前查 Knowledge Base | 记录 record ID、providing institution、creator、rights statement、对象链接 |

#### 4.3.3 真实场馆资料与图片

- 真实场馆的官网内容也受版权保护：可引用事实信息（名称、地址、开放时间）并注明来源；描述性文字不整段复制；官网图片、标识、展厅照片不得直接下载，除非有明确许可或属于官方开放素材。
- 若场馆官网信息与第三方来源冲突，优先官网并记录冲突与访问时间；无法确认时显示“待核验”，不编造。
- 场馆与展览的 `verificationStatus`、`sourceIds` 必须落在领域模型中；对过期信息发复核事件。

### 4.4 MUSEUM-Virtual：用户虚拟展馆

- **无外部数据源**：不接入外部 API、不抓图、不自动推荐第三方图片。
- 用户上传媒体时必须完成：
  - 权利声明（`RightsRecord.status` 初始 `PENDING` 或用户声明状态，由后续审核策略决定）；
  - 来源备注（可空但需提示；不可声称官方）；
  - 文件类型、大小、内容校验与访问控制；
  - 未通过审核/权利不明的内容只能保存在私有草稿，公开时使用占位。
- 真实场馆关联只能通过 `associatedVenueRef` 只读引用，须审核且不得使用真实机构名称/标识冒充官方（领域模型第 4.5.2 节已有约束）。
- 下架/举报/侵权处理需要 `ModerationCase` + `AuditEntry`，并保留必要证据，不在公开页保留未授权媒体缓存。

### 4.5 MUSEUM-Film：影视展馆

#### 4.5.1 结论：拒绝 TMDB 接入

TMDB 官方 API 条款与本次项目形态冲突：

- 商业使用需要单独书面协议；其免费 API 计划不等同于开放商业许可；
- 禁止将 API/内容用于机器学习或 AI 应用（本项目为 AI 辅助开发的公开应用，接入存在直接条款风险）；
- 第三方程序化访问需要 TMDB 许可；
- 缓存时间最长 6 个月，禁止图片托管/重新分发与衍生使用；
- 图片（海报、剧照、背景图）并非开放许可，不能因为 API 返回 URL 就打包或公开托管。

因此 `TMDB_API` 标记 `REJECT`；不申请 key、不调用、不缓存任何海报/剧照/背景图。

#### 4.5.2 影视展馆合规执行

| 对象 | 合规做法 |
| --- | --- |
| 作品名单 | 唯一入口 `data/curation/film-tv-list.txt`；AI 不添加作品、不补全年份/备注；名单为空时没有公开作品 |
| 基础事实元数据 | 可手工录入用户提供的信息；若用 Wikidata，按 CC0 记录 QID、检索日期与来源；不得抓取未授权简介/剧照 |
| 图片 | 默认使用**原创字体排印/抽象图形占位**，明显标注“占位/待授权”；不得生成可误认为官方海报或真人剧照的图片；不得使用 TMDB/豆瓣/IMDb/搜索引擎缩略图 |
| 获得授权的图片 | 只有在 RightsRecord 记录权利方、许可范围、署名、来源 URL 后才进 `assets/licensed/` |
| 外部链接 | 可提供出站链接到官方/授权页面，但不嵌入未授权媒体、不绕过防盗链 |

### 4.6 CHRONICLE：历史与文明

#### 4.6.1 来源层级

1. **一手/权威机构资料**：UNESCO（仅人工核验/外链）、Library of Congress、Europeana 提供机构、博物馆 CC0 馆藏、NASA 影像、官方政府/档案页面。
2. **结构化事实线索**：Wikidata（CC0）用于人物、地点、时间、文明关联的 ID 与候选值；引用前尽量回到一手来源核对。
3. **发现型入口**：Wikipedia 仅用于检索关键词和参考文献，不把正文直接搬入产品；若需引用正文，必须满足 CC BY-SA 4.0 署名与相同方式共享要求。
4. **地图底图**：Natural Earth、NASA/OSM 现代底图；历史文明边界不得直接套用现代国界，必须带 `boundaryNote`（INV-06）。

#### 4.6.2 许可与内容要求

- **历史事实**：正文由项目编写时，仍须在 `SourceRecord` 中记录至少一个可靠来源；不捏造事件、人物、年代或因果关系。
- **时间与争议**：使用 `HistoricalDateRange` 的近似/不确定性字段；有学术争议的纪年、疆域、迁徙、文明归属必须保留说明。
- **Wikipedia**：只做 `REFERENCE_ONLY`；不复制长段正文，不把 Wikipedia 作为唯一权威来源。
- **Wikimedia Commons**：不是统一 CC0 图库；每个文件核验作者、许可版本、来源与许可 URL，保留文件页与版本；不允许 `NC`/`ND` 或 fair use 文件；对人物、商标、文物复制品额外检查肖像/商标/博物馆权益。
- **Europeana**：元数据 CC0 可用，但媒体必须逐项看 `edm:rights`；无 media rights 的只存外链。
- **Library of Congress**：不假定“政府网站=公有领域”；每个条目看 Rights & Access；未确定权利时只做链接，不下载；遵守 10 requests/min 的官方建议。
- **UNESCO**：当前无公开 API，只作人工事实核验/外链；不抓取图片或批量页面。

### 4.7 Search、Media 与来源治理

- `data-source-registry.csv` 是工程侧允许清单；后续接入代码不得硬编码注册表之外的来源 ID。
- 外部事实型内容发布前必须校验：
  - 存在有效 `SourceRecord`（`name`、`publisher`、`canonicalUrl`、`termsUrl`、`retrievedAt`、`licenseSummary`、`attributionText`、`status`）；
  - 存在 `sourceId` 关联；
  - 页面有来源、时间与数据状态展示。
- 外部媒体公开前必须校验：
  - 存在有效 `MediaAsset` 与 `RightsRecord`；
  - `RightsRecord.status` 属于领域模型允许的 `VERIFIED` / `PUBLIC_DOMAIN` / `OWNED` / `PROVIDER_TERMS`；
  - `attributionText` 与 `licenseUrl` 已记录；
  - 占位素材不写入外部来源或冒充授权素材。
- 禁止把示例/演示数据标为外部真实来源；Demo 图层、Demo 场馆、Demo 影视条目必须显示 Demo 标识。

---

## 5. 注册表字段与领域模型映射

### 5.1 字段映射

| 注册表字段 | 对应领域字段/用途 | 说明 |
| --- | --- | --- |
| `source_id` | 工程内部来源代码 | 后续可作为配置键或 `SourceRecord.notes` 中的稳定引用；表结构由 Task 3.x 决定 |
| `source_name` / `publisher` | `SourceRecord.name` / `SourceRecord.publisher` | 发布时保持可读名称 |
| `source_type` | `SourceRecord.sourceType` | Task 1.7/3.x 需确定受控枚举（API、开放馆藏、参考网站、自托管服务等） |
| `canonical_url` | `SourceRecord.canonicalUrl` | 来源主入口 |
| `terms_url` / `docs_url` | `SourceRecord.termsUrl` / `notes` | 条款与文档链接；发布页至少可展示条款链接 |
| `license_summary` | `SourceRecord.licenseSummary` / `RightsRecord.termsSummary` | 两者区分：来源摘要 vs 具体资产权利 |
| `attribution_text` | `SourceRecord.attributionText` / `RightsRecord.attributionText` | 署名模板；具体作品可覆盖 |
| `checked_at` | `SourceRecord.retrievedAt` 的核对日期参考 | 实际接入时 `retrievedAt` 应记录调用时间，不沿用本文日期 |
| `api_key_required` / `env_var` | 运行配置（不入领域） | 通过环境变量提供，禁止入库 |
| `quota_summary` / `cache_and_redistribution` | 工程策略与 `SourceRecord.notes` | 写入缓存/限流配置与风控说明 |
| `data_status_fit` | `DataStatus` | 一个来源可对应多种状态，具体实体/批次必须带单一状态 |
| `decision` | 接入允许清单 | `REJECT` 来源禁止出现于运行时调用路径 |

### 5.2 环境变量与密钥规范

| 环境变量 | 用途 | 使用条件 |
| --- | --- | --- |
| `OPEN_METEO_API_KEY` | Open-Meteo 付费 API | 仅在商业使用或超出免费档时；免费档不需要，也不得提交任何密钥 |
| `SMITHSONIAN_API_KEY` | Smithsonian Open Access API（api.data.gov） | 接入 Smithsonian 时使用 |
| `EUROPEANA_API_KEY` | Europeana API | 接入 Europeana 时使用 |
| `TMDB_API_KEY_NOT_USED` | 仅作为拒绝说明占位 | **禁止创建或使用**；TMDB 不接入 |

- 所有 key 只通过后端环境变量/安全配置读取，不进入前端 bundle、Git、日志、错误响应、测试快照或截图；
- 示例配置只能写空值/占位，不写真实 key；
- 外部请求设置连接/读取超时、重试上限、退避与熔断；对 429/5xx 进行退避，不无限重试；
- 按注册表 `quota_summary` 设计内部限流与缓存；任何新来源必须先补注册表再写代码。

---

## 6. 缓存、配额与降级建议

> 缓存 TTL 为项目建议值，不是外部服务承诺；真实 TTL 在模块任务中按用户体验与条款调整。

| 来源类别 | 建议缓存 | 配额/退避 | 失败降级 |
| --- | --- | --- | --- |
| EONET | 5–15 分钟；保留最后成功批次 | 未公布硬配额；低频轮询 | 显示上次缓存时间与“可能延迟”；不伪造新事件 |
| NASA GIBS | 按图层/日期/zoom 缓存瓦片 | 未公布瓦片配额；限制缩放层级 | 降级 Natural Earth/纯色底图；隐藏不可用图层 |
| USGS Feeds | 约 5 分钟 | 429/5xx 指数退避 | 用缓存快照并标注时间；不假装最新 |
| USGS Catalog | 按查询缓存（分钟级到小时级） | 限制 bbox/时间范围；先 count | 缩小范围重试或提示筛选过宽 |
| Open-Meteo | 当前 15–30 分钟；预报 1–3 小时；历史更长 | 免费档额度按官方表；记录用量 | 展示缓存与模型时间；不显示“实时” |
| OpenFreeMap | 浏览器/服务端正常瓦片缓存 | 遵守 ToS 离线限制；不批量下载 | 切换 Natural Earth 离线底图；提示底图降级 |
| Met | 对象记录缓存（天级）；图片按需缓存 | 80 req/s 上限；错误退避 | 使用缓存记录或外链；不阻塞整页 |
| AIC | 数据与 CC0 图片缓存（天级） | 60 req/min；搜索 10k 上限 | 缓存回退；非 CC0 图片不加载 |
| Smithsonian | 元数据/图片缓存（天级） | 按 api.data.gov 账户额度；接入前复核 | 仅显示缓存或降级为外链 |
| Cleveland | 元数据/图片缓存（天级） | 未见公开上限；仍限流 | 使用缓存/其他 CC0 馆藏 |
| Europeana | 元数据缓存；媒体逐项核权后按需 | key 限额接入前复核 | 只展示元数据与外链 |
| Wikidata | 按 QID/revision 缓存 | API 礼仪、串行、`maxlag` | 用缓存快照并标检索日期 |
| LoC | 条目 JSON/IIIF 缓存 | 官方建议 ≤10 req/min | 仅外链；不做长任务 |

---

## 7. 禁止事项与占位策略

### 7.1 禁止事项

- 禁止调用 `NOMINATIM_PUBLIC`、`OSRM_DEMO`、`TMDB_API`；
- 禁止将 Open-Meteo Free API 用于商业用途或删除其署名/许可链接；
- 禁止下载、打包、转存任何未核权的海报、剧照、场馆照片、官网图片、搜索缩略图或 AI 生成的“仿真官方海报”；
- 禁止把 AIC 非 CC0 图片、Met 非公有领域图片、Cleveland 非 CC0 图片、Smithsonian 非 CC0 资产、Europeana 权利不明媒体公开；
- 禁止删除 OSM/OpenFreeMap/Natural Earth/NASA/USGS/博物馆的署名与来源；
- 禁止把外部数据伪装成 Demo 或将 Demo 伪装成外部实时数据；
- 禁止把 API key、内部接口、受限媒体 URL 写入公开仓库或前端。

### 7.2 占位策略

| 场景 | 占位方案 | 页面标识 |
| --- | --- | --- |
| 影视作品无授权图片 | 原创字体排印/抽象图形封面（不模仿真人肖像、不仿官方海报） | “占位封面 · 待授权” |
| 真实场馆/作品图片未授权 | 几何图形/首字母/纹理占位 | “暂无授权图片” |
| 外部 API 失败 | 保留缓存快照；无缓存则占位并给出外链 | “数据暂不可用 · 上次更新时间” |
| 地理编码/路线不可用 | 展示手动选择城市/坐标；路线能力隐藏或显示“暂不可用” | 不显示伪造路线距离 |
| 历史资料缺图 | 文字卡片 + 来源外链 + 地图位置 | “历史图像暂无授权” |

---

## 8. 交给后续任务的实施清单

### 8.1 Task 1.6（MVP）需要回答

- MVP 是否保留 Open-Meteo 气象图层，还是先只做 USGS 地震 + EONET 事件 + GIBS 影像 + Natural Earth 底图；
- 首版是否包含路线规划；若不包含，明确保留“路线估算后续开放”而不是半成品入口；
- MUSEUM-Real 首版接入 Met 与 Cleveland 即可，还是同时接入 AIC/Smithsonian；
- 影视馆首版仅做用户名单 + 占位封面，是否接受；
- 历史馆首版只做 Wikidata/人工来源 + 文字/地图，不搬运 Wikipedia 正文；图片仅使用 NASA/CC0 馆藏与占位。

### 8.2 Task 1.7 / 3.x 及模块任务需要落地

- [ ] 为 `SourceRecord.sourceType` 定义受控枚举，能覆盖 API、开放馆藏、自托管服务、参考网站、用户声明；
- [ ] 建立外部请求适配器与统一限流/缓存/退避组件；超时、重试、熔断可配置；
- [ ] 将 `data-source-registry.csv` 转为只读配置/种子数据，并加入“禁止来源”检查；
- [ ] 建立 `RightsRecord` 发布校验（INV-02）：无有效权利记录禁止公开媒体；
- [ ] 实现署名组件与“数据来源/状态/更新时间”展示组件；
- [ ] 为每个外部媒体资源记录 `sourceUrl`、`rightsHolder`、`licenseType`、`licenseUrl`、`attributionText`、`allowedUsages`、`verifiedAt`、`verifiedBy`；
- [ ] 在 API 适配器层记录来源版本、查询参数、请求时间与数据状态；
- [ ] 对 OSM 衍生数据库做单独 schema 与 ODbL 合规评审；
- [ ] 在 CI/测试中加入“不得调用 REJECT 来源”“不得提交 key”“不得出现无 RightsRecord 的外部媒体发布”检查；
- [ ] 首次外部接入前重新核对官方条款（至少：Open-Meteo、Europeana、Smithsonian、LoC、OpenFreeMap、Met、AIC）。

---

## 9. 待复核与风险清单

| 编号 | 事项 | 风险/处理 |
| --- | --- | --- |
| D-01 | 外部条款与配额可能变化 | 每次接入模块任务、公开部署和商业化前重新核对官方条款；更新注册表 `checked_at` |
| D-02 | Open-Meteo 免费档仅限非商业 | 若项目商业化，必须购买付费计划或移除该来源；不要把免费档当默认长期生产依赖 |
| D-03 | OSM ODbL share-alike 对衍生数据库的影响 | 在 Task 1.7/3.x 前完成 ODbL 设计评审；数据隔离并保留 attribution |
| D-04 | OpenFreeMap 无 SLA、小型公共实例 | 为 MVP 准备 Natural Earth 降级；公开部署前评估自托管瓦片 |
| D-05 | Europeana / Smithsonian / LoC 的额度与逐条权利 | 接入前用真实账号/条目复核；只导入明确开放内容 |
| D-06 | 博物馆 API 字段和端点变化（如 Met v1 搜索已退役、CMA API 5.0 新上线） | 适配器版本化，接口变化不影响领域层；记录 API 版本 |
| D-07 | 真实场馆/历史资料仍可能缺乏权威来源 | 无可靠来源不发布；显示“待核验”；不编造 |
| D-08 | 图片“看似可用但无授权” | 默认占位；任何外部媒体必须有 RightsRecord；Wikimedia Commons 逐文件核权 |
| D-09 | 未核验 UNESCO 条款与无公开 API | 仅人工外链；不得自动化抓取或搬运 |
| D-10 | 未测试中国大陆网络可达性 | 部署/演示前实测 USGS、NASA、OpenFreeMap、博物馆 API、Europeana 的访问表现并准备缓存/代理/替代源 |

---

## 10. 官方资料与条款索引（核对日期：2026-12-22）

### 10.1 地球与自然数据

- NASA EONET v3 文档：<https://eonet.gsfc.nasa.gov/docs/v3>
- NASA EONET 首页：<https://eonet.gsfc.nasa.gov/>
- NASA Earthdata Data Use Policy：<https://www.earthdata.nasa.gov/engage/open-data-services-software-policies/data-use-policy>
- NASA Earthdata Data Use Guidance：<https://www.earthdata.nasa.gov/engage/open-data-services-software-policies/data-use-guidance>
- NASA GIBS API：<https://www.earthdata.nasa.gov/engage/open-data-services-software/earthdata-developer-portal/gibs-api>
- NASA GIBS 文档：<https://nasa-gibs.github.io/gibs-api-docs/>
- NASA Images and Media Usage Guidelines：<https://www.nasa.gov/nasa-brand-center/images-and-media/>
- NASA Image and Video Library API 文档：<https://images.nasa.gov/docs/images-api.html>
- USGS Earthquake Catalog API：<https://earthquake.usgs.gov/fdsnws/event/1/>
- USGS Earthquake GeoJSON Feeds：<https://earthquake.usgs.gov/earthquakes/feed/v1.0/geojson.php>
- USGS Copyrights and Credits：<https://www.usgs.gov/information-policies-and-instructions/copyrights-and-credits>
- Natural Earth Terms of Use：<https://www.naturalearthdata.com/about/terms-of-use/>
- Open-Meteo Terms：<https://open-meteo.com/en/terms>
- Open-Meteo License：<https://open-meteo.com/en/license>
- Open-Meteo Pricing：<https://open-meteo.com/en/pricing>
- Open-Meteo Features：<https://www.open-meteo.com/en/features>

### 10.2 地图、地理编码与路线

- OpenStreetMap Copyright：<https://www.openstreetmap.org/copyright>
- Nominatim Usage Policy：<https://operations.osmfoundation.org/policies/nominatim/>
- Photon 官方站点：<https://photon.komoot.io/>
- OpenFreeMap：<https://openfreemap.org/>
- OpenFreeMap ToS：<https://openfreemap.org/tos/>
- OpenFreeMap Quick Start：<https://openfreemap.org/quick_start/>
- OSRM Demo Server 政策：<https://github.com/Project-OSRM/osrm-backend/wiki/Demo-server>
- OSRM 项目：<https://project-osrm.org/>

### 10.3 博物馆与开放馆藏

- The Met Open Access：<https://www.metmuseum.org/about-the-met/policies-and-documents/open-access>
- The Met Collection API 文档：<https://metmuseum.github.io/>
- Art Institute of Chicago Open Access：<https://www.artic.edu/open-access>
- Art Institute of Chicago Public API 文档：<https://api.artic.edu/docs/>
- Art Institute of Chicago Terms：<https://www.artic.edu/terms>
- Smithsonian Open Access：<https://www.si.edu/openaccess>
- Smithsonian Open Access API 文档：<https://edan.si.edu/openaccess/apidocs/>
- Cleveland Museum of Art Open Access：<https://www.clevelandart.org/open-access>
- Cleveland Museum of Art API 5.0 文档：<https://openaccess-api.clevelandart.org/api/docs>
- Europeana APIs：<https://pro.europeana.eu/page/apis>
- Europeana Metadata Usage Guidelines：<https://www.europeana.eu/en/rights/usage-guidelines-for-metadata>

### 10.4 影视、知识与历史参考

- TMDB API Terms of Use：<https://www.themoviedb.org/documentation/api/terms-of-use>
- TMDB API 文档：<https://developer.themoviedb.org/docs>
- Wikidata Licensing：<https://www.wikidata.org/wiki/Wikidata:Licensing>
- Wikidata Data Access：<https://www.wikidata.org/wiki/Wikidata:Data_access>
- Wikimedia Terms of Use：<https://foundation.wikimedia.org/wiki/Policy:Terms_of_Use>
- MediaWiki API Etiquette：<https://www.mediawiki.org/wiki/API:Etiquette>
- Wikimedia Commons Licensing：<https://commons.wikimedia.org/wiki/Commons:Licensing>
- Library of Congress APIs：<https://www.loc.gov/apis/>
- Library of Congress Legal：<https://www.loc.gov/legal/>
- UNESCO World Heritage Centre Terms：<https://whc.unesco.org/en/terms-and-conditions/>

---

## 11. Task 1.5 验收对照

| 验收关注点 | 完成情况 |
| --- | --- |
| 数据源清单完整 | 已完成：24 个来源，覆盖 ATLAS、ROAM、MUSEUM-Real、MUSEUM-Film、CHRONICLE、Search/Media |
| API 能力与接入方式 | 已完成：每个来源记录类型、访问方式、文档入口、verification 状态与局限 |
| 许可/署名评估 | 已完成：逐项记录 license_summary、attribution_text、商业使用条件与权利人保留 |
| 配额/缓存/再分发评估 | 已完成：逐项记录官方配额（若公布）、项目缓存建议、再分发与离线限制 |
| 分模块合规结论 | 已完成：第 4 节按 7 个模块/子域给出采用、条件、拒绝与占位策略 |
| 与领域模型一致 | 已完成：第 5 节映射 `SourceRecord`、`RightsRecord`、`MediaAsset`、`DataStatus` 与 INV-01/INV-02/INV-06 |
| 未提前进入后续任务 | 已确认：未接入真实数据、未下载第三方素材、未创建业务工程或数据库、未写入影视名单 |

---

*本文件随研究进展持续更新；所有链接与条款核对日期：2026-12-22。*
