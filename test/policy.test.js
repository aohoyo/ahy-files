import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

// 治理一致性守门：公共规范段基线、技能版本与中文更新日志、PR 模板、pr-check 工作流、docs 目录约定。
// 公共规范段与工作区范本逐字同步；工作区上下文可另跑 .agents/policy-baseline.json 记录的哈希对比。

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");

const read = (rel) => normalizeLf(readFileSync(resolve(root, rel), "utf8").replace(/^\uFEFF/, ""));
const normalizeLf = (s) => s.replace(/\r\n/g, "\n").replace(/\r/g, "\n");
const sha256 = (s) => createHash("sha256").update(s, "utf8").digest("hex");
const baseline = JSON.parse(read(".agents/policy-baseline.json"));

function extractBlock(text, startMarker, endMarker, label) {
  const startCount = text.split(startMarker).length - 1;
  const endCount = text.split(endMarker).length - 1;
  expect(startCount, `${label} 起始标记应出现 1 次`).toBe(1);
  expect(endCount, `${label} 结束标记应出现 1 次`).toBe(1);
  const i = text.indexOf(startMarker);
  const j = text.indexOf(endMarker);
  expect(j, `${label} 标记顺序错误`).toBeGreaterThan(i);
  return text.slice(i + startMarker.length, j).trim();
}

describe("公共规范段与基线一致", () => {
  const agents = read("AGENTS.md");
  const common = extractBlock(agents, "<!-- ahy-common-v1:start -->", "<!-- ahy-common-v1:end -->", "公共规范段");
  const local = extractBlock(agents, "<!-- ahy-local:start -->", "<!-- ahy-local:end -->", "仓库差异段");

  it("AGENTS.md 公共段哈希与 .agents/policy-baseline.json 一致", () => {
    expect(sha256(common)).toBe(baseline.publicSpec.sha256);
  });

  it("三个公共标记块完整存在且位于公共段内，公共段位于差异段之前", () => {
    for (const [start, end, label] of [
      ["<!-- ahy-common-v1:start -->", "<!-- ahy-common-v1:end -->", "公共规范段"],
      ["<!-- studio-pr-v1 -->", "<!-- /studio-pr-v1 -->", "studio-pr-v1"],
      ["<!-- ahy-plan-v1:start -->", "<!-- ahy-plan-v1:end -->", "ahy-plan-v1"],
    ]) {
      expect(agents.split(start).length - 1, `${label} ${start} 应出现 1 次`).toBe(1);
      expect(agents.split(end).length - 1, `${label} ${end} 应出现 1 次`).toBe(1);
      if (label !== "公共规范段") {
        expect(common, `${label} 应位于公共规范段内`).toContain(start);
        expect(common, `${label} 应位于公共规范段内`).toContain(end);
      }
    }
    for (const marker of [
      "<!-- studio-pr-v1 -->",
      "<!-- /studio-pr-v1 -->",
      "<!-- ahy-plan-v1:start -->",
      "<!-- ahy-plan-v1:end -->",
    ]) {
      expect(local).not.toContain(marker);
    }
    const positions = [
      "<!-- ahy-common-v1:start -->",
      "<!-- ahy-common-v1:end -->",
      "<!-- ahy-local:start -->",
      "<!-- ahy-local:end -->",
    ].map((marker) => agents.indexOf(marker));
    expect(positions.every((pos) => pos >= 0), "四个主标记均应存在").toBe(true);
    for (let i = 1; i < positions.length; i++) {
      expect(positions[i], "主标记顺序应为 commonStart < commonEnd < localStart < localEnd").toBeGreaterThan(positions[i - 1]);
    }
    expect(local.trim().length).toBeGreaterThan(0);
  });

  it("若提供 AHY_AGENTS_TEMPLATE，公共段相对统一范本未漂移", () => {
    const tplPath = process.env.AHY_AGENTS_TEMPLATE;
    if (!tplPath) return;
    const tpl = readFileSync(tplPath, "utf8").replace(/^\uFEFF/, "");
    const tplCommon = extractBlock(tpl, "<!-- ahy-common-v1:start -->", "<!-- ahy-common-v1:end -->", "范本公共规范段");
    expect(sha256(normalizeLf(tplCommon))).toBe(baseline.publicSpec.sha256);
  });
});

