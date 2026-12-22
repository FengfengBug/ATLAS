# ADR-0009：对象存储、上传校验与版权/来源门禁

> 状态：待用户验收\
> 日期：2026-12-22\
> 决策类型：媒体存储 / 文件上传 / 版权合规\
> 影响任务：Task 3.7、6.5、6.6、6.9、8.3、9.x 媒体任务\
> 关联验收：`MV-02`、`MV-03`、`MV-06`、`MR-03`、`MR-05`、`MF-03`、`D-01`、`D-02`、`I-03`、`I-04`\
> 上游依据：[`DATA_SOURCES_AND_COMPLIANCE.md`](../research/DATA_SOURCES_AND_COMPLIANCE.md)、[`MVP_SCOPE_AND_ACCEPTANCE.md`](../product/MVP_SCOPE_AND_ACCEPTANCE.md)、[`DOMAIN_MODEL.md`](../architecture/DOMAIN_MODEL.md) `media.*`、[`SYSTEM_ARCHITECTURE.md`](../architecture/SYSTEM_ARCHITECTURE.md) 第 8.4/10 节、[`VERSION_MATRIX.md`](../architecture/VERSION_MATRIX.md)

## 背景

ATLAS 的媒体包括真实馆藏图片（主要 CC0/公有领域开放馆藏）、虚拟展品用户上传图片、影视占位与后续策展图片；任何公开媒体必须可追溯来源与权利。Task 1.5/1.6 的红线：无有效 `RightsRecord` 不公开媒体；外部来源必须有 `SourceRecord`；虚拟展品上传仅接受 JPEG/PNG/WebP 且 ≤5MB，拒绝伪造 MIME；影视图片默认原创占位，不抓取外部图片；对象存储选择需考虑 MinIO 社区版归档事实；文件不能直接存数据库 BLOB，也不能通过公开桶暴露。Task 1.6 第 9.3 节要求给出对象存储、媒体去重/校验、上传存储方案与权利强制校验位置。

## 决策

1. **对象存储**：选用 **RustFS 1.x**（1.0.0 GA 基线；Apache 2.0；S3 兼容；官方 Docker 镜像 `rustfs/rustfs`）；Task 3.7 固定具体 tag/digest。MinIO OSS 社区仓库已归档，不作为新项目默认依赖。通过 `media` 模块的 `ObjectStoragePort` 接口隔离存储实现，适配器使用 AWS SDK for Java v2 S3（2.58.x，path-style 访问）。
2. **桶与键**：
   - 私有桶 `atlas-media`（环境变量可覆盖）；禁止匿名公共读、禁止客户端直传/直读、不配置公开 CORS；
   - 对象键由服务端生成：`{env}/{ownerId}/{assetId}/original|display|thumb.{ext}`；不含原始文件名、邮箱等 PII，UUID 不可枚举；
   - 对象存储仅由 `media.internal.infrastructure` 适配器访问；业务模块只通过 `media.api` 登记/查询媒体。
3. **媒体数据所有权**：`MediaAsset`、`RightsRecord`、`SourceRecord` 全部归 `media` schema；内容聚合只存 `MediaAsset` ID/`MediaRef` 与来源 ID，不直接访问对象存储或媒体表；来源/权利状态变更由 `media` 公开服务完成。
4. **上传接口与安全校验**（`POST /api/v1/media`）：
   - 仅登录用户；`multipart/form-data`；总请求大小在容器/过滤器层限制 **≤5 MiB**（超限 413 `ATLAS_PAYLOAD_TOO_LARGE`）；流式写临时文件而非无限制读入内存；
   - 魔数/容器头校验：JPEG `FF D8 FF`、PNG 8 字节签名、WebP `RIFF....WEBP`；与声明 `Content-Type` 不符即拒绝（415 `ATLAS_UNSUPPORTED_MEDIA_TYPE`）；文件扩展名不参与信任判断；
   - 使用 **TwelveMonkeys ImageIO 3.15.3**（JPEG/PNG/WebP，WebP 插件只读）完整解码；拒绝多帧/损坏/异常文件；最大宽高 8192px 且总像素 ≤40,000,000（防解压炸弹）；
   - 重编码生成 `display`（长边 ≤1600px，JPEG/PNG，透明图保留 PNG）与 `thumb`（长边 ≤480px，JPEG/PNG）；重编码天然剥离 EXIF/GPS 等元数据；原始文件仅私有保存用于来源/版权核验与追溯，不公开提供；
   - 计算 SHA-256；**同一所有者**下相同 `sha256+mime` 的 READY 资产复用（避免重复对象与重复元数据），不同用户不共享资产元数据/不暴露存在性；对象 key 每次按 assetId 独立；
   - 状态：`UPLOADED` → `PROCESSING` → `READY`；失败置 `FAILED`/`QUARANTINED`，删除已写对象（失败有补偿清理记录）；`READY` 后文件与原图不可变，替换即新建资产；
   - 解码/重编码/对象写入**不在数据库事务内进行**：先处理对象与临时状态，再用短事务更新元数据；避免长事务锁表。
