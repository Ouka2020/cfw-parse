/**
 * GEOSITE 规则组 (v2fly domain-list-community) 的加载与域名匹配
 *
 * 数据源仓库的 data 目录中，文件名即分组名，内容为每行一条规则:
 *
 * domain:example.com   匹配域名本身及其子域名 (省略前缀时行为相同)
 * full:example.com     仅匹配域名本身
 * keyword:example      域名包含关键字
 * regexp:^ad\d+\.      正则匹配
 * include:other        引入其他分组的条目，可附带 @attribute 筛选
 *
 * # 起为注释，可出现在行内；行尾的 @attribute 标记只在 include 筛选时生效
 */

import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

/** geosite 单个域名条目的匹配函数，入参为小写域名 */
type GeositeMatcher = (domain: string) => boolean;

/** 分组名 (小写) 到该分组全部域名匹配函数的映射 */
export type GeositeGroups = Map<string, GeositeMatcher[]>;

/** 带 @attribute 标记的域名条目，include 时按标记筛选 */
interface GeositeEntry {
  match: GeositeMatcher;
  attributes: ReadonlySet<string>;
}

/** include 的筛选条件，@-attribute 记入 excluded */
interface GeositeFilters {
  required: readonly string[];
  excluded: readonly string[];
}

/** 分组名 (小写) 到解析结果的缓存，多个分组引用同一文件时只解析一次 */
type GeositeCache = Map<string, GeositeEntry[]>;

/** 规则行的类型前缀 */
const FULL_PREFIX = "full:";
const DOMAIN_PREFIX = "domain:";
const KEYWORD_PREFIX = "keyword:";
const REGEXP_PREFIX = "regexp:";
const INCLUDE_PREFIX = "include:";
/** 引用外部数据源，内容不在 data 目录中，无法处理 */
const EXT_PREFIX = "ext:";
/** 属性标记及其排除写法 (@-)，用于 include 筛选 */
const ATTRIBUTE_MARK = "@";
const EXCLUDED_ATTRIBUTE_MARK = "@-";
/** 无属性的条目共享同一个空集合 */
const NO_ATTRIBUTES: ReadonlySet<string> = new Set();

/** 只检出 data 目录的稀疏模式，non-cone 不会带出仓库根目录的文件 */
const SPARSE_CHECKOUT_ARGS = ["sparse-checkout", "set", "--no-cone", "/data/"] as const;
/** 克隆完整性标记，data 目录中的常规文件存在即视为已完整检出 */
const GEOSITE_MARKER = join("data", "0x0");

/**
 * 同步规则组仓库：已检出 data 目录时拉取更新，否则稀疏克隆
 *
 * 删除目录即可重新克隆
 */
export function ensureGeositeRepo(repo: string, dir: string): void {
  if (existsSync(join(dir, GEOSITE_MARKER))) {
    updateGeositeRepo(dir);
    return;
  }

  if (existsSync(join(dir, ".git"))) {
    // 上次检出中断导致 data 目录不完整，重新检出后再拉取更新
    execFileSync("git", ["-C", dir, ...SPARSE_CHECKOUT_ARGS], { stdio: "inherit" });
    updateGeositeRepo(dir);
    return;
  }

  console.log(`cloning ${repo} (sparse, data only) ...`);
  execFileSync("git", ["clone", "--depth", "1", "--filter=blob:none", "--sparse", repo, dir], {
    stdio: "inherit",
  });
  execFileSync("git", ["-C", dir, ...SPARSE_CHECKOUT_ARGS], { stdio: "inherit" });
}

/** 拉取最新数据，仅允许快进，历史被改写等异常直接报错 */
function updateGeositeRepo(dir: string): void {
  execFileSync("git", ["-C", dir, "pull", "--ff-only"], { stdio: "inherit" });
}

/**
 * 读取 data 目录下 wanted 内的分组，返回 分组名 (小写) -> 域名匹配函数
 *
 * 文件名存在即分组可用，缺失的分组不会出现在返回值中
 */
export function readGeositeGroups(dataDir: string, wanted: ReadonlySet<string>): GeositeGroups {
  const files = listGeositeFiles(dataDir);
  const cache: GeositeCache = new Map();
  const groups: GeositeGroups = new Map();

  for (const group of wanted) {
    const entries = readGeositeGroup(group, files, cache, new Set());
    if (entries !== undefined)
      groups.set(
        group,
        entries.map((entry) => entry.match),
      );
  }

  return groups;
}

