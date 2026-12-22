# ATLAS 开发日志与跨 AI 交接（WORKLOG）

> 最后更新：2026-12-22  
> 维护规则：每个任务开始、结束、阻塞、验收或架构变化后必须同步更新本文件；下一个接手的 AI 必须首先阅读本文件确认状态。  
> 长期规则见 [`../PROJECT_GUIDE.md`](../PROJECT_GUIDE.md) 与 [`../AGENTS.md`](../AGENTS.md)。

---

## 1. 当前快照

| 字段 | 当前值 |
| --- | --- |
| 项目名称 | ATLAS |
| 英文副标题 | A Living Atlas of Earth, Places & Culture. |
| 项目绝对路径 | `D:\Project\Java\ATLAS` |
| GitHub 仓库 | <https://github.com/FengfengBug/ATLAS>（public，Task 1.1 按用户补充指令创建） |
| 项目版本阶段 | 阶段一：产品定义与项目治理（项目治理基线 v0.1.0） |
| 当前任务编号 | **Task 1.1 项目目录初始化与开发基线建立** |
| 当前任务状态 | **待用户验收** |
| 已完成任务 | 无（Task 1.1 尚待用户验收，未改为「已完成」） |
| 下一项任务 | Task 1.2 优秀设计案例研究与视觉参考库建立（**未开始**；仅用户明确验收并同意后开始） |
| 当前可运行产品 | 无。当前只有目录与文档，不存在前后端工程、数据库或部署环境 |

---

## 2. 任务状态总览

| 任务 | 名称 | 状态 |
| --- | --- | --- |
| 1.1 | 项目目录初始化与开发基线建立 | **待用户验收** |
| 1.2 | 优秀设计案例研究与视觉参考库建立 | 未开始 |
| 1.3 | 产品信息架构与全局导航体系设计 | 未开始 |
| 1.4 | 核心业务领域建模与模块边界确定 | 未开始 |
| 1.5 | 外部数据来源、API 和版权合规研究 | 未开始 |
| 1.6 | MVP 范围与各模块验收标准确定 | 未开始 |
| 1.7 | 关键技术架构方案与 ADR 文档制定 | 未开始 |
| 2.1–10 | 其余阶段任务（详见 `PROJECT_GUIDE.md` 第 15 节） | 未开始 |

> 状态规则：开始前改「进行中」；完成后改「待用户验收」；只有用户明确接受上一任务后，才改为「已完成」并进入下一任务。AI 不得自行宣布任务已完成。

---

## 3. 当前技术方案（候选基线，尚未定稿）

| 领域 | 当前基线 / 候选 | 状态 |
| --- | --- | --- |
| 前端 | React 19 + TypeScript + Vite + React Router；MapLibre GL JS 负责地球/地图；Three.js / React Three Fiber 9 负责沉浸式 3D；Motion for React；GSAP + ScrollTrigger；Lenis；CSS Variables / CSS Modules | 方向已定，版本与必要性在 Task 1.7 / 3.1 验证 |
| 后端 | Java 主体，模块化单体；优先评估 JDK 25 LTS 与 Spring Boot 4.x，若不满足稳定/兼容要求则采用成熟 Spring Boot 3.5.x；Spring Security；JPA 或 MyBatis；RESTful API；WebSocket/SSE 按需；Maven + Wrapper；OpenAPI | 方向已定，最终版本与数据访问方案待 ADR |
| 数据库 | PostgreSQL + PostGIS；Redis（按需缓存/会话辅助）；S3 兼容对象存储（本地可评估 MinIO） | 尚未安装或初始化，Task 3.5 / 3.7 处理 |
| 消息与异步 | RabbitMQ、定时任务、异步数据更新仅在出现真实业务需求后引入 | 未引入，不做预设 |
| 部署 | Docker / Docker Compose、Nginx 或合适反向代理；正式部署时优先考虑国内云服务商 | 尚未建立；当前机器未检测到 Docker |
| 架构模式 | 模块化单体（Modular Monolith），清晰前后端 API 边界 | 已确定方向，具体业务边界在 Task 1.4 |

---

## 4. 已确定的关键决策与原则

