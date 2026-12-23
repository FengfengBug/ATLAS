# ATLAS 参考资料与研究索引（REFERENCES）

> 维护文件：`docs/research/REFERENCES.md`\
> 初次建立：2026-12-22（Task 1.1）\
> 最近更新：2026-12-22（Task 1.5 补充外部数据来源与版权合规定位）\
> 说明：本文件记录官方技术文档、设计平台与公开案例研究入口；**Task 1.2 已将其扩展为完整的 16 案例视觉参考库**，请优先阅读 [`../design/VISUAL_REFERENCE_LIBRARY.md`](../design/VISUAL_REFERENCE_LIBRARY.md)、`docs/design/reference-cases/` 与 `assets/references/visual-reference-index.csv`。**Task 1.5 已新增外部数据来源与版权合规研究**，请优先阅读 [`DATA_SOURCES_AND_COMPLIANCE.md`](DATA_SOURCES_AND_COMPLIANCE.md) 与 [`data-source-registry.csv`](data-source-registry.csv)；本文件继续作为官方技术文档与初始研究索引保留。\
> **重要边界**：参考链接仅用于学习设计与技术方法，不代表已取得任何图片、视频、模型、商标或数据的使用授权；任何素材进入 `assets/licensed/` 前必须单独核验许可与署名要求。

---

## 1. 官方技术文档

### 1.1 Java 与后端

| 资料 | 链接 | 用途 / 关注点 |
| --- | --- | --- |
| Oracle Java SE Support Roadmap | <https://www.oracle.com/java/technologies/java-se-support-roadmap.html> | 核实 JDK LTS 版本、支持周期与升级策略；Task 3.1 决定是否由当前 JDK 21 切换到 JDK 25 LTS |
| Spring Boot System Requirements | <https://docs.spring.io/spring-boot/system-requirements.html> | 核实 Spring Boot 各版本对 Java、Maven、Servlet 容器和依赖的要求；Task 1.7 / 3.1 / 3.4 使用 |
| Spring Security 官方文档 | <https://docs.spring.io/spring-security/reference/> | 认证、授权、会话/令牌安全与测试支持 |
| Spring Data JPA | <https://docs.spring.io/spring-data/jpa/reference/> | 评估 JPA 方案、事务与查询能力 |
| MyBatis 官方文档 | <https://mybatis.org/mybatis-3/> | 作为 JPA 兼容性验证不足时的候选数据访问方案 |
| OpenAPI Specification | <https://spec.openapis.org/oas/latest.html> | API 契约与文档规范 |
| Maven Wrapper | <https://maven.apache.org/wrapper/> | 固定 Maven 版本、保证可复现构建 |

### 1.2 数据与基础设施

| 资料 | 链接 | 用途 / 关注点 |
| --- | --- | --- |
| PostgreSQL Documentation | <https://www.postgresql.org/docs/> | 数据库设计、索引、事务与约束 |
| PostGIS Documentation | <https://postgis.net/documentation/> | 地理空间类型、空间索引与查询 |
| Redis Documentation | <https://redis.io/docs/latest/> | 缓存与会话辅助；仅在确有需求时引入 |
| MinIO Documentation | <https://min.io/docs/minio/linux/index.html> | 本地 S3 兼容对象存储评估 |
| Docker Docs | <https://docs.docker.com/> | 本地开发容器化与 Compose 方案（当前机器未安装 Docker） |
| Nginx Documentation | <https://nginx.org/en/docs/> | 反向代理、静态资源与 HTTPS 配置 |

### 1.3 前端与可视化