5. **公共媒体读取**：
   - 仅暴露 `GET /api/v1/media/{assetId}/display` 与 `/thumb`（公共变体）；服务端校验 `MediaAsset.status=READY`、资产公开标记、`RightsRecord` 有效；通过 RustFS SDK 流式返回，设置 `ETag`（内容校验和）、`Cache-Control`（如 `public, max-age=300`，可重新验证）与正确 `Content-Type`；
   - 不使用公开预签名 URL、不暴露 RustFS 地址/对象键/原始桶；原图仅通过登录+归属校验的内部接口（若后续需要）访问；
   - 公共页/搜索不暴露不可用或未发布内容的媒体引用；目标撤回/暂停后 API/搜索立即移除引用（媒体本体保留用于追溯，不通过页面/接口暴露）。
6. **版权门禁（`RightsRecord`）**：
   - 公开可接受的 `RightsStatus`（按 Task 1.6 与领域模型）：`VERIFIED`、`PUBLIC_DOMAIN`、`OWNED`、`PROVIDER_TERMS`，且 `RightsHolder`/`Attribution`/`AllowedUsage` 满足规则（署名不可为空）；`UNKNOWN`、`PENDING`、`RESTRICTED`、`EXPIRED` 不可公开，只能使用项目原创占位并明确标注；
   - 校验位置：在**内容模块的发布/导入命令边界**调用 `media.api.RightsRecordService.assertPublishable(assetId)` 或批量摘要查询；失败抛 `ATLAS_RIGHTS_INVALID`/`ATLAS_PUBLISH_GATE_FAILED`；不依赖前端校验；
   - 外部导入媒体由 `media` 策展/导入服务登记来源与权利，缺权利不进入公开状态；真实馆藏作品发布必须每项公开资产绑定有效权利（`MR-03`/`MR-05`）；
   - 用户虚拟展品上传必须填写权利声明（标题/说明/声明文本）；`media` 在资产创建/绑定流程记录声明，权利人为上传者、状态按校验规则（可进入 `OWNED` 或 `PENDING`；处于 `PENDING` 时仅能保存草稿/占位，发布门禁拒绝）；具体表单字段在 Task 6.5/6.6 按验收细化，但 `RightsRecordService` 校验入口不变；
   - 影视图片默认原创占位；只有在用户明确提供且登记有效 `RightsRecord` 时才显示；不抓取 TMDB/豆瓣等外部图片。
7. **来源门禁（`SourceRecord`）**：
   - 所有公开的现实世界事实型实体（城市、地点、真实场馆、真实作品、自然事件、历史事件/人物/文明/地点/专题、导览等）必须关联至少一条有效 `SourceRecord`（含来源 URL、发布方/作者、访问/采集时间、许可摘要、署名、`status=ACTIVE/STALE` 按规则），由 `media.api.SourceQuery`/`SourceRegistryService` 校验；
   - 缺失来源的导入/发布请求被拒绝（`ATLAS_SOURCE_REQUIRED`），种子/导入脚本在发布前同样走该校验，不能绕过应用 API 直接写库；
   - `SourceRecord` 不存 API key；`DEMO` 数据显式标记，禁止伪装真实来源。
8. **清理与保留**：未绑定/失败上传临时文件与对象按后续任务清理；`MediaAsset` 删除需检查引用（内容/来源/版权记录）；`RightsRecord`/`SourceRecord` 保留审计追溯，不随内容删除而静默消失。

## 后果

### 正面

- 版权/来源门禁集中在 `media` 公开 API，且由内容模块命令调用，职责清晰、可测试、不能前端绕过；
- 私有桶 + 后端代理 + UUID 对象键避免公开桶和预签名 URL 泄露；
- 魔数/解码/像素上限/重新编码去 EXIF 提供实质上传安全与隐私保护；
- 去掉 MinIO 归档风险，`ObjectStoragePort` 可替换；
- 原图私有与展示图/缩略图分离，兼顾溯源与性能；
- 5MB 上限与流式处理降低 DoS 风险。

### 负面 / 权衡

