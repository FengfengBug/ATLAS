# 参考案例卡片：文明、历史与地点叙事（C01–C03）

> 所属库：`docs/design/VISUAL_REFERENCE_LIBRARY.md`  
> 分类：文明、历史与地点叙事  
> 核对日期：2026-12-22  
> 版权说明：仅记录公开链接、文字研究与设计分析；不包含第三方截图/视频/模型，不构成素材授权。

---

## C01｜The Museum of the World（大英博物馆 × Google Arts & Culture）

| 字段 | 内容 |
| --- | --- |
| 名称 | The Museum of the World |
| 机构 / 创作者 | The British Museum × Google Cultural Institute / Google Arts & Culture；数字制作：Weir+Wong（据 Internet Archaeology 评审） |
| 类型 | 互动式世界历史时间轴 / 数字馆藏体验 |
| 主要链接 | <https://britishmuseum.withgoogle.com/> |
| 补充来源 | Internet Archaeology 44（2017）学术评审：<https://www.intarch.ac.uk/journal/issue44/13/index.html>；大英博物馆 Google Arts & Culture 页面：<https://britishmuseum.withgoogle.com/settings> |
| 研究优先级 | **P0**（信息架构与关系模型参考；不照搬其老旧视觉/技术实现） |
| ATLAS 模块 | `CHRONICLE`、`MUSEUM-Real`、`ATLAS`（历史地图联动） |
| 关键词 | 时间轴、五大洲轨道、主题筛选、藏品圆点、关联线、音频导览、地图关联 |

### 设计亮点

- 把大英博物馆馆藏组织为「时间 × 地理 × 主题」的交互时间轴：横向时间跨度约从两百万年前到今天；
- 据 Internet Archaeology 评审，主界面用 5 条彩色地理轨道区分 Africa、Americas、Asia、Europe、Oceania，每个圆点代表一件藏品；
- 右侧提供 5 个预设主题：Art and Design、Living and Dying、Power and Identity、Religion and Belief、Trade and Conflict；
- 悬停/选择藏品点时显示关联线，把同一主题或相关对象连接起来，帮助用户理解「同一时间世界其他地方发生了什么」；
- 对象详情包含图片、文字说明、馆员音频、关联地点地图与相关藏品链接。

### 值得借鉴的交互

1. **时间 × 地理 × 主题三轴过滤**：同一批内容可按不同维度重组，而不是三套独立列表；
2. **对象点 + 关联线**：在时间/空间画布上直接显示关系，提升横向比较能力；
3. **策展人音频 + 地点 + 相关对象**：一个对象详情聚合多种理解路径；
4. **时代跳转菜单**：允许用户快速跳到重要历史时期，而不必沿时间轴拖动很久。

### 可迁移到 ATLAS 的原则

- 对应模式：`P01`、`P02`、`P03`、`P04`、`P05`、`P09`。
- CHRONICLE 的核心模型应是「事件/人物/文明/地点 × 时间范围」，而不是百科词条列表；
- 历史地图与时间轴应共享选中状态：选中事件时高亮地理范围，拖动时间轴时更新事件与文明；
- 主题/文明筛选可用分层图例与颜色编码，但必须同时提供文字与形状区分，确保色盲可辨；
- 对「关联关系」需提供文字解释与来源，不能只画一条无线索的线。

### 风险与限制

- 该体验较早（评审发表于 2017 年），技术实现与移动端/无障碍表现不代表现代标准，不应照搬其旧版视觉与旧式交互；
- 评审也指出其主题划分由观众自行推断，缺少足够的叙事引导与设计局限说明；
- 历史分期、文明边界与藏品归属可能涉及争议，ATLAS 接入真实历史资料时必须记录来源与解释框架；
- 当前链接是否持续维护、是否仍可完整体验，需在后续设计前再次核验。

### 证据链接

- 官方体验：<https://britishmuseum.withgoogle.com/>
- 学术评审（含界面结构、主题与限制分析）：<https://www.intarch.ac.uk/journal/issue44/13/index.html>