| 资料 | 链接 | 用途 / 关注点 |
| --- | --- | --- |
| React 官方文档 | <https://react.dev/> | React 19 组件模型、状态与并发特性 |
| TypeScript 官方文档 | <https://www.typescriptlang.org/docs/> | 类型系统与工程配置 |
| Vite 官方文档 | <https://vite.dev/guide/> | 开发服务器与生产构建 |
| React Router 官方文档 | <https://reactrouter.com/> | 路由与嵌套布局 |
| React Three Fiber 入门 | <https://r3f.docs.pmnd.rs/getting-started/introduction> | React 中的 Three.js 场景组织与性能实践 |
| Three.js 文档 | <https://threejs.org/docs/> | 渲染器、材质、光照、后处理与资源加载 |
| MapLibre GL JS 文档 | <https://maplibre.org/maplibre-gl-js/docs/> | 三维地球、地图、地形、建筑与数据图层 |
| MapLibre GL JS Examples | <https://maplibre.org/maplibre-gl-js/docs/examples/> | 地球投影、图层、交互与性能示例 |
| Motion for React（gestures） | <https://motion.dev/docs/react-gestures> | 悬停、点击、拖拽、弹簧与手势交互 |
| GSAP ScrollTrigger | <https://gsap.com/docs/v3/Plugins/ScrollTrigger/> | 滚动驱动叙事与复杂时间线 |
| Lenis | <https://github.com/darkroomengineering/lenis> | 平滑滚动、惯性与阻尼；保留原生滚动和无障碍 |
| Apple Liquid Glass | <https://developer.apple.com/documentation/TechnologyOverviews/liquid-glass> | 研究半透明材质、边缘高光、折射与层次原则 |
| Apple Human Interface Guidelines | <https://developer.apple.com/design/human-interface-guidelines/> | 研究可读性、层级、交互反馈、可访问性与减少动态效果 |
| W3C WCAG 2.2 | <https://www.w3.org/TR/WCAG22/> | 对比度、键盘操作、动效降级与无障碍验收依据 |
| web.dev INP | <https://web.dev/articles/inp> | 交互响应性能指标参考 |

---

## 2. 设计平台与趋势观察入口

| 平台 | 链接 | 研究用途 |
| --- | --- | --- |
| Awwwards | <https://www.awwwards.com/> | 观察评奖维度（Design / Usability / Creativity / Content）与前沿交互案例；Task 1.2 建立参考库 |
| Awwwards 3D 网站集合 | <https://www.awwwards.com/websites/3d/> | 筛选 3D/WebGL 案例，重点记录其信息架构、交互目的和性能取舍，而非只收集视觉截图 |
| CSS Design Awards | <https://www.cssdesignawards.com/> | 观察 UI、UX、创新与内容维度的获奖作品，作为 Task 1.2 的另一参考来源 |
| Communication Arts Webpicks | <https://www.commarts.com/webpicks> | 关注编辑设计、文化展览与品牌叙事类网站案例 |

---

## 3. 优秀网站与产品案例研究

> 以下设计发现基于公开页面/案例介绍整理，仅作研究记录。Task 1.2 将进一步验证案例可用性、补充截图来源与更完整的视觉参考库。

### 3.1 NASA Eyes on the Earth

- **参考链接**：<https://eyes.nasa.gov/apps/earth/>
- **类型**：官方地球科学可视化平台
- **设计亮点**：
  - 以三维地球为沉浸式主场景，同时承载地球关键指标（如二氧化碳、臭氧、海平面）与卫星任务内容；
  - 支持选择日期范围回放过去约二十年的全球影像与数据，把「时间」直接嵌入地球探索；
  - 强调观测时间与官方科学来源，数据与任务信息具有明确上下文。
- **值得借鉴的交互**：
  - 地球作为可交互导航入口，而非装饰背景；
  - 时间范围选择驱动全球影像与数据变化的回放模式；
  - 指标选择与地球图层、解释内容联动。
- **可应用到 ATLAS 的模块**：
  - **ATLAS**：三维地球入口、自然指标图层、时间轴回放；
  - **CHRONICLE**：历史时间范围驱动地图变化的交互模型；
  - **数据可信度**：在界面明确展示观测时间与数据来源。

### 3.2 earth.nullschool.net（Global Map of Wind, Weather, and Ocean Conditions）

- **参考链接**：<https://earth.nullschool.net/>；数据说明：<https://earth.nullschool.net/about.html>
- **类型**：全球风场、天气与海洋状况可视化地图
- **设计亮点**：
  - 以粒子流线表达风场等流动现象，并支持在表层到高空气压层之间切换；
  - 将气温、降水、湿度、海温、洋流、海浪、气溶胶、极光等多种现象作为图层叠加；
  - 在 About 页面逐项标明数据来源（如 NOAA GFS、OSCAR、Copernicus、NASA FIRMS）及不同数据的更新频率；
  - 界面克制，视觉焦点集中在流场与地理上下文，而非装饰性面板。
- **值得借鉴的交互**：
  - 图层切换与时间/高度层选择共同更新同一地球画布；
  - 保持信息密度高但可读的图例、时间与数据来源提示；
  - 对「每 3 小时 / 每日 / 每 30 分钟更新」等不同新鲜度如实展示。
