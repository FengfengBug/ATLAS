# ADR-0004：会话认证、角色模型与首次建馆授予 CREATOR

> 状态：待用户验收\
> 日期：2026-12-22\
> 决策类型：安全 / 认证授权 / 跨模块用例\
> 影响任务：Task 3.3、8.1、8.2、9.3、9.4\
> 关联验收：`I-01`、`I-02`、`I-03`、`I-04`、`MV-01`、`AD-01`\
> 上游依据：[`MVP_SCOPE_AND_ACCEPTANCE.md`](../product/MVP_SCOPE_AND_ACCEPTANCE.md) 第 3.1、9.3 节；[`SYSTEM_ARCHITECTURE.md`](../architecture/SYSTEM_ARCHITECTURE.md) 第 5 节；[`VERSION_MATRIX.md`](../architecture/VERSION_MATRIX.md)

## 背景

ATLAS 需要注册/登录/退出、`EXPLORER`/`CREATOR`/`ADMIN` 三类角色与资源所有权；MVP 不要求第三方登录、找回密码、公开个人主页（P2）。Task 1.6 明确一条简化规则：注册默认 `EXPLORER`；登录用户首次创建虚拟展馆时由服务端授予 `CREATOR`（仅本人创作，不授予 ADMIN），并写审计/用户历史；ADMIN 仅经环境变量/启动种子产生。该规则与 Task 1.4 的 `museum` 无 `identity` 依赖边、“一次事务只修改一个模块”需要协调；Task 1.6 第 9.3 节要求说明可替换性。

## 决策

### 1. 会话认证方案

- 使用 **Spring Security 7 + Spring Session JDBC**（PostgreSQL `platform`  schema）；服务端会话，**不采用 JWT**、不引入 Redis；
- 会话 Cookie 名称 `ATLAS_SESSION`：`HttpOnly=true`、`SameSite=Lax`、`Path=/`，生产 profile `Secure=true`；仅同源（开发经 Vite 代理，生产由 Spring Boot 同源托管 SPA）；
- 登录成功轮换会话 ID（session fixation protection）；默认空闲 8 小时过期（可配置）；退出立即失效并删除服务端会话；用户被停用（后续 Task 8.2/8.7）时受保护请求/写请求被拒绝并使其会话失效；
- 密码使用 **Argon2id**（Spring Security `Argon2PasswordEncoder`；引入 BouncyCastle 依赖并由安全库统一锁版本）；长度 8–128，服务端校验和规范化；仅保存不可逆哈希；不记录明文/回显；
- 登录/注册端点为 JSON REST（位于 `app.web` / `app.security`）；禁用表单登录、HTTP Basic；未登录访问受保护 API 返回 401 `ATLAS_UNAUTHENTICATED`；
- 登录失败限流：进程内 Caffeine 滑动窗口，同账号+IP 15 分钟失败 5 次锁定 15 分钟，统一 401（账号不存在与密码错误不可区分）与 429 `ATLAS_AUTH_RATE_LIMITED`；注册按 IP 限流；多实例化后再迁移到共享限流；
- `returnTo` 只允许站内路径白名单（以单斜杠开头、拒绝 `//` 和编码绕过与外站协议），不满足则回退 `/` 或 `/me`。

### 2. CSRF 与浏览器安全

- `CookieCsrfTokenRepository` 写可读 Cookie `XSRF-TOKEN`（不含机密，仅双提交令牌）；前端写请求读取 Cookie 并设置 `X-XSRF-TOKEN` 头；
- 所有非 GET 请求（含登录/注册/退出）校验 CSRF；CSRF 失败返回 403 `ATLAS_CSRF_INVALID`；
- CORS 不开放跨域（同源）；登录/注册/写接口限流，错误响应不泄露账号是否存在；安全响应头与 CSP 见 ADR-0005。

### 3. 角色与授权

- 角色集合：`EXPLORER`（默认）、`CREATOR`（能力角色）、`ADMIN`（治理角色）；一个用户始终至少拥有 `EXPLORER`，可叠加 `CREATOR`/`ADMIN`；
- 普通注册/个人资料接口永不接受客户端提交的角色/能力字段；`ADMIN` 仅通过显式启动种子任务（环境变量 `ATLAS_BOOTSTRAP_ADMIN_EMAIL`/`ATLAS_BOOTSTRAP_ADMIN_PASSWORD`）在系统不存在 ADMIN 时创建一次，不写入日志或仓库；
- 授权层次：路由/方法级角色门禁（`/api/v1/admin/**` 限 ADMIN，`/api/v1/auth/**` 按端点开放）、服务端用例所有权（`ownerId == currentUserId`）、仓储公开查询强制过滤发布/审核状态；
- 非所有者访问私有草稿/路线/笔记/展馆统一返回 404（或通用无权限）避免存在性泄露；ADMIN 不能冒充所有者改正文，也不能直接改表。

### 4. 首次创建虚拟展馆授予 `CREATOR`

- **唯一授予入口**：`identity.api.UserCapabilityService.grantCreatorIfAbsent(UserId userId)`；幂等（唯一约束保证同一用户只授予一次），记录 `capability_grants` 用户历史（`userId`、理由 `FIRST_VIRTUAL_PAVILION`、授予时间、是否首次授予、`requestId`）；不授予任何 ADMIN 权限；
- **用例编排**：`app.usecase.CreateVirtualPavilionUseCase` 在单一本地事务（白名单例外，见 ADR-0002）中：
  1. 调用 `UserCapabilityService.grantCreatorIfAbsent(userId)`；
  2. 调用 `museum.api.VirtualPavilionCommandService.createDraft(userId, cmd)`；
  3. 任一步失败整体回滚（不会出现有展馆无 CREATOR 或反之）；
