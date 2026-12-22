# ADR-0006：外部数据适配、持久快照与降级

> 状态：待用户验收\
> 日期：2026-12-22\
> 决策类型：外部集成 / 容错 / 数据真实性\
> 影响任务：Task 4.1–4.5、5.1、5.6、6.1、7.1 及外部源接入任务\
> 关联验收：`A-02`、`A-03`、`A-05`、`A-06`、`D-03`、`D-04`、`A-P1-01`、`A-P1-02`、`R-P1-01`\
> 上游依据：[`DATA_SOURCES_AND_COMPLIANCE.md`](../research/DATA_SOURCES_AND_COMPLIANCE.md)、[`data-source-registry.csv`](../research/data-source-registry.csv)、[`MVP_SCOPE_AND_ACCEPTANCE.md`](../product/MVP_SCOPE_AND_ACCEPTANCE.md)、[`SYSTEM_ARCHITECTURE.md`](../architecture/SYSTEM_ARCHITECTURE.md) 第 7 节

## 背景

ATLAS 的实时/历史数据依赖 USGS、NASA EONET、NASA GIBS（P1）、Open-Meteo（P1）和自托管 OSRM（P1）；地图底图由 OpenFreeMap/OSM 提供；博物馆/历史数据需策展导入。Task 1.5 已确定许可、配额、署名和拒绝来源（TMDB、Nominatim 公共实例、OSRM Demo 不接入）。如果页面请求直接调用外部 API：外部超时/限流/网络不可达会导致白屏或长时间等待；不同来源数据状态容易混淆；重试可能放大流量并违反配额；还可能出现伪造实时数据或违反许可的风险。Task 1.6 要求“外部 API 失败/超时/限流时返回缓存快照（附快照时间与数据状态）或明确错误/空态；不出现整页白屏、无限重试或伪造新数据”，并要求说明缓存与降级实现。

## 决策

1. **请求路径零外部调用**：浏览器/API 读取的数据全部来自本地 PostgreSQL 快照/业务表；外部数据由后端定时任务或显式策展/种子导入拉取；唯一浏览器直连外部资源是 OpenFreeMap/OSM 地图瓦片（并展示署名）。
2. **适配器归属消费模块**：`atlas.internal.external` 负责 USGS/EONET/NASA GIBS/Open-Meteo；`museum.internal.external` 负责博物馆开放 API 策展导入；`chronicle`/`roam` 走离线策展/种子导入；`media` 提供 `SourceRecord`/`RightsRecord`/媒体登记公开 API。适配器实现端口接口，领域/应用层不直接依赖 HTTP 客户端细节。
3. **HTTP 行为**：
   - 使用 Spring `RestClient`（Spring MVC 阻塞栈；可评估启用虚拟线程，但不改为 WebFlux）；
   - 连接超时 3s、读取超时 8s；响应体大小上限 5 MB；每源独立请求头/`User-Agent: ATLAS/0.x (+仓库 URL)`；
   - 仅 GET 幂等请求；网络错误/5xx/429 最多重试 1 次并带 200–1000ms 抖动退避，4xx（除 429）不重试；尊重合法 `Retry-After`（超过上限则记录并放弃本次）；
   - 不接受用户提交 URL；外部主机/路径模板硬编码白名单；仅 HTTPS；解析后校验目标 IP 不在私网/环回/链路本地范围（防 SSRF）；API key 只从环境变量读取，不写入 `SourceRecord`/日志/响应。
4. **调度与幂等**：
   - 每源独立调度周期：USGS 地震 5 分钟、EONET 15 分钟、P1 每日/按配置；同源任务用 PostgreSQL advisory lock 防重叠（单实例 MVP 同时可用本地锁，DB 锁为多实例留余地）；
   - 拉取→解析校验→规范化→短事务写入新批次/修订（带 `source_id`、`data_status`、`observed_at`、`retrieved_at`、`checksum`、`revision`）；整批解析失败或异常量拒绝整批，保留旧数据；
   - 记录 `atlas.ingest_run`（最近成功/尝试时间、错误码、连续失败次数、下次允许时间）；单源失败不影响其他源/页面；
   - 不在事务内做 HTTP；先拉取解析完，再短事务落库并发布事件（搜索投影同步）。