- **可应用到 ATLAS 的模块**：
  - **ATLAS**：风场/气温/降水/洋流图层、数据来源与更新时间标识；
  - **图层系统**：统一图层控制、图例与性能策略；
  - **数据合规**：在 UI 和数据文档中记录来源与许可。

### 3.3 Awwwards Case Study：In the footsteps of Battuta（makemepulse）

- **参考链接**：<https://www.awwwards.com/case-study-in-the-footsteps-of-battuta-by-makemepulse.html>
- **类型**：历史文化探索与路线叙事网站
- **设计亮点**：
  - 以地图作为整段旅程的入口，用路线串联历史人物伊本·白图泰的跨地域叙事；
  - 将内容拆成可自由组合的模块，由 API 数据驱动页面，兼顾内容量与体验感；
  - 以自研 WebGL 微框架（nanogl）绘制路线与地图，并保留 SVG 处理鼠标交互；
  - 历史/纪实摄影与数字地图共同构建「过去与现在」的对话。
- **值得借鉴的交互**：
  - 地图路线与内容章节双向联动；
  - 编辑式内容块自由编排而非千篇一律的卡片列表；
  - WebGL 负责视觉叙事，常规 DOM/SVG 负责可访问交互与内容。
- **可应用到 ATLAS 的模块**：
  - **CHRONICLE**：历史人物路线、地理关联与章节叙事；
  - **ROAM**：城市漫游路线的叙事化呈现；
  - **ATLAS**：地图作为探索入口的内容编排方式。

### 3.4 Awwwards：Heidelberg CCUS（Ashfall Studio）

- **参考链接**：<https://www.awwwards.com/heidelberg-ccus.html>
- **类型**：气候技术主题沉浸式数字体验
- **设计亮点**：
  - 用交互式 WebGL 地球展示全球 CCUS 项目分布，让抽象技术议题与具体地点产生联系；
  - 29 篇专题文章被组织为 6 个探索区域，并用粒子场与 360° 模块建立空间感；
  - 粒子层根据相机位置调整模糊与细节层次，为深度和可读性服务；
  - 通过预烘焙相机路径和循环相机运动优化体验与性能。
- **值得借鉴的交互**：
  - 「地球总览 → 项目地点 → 深度内容」的探索路径；
  - 相机路径服务于叙事节奏，同时通过预计算降低运行时负担；
  - 结合项目地点的沉浸式 360° 内容模块。
- **可应用到 ATLAS 的模块**：
  - **ATLAS**：全球议题/事件在地球上的分布与专题入口；
  - **MUSEUM**：专题展览与 360° 空间内容；
  - **性能策略**：镜头轨迹预设、按需加载与分层细节。

### 3.5 Deep Beauty — KIKO Milano（AQuest，Communication Arts Webpicks）

- **参考链接**：<https://www.commarts.com/webpicks/deep-beauty>
- **类型**：实体艺术展的数字延伸 / 沉浸式文化展览网站
- **设计亮点**：
  - 将米兰 Mudec Photo 的实体展览延伸为可在线探索的六间主题展厅、60 余件摄影与装置内容；
  - 实体展览观众可通过二维码进入数字展览并解锁语音导览与扩展内容，连接现场与线上；
  - UI 保持极简，把视觉焦点让给艺术作品；
  - 将印刷主视觉的笔触图形转化为跟随光标的数字交互元素，形成跨媒介连续性；
  - 在 3D 展厅中兼顾作品渲染质量、桌面与移动端可访问性及易导航性。
- **值得借鉴的交互**：
  - 展厅空间结构清晰，同时为作品提供可读的文字/导览入口；
  - 品牌图形母题贯穿首页到展厅，而非孤立装饰；
  - 实体地点与数字展览之间的二维码/地点关联。
- **可应用到 ATLAS 的模块**：
  - **MUSEUM**：数字展厅空间、语音/文字导览、实体场馆与线上展览联动；
  - **ROAM**：真实场馆位置与数字内容入口；
  - **视觉系统**：极简 UI 与作品优先的策展原则。

### 3.6 Likova（Vide Infra，Awwwards / CSS Design Awards 获奖案例）

- **参考链接**：<https://videinfra.com/work/likova>
- **类型**：建筑/商业空间数字展示
- **设计亮点**：
  - 使用三个职责不同的 WebGL 场景：可旋转的建筑三维模型、可漫游的场地规划、地点与周边信息；
  - 旋转建筑模型时逐步浮现建筑与规格信息，把「观看」变成主动探索；
  - 将场地平面图做成可移动探索的 3D 环境，而不是静态图；
  - 信息按访客自己的节奏出现，兼顾移动端地图与内容。
