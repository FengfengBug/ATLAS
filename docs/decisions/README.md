# ATLAS 架构决策记录（ADR）

> 目录版本：v1.0（Task 1.7 交付）\
> 更新日期：2026-12-22\
> 当前状态：**已接受**（用户 2026-12-22 回复「继续1.8」视为验收通过）\
> 关联总纲：[`../architecture/SYSTEM_ARCHITECTURE.md`](../architecture/SYSTEM_ARCHITECTURE.md)、[`../architecture/VERSION_MATRIX.md`](../architecture/VERSION_MATRIX.md)、[`../architecture/version-matrix.csv`](../architecture/version-matrix.csv)

---

## 1. 本目录用途

`docs/decisions/` 记录 ATLAS 的长期架构决策。每篇 ADR 说明**当时的问题、考虑过的方案、最终决定、后果与验证方式**，用于：

- 让后续任务（Task 1.8、阶段二/三及后续模块）不必重新争论已定事项；
- 在代码实现与文档不一致时可追溯“为什么这样定”；
- 用户验收时逐篇检查架构取舍与边界；
- 未来变更时以新 ADR 取代旧 ADR，而不是悄悄修改历史。

Task 1.7 共形成 **12 篇 ADR**，对应 `MVP_SCOPE_AND_ACCEPTANCE.md` 第 9.3 节列出的全部架构待决问题。

---

## 2. ADR 索引

| 编号 | 标题 | 主题 | 状态 | 主要影响任务 |
| --- | --- | --- | --- | --- |
| [ADR-0001](ADR-0001-technology-stack-and-version-baseline.md) | 技术栈与版本基线 | 后端/前端/数据库/对象存储版本、兼容性与回退 | 已接受 | 3.1、3.3、3.5、3.7 |
| [ADR-0002](ADR-0002-modular-monolith-and-boundary-enforcement.md) | 模块化单体、外层 `app` 与边界强制 | 模块化单体、包结构、Modulith/ArchUnit、跨模块协作与事务白名单 | 已接受 | 3.1、3.4、全部模块 |
| [ADR-0003](ADR-0003-persistence-schema-ownership-and-migrations.md) | PostgreSQL schema 所有权、JPA/JdbcClient 与 Flyway | 每模块独立 schema、禁止跨模块 FK/JOIN、主键/slug、迁移规则 | 已接受 | 3.4、3.5 及各数据任务 |
| [ADR-0004](ADR-0004-session-authentication-authorization-and-creator-grant.md) | 会话认证、角色模型与首次建馆授予 CREATOR | Cookie 会话 + JDBC、CSRF、Argon2id、角色、首次建馆事务编排 | 已接受 | 3.3、8.1、8.2 |
| [ADR-0005](ADR-0005-rest-api-contract-and-error-model.md) | REST `/api/v1`、OpenAPI 3.1 与 RFC 9457 错误模型 | 资源/分页/版本、ProblemDetail、稳定错误码、输入安全、CSP | 已接受 | 3.6 及全部 API |
| [ADR-0006](ADR-0006-external-data-adapters-cache-and-degradation.md) | 外部数据适配、持久快照与降级 | 请求路径零外部调用、超时/重试/白名单、快照与数据状态、瓦片直连 | 已接受 | 4.1–4.5、5.1、5.6、7.1 |
| [ADR-0007](ADR-0007-search-projection-and-consistency.md) | 搜索投影、公开可见性与同步事务一致性 | `search_document`、事务内同步事件、撤回即移除、pg_trgm、重建 | 已接受 | 3.6、4.8、各内容发布任务 |
| [ADR-0008](ADR-0008-collection-entityref-and-cross-module-read-ports.md) | 收藏 `EntityRef`、快照与跨模块 SPI | `EntityRef`+快照、`EntitySummaryResolver` 实现在 `app`、不可用降级 | 已接受 | 3.4、8.3、5.7 |
| [ADR-0009](ADR-0009-media-object-storage-upload-and-rights-gate.md) | 对象存储、上传校验与版权/来源门禁 | RustFS 私有桶、上传限额/解码去 EXIF、后端媒体代理、权利/来源门禁 | 已接受 | 3.7、6.5、6.6、6.9、8.3 |
| [ADR-0010](ADR-0010-admin-governance-and-audit.md) | 管理治理编排与只追加审计 | ADMIN 经公开治理命令 + 同事务 `AuditEntry`、不可冒充所有者 | 已接受 | 8.7、9.3、9.4 |
| [ADR-0011](ADR-0011-frontend-rendering-and-webgl-fallback.md) | 前端渲染边界、地图/3D 与 WebGL 降级 | MapLibre/R3F 分工、先检测再懒加载、等价 DOM 降级、动效与无障碍 | 已接受 | 2.3–2.9、3.3、9.5–9.8 |
| [ADR-0012](ADR-0012-local-runtime-compose-and-testing.md) | 本地运行 Compose、配置与测试/CI 门禁 | 本地拓扑、环境变量校验、测试金字塔、CI 阶段、无 Docker 的 R-21 | 已接受 | 3.1–3.8、9.10 |

