/**
 * mihomo (Clash.Meta) 配置文件类型定义
 *
 * 参考文档: https://wiki.metacubex.one/config/
 *
 * 约定:
 * - 字段名保持 YAML 中的原始写法 (含连字符)，使用时需要加引号，如 config["mixed-port"]
 * - mihomo 对绝大部分字段都提供了默认值，因此统一声明为可选
 */
declare namespace ClashMeta {
  /** 出站使用的 IP 版本，默认 dual */
  type IpVersion = "dual" | "ipv4" | "ipv6" | "ipv4-prefer" | "ipv6-prefer";

  /** utls 客户端指纹，random 时按概率生成现代浏览器指纹 */
  type ClientFingerprint =
    | "chrome"
    | "firefox"
    | "safari"
    | "ios"
    | "android"
    | "edge"
    | "360"
    | "qq"
    | "random";

  /** 端口或端口范围，如 443、443-8443、1000,2000-3000,4000 */
  type PortRange = string | number;

  /** 所有出站代理的公共字段 */
  interface BaseProxy {
    /** 代理名称，不可重复 */
    name: string;
    /** 代理类型 */
    type: string;

    /** 是否允许 UDP 通过代理，默认 false；direct/dns 及基于 UDP 的协议默认开启 */
    udp?: boolean;

    /** 出站使用的 IP 版本，默认 dual */
    "ip-version"?: IpVersion;

    /** 指定节点绑定的接口，从此接口发起连接 */
    "interface-name"?: string;

    /** 节点发起连接时附加的路由标记 */
    "routing-mark"?: number;

    /** 启用 TCP Fast Open，仅生效于 TCP 协议 */
    tfo?: boolean;

    /** 启用 TCP Multi Path，仅生效于 TCP 协议 */
    mptcp?: boolean;

    /** 通过指定的代理/策略组建立网络连接 */
    "dialer-proxy"?: string;

    /** sing-mux 多路复用，仅限 TCP 传输的协议 */
    smux?: SmuxOptions;
  }

  /** 需要 server/port 的代理 */
  interface ServerProxy extends BaseProxy {
    /** 服务器地址 (域名/IP) */
    server: string;
    /** 服务器端口 */
    port: number;
  }

  /** sing-mux 多路复用 */
  interface SmuxOptions {
    enabled: boolean;

    /**
     * 多路复用协议
     *
     * @default h2mux
     */
    protocol?: "smux" | "yamux" | "h2mux";

    /** 最大连接数，与 max-streams 冲突 */
    "max-connections"?: number;

    /** 打开新连接前连接中的最小多路复用流数量，与 max-streams 冲突 */
    "min-streams"?: number;

    /** 打开新连接前连接中的最大多路复用流数量，与 max-connections/min-streams 冲突 */
    "max-streams"?: number;

    /** 是否将底层连接显示在面板中 */
    statistic?: boolean;

    /** 仅允许 TCP，UDP 走节点默认 UDP 传输 */
    "only-tcp"?: boolean;

    /** 启用填充 */
    padding?: boolean;

    /** TCP Brutal 设置 */
    "brutal-opts"?: {
      enabled: boolean;
      /** 上传带宽，单位 Mbps */
      up: number;
      /** 下载带宽，单位 Mbps */
      down: number;
    };
  }

  /** reality 配置，填写后启用 reality */
  interface RealityOptions {
    /** reality 服务端私钥对应的公钥 */
    "public-key": string;
    /** 服务端 short id 之一 */
    "short-id"?: string;
    /** 支持 X25519-MLKEM768 密钥交换 */
    "support-x25519mlkem768"?: boolean;
  }

  /** ECH (Encrypted Client Hello) 配置 */
  interface EchOptions {
    enable: boolean;
    /** base64 编码的 ECH 参数，为空则通过 DNS 解析 */
    config?: string;
    /** 通过 DNS 解析时使用的域名 */
    "query-server-name"?: string;
  }

  /** ShadowTLS 配置，使用通用的 sni/servername 作为 SNI */
  interface ShadowTlsOptions {
    /**
     * 协议版本，支持 1/2/3
     *
     * @default 2
     */
    version?: 1 | 2 | 3;
    password: string;
  }

  /** Restls 配置，使用通用的 sni/servername 作为 SNI */
  interface RestlsOptions {
    password: string;
    /** TLS 版本提示 */
    "version-hint"?: "tls12" | "tls13";
    /** 控制握手后 Restls 载体流量的脚本 */
    "restls-script"?: string;
  }

  /** JLS 配置，使用通用的 sni/servername 作为 SNI */
  interface JlsOptions {
    username: string;
    password: string;
  }

  /** TLS 相关字段 (通用) */
  interface TlsOptions {
    /** 启用 TLS */
    tls?: boolean;
    /** 服务器名称指示，为空时使用 server */
    sni?: string;
    /** 服务器名称，VMess/VLESS 中使用该字段 */
    servername?: string;
    /** 支持的应用层协议协商列表，按优先顺序排列 */
    alpn?: string[];
    /** 证书指纹 (SHA256)，用于 SSL Pinning */
    fingerprint?: string;
    /** utls 客户端指纹，仅 VMess/VLESS/Trojan/AnyTLS 生效 */
    "client-fingerprint"?: ClientFingerprint;
    /** 跳过证书验证 */
    "skip-cert-verify"?: boolean;
    /** 仅修改证书 DNSName 校验目标，不修改 SNI */
    "name-cert-verify"?: string;
    /** 客户端证书，填写后开启 mTLS (需配合 private-key) */
    certificate?: string;
    /** 客户端私钥，填写后开启 mTLS (需配合 certificate) */
    "private-key"?: string;
    /** reality 配置 */
    "reality-opts"?: RealityOptions;
    /** ECH 配置 */
    "ech-opts"?: EchOptions;
    /** ShadowTLS 配置 */
    "shadow-tls-opts"?: ShadowTlsOptions;
    /** Restls 配置 */
    "restls-opts"?: RestlsOptions;
    /** JLS 配置 */
    "jls-opts"?: JlsOptions;
  }