- **值得借鉴的交互**：
  - 3D 模型旋转/缩放的视角变化与信息展示联动；
  - 交互式场地规划作为地点探索入口；
  - 不同 WebGL 场景各自承担单一明确任务，避免一个场景塞满所有功能。
- **可应用到 ATLAS 的模块**：
  - **ROAM**：建筑详情、场地/街区交互式展示；
  - **NEXUS（未来）**：建筑三维空间与内部探索；
  - **MUSEUM**：真实场馆建筑与展览空间入口。

### 3.7 iyO — Selling the World's First Audio Computer（Awwwards Case Study）

- **参考链接**：<https://www.awwwards.com/iyo-case-study-selling-the-worlds-first-audio-computer.html>
- **类型**：产品叙事与 3D 交互案例
- **设计亮点**：
  - 将网站组织为「感受 → 理解 → 体验」三段式旅程，而不是平铺功能清单；
  - 滚动驱动 3D 爆炸视图，硬件沿 Z 轴分离，悬停组件时组件前移并出现热点说明；
  - WebGL 不是装饰，而是把陌生技术产品变得可感知的主要叙事方式。
- **值得借鉴的交互**：
  - 滚动驱动的分层揭示与热点标注；
  - 结构复杂对象按「观众需要理解的主要部件」简化，而不是堆满 CAD 细节。
- **可应用到 ATLAS 的模块**：
  - **MUSEUM**：展品/展览的空间化叙事与热点说明；
  - **ATLAS / ROAM**：从宏观到局部的分层揭示节奏；
  - **CHRONICLE**：沿时间轴展开的叙事结构。

### 3.8 Noomo Labs — The Jellyfish（Noomo Agency）

- **参考链接**：<https://noomoagency.com/work/noomo-labs-the-jellyfish>
- **类型**：可定制 3D 体验网站（Awwwards SOTD、CSS Design Award WOTD、FWA Of The Day）
- **设计亮点**：
  - 以可定制的 3D 玻璃水母为核心视觉对象，用户可调整颜色、纹理、不透明度与反射率；
  - 滚动动画将玻璃球破碎、释放水母并引导浏览后续项目，碎片在站点中持续存在，形成连续空间记忆；
  - 个性化参数让用户从「观看者」变成「参与者」。
- **值得借鉴的交互**：
  - 3D 材质参数调整与用户参与；
  - 跨区块保留空间线索，形成连续场景而非割裂页面。
- **可应用到 ATLAS 的模块**：
  - **MUSEUM**：展厅视觉主题、用户数字展馆个性化；
  - **Liquid Glass**：玻璃材质层次与动态光感研究；
  - **用户创作**：展馆主题可配置而非固定模板。

### 3.9 Shopify Live Globe 2025（Awwwards SOTD，2026-01-19）

- **参考链接**：<https://www.awwwards.com/sites/shopify-live-globe-2025>
- **类型**：实时数据可视化 + 互动 3D 场景
- **设计亮点**：
  - 以交互式 3D 场景呈现实时销售数据，并组合实时销售可视化、点阵显示 Shader 与可玩的弹珠交互；
  - 将「实时地球」扩展为可探索的场景，而非仅展示一个旋转球体。
- **值得借鉴的交互**：
  - 实时数据与可交互空间结合，数据变化成为场景事件；
  - 在强视觉主场景外，用清晰的数据读数承担信息传达。
- **可应用到 ATLAS 的模块**：
  - **ATLAS**：实时数据驱动地球/场景反馈；
  - **活动与专题**：限时主题策展或数据故事。

---

## 4. 对 ATLAS 视觉与交互设计的阶段性结论（供 Task 1.2 / 2.1 继续验证）

