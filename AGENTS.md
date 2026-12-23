# AGENTS.md — ATLAS AI 协作入口规则

> 本文件适用于所有接手 ATLAS 项目的 AI 编程助手、Agent 与自动化协作工具。  
> 项目根目录：`D:\Project\Java\ATLAS`  
> GitHub 仓库：<https://github.com/FengfengBug/ATLAS>  
> 最后更新：2026-12-23（Task 2.8 待用户验收）

---

## 1. 开工前必须阅读

任何 AI 在修改任何文件、运行任何工程命令或提出实现方案前，必须按顺序完成以下阅读：

1. `AGENTS.md`（本文件）；
2. `PROJECT_GUIDE.md`（项目整体说明、设计规范、工程守则、完整任务清单）；
3. `docs/WORKLOG.md`（当前任务、状态、环境、已知风险与交接信息）；
4. 与当前任务相关的 `docs/product/`、`docs/decisions/`、`docs/architecture/`、`docs/design/`、`docs/research/` 文档；
5. 检查仓库中与当前任务相关的现有文件与测试。

**不得依赖之前对话的聊天记忆恢复项目上下文。** 如果一个事实没有写入项目文件，就不能假定下一个 AI 会知道它；重要信息必须同步写入项目文档。

---

## 2. 确认当前任务

- 在任务清单中确认**当前应执行的第一个未完成任务**，并核对 `docs/WORKLOG.md` 中的当前任务编号与状态；
- 如果上一项任务状态为「待用户验收」，不得自行改为「已完成」，也不得跳过验收开始下一项；
- 只有用户明确表示「继续 / 同意 / 可以 / Yes」接受上一项任务后，才可将上一项标记为「已完成」，并开始下一项；
- 如果用户要求修改当前任务，只继续完善当前任务，不进入下一项；
- 如果用户暂停，保持「待用户验收」状态。

---

## 3. 一次只执行一个子任务

- 严格只执行当前这一个子任务，不提前开发后续任务，不一次性完成整个阶段；
- 不提前创建未授权的业务模块、数据库、Docker 环境或后续阶段工程内容（Task 1.8 已按用户授权创建最小可运行初始工程骨架与壳层）；
- 不提前实现音乐展馆播放/音乐库/音乐管理，不提前开发 NEXUS 数字孪生；
- 不把整个任务清单一次性标记完成，不编造功能、数据、授权或测试结果。

---

## 4. 任务状态与验收规则

统一状态只有五种：

- `未开始`
- `进行中`
- `待用户验收`
- `已完成`
- `阻塞`

执行规则：

1. 开始任务前，将当前任务在 `PROJECT_GUIDE.md` 与 `docs/WORKLOG.md` 中标记为「进行中」；
2. 只完成当前任务，并实际检查文件、代码和测试；
3. 完成后在 `PROJECT_GUIDE.md` 与 `docs/WORKLOG.md` 中标记为「待用户验收」；
4. 向用户汇报：
   - 本次任务编号；
   - 任务目标；
   - 实际完成内容；
   - 修改或新增的文件；
   - 执行的测试和结果；
   - 已知问题；
   - 下一项任务编号；
   - 当前任务状态；
5. 询问用户是否继续下一项任务；
6. **AI 不拥有自行宣布任务最终完成的权力**，禁止在用户验收前写成「已完成」。

**当前基线（2026-12-23）**：

