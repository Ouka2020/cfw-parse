/**
 * 规则清单 (rules.yaml) 的类型定义
 *
 * 构建期由 vite.config.ts 的 unplugin-yaml 插件内联，开发期由 startup.ts 注册的加载钩子解析
 */
declare namespace Rules {
  /** rules.yaml 根结构 */
  interface Config {
    /** 固定走 REJECT 的规则前缀 (不含目标策略组) */
    reject: string[];
    /** 需要走代理的规则前缀 (不含目标策略组) */
    proxy: string[];
  }
}

declare module "*.yaml" {
  const value: Rules.Config;
  export default value;
}