  /** WebSocket 传输层 */
  interface WsOptions {
    /** 请求路径 */
    path?: string;
    /** 请求头 */
    headers?: Record<string, string>;
    /** Early Data 首包长度阈值 */
    "max-early-data"?: number;
    /** Early Data 请求头名称 */
    "early-data-header-name"?: string;
    /** 使用 HTTP Upgrade */
    "v2ray-http-upgrade"?: boolean;
    /** 启用 HTTP Upgrade 的 Fast Open */
    "v2ray-http-upgrade-fast-open"?: boolean;
  }

  /** HTTP/2 传输层 */
  interface H2Options {
    /** 主机域名列表，客户端随机选择，服务端验证 */
    host?: string[];
    /** HTTP 请求路径 */
    path?: string;
  }

  /** HTTP 传输层 */
  interface HttpTransportOptions {
    /** HTTP 请求方法 */
    method?: string;
    /** HTTP 请求路径 */
    path?: string[];
    /** HTTP 请求头 */
    headers?: Record<string, string[]>;
  }

  /** gRPC 传输层 */
  interface GrpcOptions {
    /** gRPC 服务名称 */
    "grpc-service-name"?: string;
    /** gRPC UserAgent */
    "grpc-user-agent"?: string;
    /** 心跳包间隔，单位秒，默认关闭 */
    "ping-interval"?: number;
    /** 最大连接数，默认 1 */
    "max-connections"?: number;
    /** 打开新连接前的最小多路复用流数量 */
    "min-streams"?: number;
    /** 打开新连接前的最大多路复用流数量 */
    "max-streams"?: number;
  }

  /** mKCP 传输层，仅 VMess 支持 */
  interface MkcpOptions {
    /** 最大传输单元 */
    mtu?: number;
    /** 传输时间间隔，单位毫秒 */
    tti?: number;
    /** 上行容量，单位 MB/s */
    "uplink-capacity"?: number;
    /** 下行容量，单位 MB/s */
    "downlink-capacity"?: number;
    /** 是否启用拥塞控制 */
    congestion?: boolean;
    /** 写缓冲区大小，单位字节 */
    "write-buffer"?: number;
    /** 读缓冲区大小，单位字节 */
    "read-buffer"?: number;
    /** 启用 AES-GCM 认证时使用的种子 */
    seed?: string;
    /** 伪装包头 */
    header?: "none" | "srtp" | "utp" | "wechat-video" | "dtls" | "wireguard";
  }

  /** xhttp 传输层，仅 VLESS 支持 */
  interface XhttpOptions {
    path?: string;
    host?: string;
    /** 模式 */
    mode?: "auto" | "stream-one" | "stream-up" | "packet-up";
    headers?: Record<string, string>;
    /** stream-up/one 上行是否发送 gRPC 伪装头 */
    "no-grpc-header"?: boolean;
    /** 填充字节数范围，如 "100-1000" */
    "x-padding-bytes"?: string;
    "x-padding-obfs-mode"?: boolean;
    "x-padding-key"?: string;
    "x-padding-header"?: string;
    "x-padding-placement"?: "queryInHeader" | "cookie" | "header" | "query";
    "x-padding-method"?: "repeat-x" | "tokenish";
    "uplink-http-method"?: string;
    "session-placement"?: "path" | "query" | "cookie" | "header";
    "session-key"?: string;
    "session-table"?: string;
    "session-length"?: string;
    "seq-placement"?: "path" | "query" | "cookie" | "header";
    "seq-key"?: string;
    "uplink-data-placement"?: "body" | "cookie" | "header";
    "uplink-data-key"?: string;
    "uplink-chunk-size"?: number;
    "sc-max-each-post-bytes"?: number;
    "sc-min-posts-interval-ms"?: number;
    "reuse-settings"?: XhttpReuseSettings;
    "download-settings"?: Record<string, unknown>;
  }

  /** xhttp 连接复用设置 (XMUX) */
  interface XhttpReuseSettings {
    "max-concurrency"?: string;
    "max-connections"?: string;
    "c-max-reuse-times"?: string;
    "h-max-request-times"?: string;
    "h-max-reusable-secs"?: string;
    "h-keep-alive-period"?: number;
  }

  /** 传输层相关字段 (通用) */
  interface TransportOptions {
    /** 传输层，不同协议支持范围不同，不配置则为 tcp */
    network?: "tcp" | "ws" | "http" | "h2" | "grpc" | "mkcp" | "mekya" | "xhttp" | string;
    /** ws 传输层设置 */
    "ws-opts"?: WsOptions;
    /** h2 传输层设置 */
    "h2-opts"?: H2Options;
    /** http 传输层设置 */
    "http-opts"?: HttpTransportOptions;
    /** gRPC 传输层设置 */
    "grpc-opts"?: GrpcOptions;
    /** mKCP 传输层设置 */
    "mkcp-opts"?: MkcpOptions;
    /** xhttp 传输层设置 */
    "xhttp-opts"?: XhttpOptions;
  }

  /** Shadowsocks 加密方法 */
  type ShadowsocksCipher =
    // AES
    | "aes-128-ctr"
    | "aes-192-ctr"
    | "aes-256-ctr"
    | "aes-128-cfb"
    | "aes-192-cfb"
    | "aes-256-cfb"
    | "aes-128-gcm"
    | "aes-192-gcm"
    | "aes-256-gcm"
    | "aes-128-ccm"
    | "aes-192-ccm"
    | "aes-256-ccm"
    | "aes-128-gcm-siv"
    | "aes-256-gcm-siv"
    // CHACHA
    | "chacha20-ietf"
    | "chacha20"
    | "xchacha20"
    | "chacha20-ietf-poly1305"
    | "xchacha20-ietf-poly1305"
    | "chacha8-ietf-poly1305"
    | "xchacha8-ietf-poly1305"
    // 2022
    | "2022-blake3-aes-128-gcm"
    | "2022-blake3-aes-256-gcm"
    | "2022-blake3-chacha20-poly1305"
    // LEA
    | "lea-128-gcm"
    | "lea-192-gcm"
    | "lea-256-gcm"
    // 其他
    | "rabbit128-poly1305"
    | "aegis-128l"
    | "aegis-256"
    | "aez-384"
    | "deoxys-ii-256-128"
    | "rc4-md5"
    | "none";

