/**
 * 规则组数据源仓库的稀疏克隆与更新
 *
 * 只检出指定目录，仓库中的其他文件不会落到本地；删除本地目录即可重新克隆
 */

import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { createInterface } from "node:readline/promises";

/** 稀疏克隆参数，标记文件与只检出目录由调用方提供 */
export interface SparseRepoOptions {
  /** 仓库地址 */
  repo: string;
  /** 本地克隆目录 */
  dir: string;
  /** 只检出的目录名，如 data、text */
  path: string;
  /** 完整性标记文件 (相对克隆目录)，存在即视为已完整检出 */
  marker: string;
  /** 数据不在默认分支时指定分支名 */
  branch?: string;
  /** 克隆日志中的目录说明 */
  note: string;
}

/**
 * 同步仓库：已检出时拉取更新，否则稀疏克隆
 *
 * 本地存在修改时先询问用户，避免硬重置覆盖用户改动
 */
export async function ensureSparseRepo({
  branch,
  dir,
  marker,
  note,
  path,
  repo,
}: SparseRepoOptions): Promise<void> {
  if (existsSync(join(dir, ".git"))) {
    if (!(await confirmUpdate(dir))) return;

    if (!existsSync(join(dir, marker))) {
      // 上次检出中断导致目录不完整，重新检出后再拉取更新
      checkoutPath(dir, path);
    }
    updateRepo(dir, branch);
  } else {
    console.log(`cloning ${repo} (sparse, ${note}) ...`);
    const branchArgs = branch === undefined ? [] : ["--branch", branch];
    execFileSync(
      "git",
      ["clone", "--depth", "1", "--filter=blob:none", "--sparse", ...branchArgs, repo, dir],
      { stdio: "inherit" },
    );
    checkoutPath(dir, path);
  }

  if (!existsSync(join(dir, marker))) {
    throw new Error(`${dir} 缺少 ${marker}，需删除该目录后重新克隆`);
  }
}

/**
 * 工作区存在本地修改时询问用户，返回是否继续拉取最新数据
 *
 * 非交互环境 (如 CI) 默认保留本地修改，避免静默覆盖
 */
async function confirmUpdate(dir: string): Promise<boolean> {
  const changes = readLocalChanges(dir);
  if (changes.length === 0) return true;

  console.warn(`${dir} 存在本地修改:`);
  for (const change of changes) {
    console.warn(`  ${change}`);
  }

  if (!process.stdin.isTTY) {
    console.warn("非交互环境，保留本地修改并跳过更新");
    return false;
  }

  const rl = createInterface({ input: process.stdin, output: process.stdout });
  try {
    const answer = await rl.question(
      "拉取最新会丢弃本地修改：输入 y 拉取最新，输入 n 使用本地修改: ",
    );
    if (/^y(es)?$/i.test(answer.trim())) return true;

    console.log("已保留本地修改，跳过更新");
    return false;
  } finally {
    rl.close();
  }
}

/** 工作区的本地修改 (含未跟踪文件)，空数组表示干净 */
function readLocalChanges(dir: string): string[] {
  const output = execFileSync("git", ["-C", dir, "status", "--porcelain"], { encoding: "utf-8" });
  return output.split(/\r?\n/).filter((line) => line !== "");
}

/** 非 cone 模式只检出指定目录，仓库根目录的其他文件不会落到本地 */
function checkoutPath(dir: string, path: string): void {
  execFileSync("git", ["-C", dir, "sparse-checkout", "set", "--no-cone", `/${path}/`], {
    stdio: "inherit",
  });
}

/**
 * 拉取最新数据
 *
 * 数据分支可能被周期性重新生成并强推，浅克隆后无法快进，
 * 统一只抓取最新提交后硬重置；检出目录为数据源，不含本地修改，重置无副作用
 */
function updateRepo(dir: string, branch: string | undefined): void {
  execFileSync("git", ["-C", dir, "fetch", "--depth", "1", "origin", branch ?? "HEAD"], {
    stdio: "inherit",
  });
  execFileSync("git", ["-C", dir, "reset", "--hard", "FETCH_HEAD"], { stdio: "inherit" });
}
