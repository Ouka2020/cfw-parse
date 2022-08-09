import { ClashAckProxyType, ClashConfiguration, ClashParse } from "./clash-for-windows"

const parse: ClashParse = async (raw, { yaml }) => {
  const clashConfig: ClashConfiguration = yaml.parse(raw)

  clashConfig.secret = "cf23cb73-c1c3-4a53-9124-625a4347b66c"

  const newProxiesList: ClashAckProxyType[] = []
  for (const proxy of clashConfig.proxies) {
    if (proxy.type !== "ssr") {
      newProxiesList.push(proxy)
    }
  }
  clashConfig.proxies = newProxiesList

  for (const it of clashConfig["proxy-groups"]) {
    const newProxyGroupsList: string[] = []
    for (const proxyName of it.proxies) {
      if (!/^[A-Z].+R[C|I]\d+$/.test(proxyName)) {
        newProxyGroupsList.push(proxyName)
      }
    }
    it.proxies = newProxyGroupsList
  }

  return yaml.stringify(clashConfig)
}

module.exports = { parse }
