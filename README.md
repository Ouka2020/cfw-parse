# cvr-parse

Clash Verge Rev / mihomo 的「配置处理脚本」（Profile Script）。

把订阅配置交给脚本处理后再激活，实现统一节点过滤、策略组重建与规则替换。构建产物会被自动复制到 Verge 的 profiles 目录并作为 script 扩展执行。

## 功能

订阅配置进入 `main(config, profileName)` 后会做以下处理：

| 处理         | 说明                                                                                          |
| ------------ | --------------------------------------------------------------------------------------------- |
| 移除废弃字段 | 删除 `global-client-fingerprint`（mihomo 已弃用）                                             |
| 过滤节点     | 剔除 `hysteria2` 节点，以及机场用来展示流量/到期信息的伪节点（名称含 `剩余流量`、`套餐到期`） |
| 重建策略组   | 所有节点合并为一个以 profile 名命名的 `url-test` 组                                           |
| 替换规则     | 用内置规则清单替换订阅自带规则：`REJECT` 规则 + 策略组规则前缀 + `MATCH,DIRECT`               |

`pnpm dev` 在调用 `main` 之前还会完成数据准备与自检：

- GEOSITE 数据：同步 v2fly/domain-list-community
- GEOIP 数据：同步 Loyalsoldier/geoip（release 分支，仅 text 目录）
- 数据源同步：本地克隆存在修改时先提示选择拉取最新（丢弃修改）或使用本地修改（跳过更新）
- 规则自检：校验规则前缀唯一性与 GEOSITE、GEOIP 分组存在性，异常直接终止执行

## 环境要求

- Node.js 26 LTS（`devEngines.runtime` 要求 `^26.0.0`；`startup.ts` 依赖 `module.registerHooks`）
- pnpm 12+

## 快速开始

```bash
# 安装依赖
pnpm install

# 开发调试：同步 GEOSITE/GEOIP 数据，用本地配置跑一遍脚本并输出规则匹配结果
pnpm dev

# 生产构建：输出 dist/verge-parse.min.js，并自动复制到 Verge profiles 目录
pnpm build
```

运行参数在根目录 `setting.yaml` 中配置：`config-file` 为 Verge 数据目录内的主配置文件名；`geosite-repo` 为 GEOSITE 数据源仓库，`geosite-dir` 为其本地克隆目录；`geoip-repo` 为 GEOIP 数据源仓库，`geoip-dir` 为其本地克隆目录；`display-rules` 为打印的规则条数；`test-domains` 为逐条测试的域名列表；`rule-types` 为规则类型名映射，需与 `src/verge-parse.ts` 中书写的规则一致。

`pnpm dev` 会监听 `src/*.ts`、`runner.ts`、`rules.yaml` 与 `setting.yaml`，改动后自动重跑。

## 目录结构

```text
.
├── src/
│   ├── verge-parse.ts      # 脚本入口：main(config, profileName)、节点过滤与规则构建
│   ├── geosite.ts          # GEOSITE 数据源同步、规则组加载与域名匹配
│   ├── geoip.ts            # GEOIP 数据源同步与分组校验
│   ├── sparse-repo.ts      # 规则组数据源仓库的稀疏克隆与更新
│   └── clash-meta.d.ts     # mihomo 配置类型 (ClashMeta.*)
├── startup.ts              # pnpm dev 入口：注册 YAML 加载钩子后执行 runner
├── runner.ts               # 本地调试：同步数据源 -> 校验分组 -> 读取配置 -> 打印匹配结果
├── rules.d.ts              # 规则清单 (rules.yaml) 类型定义
├── rules.yaml              # 内置规则清单（reject 与 proxy）
├── setting.yaml            # 调试运行期参数
├── setting.d.ts            # 运行期参数 (setting.yaml) 类型定义
├── geosite/                # domain-list-community 稀疏克隆（仅 data 目录，不入库）
├── geoip/                  # Loyalsoldier/geoip 稀疏克隆（仅 text 目录，不入库）
├── profile.d.ts            # Clash Verge profiles.yaml 类型 (ClashVerge.*)
├── vite.config.ts          # 构建配置：剥离 export、自动部署到 Verge
├── .github/
│   ├── workflows/node.yml  # push main：安装依赖并执行 semantic-release
│   └── dependabot.yml      # 每周检查 GitHub Actions 依赖更新
└── dist/                   # 构建产物
```

## 构建产物

产物为 `dist/verge-parse.min.js`，需要满足 Verge 以普通脚本执行的要求：

- 只暴露全局函数 `main(config, profileName)`，源码中的 `export` 语句在构建阶段被剥离
- 关闭标识符压缩，保证函数名与参数名保持原始写法
- 生产构建移除 `console` 调用

构建完成后，会读取 Verge 的 `profiles.yaml` 当前 profile，把产物按当前订阅所引用的 script 文件名复制进 profiles 目录，实现「构建即部署」。

## 开发说明

- 规则清单在 `rules.yaml` 中维护（`reject` 与 `proxy`），`runner.ts` 启动时校验 proxy 前缀唯一性，重复直接终止执行；构建期由 `unplugin-yaml` 内联进产物，开发期由 `startup.ts` 注册的 Node 加载钩子解析
- GEOSITE 分组来自 v2fly/domain-list-community：文件名即分组名，文件存在即分组可用，规则引用的分组缺失时警告并退出；删除该目录可重新克隆
- GEOIP 分组来自 Loyalsoldier/geoip 的 release 分支：`text` 目录内 `<分组>.txt` 存在即分组可用，规则引用的分组缺失时警告并退出；删除该目录可重新克隆
- 规则文件支持 `full:`、`domain:`（省略前缀同此）、`keyword:`、`regexp:` 与 `include:`，`include:` 可附带 `@attribute` / `@-attribute` 做条目筛选；`ext:` 引用外部数据源，无法在本地展开，会被忽略
- 修改后建议执行类型检查：

```bash
node node_modules/typescript/bin/tsc -p tsconfig.app.json --noEmit
```

- 调试入口 `startup.ts` 执行 `runner.ts`，对 `setting.yaml` 中 `test-domains` 的域名逐条输出命中的规则，便于确认分流结果

## 持续集成与发布

- 推送 `main` 触发 [Node.js CI](.github/workflows/node.yml)：以 Node 26 + pnpm 12 安装依赖后执行 `pnpm run semantic-release`，需要仓库 Secrets 中的 `GH_TOKEN`（具备推送权限）
- 版本号与更新日志由 semantic-release 依据 Conventional Commits 自动生成：只创建 GitHub Release（`npmPublish: false`），并回写 `CHANGELOG.md` 与 `package.json`
- Dependabot 每周一检查 `github-actions` 生态依赖并提交 PR；手动触发可打开仓库 Insights → Dependency graph → Dependabot → `Check for updates`（或 Settings → Code security → Dependabot），向 `.github/dependabot.yml` 推送任意改动也会触发一次检查

## License

[GPL-3.0-OR-LATER](LICENSE)
