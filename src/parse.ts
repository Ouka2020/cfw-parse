import fs from "fs/promises"
import { Clash } from "./clash"

const parse: Clash.Parse = async (raw, { yaml, homeDir }) => {
  const clashConfig: Clash.Configuration = yaml.parse(raw)

  // path: %windir%/system32
  const customFile = `${homeDir}/custom_rules.txt`

  try {
    await fs.access(customFile)
    const fileData = await fs.readFile(customFile, { encoding: "utf-8" })
    const fileLines = fileData.split(/\r?\n/g).filter(val => val.length > 0 && !val.startsWith("#"))
    if (fileLines) clashConfig.rules = fileLines.concat(clashConfig.rules)
  } catch {}

  const tempRules = clashConfig.rules.filter(rule => !rule.endsWith(",DIRECT"))

  const rulesLastItemIndex = tempRules.length - 1
  if (tempRules[rulesLastItemIndex].startsWith("MATCH,")) {
    tempRules[rulesLastItemIndex] = "MATCH,DIRECT"
  } else {
    tempRules.push("MATCH,DIRECT")
  }

  clashConfig.rules = tempRules

  return yaml.stringify(clashConfig)
}

module.exports = { parse }