- 当前阶段：阶段二「视觉设计系统」；
- Task 1.1：`已完成`（用户回复「继续执行1.2」视为验收通过）；
- Task 1.2：`已完成`（用户回复「继续执行1.3」视为验收通过）；
- Task 1.3：`已完成`（用户回复「继续1.4」视为验收通过）；
- Task 1.4：`已完成`（用户回复「继续1.5」视为验收通过）；
- Task 1.5：`已完成`（用户回复「继续1.6」视为验收通过）；
- Task 1.6：`已完成`（用户回复「继续1.7」视为验收通过；交付 `docs/product/MVP_SCOPE_AND_ACCEPTANCE.md` 与 `docs/product/mvp-acceptance-index.csv`）；
- Task 1.7：`已完成`（用户回复「继续1.8」视为验收通过；12 篇 ADR 已更新为「已接受」；交付 `docs/architecture/SYSTEM_ARCHITECTURE.md`、`VERSION_MATRIX.md`、`version-matrix.csv`、`docs/decisions/README.md` 与 ADR-0001–ADR-0012）；
- Task 1.8：`已完成`（用户回复「继续执行2.1」视为验收通过；Web 应用壳层与初始工程脚手架；阶段一衔接任务，纳入后任务清单共 80 项，原 1.1–9.10 编号与顺序不变）；
- Task 2.1：`已完成`（用户回复「继续2.2」视为验收通过；交付 `docs/design/BRAND_VISUAL_DIRECTION.md`、`MOODBOARD.md`、`MODULE_VISUAL_BASELINE.md`、`module-visual-baseline-index.csv`、`assets/brand/` 8 张原创情绪图与说明）；
- Task 2.2：`已完成`（用户 2026-12-23 回复「继续2.3」视为验收通过；交付重写后的 `frontend/src/styles/tokens.css`（Task 2.2 为 413 个唯一 Token / 8 层，Task 2.4 校准后为 428 个，Task 2.5 校准后为 438 个，Task 2.6 后为 450 个，Task 2.7 后为 463 个，Task 2.8 后为 493 个）、Token 化的 `global.css`/全部 CSS Modules/TSX、`frontend/src/tests/design-tokens.test.ts`（Task 2.8 后 28 项）、`docs/design/DESIGN_TOKEN_SYSTEM.md` 与 `docs/evidence/task-2.2/` Token 样例板）；
- Task 2.3：`已完成`（用户 2026-12-23 回复「通过，继续2.4」验收通过；交付 `docs/design/NAVIGATION_AND_COMPONENTS.md`、`docs/evidence/task-2.3/` 组件样例板、共享组件 `Button` / `ButtonLink` / `ButtonAnchor` / `IconButton` / `Kbd` / `ContextBreadcrumb` / `ModuleTabs` / `SceneDock` / `PageFrame`、`frontend/src/tests/components.test.tsx` 及现有页面/壳层迁移；组件测试在 Task 2.4 扩充至 10 项）；
- Task 2.4：`已完成`（用户 2026-12-23 回复「确认验收，继续2.5」验收通过；交付 `docs/design/LIQUID_GLASS_MATERIAL.md`、`docs/evidence/task-2.4/` 材质样例板与性能审计 JSON、`frontend/src/shared/hooks/useGlassSpotlight.ts`、`tokens.css`/`global.css` 玻璃光学材质、壳层与组件落地、`frontend/e2e/material.spec.ts` 15 条三视口测试）；
- Task 2.5：`已完成`（用户 2026-12-23 回复「继续2.6」视为验收通过；动态背景和光场交互原型；已交付 `docs/design/DYNAMIC_BACKGROUND_AND_LIGHT_FIELD.md`、`docs/evidence/task-2.5/` 光场样例板（1600×2580）与性能审计 JSON、`frontend/src/shared/light/`（Shader / 引擎 / 输入总线）、`frontend/src/shared/components/LightField.tsx` / `.module.css`、`tokens.css` 10 个光场 Token（428→438）、`AtlasHomePage` 分层集成、`SearchOverlay` 输入脉冲、`lightField.test.tsx` 6 项、`design-tokens.test.ts` 两项与 `e2e/light-field.spec.ts` 18 条三视口测试）；
- Task 2.6：`已完成`（用户 2026-12-23 回复「继续2.7」验收通过；滚动、视差与动效编排；已交付 `docs/design/SCROLL_AND_MOTION_SYSTEM.md`、`docs/evidence/task-2.6/` 动效样例板（1600×2892）与性能审计 JSON、`frontend/src/shared/motion/`（`motionPolicy.ts` / `motionEngine.ts`）、`frontend/src/styles/motion.css`、`tokens.css` 12 个动效编排 Token（438→450）与 reduced-motion 归零、`AppShell` 路由视图与滚动复位、`ContextBar` 滚动进度条、`AtlasHomePage`/`MuseumOverviewPage`/`PageIntro`/`RoutePlaceholder` 的 reveal 与视差标记、`motionSystem.test.tsx` 8 项、`e2e/motion.spec.ts` 18 条三视口测试）；
- Task 2.7：`已完成`（用户 2026-12-23 回复「继续2.8，加油」验收通过；ATLAS 三维地球视觉原型；`docs/design/ATLAS_GLOBE_PROTOTYPE.md`、`docs/evidence/task-2.7/` 地球样例板（1600×5291）、8 张真实浏览器截图与性能审计 JSON、`maplibre-gl: 6.23.1`、本地 Public Domain Natural Earth 1:110m 陆地、`AtlasGlobe` 系列组件、13 个地球 Token（450→463）、无 WebGL 2 等价 fallback 与单 WebGL 上下文联动、`atlasGlobe.test.tsx`、`e2e/atlas-globe.spec.ts`；Vitest 92/92、Playwright 118 通过 / 20 跳过 / 0 失败、Maven 6/6）；
- Task 2.8：`待用户验收`（MUSEUM 沉浸式展馆视觉原型；已交付 `docs/design/MUSEUM_IMMERSIVE_PROTOTYPE.md`、`docs/evidence/task-2.8/` 沉浸展馆样例板（1600×6397）、20 张真实浏览器截图与性能审计 JSON、M04 `MuseumRealGuidePage`（3 章 × 2 原创 SVG 图版、画廊/文字等价视图、沉浸层焦点与退出契约）、M07 `VirtualPavilionPage`（馆名“潮线之间”、5 件原创作品、7:5 主样张、作品详情、文字视图、四主题）、按需 Three 0.188.0 + R3F 9.8.2 空间展厅（12×11.6×4.4 m 静态展陈室、6 相机停靠点、拖拽/方向键/D-pad/热点/默认关闭自动巡游、三档画质、能力判定与降级重试）、`three`/`@react-three/fiber`/`@types/three` 依赖、30 个 MUSEUM Token（463→493）、`museumPrototype.test.tsx`、`design-tokens.test.ts`（28 项）、`e2e/museum-immersive.spec.ts`；Vitest 107/107、Playwright 136 通过 / 35 跳过 / 0 失败、性能审计 17/17 checks、Maven 6/6）；
- Task 2.9–9.10：`未开始`；
- 下一步：等待用户验收 Task 2.8；在用户明确同意进入 Task 2.9 前，不得将 Task 2.8 标为「已完成」，不得开始 Task 2.9。

