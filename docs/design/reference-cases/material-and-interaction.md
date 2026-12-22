# 参考案例卡片：材质、界面与滚动交互（I01–I03）

> 所属库：`docs/design/VISUAL_REFERENCE_LIBRARY.md`  
> 分类：材质、界面与滚动交互  
> 核对日期：2026-12-22  
> 版权说明：仅记录公开链接、文字研究与设计分析；不包含第三方截图/视频/模型，不构成素材授权。

---

## I01｜Apple Liquid Glass 与 Human Interface Guidelines

| 字段 | 内容 |
| --- | --- |
| 名称 | Liquid Glass / Human Interface Guidelines |
| 机构 / 创作者 | Apple |
| 类型 | 系统级界面材质与交互设计规范 |
| 主要链接 | <https://developer.apple.com/documentation/TechnologyOverviews/liquid-glass> |
| 补充来源 | Human Interface Guidelines：<https://developer.apple.com/design/human-interface-guidelines/>；Landmarks 示例：<https://developer.apple.com/documentation/swiftui/landmarks-building-an-app-with-liquid-glass>；Adopting Liquid Glass：<https://developer.apple.com/documentation/technologyoverviews/adopting-liquid-glass> |
| 研究优先级 | **P0**（材质原则参考；不复制 Apple 系统 UI） |
| ATLAS 模块 | `Global`（全局导航、工具栏、搜索、地图控制面板、浮层） |
| 关键词 | 动态玻璃材质、流体感、层级、可读性、内容透出、原生组件一致性、降级 |

### 设计亮点（基于官方页面）

- Liquid Glass 是一种动态材质，结合玻璃的光学特性与流体感，用于在 Apple 平台界面中建立层级、和谐感与跨设备一致性；
- 官方说明标准控件（如 SwiftUI、UIKit、AppKit 的导航与控件）会自动获得该材质外观与行为，也可在自定义元素中实现；
- 官方设计原则强调：
  - 定义清晰布局与导航结构，把最重要的内容放在视觉焦点；
  - 图标采用简洁、有层次的分层设计，保持跨设备/外观的一致性；
  - **在控件与导航中审慎使用颜色，使文字/图标保持可读，同时让内容透过材质呈现；**
  - 界面元素应适配不同窗口尺寸与平台外观；
  - 采用标准图标语义与可预期的操作位置；
- 官方提供「背景扩展效果（background extension effect）」让内容在侧栏/检查器后方延伸，强调边到边的内容体验与控件层叠关系；
- HIG 对无障碍、对比度、减少动态效果/透明效果等有专门指导，是 ATLAS 做降级与可访问性检查的重要依据。

### 值得借鉴的交互

1. **玻璃用于「控制层」**：导航、工具栏、悬浮搜索、地图控制、底部弹出层等覆盖在内容之上的元素；
2. **内容透过控件呈现**：材质应反映背后的环境色与光照，而不是不透明塑料板；
3. **布局与层级优先**：先确定页面主次与导航结构，再决定哪里使用玻璃；
4. **一致性而非机械模仿**：借鉴材质原则与层级逻辑，不照搬 iOS 控件形状或图标。

### 可迁移到 ATLAS 的原则

- 对应模式：`P04`、`P07`、`P11`。
- 仅对全局导航、地图/地球 HUD 控件、搜索框、浮层边缘、底部面板使用玻璃；
- 同一区域最多 1–2 层玻璃叠加，正文卡片保持实色或高不透明度底；
- 在浅色/复杂背景上必须有足够的对比度与描边/阴影层次，不能依赖模糊「碰运气」；
- 设计初期即定义无 `backdrop-filter`、`prefers-reduced-transparency`、低性能设备的降级底色；
- Task 2.4 需对比 Web 实现（CSS backdrop-filter / SVG / WebGL）的性能成本和跨浏览器表现，不直接假设能实现 Apple 原生级别的光学折射。

