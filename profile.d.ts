/**
 * Clash Verge 订阅配置文件 (profiles.yaml) 类型定义
 *
 * 参考: clash-verge-rev/src-tauri/src/config/prfitem.rs
 *
 * 约定:
 * - 字段名保持 YAML 中的原始写法 (下划线)，与 Rust 端 serde 序列化结果一致
 * - Rust 端几乎所有字段都是 Option，因此统一声明为可选
 */
declare namespace ClashVerge {
  /** 配置文件类型 */
  type ProfileType = "local" | "remote" | "merge" | "script" | "rules" | "proxies" | "groups";

  /** 远程订阅的流量信息 */
  interface ProfileExtra {
    /** 已上传字节数 */
    upload: number;
    /** 已下载字节数 */
    download: number;
    /** 总流量字节数 */
    total: number;
    /** 到期时间戳 (秒) */
    expire: number;
  }

  /** 用户在策略组中手动选中的节点 */
  interface ProfileSelected {
    /** 策略组名称 */
    name?: string;
    /** 选中的节点名称 */
    now?: string;
  }

  /** 订阅更新与增强配置 */
  interface ProfileOption {
    /** 更新订阅时使用的 User-Agent */
    user_agent?: string;
    /** 更新订阅时是否走代理 */
    with_proxy?: boolean;
    /** 自身流量也走代理 */
    self_proxy?: boolean;
    /** 自动更新间隔，单位分钟 */
    update_interval?: number;
    /** HTTP 请求超时，单位秒，默认 60 */
    timeout_seconds?: number;
    /** 是否接受无效的 TLS 证书，默认 false */
    danger_accept_invalid_certs?: boolean;
    /** 是否允许自动更新 */
    allow_auto_update?: boolean;
    /** 扩展配置的 uid */
    merge?: string;
    script?: string;
    rules?: string;
    proxies?: string;
    groups?: string;
  }

  /** 所有配置文件的公共字段 */
  interface BaseProfileItem {
    /** 唯一标识，同时也是配置文件名 (不含扩展名) */
    uid: string;

    /** 配置文件类型 */
    type: ProfileType;

    /** 显示名称，null 表示由 Verge 生成默认名称 */
    name?: string | null;

    /** 备注 */
    desc?: string;

    /** 实际文件名，位于 Verge 的 profiles 目录 */
    file: string;

    /** 更新时间戳 (秒) */
    updated?: number;

    /** 策略组选中记录 */
    selected?: ProfileSelected[];

    /** 远程订阅的流量信息 */
    extra?: ProfileExtra;

    /** 更新与增强配置 */
    option?: ProfileOption;

    /** 订阅主页地址 */
    home?: string;
  }

  /** 远程订阅 */
  interface RemoteProfileItem extends BaseProfileItem {
    type: "remote";
    /** 订阅链接 */
    url: string;
  }

  /** 本地导入的配置文件 */
  interface LocalProfileItem extends BaseProfileItem {
    type: "local";
  }

  /** 扩展/增强型配置，由远程订阅通过 option 引用 */
  interface ExtensionProfileItem extends BaseProfileItem {
    type: "merge" | "script" | "rules" | "proxies" | "groups";
  }

  /** items 中的每一项，按 type 区分 */
  type ProfileItem = RemoteProfileItem | LocalProfileItem | ExtensionProfileItem;

  /** profiles.yaml 根结构 */
  interface Profiles {
    /** 当前选中的配置文件 uid */
    current?: string;
    /** 全部配置文件 */
    items?: ProfileItem[];
  }
}