1. **文档即事实来源**：`PROJECT_GUIDE.md`、`AGENTS.md`、`docs/WORKLOG.md`、`docs/decisions/`、`docs/research/` 共同承担跨 AI 交接，不依赖聊天记忆。
2. **一次只执行一个子任务**，完成后必须进入「待用户验收」，等待用户明确同意后才能标记「已完成」并开始下一任务。
3. **Java 主体 + 模块化单体**：初期不拆微服务，不为技术名词提前引入消息队列、数字孪生等复杂组件。
4. **真实数据与 Demo 严格区分**：实时、延迟、历史、Demo 四类状态要有明确标识；来源与版权可追溯。
5. **影视展馆严格由用户策展**：唯一入口为 `data/curation/film-tv-list.txt`；AI 不得擅自添加影视作品或未授权图片；当前名单为空。
6. **真实场馆与用户虚拟展馆严格区分**，不得造成虚假机构背书；音乐展馆当前只预留 Coming Soon 入口，不实现播放/音乐库/音乐管理功能。
7. **NEXUS 为未来扩展方向**，当前不建立正式任务、不开发数字孪生与智能建筑业务。
8. **视觉与交互是一等要求**：拒绝管理后台模板、廉价霓虹、过度粒子、全站玻璃和无意义动画；前端必须实际运行并视觉检查。
9. **Task 1.1 仅建立初始化基线**：只做环境真实检查、目录、治理文档、影视名单模板、参考索引与用户补充要求的 GitHub 仓库创建；不提前创建完整前后端工程、数据库或 Docker 环境。
10. **GitHub 仓库按用户补充要求创建**：`https://github.com/FengfengBug/ATLAS`（public）。正式分支、提交、PR 与版本管理规范仍属于 Task 3.2，保持「未开始」。

---

## 5. 实际开发环境检查记录（2026-12-22）

### 5.1 系统与路径

| 检查项 | 实际结果 |
| --- | --- |
| 操作系统 | Microsoft Windows 11 家庭版 中文版，版本 `10.0.26200`，64 位 |
| Shell | PowerShell 7.6.4（当前执行环境） |
| `D:\Project\Java` 是否存在 | 存在（目录）；原有内容：`.idea`、`Java-homework`、`qizhao`、`products.txt`，本次未修改或删除其中任何用户文件 |
| `D:\Project\Java\ATLAS` 是否存在（开始前） | 不存在；已新建 |
| 读写权限 | 对 `D:\Project\Java` 创建/写入/读取/删除探针文件成功（`RW_OK`）；ATLAS 目录内文件均实际写入并校验 |
| 当前环境时间 | 2026-12-22 17:56（UTC+8，China Standard Time） |

### 5.2 工具版本

| 工具 | 是否检测到 | 实际版本 | 解析路径 / 备注 |
| --- | --- | --- | --- |
| Java（java） | 是 | 21.0.5 LTS（2024-10-15 LTS） | `C:\Program Files\Java\jdk-21\bin\java.exe`；`JAVA_HOME=C:\Program Files\Java\jdk-21`；**尚未安装 JDK 25** |
| javac | 是 | 21.0.5 | `C:\Program Files\Java\jdk-21\bin\javac.exe` |
| Maven（mvn） | 是 | Apache Maven 3.9.9 | `E:\Maven\apache-maven-3.9.9\bin\mvn.cmd`；运行于 Java 21.0.5 |
| Node.js（node） | 是 | v22.23.2 | 当前 PATH 解析为 `C:\Users\XieYufeng\AppData\Local\Doubao\User Data\sandbox_runtime\bases\443d029cf52a32ab98529bf54f395ce1\node\node.exe`；系统另存在 `C:\nvm4w\nodejs\node.exe` 与 `C:\Program Files\nodejs\node.exe`（版本未在本次确认） |
| npm | 是 | 10.9.8 | 当前解析为 sandbox_runtime 下 `npm.ps1` |
| pnpm | 否 | — | 未检测到（`NOT_FOUND`） |
| Git | 是 | 2.50.1.windows.1 | `F:\Git_\Git\cmd\git.exe`；凭据助手为 `manager` |
| Git 全局身份 | 未配置 | — | 全局 `user.name` / `user.email` 为空；仅配置了 `credential.https://github.com.username=FengfengBug`、`init.defaultBranch=main` 等 |
| Python（python） | 是 | 3.13.16 | 当前 PATH 解析为 sandbox_runtime 下 `python.exe` |
| Python Launcher（py） | 是 | 3.10.6 | `C:\Windows\py.exe` |
| Docker | 否 | — | 未检测到（`NOT_FOUND`） |
| GitHub 账号 | 是 | `FengfengBug`（GitHub user id: 336442376） | 通过 GitHub 连接器确认；已创建 public 仓库 `FengfengBug/ATLAS` |

> 说明：本次未安装、未升级任何全局工具。若后续工程初始化需要 JDK 25、Docker 或 pnpm，必须在 Task 3.1 / 3.5 / 3.7 中单独评估并征得用户同意后再决定安装或替代方案。

---

## 6. Task 1.1 执行记录

### 6.1 任务信息

- **任务编号**：Task 1.1
- **任务名称**：项目目录初始化与开发基线建立
- **阶段**：阶段一：产品定义与项目治理
- **开始执行时间**：2026-12-22 17:56（UTC+8）
- **开始状态**：进行中
- **执行完成时间**：2026-12-22 18:00（UTC+8，收尾校验阶段）
- **执行完成状态**：**待用户验收**
- **边界**：仅环境检查、目录初始化、治理文档、影视名单模板、参考资料索引，以及用户明确补充的 GitHub 仓库创建；不包含前后端业务工程。

