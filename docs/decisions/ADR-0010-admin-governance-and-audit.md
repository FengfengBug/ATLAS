# ADR-0010：管理治理编排与只追加审计

> 状态：待用户验收\
> 日期：2026-12-22\
> 决策类型：后台治理 / 审计 / 权限边界\
> 影响任务：Task 8.7、9.3、9.4 及管理后台/审核任务\
> 关联验收：`AD-01`、`AD-02`、`AD-03`、`AD-P1-01`、`G-02`、`I-04`\
> 上游依据：[`DOMAIN_MODEL.md`](../architecture/DOMAIN_MODEL.md) `admin.*`；[`MODULE_BOUNDARIES.md`](../architecture/MODULE_BOUNDARIES.md) 第 2/3/5 节；[`module-dependency-index.csv`](../architecture/module-dependency-index.csv) E29–E39；[`SYSTEM_ARCHITECTURE.md`](../architecture/SYSTEM_ARCHITECTURE.md) 第 8.3 节

## 背景

MVP 需要 `/admin` 仅 ADMIN 可访问；管理员可查看并暂停/恢复已发布虚拟展馆（`AD-02`），查看审计日志，P1 来源/版权只读台账（`AD-03`/`AD-P1-01`）。Task 1.4 规定 `admin` 是编排模块，通过目标模块公开治理命令操作并写 `AuditEntry`，禁止直接改业务表、冒充所有者编辑内容、绕过审核；`admin` 不被任何业务模块依赖。需要解决：治理动作与审计如何保证原子性（已列入 ADR-0002 白名单）、审计记录如何防篡改与避免记录敏感内容、管理员接口如何防止存在性泄露与越权、P2 社区审核如何复用模式。

## 决策

1. **后台入口与权限**：
   - `/api/v1/admin/**` 全部要求 `ROLE_ADMIN`（Spring Security + `@PreAuthorize`）；非 ADMIN 返回 403 `ATLAS_ROLE_REQUIRED` 或 404 通用错误，响应不含管理数据/资源存在性；前端 `/admin*` 路由守卫，未授权显示通用 403/404 页面与返回站点入口；
   - 不提供用户自助注册 ADMIN；管理员仅通过 ADR-0004 的显式环境变量首启种子产生；审计查询不暴露给普通用户；
   - 管理后台壳层独立但复用 API 客户端/ProblemDetail/CSRF；不引入独立后台前端框架。
2. **`admin` 模块拥有的数据**：
   - `ModerationCase`（审核个案：目标 `EntityRef`、举报人可选、状态、处理意见）；
   - `AuditEntry`（只追加审计：`AuditEntryId`、`actorId`、`action`、`targetType`、`targetId`、`reason`、`outcome`、`traceId`、`occurredAt`、脱敏摘要）；
   - `OperationSetting`（白名单运营配置键，如公告/开关；不存密钥、不存版权/来源正文）；
   - 这三类数据全部在 `admin` schema，其他模块不直接读写。
3. **治理编排与事务（白名单例外）**：
   - `admin` 模块应用服务（如 `ModerationService`、`OperationSettingService`）作为治理用例所有者，在**单一本地事务**中：
     1. 通过目标模块公开治理命令执行动作（如 `museum.api.VirtualPavilionModerationService.suspend(id, reason, actorId)`、`restore(...)`）；
     2. 调用 `admin` 内部 `AuditService.append(...)` 写 `AuditEntry`；
     3. 任一步失败整体回滚（不会出现治理已生效却无审计，或审计记录未生效动作）；
   - 目标模块公开治理命令负责自身状态机与权限校验（如只允许暂停已发布展馆、恢复后保留原状态、不把草稿恢复为公开）；`admin` 不直接注入目标模块仓储/实体/表；
   - 该例外仅限 `admin` 治理+审计组合（与 ADR-0002 白名单一致）；其他跨模块写入仍走各自事务；
   - 治理动作若引起搜索可见性变化，目标模块在其事务内发布同步事件，`search` 同事务更新（见 ADR-0007）；因此“暂停/恢复+搜索更新+审计”在同一事务提交，保证 `AD-02` 立即生效且无残留。