5. **持久快照 + 进程内缓存**：
   - **主缓存是 PostgreSQL 快照**，页面永远读本地；Caffeine 仅做公开元数据/查询结果的短 TTL（1–5 分钟）进程内缓存并设容量上限，不缓存用户私有数据，不作为唯一数据来源；不引入 Redis；
   - 外部数据定义 `data_status`（`REALTIME`/`DELAYED`/`HISTORICAL`/`DEMO`）与来源必填，按 Task 1.5/1.6 展示徽标和链接。
6. **降级规则**：
   - 正常新鲜：最近成功在新鲜窗口内展示原始状态（如 `REALTIME`）；
   - 拉取失败/陈旧但在允许窗口内：保留最近成功快照，API 返回 `stale=true`，展示状态降级为 `DELAYED` 并标注快照时间；不改变数据库历史批次原始状态，由查询层计算展示状态；
   - 超过允许窗口或从未成功：返回明确空态/降级态（说明来源暂不可用、最后尝试时间、重试），不返回 500 白屏，不把旧数据标成实时，不编造事件；
   - 允许陈旧窗口：USGS/EONET 24 小时；Open-Meteo（P1）6 小时；其他源按 Task 4.x/各模块验收配置并记录；地图瓦片失败时前端隐藏/提示基图不可用，列表/筛选/详情仍可用。
7. **各来源范围与开关**：
   - P0：USGS GeoJSON Feeds（近 24h/7d，必要时 Catalog 快照）、EONET v3、OpenFreeMap/OSM 底图；
   - P1 默认关闭：NASA GIBS 图层、Open-Meteo Free（仅非商业，显示指定署名与 CC BY 4.0 链接，商业化配置拒绝启用）、自托管 OSRM（失败回退并标注直线距离估算而非实际路线）；
   - 博物馆开放 API（Met/Cleveland/AIC 等）：种子/策展导入时逐条核验权利与来源，本地提供；运行时不在用户请求中访问；
   - 明确不接入：TMDB、Nominatim 公共实例、OSRM Demo；Wikidata 仅离线核对，不作为唯一公开来源。
8. **地图瓦片与署名**：浏览器直连 OpenFreeMap 样式/瓦片（样式 URL 经公开构建配置），署名组件始终可见且不可被覆盖；不代理瓦片（P2/特殊部署再评估）；CSP `img-src`/`connect-src` 白名单具体地图域名。

## 后果

### 正面

- 用户页面与外部源解耦，外部故障/限流不会造成白屏或长等待；
- 数据状态真实可追溯，满足“禁止伪造实时数据”的产品原则；
- 快照持久化在 PostgreSQL，部署简单，重启不丢；Caffeine 只是加速；
- 单源隔离 + 重试上限 + 调度错峰降低被封禁/超配额风险；
- 白名单与 SSRF 防护避免被利用探测内网/滥用外部服务；
- 明确 P1 开关与法律署名，商业化前可配置拒绝。

### 负面 / 权衡

- 展示数据可能延迟至调度周期，需要在 UI 明确更新时间/状态（符合产品诉求，但不是“秒级实时”）；
- 首次启动无快照时页面为空态，演示需要种子/首次拉取任务（README/种子脚本需说明）；
- 每个外部源要写解析/校验/测试 stub，维护成本可控但不可省略；
- 允许陈旧窗口是产品与合规折中，必须在页面上明确标注“快照”与时间，不掩盖延迟；
- 无 Redis/共享缓存，多实例后 Caffeine 缓存不一致且 advisory lock 需确认；MVP 单实例明确；
- OpenFreeMap 公共实例无 SLA，极端情况下地图不可用，靠等价列表视图兜底。

