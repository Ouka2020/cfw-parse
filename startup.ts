import { readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { parse } from "yaml";
import { main, PROXY_RULE_PREFIXES } from "./src/verge-parse";
import { loadEnv } from "vite";

const CONFIG_FILE_NAME = "clash-verge.yaml";

// loadEnv 默认只返回 VITE_ 前缀的变量，第三个参数传 "" 以加载全部变量
const env = loadEnv("dev", process.cwd(), "");

/** CONFIG_FILE_PATH 可指向配置文件或所在目录，统一解析成完整文件路径 */
function resolveConfigFile(envPath: string): string {
  try {
    return statSync(envPath).isDirectory() ? join(envPath, CONFIG_FILE_NAME) : envPath;
  } catch {
    // 路径不存在时原样返回，由读取阶段给出明确报错
    return envPath;
  }
}

const CONFIG_FILE = resolveConfigFile(env.CONFIG_FILE_PATH);
const DISPLAY_RULES = 50;
const TEST_DOMAIN_LIST = ["mendeley.com", "microsoft.com", "x.com", "www.baidu.com", "google.com"];

console.log("config file:", CONFIG_FILE);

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
  // 用 includes 直接匹配，避免每次过滤都编译正则
  for (const domain of TEST_DOMAIN_LIST) {
    matchTest(domain, rules);
  }

  console.log("done.");
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
}

function matchTest(domain: string, rules: string[]) {
  const result = rules.filter((rule) => rule.includes(domain));
  console.log(` * "${domain}" match`, result.length > 0 ? result : [rules[rules.length - 1]]);
}
