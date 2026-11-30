export { main, PROXY_RULE_PREFIXES };

/** 固定走 REJECT 的规则，与策略组无关 */
const REJECT_RULES: readonly string[] = [
  "DOMAIN,www.google-analytics.com,REJECT",
  "DOMAIN,static.cloudflareinsights.com,REJECT",
  "DOMAIN-SUFFIX,events.data.microsoft.com,REJECT",
  "DOMAIN-SUFFIX,telemetry.microsoft.com,REJECT",
];

/**
 * 需要走代理的规则前缀 (不含目标策略组)
 *
 * 已在源码中手工去重，模块加载时只构建一次，避免重复规则在匹配阶段被重复遍历
 */
const PROXY_RULE_PREFIXES: readonly string[] = [
  "DOMAIN,marketplace.visualstudio.com",
  "DOMAIN-SUFFIX,player.vimeo.com",
  "DOMAIN-SUFFIX,maximsproducts.com.hk",
  "DOMAIN-SUFFIX,patreon.com",
  "DOMAIN-SUFFIX,golang.org",
  "DOMAIN-SUFFIX,go.dev",
  "DOMAIN-SUFFIX,unjs.io",
  "DOMAIN-SUFFIX,ghostery.com",
  "DOMAIN-SUFFIX,fluentvalidation.net",
  "DOMAIN-SUFFIX,github.githubassets.com",
  "DOMAIN-SUFFIX,oraclecloud.com",
  "DOMAIN-SUFFIX,dmhy.org",
  "DOMAIN-SUFFIX,wikimedia.org",
  "DOMAIN-SUFFIX,wikipedia.org",
  "DOMAIN-SUFFIX,v2fly.org",
  "DOMAIN-SUFFIX,entersekt.eu",
  "DOMAIN-SUFFIX,apkdownloader.disqus.com",
  "DOMAIN-SUFFIX,evozi.com",
  "DOMAIN-SUFFIX,apkmirror.com",
  "DOMAIN-SUFFIX,apkpure.com",
  "DOMAIN-SUFFIX,hibitsoft.ir",
  "DOMAIN-SUFFIX,cdn.jsdelivr.net",
  "DOMAIN-SUFFIX,fbcdn.net",
  "DOMAIN-SUFFIX,facebook.com",
  "DOMAIN-SUFFIX,xnview.com",
  "DOMAIN-SUFFIX,typora.io",
  "DOMAIN-SUFFIX,nextjs.org",
  "DOMAIN-SUFFIX,vercel.app",
  "DOMAIN-SUFFIX,hackmd.io",
  "DOMAIN-SUFFIX,nuxt.com",
  "DOMAIN-SUFFIX,openstreetmap.org",
  "DOMAIN-SUFFIX,ggpht.com",
  "DOMAIN-SUFFIX,ytimg.com",
  "DOMAIN-SUFFIX,youtube.com",
  "DOMAIN-SUFFIX,youtube-nocookie.com",
  "DOMAIN-SUFFIX,googlevideo.com",
  "DOMAIN-SUFFIX,redditmedia.com",
  "DOMAIN-SUFFIX,redd.it",
  "DOMAIN-SUFFIX,redditstatic.com",
  "DOMAIN-SUFFIX,reddit.com",
  "DOMAIN-SUFFIX,greasyfork.org",
  "DOMAIN-SUFFIX,medium.com",
  "DOMAIN-SUFFIX,twitter.com",
  "DOMAIN-SUFFIX,twimg.com",
  "DOMAIN-SUFFIX,googleapis.com",
  "DOMAIN-SUFFIX,x.com",
  "DOMAIN-SUFFIX,githubusercontent.com",
  "DOMAIN-SUFFIX,gmail.com",
  "DOMAIN-SUFFIX,github.io",
  "DOMAIN-SUFFIX,github.com",
  "DOMAIN-SUFFIX,rawgithub.com",
  "DOMAIN-SUFFIX,metacubex.one",
  "DOMAIN-SUFFIX,translate.goog",
  "DOMAIN-SUFFIX,google.com",
  "DOMAIN-SUFFIX,googleusercontent.com",
  "DOMAIN-SUFFIX,gstatic.com",
  "DOMAIN-SUFFIX,t.me",
  "DOMAIN-SUFFIX,tdesktop.com",
  "DOMAIN-SUFFIX,telegra.ph",
  "DOMAIN-SUFFIX,telegram.me",
  "DOMAIN-SUFFIX,telegram.org",
  "DOMAIN-SUFFIX,telesco.pe",
  "IP-CIDR,91.108.56.0/22",
  "IP-CIDR,91.108.4.0/22",
  "IP-CIDR,91.108.8.0/22",
  "IP-CIDR,91.108.16.0/22",
  "IP-CIDR,91.108.12.0/22",
  "IP-CIDR,149.154.160.0/20",
  "IP-CIDR,91.105.192.0/23",
  "IP-CIDR,91.108.20.0/22",
  "IP-CIDR,185.76.151.0/24",
  "IP-CIDR,2001:b28:f23d::/48",
  "IP-CIDR,2001:b28:f23f::/48",
  "IP-CIDR,2001:67c:4e8::/48",
  "IP-CIDR,2001:b28:f23c::/48",
  "IP-CIDR,2a0a:f280::/32",
  "IP-CIDR,18.194.0.0/15",
  "IP-CIDR,34.224.0.0/12",
  "IP-CIDR,74.125.0.0/16",
  "IP-CIDR,67.220.91.15/32",
  "IP-CIDR,14.102.250.19/32",
  "IP-CIDR,72.52.81.22/32",
  "IP-CIDR,67.220.91.23/32",
  "IP-CIDR,67.220.91.18/32",
  "IP-CIDR,174.142.105.153/32",
  "IP-CIDR,85.17.73.31/32",
  "IP-CIDR,69.65.19.160/32",
  "IP-CIDR,14.102.250.18/32",
  "IP-CIDR,50.7.31.230/32",
  "IP-CIDR,67.198.55.0/24",
  "IP-CIDR,109.239.140.0/24",
  "IP-CIDR,149.154.164.0/22",
  "IP-CIDR,149.154.168.0/22",
  "IP-CIDR,149.154.172.0/22",
  "IP-CIDR,74.125.23.127/32",
];

