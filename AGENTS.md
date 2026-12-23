# AGENTS.md — ATLAS AI 协作入口规则

> 本文件适用于所有接手 ATLAS 项目的 AI 编程助手、Agent 与自动化协作工具。  
> 项目根目录：`D:\Project\Java\ATLAS`  
> GitHub 仓库：<https://github.com/FengfengBug/ATLAS>  
> 最后更新：2026-12-23（Task 2.6 待用户验收）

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
- Task 2.2：`已完成`（用户 2026-12-23 回复「继续2.3」视为验收通过；交付重写后的 `frontend/src/styles/tokens.css`（Task 2.2 为 413 个唯一 Token / 8 层，Task 2.4 校准后为 428 个，Task 2.5 校准后为 438 个，Task 2.6 后为 450 个）、Token 化的 `global.css`/全部 CSS Modules/TSX、`frontend/src/tests/design-tokens.test.ts`、`docs/design/DESIGN_TOKEN_SYSTEM.md` 与 `docs/evidence/task-2.2/` Token 样例板）；
- Task 2.3：`已完成`（用户 2026-12-23 回复「通过，继续2.4」验收通过；交付 `docs/design/NAVIGATION_AND_COMPONENTS.md`、`docs/evidence/task-2.3/` 组件样例板、共享组件 `Button` / `ButtonLink` / `ButtonAnchor` / `IconButton` / `Kbd` / `ContextBreadcrumb` / `ModuleTabs` / `SceneDock` / `PageFrame`、`frontend/src/tests/components.test.tsx` 及现有页面/壳层迁移；组件测试在 Task 2.4 扩充至 10 项）；
- Task 2.4：`已完成`（用户 2026-12-23 回复「确认验收，继续2.5」验收通过；交付 `docs/design/LIQUID_GLASS_MATERIAL.md`、`docs/evidence/task-2.4/` 材质样例板与性能审计 JSON、`frontend/src/shared/hooks/useGlassSpotlight.ts`、`tokens.css`/`global.css` 玻璃光学材质、壳层与组件落地、`frontend/e2e/material.spec.ts` 15 条三视口测试）；
- Task 2.5：`已完成`（用户 2026-12-23 回复「继续2.6」视为验收通过；动态背景和光场交互原型；已交付 `docs/design/DYNAMIC_BACKGROUND_AND_LIGHT_FIELD.md`、`docs/evidence/task-2.5/` 光场样例板（1600×2580）与性能审计 JSON、`frontend/src/shared/light/`（Shader / 引擎 / 输入总线）、`frontend/src/shared/components/LightField.tsx` / `.module.css`、`tokens.css` 10 个光场 Token（428→438）、`AtlasHomePage` 分层集成、`SearchOverlay` 输入脉冲、`lightField.test.tsx` 6 项、`design-tokens.test.ts` 两项与 `e2e/light-field.spec.ts` 18 条三视口测试）；
- Task 2.6：`待用户验收`（滚动、视差与动效编排；已交付 `docs/design/SCROLL_AND_MOTION_SYSTEM.md`、`docs/evidence/task-2.6/` 动效样例板（1600×2892）与性能审计 JSON、`frontend/src/shared/motion/`（`motionPolicy.ts` / `motionEngine.ts`）、`frontend/src/styles/motion.css`、`tokens.css` 12 个动效编排 Token（438→450）与 reduced-motion 归零、`AppShell` 路由视图与滚动复位、`ContextBar` 滚动进度条、`AtlasHomePage`/`MuseumOverviewPage`/`PageIntro`/`RoutePlaceholder` 的 reveal 与视差标记、`motionSystem.test.tsx` 8 项、`design-tokens.test.ts` 24 项、`e2e/motion.spec.ts` 18 条三视口测试；Vitest 76/76、Playwright 117 条中 107 通过 / 10 跳过、后端回归 6/6；不实现 Task 2.7/2.8 三维原型或业务功能）；
- Task 2.7–9.10：`未开始`；
- 下一步：等待用户验收 Task 2.6；验收通过前不得开始 Task 2.7，也不得把 Task 2.6 自行标为「已完成」。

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

