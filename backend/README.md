# ATLAS Backend — Task 1.8 初始工程脚手架

这是 ATLAS 的单 Maven 模块后端骨架，基于 **Java 25 LTS + Spring Boot 4.2.1 + Spring Modulith 2.2.0**。当前只交付：

- `com.atlas.AtlasApplication` 启动类（`@SpringBootApplication` + `@Modulithic(sharedModules = "shared")`）；
- 外层开放模块 `app`、共享模块 `shared/api`，以及 11 个业务/支撑模块的 `api` / `internal` 包骨架（`identity`、`media`、`museum`、`roam`、`atlas`、`chronicle`、`collection`、`community`、`notification`、`search`、`admin`）；
- Spring Boot Actuator 只暴露 `/actuator/health`，不连接数据库、不提供业务 API、不接入认证或外部数据；
- 基础测试：上下文启动、Modulith 模块结构与边界校验、Actuator 在线检查与未暴露端点检查。

## 环境要求

- JDK 25（本机已安装 Eclipse Temurin 25.0.5.1+2：`D:\Tools\Java\jdk-25.0.5.1+2`）；
- Maven 3.9.9 或使用仓库内 Maven Wrapper（`mvnw.cmd` / `mvnw`）；
- 首次构建需要网络下载 Maven 依赖。

## 常用命令

在 `backend/` 目录执行（PowerShell）：

```powershell
$env:JAVA_HOME = 'D:\Tools\Java\jdk-25.0.5.1+2'
$env:Path = "$env:JAVA_HOME\bin;$env:Path"

# 使用本机 Maven 3.9.9
mvn test
mvn -DskipTests package
java -jar target\atlas-backend-0.1.0-SNAPSHOT.jar

# 或使用 Maven Wrapper（首次会下载 Maven 3.9.9 发行包）
.\mvnw.cmd test
```

启动后访问 <http://127.0.0.1:8080/actuator/health>，应返回 `{"status":"UP", ...}`；`/actuator/env`、`/actuator/beans` 与其他未授权端点不可访问，`/api/v1/**` 当前不存在（404）。

## 当前阶段边界

- 不包含数据库、Flyway 迁移、Spring Security、会话/角色权限、对象存储与外部 API 适配；
- 不包含业务实体、控制器、DTO 或业务规则；后续任务按 `docs/architecture/SYSTEM_ARCHITECTURE.md` 与 `docs/decisions/ADR-0001`–`ADR-0012` 接入；
- `frontend/` 的 Vite 开发/预览服务器将 `/api` 与 `/actuator` 代理到 `http://127.0.0.1:8080`；`/about` 页面显示后端骨架在线/离线状态。
