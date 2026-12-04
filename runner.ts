import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parse } from "yaml";
import { main, PROXY_RULE_PREFIXES, REJECT_RULE_PREFIXES } from "./src/verge-parse";
import {
  ensureGeositeRepo,
  matchGeositeGroup,
  readGeositeGroups,
  type GeositeGroups,
} from "./src/geosite";
import { ensureGeoipRepo, readGeoipGroups } from "./src/geoip";
import { homedir } from "node:os";

/** startup.ts 所在目录，相对路径的运行期参数均以此为准 */
const ROOT_DIR = dirname(fileURLToPath(import.meta.url));
/** 运行期参数，与 startup.ts 同目录 */
const SETTING_FILE = join(ROOT_DIR, "setting.yaml");
const setting = parse(readFileSync(SETTING_FILE, "utf-8")) as Setting.Config;

/** Clash Verge Rev 的数据目录，位置固定 */
const CVR_PATH = `${homedir()}\\AppData\\Roaming\\io.github.clash-verge-rev.clash-verge-rev`;
const CONFIG_FILE = join(CVR_PATH, setting["config-file"]);
/** GEOSITE 数据源仓库的本地克隆目录 */
const GEOSITE_DIR = resolve(ROOT_DIR, setting["geosite-dir"]);
/** 规则组数据目录，文件名即分组名 */
const GEOSITE_DATA_DIR = join(GEOSITE_DIR, "data");
/** GEOIP 数据源仓库的本地克隆目录 */
const GEOIP_DIR = resolve(ROOT_DIR, setting["geoip-dir"]);
/** 规则组数据目录，文件名即分组名 */
const GEOIP_TEXT_DIR = join(GEOIP_DIR, "text");
const DISPLAY_RULES = setting["display-rules"];
const TEST_DOMAIN_LIST = setting["test-domains"];
const RULE_TYPES = setting["rule-types"];

export async function run(): Promise<void> {
  try {
    console.log("starting...");

    // 数据拉取与分组校验放在流程最前，规则组缺失时规则永不命中，直接终止执行
    await ensureGeositeRepo(setting["geosite-repo"], GEOSITE_DIR);
    await ensureGeoipRepo(setting["geoip-repo"], GEOIP_DIR);

    const rulePrefixes = [...REJECT_RULE_PREFIXES, ...PROXY_RULE_PREFIXES];
    const geosite = loadGeositeGroups(rulePrefixes);
    validateGeoipGroups(rulePrefixes);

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

    for (const domain of TEST_DOMAIN_LIST) {
      matchTest(domain, rules, geosite);
    }

    console.log("done.");
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
  }
}

/** 按 mihomo 的规则顺序输出第一条命中的规则 */
function matchTest(domain: string, rules: string[], geosite: GeositeGroups) {
  const normalized = domain.toLowerCase();
  const index = rules.findIndex((rule) => isRuleMatched(rule, normalized, geosite));
  console.log(` * "${domain}" match`, index < 0 ? "None" : rules[index]);
}

/**
 * 判断域名是否命中规则，GEOIP 等非域名规则与未实现的规则类型按不命中处理
 *
 * GEOSITE 的域名在 domain-list-community 数据文件中，必须查表匹配，无法用 includes 近似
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

/** 收集规则引用的指定类型分组名，mihomo 忽略大小写，这里统一按小写查找 */
function collectGroups(rules: readonly string[], type: string): Set<string> {
  const groups = new Set<string>();

  for (const rule of rules) {
    const [ruleType, group] = rule.split(",");
    if (ruleType === type && group !== undefined) groups.add(group.toLowerCase());
  }

  return groups;
}

/**
 * 加载规则引用的 GEOSITE 分组，分组不存在时警告并退出
 */
function loadGeositeGroups(rules: readonly string[]): GeositeGroups {
  const wanted = collectGroups(rules, RULE_TYPES.geosite);
  const groups = readGeositeGroups(GEOSITE_DATA_DIR, wanted);
  const missing = [...wanted].filter((group) => !groups.has(group));

  if (missing.length > 0) {
    console.warn("domain-list-community 没有以下分组:", missing);
    process.exit(1);
  }

  return groups;
}

/**
 * 校验规则引用的 GEOIP 分组，分组文件不存在时警告并退出
 *
 * 与 GEOSITE 一致，文件名存在即分组可用
 */
function validateGeoipGroups(rules: readonly string[]): void {
  const wanted = collectGroups(rules, RULE_TYPES.geoip);
  const groups = readGeoipGroups(GEOIP_TEXT_DIR);
  const missing = [...wanted].filter((group) => !groups.has(group));

  if (missing.length > 0) {
    console.warn("Loyalsoldier/geoip 没有以下分组:", missing);
    process.exit(1);
  }
}