/** 域名是否命中分组，分组不存在时按不命中处理 */
export function matchGeositeGroup(groups: GeositeGroups, group: string, domain: string): boolean {
  const matchers = groups.get(group.toLowerCase());
  return matchers !== undefined && matchers.some((match) => match(domain));
}

/** data 目录下的文件名 (小写) 到文件路径的映射 */
function listGeositeFiles(dataDir: string): Map<string, string> {
  const files = new Map<string, string>();

  for (const name of readdirSync(dataDir)) {
    files.set(name.toLowerCase(), join(dataDir, name));
  }

  return files;
}

/** 解析分组文件，include 引用的分组递归展开并按属性筛选，缺失或循环引用时跳过 */
function readGeositeGroup(
  group: string,
  files: ReadonlyMap<string, string>,
  cache: GeositeCache,
  visiting: ReadonlySet<string>,
): GeositeEntry[] | undefined {
  const cached = cache.get(group);
  if (cached !== undefined) return cached;

  const file = files.get(group);
  if (file === undefined || visiting.has(group)) return undefined;

  const nested = new Set(visiting).add(group);
  const entries: GeositeEntry[] = [];

  for (const line of readFileSync(file, "utf-8").split(/\r?\n/)) {
    // # 起为注释，可能出现在行内
    const content = line.split("#", 1)[0].trim();
    if (content === "") continue;

    const tokens = content.split(/\s+/);
    const rule = tokens[0];

    if (rule.startsWith(EXT_PREFIX)) continue;

    if (rule.startsWith(INCLUDE_PREFIX)) {
      const name = rule.slice(INCLUDE_PREFIX.length).toLowerCase();
      const filters = readGeositeFilters(tokens.slice(1));
      const included = readGeositeGroup(name, files, cache, nested);
      if (included === undefined) continue;

      for (const entry of included) {
        if (isGeositeEntryIncluded(entry, filters)) entries.push(entry);
      }
      continue;
    }

    entries.push({
      match: toGeositeMatcher(rule),
      attributes: readGeositeAttributes(tokens.slice(1)),
    });
  }

  cache.set(group, entries);
  return entries;
}

/** 解析 include 行上的筛选条件 */
function readGeositeFilters(tokens: readonly string[]): GeositeFilters {
  const required: string[] = [];
  const excluded: string[] = [];

  for (const token of tokens) {
    if (token.startsWith(EXCLUDED_ATTRIBUTE_MARK)) {
      excluded.push(token.slice(EXCLUDED_ATTRIBUTE_MARK.length));
    } else if (token.startsWith(ATTRIBUTE_MARK)) {
      required.push(token.slice(ATTRIBUTE_MARK.length));
    }
  }

  return { required, excluded };
}

/** 条目是否满足 include 的属性筛选，无条件时引入全部条目 */
function isGeositeEntryIncluded(entry: GeositeEntry, filters: GeositeFilters): boolean {
  return (
    filters.required.every((attribute) => entry.attributes.has(attribute)) &&
    !filters.excluded.some((attribute) => entry.attributes.has(attribute))
  );
}

/** 取出条目行上的属性标记，@- 只用于 include 筛选，条目行上忽略 */
function readGeositeAttributes(tokens: readonly string[]): ReadonlySet<string> {
  const attributes = new Set<string>();

  for (const token of tokens) {
    if (token.startsWith(ATTRIBUTE_MARK) && !token.startsWith(EXCLUDED_ATTRIBUTE_MARK)) {
      attributes.add(token.slice(ATTRIBUTE_MARK.length));
    }
  }

  return attributes.size === 0 ? NO_ATTRIBUTES : attributes;
}

/** 按行首前缀生成匹配函数，domain: 与省略前缀均匹配域名本身及其子域名 */
function toGeositeMatcher(entry: string): GeositeMatcher {
  if (entry.startsWith(FULL_PREFIX)) {
    const value = entry.slice(FULL_PREFIX.length).toLowerCase();
    return (domain) => domain === value;
  }

  if (entry.startsWith(KEYWORD_PREFIX)) {
    const value = entry.slice(KEYWORD_PREFIX.length).toLowerCase();
    return (domain) => domain.includes(value);
  }

  if (entry.startsWith(REGEXP_PREFIX)) {
    const pattern = new RegExp(entry.slice(REGEXP_PREFIX.length));
    return (domain) => pattern.test(domain);
  }

  const name = entry.startsWith(DOMAIN_PREFIX) ? entry.slice(DOMAIN_PREFIX.length) : entry;
  const value = name.toLowerCase();
  return (domain) => domain === value || domain.endsWith(`.${value}`);
}
