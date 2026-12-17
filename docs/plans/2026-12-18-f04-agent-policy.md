# F04 · files 模块规范试点

| 项目 | 内容 |
|---|---|
| 任务编号 | F04（总计划 `2026-12-18-ahy-foundation.md` 任务卡 F04） |
| 负责人、状态、更新时间 | Agent 4；待审；2026-12-18 |
| 总计划或子任务 | 协调仓：ahy-workspace；总计划：`docs/plans/2026-12-18-ahy-foundation.md`；任务号：F04；基线：`733d202`；关联 PR：https://github.com/aohoyo/ahy-files/pull/1 （目标 `main`，草稿） |
| 范围 | 在 ahy-files 落地 Vue 前端模块规范试点：自包含 AGENTS.md（公共段与仓库差异段分离）、`docs/plans` 与 `docs/reviews`、统一 PR 模板与 pr-check、模块技能版本号与中文更新日志、技能与源码一致性核查、自动一致性检查测试。完成后可观察结果：本仓单独检出即可遵循全部工作流，`npm test` 含规范基线检查，发布包仍只含 `src/`。不做：不改组件行为/导出/样式、不合并 main、不改其他模块与工作区根文件、不修改 GitHub 分支保护或合并权限。 |
| 隔离 | 仓库：ahy-files；基线：`origin/main` `653135f637c8538379501f68c2dbe2beff6dfe97`；分支：`feat/f04-agent-policy`；工作树：Orca 独立工作树 `f04-agent-policy`（非 main 主树）；允许写入：`AGENTS.md`、`CHANGELOG.md`、`.agents/`、`.github/`、`docs/`、`test/policy.test.js`；禁止写入：main 主树、其他模块工作树、工作区根文件、组件生产行为与导出。 |
| 前置 | 无前置任务。参考总计划、工作区统一范本 `docs/templates/AGENTS.template.md` 与 `plan.template.md`；既有草案分支 `codex/ahy-pr-policy` 的独立工作树只读核对，未写入、重置、提交或清理。 |
| 风险与批准 | `.github/workflows/pr-check.yml` 与 PR/合并规则属于高风险变更，按规范须创始人批准当前 HEAD，本 PR 保持草稿、不自行合并。本仓无既有业务 CI，未覆盖任何已有工作流；pr-check 沿用工作区统一范本仅做三项 git 检查（基线祖先/空白/无合并提交），**不擅自扩大到 `npm test`/`npm run build` 或改变 CI 权限/高风险范围**；`npm test`、`npm run build`、`npm pack --dry-run` 由本地验证，后续如需业务 CI 另行审批。`AHY_AGENTS_TEMPLATE` 漂移检查保持可选环境变量设计（默认 CI 不强制，手动/复审时可提供范本路径），说明保留于计划与报告。本仓此前无 `.agents/skills/` 说明书，本次首次新增 `.agents/skills/files/`（内容按源码与测试核对，非行为变更）。无既有业务 CI；`npm test` 与 `npm run build` 均已运行，未验证项：未做真实后端联调（本仓测试不触网，演示页用假数据，符合既有约定）。 |
| 回退 | 无数据与迁移影响。回退顺序：关闭/放弃该 PR，或另开 PR revert 合并提交；本地如需还原：删除新增 `.github/`、`docs/`、`.agents/`、`test/policy.test.js`，将 `AGENTS.md` 恢复到基线 `653135f`，`CHANGELOG.md` 删除 `[未发布]` 条目。复核：`npm test`、`npm run build` 恢复基线状态。 |

## 执行与验收

| 编号 | 负责人 | 前置任务 | 变更与交付物 | 验收命令、预期和失败用例 | 实测结果与证据 |
|---|---|---|---|---|---|
| 01 | Agent 4 | 无 | `AGENTS.md` 公共规范段（`ahy-common-v1` 含 `studio-pr-v1`、`ahy-plan-v1`）与仓库差异段分离，移除对工作区根规范的依赖，保留原仓库定位/硬性约定/目录并修正技能、文档位置 | 公共段逐字等于统一范本；自包含无父目录依赖；`docs/plans`、`docs/reviews` 规则可见 | 公共段 SHA-256 `66c858d3314c100f57a25cb0cef1e797c677731b21d06f654813e034420946e4`（与范本一致）；`test/policy.test.js` 公共段/标记测试通过 |
| 02 | Agent 4 | 无 | 新增 `docs/README.md`、`docs/plans/README.md`、`docs/reviews/README.md` 与本计划；确认 `package.json` `files` 仍仅 `src` | `docs/` 三处说明存在且含 `YYYY-MM-DD` 命名规则；发布包不含内部 docs | `test/policy.test.js` docs 测试通过；`npm pack --dry-run` 仅 33 个文件（`src/`、`README.md`、`package.json`），无 `docs/`、`.agents/`、`.github/` |
| 03 | Agent 4 | 无 | 新增 `.agents/skills/files/SKILL.md`（`metadata.version: "1.0.0"`）与中文 `.agents/skills/files/CHANGELOG.md`；新增 `.agents/policy-baseline.json`；技能与源码核查报告 | 技能版本与最新日志一致；全中文分节；技能描述与 `package.json`、`src/`、README、测试一致 | `test/policy.test.js` 技能版本/日志与导出核对测试通过；核查记录见 `docs/reviews/2026-12-18-f04-skill-source-audit.md` |
| 04 | Agent 4 | 无 | 新增 `.github/pull_request_template.md` 与 `.github/workflows/pr-check.yml`（与工作区统一范本逐字一致，含基线祖先、空白与无合并提交检查） | PR 模板五章节齐全；工作流含最小权限、基线、空白、无合并提交检查；与范本哈希一致 | `test/policy.test.js` PR/CI 范本测试通过；PR 模板哈希 `e1941c9a...`、工作流哈希 `99dcec4d...` 与基线一致 |
| 05 | Agent 4 | 01–04 | `test/policy.test.js` 自动一致性检查（公共段哈希/子标记、范本漂移检测（`AHY_AGENTS_TEMPLATE`）、技能版本与中文日志、导出核对、PR/CI 范本、docs 目录） | 正向：`AHY_AGENTS_TEMPLATE=<统一范本> npm test` 通过；负向：范本改一字应失败并提示漂移 | 正向 `test/policy.test.js` 9 tests 通过；变异范本负向 exit 1（哈希不一致报错） |