### 风险与限制

- Apple 官方规范面向其原生平台，Web 上的模糊、折射、边缘高光与性能行为不同，不能直接宣称「实现了 Apple Liquid Glass」；
- 过度使用玻璃会降低文字对比度、增加 GPU 合成负担，并导致「所有内容都像漂浮在玻璃上」的模板感；
- 不得使用 Apple 商标、图标、截图或 Landmarks 素材作为 ATLAS 资产；
- 具体无障碍降级参数需在 Task 2.4 / 2.9 通过实际浏览器测试验证。

### 证据链接

- Liquid Glass 官方技术概览：<https://developer.apple.com/documentation/TechnologyOverviews/liquid-glass>
- Human Interface Guidelines：<https://developer.apple.com/design/human-interface-guidelines/>
- Landmarks 示例：<https://developer.apple.com/documentation/swiftui/landmarks-building-an-app-with-liquid-glass>

---

## I02｜iyO — Selling the World's First Audio Computer（3D 爆炸视图案例）

| 字段 | 内容 |
| --- | --- |
| 名称 | iyO — Selling the World's First Audio Computer |
| 机构 / 创作者 | iyO / 制作团队（见 Awwwards 案例研究署名） |
| 类型 | 产品叙事与 3D 交互案例研究 |
| 主要链接 | <https://www.awwwards.com/iyo-case-study-selling-the-worlds-first-audio-computer.html> |
| 发布信息 | Awwwards 案例研究，2026-12-08（页面日期） |
| 研究优先级 | **P1** |
| ATLAS 模块 | `MUSEUM-Real`（展品/结构说明）、`NEXUS`（未来扩展，不实现） |
| 关键词 | 三幕叙事、滚动爆炸视图、Z 轴分离、热点说明、360° 查看、CAD 降维 |

### 设计亮点

- 将网站组织为三幕旅程：首页让人「感受」（Chladni 图形与循环俳句 + 一句清晰定位），产品页让人「理解」，商店让人「体验」；
- 滚动驱动 3D 爆炸视图：设备沿 Z 轴分离，悬停组件时组件前移并出现热点名称与说明；
- 3D 模型由 CAD 降维为观众真正需要理解的主要部件，而非展示全部内部细节；
- 商店中的 360° 高保真 3D 模型可自由旋转、配置与近看；
- WebGL 不是装饰，而是把陌生技术产品转化为可感知体验的主要叙事方式。

### 值得借鉴的交互

1. **三幕式叙事结构**：感受 → 理解 → 体验，适合 ATLAS 的模块入口/展览序章；
2. **滚动爆炸视图 + 热点**：适合解释展品结构、建筑构造、文物层次或数字展馆的空间组成；
3. **简化到关键部件**：只保留观众理解所需的部分，降低模型成本与认知负担；
4. **悬停组件前移**：用空间位移而非单纯高亮表达「这个部件被选中」。

### 可迁移到 ATLAS 的原则

- 对应模式：`P03`、`P04`、`P06`、`P08`、`P11`。
- MUSEUM 的展品详情可为精选展品/建筑提供「分层/分解」视图，但必须同时提供文字结构说明；
- 滚动爆炸视图中的热点需支持键盘焦点与点击，不能只依赖悬停；
- 普通展品以高质量图片 + 文字 + 来源为主，3D 分解只用于真正需要解释结构的对象。

### 风险与限制

- iyO 是商业产品营销案例，产品模型为定制 CAD 资产；ATLAS 的展品数量与类型更多，不能普遍复制；
- 滚动爆炸视图需要精确的模型拆分、材质与动画编排，制作成本高；
- 若使用热点提示，需要防止移动端悬停不可用、焦点丢失与信息被遮挡；
- 仅作为交互结构参考，不得复用其产品模型、图像、品牌或文案。

### 证据链接

- Awwwards 案例研究：<https://www.awwwards.com/iyo-case-study-selling-the-worlds-first-audio-computer.html>