- HTTP 层要求已登录即可进入创建接口（不预先要求 CREATOR），由服务端用例负责首次授予；后续编辑/发布/撤回接口要求 `CREATOR` 且校验所有权；发布接口再次校验当前主体具备 CREATOR（防止旧会话缓存）；下一次请求 Spring Security 从身份服务加载新权限；
- 不新增 `museum → identity` 依赖边，`identity` 仍是能力唯一所有者，`museum` 仍是展馆唯一所有者；
- **可替换性**：Task 8.2 可将触发方式替换为邀请/申请/人工审核，只需更改调用 `UserCapabilityService.grantCreatorIfAbsent` 的用例；`UserCapabilityService`、能力表与公开 API 保持不变，历史记录可追溯。

## 后果

### 正面

- 服务端可撤销会话，安全性高于长期 JWT；无 Redis 降低本地依赖；
- 不区分“账号不存在/密码错误”降低账号枚举；
- Argon2id 抗 GPU 破解，符合现代口令存储实践；
- CREATOR 规则与原子建馆结合，不新增模块依赖，权限与历史由 `identity` 单一归属；
- 后续 Task 8.2 可替换获取方式而不破坏已有 API/数据。

### 负面 / 权衡

- 进程内登录限流在单实例有效，多实例后需共享存储（如未来 Redis 或数据库表）；MVP 单实例可接受并已记录；
- 服务端会话依赖数据库，DB 故障时登录/会话不可用；与 DB 故障整体不可用一致，无额外风险；
- Argon2id 增加 BouncyCastle 依赖与单次登录 CPU 成本，需合理配置参数（Task 8.1 用基准验证，避免过高阻塞；可结合登录限流缓解）；
- Cookie + CSRF 配置需前端正确携带头，开发环境必须使用同源代理，不能随意跨端口直连；
- 应用层白名单事务依赖本地 PostgreSQL 事务管理；未来若拆库则需改为 saga/补偿并新写 ADR；
- 启动种子管理员依赖环境变量，若用户漏配则 `/admin` 无管理员可用，README 需明确步骤。

## 替代方案

| 方案 | 不选原因 |
| --- | --- |
| JWT / 无状态令牌 | 难以即时撤销会话、需要密钥轮换与刷新逻辑、token 存前端 localStorage 有 XSS 风险；会话语义对本项目足够 |
| Spring Session Redis | 增加中间件依赖与本地环境成本；JDBC 复用 PostgreSQL 已足够 |
| 由 `museum` 直接调用 `identity` 授予 CREATOR | 需要新增 `museum → identity` 依赖边，偏离 Task 1.4 边界；且边界归属不如 `app` 用例清晰 |
| 用应用事件异步授予 CREATOR | 建馆后立即编辑/发布可能无权限，需要重试/延迟与失败补偿；用户体验与测试复杂 |
| 允许用户注册时选择 CREATOR | 违反 Task 1.6 简化规则与角色服务端控制；容易产生越权 |
| 默认 ADMIN/固定管理员密码 | 严重安全风险，公开仓库会泄露凭据；采用环境变量首启种子 |
| 登录失败无限尝试 | 账号暴力破解风险；采用限流+统一错误提示 |

## 合规、边界与验收映射

- `I-01`：唯一用户名/邮箱、密码哈希、会话失效、退出不可访问；
- `I-02`：默认 EXPLORER、首次建馆服务端授予 CREATOR 且不授予 ADMIN、写入用户历史；
- `I-03`/`I-04`：CSRF、越权、输入校验、日志/响应不含敏感信息、API key/环境变量约定；
- `MV-01`：首次建馆自动获得 CREATOR；`AD-01`：非 ADMIN 不暴露管理数据；
- 不改变 `identity` 仅依赖 `shared` 的 E01 边；不新增依赖。

## 验证方式

- 集成测试（Testcontainers + MockMvc）：
  - 注册重复用户名/邮箱拒绝；登录成功/失败/退出；退出后访问 `/api/v1/auth/me` 401；
  - 密码字段哈希非明文、日志捕获中无密码/Cookie/邮箱；
  - CSRF：无头写请求 403，带正确双提交头成功；
  - 限流：连续失败触发 429，账号存在/不存在响应一致；
  - 首次建馆：新 EXPLORER 调用创建成功且授予 CREATOR；并发首次建馆只产生一条能力授予记录；模拟 museum 创建失败时能力授予回滚不存在；
  - 非所有者访问私有草稿返回 404；非 ADMIN 访问 `/api/v1/admin/**` 403/404 且无管理数据；
  - 环境变量种子管理员：仅首次创建、不输出密码；
- E2E：注册→登录→建馆→刷新后可见 CREATOR 权限→发布→撤回；退出后受保护页面跳回登录；
- 安全测试：XSS 输入转义、越权用例、返回头检查（`Set-Cookie` 属性、CSP、无堆栈）。

## 参考来源

- Spring Security 7 文档：<https://docs.spring.io/spring-security/reference/>
- Spring Session JDBC：<https://docs.spring.io/spring-session/reference/>
- Argon2 与 Spring Security 密码编码：<https://docs.spring.io/spring-security/reference/features/authentication/password-storage.html>
- OWASP Password Storage Cheat Sheet：<https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html>
- Task 1.6 角色与简化规则：[`MVP_SCOPE_AND_ACCEPTANCE.md`](../product/MVP_SCOPE_AND_ACCEPTANCE.md) 第 3.1 节
- 白名单事务决策：[`ADR-0002`](ADR-0002-modular-monolith-and-boundary-enforcement.md)