1. **主场景必须是「可操作的内容入口」**：NASA Eyes、earth.nullschool、Heidelberg CCUS 都把地球作为导航与数据理解界面；ATLAS 必须保证事件/区域/城市可从地球直接进入详情。
2. **时间维度要成为可见的交互控件**：NASA 的日期范围回放与 iyO 的滚动分层说明，时间/进度控制应直接驱动画面和内容，而非隐藏筛选器。
3. **展馆的核心是「作品优先 + 空间叙事」**：Deep Beauty 的极简 UI 与展厅结构、iyO 的热点说明、Noomo 的材质个性化，可组合成 MUSEUM 的策展语言；但必须为每个 3D 场景保留可读文本与可访问导航。
4. **WebGL 与 DOM 分工**：Battuta 与 Khaby Lame 案例都显示，将 3D 视觉层与常规 HTML/SVG 内容/交互分离，更利于响应式、可访问性与内容维护；ATLAS 不应用 WebGL 重写所有文字与表单。
5. **性能策略应从设计阶段内置**：预烘焙镜头路径（Heidelberg CCUS）、分层细节、按需加载、视口外暂停，以及地图/展馆按需加载，都应进入 Task 2.7 / 2.8 / 9.5 的验收；Task 2.7 已以三档画质、16 帧预算降档、离屏/隐藏暂停与无 WebGL 2 静态 fallback 落实，见 [`ATLAS_GLOBE_PROTOTYPE.md`](../design/ATLAS_GLOBE_PROTOTYPE.md)；Task 2.8 以空间入口懒加载、四类能力阻断零 3D chunk、三档画质与 context lost 降级落实，见 [`MUSEUM_IMMERSIVE_PROTOTYPE.md`](../design/MUSEUM_IMMERSIVE_PROTOTYPE.md)。
6. **数据新鲜度与来源是界面的一部分**：earth.nullschool 明确列出不同数据的更新周期，NASA 强调观测日期；ATLAS 的实时/延迟/历史/Demo 标识必须成为设计系统组件，而不是页脚小字。

---

## 5. 后续研究补全清单（Task 1.2 / 1.5 / 1.7）

- [ ] 为每个入选案例补充可核验的截图/录屏来源、访问日期与许可说明（不把未授权截图打包进仓库）；
- [ ] 研究 Awwwards 与 CSS Design Awards 更多「文化/博物馆/地图/数据叙事」分类案例，建立可筛选视觉参考库；
- [ ] 核实 JDK 25、Spring Boot 4.x/3.5.x、React 19、React Three Fiber 9、MapLibre GL JS 等版本兼容矩阵；
- [ ] 核实自然数据、地理数据、历史资料、真实场馆、影视元数据与图片资源的具体许可、署名、配额与国内访问条件；**2026-12-22 Task 1.5 已形成首轮结论与注册表（待用户验收）**，国内网络可达性仍需部署前实测；
- [ ] 所有最终架构决策形成 `docs/decisions/` 下的 ADR 文档。

---

## 6. Task 1.5 外部数据来源与版权合规研究入口

> 完整结论、条款评估、配额/缓存策略、分模块合规结论与验收对照见 [`DATA_SOURCES_AND_COMPLIANCE.md`](DATA_SOURCES_AND_COMPLIANCE.md)；结构化来源注册表见 [`data-source-registry.csv`](data-source-registry.csv)（24 个来源 × 21 字段）。

| 类别 | 入口 | 用途 |
| --- | --- | --- |
| 总纲 | [`DATA_SOURCES_AND_COMPLIANCE.md`](DATA_SOURCES_AND_COMPLIANCE.md) | 研究结论、分模块合规要求、密钥/缓存/占位策略与后续任务清单 |
| 注册表 | [`data-source-registry.csv`](data-source-registry.csv) | 机器可读来源清单、许可/署名/配额/缓存/决策 |
| 地球与自然数据 | <https://eonet.gsfc.nasa.gov/docs/v3>；<https://earthquake.usgs.gov/fdsnws/event/1/>；<https://nasa-gibs.github.io/gibs-api-docs/>；<https://www.naturalearthdata.com/about/terms-of-use/> | EONET、USGS、NASA GIBS、Natural Earth 官方文档与条款 |
| 气象 | <https://open-meteo.com/en/terms>；<https://open-meteo.com/en/license>；<https://open-meteo.com/en/pricing> | Open-Meteo 非商业限制、CC BY 4.0 与配额 |
| 地图与路线 | <https://openfreemap.org/tos/>；<https://www.openstreetmap.org/copyright>；<https://operations.osmfoundation.org/policies/nominatim/>；<https://github.com/Project-OSRM/osrm-backend/wiki/Demo-server> | OpenFreeMap、OSM ODbL、Nominatim 与 OSRM Demo 政策 |
| 博物馆开放馆藏 | <https://www.metmuseum.org/about-the-met/policies-and-documents/open-access>；<https://api.artic.edu/docs/>；<https://www.si.edu/openaccess>；<https://www.clevelandart.org/open-access>；<https://pro.europeana.eu/page/apis> | Met、AIC、Smithsonian、Cleveland、Europeana 的开放/条款入口 |
| 影视条款 | <https://www.themoviedb.org/documentation/api/terms-of-use> | TMDB 拒绝接入依据 |
| 历史与知识 | <https://www.wikidata.org/wiki/Wikidata:Licensing>；<https://www.mediawiki.org/wiki/API:Etiquette>；<https://www.loc.gov/legal/>；<https://whc.unesco.org/en/terms-and-conditions/> | Wikidata、MediaWiki、Library of Congress、UNESCO 参考入口 |