  /** Shadowsocks 插件设置 */
  interface ShadowsocksPluginOptions {
    /** obfs/v2ray-plugin/gost-plugin 插件模式 */
    mode?: "tls" | "http" | "websocket" | string;
    /** 伪装域名 */
    host?: string;
    /** 请求路径 */
    path?: string;
    /** 启用 TLS (wss) */
    tls?: boolean;
    /** 跳过证书验证 */
    "skip-cert-verify"?: boolean;
    /** 仅修改证书 DNSName 校验目标 */
    "name-cert-verify"?: string;
    /** 证书指纹 */
    fingerprint?: string;
    /** 启用多路复用 */
    mux?: boolean;
    /** 自定义请求头 */
    headers?: Record<string, string>;
    /** 使用 HTTP Upgrade */
    "v2ray-http-upgrade"?: boolean;
    /** shadow-tls / restls / jls / kcptun 密码 */
    password?: string;
    /** shadow-tls 版本，支持 1/2/3 */
    version?: 1 | 2 | 3;
    /** restls TLS 版本提示 */
    "version-hint"?: "tls12" | "tls13";
    /** restls 载体流量脚本 */
    "restls-script"?: string;
    /** JLS 用户名 */
    username?: string;
    /** JLS 的 ALPN 列表 */
    alpn?: string[];
    /** kcptun 预共享密钥 */
    key?: string;
    /** kcptun 加密方式 */
    crypt?: string;
    [key: string]: unknown;
  }

  /** Shadowsocks */
  interface ShadowsocksProxy extends ServerProxy {
    type: "ss";
    cipher: ShadowsocksCipher;
    password: string;
    /** 启用 UDP over TCP，默认 false */
    "udp-over-tcp"?: boolean;
    /** UDP over TCP 协议版本，默认 1 */
    "udp-over-tcp-version"?: 1 | 2;
    /** 插件类型 */
    plugin?:
      | "obfs"
      | "v2ray-plugin"
      | "gost-plugin"
      | "shadow-tls"
      | "restls"
      | "kcptun"
      | "jls"
      | string;
    /** 插件设置 */
    "plugin-opts"?: ShadowsocksPluginOptions;
    /** utls 客户端指纹 */
    "client-fingerprint"?: ClientFingerprint;
  }

  /** ShadowsocksR */
  interface ShadowsocksRProxy extends ServerProxy {
    type: "ssr";
    cipher: string;
    password: string;
    /** 混淆方式 */
    obfs:
      | "plain"
      | "http_simple"
      | "http_post"
      | "random_head"
      | "tls1.2_ticket_auth"
      | "tls1.2_ticket_fastauth";
    /** 协议 */
    protocol:
      | "origin"
      | "auth_sha1_v4"
      | "auth_aes128_md5"
      | "auth_aes128_sha1"
      | "auth_chain_a"
      | "auth_chain_b";
    /** 混淆参数 */
    "obfs-param"?: string;
    /** 协议参数 */
    "protocol-param"?: string;
  }

  /** VMess 加密方法 */
  type VmessCipher = "auto" | "none" | "zero" | "aes-128-gcm" | "chacha20-poly1305";

  /** VMess */
  interface VmessProxy extends ServerProxy, TlsOptions, TransportOptions {
    type: "vmess";
    /** 用户 ID */
    uuid: string;
    /** 不为 0 时启用旧协议 */
    alterId: number;
    cipher: VmessCipher;
    /** UDP 包编码，为空则使用原始编码 */
    "packet-encoding"?: "packetaddr" | "xudp";
    /** 随机浪费流量的协议参数 */
    "global-padding"?: boolean;
    /** 启用长度块加密 */
    "authenticated-length"?: boolean;
    /** tlsmirror 配置，仅 VMess 支持 */
    "tlsmirror-opts"?: TlsmirrorOptions;
  }

  /** tlsmirror 配置，仅 VMess 支持 */
  interface TlsmirrorOptions {
    /** 32 字节主密钥的 base64 编码 */
    "primary-key": string;
    "explicit-nonce-ciphersuites"?: number[];
    "sequence-watermarking-enabled"?: boolean;
    [key: string]: unknown;
  }

  /** VLESS */
  interface VlessProxy extends ServerProxy, TlsOptions, TransportOptions {
    type: "vless";
    /** 用户 ID */
    uuid: string;
    /**
     * VLESS 子协议
     *
     * @example "xtls-rprx-vision"
     */
    flow?: "xtls-rprx-vision" | string;
    /** UDP 包编码，为空则使用原始编码 */
    "packet-encoding"?: "packetaddr" | "xudp";
    /** VLESS encryption 客户端配置，一般留空 */
    encryption?: string;
  }

  /** Trojan */
  interface TrojanProxy extends ServerProxy, TlsOptions, TransportOptions {
    type: "trojan";
    password: string;
    /** trojan-go 的 Shadowsocks AEAD 加密 */
    "ss-opts"?: {
      enabled: boolean;
      /** 加密方法 */
      method: "aes-128-gcm" | "aes-256-gcm" | "chacha20-ietf-poly1305";
      password: string;
    };
  }

  /** Hysteria v1 */
  interface HysteriaProxy extends ServerProxy, TlsOptions {
    type: "hysteria";
    /** 认证密码 */
    "auth-str"?: string;
    /** 认证密码 (与 auth-str 等价) */
    auth?: string;
    /** 配置则启用端口跳跃 */
    ports?: PortRange;
    /**
     * 传输协议
     *
     * @default udp
     */
    protocol?: "udp" | "wechat-video" | "faketcp";
    /** 上传带宽，不写单位默认为 Mbps */
    up?: string | number;
    /** 下载带宽，不写单位默认为 Mbps */
    down?: string | number;
    /** 混淆字符串 */
    obfs?: string;
    /** 连接接收窗口大小 */
    "recv-window-conn"?: number;
    /** 流接收窗口大小 */
    "recv-window"?: number;
    /** 禁用 MTU 探测 */
    "disable-mtu-discovery"?: boolean;
    /** 启用 Fast Open */
    "fast-open"?: boolean;
  }