---

## 5. 修改项目后的文档同步

每次修改项目后，必须同步更新相关文档：

- 进度、决策、环境、风险、测试结果、交接提示 → `docs/WORKLOG.md`；
- 新架构决策或架构变化 → `docs/decisions/` 新增/更新 ADR，并在 WORKLOG 中引用；
- 技术、设计或数据来源研究 → `docs/research/`；
- 视觉规范、信息架构、组件资料 → `docs/design/`；
- MVP 范围、优先级、验收标准与产品门禁 → `docs/product/`；
- 系统/领域/接口/数据设计 → `docs/architecture/`；
- 任务清单、全局规范、阶段状态 → `PROJECT_GUIDE.md`；
- 功能或目录变化 → `README.md`（仅写真实存在的内容）。

不允许代码已改但文档仍停留在旧状态，也不允许 WORKLOG 记录与真实文件不符。

---

## 6. 工程与产品底线

1. **真实性与版权**：真实数据、真实场馆、历史事实必须有可靠来源；Demo/模拟数据必须明确标注 Demo；不把模拟数据伪装成实时数据；影视作品只来自用户手动编辑的 `data/curation/film-tv-list.txt`，AI 不得擅自添加作品或未授权图片。
2. **视觉与交互品质**：遵循 `PROJECT_GUIDE.md` 的 UI/UX 规范；拒绝后台模板、廉价霓虹、堆砌粒子、全站玻璃和无意义动画；前端完成后必须实际运行并做视觉检查。
3. **工程结构**：功能职责清晰，不把代码堆积在单一文件；保持前后端 API 边界；考虑扩展性、索引、事务、权限、输入校验与安全。
4. **测试与质量**：尽可能编写自动化测试；每次功能完成后运行必要的构建和测试；不用大量 TODO 假装实现；不删除重要测试；不破坏已验收功能；不为了通过测试而伪造结果。
5. **架构变更**：初期采用模块化单体；任何架构变化必须记录 ADR，不擅自拆微服务或引入不必要中间件。
6. **依赖与版本**：不盲目采用最新版；以官方文档和兼容性验证为准；避免非稳定版本进入正式主干；固定依赖版本，关键选型写 ADR。
7. **配置与安全**：环境配置分离；所有密钥只放在环境变量或安全配置中，禁止提交真实密钥到 GitHub；不记录敏感个人信息。
8. **文件操作**：修改已有文件前先检查当前内容；不随意删除、覆盖或移动用户的文件；不把项目建立到其他目录来冒充完成任务。
9. **编码与文档**：统一使用 UTF-8；中文文档保持可读、无明显乱码；任务清单和状态一致。

---

## 7. 当前阶段特别约束（Task 2.8 待验收）

Task 2.8 已交付 MUSEUM 沉浸展馆视觉原型：M04 真实展览导览（3 章 × 2 原创 SVG 图版、画廊/文字等价视图、URL 状态、全屏沉浸层焦点陷阱 / Esc / 滚动锁定 / 焦点归还）、M07 用户策展虚拟展馆（馆名“潮线之间”、5 件原创作品、7:5 主样张、详情与权利声明、文字视图、四主题）与按需 Three/R3F 空间展厅（12×11.6×4.4 m 静态展陈室、5 件 CanvasTexture 作品、6 相机停靠点、拖拽/方向键/D-pad/热点/默认关闭自动巡游、三档画质、context lost 与 chunk 失败降级重试、能力判定顺序 `mobile ≤899px → reduced-motion → saveData → WebGL2` 与阻断路径零 3D 请求）；30 个 MUSEUM Token 与四主题 ≥4.5:1 对比度；不新增玻璃层，不接入业务数据。在用户验收并明确进入 Task 2.9 前，不得：

