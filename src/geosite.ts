/**
 * geosite.dat (v2fly 格式) 的解析与域名匹配
 *
 * 数据为 protobuf 编码:
 *
 * GeoSite { repeated Rule rule = 1 }
 *
 * Rule { string domain = 1; repeated Domain domain_object = 2 }
 *
 * Domain { Type type = 1; string domain = 2 }
 */

/** geosite 单个域名条目的匹配函数，入参为小写域名 */
type GeositeMatcher = (domain: string) => boolean;

/** 分组名 (小写) 到该分组全部域名匹配函数的映射 */
export type GeositeGroups = Map<string, GeositeMatcher[]>;

/** 各消息的 protobuf 字段号 */
const GEOSITE_RULE_FIELD = 1;
const GEOSITE_GROUP_NAME_FIELD = 1;
const GEOSITE_DOMAINS_FIELD = 2;
const DOMAIN_TYPE_FIELD = 1;
const DOMAIN_VALUE_FIELD = 2;
/** Domain.type 的取值，对应列表中的 full: / regexp: / keyword: / domain: 前缀，type 省略时为 Plain */
const DOMAIN_TYPE_PLAIN = 0;
const DOMAIN_TYPE_REGEX = 1;
const DOMAIN_TYPE_KEYWORD = 3;
/** 用到的 protobuf wire type */
const WIRE_TYPE_VARINT = 0;
const WIRE_TYPE_LENGTH_DELIMITED = 2;

/**
 * 读取 geosite.dat 中 wanted 内的分组，返回 分组名 (小写) -> 域名匹配函数
 *
 * 未被引用的分组只读分组名，避开了体积很大的域名条目解析
 */
export function readGeositeGroups(data: Buffer, wanted: ReadonlySet<string>): GeositeGroups {
  const groups: GeositeGroups = new Map();

  for (const [field, , rule] of readProtoFields(data)) {
    // 只关心 GeoSite.rule = 1
    if (field !== GEOSITE_RULE_FIELD) continue;

    const name = readGeositeGroupName(rule);
    if (name === undefined) continue;

    const group = name.toLowerCase();
    if (!wanted.has(group)) continue;

    // 同一分组可能拆成多条 Rule，合并其域名条目
    const matchers = readGeositeMatchers(rule);
    const existing = groups.get(group);
    if (existing) existing.push(...matchers);
    else groups.set(group, matchers);
  }

  return groups;
}

/** 域名是否命中分组，分组不存在时按不命中处理 */
export function matchGeositeGroup(groups: GeositeGroups, group: string, domain: string): boolean {
  const matchers = groups.get(group.toLowerCase());
  return matchers !== undefined && matchers.some((match) => match(domain));
}

/** 读取 protobuf varint，返回 [数值, 下一个字节的偏移] */
function readVarint(data: Buffer, offset: number): readonly [number, number] {
  let value = 0;
  let shift = 0;
  let byte: number;

  do {
    byte = data[offset++];
    value += (byte & 0x7f) * 2 ** shift;
    shift += 7;
  } while (byte & 0x80);

  return [value, offset];
}

/**
 * 遍历 protobuf 消息的字段，产出 [字段号, wire type, 字段原始内容]
 *
 * geosite.dat 只使用 varint 与长度分隔两种编码，其余 wire type 视为格式异常
 */
function* readProtoFields(data: Buffer): Generator<readonly [number, number, Buffer]> {
  let offset = 0;

  while (offset < data.length) {
    let key: number;
    [key, offset] = readVarint(data, offset);
    const field = key >>> 3;
    const wireType = key & 7;
    let start: number;

    if (wireType === WIRE_TYPE_VARINT) {
      start = offset;
      [, offset] = readVarint(data, offset);
    } else if (wireType === WIRE_TYPE_LENGTH_DELIMITED) {
      // 内容不含长度前缀，否则嵌套消息会解析错位
      let length: number;
      [length, offset] = readVarint(data, offset);
      start = offset;
      offset += length;
    } else {
      throw new Error(`geosite.dat 存在无法解析的字段 (wire type ${wireType})`);
    }

    yield [field, wireType, data.subarray(start, offset)];
  }
}

/** 取出 Rule 的分组名 (Rule.domain = 1)，proto3 会省略空字符串字段 */
function readGeositeGroupName(rule: Buffer): string | undefined {
  for (const [field, , payload] of readProtoFields(rule)) {
    if (field === GEOSITE_GROUP_NAME_FIELD) return payload.toString("utf-8");
  }

  return undefined;
}

/** 将 Rule 的域名条目 (Rule.domain_object = 2) 转成匹配函数 */
function readGeositeMatchers(rule: Buffer): GeositeMatcher[] {
  const matchers: GeositeMatcher[] = [];

  for (const [field, , payload] of readProtoFields(rule)) {
    if (field === GEOSITE_DOMAINS_FIELD) matchers.push(readGeositeMatcher(payload));
  }

  return matchers;
}

/** 按 Domain { type = 1, domain = 2 } 生成匹配函数 */
function readGeositeMatcher(entry: Buffer): GeositeMatcher {
  let type = DOMAIN_TYPE_PLAIN;
  let value = "";

  for (const [field, wireType, payload] of readProtoFields(entry)) {
    if (field === DOMAIN_TYPE_FIELD && wireType === WIRE_TYPE_VARINT) {
      type = readVarint(payload, 0)[0];
    } else if (field === DOMAIN_VALUE_FIELD) {
      value = payload.toString("utf-8").toLowerCase();
    }
  }

  switch (type) {
    case DOMAIN_TYPE_REGEX: {
      const pattern = new RegExp(value);
      return (domain) => pattern.test(domain);
    }
    case DOMAIN_TYPE_KEYWORD:
      return (domain) => domain.includes(value);
    case DOMAIN_TYPE_PLAIN:
      // full: 仅匹配域名本身
      return (domain) => domain === value;
    default:
      // domain: 匹配域名本身及其所有子域名
      return (domain) => domain === value || domain.endsWith(`.${value}`);
  }
}
