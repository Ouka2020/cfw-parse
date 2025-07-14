import fs from "fs/promises";

const regexRulesGenerator = (data: string[]) => {
  return data.map(
    (item) => new RegExp(item), //new RegExp(item.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
  );
};

// 定义一个异步函数，用于解析Top500BanList
const parseTop500BanList = async (
  targetRules: string[],
  fileData: string,
  regexRules: RegExp[],
) => {
  // 如果没有传入文件数据，则直接返回目标规则
  if (!fileData) return targetRules;

  // 将文件数据按行分割，并过滤掉空行和以#开头的行
  const fileLines = Array.from(
    new Set(
      fileData
        .split(/\r?\n/g)
        .filter((val) => val.length > 0 && !val.startsWith("#")),
    ),
  );

  // 定义一个标记，用于标记是否开始读取规则
  let ruleMark = false;
  // 遍历文件内容
  fileline: for (const line of fileLines) {
    // 如果行为"[Rule]"，则将标记置为true，并跳过
    if (line === "[Rule]") {
      ruleMark = true;
      continue;
    }

    // 如果标记为true且行为"["，则跳出循环
    if (ruleMark && line.startsWith("[")) {
      break;
    }

    // 如果ruleMark为false或者行以"RULE-SET"开头，则跳过
    if (!ruleMark || line.startsWith("RULE-SET")) continue;

    // 规则异常的网站判断，并跳过
    for (const rule of regexRules) {
      if (rule.test(line)) continue fileline;
    }

    // 如果行为"FINAL"，则规则添加"MATCH,DIRECT"，并跳出循环
    if (line.startsWith("FINAL,")) {
      targetRules.push("MATCH,DIRECT");
      break;
    }

    // 将文件内容中的"Proxy"替换为"几鸡订阅"，并添加到clashConfig的rules属性中
    targetRules.push(line.replace(/,proxy$/i, ",几鸡订阅"));
  }

  return targetRules;
};

// 定义一个异步函数，用于解析Clash配置文件
export const parse: Clash.Parse = async (raw, { yaml, homeDir, axios }) => {
  // 使用yaml库解析原始配置文件
  const clashConfig: Clash.Configuration = yaml.parse(raw);

  // 定义自定义规则文件和top500黑名单文件路径
  const customFile = `${homeDir}/custom_rules.yaml`;
  const top500BanList = `${homeDir}/Shadowrocket-ADBlock-Rules-Forever/sr_top500_banlist.conf`;
  const top500BanListLink =
    "https://johnshall.github.io/Shadowrocket-ADBlock-Rules-Forever/sr_top500_banlist.conf";

  const directList: RegExp[] = [];

  try {
    // 检查自定义规则文件是否存在
    await fs.access(customFile);
    // 读取自定义规则文件内容
    const fileData: CustomRules = yaml.parse(
      await fs.readFile(customFile, { encoding: "utf-8" }),
    );

    directList.push(...regexRulesGenerator(fileData["DIRECT"]));

    const newRule = [];

    if (fileData["DOMAIN-KEYWORD"]) {
      // 遍历DOMAIN-KEYWORD规则
      for (const rule of fileData["DOMAIN-KEYWORD"]) {
        // 将新的规则对象添加到clashConfig的rules属性中
        newRule.push(`DOMAIN-KEYWORD,${rule},几鸡订阅`);
      }
    }

    if (fileData["DOMAIN-SUFFIX"]) {
      // 遍历DOMAIN-KEYWORD规则
      for (const rule of fileData["DOMAIN-SUFFIX"]) {
        // 将新的规则对象添加到clashConfig的rules属性中
        newRule.push(`DOMAIN-SUFFIX,${rule},几鸡订阅`);
      }
    }

    if (fileData["IP-CIDR"]) {
      // 遍历DOMAIN-KEYWORD规则
      for (const rule of fileData["IP-CIDR"]) {
        // 将新的规则对象添加到clashConfig的rules属性中
        newRule.push(`IP-CIDR,${rule},几鸡订阅`);
      }
    }

    // 如果文件内容不为空，则将其赋值给clashConfig的rules属性
    if (newRule) clashConfig.rules = newRule;
  } catch (error) {
    // 如果自定义规则文件不存在，则将clashConfig的rules属性置为空数组
    clashConfig.rules = [];

    console.log(error);
  }

  try {
    // 从top500BanListLink获取banList
    const banList = await axios.get<string>(top500BanListLink);
    // 解析banList
    await parseTop500BanList(clashConfig.rules, banList.data, directList);
  } catch (error) {
    console.log(error);

    try {
      // 检查top500黑名单文件是否存在
      await fs.access(top500BanList);
      // 读取top500黑名单文件内容
      const fileData = await fs.readFile(top500BanList, { encoding: "utf-8" });
      // 等待解析Top500BanList，传入clashConfig.rules和fileData作为参数
      await parseTop500BanList(clashConfig.rules, fileData, directList);
    } catch (error) {
      // 如果top500黑名单文件不存在，则将clashConfig的rules属性添加MATCH,DIRECT
      clashConfig.rules.push("MATCH,DIRECT");

      console.log(error);
    }
  }

  // 遍历clashConfig中的proxy-groups
  for (const group of clashConfig["proxy-groups"]) {
    // 创建一个新的代理数组
    const newProxies: string[] = [];
    // 遍历group中的proxies
    for (const proxy of group.proxies) {
      // 如果代理中包含"剩余流量"、"套餐到期"或"不合适线路"，则跳过
      if (
        proxy.includes("剩余流量") ||
        proxy.includes("套餐到期") ||
        proxy.includes("不合适线路")
      ) {
        continue;
      }

      // 否则将代理添加到新的代理数组中
      newProxies.push(proxy);
    }
    // 将新的代理数组赋值给group的proxies
    group.proxies = newProxies;
  }

  // 如果 nameserver 存在，则添加两个 nameserver
  if (clashConfig.dns?.nameserver) {
    clashConfig.dns.nameserver = ["223.5.5.5", "119.29.29.29"];
  }

  // 如果 fallback 存在，则添加三个 fallback
  if (clashConfig.dns?.fallback) {
    clashConfig.dns.fallback = ["8.8.8.8", "8.8.4.4", "1.1.1.1"];
  }

  // 将clashConfig转换为yaml字符串并返回
  return yaml.stringify(clashConfig);
};