- 提前实现 Task 2.9 响应式与无障碍专项或其他后续任务；
- 把初始壳层扩展为业务实现、数据库、认证权限、对象存储或外部数据接入，或把真实场馆 / 上传 / 用户账户接入 MUSEUM 原型；
- 提前实现音乐展馆播放/音乐库/音乐管理或 NEXUS 数字孪生；
- 下载影视图片或编造影视名单；
- 修改 `tokens.css` Token 值或新增硬编码颜色/字号/间距/圆角/动效而不重新运行 `frontend/src/tests/design-tokens.test.ts` 与全量测试；
- 新增第 3 层可见玻璃模糊、把玻璃铺进内容卡片/列表/表格/GeoJSON 图层，或把 `--glass-dark` 叠到浅色纸面/赭石背景（详见 `docs/design/LIQUID_GLASS_MATERIAL.md`）；Task 2.8 未新增玻璃层，玻璃预算继续按「静止 2 / 搜索 1 / 移动 2」守卫；
- 提高 `--light-field-opacity`（>0.85）、Shader 输出 clamp、降低遮罩 alpha、放宽 `LIGHT_FIELD_FRAME_CAP`（>30）或 `LIGHT_FIELD_MAX_PIXELS`（>360,000），或在 `LightField suspended` 时探测 WebGL/创建 canvas；
- 让 MapLibre 与 Three/R3F 在同一页面同时持有 WebGL 上下文；禁止静态导入 `VirtualHall3D` 或 `three` / `@react-three/fiber` 进入首屏 / 画廊主包，禁止在能力判定未通过时发起 3D chunk 请求或创建 canvas；
- 调整能力判定顺序、放宽阻断条件、移除 `?view=space` 清理、绕过 `resolveMuseumSpaceQuality` 或 DPR 上限，或删除 `webglcontextlost` / 错误边界降级而不更新规范、单测、E2E 与性能审计；
- 删除或弱化 M04 / M07 的结构样张披露、来源待 Task 6.1 字段、等价文字视图、作品上传者 / 权利声明、四主题对比度校验或「用户策展 · 虚拟展馆」身份标识；
- 破坏沉浸层焦点陷阱、Esc / 退出按钮同动作、body 滚动锁定、焦点归还触发按钮 / 作品卡片，或让自动巡游默认开启、不因手动交互暂停；
- 把尚未实现的功能写成「已完成」、真实馆藏或对外宣称已上线；
- 自行把 Task 2.8 标为「已完成」或开始 Task 2.9。

Task 2.8 的产出是规范（`docs/design/MUSEUM_IMMERSIVE_PROTOTYPE.md`）、样例板 / 20 张真实浏览器截图 / 性能审计（`docs/evidence/task-2.8/`）、`frontend/src/features/museum/prototype/` 全部原型模块与样式、`routes.tsx` 的 M04/M07 懒加载注册、MUSEUM 概览 / 分区入口链接与空态 CTA、`AppShell` / `ShellProvider` / `WorldRail` / `ContextBar` / `MobileBars` 的 focus mode 支持、`tokens.css` 30 个 MUSEUM Token（463→493）与四主题、`museumPrototype.test.tsx`、`design-tokens.test.ts`（28 项）与 `e2e/museum-immersive.spec.ts` 11 个测试 × 3 项目；不改变后端、API、数据库、路由清单、搜索语义与业务边界，也不修改 `docs/product/mvp-acceptance-index.csv`、`docs/design/navigation-route-index.csv`、`docs/design/module-visual-baseline-index.csv`、`assets/references/visual-reference-index.csv`、`data/curation/film-tv-list.txt`（保持为空）与 `docs/evidence/task-1.8/visual/*`。后续任务须继续消费 Token、保持玻璃/光场/单上下文预算、2D 等价视图与无障碍契约并通过测试门禁。

---

## 8. 交接检查清单

每次结束工作前确认：

- [ ] 已阅读 `PROJECT_GUIDE.md` 与 `docs/WORKLOG.md`；
- [ ] 当前任务编号与状态已更新；
- [ ] 仅完成了当前任务；
- [ ] 运行了适用的检查与测试，并如实记录结果；
- [ ] 修改/新增文件已列入 WORKLOG；
- [ ] 已知问题、风险与下一步已写明；
- [ ] 没有提前开始下一任务；
- [ ] 已向用户报告并请求验收/确认。

> 目标：让任意一个新接手的 AI 仅凭项目文件就能准确理解 ATLAS 的愿景、规则、当前进度与下一步，不依赖任何聊天记忆。
