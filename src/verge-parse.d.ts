export { main, PROXY_RULE_PREFIXES, REJECT_RULES };
/** 固定走 REJECT 的规则，与策略组无关 */
declare const REJECT_RULES: readonly string[];
/**
 * 需要走代理的规则前缀 (不含目标策略组)
 *
 * 手工去重，模块加载时只构建一次，避免重复规则在匹配阶段被重复遍历
 */
declare const PROXY_RULE_PREFIXES: readonly string[];
declare function main(config: ClashMeta.Configuration, profileName: string): ClashMeta.Configuration;