describe("PR 模板与 pr-check 工作流", () => {
  it("PR 模板章节齐全且与基线一致", () => {
    const pr = read(".github/pull_request_template.md");
    for (const heading of ["## 任务与影响范围", "## 风险等级与依据", "## 验证证据", "## 回退方案", "## 审查与合并"]) {
      expect(pr).toContain(heading);
    }
    expect(sha256(pr)).toBe(baseline.github.pullRequestTemplateSha256);
  });

  it("pr-check 校验基线、空白、无合并提交且最小权限", () => {
    const wf = read(".github/workflows/pr-check.yml");
    for (const want of [
      "pull_request:",
      "branches: [main]",
      "permissions:",
      "contents: read",
      "git merge-base --is-ancestor",
      "git diff --check",
      "git rev-list --merges",
    ]) {
      expect(wf).toContain(want);
    }
    expect(sha256(wf)).toBe(baseline.github.prCheckWorkflowSha256);
  });
});

describe("模块技能版本与中文更新日志", () => {
  const skill = read(baseline.skill.path);
  const fmMatch = /^---\n([\s\S]*?)\n---\n/.exec(skill);
  const fm = fmMatch ? fmMatch[1] : "";

  it("SKILL.md frontmatter 带 name 与带引号三段版本号", () => {
    expect(fmMatch, "SKILL.md 缺少 YAML frontmatter").toBeTruthy();
    expect(fm).toMatch(new RegExp(`^name:\\s*${baseline.skill.name}\\s*$`, "m"));
    expect(fm).toContain("metadata:");
    const ver = /^\s+version:\s*"(\d+\.\d+\.\d+)"\s*$/m.exec(fm);
    expect(ver, "缺少带引号三段版本号 metadata.version").toBeTruthy();
    expect(ver[1]).toBe(baseline.skill.version);
  });

  it("CHANGELOG.md 全中文、有未发布区且最新编号与版本一致", () => {
    const changelog = read(baseline.skill.path.replace(/SKILL\.md$/, "CHANGELOG.md"));
    expect(changelog.trimStart().startsWith("# 更新日志")).toBe(true);
    expect(changelog).toContain("## [未发布]");
    for (const banned of ["### Added", "### Changed", "### Fixed", "### Removed", "### Security"]) {
      expect(changelog).not.toContain(banned);
    }
    const versions = [...changelog.matchAll(/^## \[(\d+\.\d+\.\d+)\] - (\d{4}-\d{2}-\d{2})\s*$/gm)];
    expect(versions.length, "缺少「## [版本] - 日期」条目").toBeGreaterThan(0);
    expect(versions[0][1]).toBe(baseline.skill.version);
    const latest = changelog.slice(changelog.indexOf(versions[0][0]));
    expect(latest).toMatch(/### (新增|变更|修复|移除|安全)/);
  });

  it("说明书描述与 package.json 公开导出约束一致", () => {
    const pkg = JSON.parse(read("package.json"));
    expect(pkg.name).toBe("@aohoyo/ahy-files");
    expect(Object.keys(pkg.exports)).toEqual([".", "./file-manager", "./package.json"]);
    expect(pkg.files).toEqual(["src"]);
    expect(pkg.sideEffects).toEqual(expect.arrayContaining(["**/*.css", "**/*.vue"]));
    expect(pkg).not.toHaveProperty("type");
    expect(pkg.peerDependencies).toMatchObject({ vue: expect.any(String), "element-plus": expect.any(String) });
    for (const name of [
      "FileManager", "createRequest", "createStorageApi",
      "baseName", "crumbs", "encodeKey", "extOf", "isUnder", "isWritable", "parentDir", "splitName", "toDir",
      "checkName", "copyName", "nextNumbered", "uniqueName",
      "SORTS", "matchQuery", "sortEntries", "typeOf", "fmtSize", "fmtTime", "sumSize",
    ]) {
      expect(skill, `说明书应列出导出 ${name}`).toContain(name);
    }
  });
});

describe("docs 计划与审查目录约定", () => {
  it("docs、plans、reviews 说明文件存在且说明命名规则", () => {
    for (const rel of ["docs/README.md", "docs/plans/README.md", "docs/reviews/README.md"]) {
      expect(existsSync(resolve(root, rel)), `${rel} 应存在`).toBe(true);
      expect(read(rel).trim().length).toBeGreaterThan(0);
    }
    expect(read("docs/plans/README.md")).toContain("YYYY-MM-DD");
    expect(read("docs/reviews/README.md")).toContain("YYYY-MM-DD");
  });
});