### 6.2 本次新增文件

| 文件 | 作用 |
| --- | --- |
| `AGENTS.md` | 未来 AI 入口规则、阅读顺序、单任务与验收制度、交接检查清单 |
| `README.md` | 项目简介、愿景、模块、技术栈概览、目录说明、开发阶段与当前真实状态 |
| `PROJECT_GUIDE.md` | 完整项目开发说明书、设计/技术/数据/安全/工程规范、跨 AI 协作与完整 79 项任务清单（Task 1.1 为待用户验收，其余未开始） |
| `.gitignore` | 环境密钥、IDE、依赖、构建产物、缓存与临时文件忽略规则 |
| `.editorconfig` | UTF-8、LF、缩进与语言格式约定 |
| `data/curation/film-tv-list.txt` | 用户手动填写的影视展馆名单模板；UTF-8；初始名单为空，仅注释说明与格式示例 |
| `docs/WORKLOG.md` | 本文件：当前状态、环境实测、Task 1.1 记录、风险与交接 |
| `docs/research/REFERENCES.md` | 官方技术文档、设计平台与 9 个公开设计案例研究及 ATLAS 应用结论 |
| `frontend/.gitkeep`、`backend/.gitkeep`、`infra/.gitkeep`、`assets/references/.gitkeep`、`assets/licensed/.gitkeep`、`docs/design/.gitkeep`、`docs/architecture/.gitkeep`、`docs/decisions/.gitkeep` | 保留空目录占位；对应目录尚无业务实现 |

### 6.3 本次新增目录

`frontend/`、`backend/`、`infra/`、`data/curation/`、`assets/references/`、`assets/licensed/`、`docs/design/`、`docs/architecture/`、`docs/decisions/`、`docs/research/`。

### 6.4 GitHub 仓库（用户补充指令）

- 远程仓库：<https://github.com/FengfengBug/ATLAS>
- 创建结果：成功，public，`autoInit=false`，默认分支 `main`（空仓库）
- 本地 Git 与远程同步：已完成本地基线与首次推送。本地仓库初始化于 `main` 分支，初始提交为 `802260a`（`chore: initialize ATLAS governance baseline (Task 1.1)`），`origin` 指向 <https://github.com/FengfengBug/ATLAS.git> 并已推送至 `origin/main`；
- 仓库级 Git 身份：仅在本仓库设置 `user.name=FengfengBug`、`user.email=336442376+FengfengBug@users.noreply.github.com`，未修改全局 Git 身份；
- 边界说明：本次仅为同步 Task 1.1 基线做最小 Git 初始化；正式的分支、提交、PR 与版本管理规范仍属于 **Task 3.2（未开始）**。

### 6.5 验收标准对照

| 验收项 | 状态 |
| --- | --- |
| 成功确认项目目录实际访问情况与读写权限 | 已完成（见第 5 节） |
| 项目基础目录已建立 | 已完成 |
| `PROJECT_GUIDE.md` 完整创建并包含详细产品、规则和完整任务清单 | 已完成 |
| `AGENTS.md` 已建立 | 已完成 |
| `README.md` 已建立 | 已完成 |
| `film-tv-list.txt` 已建立且初始名单为空 | 已完成（UTF-8 校验后确认） |
| `WORKLOG.md` 已建立并正确记录环境与执行状态 | 已完成 |
| `REFERENCES.md` 已建立 | 已完成 |
| 所有任务状态初始正确（仅 Task 1.1 待验收） | 已完成 |
| 文档内容无明显相互矛盾 | 已完成（核对当前状态、任务清单与 README/AGENTS/WORKLOG 表述；79 项任务：Task 1.1 待用户验收，其余 78 项未开始） |
| 中文无乱码、文件可正常打开 | 已完成（8 个文本文件均严格按 UTF-8 解码成功，无 BOM、无替换字符，LF 换行） |
| 所有目录和文件已通过实际检查 | 已完成（目录、文件清单、影视名单为空、Git 状态与远程推送均已检查） |
| GitHub 仓库已创建 | 已完成（public；`main` 分支已推送，初始提交 `802260a`） |

---

## 7. 已知风险与待解决问题

