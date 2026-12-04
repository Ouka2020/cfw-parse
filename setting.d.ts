/**
 * 运行期参数文件 (setting.yaml) 类型定义
 *
 * 约定:
 * - 字段名保持 YAML 中的原始写法 (连字符)，使用时需要加引号，如 setting["config-file"]
 * - 该文件由 startup.ts 读取，缺失字段会导致运行期报错，因此统一声明为必填
 */
declare namespace Setting {
  /** 参与匹配测试的规则类型 */
  interface RuleTypes {
    /** 域名列表存放在 domain-list-community 数据目录中 */
    geosite: string;
    /** IP 列表存放在 geoip 的 text 目录中，本地仅校验分组存在 */
    geoip: string;
    /** 兜底规则，匹配全部流量 */
    match: string;
    /** 精确匹配域名 */
    domain: string;
    /** 匹配域名本身及其子域名 */
    "domain-suffix": string;
    /** 域名包含关键字即匹配 */
    "domain-keyword": string;
  }

  /** setting.yaml 根结构 */
  interface Config {
    /** 主配置文件名，位于固定的 Clash Verge Rev 数据目录 */
    "config-file": string;
    /** GEOSITE 数据源仓库地址 */
    "geosite-repo": string;
    /** 数据源仓库的本地克隆目录，只检出 data 目录 */
    "geosite-dir": string;
    /** GEOIP 数据源仓库地址 */
    "geoip-repo": string;
    /** 数据源仓库的本地克隆目录，只检出 text 目录 */
    "geoip-dir": string;
    /** 启动时展示的规则条数 */
    "display-rules": number;
    /** 域名匹配测试列表 */
    "test-domains": string[];
    /** 规则类型 */
    "rule-types": RuleTypes;
  }
}