/** 根据策略组名生成完整规则列表，只有策略组名是变量 */
function buildRules(proxyGroup: string): string[] {
  const rules: string[] = [];

  for (const rule of REJECT_RULES) {
    rules.push(rule);
  }
  for (const prefix of PROXY_RULE_PREFIXES) {
    rules.push(`${prefix},${proxyGroup}`);
  }
  rules.push("MATCH,DIRECT");

  return rules;
}

/** 机场展示流量/到期信息的伪节点，名称中的数值会变化，按关键字过滤 */
const INFO_PROXY_NAME_PATTERN = /剩余流量|套餐到期/;

// oxlint-disable-next-line no-unused-vars
function main(config: ClashMeta.Configuration, profileName: string): ClashMeta.Configuration {
  // 全局指纹已弃用，直接移除该字段而不是写入 undefined
  delete config["global-client-fingerprint"];

  if (config.proxies) {
    // hysteria2 节点不参与分流，同时剔除展示流量/到期信息的伪节点
    config.proxies = config.proxies.filter(
      (proxy) => proxy.type !== "hysteria2" && !INFO_PROXY_NAME_PATTERN.test(proxy.name),
    );
  }

  if (config["proxy-groups"]) {
    // 全部流量统一交给以 profile 命名的自动测速组
    config["proxy-groups"] = [
      {
        name: profileName,
        type: "url-test",
        proxies: config.proxies.map((proxy) => proxy.name),
      },
    ];
  }

  if (config.rules) {
    config.rules = buildRules(profileName);
  }

  return config;
}