4. **虚拟展馆暂停/恢复**：
   - `POST /api/v1/admin/moderation/pavilions/{id}/suspend`（JSON body/reason 必填长度限制）→ `admin` 校验 ADMIN + 参数 → `museum.api.VirtualPavilionModerationService.suspend(id, reason, actorId)` 校验当前状态为 `PUBLISHED` 并置 `SUSPENDED`，发布事件 → 搜索同步移除 → 写 `AuditEntry(action=SUSPEND_VIRTUAL_PAVILION,...)`；
   - 恢复：仅允许 `SUSPENDED`→恢复原发布状态（`PUBLISHED`），不恢复未发布草稿；发布事件 → 搜索同步重建文档 → 写审计；
   - 公开页在暂停后立即不可见或显示审核状态（按 Task 1.6 允许方式），搜索/收藏不再展示内容；恢复后按原状态可见并可搜索；
   - 管理员不能以所有者身份编辑展馆正文、不能修改他人内容；只能执行治理命令。
5. **`AuditEntry` 只追加与防敏感**：
   - 应用层 `AuditEntryRepository` 不提供 update/delete 方法；应用服务只 `append`；Task 8.7 可在数据库层增加权限/触发器防止篡改（如应用账号仅 INSERT/SELECT，或触发器拒绝 UPDATE/DELETE）；
   - 审计字段只记录稳定标识与脱敏摘要（目标 ID/类型、动作枚举、理由文本经长度与字符清洗、结果、traceId、时间、管理员内部 ID）；**不记录**密码、Cookie、令牌、完整邮箱、完整正文、会话 ID、API key；必要时只记录被治理对象的公开 ID 与动作；
   - `AuditEntry` 不可物理删除；审计列表 `/api/v1/admin/audit` 分页只读（`page`/`size` 上限），支持按 action/targetType/actorId/时间过滤；返回内容不含敏感字段；
   - 管理员读取审计本身是否写审计可按 Task 8.7 决定（读操作默认不写，避免噪声；高风险读取可记录）。
6. **其他治理与 P1 台账**：
   - 来源/版权只读台账（P1 `AD-P1-01`）：通过 `media.api` 公开查询分页展示 `SourceRecord`/`RightsRecord` 摘要，不提供绕过门禁的修改接口；如需复核/改状态，必须走 `media` 公开治理命令并写审计（Task 9.4/后续）；
   - 社区审核（P2 Task 8.4/8.7）：复用 `ModerationCase` + `admin` 公开治理命令 + `AuditEntry`；MVP 不提前开放 `/admin/moderation` 社区标签/入口；
   - `OperationSetting` 只接受登记过的键（功能开关/公告），不存密钥/长文本，变更写审计；
   - `/sources` 是公开来源说明页（`AD-03`），数据从 `media` 公开查询读取，不等于 `/admin/sources`（P1 ADMIN-only）。
7. **异常与防泄露**：治理接口返回 ProblemDetail，不暴露目标不存在与无权访问的差异；管理员操作失败也记录安全日志（不含敏感内容）；traceId 关联应用日志与审计（审计记录 traceId 可追踪）。

## 后果

### 正面

- 治理动作与审计严格原子，满足“所有治理动作写审计”，防止无审计操作；
- `admin` 作为编排模块符合 Task 1.4 的 E30–E39 边，未新增模块依赖；
- 目标模块保留自身状态机与业务规则，admin 不侵入领域；
- 只追加审计与脱敏字段降低隐私泄露和篡改风险；
- 暂停/恢复与搜索同事务一致，公开页/搜索/收藏立即正确；
- P2 社区审核可复用同一模式，避免二次设计。

### 负面 / 权衡

- 与 ADR-0002 一样，这是跨模块本地事务白名单；新增其他治理动作时仍需遵循此模式（admin 公开治理命令 + 审计同事务），不要绕过；
- 单数据库事务下审计写入失败会回滚治理动作，管理员需重试；这是有意的安全优先权衡；
- 只追加在应用层可保证，但数据库超级用户仍可修改；生产化需数据库权限/触发器/WORM 存储，超出 MVP；
- 管理员读取台账不写审计可能存在审计盲区，按后续安全任务决定高风险读取审计；
- 对已发布展馆的审核状态显示文案需 Task 6.12/前端统一，架构只规定状态与可见性规则。

