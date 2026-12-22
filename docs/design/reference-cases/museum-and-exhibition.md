# 参考案例卡片：博物馆与沉浸式展览（M01–M05）

> 所属库：`docs/design/VISUAL_REFERENCE_LIBRARY.md`  
> 分类：博物馆与沉浸式展览  
> 核对日期：2026-12-22  
> 版权说明：仅记录公开链接、文字研究与设计分析；不包含第三方截图/视频/模型，不构成素材授权。

---

## M01｜UNESCO Virtual Museum of Stolen Cultural Objects

| 字段 | 内容 |
| --- | --- |
| 名称 | Virtual Museum of Stolen Cultural Objects（被盗文化财产虚拟博物馆） |
| 机构 / 创作者 | UNESCO × DDB Paris × makemepulse；空间概念受建筑师 Francis Kéré（2022 普利兹克奖得主）的猴面包树理念启发 |
| 类型 | 国际文化机构虚拟博物馆 / 沉浸式公益教育平台 |
| 主要链接 | <https://museum.unesco.org/>（被盗物件展区：`/stolen-objects`） |
| 补充来源 | UNESCO 官方项目页：<https://www.unesco.org/en/culture-and-digital-technologies/virtual-museum>；Awwwards 案例研究：<https://www.awwwards.com/unesco-virtual-museum-of-stolen-cultural-objects.html>；发布信息：<https://www.adsofbrands.net/en/news/unesco-launches-the-first-virtual-museum-of-stolen-cultural-objects-with-ddb-paris-and-makemepulse/8682> |
| 奖项 / 日期 | 于 MONDIACULT 2025（巴塞罗那）正式亮相；Awwwards Site of the Day + Developer Award（2026-01-14，据 makemepulse Awwwards 作品列表）；CSS Winner 2025 年 12 月月度奖（据 CSS Winner 列表） |
| 研究优先级 | **P0** |
| ATLAS 模块 | `MUSEUM-Real`、`MUSEUM-Virtual`、`CHRONICLE`、`Global`（来源/重建标识） |
| 关键词 | 生成式建筑、猴面包树、流式加载、LOD、AI + 手工重建、透明披露、归还室、用户自策展 |

### 设计亮点

- 目标不是复刻传统博物馆，而是「让缺席可见」：每件被盗文物都是社区文化记忆的缺失片段；
- 以 Francis Kéré 的猴面包树为空间概念，生成式结构随访客滚动不断生长、分叉出新的视角与展廊，没有固定展厅；
- 采用类似社交信息流的连续滚动探索，把「发现」做成持续的空间漫游；
- 面对只有低质量照片的文物，采用「AI 生成基础网格 + 3D 艺术家手工重建/修正材质」的混合流程，并**并排展示原始参考照片**，在对象页面承认重建的碎片性；
- 当文物被追回并归还时，故事会移入专门的「Return and Restitution Room（归还与返还室）」——博物馆的目标是让被盗展区逐渐「清空」；
- 性能上按滚动位置渐进流式加载/实例化展廊与 3D 对象，对远处元素卸载或简化（LOD）。

### 值得借鉴的交互

1. **空间连续探索**：滚动触发场景生长与分支，而不是在固定展厅间生硬跳转；
2. **原始证据与重建并置**：每件重建对象都能看到来源照片与说明，强化可信度；
3. **叙事性空间结构**：建筑隐喻（猴面包树/根系）直接对应主题（文化财产是社区之根）；
4. **动态馆藏**：展品会因真实世界事件（归还）而移动，赋予产品「活着」的意义；
5. **用户参与**：公开资料提到用户可以创建和分享自己的物件画廊，扩大传播与追索线索。

### 可迁移到 ATLAS 的原则

- 对应模式：`P03`、`P04`、`P05`、`P08`、`P09`、`P10`。
- 虚拟展馆可以拥有生成式/程序化空间主题，但应提供「目录/搜索/当前位置」防止无限滚动迷失；
- 真实场馆与用户虚拟展馆必须使用不同的来源标识与说明模板；
- 数字展品若为重建/示意/占位内容，详情区需固定显示「来源/重建说明/版权状态」；
- LOD、流式加载与远处卸载应写入 MUSEUM 原型验收。

