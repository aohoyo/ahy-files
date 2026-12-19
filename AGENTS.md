# AGENTS.md — ahy-files 仓库规范

> 本文件自包含，独立仓库可直接使用，不依赖父目录或工作区的规范文件。公共规范段与仓库差异段由标记分隔；修改公共段须从统一范本同步并更新 `.agents/policy-baseline.json` 的哈希。仓内模块说明书：`.agents/skills/files/SKILL.md`。

<!-- ahy-common-v2:start -->
## 公共开发约定 · v2

适用于所有会话、临时工作树和改动类型。本文件可单仓独立使用。执行前读目标主线及变更路径内的规则，领域约定优先，不能放宽下文合入条件。对有歧义的产品决策先用白话说明影响、推荐和反悔成本。技术决策记录选择、理由、推翻条件。未经授权不得改真实资金、发送真实通知、迁移生产库或发布。

### 开工与分工

1. 先执行下文开工检查，确认仓库、当前分支、远端基线、已有未提交改动和独占写入目录。读 README、中文 CHANGELOG、适用模块说明书和任务记录。发现旧方案与实际不符，先列证据。
2. 登记任务与验收标准。新功能先建文档占位。只写认领范围，保留其他会话成果。跨仓修改列各仓负责人、前置版本、合入与回退顺序。共享台账由指定协调人合并。
3. 先定位现有实现与测试。修复先复现，新增能力先写能失败的验收样例。产品语义、供应商、权限、数据保留、公开接口去留未经批准不改变。缺依赖先做可独立完成的部分。
4. 先问业务事实归谁、失败必须一起回滚吗、已有机制能否完成。默认使用域内逻辑、已有能力或成熟库。提出新公共模块前列真实消费者、共同失败语义、最小接口、维护者与回退。若还依赖未建设的公共模块，停止递归拆分，交付最小可验证路径和限制。

### 模块契约

- 术语统一为模块。Go 框架仓为 ahy-<feature>，能力名用 kebab-case。框架能力由提供者声明，消费者使用本地最小接口。业务域包可按产品规则直接调用。列出编译依赖、装配依赖、可选能力、数据库和外部服务。不能让隐式导入改变宿主选择。
- Go 入口只装配，按需拆分 handler、service、model。Module 依次参与 Init、Migrate、MountRoutes。必需能力在使用前可用，重复注册失败。后台资源写明所有者和退出预算，按核心实际版本验证 Shutdowner 接口与启动中途失败的释放路径。
- 配置通过 config.Config.Unmarshal 读取，代码默认值由 YAML 覆盖，字段带 yaml 和 json 标签。明确安全默认、必填缺失硬失败、配置后才启用三类。禁止提交真实配置、令牌、私钥和未脱敏日志。启动摘要不含秘密。
- 框架模块配置模板以仓库根 `config.example.yaml` 为唯一真源：覆盖 `Config` 结构（含嵌套/可选键）全部 `yaml` 键（含 map 示例条目），逐键标注类型、默认值、级别（A/B/C）与中文说明，模板默认值必须是安全默认；`Module.ConfigExample()` 必须直接返回该文件逐字内容（embed 或等价单一真源），测试自动校验键覆盖与逐字一致；README 与模块技能同步引用，禁止维护 `example/config.yaml`、Go 常量等多份副本；业务宿主用模块模板组合自己的 `config.example.yaml`。
- HTTP 由 Loader 添加 /v1/<模块名>，使用 ahy-core/response 的 OK、Created、Fail 等现有统一信封。服务层不依赖 HTTP 类型。显式校验身份、权限与资源归属；权限不明拒绝。审计不保存原始敏感载荷。旧接口、错误、分页和签名语义变更要有兼容方案。
- 数据归所属模块维护，禁止直接写其他模块的表。同库强一致操作共享事务，外部调用不占用事务。异步场景列幂等、丢失容忍度、超时、重试和人工恢复。迁移覆盖空库、旧库、重跑、中断和回退。能力接口破坏性变更单独评估主版本。
- 导出符号有注释。错误保留原因并在边界脱敏，避免魔法值。并发共享数据说明同步方式。前端仓按宿主适配器和公开导出交付，不强制安装 Go 或后台框架。纯文档仓只运行适用检查。

