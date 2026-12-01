import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parse } from "yaml";
import { main, PROXY_RULE_PREFIXES, REJECT_RULES } from "./src/verge-parse";
import { matchGeositeGroup, readGeositeGroups, type GeositeGroups } from "./src/geosite";
import { homedir } from "node:os";

/** 运行期参数，与 startup.ts 同目录 */
const SETTING_FILE = join(dirname(fileURLToPath(import.meta.url)), "setting.yaml");
const setting = parse(readFileSync(SETTING_FILE, "utf-8")) as Setting.Config;

/** Clash Verge Rev 的数据目录，位置固定 */
const CVR_PATH = `${homedir()}\\AppData\\Roaming\\io.github.clash-verge-rev.clash-verge-rev`;
const CONFIG_FILE = join(CVR_PATH, setting["config-file"]);
const GEOSITE_FILE = join(CVR_PATH, setting["geosite-file"]);
const DISPLAY_RULES = setting["display-rules"];
const TEST_DOMAIN_LIST = setting["test-domains"];
const RULE_TYPES = setting["rule-types"];

try {
  console.log("starting...");

  // 规则前缀必须唯一，出现重复直接终止执行
  const seenRules = new Set<string>();
  const duplicatedRules = PROXY_RULE_PREFIXES.filter((rule) => {
    if (seenRules.has(rule)) return true;
    seenRules.add(rule);
    return false;
  });
  if (duplicatedRules.length > 0) {
    throw new Error(`PROXY_RULE_PREFIXES 存在重复规则: ${duplicatedRules.join(", ")}`);
  }

  const config = main(parse(readFileSync(CONFIG_FILE, "utf-8")), "PROXY");
  const rules = config.rules ?? [];

  console.log(`first ${DISPLAY_RULES} rules:`, rules.slice(0, DISPLAY_RULES));

  console.log(`\ndomain test:`);

  // GEOSITE 分组缺失时规则永不命中，解析前先加载规则引用的分组并校验
  const geosite = loadGeositeGroups([...REJECT_RULES, ...PROXY_RULE_PREFIXES]);
  for (const domain of TEST_DOMAIN_LIST) {
    matchTest(domain, rules, geosite);
  }

  console.log("done.");
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
}

/** 按 mihomo 的规则顺序输出第一条命中的规则 */
function matchTest(domain: string, rules: string[], geosite: GeositeGroups) {
  const normalized = domain.toLowerCase();
  const index = rules.findIndex((rule) => isRuleMatched(rule, normalized, geosite));
  console.log(` * "${domain}" match`, index < 0 ? "None" : rules[index]);
}

/**
 * 判断域名是否命中规则，未实现的规则类型按不命中处理
 *
 * GEOSITE 的域名在 geosite.dat 中，必须查表匹配，无法用 includes 近似
 */
function isRuleMatched(rule: string, domain: string, geosite: GeositeGroups): boolean {
  const [type, payload] = rule.split(",");

  switch (type) {
    case RULE_TYPES.match:
      return true;
    case RULE_TYPES.domain:
      return domain === payload;
    case RULE_TYPES["domain-suffix"]:
      return domain === payload || domain.endsWith(`.${payload}`);
    case RULE_TYPES["domain-keyword"]:
      return domain.includes(payload);
    case RULE_TYPES.geosite:
      return matchGeositeGroup(geosite, payload, domain);
    default:
      return false;
  }
}

/** 取出规则引用的 GEOSITE 分组名，非 GEOSITE 规则返回 undefined */
function geositeGroupOf(rule: string): string | undefined {
  const [type, group] = rule.split(",");
  return type === RULE_TYPES.geosite ? group : undefined;
}

/**
 * 加载规则引用的 GEOSITE 分组，分组不存在时提示并退出
 *
 * mihomo 匹配分组名与域名时忽略大小写，这里统一按小写保存
 */
function loadGeositeGroups(rules: readonly string[]): GeositeGroups {
  const wanted = new Set<string>();
  for (const rule of rules) {
    const group = geositeGroupOf(rule);
    if (group) wanted.add(group.toLowerCase());
  }

  const groups = readGeositeGroups(readFileSync(GEOSITE_FILE), wanted);
  const missing = [...wanted].filter((group) => !groups.has(group));

  if (missing.length > 0) {
    console.log("geosite.dat 没有以下分组:", missing);
    process.exit(1);
  }

  return groups;
}