### 风险与限制

- 制作周期长、团队规模大、成本高，ATLAS 只能借鉴其架构思想与小范围实现，不应在 MVP 承诺同等规模生成式 3D 博物馆；
- 无限滚动导航对寻找特定展品、键盘用户与低带宽用户不友好，ATLAS 必须补充搜索、目录、面包屑与跳过动画路径；
- AI 重建涉及文物真实性与伦理，ATLAS 不应把 AI 生成/重建内容当作真实记录；若未来使用，必须显式标识并附来源；
- 所有名称、标识、叙事与模型素材版权归 UNESCO/创作方所有，本库不提供再分发授权。

### 证据链接

- UNESCO 官方说明：<https://www.unesco.org/en/culture-and-digital-technologies/virtual-museum>
- Awwwards 案例研究：<https://www.awwwards.com/unesco-virtual-museum-of-stolen-cultural-objects.html>
- 发布与策展说明：<https://www.adsofbrands.net/en/news/unesco-launches-the-first-virtual-museum-of-stolen-cultural-objects-with-ddb-paris-and-makemepulse/8682>
- 官方体验：<https://museum.unesco.org/>

---

## M02｜Deep Beauty — KIKO Milano

| 字段 | 内容 |
| --- | --- |
| 名称 | Deep Beauty — KIKO Milano |
| 机构 / 创作者 | KIKO Milano；创意：Ogilvy Italia；数字体验：AQuest；实体展览：米兰 Mudec Photo |
| 类型 | 实体艺术展的数字延伸 / 3D 沉浸式文化展览 |
| 主要链接 / 证据 | Communication Arts Webpicks：<https://www.commarts.com/webpicks/deep-beauty> |
| 研究优先级 | **P1** |
| ATLAS 模块 | `MUSEUM-Real`、`ROAM`、`Global`（品牌母题与光标反馈） |
| 关键词 | 六间主题展厅、60+ 摄影与装置、二维码连接现场、极简 UI、笔触光标、移动端可访问 3D |

### 设计亮点

- 将米兰 Mudec Photo 的实体展览「Deep Beauty」延伸为线上 3D 空间，围绕「美的演变」提供六间主题展厅与 60 余件摄影及装置内容；
- 实体展观众可扫描二维码进入数字体验，解锁语音导览与扩展内容，把现场与线上自然连接；
- 数字空间采用与实体展不同但呼应的梦境式、洁净氛围，UI 极度克制，让摄影与艺术作品成为绝对主角；
- 把展览印刷主视觉中的「笔触」元素转化为跟随光标的数字笔触，从首页贯穿至展厅，建立跨媒介连续性；
- 在 3D 展厅中同时兼顾作品渲染质量、桌面与移动端可访问性，以及易导航性。

### 值得借鉴的交互

1. **实体地点 ↔ 数字展览二维码入口**：ROAM 场馆页/现场物料可连接到 MUSEUM 展览；
2. **主视觉母题贯穿交互**：将展览的品牌图形转成克制的光标/转场反馈，而不是独立装饰；
3. **极简 UI + 语音/文字导览**：3D 空间内提供清晰导览，不用复杂面板遮挡作品；
4. **多端可访问的展厅**：移动端不是缩减版「只能看不能走」，而是可导航的完整体验。

### 可迁移到 ATLAS 的原则

- 对应模式：`P03`、`P04`、`P06`、`P07`、`P09`、`P10`。
- 真实场馆详情页应提供「实体位置 + 线上展览 + 导览」三合一入口，场馆信息与数字内容分开标注来源；
- 每个展览可有独立视觉母题，但应服从 MUSEUM 的全局导航、玻璃控件与可读性规则；
- 音频导览与扩展内容需提供文字稿，避免成为唯一信息载体。

### 风险与限制

- 该案例为品牌文化项目，作品与摄影版权归艺术家/品牌方所有，ATLAS 只能借鉴策展与交互结构；
- 3D 展厅的「艺术氛围」可能降低信息检索效率，ATLAS 的展览页仍需保留常规标题、简介、作品列表与来源信息；
- 移动端 3D 性能、WebGL 兼容与无障碍需按 ATLAS 标准另行验证。