### 验证与文档

| 改动 | 必须提供的证据 |
|---|---|
| Go | go test ./...、go build ./...、go vet ./... 成功，gofmt -l . 无输出；依赖变化同时验证 GOWORK=off 与隔离联调 |
| 生命周期与并发 | 失败注入、正常退出、重复执行、受支持环境的竞态检查 |
| 管理与身份 | 未登录、无权限、跨资源、合法操作、审计失败和敏感字段检查 |
| Vue 或前端 | 运行仓库测试与构建，验证适配器、权限拒绝、取消与兼容导出 |
| 文档与工作流 | 链接及站点构建、YAML 解析、目标分支与最小权限、公共段一致性 |

适用检查失败不得宣称通过。行为变更同提交更新 README 与中文 CHANGELOG 未发布区。涉及工作区时，同步关联站点、API 契约、表结构、决策、看板和 TODO，跨仓附关联 PR。单仓缺工作区时在交付单列待同步内容及负责人。交付列实际测试、未验证项、风险、回退及用户三步复核。

## 工作树、提交、审查与发布

<!-- studio-pr-v1 -->
### 开工与隔离

- 所有项目、会话和改动类型（含文档、配置、CI）适用。仓库补充规则不得放宽合入权限。开工和恢复时先执行 `git fetch origin`，读 `git show origin/main:AGENTS.md`、当前路径规则和待办。首次建规范的仓库读现有约定。获取失败时仅做本地准备，暂停推送、合并与清理。
- `main` 工作树只接收 GitHub 合并结果（干净时 `git merge --ff-only origin/main`）及执行创始人明确授权的发布。禁止直接开发、提交、推送、强推、本地合并后推送或在主树运行 `git clean`。
- 一事一仓一棵独占工作树、一个分支、一个 PR。先查 `git worktree list` 和状态，再从最新基线执行 `git worktree add --no-track -b codex/<任务> <独立目录> origin/main`。其他开发会话用 `feat/<任务>`。不得覆盖他人工作或复制密钥。跨仓同一任务各提 PR，互链并写清合入及回退顺序。

### 作者交付

- 先核对需求、现有能力和影响，按适用技术栈运行测试、构建、静态检查及格式检查。行为变更同提交同步本仓说明、更新日志和回归测试，外部契约文档单独关联。仅按清单暂存自己的文件，检查暂存差异，使用 Conventional Commits，一提交一件事。仅在明确要求备份时可只推开发分支，备份不授予合入权限。
- 推送及每次复审前重新 fetch。落后且未分叉时仅在独占干净树快进，已分叉时 rebase 到 origin/main，重跑检查。仅本人已发布且核实远端未被他人更新的开发分支可用 `--force-with-lease`。以下三项均须通过，最后一项输出须为空。

```sh
git merge-base --is-ancestor origin/main HEAD
git diff --check origin/main HEAD
git rev-list --merges origin/main..HEAD
```

- 推送同名开发分支，目标 main，套用 PR 模板，默认草稿。列范围、风险、回归与复用证据、未验证项、回退方案。就绪后由独立 Codex GitHub Review 审查，未触发时评论 `@codex review`。作者修复，换提交后重新检查并复审。禁止自审代签或自合。
- 审查完整差异，按目标分支规范用中文说明文件行号、触发条件、影响、修复建议。数据损坏、错账、鉴权绕过、在用项目无法启动列 P0，明确回归、破坏兼容或绕过门禁列 P1，均阻断。一般建议单列。

### 独立合并与清理

