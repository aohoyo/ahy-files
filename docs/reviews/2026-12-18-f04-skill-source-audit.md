# ahy-files 技能与源码一致性核查 · 2026-12-18

- 基线：`origin/main` `653135f637c8538379501f68c2dbe2beff6dfe97`（分支 `feat/f04-agent-policy` 的父提交）
- 范围：本仓原本无 `.agents/skills/`，本次首次建立 `.agents/skills/files/SKILL.md` 与中文更新日志；核查对象为 `package.json`、`src/index.js`、`src/file-manager/index.js`、`src/file-manager/api.js`、`src/file-manager/FileManager.vue`、`README.md`、`AGENTS.md`、`dev/fakeApi.js`、`vite.config.js`、`test/*.test.js`。
- 方法：逐条对照源码、测试与 README；独立工作树执行 `npm ci`、`npm test`、`npm run build`、`npm pack --dry-run`；仅记录核查结果与文档修正，不改组件生产行为。

## 核查结果

| 技能/文档声明 | 源码定位 | 结果 |
|---|---|---|
| 包名 `@aohoyo/ahy-files`、`files` 仅 `src`、导出 `.` / `./file-manager` / `./package.json` | `package.json:1-18` | 一致 |
| 不写 `"type": "module"`、`sideEffects` 含 `**/*.css` 与 `**/*.vue` | `package.json:15-25` | 一致 |
| peerDependencies `vue ^3.5.0`、`element-plus >=2.13.0` | `package.json:29-32` | 一致 |
| 导出 `FileManager`、`createRequest`、`createStorageApi` 与路径/命名/排序/格式化工具 | `src/index.js:1-2`、`src/file-manager/index.js:1-6` | 一致；新技能逐项列出 |
| `FileManager` 入参 `api` 必填、`writableRoots` 兼容保留、`can` / `accept` / `maxSize` | `src/file-manager/FileManager.vue:26-36` | 一致 |
| `can(action)` 动作白名单 `upload/create/rename/move/copy/delete/download`，未知动作不放行 | `README.md:81`、`test/permissions.test.js`、`test/policy.test.js` | 一致 |
| 适配器方法 `list` / `uploadTicket` / `upload?` / `createFolder` / `rename` / `move` / `copy` / `remove` / `downloadUrl` / `linkUrl?` / `thumbUrl` | `src/file-manager/api.js:31-168` | 一致；返回字段与入参逐一对应 |
| `createStorageApi` 默认 `/v1/storage/admin`（list/mkdir/rename/move/copy/delete）与 `/v1/storage/ticket`，`max_size` 映射 `maxSize`，记住 `download_base`，目录按 `is_dir` 或尾 `/` 识别 | `src/file-manager/api.js:93-168`、`test/api.test.js:14-113` | 一致 |
| 三条隔离规矩（只认适配器、Element Plus 只从 `element-plus/es` 引且组件与样式成对、无全局状态单例） | `test/isolation.test.js:19-78` | 一致；另含 scoped 样式命中 v-html 节点须 `:deep()` 的守门 |
| Fluent 图标由 `scripts/gen-icons.mjs` 生成、禁手改、`test/icons.test.js` 守门 | `src/file-manager/icons/fluent.js`、`scripts/gen-icons.mjs`、`test/icons.test.js:1-35` | 一致 |
| 样式分工、`fm-` 前缀、只用 `--el-*` 变量、不覆盖 Element 内部类名（例外 `.fm-toast .el-message__icon`） | `src/file-manager/styles.css`、各组件 `<style scoped>`、`AGENTS.md` | 一致；styles.css 基类清单与 AGENTS 一致 |
| 演示页端口 `http://127.0.0.1:5183`（假数据） | `vite.config.js:16`、`dev/fakeApi.js` | 一致 |
| 测试与构建命令 `npm test` / `npm run build` / `npm run icons` / `npm run dev` | `package.json:19-25`、`vitest.config.js`、`vite.config.js` | 一致；`npm test` 13 个文件 87 项通过（含新增 `test/policy.test.js`），`npm run build` 成功 |
| README 的已知限制（单批 500 项、目录 1000 项上限、仅搜索已加载项、Firefox 旧版拖目录限制、无断点续传、目录操作无百分比） | `README.md:121-127`、`useUploads.js`、`useFileManager.js` | 一致；新技能引用并复述 |

## 修复与复验

- 已修复：本仓原无模块说明书；首次建立 `.agents/skills/files/SKILL.md`（`metadata.version: "1.0.0"`）与中文 `.agents/skills/files/CHANGELOG.md`，内容与 `package.json`、`src/`、README 逐项核对；AGENTS 差异段保留原仓库定位/硬性约定并补充技能、文档与测试说明。
- 复验：`npm test` 13 文件 87 项通过（含 9 项规范一致性测试）；`npm run build` 成功；`npm pack --dry-run` 仅 33 个文件（`src/`、`README.md`、`package.json`），未包含内部 `docs/`、`.agents/`、`.github/`；`AHY_AGENTS_TEMPLATE` 正向通过、变异范本负向失败证明漂移可检出。
- 未解决项去向：无阻断项。观察项：Vite 提示 `configLoader` 未来默认变更（`vite.config.js` / `vitest.config.js` 现有 ESM 写法在 CJS 包中），非本次引入，留待构建配置任务；真实后端联调不在本次范围（测试使用假数据）。