### 证据链接

- Communication Arts Webpick：<https://www.commarts.com/webpicks/deep-beauty>

---

## M03｜Monet 100（100 Years Without Monet）

| 字段 | 内容 |
| --- | --- |
| 名称 | Monet 100 / 100 Years Without Monet |
| 机构 / 创作者 | Egor Galiy（übernatural）；作品于 Awwwards 署名 übernatural PRO |
| 类型 | 莫奈逝世百年纪念 3D 线上展馆 / 滚动驱动空间叙事 |
| 主要链接 | <https://100yearsmonet.com/> |
| 补充来源 | Awwwards 列表与首页（SOTD 2026-12-06）；作者技术拆解：<https://dev.to/galiy/how-i-built-monet-100-walking-on-water-through-monets-paintings-with-blender-and-threejs-5b5g>；Three.js Forum 拆解：<https://discourse.threejs.org/t/monet-100-walk-on-water-through-monets-paintings-blender-lightmaps-three-js/98622>；技术摘要：<https://threejsresources.com/showcase/monet-100>；开源管线：<https://github.com/Egaliy/monet-100> |
| 研究优先级 | **P1**（技术与移动端降级的重要参考） |
| ATLAS 模块 | `MUSEUM-Real`、`MUSEUM-Virtual`、`Global`（滚动/点击阈值/降级） |
| 关键词 | 3D 展馆、滚动即镜头、Blender 烘焙、轻量 glTF、光标水波、点击阈值 6px、移动端降级、reduced-motion |

### 设计亮点

- 为莫奈逝世 100 周年（2026-12-05）而作：参观者从吉维尼故居的门进入，沿水面穿过七幅画作，最终抵达《睡莲》圆厅；
- 以「莫奈的白内障」作为核心视觉隐喻：穿过入口后画面逐渐浑浊泛黄，文字也随同一逻辑溶解，所有效果的动机来自主题而非装饰；
- 3D 场景由 Python 驱动 Blender 自动搭建、烘焙光照（lightmap）、导出单一 Meshopt 压缩 glTF，再由 Three.js 加载；
- 滚动进度通过 GSAP ScrollTrigger 映射为 `CatmullRomCurve3` 相机路径，镜头带缓动，不是生硬跳点；
- 水面使用 Reflector + 自定义 shader（动态法线波纹 + 光标脉冲涟漪），睡莲为程序化生成并会避开光标。

### 值得借鉴的交互

1. **滚动 = 镜头路径**：用有缓动的空间移动代替页面切换，适合展览序章/主题漫游；
2. **点击与拖拽阈值**：指针移动小于 6px 才判定为点击，避免拖动误触打开作品；点击画作后镜头飞近，`Escape` 返回；
3. **移动端效果分级**：手机端关闭 AO、景深、泛光，反射只渲染一次，设备像素比上限 2；
4. **尊重 `prefers-reduced-motion`**：为减少动态效果的用户提供降级；
5. **声音设计有礼**：Web Audio HRTF 声像随距离变化，且只在首次交互后启动，避免自动播放突袭；
6. **效果服务主题**：所有视觉/声音/交互选择都能用一句主题叙事解释。

### 可迁移到 ATLAS 的原则

- 对应模式：`P03`、`P04`、`P06`、`P08`、`P09`、`P10`、`P11`。
- 沉浸式展览序章可用滚动驱动镜头，但只作为「进入展览」的一段，不把全站内容锁进滚动动画；
- 点击/拖拽阈值、`Escape` 返回、焦点恢复应成为 ATLAS 所有 3D 交互的基线规范；
- 移动端与低性能设备明确关闭后处理、降低反射/阴影、限制 DPR；
- 主题化效果（如「光」「水」「雾」「纸张」）比通用粒子更能建立品牌辨识度。

### 风险与限制

- 滚动长路径对键盘用户、运动敏感用户不友好，必须提供跳过/文字目录/章节菜单；
- Blender 资产管线与美术工作量高，ATLAS 不宜在 MVP 阶段对大量展品采用同等制作；
- 画作、音乐、文献等素材涉及版权与公版状态差异，接入前须逐件核对；
- 声音体验需默认静音/首次交互后可选开启，并提供字幕/文字稿。

