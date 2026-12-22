# ADR-0005：REST `/api/v1`、OpenAPI 3.1 与 RFC 9457 错误模型

> 状态：待用户验收\
> 日期：2026-12-22\
> 决策类型：接口风格 / 错误契约 / API 文档\
> 影响任务：Task 3.6 及所有暴露 API 的模块任务\
> 关联验收：`G-02`、`I-03`、`I-04`、`S-03`、`Q-02`、`Q-03`\
> 上游依据：[`PROJECT_GUIDE.md`](../../PROJECT_GUIDE.md) 第 9 节；[`SYSTEM_ARCHITECTURE.md`](../architecture/SYSTEM_ARCHITECTURE.md) 第 6 节；[`navigation-route-index.csv`](../design/navigation-route-index.csv)

## 背景

ATLAS 前端为 React SPA，需要稳定、可预测、可自动生成类型并便于测试的后端接口。任务要求统一错误处理、输入校验、不泄露内部信息、支持分页与权限错误语义；springdoc 官网兼容表显示 3.2.1–3.3.x 适配 Spring Boot 4.2。需要决定：REST 还是 GraphQL；错误响应是自定义 envelope 还是标准 ProblemDetail；如何描述 API 与前端类型同步；403 与 404 的防信息泄露策略；安全响应头如何与 MapLibre/SPA 兼容。

## 决策

1. **RESTful JSON API，前缀 `/api/v1`**：
   - 资源名复数 kebab-case（例：`/api/v1/museum/virtual/pavilions`、`/api/v1/roam/cities/{citySlug}/routes`、`/api/v1/admin/audit`）；
   - JSON UTF-8；请求/响应 DTO 与领域实体分离，Controller 永不返回 JPA 实体；
   - 破坏性变更递增 `/api/v2`；同版本仅允许向后兼容的新增字段；废弃字段/端点预先在 OpenAPI 标注废弃并保留至少一个任务周期。
2. **认证与安全端点**（位于 `app.web`/`app.security`）：
   - `POST /api/v1/auth/register`；`POST /api/v1/auth/login`；`POST /api/v1/auth/logout`；`GET /api/v1/auth/me`；
   - 写请求需要 Cookie 会话 + `X-XSRF-TOKEN`；`GET /api/v1/auth/me` 返回公开/自身字段（不含邮箱给他人、不含密码/令牌）；登录/注册/退出详见 ADR-0004。
3. **分页、过滤与时间**：
   - `page`（0-based，默认 0）+ `size`（默认 20，列表最大 100，搜索最大 50）；响应包含 `items`、`page`、`size`、`total`、`hasNext`（或等价游标，但 MVP 统一页码分页并设上限）；
   - `sort` 仅接受各端点白名单字段；过滤参数显式文档化；
   - 时间用 ISO-8601 带偏移/UTC，服务端存 UTC；历史日期由结构化起止+近似标志表示；地理坐标 WGS84。
4. **错误模型：RFC 9457 Problem Details**（`application/problem+json`）：
   - 标准字段 `type`（`urn:atlas:problem:<slug>`）、`title`、`status`、`detail`、`instance`；
   - 扩展字段：`code`（稳定业务错误码，如 `ATLAS_VALIDATION_FAILED`、`ATLAS_RIGHTS_INVALID`、`ATLAS_SOURCE_REQUIRED`、`ATLAS_VERSION_CONFLICT`、`ATLAS_NOT_FOUND`）、`traceId`、可选 `errors[]`（`field`、`code`、`message`）；
   - 映射：400 校验/格式；401 未认证/凭据错误（统一不可区分）；403 角色/CSRF/限流（429 单独）；404 不存在/未公开/非所有者私有资源（不泄露存在性）；409 版本冲突/重复/非法状态；413 体积超限；415 媒体类型不支持；422 版权/来源/发布门禁；429 限流；500 内部错误；
   - 全局 `@RestControllerAdvice` 位于 `app.web`，将领域 `DomainError`/校验异常/安全异常映射为 ProblemDetail；绝不返回堆栈、SQL、内部类名、密钥或完整邮箱；所有 500 响应带 `traceId`，服务端日志可对应。
5. **API 文档与类型生成**：
   - springdoc-openapi **3.3.0** 生成 **OpenAPI 3.1**；开发/文档 profile 暴露 `/v3/api-docs` 与可选 Swagger UI；生产默认关闭或仅 ADMIN；
   - 前端在 Task 3.6 使用 `openapi-typescript` 从 OpenAPI 生成 TS 类型（构建/校验脚本），前端不手写重复 DTO 定义；生成产物与契约不一致时 CI 失败；
   - OpenAPI 标注认证方式（Cookie + CSRF）、分页参数、错误 schema（ProblemDetail）与废弃标记。
6. **输入校验与输出安全**：
   - Bean Validation（Jakarta Validation）在 DTO 上声明类型/长度/格式/范围；服务端再次校验关键业务不变量（不能只靠前端）；
   - JSON 解析禁用多态默认类型（Jackson 不启用 default typing）；请求体大小上限由容器/过滤器限制；文件上传额外限制 5 MiB（ADR-0009）；
   - 文本输出由 React 自动转义；后端不拼接 HTML；不返回 `dangerouslySetInnerHTML` 所需未净化内容；错误 `detail` 仅面向用户的安全文案；
   - 查询参数/路径参数规范化，避免日志注入与 CRLF。
