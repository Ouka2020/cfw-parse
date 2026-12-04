/**
 * GEOIP 规则组 (Loyalsoldier/geoip) 的数据源同步与分组校验
 *
 * 数据只在 release 分支的 text 目录中提供，文件名即分组名:
 *
 * facebook.txt   分组名为 facebook
 * cn.txt         分组名为 cn
 *
 * 文件内容为 CIDR 列表，本地仅校验分组文件是否存在
 */

import { readdirSync } from "node:fs";
import { join } from "node:path";
import { ensureSparseRepo } from "./sparse-repo";

/** 只检出 text 目录，non-cone 不会带出仓库根目录的文件 */
const SPARSE_PATH = "text";
/** 克隆完整性标记，text 目录中的常规文件存在即视为已完整检出 */
const GEOIP_MARKER = join("text", "cn.txt");
/** 数据文件后缀，去掉后即分组名 */
const GROUP_FILE_SUFFIX = ".txt";

/** 同步规则组仓库：已检出 text 目录时拉取更新，否则从 release 分支稀疏克隆 */
export function ensureGeoipRepo(repo: string, dir: string): Promise<void> {
  return ensureSparseRepo({
    branch: "release",
    dir,
    marker: GEOIP_MARKER,
    note: "text only",
    path: SPARSE_PATH,
    repo,
  });
}

/**
 * 读取 text 目录下现有的分组名 (小写)
 *
 * 文件名存在即分组可用，缺失的分组不会出现在返回值中
 */
export function readGeoipGroups(textDir: string): ReadonlySet<string> {
  const groups = new Set<string>();

  for (const name of readdirSync(textDir)) {
    if (!name.toLowerCase().endsWith(GROUP_FILE_SUFFIX)) continue;
    groups.add(name.slice(0, -GROUP_FILE_SUFFIX.length).toLowerCase());
  }

  return groups;
}