---

## C02｜Persepolis Reimagined（盖蒂博物馆 × Media.Monks）

| 字段 | 内容 |
| --- | --- |
| 名称 | Persepolis Reimagined |
| 机构 / 创作者 | J. Paul Getty Museum（盖蒂博物馆）× Media.Monks |
| 类型 | 历史遗址 WebGL 沉浸式重建 / 线上展览延伸 |
| 主要链接 | <https://persepolis.getty.edu/>（支持中文界面：`?locale=zh_Hans`） |
| 补充来源 | Communication Arts Webpick：<https://www.commarts.com/webpicks/persepolis-reimagined>；制作方页面：<https://www.katiepenna.com/getty-villa-persepolis>；WebGL 技术观察：<https://www.webgpu.com/showcase/persepolis-reimagined/> |
| 背景 | 作为 Getty Villa 展览「Persia: Ancient Iran and the Classical World」的线上延伸（2022） |
| 研究优先级 | **P0** |
| ATLAS 模块 | `CHRONICLE`、`MUSEUM-Real`、`ROAM`、`Global`（历史重建标识） |
| 关键词 | 古代城市重建、第一人称/空间漫游、铭文音频、展品语境化、LOD、实例化 |

### 设计亮点

- 以实时 WebGL 重建约 2500 年前处于鼎盛时期的波斯波利斯：宫殿、雕像、隐密花园与广场，让用户「走进」历史场所；
- 与 Getty 策展人、UCLA 历史学者合作校准历史细节（颜料、雪松屋顶材质等）；
- 将声音、光线、空间与历史内容结合：用户可以听城墙上铭文的朗读录音、阅读波斯帝国文化文章、查看 Getty Villa 展览实物在建筑空间中的语境；
- 以「Reimagined」明确这是历史想象重建，而非宣称绝对复原；
- 技术上采用 instancing、frustum culling、LOD 等优化城市级场景，并用「渲染视频 → WebGL 场景」的无缝过渡减弱加载割裂感。

### 值得借鉴的交互

1. **历史空间作为叙事容器**：用户先进入古城，再从建筑/宫殿/浮雕进入文字、音频与展品；
2. **多模态导览**：空间漫游 + 铭文音频 + 深度文章 + 实物展品关联；
3. **历史语境化**：把博物馆展品放回原建筑/空间，帮助理解其用途与尺度；
4. **加载过渡叙事化**：用预渲染视频衔接到实时 3D，避免白屏等待；
5. **明确的历史重建标签**：在入口与说明中持续传达「重建/再想象」属性。

### 可迁移到 ATLAS 的原则

- 对应模式：`P01`、`P03`、`P04`、`P05`、`P08`、`P10`。
- CHRONICLE 可选择 1–2 个历史时期/文明做「可进入的历史场景」，而不是一开始重建全球；
- 历史场景中的热点只展示最关键信息，详细内容放在 DOM 面板，并标注来源与学术说明；
- 建筑/遗址场景可使用 LOD、实例化、贴图压缩与加载过渡，性能档位写入验收标准；
- ROAM 的真实场馆与历史地点可关联到此类历史空间入口，但需区分「现代场馆」与「历史重建」。

### 风险与限制

- 高保真历史重建成本高、制作周期长，ATLAS 初期不应承诺全站点级 3D 重建；
- 历史重建带有解释与想象成分，必须清楚标注依据、年代与不确定性；
- 音效/自动播放受浏览器限制，必须首次交互后启用并提供静音开关；
- 图片、模型、铭文翻译与研究文本的版权/许可须单独核实，不能因是博物馆项目就默认可复制。

### 证据链接

- 官方体验：<https://persepolis.getty.edu/>
- Communication Arts 案例说明：<https://www.commarts.com/webpicks/persepolis-reimagined>
- 制作与技术说明：<https://www.webgpu.com/showcase/persepolis-reimagined/>