- 独立合并会话核实最新 HEAD 有明确通过结论、适用测试证据、所有必需 CI 成功、无未解决讨论和 P0/P1、无冲突、包含最新 main 且开发分支无合并提交。缺证、跳过、审查超时或仅有表情均停止。基础 pr-check 不替代业务测试。
- 仅当核实服务端强制 PR、分支最新、必需 pr-check 成功且合并身份受限，普通 PR 方可由独立合并会话直接合入。金额、收款判定、权限身份、破坏性能力或 API 变更、数据与表结构迁移、发布部署、CI、审查合并规则或风险不明均须创始人批准当前 HEAD，混合从高。保护缺失或无法核实时，所有 PR 必须逐次批准当前 BASE 和 HEAD，由唯一指定独立会话串行处理。
- 合并前重查 BASE 和 HEAD。任一变化即停止，更新后重验、复审并重新取得所需批准。同基线只可先合一个。执行 `gh pr merge <编号> --merge --match-head-commit <完整已审SHA>`，禁止管理员绕过。失败退回作者，成功记合并提交。回退另开 PR，合入不授权打标签、发布或部署。
- 只清理已确认合入、尖端包含在最新 origin/main、干净、无人使用且无待留配置或产物的临时树。远端分支有新提交时停止。保留常驻树。
<!-- /studio-pr-v1 -->
<!-- ahy-plan-v1:start -->
### 计划与审查材料（所有模块适用）

1. **先定归属**。跨仓、跨阶段、需多人接力，或涉及迁移、权限、兼容性、发布与回退的任务，开始实现前必须写计划。局部且能一次验收的小改动可在任务单或 PR 写目标、验证和回退，无须空建目录。先查现有计划，能续写就不重复建。
2. **单仓归本仓**。在本仓独立工作树的 `docs/plans/YYYY-MM-DD-主题.md` 创建，主题用小写英文短横线。根目录不放计划、报告或范本。没有工作区时按此段直接执行，不依赖父目录。仓库没有任务清单时以计划内任务表作为入口。
3. **跨仓只留一份总计划**。总计划放协调仓（AHY 为 ahy-workspace）的 `docs/plans/`，协调人负责总范围、依赖顺序和总状态。模块仅在需要独立交接时建子计划，注明总计划的仓库、路径、任务号及基线；总计划反链子计划或 PR。跨仓用仓库链接或仓名加路径，不用本机绝对路径。不复制总计划，不让多个会话争写总表。
4. **开工交接**。记录任务编号、目标与不做项、负责人、状态、基线与独占工作树、允许改动、前置任务、依赖及缺失行为、产品批准点、验收命令与预期、回退方案。状态按待认领、进行中、阻塞、待审、完成更新。阻塞写明原因和可继续项，换人或换基线先复核。无真实提交和验证证据不得标完成。
5. **审查与关闭**。PR 审查结论留在 PR。独立专项报告按需放本仓 `docs/reviews/YYYY-MM-DD-主题.md`，结论含基线、定位、触发条件、风险、修复与复验。未解决项先转任务并保留来源。交付后把长期规则、契约、决策和用户说明迁入对应正式文档。核实已合入、证据可追溯、无悬空引用后，由负责人在清理变更中移除已结束的临时文件；未完、未纳入版本控制或要求留存的材料保留。
6. **站点隔离**。内部计划、报告和范本不进入面向用户的导航、搜索和构建产物。VitePress 仓设置 srcExclude，检查构建结果；正式页面不要链接被排除的本地页面。资料仍须脱敏。
<!-- ahy-plan-v1:end -->

<!-- ahy-common-v2:end -->

<!-- ahy-local:start -->
## 本仓差异段