| 编号 | 风险 / 问题 | 影响 | 建议处理时机 |
| --- | --- | --- | --- |
| R-01 | 当前开发机只有 JDK 21.0.5，未安装 JDK 25 | 若 Task 1.7 / 3.1 决定必须使用 JDK 25，需要安装或切换；当前 Spring Boot 选型尚未定稿 | Task 1.7 / 3.1 |
| R-02 | 未安装 pnpm 与 Docker | 前端包管理器与本地容器环境尚不能执行；可评估 npm 或安装 pnpm，Docker 在 Task 3.5 / 3.7 决定 | Task 3.1 / 3.5 / 3.7 |
| R-03 | Node.js 当前 PATH 指向 sandbox_runtime 内置版本，系统另有 Node 安装路径 | 后续工程初始化需确认真实可复现的 Node/npm 路径与版本，避免运行环境不一致 | Task 3.1 / 3.3 |
| R-04 | Git 全局 `user.name` / `user.email` 未配置 | 本地提交需配置仓库级身份；本次仅在 ATLAS 仓库内配置，不修改全局配置 | 已在仓库级处理 / Task 3.2 规范 |
| R-05 | GitHub 仓库为 public，而项目尚在治理阶段、许可协议未确定 | 当前仅含治理文档与空模板，无敏感信息；若需转 private 或添加 LICENSE 由用户决定 | 立即由用户知悉 / 后续治理任务 |
| R-06 | 设计参考中的案例图片/视频/商标未核验再分发许可 | 当前仅记录链接与文字研究，不下载、不打包第三方图片；Task 1.2 建视觉参考库时须记录来源与许可 | Task 1.2 / 1.5 / 6.9 |
| R-07 | 外部数据源、API 条款、TMDB 图片条款与真实场馆/历史资料尚未核实 | 当前未接入任何外部数据，也未编造内容；后续接入前必须完成 Task 1.5 与相关模块研究 | Task 1.5 及后续模块任务 |
| R-08 | `PROJECT_GUIDE.md` 中的技术版本与部分候选来源为方向性基线，尚未经官方文档逐项验证 | 后续 ADR/工程初始化前需验证版本兼容性，避免出现文档承诺与实际不一致 | Task 1.7 / 3.1 |

---

## 8. 下一步接手提示（给下一位 AI）

1. 先阅读 `AGENTS.md`、`PROJECT_GUIDE.md`、本文件；
2. 当前 Task 1.1 状态为「待用户验收」：**不要开始 Task 1.2**，除非用户明确表示验收通过并同意继续；
3. 用户验收后：将 `PROJECT_GUIDE.md` 任务清单中 Task 1.1 状态改为「已完成」，更新本文件当前快照/任务状态，再开始 Task 1.2；
4. 若用户要求修改 Task 1.1，只修改当前任务相关内容并重新汇报；
5. Task 1.2 是「优秀设计案例研究与视觉参考库建立」，不提前做信息架构、领域建模或工程初始化。

---

## 9. 收尾记录

- **本地 Git**：已初始化 `main` 分支；仓库级身份为 `FengfengBug <336442376+FengfengBug@users.noreply.github.com>`；`core.autocrlf=false`；
- **初始提交**：`802260a` — `chore: initialize ATLAS governance baseline (Task 1.1)`，包含 16 个文件（8 个文档/配置/名单文件，含 `film-tv-list.txt`；另 8 个为空目录 `.gitkeep`）；
- **GitHub 推送**：已成功推送至 `origin/main`（<https://github.com/FengfengBug/ATLAS>），远程仓库为 public，创建时 `autoInit=false`；
- **远程仓库创建结果**：成功（id: `1506917651`，由 GitHub 连接器返回）；
- **文件清单检查**：所有 Task 1.1 要求的核心文件与目录均存在；`frontend/`、`backend/`、`infra/` 等当前仅含 `.gitkeep`，没有提前创建工程代码；
- **UTF-8 校验**：`AGENTS.md`、`README.md`、`PROJECT_GUIDE.md`、`.gitignore`、`.editorconfig`、`data/curation/film-tv-list.txt`、`docs/WORKLOG.md`、`docs/research/REFERENCES.md` 全部通过严格 UTF-8 解码，无 BOM、无替换字符（`U+FFFD`），LF 换行；
- **影视名单校验**：`film-tv-list.txt` 共 13 行，全部为注释/空行，非注释行数 = 0，未添加任何真实影视作品；
- **任务清单校验**：共 79 项任务，编号无缺失/多余；状态统计为「待用户验收」1 项（Task 1.1）、「未开始」78 项；
- **Markdown/内容校验**：任务抬头、README、AGENTS、WORKLOG 与 PROJECT_GUIDE 的当前任务状态均为「待用户验收」，无「Task 1.1 已完成」的矛盾表述；`REFERENCES.md` 包含全部要求的官方资料链接与 9 个设计案例研究；
- **最终确认**：Task 1.1 保持 **「待用户验收」**，未将自身标记为「已完成」；在用户明确验收并同意前，不开始 Task 1.2；
- **收尾说明**：本收尾记录将在最终校验后随文档同步提交并推送至 `origin/main`。