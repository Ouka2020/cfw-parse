import { ClashAckProxyType, ClashConfiguration, ClashParse } from "./env"

const parse: ClashParse = async (raw, { yaml }) => {
  const obj: ClashConfiguration = yaml.parse(raw)
  const newProxiesList: ClashAckProxyType[] = []
  for (const it of obj.proxies) {
    if (it.type !== "ssr") {
      newProxiesList.push(it)
    }
  }
  obj.proxies = newProxiesList

  for (const it of obj["proxy-groups"]) {
    const newProxyGroupsList: string[] = []
    for (const i of it.proxies) {
      if (!/^[A-Z].+R[C|I]\d+$/.test(i)) {
        newProxyGroupsList.push(i)
      }
    }
    it.proxies = newProxyGroupsList
  }
  return yaml.stringify(obj)
}

module.exports = { parse }