  /** Hysteria2 */
  interface Hysteria2Proxy extends ServerProxy, TlsOptions {
    type: "hysteria2";
    /** 认证密码 */
    password?: string;
    /** 配置则启用端口跳跃，忽略 port */
    ports?: PortRange;
    /** 端口跳跃间隔，单位秒，可写 "15-30" */
    "hop-interval"?: PortRange;
    /** 上传带宽，不写单位默认为 Mbps */
    up?: string | number;
    /** 下载带宽，不写单位默认为 Mbps */
    down?: string | number;
    /** 拥塞控制配置档 */
    "bbr-profile"?: "standard" | "conservative" | "aggressive";
    /** QUIC 流量混淆器，为空则禁用 */
    obfs?: "salamander" | "gecko" | string;
    /** 混淆器密码 */
    "obfs-password"?: string;
    /** 最小线上数据包大小，仅 gecko */
    "obfs-min-packet-size"?: number;
    /** 最大线上数据包大小，仅 gecko */
    "obfs-max-packet-size"?: number;
    /** 握手超时，单位秒，0 表示仅使用外层连接超时 */
    "handshake-timeout"?: number;
    /** realm 配置 */
    "realm-opts"?: {
      enable: boolean;
      "server-url"?: string;
      token?: string;
      "realm-id"?: string;
      "stun-servers"?: string[];
      [key: string]: unknown;
    };
  }

  /** TUIC */
  interface TuicProxy extends ServerProxy, TlsOptions {
    type: "tuic";
    /** TUIC V4 用户标识，V5 不可书写 */
    token?: string;
    /** TUIC V5 用户唯一识别码 */
    uuid?: string;
    /** TUIC V5 用户密码 */
    password?: string;
    /** 覆盖 server 的 DNS 解析结果 */
    ip?: string;
    /** 心跳包间隔，单位毫秒 */
    "heartbeat-interval"?: number;
    /** 禁用 TLS 握手中的 SNI */
    "disable-sni"?: boolean;
    /** 启用 QUIC 0-RTT 握手 */
    "reduce-rtt"?: boolean;
    /** 连接超时，单位毫秒 */
    "request-timeout"?: number;
    /**
     * UDP 中继模式
     *
     * @default native
     */
    "udp-relay-mode"?: "native" | "quic";
    /** 拥塞控制算法 */
    "congestion-controller"?: "cubic" | "new_reno" | "bbr";
    "bbr-profile"?: "standard" | "conservative" | "aggressive";
    /** 最大 UDP 中继包大小，单位字节 */
    "max-udp-relay-packet-size"?: number;
    /** 启用 Fast Open */
    "fast-open"?: boolean;
    /** 最大打开流数量 */
    "max-open-streams"?: number;
  }

  /** Snell 混淆设置 */
  interface SnellObfsOptions {
    /** 混淆模式 */
    mode?: "http" | "tls" | "shadow-tls" | "restls" | "jls";
    /** 混淆域名 */
    host?: string;
    /** shadow-tls 密码 */
    password?: string;
    /** shadow-tls 版本，支持 1/2/3 */
    version?: 1 | 2 | 3;
    /** shadow-tls 的 ALPN 列表 */
    alpn?: string[];
    /** JLS 用户名 */
    username?: string;
    /** Restls TLS 版本提示 */
    "version-hint"?: "tls12" | "tls13";
    /** restls 载体流量脚本 */
    "restls-script"?: string;
  }

  /** Snell */
  interface SnellProxy extends ServerProxy {
    type: "snell";
    /** 预共享密钥 */
    psk: string;
    /** v6 专属，Snell 客户端标识 */
    userkey?: string;
    /** snell 版本，支持 1/2/3/4/5/6，仅 v3+ 支持 UDP */
    version?: 1 | 2 | 3 | 4 | 5 | 6;
    /** 支持 v4/5/6，默认 false */
    reuse?: boolean;
    /** v6 专属，需与服务端一致 */
    mode?: "default" | "unshaped" | "unsafe-raw";
    /** utls 客户端指纹，默认 chrome */
    "client-fingerprint"?: ClientFingerprint;
    /** 混淆设置 */
    "obfs-opts"?: SnellObfsOptions;
  }

  /** SOCKS5 */
  interface Socks5Proxy extends ServerProxy, TlsOptions {
    type: "socks5";
    username?: string;
    password?: string;
  }

  /** HTTP(S) */
  interface HttpProxy extends ServerProxy, TlsOptions {
    type: "http";
    username?: string;
    password?: string;
    /** 自定义请求头 */
    headers?: Record<string, string>;
  }

  /** WireGuard peer */
  interface WireGuardPeer {
    server: string;
    port: number;
    /** base64 编码的服务端公钥 */
    "public-key": string;
    /** 允许由服务端转发的 IP 段 */
    "allowed-ips"?: string[];
    /** 预共享密钥 */
    "pre-shared-key"?: string;
    /** WARP 节点可能需要的保留字段 */
    reserved?: number[] | string;
    /** 定期发送数据包维持连接 */
    "persistent-keepalive"?: number;
  }

  /** WireGuard */
  interface WireGuardProxy extends BaseProxy {
    type: "wireguard";
    /** 本机在 WireGuard 网络中的 IPv4 地址 */
    ip: string;
    /** 本机在 WireGuard 网络中的 IPv6 地址 */
    ipv6?: string;
    /** base64 编码的客户端私钥 */
    "private-key": string;
    /** 单 peer 简化写法下的服务端公钥 */
    "public-key"?: string;
    /** 单 peer 简化写法下的服务端地址 */
    server?: string;
    /** 单 peer 简化写法下的服务端端口 */
    port?: number;
    /** 预共享密钥 */
    "pre-shared-key"?: string;
    /** 保留字段，部分 WARP 节点需要 */
    reserved?: number[] | string;
    "persistent-keepalive"?: number;
    "allowed-ips"?: string[];
    /** 多 peer 写法 */
    peers?: WireGuardPeer[];
    /** IP 协议栈配置 */
    "ip-stack"?: {
      /** @default auto */
      mode?: "auto" | "gvisor" | "mips";
      /** @default cubic */
      "congestion-controller"?: "cubic" | "reno" | "bbr" | "bbr3";
    };
    /** 设置 MTU */
    mtu?: number;
    /** 强制 DNS 远程解析，默认 false */
    "remote-dns-resolve"?: boolean;
    /** remote-dns-resolve 为 true 时使用的 DNS 服务器 */
    dns?: string[];
    /** AmneziaWG 配置 */
    "amnezia-wg-option"?: Record<string, unknown>;
  }