- RustFS 1.x 较新，S3 API 细节/稳定性需 Task 3.7 验证；通过 SDK 标准接口与适配器降低替换成本；
- 同步重编码（最大 40MP）消耗 CPU/内存，需要大小/像素上限与超时保护，必要时 Task 6.5 评估队列/异步，但 MVP 同步处理简单可测；
- 通过后端代理所有媒体带宽成本高于直接对象存储/CDN；MVP 单机种子规模可接受，生产化 P2 再评估 CDN/签名；
- 用户上传权利声明不能证明真实所有权，只能作为声明记录与审核依据；平台责任边界需 README/条款说明，侵权内容可经审核下架；
- 单库单实例媒体与数据库不在同一事务内，依赖状态机与补偿清理，需要测试失败路径；
- 不保留公开原图可能不满足部分展示需求，但缩略/展示图足够详情使用，原图保留供内部核验。

## 替代方案

| 方案 | 不选原因 |
| --- | --- |
| MinIO OSS | 社区仓库已归档/仅源码分发，不再维护社区镜像；新项目避免依赖 |
| 本地文件系统存储（无对象存储） | 不利于端口/一致性抽象、后续迁移与容器化；Task 3.7 采用 RustFS + `ObjectStoragePort`，仅无 Docker 降级时另议 ADR |
| 数据库 BLOB 存图片 | 膨胀数据库备份/性能，对象存储是正确抽象 |
| 公开桶/公开预签名 URL | 权利撤回后链接难以即时失效，暴露对象存储结构；采用后端统一校验代理 |
| 仅靠前端校验 MIME/大小 | 可被绕过；服务端魔数+解码+像素上限+大小限制必须存在 |
| 直接使用外部原始图片 URL | 存在版权/防盗链/隐私/可用性风险；全部落地到自有存储并登记权利 |
| 原图直接公开或保留 EXIF | 可能泄露 GPS/设备信息与不必要大流量；重编码展示图并私有保留原图 |
| 使用 ImageMagick/原生库处理图片 | 需本地二进制依赖，跨 Windows/Linux 部署复杂；TwelveMonkeys 纯 Java 足够 MVP |

## 合规、边界与验收映射

- `MV-02`：JPEG/PNG/WebP ≤5MB、拒绝伪造 MIME；`MV-03`：封面/图片展示；`MV-06`：声明/版权状态/无媒体占位；
- `MR-03`/`MR-05`：有效权利记录、缺失/受限拒绝公开；`D-01`/`D-02`：所有公开事实与外部媒体有来源/权利；
- `MF-02`/`MF-03`：影视空名单/测试夹具占位，不抓取外部图片；
- `I-03`/`I-04`：上传安全、日志/响应不含对象存储密钥、文件路径不出现在前端；
- 遵守 Task 1.5 拒绝来源与媒体版权规则；不修改 `mvp-acceptance-index.csv` 的未验证状态。

## 验证方式

- 集成/单元测试（Task 3.7/6.5）：上传合法 JPEG/PNG/WebP 成功并生成 display/thumb；伪造 MIME（改扩展名/Content-Type）、超 5MB、超尺寸/像素、损坏文件、多帧文件均被拒绝且返回正确 ProblemDetail；
- 校验展示图/缩略图尺寸与元数据（EXIF/GPS 不存在）；同所有者重复上传复用资产、不同用户隔离；
- 权利门禁：无 `RightsRecord`、`UNKNOWN/PENDING/RESTRICTED/EXPIRED`、缺署名/权利人的媒体被发布/导入拒绝；`VERIFIED`/`PUBLIC_DOMAIN`/`OWNED`/`PROVIDER_TERMS` 通过；失败路径清理已写对象；
- 来源门禁：缺 `SourceRecord` 的事实型内容发布/导入被拒；URL/采集时间缺失被拒；
- 对象存储集成：RustFS 容器 Put/Get/Delete/Head/List；公共媒体端点未登录可读公开资产、未公开/隔离资产 404；响应不含对象 key/桶地址；
- E2E：虚拟展品上传→发布→公开页显示缩略图/详情→撤回→公开访问 404；管理员/权限测试防越权上传与删除。

## 参考来源

- RustFS 1.0.0 GA 与 Docker：<https://www.rustfs.com/blog/announcing-rustfs-1-0-0-ga/>；<https://docs.rustfs.com/en/installation/container/docker>
- AWS SDK for Java v2 S3：<https://docs.aws.amazon.com/sdk-for-java/latest/developer-guide/document-history.html>
- TwelveMonkeys ImageIO：<https://mvnrepository.com/artifact/com.twelvemonkeys.imageio?p=1>；<https://htmlunit.sourceforge.io/images-howto.html>
- OWASP File Upload Cheat Sheet：<https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html>
- Task 1.5 数据与版权研究：[`DATA_SOURCES_AND_COMPLIANCE.md`](../research/DATA_SOURCES_AND_COMPLIANCE.md)
- Task 1.6 媒体验收项：[`mvp-acceptance-index.csv`](../product/mvp-acceptance-index.csv)
