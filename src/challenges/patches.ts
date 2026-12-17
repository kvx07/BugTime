import type { Challenge, Local } from './model'

type Puzzle = {
  prompt: Local
  options: [string, string, string]
}

// The first option is the exact fragment in the tested exercise solution.
// All three fragments must compile. The deck shuffles them before display.
export const puzzles: Record<string, Puzzle> = {
  hours: {
    prompt: [
      'month 用 UTC 字段保存当地时间。怎样保留会议原来的时分秒？',
      'The UTC fields of month hold local time. Which expression preserves the meeting time?',
    ],
    options: [
      'month.toISOString()',
      'new Date(+month - offset * 36e5).toISOString()',
      'new Date(+month + offset * 36e5).toISOString()',
    ],
  },
  scale: {
    prompt: [
      '比例和透明度都不带单位，但数值宽度仍需要 px。该在表里填哪一项？',
      'Scale and opacity need no unit. Numeric widths still need px. Which entry belongs here?',
    ],
    options: ['scale: true', 'scale: false', 'width: true'],
  },
  gradient: {
    prompt: [
      '冒号后可能有换行或更多冒号。哪个分隔符能让 split 保留完整的值？',
      'The value can contain newlines and more colons. Which separator lets split keep all of it?',
    ],
    options: ['/:([^]+)/', '/:(.+)/m', '/:([^:]+)/'],
  },
  xor: {
    prompt: [
      '只保留出现在一个输入位置的值。同一数组可被多次传入，怎样排除当前位置？',
      'Keep values appearing in just one input position. The same array may appear twice. How should we skip the current position?',
    ],
    options: ['i !== j', 'array !== other', 'j < i'],
  },
  gzip: {
    prompt: [
      '响应头里的编码不区分大小写，也可能缺失。怎样让它匹配下方分支？',
      'The encoding is case-insensitive and may be absent. How should it be normalized for this switch?',
    ],
    options: [
      "(headers['content-encoding'] || '').toLowerCase()",
      "(headers['content-encoding'] || '').trim()",
      "(headers['content-encoding'] || '').toUpperCase()",
    ],
  },
  width: {
    prompt: [
      '汉字占两列，其他字符占一列。循环每次应该累加多少？',
      'Each Chinese character takes two columns. Other characters take one. What should the loop add?',
    ],
    options: ['isWide(c.codePointAt(0)) ? 2 : 1', 'c.length', 'isWide(c.codePointAt(0)) ? 2 : 0'],
  },
  paths: {
    prompt: [
      '路径总数可能超过安全整数范围。怎样加上最后几条路径而不丢精度？',
      'The path count can exceed the safe integer range. How can we add the final paths exactly?',
    ],
    options: ['paths + BigInt(extra)', 'Number(paths) + extra', 'BigInt(Number(paths) + extra)'],
  },
  number: {
    prompt: [
      '只转换能完整表示数字的字符串。空串变成 0，布尔值、数组和 null 要保留。',
      'Only convert fully numeric strings. Convert an empty string to zero and preserve booleans, arrays and null.',
    ],
    options: [
      "typeof value === 'string' ? Number(value) : NaN",
      "typeof value === 'string' ? parseFloat(value) : NaN",
      'value == null ? NaN : Number(value)',
    ],
  },
  keys: {
    prompt: [
      '缺失的键与值为 undefined 的键不同。怎样判断右侧确实有这个键？',
      'An absent key differs from one set to undefined. Which test detects a missing key on the right?',
    ],
    options: ['!right.has(key)', 'right.get(key) === undefined', '!left.has(key)'],
  },
  duration: {
    prompt: [
      'ISO 时长中，只有出现时、分、秒时才写 T。注意月份和分钟的变量名。',
      'Write T only for hours, minutes or seconds in an ISO duration. Months and minutes have similar names.',
    ],
    options: ['H || m || S', 'H || M || S', 'M || H || m || S'],
  },
  omit: {
    prompt: [
      'custom 返回 undefined 才会继续递归复制。怎样防止删除字段时修改原对象？',
      'Returning undefined from custom tells clone to recurse. Which change protects the original object when a field is deleted?',
    ],
    options: ['plain ? undefined : value', 'plain ? value : undefined', 'plain ? { ...value } : value'],
  },
  power: {
    prompt: [
      '需要支持超过 32 位的整数并排除非常接近 2 的幂的数。哪种判断更可靠？',
      'Support integers larger than 32 bits and reject near misses. Which check reliably detects powers of two?',
    ],
    options: [
      '2 ** Math.round(Math.log2(value)) === value',
      '(value & (value - 1)) === 0',
      'Number.isInteger(Math.log2(value))',
    ],
  },
  forms: {
    prompt: [
      '表单要求把布尔值变成字符串，同时保留数字 0。哪个条件能做到？',
      'Form data needs boolean values as strings. The number zero must stay numeric. Which condition does that?',
    ],
    options: ["typeof value === 'boolean'", 'value === true', 'value == true || value == false'],
  },
  index: {
    prompt: [
      '合法索引包括字符串 "0"。怎样在 parseInt 之前排除会产生同名 NaN 的键？',
      'The string "0" is a valid index. Which guard rejects the special key that stringifies back to NaN?',
    ],
    options: ["key !== 'NaN'", '!Number.isNaN(key)', 'Boolean(parseInt(key, 10))'],
  },
  snapshot: {
    prompt: [
      '快照变化才告警。两个 NaN 相同，正零和负零不同，对象按引用比较。',
      'Warn only on changes. Treat two NaNs as equal, distinguish signed zeros and compare objects by reference.',
    ],
    options: [
      '!Object.is(first, getSnapshot())',
      'first !== getSnapshot()',
      'String(first) !== String(getSnapshot())',
    ],
  },
  trim: {
    prompt: [
      '只移除小数部分的尾零。遇到指数标记或单位时，怎样停止扫描并保留后缀？',
      'Trim fractional trailing zeros only. How should the scanner stop at a unit or exponent marker and preserve the suffix?',
    ],
    options: ['if (!+s[i]) break scan', 'if (!+s[i]) break', 'if (!+s[i]) continue'],
  },
  dates: {
    prompt: [
      '两个有效 Date 表示同一毫秒时允许合并。无效日期不能相互匹配。',
      'Two valid Date instances can merge when their timestamps match. Invalid dates must not match.',
    ],
    options: ['+a === +b', 'a === b', 'Object.is(+a, +b)'],
  },
  cells: {
    prompt: [
      '数组空槽只能匹配路径的最后一段。在哪种情况下应该直接返回 false？',
      'A hole in an array can only satisfy the last path segment. When should we reject the path immediately?',
    ],
    options: ['i + 1 !== path.length', 'i + 1 > path.length', 'i + 1 === path.length'],
  },
  timestamp: {
    prompt: [
      '只删除名为 t 且值为 13 位数字的查询参数。其他键和片段都要保留。',
      'Remove only the query parameter named t with a 13-digit value. Preserve other keys and fragments.',
    ],
    options: [
      String.raw`/(\?|&)t=\d{13}(?:&|$)/`,
      String.raw`/(\W)t=\d{13}(?:&|$)/`,
      String.raw`/(\?|&)t=\d+(?:&|$)/`,
    ],
  },
  classes: {
    prompt: [
      '类名里的数字可以连写，也能后接小写字母。哪一组分支能吃完整个类名？',
      'A class name may contain consecutive digits and lowercase letters after digits. Which alternatives match the entire name?',
    ],
    options: [
      String.raw`[A-Z][a-z]*|\d[a-z]+|\d`,
      String.raw`[A-Z][a-z]*|\d|\d[a-z]+`,
      String.raw`[A-Z][a-z]+|\d+`,
    ],
  },
  files: {
    prompt: [
      'FileList 或键名以 [] 结尾时，都需要把类数组转换成数组。哪个条件覆盖两种情况？',
      'Both FileList values and keys ending in [] require array conversion. Which condition covers both cases?',
    ],
    options: [
      "isFileList || key.endsWith('[]')",
      "isFileList && key.endsWith('[]')",
      "value?.length > 0 || key.endsWith('[]')",
    ],
  },
  vendor: {
    prompt: [
      '只给开头的 webkit-、moz-、ms- 加短横线。不能重复添加或误伤普通属性。',
      'Prefix only initial webkit-, moz- and ms- with a dash. Keep other properties and existing dashes intact.',
    ],
    options: ['/^(?:webkit|moz|ms)-/', '/(?:webkit|moz|ms)-/', '/^(?:Webkit|Moz|ms)-/'],
  },
  foreign: {
    prompt: [
      '既要识别老版本地实例，也要识别带共享标记的外部对象。始终返回布尔值。',
      'Recognize older local instances and foreign objects carrying a shared marker. Always return a boolean.',
    ],
    options: [
      'value instanceof Dayjs || !!(value && value.$isDayjsObject)',
      'value instanceof Dayjs && !!value.$isDayjsObject',
      '!!value?.$isDayjsObject',
    ],
  },
  cycles: {
    prompt: [
      '比较两个带环的数组。再次遇到两个节点时，如何确认它们之前配成了同一对？',
      'Two arrays can contain cycles. When both nodes reappear, how do we know they were paired with each other?',
    ],
    options: [
      'stack.get(a) === b && stack.get(b) === a',
      'stack.get(a) === b || stack.get(b) === a',
      'stack.has(a) && stack.has(b)',
    ],
  },
  buckets: {
    prompt: [
      '保留闭区间内的数字，包括 0。哪个条件可以挡住被比较运算转为零的空值？',
      'Keep numbers in the inclusive range, including zero. Which guard excludes null before numeric comparison?',
    ],
    options: ['x != null', 'x !== undefined', 'Boolean(x)'],
  },
  children: {
    prompt: [
      '拼接已经验证过的子项，保留带 toString 的翻译对象和数字 0。',
      'Concatenate validated children, preserving translation objects with toString as well as the number zero.',
    ],
    options: ['text += child', "text += child || ''", "if (typeof child !== 'object') text += child"],
  },
  serialize: {
    prompt: [
      '调用方直接传入序列化函数时，怎么把它适配为后面的对象接口？',
      'A caller passes a serialization function directly. Which wrapper adapts it to the object API below?',
    ],
    options: ['{ serialize: options }', '{ serializer: options }', '{ options }'],
  },
  calendar: {
    prompt: [
      '省略日时，只要指定了年或月就从 1 日开始。两者都没给才沿用今天。',
      'If no day is specified, use day one when either year or month is given. Use today only when both are absent.',
    ],
    options: ['!year && !month', '!year || !month', '!month'],
  },
  collections: {
    prompt: [
      '集合比较要忽略顺序，但每个候选项只能用一次。怎样找到一个还没被用过的宽松匹配？',
      'Order does not matter, but each item can match only once. How can we find an unused loose match?',
    ],
    options: ['!used.has(j) && looseEqual(x, y)', 'looseEqual(x, y)', '!used.has(j) && x === y'],
  },
  objectDate: {
    prompt: [
      '月份从 0 开始。有年或日但没给月份时用一月，三个字段都没给时用本月。',
      'Months start at zero. A year or day without a month means January. With no fields, keep the current month.',
    ],
    options: [
      'month >= 0 ? month : (year || day ? 0 : today[1])',
      'month || (year || day ? 0 : today[1])',
      '(month ?? 1) - 1',
    ],
  },
}

export function patchSource(task: Challenge, choice: number) {
  const { options } = puzzles[task.key]
  const parts = task.fix.split(options[0])
  if (parts.length !== 2 || !options[choice]) throw new Error('Invalid patch for ' + task.key)
  return parts[0] + options[choice] + parts[1]
}
