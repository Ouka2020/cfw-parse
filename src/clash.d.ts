import { Axios } from "axios";
import yaml from "yaml";

declare global {
  namespace Clash {
    interface Tools {
      /**
       * yaml 框架
       *
       * @link https://github.com/eemeli/yaml
       */
      yaml: typeof yaml;
      /**
       * 网络请求框架
       *
       * @link https://github.com/axios/axios
       */
      axios: Axios;

      /**
       * 发出系统通知方法
       *
       * @param title
       * @param message
       * @param silent
       */
      notify(title: string, message: string, silent: boolean): void;

      /**
       * 日志输出至文件，方便调试
       *
       * 在 Settings 界面中 Actions 设置下方 Console Output 打开
       */
      console: Console;

      /**
       * Home Directory 目录
       */
      homeDir: string;
    }

    interface Meta {
      name: string;
      url: string;
      interval: number;
      selected: string[];
      mode: unknown;
    }

    interface Parse {
      (raw: string, func: Tools, runtime: Meta): Promise<string>;
    }

    type ProxyType =
      | TrojanProxy
      | ShadowsocksProxy
      | ShadowsocksRProxy
      | SnellProxy
      | Socks5Proxy
      | VmessProxy;

    interface ShadowsocksOpt1Proxy extends ShadowsocksBaseProxy {
      /**
       * @default true
       */
      udp?: boolean;
    }

    type ShadowsocksProxy =
      | ShadowsocksOpt1Proxy
      | ShadowsocksOpt2Proxy
      | ShadowsocksOpt3Proxy;

    interface ShadowsocksOpt2Proxy extends ShadowsocksBaseProxy {
      /**
       * @default obfs
       */
      plugin?: "obfs" | string;
      "plugin-opts": {
        /**
         * @default tls
         */
        mode: "tls" | "http";

        /**
         * @default bing.com
         */
        host?: string;
      };
    }

    interface ShadowsocksOpt3Proxy extends ShadowsocksBaseProxy {
      /**
       * @default v2ray-plugin
       */
      plugin: "v2ray-plugin" | string;
      "plugin-opts": {
        mode: "websocket";

        /**
         * @default true
         */
        tls?: boolean;

        /**
         * @default true
         */
        "skip-cert-verify"?: boolean;

        /**
         * @default bing.com
         */
        host?: string;

        /**
         * @default /
         */
        path?: string;

        /**
         * @default true
         */
        mux?: boolean;
        headers?: Record<string, string>;
      };
    }

    interface ShadowsocksBaseProxy extends BaseProxy {
      type: "ss";
      password: string;

      /**
       * @default chacha20-ietf-poly1305
       */
      cipher:
        | "aes-128-gcm"
        | "aes-192-gcm"
        | "aes-256-gcm"
        | "aes-128-cfb"
        | "aes-192-cfb"
        | "aes-256-cfb"
        | "aes-128-ctr"
        | "aes-192-ctr"
        | "aes-256-ctr"
        | "rc4-md5"
        | "chacha20-ietf"
        | "xchacha20"
        | "chacha20-ietf-poly1305"
        | "xchacha20-ietf-poly1305";
    }

    type VmessProxy =
      | VmessOpt1Proxy
      | VmessOpt2Proxy
      | VmessOpt3Proxy
      | VmessOpt4Proxy;

    interface VmessOpt1Proxy extends VmessBaseProxy {
      /**
       * @default true
       */
      udp?: boolean;

      /**
       * @default true
       */
      tls?: boolean;

      /**
       * @default true
       */
      "skip-cert-verify"?: boolean;

      /**
       * @default example.com
       */
      servername?: string;

      /**
       * @default ws
       */
      network?: "ws";
      "ws-opts"?: {
        /**
         * @default /path
         */
        path?: string;
        headers?: {
          /**
           * @default v2ray.com
           */
          Host?: string;
        };

        /**
         * @default 2048
         */
        "max-early-data"?: number;

        /**
         * @default Sec-WebSocket-Protocol
         */
        "early-data-header-name"?: "Sec-WebSocket-Protocol" | string;
      };
    }

    interface VmessOpt2Proxy extends VmessBaseProxy {
      network: "h2";
      tls?: boolean;
      "h2-opts": {
        /**
         * @default ["http.example.com","http-alt.example.com"]
         */
        host?: string[];

        /**
         * @default /
         */
        path?: string;
      };
    }

    interface VmessOpt3Proxy extends VmessBaseProxy {
      network: "http";

      /**
       * @default true
       */
      udp: true;
      "http-opts": {
        /**
         * @default GET
         */
        method: "GET" | "POST";
        /**
         * @default ["/","/video"]
         */
        path: string[];
        headers: {
          /**
           * @default ["keep-alive"]
           */
          Connection: [];
        };
      };
    }

    interface VmessOpt4Proxy extends VmessBaseProxy {
      network: "grpc";
      /**
       * @default true
       */
      tls?: boolean;

      /**
       * @default example.com
       */
      servername?: string;

      /**
       * @default true
       */
      "skip-cert-verify"?: boolean;
      "grpc-opts"?: {
        /**
         * @default example
         */
        "grpc-service-name": string;
      };
    }

    interface VmessBaseProxy extends BaseProxy {
      type: "vmess";
      uuid: string;
      alterId: number;
      cipher: "auto";
    }

    interface Socks5Proxy extends BaseProxy {
      type: "socks5";

      /**
       * @default username
       */
      username?: string;

      /**
       * @default password
       */
      password?: string;

      /**
       * @default true
       */
      tls?: boolean;

      /**
       * @default true
       */
      "skip-cert-verify"?: boolean;

      /**
       * @default true
       */
      udp?: boolean;
    }

    interface HttpProxy extends BaseProxy {
      type: "http";

      /**
       * @default username
       */
      username?: string;

      /**
       * @default password
       */
      password?: string;

      /**
       * @default true
       */
      tls?: boolean;

      /**
       * @default true
       */
      "skip-cert-verify"?: boolean;

      /**
       * @default custom.com
       */
      sni?: boolean;
    }

    interface SnellProxy extends BaseProxy {
      type: "snell";

      psk: string;

      /**
       * @default 2
       */
      version?: number;

      "obfs-opts": {
        /**
         * @default http
         */
        mode?: "http" | "tls";

        /**
         * @default bing.com
         */
        host?: string;
      };
    }

    type TrojanProxy = TrojanOpt1Proxy | TrojanGrpcProxy | TrojanWsProxy;

    interface TrojanOpt1Proxy extends TrojanBaseProxy {
      password: string;

      /**
       * @default true
       */
      udp?: boolean;

      /**
       * @default ["h2","http/1.1"]
       */
      alpn?: string[];

      /**
       * @default true
       */
      "skip-cert-verify"?: boolean;

      /**
       * @default example.com
       */
      sni?: boolean;
    }

    interface TrojanGrpcProxy extends TrojanBaseProxy {
      /**
       * @default example
       */
      password: "example" | string;
      network: "grpc";

      /**
       * @default example.com
       */
      sni: "example.com" | string;

      /**
       * @default true
       */
      udp: boolean;
      "grpc-opts": {
        /**
         * @default example
         */
        "grpc-service-name": "example" | string;
      };

      /**
       * @default true
       */
      "skip-cert-verify"?: boolean;
    }

    interface TrojanWsProxy extends TrojanBaseProxy {
      /**
       * @default example
       */
      password: "example" | string;
      network: "ws";

      /**
       * @default example.com
       */
      sni: "example.com" | string;

      /**
       * @default true
       */
      udp: boolean;
      "ws-opts"?: {
        /**
         * @default /path
         */
        path: string;
        headers: {
          /**
           * @default example.com
           */
          Host: string;
        };
      };

      /**
       * @default true
       */
      "skip-cert-verify"?: boolean;
    }

    interface ShadowsocksRProxy extends BaseProxy {
      type: "ssr";

      /**
       * @default true
       */
      cipher: string;

      /**
       * @default password
       */
      password: string;

      /**
       * @default tls1.2_ticket_auth
       */
      obfs:
        | "plain"
        | "http_simple"
        | "http_post"
        | "random_head"
        | "tls1.2_ticket_auth"
        | "tls1.2_ticket_fastauth";

      /**
       * @default auth_sha1_v4
       */
      protocol:
        | "origin"
        | "auth_sha1_v4"
        | "auth_aes128_md5"
        | "auth_aes128_sha1"
        | "auth_chain_a"
        | "auth_chain_b";

      /**
       * @default domain.tld
       */
      "obfs-param": string;

      /**
       * @default #
       */
      "protocol-param": string;

      /**
       * @default true
       */
      udp: boolean;
    }

    interface TrojanBaseProxy extends BaseProxy {
      type: "trojan";
    }

    interface RelayProxyGroup extends BaseProxyGroup {
      type: "relay";

      /**
       * 中继链路代理节点. 节点不应包含中继. 不支持 UDP.
       * 流量节点链路: clash <-> http <-> vmess <-> ss1 <-> ss2 <-> Internet
       *
       * ["http","vmess","ss1","ss2"]
       */
      proxies: string[];
    }

    interface UrlTestProxyGroup extends BaseProxyGroup {
      type: "url-test";

      /**
       * url-test 通过对 指定URL 进行基准速度测试来选择将使用哪个代理.
       */
      proxies: string[];

      /**
       * @default http://www.gstatic.com/generate_204
       */
      url: string;

      /**
       * @default 300
       */
      interval: number;

      /**
       * @default 150
       */
      tolerance?: number;

      /**
       * @default true
       */
      lazy?: boolean;
    }

    interface FallbackAutoProxyGroup extends BaseProxyGroup {
      type: "fallback";

      proxies: string[];

      /**
       * @default http://www.gstatic.com/generate_204
       */
      url: string;

      /**
       * @default 300
       */
      interval: number;
    }

    interface LoadBalanceProxyGroup extends BaseProxyGroup {
      type: "load-balance";

      proxies: string[];

      /**
       * @default http://www.gstatic.com/generate_204
       */
      url: string;

      /**
       * @default 300
       */
      interval: number;

      /**
       * @default consistent-hashing
       */
      strategy?: "consistent-hashing" | "round-robin";
    }

    interface Select1ProxyGroup extends BaseProxyGroup {
      type: "select";

      proxies: string[];

      /**
       * @default en1
       */
      "interface-name": string;

      /**
       * @default 6667
       */
      "routing-mark": number;
    }

    interface Select2ProxyGroup extends BaseProxyGroup {
      type: "select";

      proxies: string[];

      use: string[];
    }

    type ProxyGroup =
      | FallbackAutoProxyGroup
      | LoadBalanceProxyGroup
      | RelayProxyGroup
      | Select1ProxyGroup
      | Select2ProxyGroup
      | UrlTestProxyGroup;

    interface BaseProxyGroup {
      name: string;
      // type: string
      // proxies: string[]
    }

    interface BaseProxy {
      name: string;
      // type: string
      server: string;
      port: number;
      // password: string
      // sni: string
    }

    /**
     * Clash 配置
     */
    interface Configuration {
      /**
       * HTTP(S) 代理服务端口
       */
      port: number;

      /**
       * SOCKS5 代理服务端口
       */
      "socks-port": number;

      /**
       * Linux 和 macOS 的透明代理服务端口 (TCP 和 TProxy UDP 重定向)
       */
      "redir-port": number;

      /**
       * Linux 的透明代理服务端口 (TProxy TCP 和 TProxy UDP)
       */
      "tproxy-port": number;

      /**
       * HTTP(S) 和 SOCKS4(A)/SOCKS5 代理服务共用一个端口
       */
      "mixed-port": number;

      /**
       * 本地 SOCKS5/HTTP(S) 代理服务的认证
       *
       * 例子：["user1:pass1","user2:pass2"]
       */
      authentication: string[];

      /**
       * 设置为 true 以允许来自其他 LAN IP 地址的连接
       */
      "allow-lan": boolean;

      /**
       * 仅当 `allow-lan` 为 `true` 时有效
       *
       * '*': 绑定所有 IP 地址
       *
       * '192.168.122.11': 绑定单个 IPv4 地址
       *
       * "[aaaa::a8aa:ff:fe09:57d8]": 绑定单个 IPv6 地址
       */
      "bind-address": string;

      /**
       * Clash 路由工作模式
       *
       * rule: 基于规则的数据包路由
       *
       * global: 所有数据包将被转发到单个节点
       *
       * direct: 直接将数据包转发到互联网
       */
      mode: "rule" | "global" | "direct";

      /**
       * 默认情况下, Clash 将日志打印到 STDOUT
       *
       * 日志级别: info / warning / error / debug / silent
       */
      "log-level": "info" | "warning" | "error" | "debug" | "silent";

      /**
       * 当设置为 false 时, 解析器不会将主机名解析为 IPv6 地址
       */
      ipv6: boolean;

      /**
       * RESTful Web API 监听地址
       *
       * 例子：127.0.0.1:9090
       */
      "external-controller": string;

      /**
       * 配置目录的相对路径或静态 Web 资源目录的绝对路径. Clash core 将在
       * `http://{{external-controller}}/ui` 中提供服务.
       */
      "external-ui": string;

      /**
       * RESTful API 密钥 (可选)
       *
       * 通过指定 HTTP 头 `Authorization: Bearer ${secret}` 进行身份验证
       *
       * 如果RESTful API在 0.0.0.0 上监听, 务必设置一个 secret 密钥.
       */
      secret?: string;

      /**
       * 出站接口名称
       */
      "interface-name": string;

      /**
       * fwmark (仅在 Linux 上有效)
       */
      "routing-mark"?: number;

      /**
       * 用于DNS服务器和连接建立的静态主机 (如/etc/hosts) .
       *
       * 支持通配符主机名 (例如 *.clash.dev, *.foo.*.example.com)
       *
       * 非通配符域名优先级高于通配符域名
       *
       * 例如 foo.example.com > *.example.com > .example.com
       *
       * P.S. +.foo.com 等于 .foo.com 和 foo.com
       *
       * 例子：
       *
       * '*.clash.dev': 127.0.0.1
       *
       * '.dev': 127.0.0.1
       *
       * 'alpha.clash.dev': '::1'
       */
      hosts: Record<string, string>;

      profile: {
        /**
         * 将 `select` 手动选择 结果存储在 $HOME/.config/clash/.cache 中
         *
         * 如果不需要此行为, 请设置为 false
         *
         * 当两个不同的配置具有同名的组时, 将共享所选值
         */
        "store-selected": boolean;

        /**
         * 持久化 fakeip
         */
        "store-fake-ip": boolean;
      };

      /**
       * DNS 服务设置
       *
       * 此部分是可选的. 当不存在时, DNS 服务将被禁用.
       */
      dns?: {
        enable: boolean;
        listen: string;

        /**
         *  当为 false 时, AAAA 查询的响应将为空
         */
        ipv6: boolean;

        /** 这些 名称服务器(nameservers) 用于解析下列 DNS 名称服务器主机名.
         *
         * 仅指定 IP 地址
         */
        "default-nameserver": string[];
        "enhanced-mode": "fake-ip";

        /**
         * Fake IP 地址池 CIDR
         *
         * 198.18.0.1/16
         */
        "fake-ip-range": string;

        /**
         * 查找 hosts 并返回 IP 记录
         */
        "use-hosts": boolean;

        /**
         * A/AAAA 记录的搜索域
         */
        "search-domains": string[];

        /**
         * 此列表中的主机名将不会使用 Fake IP 解析
         *
         * 即, 对这些域名的请求将始终使用其真实 IP 地址进行响应
         */
        "fake-ip-filter": string[];

        /**
         * 支持 UDP、TCP、DoT、DoH. 您可以指定要连接的端口.
         *
         * 所有 DNS 查询都直接发送到名称服务器, 无需代理
         *
         * Clash 使用第一个收到的响应作为 DNS 查询的结果.
         */
        nameserver: string[];

        /**
         * 当 `fallback` 存在时, DNS 服务器将向此部分中的服务器
         *
         * 与 `nameservers` 中的服务器发送并发请求
         *
         * 当 GEOIP 国家不是 `CN` 时, 将使用 fallback 服务器的响应
         */
        fallback: string[];

        /**
         * 如果使用 `nameservers` 解析的 IP 地址在下面指定的子网中,
         * 则认为它们无效, 并使用 `fallback` 服务器的结果.
         *
         * 当 `fallback-filter.geoip` 为 true 且 IP 地址的 GEOIP 为 `CN` 时,
         * 将使用 `nameservers` 服务器解析的 IP 地址.
         *
         * 如果 `fallback-filter.geoip` 为 false, 且不匹配 `fallback-filter.ipcidr`,
         * 则始终使用 `nameservers` 服务器的结果
         *
         * 这是对抗 DNS 污染攻击的一种措施.
         */
        "fallback-filter": {
          geoip: boolean;
          "geoip-code": "CN" | string;
          ipcidr: string[];
          domain: string[];
        };

        /**
         * 通过特定的名称服务器查找域名
         */
        "nameserver-policy": Record<string, string>;
      };

      proxies: ProxyType[];
      "proxy-groups": ProxyGroup[];
      "proxy-providers": {
        [name: string]: {
          /**
           * @default http
           */
          type: "http" | string;
          url: string;

          /**
           * @default 3600
           */
          interval: number;

          path: string;
          "health-check": {
            /**
             * @default true
             */
            enable: boolean;

            /**
             * @default 600
             */
            interval: number;

            /**
             * @default true
             */
            lazy?: boolean;

            /**
             * @default http://www.gstatic.com/generate_204
             */
            url: string;
          };
        };
      };
      tunnels:
        | string[]
        | {
            network: string[];
            address: string;
            target: string;
            proxy: string;
          }[];

      /**
       * 规则清单
       *
       * ["DOMAIN-SUFFIX,google.com,auto",
       *
       * "DOMAIN-KEYWORD,google,auto",
       *
       * "DOMAIN,google.com,auto",
       *
       * "DOMAIN-SUFFIX,ad.com,REJECT",
       *
       * "SRC-IP-CIDR,192.168.1.201/32,DIRECT",
       * // 用于 IP 规则 (GEOIP, IP-CIDR, IP-CIDR6) 的可选参数 "no-resolve"
       *
       * "IP-CIDR,127.0.0.0/8,DIRECT",
       *
       * "GEOIP,CN,DIRECT",
       *
       * "DST-PORT,80,DIRECT",
       *
       * "SRC-PORT,7777,DIRECT",
       *
       * "RULE-SET,apple,REJECT", // 仅 Premium 版本支持
       *
       * "MATCH,auto"]
       */
      rules: string[];
    }
  }
}