---

## I03｜Heidelberg CCUS（Ashfall Studio）

| 字段 | 内容 |
| --- | --- |
| 名称 | Heidelberg CCUS — 碳捕集、利用与封存数字体验 |
| 机构 / 创作者 | Heidelberg Materials；创作：Ashfall Studio（与 Blast Design） |
| 类型 | 气候技术主题沉浸式数字体验 / 全球项目地球 |
| 主要链接 | <https://www.awwwards.com/heidelberg-ccus.html> |
| 发布信息 | Awwwards 案例页，2026-02-04 |
| 研究优先级 | **P1** |
| ATLAS 模块 | `ATLAS`、`MUSEUM-Real`（专题展览/360° 模块）、`Global`（镜头与粒子性能策略） |
| 关键词 | WebGL 地球、29 篇专题文章、6 个探索区域、360° 模块、粒子深度、预烘焙相机路径 |

### 设计亮点

- 将复杂 CCUS 技术内容组织为 29 篇策展文章、6 个探索区域，让行业专家与公众都能按自己的节奏理解；
- 建立交互式 WebGL 地球，展示 Heidelberg Materials 全球 CCUS 项目分布，让抽象议题与具体地点连接；
- 为挪威 Brevik 等关键地点制作 6 个 360° 沉浸式模块，把设施带到用户眼前；
- 视觉上使用粒子层与定制 shader 构建有深度的环境：粒子根据相机位置变化模糊层级；粒子分布由顶点着色/元球引导，图标粒子也精确映射；
- 通过**预烘焙相机路径**（含交互元素间的连续循环运动）降低运行时计算与优化性能；
- 用 Cinema4D、WebGL 与自定义 shader 将技术复杂度转化为情感化叙事。

### 值得借鉴的交互

1. **地球总览 → 项目地点 → 深度文章/360° 模块**：清晰的专题探索路径；
2. **策展区域组织**：把大量文章按探索区域分组，避免长列表；
3. **预烘焙镜头路径**：将复杂镜头运动离线设计、运行时回放，保证流畅与节奏；
4. **粒子服务空间深度**：粒子的模糊/密度随相机变化，而不是无目的飘散。

### 可迁移到 ATLAS 的原则

- 对应模式：`P01`、`P03`、`P04`、`P06`、`P08`、`P10`。
- ATLAS 可把自然现象/气候议题做成「地球项目点 + 专题文章 + 沉浸模块」的策展结构；
- 镜头巡游适合专题首页或「地球故事」，但用户必须能随时打断、退出或直接选择地点；
- 粒子密度、模糊与后处理需按性能档位分级，低端设备以静态流场/渐变替代。

### 风险与限制

- 案例页面为 Awwwards 展示，实际线上体验可能随项目结束而调整或下线；后续需再次核对可用链接；
- 粒子与 360° 模块资源体积大、制作复杂，ATLAS 初期仅适合用于少数专题；
- 该案例是机构传播项目，ATLAS 不能照搬其品牌色/素材，且需保持独立的数据来源与版权记录。

### 证据链接

- Awwwards 案例页：<https://www.awwwards.com/heidelberg-ccus.html>

---

## 分类小结

| 结论 | 说明 |
| --- | --- |
| 玻璃是控件材质，不是内容底 | Apple 官方原则支持把玻璃限制在导航/控件层，并优先保障可读性（I01） |
| 3D 解释结构，文字解释意义 | iyO 的爆炸视图说明 3D 适合呈现结构关系，但热点与文字说明不可缺（I02） |
| 镜头路径可预制，交互不可锁死 | Heidelberg CCUS 预烘焙镜头路径提升性能，但 ATLAS 必须支持用户打断和自由探索（I03） |
| 粒子/材质/镜头都服务主题 | 只有能解释「为什么需要这个效果」的动效，才进入 ATLAS 设计系统 |