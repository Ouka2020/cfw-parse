# cfw-parse

Clash Verge Rev / mihomo 的「配置处理脚本」（Profile Script）。

把订阅配置交给脚本处理后再激活，实现统一节点过滤、策略组重建与规则替换。构建产物会被自动复制到 Verge 的 profiles 目录并作为 script 扩展执行。

## 功能

订阅配置进入 `main(config, profileName)` 后会做以下处理：

| 处理         | 说明                                                                                                    |
| ------------ | ------------------------------------------------------------------------------------------------------- |
| 移除废弃字段 | 删除 `global-client-fingerprint`（mihomo 已弃用）                                                       |
| 过滤节点     | 剔除 `hysteria2` 节点，以及机场用来展示流量/到期信息的伪节点（名称含 `剩余流量`、`套餐到期`）           |
| 重建策略组   | 所有节点合并为一个以 profile 名命名的 `url-test` 组                                                     |
| 替换规则     | 使用内置规则列表替换订阅自带规则：4 条 `REJECT` + 62 条域名规则 + 33 条 `IP-CIDR` 规则 + `MATCH,DIRECT` |
| 规则自检     | `startup.ts` 启动时检查规则前缀是否有重复，有重复直接终止执行                                           |

## 环境要求

- Node.js 20.19+（推荐 22 LTS 及以上）
- pnpm

## 快速开始

```bash
# 安装依赖
pnpm install

# 配置本地测试使用的 Verge 配置文件路径（可选，不配置则使用默认目录）
# .env.dev
CONFIG_FILE_PATH=c:/Users/{username}/AppData/Roaming/io.github.clash-verge-rev.clash-verge-rev/clash-verge.yaml

# 开发调试：监听 src 变化，用配置文件跑一遍脚本并输出规则匹配结果
pnpm dev

# 生产构建：输出 dist/verge-parse.min.js，并自动复制到 Verge profiles 目录
pnpm build
```

`CONFIG_FILE_PATH` 既可以指向配置文件，也可以指向 Verge 配置目录（自动拼接 `clash-verge.yaml`）；未设置时回退到默认目录 `%APPDATA%\io.github.clash-verge-rev.clash-verge-rev\clash-verge.yaml`。

## 目录结构

```text
.
├── src/
│   ├── verge-parse.ts      # 脚本入口：main(config, profileName) 与规则定义
│   └── clash-meta.d.ts     # mihomo 配置类型 (ClashMeta.*)
├── startup.ts              # 本地调试入口：读取配置 -> 执行 main -> 打印结果
├── profile.d.ts            # Clash Verge profiles.yaml 类型 (ClashVerge.*)
├── vite.config.ts          # 构建配置：剥离 export、自动部署到 Verge
└── dist/                   # 构建产物
```

## 构建产物

产物为 `dist/verge-parse.min.js`，需要满足 Verge 以普通脚本执行的要求：

- 只暴露全局函数 `main(config, profileName)`，源码中的 `export` 语句在构建阶段被剥离
- 关闭标识符压缩（`mangle: false`），保证函数名与参数名保持原始写法
- 生产构建自动 `dropConsole`

构建完成后，`vite-plugin-static-copy` 会读取 Verge 的 `profiles.yaml`，把产物按当前订阅所引用的 script 文件名复制进 profiles 目录，实现「构建即部署」。

## 开发说明

- 规则列表在 `src/verge-parse.ts` 中维护，`PROXY_RULE_PREFIXES` 为静态去重列表，新增规则时需自行确认不重复
- 修改后建议执行类型检查：

```bash
node node_modules/typescript/bin/tsc -p tsconfig.app.json --noEmit
```

- 调试脚本 `startup.ts` 会对 `TEST_DOMAIN_LIST` 中的域名逐条输出命中的规则，便于确认分流结果

## License

[GPL-3.0-OR-LATER](LICENSE)
