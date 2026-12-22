# ADR-0001：技术栈与版本基线

> 状态：待用户验收\
> 日期：2026-12-22\
> 决策类型：技术选型与版本治理\
> 影响任务：Task 3.1、3.3、3.5、3.7（锁定精确补丁）及全部模块任务\
> 关联验收：`Q-01`、`Q-03`、`I-01`–`I-04`、`Q-06`\
> 上游依据：[`PROJECT_GUIDE.md`](../../PROJECT_GUIDE.md) 第 9 节；[`VERSION_MATRIX.md`](../architecture/VERSION_MATRIX.md)；[`version-matrix.csv`](../architecture/version-matrix.csv)

## 背景

`PROJECT_GUIDE.md` 只给出了技术方向（Java、Spring Boot 4.x 或 3.5.x、React、PostgreSQL/PostGIS、对象存储、模块化单体等），具体版本与兼容性需在 Task 1.7 核实并冻结。2026-12-22 核查发现：Spring Boot 4.0 OSS 支持已于 2026-12-17 结束；JDK 25 已是 LTS；PostgreSQL 19 刚发布但 Flyway 支持表仍列到 18；MinIO OSS 社区仓库已归档；TypeScript 7.1 仍是 RC；前端与后端生态存在多个版本线需要取舍。同时当前开发机为 JDK 21.0.5、Node 22.23.2、Maven 3.9.9、无 Docker，需要在基线中明确差距与处理任务。

## 决策

采用“**稳定最新线 + BOM 管理 + 最小依赖**”作为 MVP 版本基线，完整清单见 `docs/architecture/version-matrix.csv`（32 行）与 `VERSION_MATRIX.md`：

1. **后端**：JDK 25 LTS（Eclipse Temurin 25）；Spring Boot **4.2.1**；Spring Modulith **2.2.0**；Maven **3.9.9 + Maven Wrapper**；Spring Security / Session / Data JPA / Hibernate ORM 7 / Spatial / Caffeine / Flyway 均使用 Boot 4.2.1 BOM 管理的版本，不人工抢版本；springdoc-openapi **3.3.0**；TwelveMonkeys ImageIO **3.15.3**；AWS SDK for Java v2 S3 **2.58.x**。
2. **回退组合**：若 Task 3.1 发现生态库与 Boot 4.2.1 有阻塞性不兼容，整体回退到 **Spring Boot 4.1.4 + Spring Modulith 2.1.3 + JDK 25 LTS**，并在 ADR/WORKLOG 记录；不允许混搭未验证版本。
3. **数据库**：PostgreSQL **18.7** + PostGIS **3.7.0** + `pg_trgm`；Flyway 使用 `spring-boot-starter-flyway` + `flyway-database-postgresql`。PostgreSQL 19 待 Flyway 官方支持表更新后再评估，不在 MVP 采用。
4. **对象存储**：**RustFS 1.x**（1.0.0 GA 为基线，Task 3.7 固定 tag/digest），Apache 2.0、S3 兼容，替代已归档的 MinIO OSS；通过 `ObjectStoragePort` 隔离。
5. **前端**：Node **24 LTS**；React / React DOM **19.3.0**；TypeScript **6.0.x**（不采用 7.1 RC）；Vite **8.4.0**；React Router **8.5.5**；TanStack Query **5.108.9**；MapLibre GL JS **6.23.1**；@react-three/fiber **9.8.2**（Three.js 用其匹配版本，Task 3.3 锁定）；Motion for React **15.0.3**。
6. **条件依赖**：GSAP + ScrollTrigger、Lenis 不纳入默认依赖，只有原型证明确有复杂滚动叙事需求并经用户确认后才引入；不启用 Next.js、Redux。
7. **明确不引入（MVP）**：Redis、Kafka/RabbitMQ 等消息队列、Elasticsearch、MinIO OSS、TMDB、Nominatim 公共实例、OSRM Demo。
8. **版本锁定规则**：Maven 不使用 `LATEST`/`RELEASE`/版本范围，npm 使用精确版本与 `package-lock.json`；BOM 管理的库不手动覆盖；补丁升级更新 `version-matrix.csv`，跨 minor/major 升级须新增/更新 ADR。
9. **环境差距处理**：JDK 25、Node 24 LTS 与 Docker 在 Task 3.1/3.5/3.7 安装验证；当前 JDK 21/Node 22 不作为最终基线，Docker 缺失记为风险 R-21。

## 后果

### 正面