### 证据链接

- 官方体验：<https://100yearsmonet.com/>
- 作者技术拆解：<https://dev.to/galiy/how-i-built-monet-100-walking-on-water-through-monets-paintings-with-blender-and-threejs-5b5g>
- Three.js Forum 拆解：<https://discourse.threejs.org/t/monet-100-walk-on-water-through-monets-paintings-blender-lightmaps-three-js/98622>
- 项目管线：<https://github.com/Egaliy/monet-100>

---

## M04｜100 Lost Species

| 字段 | 内容 |
| --- | --- |
| 名称 | 100 Lost Species — A Journey Through Extinction |
| 机构 / 创作者 | Immersive Garden（巴黎）× 60FPS；空间声音：Mooders；AI 插画负责人：Nicolas Courjean（据公开案例说明） |
| 类型 | 数字化纪念 / 生态叙事体验 |
| 主要链接 | <https://www.100lostspecies.com/> |
| 补充来源 | Awwwards SOTD 页面（2025-10-20）：<https://www.awwwards.com/sites/100-lost-species>；案例观察：<https://roughworks.ca/blog/awwwards-2026-patterns/>；CSSDA 2026 年 7 月月度提名：<https://www.cssdesignawards.com/blog/website-of-the-month-2026-july/436/> |
| 研究优先级 | **P1** |
| ATLAS 模块 | `MUSEUM-Real`（自然/灭绝主题展览）、`CHRONICLE`、`Global`（长期时间叙事与克制排版） |
| 关键词 | 暖纸色 `#F3EED7`、大量留白、水彩感、100 秒计时、无限滚动、空间声音、纪念性克制 |

### 设计亮点

- 为 100 种已灭绝动物建立的数字纪念馆：Awwwards 描述为「在 100 秒内纪念 100 个消失的物种，随后网站自身也消失，以呼应它们的沉默」；
- 视觉语言与多数 WebGL 奖项站相反：暖纸色（`#F3EED7`）+ 黑色、大量留白、柔和的水彩/手绘质感，而非深色霓虹或高饱和 3D；
- 开场以互动轮播呈现 100 个物种的「缺席之前」，随后进入松散 3D 画廊，用户通过滚动与拖拽在物种卡片之间移动；
- 持续存在的全局计时器把「时间不可逆」做成单一而有力的编辑元素；
- 声音设计（Mooders）与滚动/场景切换配合，营造静默与停顿，而不是刺激；
- 技术上采用 HTML/CSS/JS + GSAP 与自定义滚动动画系统，保持相对轻量，并把移动端适配与受控资源流式加载作为硬性目标。

### 值得借鉴的交互

1. **克制的编辑设计**：用留白、单一强调元素与纸张色建立情绪，不依赖特效堆叠；
2. **全局时间指示器**：一个持续计时器就能承担叙事主题，ATLAS 可用于「历史时期/数据时刻/展览时长」提示；
3. **慢节奏探索**：滚动与拖拽结合，让用户愿意停下来看单个对象；
4. **声音作为氛围层**：可关闭、非信息唯一来源；
5. **资源流式加载**：图像/卡片按需加载，保持移动端可用。

### 可迁移到 ATLAS 的原则

- 对应模式：`P02`、`P03`、`P04`、`P06`、`P08`、`P10`。
- ATLAS 的「地球与自然」不只是仪表盘，也可以用专题策展讲述物种、气候与地貌变化；
- 暖纸色、低饱和与编辑排版可平衡 ATLAS 科技感，避免全站陷入深色；
- 适合借鉴「单一核心隐喻 + 少量强元素」，但**不要照搬网站消失/内容不可回看**的设定，ATLAS 必须保证内容可长期访问与可搜索；
- AI 辅助插画若用于纪念性内容，需要像该案例一样明确署名分工，不冒充真实影像。

### 风险与限制

- 「100 秒后消失」是艺术表达，不适合作为 ATLAS 信息产品的默认行为；可能造成可访问性、SEO 与回访问题；
- 该项目的插画为 AI 辅助 + 手工打磨，ATLAS 若涉及真实物种/历史图像，必须坚持真实来源优先、Demo/示意明确标识；
- 极简低对比与慢节奏可能降低信息获取效率，需在普通内容页与沉浸页面之间区分。