  /** SSH */
  interface SshProxy extends ServerProxy {
    type: "ssh";
    username?: string;
    password?: string;
    /** 密钥内容或路径 */
    "private-key"?: string;
    /** 密钥密码 */
    "private-key-passphrase"?: string;
    /** 主机密钥，留空接受所有 */
    "host-key"?: string[];
    /** 主机密钥算法 */
    "host-key-algorithms"?: string[];
  }

  /** AnyTLS */
  interface AnyTlsProxy extends ServerProxy, TlsOptions {
    type: "anytls";
    password: string;
    /** 发送给服务端的客户端元数据 */
    "client-metadata"?: string;
    /** 检查空闲会话的时间间隔，单位秒，默认 30 */
    "idle-session-check-interval"?: number;
    /** 关闭闲置超过该值的会话，单位秒，默认 30 */
    "idle-session-timeout"?: number;
    /** 至少保持打开的空闲会话数，默认 0 */
    "min-idle-session"?: number;
  }

  /** DIRECT 直连出站 */
  interface DirectProxy extends BaseProxy {
    type: "direct";
  }

  /** DNS 出站，将请求劫持到内部 DNS 模块 */
  interface DnsProxy extends BaseProxy {
    type: "dns";
  }

  /** 出站代理，内容为数组 */
  type ProxyType =
    | ShadowsocksProxy
    | ShadowsocksRProxy
    | VmessProxy
    | VlessProxy
    | TrojanProxy
    | HysteriaProxy
    | Hysteria2Proxy
    | TuicProxy
    | SnellProxy
    | Socks5Proxy
    | HttpProxy
    | WireGuardProxy
    | SshProxy
    | AnyTlsProxy
    | DirectProxy
    | DnsProxy;

  /** 策略组类型 */
  type ProxyGroupType = "select" | "url-test" | "fallback" | "load-balance" | "relay";

  /**
   * 代理组
   *
   * - select: 手动选择
   * - url-test: 自动选择延迟最低的节点
   * - fallback: 按顺序自动回退
   * - load-balance: 负载均衡
   * - relay: 中继链，不支持 UDP
   */
  interface ProxyGroup {
    /** 策略组名称 */
    name: string;
    /** 策略组类型 */
    type: ProxyGroupType;
    /** 引入出站代理或其他策略组 */
    proxies?: string[];
    /** 引入代理集合 (proxy-providers) */
    use?: string[];
    /** 健康检查测试地址，默认 http://www.gstatic.com/generate_204 */
    url?: string;
    /** 健康检查间隔，单位秒，0 则不启用定时测试 */
    interval?: number;
    /** 懒惰状态，默认 true */
    lazy?: boolean;
    /** 节点切换容差，仅 url-test 生效，默认 150 */
    tolerance?: number;
    /** 默认选择的节点 */
    "default-selected"?: string;
    /** 组为空时的回退代理，默认 COMPATIBLE */
    "empty-fallback"?: string;
    /** 健康检查超时，单位毫秒 */
    timeout?: number;
    /** 最大失败次数，超过后强制健康检查，默认 5 */
    "max-failed-times"?: number;
    /** 禁用该策略组的 UDP */
    "disable-udp"?: boolean;
    /** 出站接口 (已弃用，建议在节点内配置) */
    "interface-name"?: string;
    /** 路由标记 (已弃用，建议在节点内配置) */
    "routing-mark"?: number;
    /** 引入所有出站代理以及代理集合 */
    "include-all"?: boolean;
    /** 引入所有出站代理 */
    "include-all-proxies"?: boolean;
    /** 引入所有代理集合 */
    "include-all-providers"?: boolean;
    /** 筛选满足关键词或正则的节点 */
    filter?: string;
    /** 排除满足关键词或正则的节点 */
    "exclude-filter"?: string;
    /** 按节点类型排除，使用 | 分割 */
    "exclude-type"?: string;
    /** 健康检查期望的 HTTP 状态码，如 200/302、400-503 */
    "expected-status"?: string;
    /** 是否在 api 中隐藏该组 */
    hidden?: boolean;
    /** 策略组图标 */
    icon?: string;
    /** 负载均衡策略，仅 load-balance 生效 */
    strategy?: "consistent-hashing" | "round-robin";
  }

  /** 健康检查 */
  interface HealthCheckOptions {
    enable: boolean;
    /** 健康检查地址 */
    url: string;
    /** 间隔，单位秒 */
    interval?: number;
    /** 超时，单位毫秒 */
    timeout?: number;
    /** 懒惰状态，默认 true */
    lazy?: boolean;
    /** 期望的 HTTP 状态码 */
    "expected-status"?: string;
  }

  /** 代理集合 */
  interface ProxyProvider {
    type: "http" | "file" | "inline";
    /** type 为 http 时必填 */
    url?: string;
    /** 文件路径，不填时使用 url 的 MD5 作为文件名 */
    path?: string;
    /** 更新时间，单位秒 */
    interval?: number;
    /** 经过指定代理下载/更新 */
    proxy?: string;
    /** 下载文件的最大大小，单位字节，0 为不限制 */
    "size-limit"?: number;
    /** age 加密配置的解密密钥 */
    "age-secret-key"?: string;
    /** 自定义 http 请求头 */
    header?: Record<string, string | string[]>;
    /** 健康检查 */
    "health-check"?: HealthCheckOptions;
    /** 覆写节点内容 */
    override?: ProxyProviderOverride;
    /** yq v4 风格的表达式覆写 */
    "override-expr"?: string[];
    /** 筛选节点 */
    filter?: string;
    /** 排除节点 */
    "exclude-filter"?: string;
    /** 按类型排除节点 */
    "exclude-type"?: string;
    /** 内容，仅 type 为 inline 生效 */
    payload?: ProxyType[];
  }