- 后端采用仍在 OSS 支持期内的 Spring Boot 4.2 线，避免一开始就背负 4.0 停服或 3.5 生命周期后段债务；
- JDK 25 LTS、Node 24 LTS 与 PostgreSQL 18.7 均为成熟稳定版本，适合作为学期/求职项目长期基线；
- Spring Modulith 2.2 与 Boot 4.2 配套，可直接用于模块边界验证；
- 对象存储选择 Apache 2.0 的 RustFS，避开 MinIO 社区版归档与许可不确定性；
- 不引入 Redis/MQ/Elasticsearch，显著降低本地启动复杂度与部署门槛，符合单机可复现目标；
- 明确 TS 6.0 而非 RC，避免构建工具链踩坑。

### 负面 / 权衡

- RustFS 1.x 生态较新，S3 兼容细节与运维资料少于成熟对象存储，Task 3.7 必须实测；
- Spring Boot 4.2 与 Spring Security 7 较新，资料/示例少于 3.x，需要以官方文档为准；
- PostgreSQL 18.7 不是最新大版本，但换取 Flyway/Testcontainers/PostGIS 的确定性；
- 开发机需安装 JDK 25、Node 24 LTS 与 Docker，增加 Task 3.1/3.5 准备工作量；
- 初始依赖版本核查有时效性，Task 3.1/3.3 需再次核对安全补丁。

## 替代方案

| 方案 | 不选原因 |
| --- | --- |
| Spring Boot 3.5.x + JDK 21 | 3.5 已进入生命周期后段，新项目生命周期内会面临升级；Java 25 LTS 支持已成熟 |
| Spring Boot 4.1.4 + Modulith 2.1.3 | 作为回退组合保留；4.2.1 为当前最新补丁且 Modulith 2.2 已 GA，优先 4.2.1 |
| 使用 PostgreSQL 19 | 刚发布 1 个月，Flyway 支持表尚未列出，升级风险大于收益 |
| 继续使用 MinIO OSS | 2026 年社区仓库归档、仅源码分发且不再提供维护型社区镜像，不适合作为新项目唯一依赖 |
| TypeScript 7.1 RC | 不满足只选稳定版原则；TS 6.0 是最后的 JS 实现稳定系列，可后续迁移 TS 7 |
| 引入 Redis + Elasticsearch + MQ | 超出单机 MVP 真实瓶颈，增加运维与本地环境依赖，违背“不堆中间件”原则 |
| 用 GSAP/Lenis 作为默认动效 | 与 Motion 重叠、增加包体与滚动无障碍风险；仅在确有需要时按原型引入 |

## 合规、边界与验收映射

- 不改变 Task 1.4 模块边界与任务清单（79 项不变）；
- 不引入 Task 1.5 拒绝的来源/服务（TMDB、Nominatim 公共实例、OSRM Demo）；
- 版本核查来源均为官方/权威页面，见 `VERSION_MATRIX.md` 第 5 节；
- 验收关联：`Q-01`（可启动/版本固定）、`Q-03`（构建与依赖安全）、`Q-06`（README 环境说明）。

## 验证方式

- Task 3.1：安装 JDK 25，生成 Maven Wrapper，执行 `./mvnw verify` 与 `java -version` 证据；回填精确补丁到 `version-matrix.csv`；
- Task 3.3：安装 Node 24，`npm ci && npm run build && npm run test`；记录实际锁定版本；
- Task 3.5：Compose 启动 PostgreSQL 18/PostGIS，`SELECT version()`、`SELECT PostGIS_Version()`、`CREATE EXTENSION pg_trgm` 验证；Flyway 迁移通过；
- Task 3.7：RustFS 容器健康检查与 S3 Put/Get/Delete/Head/List 集成测试；
- CI/Task 3.8：依赖漏洞审计与构建锁文件检查纳入门禁。

## 参考来源

- Spring Boot 发布与系统要求：<https://spring.io/projects/spring-boot>；<https://spring.io/blog/category/releases/>；<https://docs.spring.io/spring-boot/4.1/system-requirements.html>
- Spring Modulith：<https://spring.io/projects/spring-modulith>
- Java SE 路线图：<https://www.oracle.com/java/technologies/java-se-support-roadmap.html>
- PostgreSQL 与 Flyway 支持：<https://www.postgresql.org/about/newsarchive/pgsql/>；<https://documentation.red-gate.com/fd/supported-databases-and-versions-143754067.html>
- RustFS：<https://www.rustfs.com/blog/announcing-rustfs-1-0-0-ga/>；<https://docs.rustfs.com/en/installation/container/docker>
- React / Vite / TypeScript：<https://react.dev/versions>；<https://main.vitejs.dev/blog/announcing-vite8-4>；<https://www.typescriptlang.org/docs/handbook/release-notes/typescript-6-0.html>
- 完整来源列表见 [`VERSION_MATRIX.md`](../architecture/VERSION_MATRIX.md) 第 5 节。