---

## 3. 状态与治理规则

### 3.1 状态定义

| 状态 | 含义 |
| --- | --- |
| 提议中 | 正在讨论，尚未作为实现依据 |
| **已接受** | 用户验收通过并生效；后续变更按治理规则新增/取代 ADR（Task 1.7 的 12 篇 ADR 均已接受） |
| 已接受 | 用户验收通过，作为后续实现与验收依据 |
| 已取代 | 被更新 ADR 取代，保留历史；新 ADR 需引用旧编号与取代原因 |
| 已废弃 | 决定不再适用且无替代（保留历史） |

> Task 1.7 已通过用户验收（2026-12-22 回复「继续1.8」）；12 篇 ADR 状态已更新为「已接受」，可作为 Task 1.8 及后续任务的架构事实来源。

### 3.2 新增/修改 ADR 的规则

1. 文件名：`ADR-<四位递增编号>-<英文 kebab-case 主题>.md`；编号不复用、不删除历史文件；
2. 任何以下变化必须先写/更新 ADR，再改 `module-dependency-index.csv`、`VERSION_MATRIX.md`/CSV、架构文档或代码：
   - 新增/删除模块依赖边或改变数据所有权；
   - 改变跨模块事务边界白名单；
   - 技术栈主版本/minor 升级（补丁安全升级除外）；
   - 认证/会话/权限模型变化；
   - 外部数据源新增/撤销、缓存/降级策略变化；
   - 搜索、媒体上传、对象存储、前端渲染降级方案变化；
3. 每篇 ADR 必须包含：元数据（编号/状态/日期/影响任务/关联验收）、背景、决策、后果（正面/负面）、替代方案及不选原因、合规/边界映射、验证方式、参考来源；
4. ADR 冲突处理：新 ADR 取代旧 ADR 时，在旧 ADR 顶部加“已被 ADR-XXXX 取代”的状态更新；不得同时存在两篇相互矛盾且都标记“已接受/待用户验收”的 ADR；
5. 验证方式必须可执行：给出对应 Task 3.4 架构测试、集成测试、E2E、走查或命令行校验，而不是仅口头描述。

### 3.3 与模块依赖索引的关系

- `docs/architecture/module-dependency-index.csv` 的 E01–E39 是跨模块依赖的**机器可校验事实源**；
- Task 1.7 的 12 篇 ADR **不新增任何模块依赖边**，也不删除/改写 E01–E39；`app` 是外层组合根，不是新业务模块；
- `collection` 使用的 `EntitySummaryResolver` SPI 定义在 `collection` 自身，实现位于 `app.adapter`，因此不会产生 `collection → 核心模块` 的反向依赖；
- `identity` 的 CREATOR 授予与 `museum` 的建馆由 `app` 用例在同一白名单事务中编排，不新增 `museum → identity` 边；
- `admin` 对业务模块的治理编排属于已有 E30–E39 边范围内的公开 `api` 调用；
- 任何未来新增依赖边必须先更新 CSV、架构文档和 ArchUnit 允许清单，再实现。

### 3.4 与版本矩阵的关系

- `docs/architecture/version-matrix.csv` 是版本选型的结构化索引；ADR-0001 记录总体策略；
- Task 3.1/3.3/3.5/3.7 锁定精确补丁后，须回填 version-matrix.csv 的锁定结果；同 minor 补丁升级记录到 WORKLOG 与 CSV，不新写 ADR；跨 minor/major 必须新 ADR；
- 实际实现中若发现版本兼容性阻塞，按 ADR-0001 的回退组合（Boot 4.1.4 + Modulith 2.1.3）执行并记录，不静默降级或混搭。

### 3.5 与 Task 1.6 第 9.3 节的对应关系

| Task 1.6 待决问题 | 决策 ADR |
| --- | --- |
| 持久化所有权与 `SourceRecord`/`RightsRecord` 校验位置 | ADR-0003、ADR-0009 |
| 认证/会话/角色与首次建馆授予 CREATOR | ADR-0004 |
| 外部 API 超时/退避/缓存/降级 | ADR-0006 |
| 搜索投影、收藏 `EntityRef`、审计、上传存储 | ADR-0007、ADR-0008、ADR-0009、ADR-0010 |
| WebGL/地图降级、对象存储、媒体去重校验 | ADR-0009、ADR-0011 |
| 本地可复现启动与 CI/无 Docker 替代 | ADR-0012 |

---

## 4. 参考模板

```markdown
# ADR-XXXX：标题

> 状态：已接受 | 日期：YYYY-MM-DD | 决策类型：...
> 影响任务：... | 关联验收：...
> 上游依据：...

## 背景
## 决策
## 后果
### 正面
### 负面 / 权衡
## 替代方案
## 合规、边界与验收映射
## 验证方式
## 参考来源
```

---

*本目录为 Task 1.7 交付物，已于 2026-12-22 通过用户验收，12 篇 ADR 状态为「已接受」；`docs/decisions/.gitkeep` 已随 ADR 落盘移除。*