  /** 代理集合的节点覆写 */
  interface ProxyProviderOverride {
    tfo?: boolean;
    mptcp?: boolean;
    udp?: boolean;
    "udp-over-tcp"?: boolean;
    up?: string | number;
    down?: string | number;
    "skip-cert-verify"?: boolean;
    "name-cert-verify"?: string;
    "dialer-proxy"?: string;
    "interface-name"?: string;
    "routing-mark"?: number;
    "ip-version"?: IpVersion;
    "additional-prefix"?: string;
    "additional-suffix"?: string;
    "proxy-name"?: { pattern: string; target: string }[];
  }

  /** 规则集合 */
  interface RuleProvider {
    type: "http" | "file" | "inline";
    /** type 为 http 时必填 */
    url?: string;
    path?: string;
    interval?: number;
    proxy?: string;
    /** 行为，需与实际文件格式一致 */
    behavior: "domain" | "ipcidr" | "classical";
    /**
     * 格式，默认 yaml
     *
     * mrs 目前仅支持 domain/ipcidr
     */
    format?: "yaml" | "text" | "mrs";
    /** 本地文件不存在时从 BundleMRS.7z 解压的路径 */
    "path-in-bundle"?: string;
    /** 下载文件的最大大小，单位字节，0 为不限制 */
    "size-limit"?: number;
    header?: Record<string, string | string[]>;
    /** 内容，仅 type 为 inline 生效 */
    payload?: string[];
  }

  /** DNS 配置 */
  interface DnsConfiguration {
    /** 是否启用，false 则使用系统 DNS */
    enable?: boolean;
    /**
     * DNS 缓存算法
     *
     * @default lru
     */
    "cache-algorithm"?: "lru" | "arc";
    /** DoH 优先使用 HTTP/3 */
    "prefer-h3"?: boolean;
    /** 是否回应配置中的 hosts，默认 true */
    "use-hosts"?: boolean;
    /** 是否查询系统 hosts，默认 true */
    "use-system-hosts"?: boolean;
    /** DNS 连接遵守路由规则，需配置 proxy-server-nameserver */
    "respect-rules"?: boolean;
    /** DNS 服务监听地址，支持 udp/tcp */
    listen?: string;
    /** 是否解析 IPv6，false 时 AAAA 返回空 */
    ipv6?: boolean;
    /**
     * DNS 处理模式，默认 redir-host
     */
    "enhanced-mode"?: "fake-ip" | "redir-host";
    /** fake-ip 地址段，tun 的默认 IPv4 地址也参考此值 */
    "fake-ip-range"?: string;
    /** fake-ip 的 IPv6 地址段 */
    "fake-ip-range6"?: string;
    /**
     * fake-ip 过滤模式，默认 blacklist；为 rule 时 fake-ip-filter 按规则书写
     */
    "fake-ip-filter-mode"?: "blacklist" | "whitelist" | "rule";
    /** fake-ip 过滤列表，支持域名通配与域名集合 */
    "fake-ip-filter"?: string[];
    /** fakeip 查询返回的 TTL */
    "fake-ip-ttl"?: number;
    /** 默认 DNS，仅用于解析 DNS 服务器域名，必须为 IP */
    "default-nameserver"?: string[];
    /** 指定域名的解析服务器，优先于 nameserver/fallback */
    "nameserver-policy"?: Record<string, string | string[]>;
    /** 代理节点域名解析服务器 */
    "proxy-server-nameserver"?: string[];
    /** 节点域名解析策略，仅当 proxy-server-nameserver 不为空时生效 */
    "proxy-server-nameserver-policy"?: Record<string, string | string[]>;
    /** direct 出口域名解析使用的 DNS 服务器 */
    "direct-nameserver"?: string[];
    /** 是否遵循 nameserver-policy */
    "direct-nameserver-follow-policy"?: boolean;
    /** 默认的域名解析服务器 */
    nameserver?: string[];
    /** 后备域名解析服务器，一般使用境外 DNS */
    fallback?: string[];
    /** 后备域名解析服务器筛选 */
    "fallback-filter"?: FallbackFilterOptions;
    /** 为 true 时先判断 nameserver 结果是否满足 fallback-filter 再发起查询 */
    "fallback-lazy-query"?: boolean;
  }

  /** DNS fallback-filter */
  interface FallbackFilterOptions {
    /** 是否启用 geoip 判断 */
    geoip?: boolean;
    /**
     * 国家代码，默认 CN
     *
     * 配置的国家 IP 结果直接采用，否则采用 fallback 结果
     */
    "geoip-code"?: string;
    /** 已废弃，请使用 nameserver-policy */
    geosite?: string[];
    /** 被视为污染的网段 */
    ipcidr?: string[];
    /** 被视为污染的域名 */
    domain?: string[];
  }

  /** TUN 配置 */
  interface TunConfiguration {
    /** 启用 tun */
    enable: boolean;
    /**
     * tun 模式堆栈
     *
     * @default mips
     */
    stack?: "system" | "gvisor" | "mixed" | "mips";
    /** tun 网卡名称，macOS 只能使用 utun 开头 */
    device?: string;
    /** 自动设置全局路由 */
    "auto-route"?: boolean;
    /** 自动配置 iptables/nftables 重定向 TCP，仅 Linux */
    "auto-redirect"?: boolean;
    /** 自动选择流量出口接口 */
    "auto-detect-interface"?: boolean;
    /** 系统 DNS 配置方式 */
    "dns-mode"?: "disabled" | "native" | "hijack";
    /** DNS 劫持，将匹配到的连接导入内部 DNS 模块 */
    "dns-hijack"?: string[];
    /** 启用 auto-route 时执行严格的路由规则 */
    "strict-route"?: boolean;
    /** 最大传输单元 */
    mtu?: number;
    /** 启用通用分段卸载，仅 Linux */
    gso?: boolean;
    /** 数据块的最大长度 */
    "gso-max-size"?: number;
    /** tun 的 IPv6 地址，需同时开启顶层 ipv6 */
    "inet6-address"?: string[];
    /** UDP NAT 过期时间，单位秒，默认 300 */
    "udp-timeout"?: number;
    /** iproute2 路由表索引，默认 2022 */
    "iproute2-table-index"?: number;
    /** iproute2 规则起始索引，默认 9000 */
    "iproute2-rule-index"?: number;
    /** 启用独立于端点的 NAT */
    "endpoint-independent-nat"?: boolean;
    /** 将指定规则集的目标 IP CIDR 加入路由，仅 Linux */
    "route-address-set"?: string[];
    /** 匹配指定规则集的流量绕过路由，仅 Linux */
    "route-exclude-address-set"?: string[];
    /** 自定义路由网段 */
    "route-address"?: string[];
    /** 排除的自定义网段 */
    "route-exclude-address"?: string[];
    /** 限制被路由的接口 */
    "include-interface"?: string[];
    /** 排除路由的接口 */
    "exclude-interface"?: string[];
    /** 包含的用户 (UID)，仅 Linux */
    "include-uid"?: number[];
    /** 包含的用户范围，如 "1000:9999" */
    "include-uid-range"?: string[];
    /** 排除的用户 (UID) */
    "exclude-uid"?: number[];
    /** 排除的用户范围 */
    "exclude-uid-range"?: string[];
    /** 包含的来源 MAC 地址，仅 Linux */
    "include-mac-address"?: string[];
    /** 排除的来源 MAC 地址，仅 Linux */
    "exclude-mac-address"?: string[];
    /** 包含的 Android 用户 */
    "include-android-user"?: number[];
    /** 包含的 Android 应用包名 */
    "include-package"?: string[];
    /** 排除的 Android 应用包名 */
    "exclude-package"?: string[];
    /** TCP 拥塞控制算法，仅 mips 协议栈生效 */
    "congestion-controller"?: "cubic" | "reno" | "bbr" | "bbr3";
  }