7. **安全响应头与 CSP**：
   - Spring Security 默认头 + 自定义 CSP；`frame-ancestors 'none'`；`X-Content-Type-Options: nosniff`；`Referrer-Policy: strict-origin-when-cross-origin`；生产 HSTS；
   - CSP 默认 `default-src 'self'`，按实际配置白名单 MapLibre 瓦片/样式主机（如 OpenFreeMap/OSM 瓦片域名）、`img-src 'self' data: blob:` + 瓦片主机、`script-src 'self'`、`connect-src 'self'` + 地图瓦片主机、`worker-src 'self' blob:`（MapLibre worker）、`style-src 'self' 'unsafe-inline'` 仅在实测确需时保留并记录原因；
   - Task 3.3/3.6 必须用真实 SPA + MapLibre 页面验证 CSP，不能用 `*` 放宽；CSP 变更走评审并更新本 ADR/配置。
8. **错误状态页面**：前端 404/403/500 页面显示所属世界、搜索/首页/返回入口，不显示堆栈/内部信息（对应 `G-02`）。

## 后果

### 正面

- 统一 ProblemDetail + 稳定 `code` 让前端与自动化测试可精确断言错误，不依赖易变中文文案；
- OpenAPI 3.1 + 生成 TS 类型降低前后端 DTO 漂移；
- 404 防存在性泄露、统一登录失败提示、CSP 等安全基线明确；
- 分页上限防止一次拉取无限结果，符合 `S-03` 与 `Q-04`；
- REST 风格简单直观，浏览器 DevTools、curl、Playwright 调试方便。

### 负面 / 权衡

- REST 前端组合多个资源可能需要多次请求（如详情页跨模块摘要）；通过 `app` BFF 聚合接口与 TanStack Query 并行请求缓解，不引入 GraphQL 复杂度；
- ProblemDetail + `code` 需要全局异常映射与常量治理，团队需遵守新增错误码登记；
- 手写 OpenAPI 注解有维护成本；Task 3.6 采用注解/生成结合，CI 校验契约差异；
- CSP 对 MapLibre worker/瓦片域名需精确配置，初期调试成本略高，但避免生产放宽到 `*`；
- `/api/v1` 版本前缀在演示项目看似冗余，但为未来前端缓存/兼容保留清晰边界。

## 替代方案

| 方案 | 不选原因 |
| --- | --- |
| GraphQL | 学习/调试/权限/复杂度高，MVP 数据模型与页面固定，REST 足够；Task 1.6 路由/验收面向页面 API |
| gRPC | 浏览器支持需代理/grpc-web，偏离 SPA 简单契约 |
| 自定义 `{success, data, error}` 包装 | 不是标准，HTTP 状态语义弱；ProblemDetail 是 RFC 标准且 Spring 原生支持 |
| 全部返回 200 + 错误码 | 违反 HTTP 语义，缓存/监控/客户端拦截难处理 |
| 不设分页上限 | 易造成大响应/DoS，不满足 `S-03` 边界 |
| 使用 CORS 通配 `*` 允许跨域 | 与同源 Cookie 会话/CSRF 简化冲突，增加安全面；开发用 Vite 代理 |
| CSP 使用 `unsafe-eval`/`*` | 降低 XSS 防护，MapLibre 生产构建无需 eval；按实际域名白名单验证 |

## 合规、边界与验收映射

- `G-02`：404/403/500 无内部细节；`I-03`：输入校验、SQL 注入/XSS/CSRF/越权基础拦截；`I-04`：不泄露敏感信息；`S-03`：结果上限/空态；
- 接口不替代模块边界：Controller 只做 DTO/参数与调用公开 `api`；业务错误由模块 `DomainError`/错误码定义，`app` 只映射；
- OpenAPI 文档不暴露内部类名、数据库 schema 或敏感配置。

## 验证方式

- Task 3.6：契约测试对比运行中的 `/v3/api-docs` 与预期；生成 TS 类型并执行 `tsc --noEmit`；
- 集成测试：逐类错误场景断言 HTTP 状态、`Content-Type: application/problem+json`、`code`、`traceId`、响应体不含堆栈/字段；
- 安全测试：无 CSRF 写请求 403；跨站 returnTo 被拒；SQL 注入/XSS 测试输入被安全处理；CSP 响应头检查；
- E2E：404/403/500 页面入口可达且无敏感内容；分页/上限行为正确；
- 构建验证：`npm run build` 产物无内联 eval 需求，MapLibre 页面在 CSP 下正常渲染（Task 3.6/9.6 走查）。

## 参考来源

- RFC 9457 Problem Details for HTTP APIs：<https://www.rfc-editor.org/rfc/rfc9457>
- Spring Framework ProblemDetail：<https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-ann-rest-exceptions.html>
- springdoc-openapi 与兼容矩阵：<https://springdoc.org/>
- OpenAPI 3.1 规范：<https://spec.openapis.org/oas/v3.1.1.html>
- OWASP REST Security Cheat Sheet：<https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html>
- Content Security Policy：<https://developer.mozilla.org/en-US/docs/Web/HTTP/CSP>
- 系统架构 API 约定：[`SYSTEM_ARCHITECTURE.md`](../architecture/SYSTEM_ARCHITECTURE.md) 第 6 节
