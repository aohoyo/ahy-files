---
name: files
metadata:
  version: "1.0.0"
description: ahy-files 前端模板仓说明书：FileManager 组件入参与导出、适配器约定与 createStorageApi、三条隔离规矩、Element Plus 与样式/图标守门、构建测试和已知限制。要在宿主后台接入文件管理组件、写适配器或改动本仓源码时使用。
---

# ahy-files 前端模板仓（Vue 3 组件，发源码）

技能版本见文件头 `metadata.version`，变更及升级影响见[更新日志](CHANGELOG.md)。

本仓是 ahy 框架的前端模板仓：Vue 3 组件与页面，发 `.vue` / `.js` 源码不预编译，由使用方打包器编译。完整字段与接口表以仓内 `README.md` 为准，本页是接入与改动速查。

## 导出入口

`src/index.js` 重导出 `src/file-manager/index.js`，包导出：

- 组件：`FileManager`（`src/file-manager/FileManager.vue`）；
- 适配器：`createRequest`、`createStorageApi`（`src/file-manager/api.js`）；
- 纯逻辑工具：路径 `baseName` / `crumbs` / `encodeKey` / `extOf` / `isUnder` / `isWritable` / `parentDir` / `splitName` / `toDir`；命名 `checkName` / `copyName` / `nextNumbered` / `uniqueName`；排序 `SORTS` / `matchQuery` / `sortEntries` / `typeOf`；格式化 `fmtSize` / `fmtTime` / `sumSize`。

`package.json` 的 `exports` 提供 `.`、`./file-manager`、`./package.json`，`files` 只包含 `src`；不写 `"type": "module"`（rspack 会按严格 ESM 解析，`.js` 相对导入不带扩展名会失败）。

## FileManager 入参

| 入参 | 说明 |
|---|---|
| `api` | 必填，适配器对象（方法见下表） |
| `writableRoots` | 兼容保留，已不参与判断；可写与否只看 `can` |
| `can` | 权限回调 `can(action)`；`action` 为 `upload` / `create` / `rename` / `move` / `copy` / `delete` / `download`；不传则都放行，未知动作不放行；无权限的命令置灰并显示原因 |
| `accept`、`maxSize` | 允许的后缀数组与单文件上限（字节）；不传按后端随列目录返回的 `limits` |

组件要填满父容器高度（父容器需定高纵向弹性盒）；用法与演示见 `README.md` 与 `dev/`。

## 适配器约定

组件不直接调任何后端接口，只认 `api.js` 适配器。约定三条：出错 reject 且 `message` 是给使用者看的话（提示由组件统一弹）；根目录是空串、目录以 `/` 结尾；条目 `mtime` 为 unix 秒。

| 方法 | 入参 | 返回 |
|---|---|---|
| `list` | `prefix`、`marker`、`fresh` | `{ prefix, entries, marker, downloadBase, limits }`；`fresh` 为真时跳过后端缓存回源 |
| `uploadTicket` | `name`、`key` | `{ token, key, uploadUrl }` 直传凭证 |
| `upload` | 可选。`key`、`file`、`onProgress`、`signal` | 提供时组件直接用适配器传文件；不提供时组件拿凭证按七牛表单直传 |
| `createFolder` | `prefix`、`name` | 无（失败 reject） |
| `rename` | `key`、`to` | 无（`to` 是完整新对象名） |
| `move` / `copy` | `items`（`{ key, name? }`）、`toDir` | 每项实际落下的 `{ from, to }`；重名由后端加「 (n)」 |
| `remove` | `keys` | 无；目录传带尾斜杠的目录名，连同内容一起删 |
| `downloadUrl` | `key` | 下载地址；`linkUrl` 可选，是复制链接用的直链 |
| `thumbUrl` | `key`、`width` | 图片缩略图地址；可回字符串或 Promise |

`createStorageApi` 默认接 ahy-storage：`base` 默认 `/v1/storage/admin`（`list` / `mkdir` / `rename` / `move` / `copy` / `delete`），`ticketUrl` 默认 `/v1/storage/ticket`，均可配置；`list` 把后端 `max_size` 映射为 `maxSize` 并记住 `download_base`，条目 `is_dir` 或 key 以 `/` 结尾按目录识别。`createRequest` 为默认请求层（Bearer 令牌、拆 `{code, message, data}` 响应信封）。

## 硬性约定（改代码前先读）

- **三条隔离规矩**（`test/isolation.test.js` 守门）：① 不直接调后端接口，只认 `api.js` 适配器；② Element Plus 组件全部显式引入，且只从 `element-plus/es` 引、组件与样式成对引入；③ 不用全局状态单例（无 pinia / vuex，不往 window 挂状态）。
- **样式与控件**：取色只用 Element Plus CSS 变量（`--el-*`，文件类型图标颜色除外）；写原生 CSS 不用 sass；类名一律 `fm-` 前缀；组件私有样式放各自 `<style scoped>`，`styles.css` 只放跨组件共用基类与传送出组件树的部分；不覆盖 Element 内部类名（唯一例外 `.fm-toast .el-message__icon`）；标准动作走 Element Plus，仿资源管理器观感的控件保留原生元素并说明理由。
- **图标**：全用微软 Fluent（`@fluentui/svg-icons`），`icons/fluent.js` 是 `scripts/gen-icons.mjs` 生成物，禁手改；换图标改脚本表后跑 `npm run icons`，`test/icons.test.js` 守门。
- **构建与安装**：只发 `src/` 源码；`sideEffects` 必须保留 `**/*.css` 与 `**/*.vue`；使用方以完整 commit sha 安装（不写 tag）；本仓试用用 `npm pack`，不要目录链接。
- 注释中文、导出函数与组件有说明、全仓禁 emoji。

## 验证与测试

```bash
npm test         # vitest：api/format/icons/isolation/naming/navigation/path/permissions/render/selection/sort/uploads/policy
npm run build    # 构建演示页（dev/）
npm run dev      # 演示页 http://127.0.0.1:5183（假数据）
npm run icons    # 修改图标表后重新生成 fluent.js
```

- 改组件需过 `test/render.test.js` 并查看演示页；改权限、适配器、上传行为补对应测试。
- `test/policy.test.js` 校验公共规范段基线、技能版本与中文日志、PR 模板与 pr-check 工作流、docs 目录约定。
- 涉及后端联调时对照 ahy-storage 的 `/v1/storage/admin/*` 与响应信封；本仓测试不触网。

## 已知限制

- 一次移动、复制、删除最多 500 项，组件自动分批；单目录对象超过 1000 个后端会回「文件夹太大」，第一期不做后台任务。
- 搜索只搜当前目录已加载内容；还有未加载页时先点「加载更多」。
- 拖入文件夹依赖浏览器目录条目接口（Chrome、Edge 支持；Firefox 旧版只收文件）；目录读取深度封 8 层。
- 上传无断点续传和暂停；目录改名/移动/复制/删除为同步请求，只有「正在处理」遮罩无百分比进度。