  /** 单个协议的嗅探设置 */
  interface SnifferProtocolOptions {
    /** 需要嗅探的端口，支持范围，如 8080-8880 */
    ports?: PortRange[];
    /** 可覆盖顶层 sniffer.override-destination */
    "override-destination"?: boolean;
  }

  /** 域名嗅探 */
  interface SnifferConfiguration {
    /** 嗅探器开关 */
    enable: boolean;
    /** 对 redir-host 类型识别的流量强制嗅探 */
    "force-dns-mapping"?: boolean;
    /** 对所有未获取到域名的流量强制嗅探 */
    "parse-pure-ip"?: boolean;
    /** 是否使用嗅探结果作为实际访问，默认 true */
    "override-destination"?: boolean;
    /** 各协议的嗅探设置 */
    sniff?: {
      HTTP?: SnifferProtocolOptions;
      TLS?: SnifferProtocolOptions;
      QUIC?: SnifferProtocolOptions;
    };
    /** 需要强制嗅探的域名，默认只对 IP 嗅探 */
    "force-domain"?: string[];
    /** 对嗅探结果跳过的域名 */
    "skip-domain"?: string[];
    /** 跳过嗅探的来源 IP */
    "skip-src-address"?: string[];
    /** 跳过嗅探的目标 IP */
    "skip-dst-address"?: string[];
    /** 需要嗅探的协议，已废弃，若 sniff 已配置则无效 */
    sniffing?: ("tls" | "http")[];
    /** 仅嗅探白名单端口，已废弃，若 sniff 已配置则无效 */
    "port-whitelist"?: string[];
  }

  /** 实验性配置 */
  interface ExperimentalConfiguration {
    /** 禁用 GSO */
    "quic-go-disable-gso"?: boolean;
    /** 禁用 ECN */
    "quic-go-disable-ecn"?: boolean;
    /** 启用 IP4P 地址转换 */
    "dialer-ip4p-convert"?: boolean;
  }

  /** NTP 配置 */
  interface NtpConfiguration {
    enable: boolean;
    /** 是否同步至系统时间，需要 root 或管理员权限 */
    "write-to-system"?: boolean;
    /**
     * NTP 服务地址
     *
     * @default time.apple.com
     */
    server?: string;
    /**
     * NTP 服务端口
     *
     * @default 123
     */
    port?: number;
    /** 同步间隔，单位分钟，默认 30 */
    interval?: number;
    /** 指定出站代理，默认 DIRECT */
    "dialer-proxy"?: string;
  }

  /** 入站监听器 */
  interface ListenerConfiguration {
    /** 入站名称，可用于匹配入站规则 */
    name?: string;
    /** 入站类型，如 mixed/http/socks/redir/tproxy/shadowsocks */
    type: string;
    /** 监听端口，支持端口范围 */
    port: PortRange;
    /** 监听地址 */
    listen?: string;
    /** 为监听 socket 设置 routing-mark，仅 Linux */
    "routing-mark"?: number;
    /** 使用子规则出站 */
    rule?: string;
    /** 直接使用出站代理或策略组 */
    proxy?: string;
    /** 协议相关字段，如 shadowsocks 的 cipher/password */
    [key: string]: unknown;
  }

  /** 流量隧道 */
  type Tunnel =
    /** 单行写法: network,address,target,proxy */
    | string
    /** 多行写法 */
    | {
        /** 监听的网络类型 */
        network?: ("tcp" | "udp")[] | "tcp" | "udp";
        /** 本地监听地址 */
        address: string;
        /** 转发的目标地址 */
        target: string;
        /** 可选的出站代理/策略组 */
        proxy?: string;
      };

  /** 缓存 */
  interface ProfileConfiguration {
    /** 储存 API 对策略组的选择，下次启动时使用 */
    "store-selected"?: boolean;
    /** 储存 fake-ip 映射表 */
    "store-fake-ip"?: boolean;
  }

  /**
   * mihomo 配置
   *
   * https://wiki.metacubex.one/config/
   */
  interface Configuration {
    /** HTTP(S) 代理服务端口 */
    port?: number;
    /** SOCKS5 代理服务端口 */
    "socks-port"?: number;
    /** Linux/macOS 透明代理服务端口 (TCP 与 TProxy UDP 重定向) */
    "redir-port"?: number;
    /** Linux 透明代理服务端口 (TProxy TCP 与 TProxy UDP) */
    "tproxy-port"?: number;
    /** HTTP(S) 与 SOCKS4(A)/SOCKS5 共用一个端口 */
    "mixed-port"?: number;

    /** 本地代理服务的认证，如 ["user1:pass1","user2:pass2"] */
    authentication?: string[];
    /** 允许跳过验证的 IP 段 */
    "skip-auth-prefixes"?: string[];