## 替代方案

| 方案 | 不选原因 |
| --- | --- |
| 用户请求时直接代理外部 API | 延迟/故障/限流直接伤害页面，难以统一重试与数据状态，违反 D-04 目标 |
| 只用 Caffeine 内存缓存 | 重启丢失、无持久快照、无法追溯历史批次，不符合快照降级要求 |
| Redis 缓存 + 外部实时代理 | 增加中间件与运维成本；单机 MVP 无必要，且实时直连仍带来失败面 |
| 定期把外部数据全量重写到同一表 | 丢失修订/来源/状态，无法展示快照时间；采用批次/revision 追加 |
| 失败时随机降级为 Demo 数据 | 违反“真实/演示严格区分”，禁止伪造数据 |
| 定时用无上限重试保证成功 | 违反配额/限流并可能被永久封禁；本次 1 次重试后等下个周期 |
| 代理或自托管全量地图瓦片 | 超出 MVP 部署运维范围；使用 OpenFreeMap/OSM 直连并支持降级 |
| 引入 Nominatim/OSRM Demo 做地理编码/路线 | Task 1.5 明确拒绝，且公共 Demo 无 SLA/可能滥用；MVP 不做地理编码，路线用直线距离估算 |

## 合规、边界与验收映射

- 遵循 Task 1.5 `data-source-registry.csv` 采用/条件/拒绝结论与署名要求；`A-02`/`A-03`/`A-P1-01`/`A-P1-02`/`R-P1-01`；
- `D-03`：所有外部自然/事件数据带正确 `REALTIME/DELAYED/HISTORICAL/DEMO` 与来源；`D-04`：失败降级不白屏/不无限重试/不伪造；
- `A-06`：时间筛选与来源时间一致，时区明确；
- 来源记录由 `media` 管理，外部适配器只引用 `source_id`，不存 API key；
- OpenFreeMap/OSM 署名与许可链接在页脚/地图控件可见，不隐藏在折叠层外。

## 验证方式

- 适配器测试：对每个来源用本地 stub（WireMock 或 JDK HttpServer）模拟成功、5xx、超时、429、非法 JSON、超大响应；断言超时/只重试 1 次/不重试 4xx/整批拒绝；
- 集成/服务测试：调度任务写入批次与 `ingest_run`；失败后旧快照保留且查询返回 `stale=true`/`DELAYED`；从无快照时返回空态非 500；
- E2E：断网/拦截外部请求（Playwright route abort）访问首页/城市/事件详情，列表与状态提示可用；OpenFreeMap 瓦片失败时显示基图不可用提示、没有白屏；无 WebGL 同样可用；
- 安全测试：外部源 URL 不在用户输入中可配置；日志/响应不含 API key；域名白名单与私网 IP 校验单元测试；
- 署名单测/截图：`/sources`、`/about` 与地图控件展示来源/许可/署名（`AD-03`）。

## 参考来源

- USGS GeoJSON Feeds：<https://earthquake.usgs.gov/earthquakes/feed/v1.0/geojson.php>
- NASA EONET API：<https://eonet.gsfc.nasa.gov/docs/v3>
- NASA GIBS：<https://www.earthdata.nasa.gov/engage/open-data-services-software/earthdata-developer-portal/gibs-api>
- Open-Meteo 许可：<https://open-meteo.com/en/license>
- OpenFreeMap：<https://openfreemap.org/>
- OpenStreetMap 版权与许可：<https://www.openstreetmap.org/copyright>
- Task 1.5 来源研究：[`DATA_SOURCES_AND_COMPLIANCE.md`](../research/DATA_SOURCES_AND_COMPLIANCE.md)；[`data-source-registry.csv`](../research/data-source-registry.csv)