| 项目 | 内容 |
|---|---|
| 职责与非职责 | ahy 框架的前端模板仓：Vue 3 组件与页面，当前第一个模板是文件管理（`src/file-manager/`）。发 `.vue` / `.js` 源码不预编译，由使用方打包器编译。不提供后端接口、不内置登录态与请求栈（适配器由宿主提供或使用配套的 `createStorageApi`）。 |
| 实现入口 | Node `>=20.19.0`；包名 `@aohoyo/ahy-files`（当前 0.1.10）；出口 `src/index.js` → `src/file-manager/index.js`；`src/file-manager/` 含组件、`api.js` 适配器、纯逻辑、composables、图标；`dev/` 演示页（假数据 `fakeApi.js`）；`scripts/gen-icons.mjs` 图标生成；`test/` vitest；模块说明书 `.agents/skills/files/SKILL.md` |
| 提供能力 | 无 Go 能力。包导出 `FileManager`、`createRequest`、`createStorageApi`，以及路径/命名/排序/格式化工具函数（`baseName`、`crumbs`、`encodeKey`、`extOf`、`isUnder`、`isWritable`、`parentDir`、`splitName`、`toDir`、`checkName`、`copyName`、`nextNumbered`、`uniqueName`、`SORTS`、`matchQuery`、`sortEntries`、`typeOf`、`fmtSize`、`fmtTime`、`sumSize`）；`package.json` 导出 `.`、`./file-manager`、`./package.json`，`files` 仅含 `src` |
| 必需与可选依赖 | peerDependencies：`vue ^3.5.0`、`element-plus >=2.13.0` 由使用方安装；devDependencies 仅供本仓开发/测试/构建演示页；不强制宿主安装 Go 或后台框架。配套后端接口在 `ahy-storage`（`/v1/storage/admin/*` 与 `/v1/storage/ticket`），但组件只认适配器，可完全替换。 |
| 配置 | 无独立配置文件；组件入参 `api`（必填）、`can(action)`（权限回调）、`accept`、`maxSize`；`writableRoots` 仅兼容保留，不再参与判断。上传限制优先用入参，其次后端随 `list` 返回的 `limits`（后端 `max_size` 映射为 `maxSize`）。 |
| API 与权限 | 组件不直接发请求，只经适配器；`createStorageApi` 默认接口前缀 `/v1/storage/admin`（list / mkdir / rename / move / copy / delete）与 `/v1/storage/ticket`，可配置 `base`、`ticketUrl`、`request`；`can(action)` 动作白名单 `upload` / `create` / `rename` / `move` / `copy` / `delete` / `download`，未知动作不放行；无权限命令置灰并显示原因；本仓不声明后台权限码。 |
| 数据与事务 | 无数据库与表；状态收在组件内（provide/inject），无全局单例；路径口径根目录空串、目录以 `/` 结尾、条目 `mtime` 为 unix 秒；上传队列、取消与撞名重试在 `composables/useUploads.js`；移动/复制/删除单次最多 500 项由组件自动分批，单目录超过 1000 个对象由后端提示限制。 |
| 资源与故障 | 上传可取消，取消落在取凭证前后均不置为完成；批量操作中途失败会回源刷新；拖拽目录读取深度封 8 层，读取失败计数并提示；组件卸载时移除挂载在 `document` 上的快捷键监听；`ElImageViewer` 预览时屏蔽 Delete / F2 / Ctrl+V 等快捷键；无后台任务、无 Shutdown。 |
| 对外兼容 | 使用方以 git 完整 commit sha 安装（不写 tag 名）；保持 `src/index.js` 与 `./file-manager` 导出兼容；`package.json` 不写 `"type": "module"`（rspack 严格 ESM 兼容），`.js` 相对导入不带扩展名；`sideEffects` 保留 `**/*.css` 与 `**/*.vue`；`writableRoots` 入参兼容保留；不覆盖 Element Plus 内部类名。 |
| 领域红线 | 三条隔离规矩由 `test/isolation.test.js` 守门：① 不直接调任何后端接口，只认 `api.js` 适配器；② Element Plus 组件全部显式引入，且只从 `element-plus/es` 引、组件与样式成对引入；③ 不用全局状态单例（无 pinia/vuex，不往 window 挂状态）。Fluent 图标由 `scripts/gen-icons.mjs` 生成，禁手改 `fluent.js`，`test/icons.test.js` 守门；取色只用 Element Plus CSS 变量（`--el-*`，文件类型图标颜色除外），写原生 CSS 不用 sass；样式类名一律 `fm-` 前缀；组件私有样式写各自 `<style scoped>`，`styles.css` 只放跨组件共用基类与传送出组件树的样式；不覆盖 Element 内部类名（唯一例外 `.fm-toast .el-message__icon`）；注释中文、导出函数和组件有说明、全仓禁 emoji。 |
| 验证与交付 | `npm test` 全绿（vitest：api / format / icons / isolation / naming / navigation / path / permissions / render / selection / sort / uploads / policy）；`npm run build` 构建演示页；改了组件再看一眼演示页（`npm run dev`，端口 5183）；改图标表后跑 `npm run icons` 并让 `test/icons.test.js` 通过；`npm test` 会运行 `test/policy.test.js` 校验公共规范基线、技能版本与 PR/CI 范本一致性；行为改动同提交同步 README、中文 CHANGELOG 未发布区与 `.agents/skills/files/`；计划与审查材料放 `docs/plans`、`docs/reviews`；交付附测试证据、未验证项、风险、回退与三步复核。 |

