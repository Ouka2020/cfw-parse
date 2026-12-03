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
/** geosite 单个域名条目的匹配函数，入参为小写域名 */
type GeositeMatcher = (domain: string) => boolean;
/** 分组名 (小写) 到该分组全部域名匹配函数的映射 */
export type GeositeGroups = Map<string, GeositeMatcher[]>;
/**
 * 同步规则组仓库：已检出 data 目录时拉取更新，否则稀疏克隆
 *
 * 删除目录即可重新克隆
 */
export declare function ensureGeositeRepo(repo: string, dir: string): void;
/**
 * 读取 data 目录下 wanted 内的分组，返回 分组名 (小写) -> 域名匹配函数
 *
 * 文件名存在即分组可用，缺失的分组不会出现在返回值中
 */
export declare function readGeositeGroups(dataDir: string, wanted: ReadonlySet<string>): GeositeGroups;
/** 域名是否命中分组，分组不存在时按不命中处理 */
export declare function matchGeositeGroup(groups: GeositeGroups, group: string, domain: string): boolean;
export {};