### 证据链接

- Awwwards SOTD 页面：<https://www.awwwards.com/sites/100-lost-species>
- 项目观察与技法总结：<https://roughworks.ca/blog/awwwards-2026-patterns/>
- CSSDA 2026 年 7 月月度提名：<https://www.cssdesignawards.com/blog/website-of-the-month-2026-july/436/>

---

## M05｜Noomo Labs — The Jellyfish

| 字段 | 内容 |
| --- | --- |
| 名称 | Noomo Labs — The Jellyfish Interactive Experience |
| 机构 / 创作者 | Noomo Agency |
| 类型 | 可定制 3D 体验 / 数字实验空间 |
| 主要链接 | <https://noomoagency.com/work/noomo-labs-the-jellyfish> |
| 奖项（页面自述） | Awwwards SOTD、CSS Design Award WOTD、FWA Of The Day |
| 研究优先级 | **P2**（材质与用户定制灵感；不作为信息产品主模板） |
| ATLAS 模块 | `MUSEUM-Virtual`（展厅视觉主题）、`Global`（Liquid Glass 材质研究） |
| 关键词 | 可定制 3D 水母、玻璃材质参数、滚动碎裂、空间连续性、参与感 |

### 设计亮点

- 以可定制的 3D 玻璃水母为核心对象，用户可调整其玻璃颜色、纹理、不透明度与反射率，从观看者变成参与者；
- 滚动动画中玻璃球破碎并释放水母，引导用户进入后续项目内容；
- 玻璃碎片在后续区块中持续出现，形成跨区块的空间记忆与连续感；
- 页面自述平均探索时长约 2 分钟，说明个性化与空间连续性提升了参与度（该数据为制作方自述，未经独立验证）。

### 值得借鉴的交互

1. **有限参数的可视化定制**：为数字展馆的「展厅主题」提供少量有意义、可控的材质参数，而不是无限 DIY；
2. **空间线索贯穿**：跨章节保留少量视觉碎片/光照线索，让场景切换不割裂；
3. **材质作为参与媒介**：用户通过调整材质理解「玻璃/光/透明」的物理感。

### 可迁移到 ATLAS 的原则

- 对应模式：`P07`、`P09`、`P10`。
- MUSEUM 用户数字展馆可提供 3–5 套经过可读性验证的展厅主题（含玻璃/光照/背景参数），而不是完全自由的颜色选择器；
- 玻璃材质的参数变化必须限制在保证文字对比度与性能的范围内；
- 空间连续性可以用更轻量的方式实现（如保留背景色场、主题图形或光照方向），不必每次做全屏碎裂动画。

### 风险与限制

- 这是机构/作品展示型体验，信息量低、视觉奇观强，不适合作为 ATLAS 普通内容页模板；
- 持续 Shader/玻璃渲染成本高，移动端与低端设备可能难以承受；
- 奖项与「2 分钟停留」数据来自制作方页面自述，需在引用时如实标注来源；
- 具体材质参数与着色器实现未公开，ATLAS 需在 Task 2.4 自行验证 Web 实现与性能。

### 证据链接

- 项目页面：<https://noomoagency.com/work/noomo-labs-the-jellyfish>

---

## 分类小结

| 结论 | 说明 |
| --- | --- |
| 真实与虚拟要分明 | UNESCO 的机构身份、Deep Beauty 的实体展览关联，都建立在清晰来源与身份之上；ATLAS 的用户虚拟展馆必须明确标注 |
| 作品优先，UI 退后 | Deep Beauty、Monet 100、100 Lost Species 都用克制 UI 把焦点让给作品/主题 |
| 透明度是高级感的一部分 | UNESCO 并排展示原始照片与重建，Persepolis 明示 Reimagined；ATLAS 的来源/版权/重建说明应成为固定组件 |
| 滚动叙事要留退路 | Monet 100 的 Escape 与 6px 阈值、UNESCO 的目录需求，都说明沉浸不能以失去控制为代价 |
| 定制要有限边界 | Noomo 的材质参数说明用户愿意参与，但 MUSEUM 必须限制主题参数以保障可读性与性能 |