import { ClashParse, ClashConfiguration, ClashProxyType } from "./clash"
import fs from "fs/promises"
import child_process from "child_process"
import path from "path"
import util from "util"

const exec = util.promisify(child_process.exec)

const parse: ClashParse = async (raw, { yaml }) => {
  const clashConfig: ClashConfiguration = yaml.parse(raw)

  // clashConfig.secret = "cf23cb73-c1c3-4a53-9124-625a4347b66c"

  // const newProxiesList: ClashProxyType[] = []
  // for (const proxy of clashConfig.proxies) {
  //   if (proxy.type !== "ssr") {
  //     newProxiesList.push(proxy)
  //   }
  // }
  // clashConfig.proxies = newProxiesList

  // for (const it of clashConfig["proxy-groups"]) {
  //   const newProxyGroupsList: string[] = []
  //   for (const proxyName of it.proxies) {
  //     if (!/^[A-Z].+R[C|I]\d+$/.test(proxyName)) {
  //       newProxyGroupsList.push(proxyName)
  //     }
  //   }
  //   it.proxies = newProxyGroupsList
  // }

  // path: %windir%/system32
  // try {
  const { stdout } = await exec("es.exe -n 1 -w -txt Clash for Windows.exe")
  const customFile = `${path.dirname(stdout).normalize().replaceAll(/\\/g, "/")}/custom_rules.txt`

  // try {
  await fs.access(customFile)
  const fileData = await fs.readFile(customFile, { encoding: "utf-8" })
  const fileLines = fileData.split(/\r?\n/g).filter(val => val.length > 0 && !val.startsWith("#"))
  console.log(fileLines)
  if (fileLines) clashConfig.rules = fileLines.concat(clashConfig.rules)
  // } catch {}

  return yaml.stringify(clashConfig)
}

module.exports = { parse }