## 7. 当前阶段特别约束（Task 2.6 待验收）

Task 2.6 已交付滚动、视差与动效编排（原生滚动 + 单个应用级轻量运行时，不引入 Lenis/GSAP；`full`/`lite`/`reduced` 三档模式；指数阻尼平滑减速、60fps 节流、收敛后停止 rAF；最多 12 个视差节点；`[data-reveal]` 揭示与路由进入；ContextBar 底部滚动进度条；不新增玻璃层、不劫持原生滚动与搜索浮层内部滚动、尊重 `prefers-reduced-motion`）；在用户验收并明确进入 Task 2.7 前，不得：

- 提前实现三维地球/展馆原型（Task 2.7/2.8）或其他后续任务；
- 把初始壳层扩展为业务实现、数据库、认证权限、对象存储或外部数据接入；
- 提前实现音乐展馆播放/音乐库/音乐管理或 NEXUS 数字孪生；
- 下载影视图片或编造影视名单；
- 修改 `tokens.css` Token 值或新增硬编码颜色/字号/间距/圆角/动效而不重新运行 `frontend/src/tests/design-tokens.test.ts` 与全量测试；
- 新增第 3 层可见玻璃模糊、把玻璃铺进内容卡片/列表/表格，或把 `--glass-dark` 叠到浅色纸面/赭石背景（详见 `docs/design/LIQUID_GLASS_MATERIAL.md`）；Task 2.6 未新增玻璃层，玻璃预算继续按「静止 2 / 搜索 1 / 移动 2」守卫；
- 提高 `--light-field-opacity`（>0.85）、Shader 输出 clamp、降低遮罩 alpha、放宽 `LIGHT_FIELD_FRAME_CAP`（>30）或 `LIGHT_FIELD_MAX_PIXELS`（>360,000）、或新增全屏粒子/高频重渲染而不更新 `DYNAMIC_BACKGROUND_AND_LIGHT_FIELD.md`、`design-tokens.test.ts`、`light-field.spec.ts` 与性能审计；
- 用 `preventDefault` 接管滚轮/触控/键盘滚动、改写原生 `scrollTop`、引入 Lenis/GSAP 等新的滚动/动画依赖、把视差节点扩展到 12 个以上、或在非 full 模式启动 rAF/写视差；修改阻尼/模式/阈值须同步 `SCROLL_AND_MOTION_SYSTEM.md`、`motionSystem.test.tsx` 与 `motion.spec.ts`；
- 把尚未实现的功能写成「已完成」、真实地图/实时数据或对外宣称已上线；
- 自行把 Task 2.6 标为「已完成」或开始 Task 2.7。

Task 2.6 的产出是规范（`docs/design/SCROLL_AND_MOTION_SYSTEM.md`）、动效样例板与性能审计（`docs/evidence/task-2.6/`）、`frontend/src/shared/motion/`、`frontend/src/styles/motion.css`、`tokens.css` 12 个动效 Token（438→450）、`AppShell` 路由视图与滚动复位、`ContextBar` 滚动进度条、`AtlasHomePage`/`MuseumOverviewPage`/`PageIntro`/`RoutePlaceholder` 的 reveal/视差标记、`frontend/src/tests/motionSystem.test.tsx` 与 `frontend/e2e/motion.spec.ts` 18 条；不改变后端、API、数据库、路由结构、搜索语义与业务边界，也不修改 `docs/product/mvp-acceptance-index.csv`、`docs/design/navigation-route-index.csv`、`docs/design/module-visual-baseline-index.csv`、`assets/references/visual-reference-index.csv` 与 `data/curation/film-tv-list.txt`（保持为空）。后续组件/原型任务须继续消费 Token、保持玻璃预算与光场预算并通过测试门禁。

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