## 替代方案

| 方案 | 不选原因 |
| --- | --- |
| `admin` 直接 SQL 更新业务表 | 绕过领域状态机、校验与事件，违反 Task 1.4 明确禁止 |
| 先执行业务命令提交，再异步写审计 | 审计失败/进程崩溃会出现无审计治理动作；不满足治理原子性 |
| 在目标模块中写审计 | 会让业务模块依赖 `admin`（禁止依赖方向），且审计分散不可治理 |
| 把审计放应用日志/外部系统 | MVP 无外部日志服务；`AuditEntry` 需要可查询、与动作同事务；日志也不可替代正式审计表 |
| 管理员可冒充所有者编辑内容 | 违反 Task 1.6 限制与最小权限原则 |
| 允许普通用户访问 `/admin` 但前端隐藏数据 | 服务端必须鉴权，前端守卫仅为体验；API 仍严格 ADMIN |
| 为审核单独建微服务 | 超出 MVP，增加部署和一致性复杂性与模块化单体目标冲突 |

## 合规、边界与验收映射

- `AD-01`：仅 ADMIN 可访问 `/admin`，非 ADMIN 不泄露管理数据；
- `AD-02`：暂停/恢复虚拟展馆，暂停后公开页立即不可见或显示审核状态，恢复按原状态可见，每次动作写审计；
- `AD-03`：`/sources` 公开来源/许可/署名/数据状态说明（与 admin 审核审计区分）；
- `AD-P1-01`：若实现，`/admin/sources` 只读展示 SourceRecord/RightsRecord，不提供绕过门禁的编辑；
- `I-04`：审计/响应/日志不含敏感个人数据或密钥；`G-02`：403/404 不泄露存在性。

## 验证方式

- 集成测试：
  - 非 ADMIN 访问 `/api/v1/admin/**` 返回 403/404 且响应不含管理数据；普通用户直接调用暂停接口被拒；
  - 管理员暂停已发布虚拟展馆成功：状态 `SUSPENDED`，公开 API 404/审核态，搜索立即消失，`audit_entry` 新增一条含 actor/action/target/reason/traceId；
  - 模拟写审计失败（或目标命令非法状态）→ 整个事务回滚，展馆状态/搜索不变；
  - 恢复仅对 `SUSPENDED` 生效；`SUSPENDED` 展馆恢复为原 `PUBLISHED`，搜索重建；草稿/撤回展馆不能恢复为公开；
  - 尝试更新/删除 `AuditEntry` 无应用接口（编译/反射测试）且（若启用 DB 保护）数据库拒绝；审计查询分页上限与过滤正确；
  - 管理员不能通过修改 DTO 改展馆正文（无此命令）；
  - 审计日志/响应无密码/Cookie/token/邮箱明文；
- E2E：管理员登录→`/admin/moderation` 暂停展馆→匿名用户打开公开链接不可见→搜索无结果→恢复→公开可见；`/admin/audit` 可查记录；普通用户访问 `/admin` 显示 403/404 且无数据；
- 审计列表性能/分页测试（种子规模）。

## 参考来源

- Task 1.4 模块职责与 E30–E39 治理边：[`MODULE_BOUNDARIES.md`](../architecture/MODULE_BOUNDARIES.md)；[`module-dependency-index.csv`](../architecture/module-dependency-index.csv)
- Task 1.6 管理验收项：[`mvp-acceptance-index.csv`](../product/mvp-acceptance-index.csv)
- 系统架构治理流：[`SYSTEM_ARCHITECTURE.md`](../architecture/SYSTEM_ARCHITECTURE.md) 第 8.3/8.5 节
- 事务白名单：[`ADR-0002`](ADR-0002-modular-monolith-and-boundary-enforcement.md)；同步搜索一致性：[`ADR-0007`](ADR-0007-search-projection-and-consistency.md)