### 平台通用规则（自包含保留）

- **术语**：统一使用「模块 / Module」，禁用「插件 / plugin」；历史决策与既有配置键名不改史。
- **Git 与版本**：Conventional Commits、一条一提交；发布使用 `git tag vX.Y.Z`（semver）；能力接口 breaking 变更升 major。文档按 README=现状（随变更同步）、中文 CHANGELOG=`[未发布]` → 发版落版本维护。

### 仓库定位

ahy 框架的前端模板仓：Vue 3 组件与页面，发 `.vue` 源码不预编译，由使用方的打包器编译。第一个模板是文件管理（`src/file-manager/`），界面仿 Windows 资源管理器。

### 硬性约定

- **发源码不预编译**：包里只有 `src/`，不产 `dist/`。写法要同时迁就两种打包器（rspack + vue-loader、Vite），不依赖任何打包器专属的语法或配置。
- **三条隔离规矩**（组件能在各后台之间搬的前提），`test/isolation.test.js` 逐条守着：
  1. 不直接调任何后端接口，只认 `api.js` 里的适配器；
  2. 用到的 Element Plus 组件全部显式引入，**并且只从 `element-plus/es` 引、连样式一起引**：aohoyo 那边按需自动引入，页面自己的导入被改写到 `element-plus/es`；从裸的 `element-plus` 引会让那边的开发模式整页起不来，而按需引入样式的插件不会替依赖包补样式；
  3. 不用全局状态单例，状态都收在组件内部（子组件经 provide/inject 取）。
- **图标全用微软 Fluent**（`@fluentui/svg-icons`，MIT）。`src/file-manager/icons/fluent.js` 是 `scripts/gen-icons.mjs` 的生成物，不许手改：换图标改脚本里的表，跑 `npm run icons`；`test/icons.test.js` 逐条对照 npm 包守门。
- **取色只用 Element Plus 的 CSS 变量**（`--el-*`），明暗跟着使用方走，不自造配色表；文件类型图标的颜色除外（那是图标本身的颜色）。样式写原生 CSS，不用 sass。
- 样式类名一律带 `fm-` 前缀。挂在组件树里的以 `.fm` 为根，传送到 body 下的（右键菜单、对话框、提示）用 `.fm-` 开头的类名。
- **样式分工（2026-11-27 起）**：组件私有的写在该组件自己的 `<style scoped>` 块里；`styles.css` 只放跨组件共用的基类（.fm-bar / .fm-push / .fm-ico / .fm-ficon / .fm-spin / .fm-tw / .fm-iconbtn）与传送出组件树的部分（.fm-dialog 弹窗壳、.fm-toast）。共用基类别拆进单组件 scoped——其他组件（含 append-to-body 的 slot 内容）够不着那个 scoped 属性。
- **不覆盖 Element Plus 内部类名**（工程规范 7.3）：弹窗壳的样子全走官方 CSS 变量（--el-dialog-*），头部、内容、底部的间距用 slot 里自己的类（.fm-dlg-head / .fm-dlg-body / .fm-dlg-foot）画；给自有布局穿透 Element 内部节点用 `:deep()` 并写明理由。仅剩的例外是 `.fm-toast .el-message__icon` 的隐藏——ElMessage 没有「不显示图标」的官方开关。
- **控件选型**：标准动作（弹窗按钮、输入框、图片缩略图、大图预览）一律 Element Plus；仿资源管理器观感的（工具栏导航、命令栏、文件区行内条目）保留原生元素，理由见 README「为什么有些控件是原生元素」。
- 本地给别的工程试用本包，用 `npm pack` 打出来的压缩包，别写目录路径：目录链接会把本仓的开发依赖（另一份 Vue）带进对方。换了代码要重新打包，并先删掉对方 `node_modules` 里的旧包再装，npm 不一定察觉压缩包变了。
- 注释写中文，只写代码表达不了的信息；导出的函数和组件要有说明。全仓禁 emoji。
- 完成标准：`npm test` 全绿，改了组件再看一眼演示页（`npm run dev`，截 1920×1080 自己对设计稿）。