---

## C03｜In the footsteps of Battuta（makemepulse × Al Safar Foundation）

| 字段 | 内容 |
| --- | --- |
| 名称 | In the footsteps of Battuta（跟随伊本·白图泰的足迹） |
| 机构 / 创作者 | makemepulse × Alsafar Foundation（Al Safar Foundation）；摄影：Yan Bighetti de Flogny；据 Awwwards 案例介绍，项目获 UNESCO 赞助并与 National Geographic 合作 |
| 类型 | 历史文化探索 / 地图路线叙事网站 |
| 主要链接 | <https://www.awwwards.com/case-study-in-the-footsteps-of-battuta-by-makemepulse.html> |
| 研究优先级 | **P1** |
| ATLAS 模块 | `CHRONICLE`、`ROAM`、`MUSEUM-Real`（图文/摄影内容块） |
| 关键词 | 地图入口、历史路线、WebGL + SVG、模块化内容、纪实摄影、章节叙事 |

### 设计亮点

- 以 14 世纪旅行家伊本·白图泰的跨地域旅程为主题，把地图作为整个体验的入口与路线骨架；
- 地图采用「海盗藏宝图」式手绘视觉，路线与地理边界由 Illustrator 设计并经 SVG 转为 WebGL 线数据，同时保留 SVG 处理悬停与点击命中；
- 内容组织为可自由组合的模块（通过 API 从 CMS 获取数据，前端用 Vue 组装），兼顾大量纪实摄影、历史叙事与体验感；
- 摄影师团队在三年间走访 36 个国家，以当代影像与 14 世纪历史形成「过去与现在」的对话；
- 地图路线与章节内容联动，形成可探索的跨国文化旅程。

### 值得借鉴的交互

1. **地图路线作为章节导航**：路线上的地点与内容章节双向对应；
2. **WebGL 负责视觉叙事，SVG/DOM 负责命中与内容**：降低交互复杂度并提升可访问性；
3. **模块化编辑内容**：文字、摄影、地图节点、引文可自由编排，避免统一卡片列表；
4. **路线进度感**：用户始终知道自己在旅程的哪个位置、下一站是什么。

### 可迁移到 ATLAS 的原则

- 对应模式：`P01`、`P03`、`P04`、`P06`、`P08`、`P09`。
- CHRONICLE 可用「人物/文明路线」组织跨地域专题，例如丝绸之路、航海探索、迁徙与贸易；
- ROAM 的城市漫游路线可借鉴「路线 + 章节内容 + 影像」的叙事结构，同时保留可编辑列表视图；
- 地图线条与地理轮廓可由设计资产生成，但必须保留文字版路线与键盘可操作节点。

### 风险与限制

- 该案例为 2020 年发布，技术栈（WordPress + Rails + Vue + 自研 WebGL 微框架）不宜直接照搬到 ATLAS；
- 历史人物路线涉及历史解释与地域边界，必须明确来源与叙事立场；
- 纪实摄影版权归原摄影师/机构，ATLAS 只能参考编排方法，不能复用影像；
- 强视觉地图需保证色盲可辨与低带宽加载回退。

### 证据链接

- Awwwards 案例研究：<https://www.awwwards.com/case-study-in-the-footsteps-of-battuta-by-makemepulse.html>

---

## 分类小结

| 结论 | 说明 |
| --- | --- |
| 三轴模型 | 时间 × 地理 × 主题/文明是 CHRONICLE 的基础信息架构（C01） |
| 空间叙事 | 历史场景/路线可以成为内容的容器，但必须有来源、解释与返回路径（C02、C03） |
| 关系可视化 | 关联线、路线节点与章节必须双向联动，并提供文字解释（C01、C03） |
| 重建透明 | 历史想象重建必须明确标注，不把推测伪装成事实（C02） |
| 模块化内容 | 编辑式内容块与地图/场景解耦，便于维护、翻译与无障碍降级（C03） |