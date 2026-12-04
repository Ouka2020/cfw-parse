import rules from "../rules.yaml";

export { main, PROXY_RULE_PREFIXES, REJECT_RULE_PREFIXES };

/**
 * 固定走 REJECT 的规则前缀 (不含目标策略组)
 *
 * 与 proxy 规则一致，目标策略组在生成规则时统一拼接
 */
const REJECT_RULE_PREFIXES: readonly string[] = rules.reject;

/**
 * 需要走代理的规则前缀 (不含目标策略组)
 *
 * 手工去重，模块加载时只构建一次，避免重复规则在匹配阶段被重复遍历
 */
const PROXY_RULE_PREFIXES: readonly string[] = rules.proxy;

/** 根据策略组名生成完整规则列表，只有策略组名是变量 */
function buildRules(proxyGroup: string): string[] {
  const rules: string[] = [];

  for (const prefix of REJECT_RULE_PREFIXES) {
    rules.push(`${prefix},REJECT`);
  }
  for (const prefix of PROXY_RULE_PREFIXES) {
    rules.push(`${prefix},${proxyGroup}`);
  }
  // 未匹配规则走直连
  rules.push("MATCH,DIRECT");

  return rules;
}

/** 机场展示流量/到期信息的伪节点，名称中的数值会变化，按关键字过滤 */
const INFO_PROXY_NAME_PATTERN = /剩余流量|套餐到期/;

// oxlint-disable-next-line no-unused-vars
function main(config: ClashMeta.Configuration, profileName: string): ClashMeta.Configuration {
  // 全局指纹已弃用，直接移除该字段
  delete config["global-client-fingerprint"];

  if (config.proxies) {
    // hysteria2 节点不参与分流，同时剔除展示流量/到期信息的伪节点
    config.proxies = config.proxies.filter(
      (proxy) => proxy.type !== "hysteria2" && !INFO_PROXY_NAME_PATTERN.test(proxy.name),
    );
  }

  if (config["proxy-groups"]) {
    // 全部流量统一交给以 profile 命名的自动测速组
    config["proxy-groups"] = [
      {
        name: profileName,
        type: "url-test",
        proxies: config.proxies.map((proxy) => proxy.name),
      },
    ];
  }

  if (config.rules) {
    config.rules = buildRules(profileName);
  }

  return config;
}