    /** 允许来自其他 LAN IP 的连接 */
    "allow-lan"?: boolean;
    /** 仅当 allow-lan 为 true 时有效，'*' 绑定所有地址 */
    "bind-address"?: string;
    /** 允许连接的 IP 段，默认 0.0.0.0/0 与 ::/0 */
    "lan-allowed-ips"?: string[];
    /** 禁止连接的 IP 段，黑名单优先于白名单 */
    "lan-disallowed-ips"?: string[];

    /**
     * 路由工作模式，默认 rule
     *
     * - rule: 基于规则路由
     * - global: 所有流量转发到单个节点
     * - direct: 全部直连
     */
    mode?: "rule" | "global" | "direct";

    /**
     * 日志级别
     *
     * @default info
     */
    "log-level"?: "silent" | "error" | "warning" | "info" | "debug";

    /** 是否允许内核接受 IPv6 流量，默认 true */
    ipv6?: boolean;

    /**
     * 全局 utls 客户端指纹
     *
     * @deprecated 已弃用，请直接在节点内设置 client-fingerprint
     */
    "global-client-fingerprint"?: ClientFingerprint;

    /** TCP Keep Alive 间隔，单位秒 */
    "keep-alive-interval"?: number;
    /** TCP Keep Alive 最大空闲时间，单位秒 */
    "keep-alive-idle"?: number;
    /** 禁用 TCP Keep Alive，Android 上强制为 true */
    "disable-keep-alive"?: boolean;

    /** 进程匹配模式，默认 strict */
    "find-process-mode"?: "always" | "strict" | "off";

    /** RESTful API 监听地址，如 127.0.0.1:9090 */
    "external-controller"?: string;
    /** HTTPS-API 监听地址，需配置 tls 证书与私钥 */
    "external-controller-tls"?: string;
    /** Unix socket API 监听地址 */
    "external-controller-unix"?: string;
    /** Windows namedpipe API 监听地址 */
    "external-controller-pipe"?: string;
    /** 为 external-controller 的监听 socket 设置 routing-mark，仅 Linux */
    "external-controller-routing-mark"?: number;
    /** API CORS 标头配置 */
    "external-controller-cors"?: {
      "allow-origins"?: string[];
      "allow-private-network"?: boolean;
    };
    /** 在 RESTful API 端口上开启 DoH 服务器 */
    "external-doh-server"?: string;

    /** 外部用户界面目录，绝对路径或工作目录相对路径 */
    "external-ui"?: string;
    /** 外部用户界面名字，如 xd 会合并为 external-ui/xd */
    "external-ui-name"?: string;
    /** 外部用户界面下载地址 */
    "external-ui-url"?: string;

    /** RESTful API 访问密钥，通过 Authorization: Bearer 头验证 */
    secret?: string;

    /** 缓存 */
    profile?: ProfileConfiguration;

    /** 统一延迟，消除不同协议的延迟差异 */
    "unified-delay"?: boolean;
    /** 启用 TCP 并发连接 */
    "tcp-concurrent"?: boolean;

    /** 出站接口名称 */
    "interface-name"?: string;
    /** Linux 下出站连接的默认流量标记 */
    "routing-mark"?: number;

    /** API HTTPS 使用的证书配置 */
    tls?: {
      /** 证书 PEM 内容或路径 */
      certificate?: string;
      /** 证书私钥 PEM 内容或路径 */
      "private-key"?: string;
      /** ECH 密钥，填写则启用 ECH */
      "ech-key"?: string;
    };

    /** GEOIP 数据模式，true 为 dat，默认 false (mmdb) */
    "geodata-mode"?: boolean;
    /**
     * GEO 文件加载模式
     *
     * @default memconservative
     */
    "geodata-loader"?: "standard" | "memconservative";
    /** 自动更新 GEO 数据 */
    "geo-auto-update"?: boolean;
    /** GEO 数据更新间隔，单位小时 */
    "geo-update-interval"?: number;
    /** 自定义 GEO 数据下载地址 */
    "geox-url"?: {
      geoip?: string;
      geosite?: string;
      mmdb?: string;
      asn?: string;
    };

    /** 自定义外部资源下载使用的 UA，默认 clash.meta */
    "global-ua"?: string;
    /** 外部资源下载的 ETag 支持，默认 true */
    "etag-support"?: boolean;

    /**
     * 静态主机映射 (如 /etc/hosts)，支持通配符
     *
     * '*.clash.dev': 127.0.0.1
     *
     * 'alpha.clash.dev': '::1'
     */
    hosts?: Record<string, string | string[]>;

    /** DNS 服务设置 */
    dns?: DnsConfiguration;

    /** TUN 配置 */
    tun?: TunConfiguration;

    /** 域名嗅探 */
    sniffer?: SnifferConfiguration;

    /** 实验性功能 */
    experimental?: ExperimentalConfiguration;

    /** NTP 配置 */
    ntp?: NtpConfiguration;

    /** 入站监听器 */
    listeners?: ListenerConfiguration[];

    /** 流量隧道 */
    tunnels?: Tunnel[];

    /** 出站代理 */
    proxies: ProxyType[];

    /** 策略组 */
    "proxy-groups": ProxyGroup[];

    /** 代理集合 */
    "proxy-providers"?: Record<string, ProxyProvider>;

    /** 规则集合 */
    "rule-providers"?: Record<string, RuleProvider>;

    /**
     * 规则清单
     *
     * [
     *
     * "DOMAIN-SUFFIX,google.com,PROXY",
     *
     * "DOMAIN-KEYWORD,google,PROXY",
     *
     * "GEOSITE,youtube,PROXY",
     *
     * "IP-CIDR,127.0.0.0/8,DIRECT,no-resolve",
     *
     * "GEOIP,CN,DIRECT",
     *
     * "RULE-SET,apple,REJECT",
     *
     * "AND,((NETWORK,UDP),(DOMAIN,baidu.com)),REJECT",
     *
     * "MATCH,DIRECT"
     *
     * ]
     */
    rules: string[];

    /** 子规则，可由 SUB-RULE 规则或 listeners.rule 引用 */
    "sub-rules"?: Record<string, string[]>;
  }
}
