import { Axios } from "axios"
import type yaml from "yaml"

export interface ClashNotify {
  (title: string, message: string, silent: boolean): void
}

export interface ClashTools {
  yaml: typeof yaml
  axios: Axios
  notify: ClashNotify
  console: Console
  homeDir: string
}

export interface ClashMeta {
  name: string
  url: string
  interval: number
  selected: Array<string>
  mode: any
}

export interface ClashParse {
  (raw: string, func: ClashTools, runtime: ClashMeta): Promise<string>
}

export type ClashAckProxyType = ClashTorjanProxy | ClashSsrProxy

export interface ClashTorjanProxy extends ClashProxy {}

export interface ClashSsrProxy extends ClashProxy {
  cipher: string
  password: string
  protocol: string
  protocolparam: string
  "protocol-param": string
  obfs: string
  obfsparam: string
  "obfs-param": string
}

export interface ClashProxyGroup {
  name: string
  type: string
  proxies: Array<string>
}

export interface ClashProxy {
  name: string
  type: string
  server: string
  port: number
  password: string
  sni: string
}

export interface ClashConfiguration {
  port: number
  "socks-port": number
  "redir-port": number
  "allow-lan": boolean
  mode: string
  "log-level": string
  "external-controller": string
  secret: string
  proxies: Array<ClashAckProxyType>
  "proxy-groups": Array<ClashProxyGroup>
  rules: Array<string>
}