命令与结果（2026-12-18，独立工作树内执行）：

```text
npm ci                                 -> added 85 packages（exit 0）
npm test                               -> 13 test files / 87 tests passed（exit 0；含 test/policy.test.js 9 tests）
npm run build                          -> vite build 成功，产物在 gitignored 的 dev/dist/（exit 0）
npm pack --dry-run                     -> 33 files，仅 src/ + README + package.json（exit 0）
AHY_AGENTS_TEMPLATE=<统一范本> npx vitest run test/policy.test.js -> 9 passed（exit 0）
AHY_AGENTS_TEMPLATE=<变异范本> npx vitest run test/policy.test.js -> 1 failed（exit 1，哈希不一致）
```

## 交叉审核 P2 修复（2026-12-18 追加）

- 交叉审核（Agent 2，被审 HEAD `f759cbf`）：无 P0/P1 代码/文档缺陷；P1 仅合入前置（创始人批准当前 HEAD、独立 Codex GitHub Review、独立合并会话），已按 P2 处理：
  - `test/policy.test.js` 修正用例名称并补齐三个公共标记块（`ahy-common-v1`、`studio-pr-v1`、`ahy-plan-v1`）计数、子标记位于公共段内、差异段不混入公共子标记，以及主标记顺序 `commonStart < commonEnd < localStart < localEnd` 断言。
  - `AGENTS.md`：经核对原 `origin/main:AGENTS.md` 未单列「禁止插件/plugin」「`git tag vX.Y.Z`、能力接口 breaking 升 major」两条（原依赖工作区根规范）；为自包含与两仓对齐，在 `ahy-local` 差异段补回，公共段 `ahy-common-v1` 逐字未变（SHA-256 `66c858…`）。
  - 本计划关联 PR 补真实链接；本机绝对路径脱敏；审查报告与 README 无本机绝对路径/临时路径。
  - P2-1（`pr-check` 仅三项 git 检查）：属既有 CI 范围，按约束不扩大 CI 执行/权限，保留说明；`npm test`/`npm run build`/`npm pack --dry-run` 本地验证。P2-3（`AHY_AGENTS_TEMPLATE` 可选漂移检查）：保留设计与文档说明（默认 CI 不执行，手动/复审可固定范本路径）。

## 交接与关闭

- 未完成项：PR 独立审查与独立合并待执行；真实后端联调未验证（既有约定：本仓测试用假数据不触网）；未修改 `vite.config.js` / `vitest.config.js` 以消除 Vite `configLoader` 未来默认变更提示（既有配置，非本次引入）；后续如新增业务 CI（`npm test`/`npm run build`）需另行审批，不在本 PR 扩大权限。
- 下一步：等待独立 Codex GitHub Review；通过后由独立合并会话按规范核验（需创始人批准当前 HEAD，因本 PR 含 CI 与审查合并规则变更）。合入后记录合并提交，并核实是否按计划保留/清理本次计划与核查报告。
- 用户三步复核：① 打开 `AGENTS.md`，确认 `<!-- ahy-common-v1:start -->` … `<!-- ahy-common-v1:end -->` 公共段与 `<!-- ahy-local:start -->` 差异段分离且三条隔离规矩、样式/图标约定完整保留；② 在独立工作树执行 `npm test` 与 `npm run build`，确认 87 项测试（含 `test/policy.test.js`）通过；③ 打开 `.agents/skills/files/SKILL.md`、同目录 `CHANGELOG.md` 与 `docs/reviews/2026-12-18-f04-skill-source-audit.md`，抽查适配器方法/导出/限制说明与 `src/file-manager/api.js`、`src/file-manager/index.js`、`package.json` 一致。