---

## 7. Task 2.7 三维地球原型新增技术参考与资产登记

| 资源 | 链接 / 位置 | 许可与用途 |
| --- | --- | --- |
| MapLibre GL JS 6.23.1 | <https://www.npmjs.com/package/maplibre-gl/v/6.23.1>；<https://maplibre.org/maplibre-gl-js/docs/> | BSD-3-Clause；Task 2.7 ATLAS 首页 `globe` 投影、相机与图层 API，动态块懒加载并显式绑定 worker |
| MapLibre Style Spec（v8 / globe / sky） | <https://maplibre.org/maplibre-style-spec/> | 样式、`projection: globe`、`sky` 与图层规范参考 |
| Natural Earth 1:110m Land | <https://www.naturalearthdata.com/about/terms-of-use/>；<https://github.com/nvkelso/natural-earth-vector/blob/master/geojson/ne_110m_land.geojson> | Public Domain；本地保存为 `frontend/src/assets/atlas/natural-earth-land-110m.json`（138,160 B / 127 features），仅作离线陆地轮廓基线，登记见 `frontend/src/assets/atlas/README.md` |

> Task 2.7 原型不请求外部瓦片、字体或第三方脚本，不把 Natural Earth 陆地轮廓解释为业务事件或实时地理数据；实际瓦片与外部数据接入仍留待 Task 3.3 / 阶段四，并须同步署名、许可与降级测试。

---

## 8. Task 2.8 MUSEUM 沉浸式展馆原型新增技术参考与资产登记

| 资源 | 链接 / 位置 | 许可与用途 |
| --- | --- | --- |
| Three.js 0.188.0 | <https://www.npmjs.com/package/three/v/0.188.0>；<https://threejs.org/docs/> | MIT；Task 2.8 仅用于 M07 按需空间展厅的场景、相机、灯光与 CanvasTexture，由 `VirtualHall3D` 动态导入 |
| React Three Fiber 9.8.2 | <https://www.npmjs.com/package/@react-three/fiber/v/9.8.2>；<https://r3f.docs.pmnd.rs/getting-started/introduction> | MIT；React 19 对应的 R3F 9 渲染桥，仅用于 `VirtualHall3D`；`@types/three` 0.188.0 为开发期类型 |
| MDN WebGL / Page Visibility / CanvasTexture 参考 | <https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API>；<https://developer.mozilla.org/en-US/docs/Web/API/Page_Visibility_API>；<https://threejs.org/docs/#api/en/textures/CanvasTexture> | WebGL2 能力检测、`webglcontextlost`、页面隐藏暂停与 2D Canvas 生成展品纹理的实现依据；不引入外部图片 |
| 原创结构样张图版 | `frontend/src/features/museum/prototype/MuseumArtPlate.tsx`、`museumPrototypeData.ts`、`museumArtTexture.ts` | 本仓库原创 SVG / CanvasTexture 结构样张（M04 R-01…R-06 与 M07 潮线/盐霜/沉积页/回声井/退潮之后），不代表真实馆藏、场馆、创作者或用户上传；不随任务引入第三方图片或字体 |

> Task 2.8 原型不请求任何外部图片、字体、模型或网络资源；空间展厅的墙面、画框与灯光色运行时读取 `tokens.css`（`--museum-stage-*`），作品纹理由 2D Canvas 在本地生成。真实场馆/馆藏/用户上传与权利记录仍留待 Task 6.1 及后续模块任务，接入时必须保留结构样张披露、空态与来源/许可字段。

> 注意：本文件及注册表仅作为研究记录，不代表已取得任何数据、图片或影视素材授权；所有外部接入必须在对应模块任务中重新核对官方条款并完成 `SourceRecord`/`RightsRecord`。

---

*本文档随研究进展持续更新；所有链接访问与信息核对日期：2026-12-23。*