### 目录

```
ahy-files/
├── src/index.js               出口
├── src/file-manager/
│   ├── FileManager.vue        整页
│   ├── api.js                 适配器约定 + 接 ahy-storage 的默认实现
│   ├── logic/                 纯逻辑：路径、命名、排序、格式化（都有测试）
│   ├── composables/           路径与历史、选择、剪切板、上传任务
│   ├── components/            地址栏、命令栏、目录树、各视图、右键菜单、上传浮层、预览
│   └── icons/                 Fluent 图标数据（生成物）
├── dev/                       演示页，接假数据
├── scripts/gen-icons.mjs      图标生成器
├── test/                      vitest
├── docs/                      内部计划与审查记录（不入包）
└── .agents/skills/files/      模块说明书与中文更新日志
```

### 模块交付约定（前端 / Vue）

- 先读仓内 README、变更记录、适用的模块说明书及上文专属约定。复用已有能力，先说明依赖、可选能力缺失时的行为和旧项目升级路径。先登记任务，再实施。新增产品行为先与负责人确定，技术决定记录理由及调整条件。
- 行为改动同步 README、中文 CHANGELOG 未发布区及适用测试。涉及工作区时同步看板、TODO、接口与表结构契约，跨仓交付互链。涉及数据、权限、并发或外部调用时验证失败路径、兼容与回退。交付列出三步复核方法。
- 前端仓按宿主适配器和公开导出交付，不强制安装 Go 或后台框架。本仓只发 `src/` 源码，不产 `dist/`；同时兼容 Vite + 按需引入与 rspack + vue-loader；不写 `"type": "module"`，`.js` 相对导入不带扩展名；`sideEffects` 保留 `**/*.vue` 与 `**/*.css`。
- 验证 `npm test` 全绿；改组件或演示页后跑 `npm run build` 并检查演示页；图标变更跑 `npm run icons` 并让 `test/icons.test.js` 通过；样式、权限、适配器、上传改动补对应测试。涉及工作区时检查 `GOWORK=off` 等适用检查不适用本仓（无 Go 代码）。

### 模块技能与更新日志

- 技能按语义版本维护，基线只在 `.agents/skills/files/SKILL.md` 文件头 `metadata.version`（带引号三段数字）；与 npm 包版本、Git 标签独立。
- 修改技能或受影响源码时，同一提交更新 `.agents/skills/files/CHANGELOG.md`：顶部 `# 更新日志`，保留 `## [未发布]`，按「新增 / 变更 / 修复」中文分节，正文中文；确定新基线时把未发布条目移到 `## [版本] - 日期` 并同步文件头版本号。
- 主版本用于不兼容的强制规则变更，次版本用于兼容新增，修订版本用于勘误和示例修复；混合改动按最高影响升级。技能验收核对文件头版本与最新已编号日志一致，且技能中的导出、入参、适配器方法、路径与源码和 README 一致。

### 单任务交接单

- 任务编号、负责人、允许写入范围、不可改范围
- 主线与开发分支完整 SHA、独占工作树、前置 PR
- 复现步骤、验收用例、实际结果、未验证项
- 迁移与回退、产品批准记录、剩余风险和后续任务

<!-- ahy-local:end -->
