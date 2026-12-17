import { code, type Exercise } from './model'

export const utilities: Exercise[] = [
  {
    key: 'width',
    title: ['中文排版超出了列宽', 'Chinese text overflows'],
    level: 2,
    tag: ['字符宽度', 'Unicode'],
    brief: [
      '格式化后，一行中文总比预期更长。计算文本占用的显示列数。题目只包含可打印 ASCII 和基本汉字，汉字占两列，其他字符占一列。已提供判定函数。',
      'Lines containing Chinese characters exceed the print width. Count display columns in printable ASCII and basic Chinese text. Chinese characters use two columns, others one. A predicate is provided.',
    ],
    hint: [
      '按字符遍历，把字符的码点传给 isWide。',
      'Iterate through the characters and pass their code points to isWide.',
    ],
    why: [
      '字符串的 length 度量 UTF-16 代码单元，无法衡量全角字符占用的列数。原补丁为排版引入了专门的宽度计算。',
      'String length counts UTF-16 code units. The patch uses a width calculation that accounts for full-width characters.',
    ],
    ...code(
      `function isWide(cp) {
  return cp >= 0x4e00 && cp <= 0x9fff
}

function printWidth(text) {
  return text.length
}`,
      [
        '  return text.length',
        '  let width = 0\n  for (const c of text) {\n    width += isWide(c.codePointAt(0)) ? 2 : 1\n  }\n  return width',
      ],
      ['text.length', 'text.length + [...text].filter(c => isWide(c.charCodeAt(0))).length'],
    ),
    tests: [
      ["printWidth('A中文')", 5],
      ["printWidth('调试 Bug')", 8],
      ["printWidth('x y')", 3],
      ["printWidth('')", 0],
      ["printWidth('中文'.repeat(11))", 44],
      ["printWidth('一=1')", 4],
    ],
  },
  {
    key: 'keys',
    title: ['缺失的键与 undefined', 'Absent or undefined?'],
    level: 2,
    tag: ['浅比较', 'Shallow equality'],
    brief: [
      '两个对象明明字段名不同，却通过了浅比较。要求键集合完全相同，对应值使用 Object.is 判断。含有值为 undefined 的键和没有这个键需要区分。',
      'Two objects with different field names pass a shallow comparison. Require the same set of keys, comparing values with Object.is. Distinguish a missing key from one storing undefined.',
    ],
    hint: [
      'Map.get 什么时候会返回 undefined？再看一下 Map.has。',
      'When can Map.get return undefined? Consider Map.has.',
    ],
    why: [
      'Map.get 无法单独区分字段缺失与值为 undefined。维护者在比较值之前显式判断键是否存在。',
      'Map.get alone cannot distinguish an absent key from an undefined value. The maintainer added a presence check before comparing values.',
    ],
    ...code(
      `function shallow(a, b) {
  const left = new Map(Object.entries(a))
  const right = new Map(Object.entries(b))
  if (left.size !== right.size) return false
  for (const [key, value] of left) {
    if (!Object.is(value, right.get(key))) return false
  }
  return true
}`,
      ['if (!Object.is', 'if (!right.has(key) || !Object.is'],
      ['    if (!Object.is', '    if (!Object.hasOwn(b, key)) return false\n    if (!Object.is'],
    ),
    tests: [
      ['shallow({a:undefined}, {b:1})', false],
      ['shallow({a:undefined}, {a:undefined})', true],
      ['shallow({x:NaN}, {x:NaN})', true],
      ['shallow({x:0}, {x:-0})', false],
      ['shallow({a:1,b:2}, {b:2,a:1})', true],
      ['shallow({}, {a:1})', false],
    ],
  },
  {
    key: 'power',
    title: ['大整数骗过了位运算', 'A 32-bit shortcut breaks'],
    level: 3,
    tag: ['位运算', 'Bitwise'],
    brief: [
      '纹理尺寸检查把 3 × 2³² 当成了 2 的整数次幂。修复 isPowerOfTwo，只接受值精确等于 2ⁿ 的正整数，n 为非负整数。输入是 JavaScript 数字，包含大整数、小数和特殊值。',
      'The texture-size check mistakes 3 × 2³² for a power of two. Accept exactly positive integers equal to two raised to a non-negative integer power. Inputs include large numbers, fractions and special JavaScript numbers.',
    ],
    hint: [
      'Number 的按位运算只保留 32 位。直接使用 Math.log2 也可能舍入，尝试重新构造对应的幂并核对原值。',
      'Number bitwise operators discard high bits. Math.log2 can round too. Try reconstructing the candidate power and comparing it with the input.',
    ],
    why: [
      '按位技巧对超过 32 位的输入会截断。原补丁先筛出正整数，再把接近的指数还原成幂进行精确比较。',
      'The bitwise trick truncates large inputs. The patch requires a positive integer and reconstructs the nearest power for an exact comparison.',
    ],
    ...code(
      `function isPowerOfTwo(value) {
  return (value & (value - 1)) === 0 && value !== 0
}`,
      [
        '(value & (value - 1)) === 0 && value !== 0',
        'value > 0 && Number.isInteger(value) &&\n    2 ** Math.round(Math.log2(value)) === value',
      ],
      [
        '  return (value & (value - 1)) === 0 && value !== 0',
        '  if (!Number.isInteger(value) || value <= 0) return false\n  const n = BigInt(value)\n  return (n & (n - 1n)) === 0n',
      ],
    ),
    tests: [
      ['isPowerOfTwo(3 * 2 ** 32)', false],
      ['isPowerOfTwo(2 ** 40)', true],
      ['isPowerOfTwo(2 ** 50 + 1)', false],
      ['isPowerOfTwo(1)', true],
      ['isPowerOfTwo(0)', false],
      ['isPowerOfTwo(0.5)', false],
      ['isPowerOfTwo(-2147483648)', false],
      ['isPowerOfTwo(Infinity)', false],
      ['isPowerOfTwo(NaN)', false],
      ['isPowerOfTwo(64)', true],
    ],
  },
  {
    key: 'trim',
    title: ['去掉尾零，结果缩小了十亿倍', 'A billion-fold rounding error'],
    level: 3,
    tag: ['数字格式', 'Formatting'],
    brief: [
      'formatTrim 应只删去小数部分末尾的零，必要时删除小数点。现在 1.235e+10 却被改写为 1.235e+1。保留整数、指数和单位后缀中的零。',
      'Trim trailing zeros from the fractional part, dropping the decimal point when empty. Currently 1.235e+10 turns into 1.235e+1. Preserve zeros in the integer, exponent and unit suffix.',
    ],
    hint: [
      '遇到 e 等非数字时，无论有没有正在记录的尾零，都应该结束扫描。',
      'At an e or another suffix, stop scanning even when there is no pending run of zeros.',
    ],
    why: [
      '之前只有处于尾零片段时才会停止扫描。原作者把终止条件前移，指数就不会被当成小数处理。',
      'The scan stopped at a suffix only during a pending run of zeros. Moving the stop condition out of the branch protects the exponent.',
    ],
    ...code(
      `function formatTrim(s) {
  let start = -1, end
  scan: for (let i = 1; i < s.length; i++) {
    switch (s[i]) {
      case '.': start = end = i; break
      case '0': if (start === 0) start = i; end = i; break
      default:
        if (start > 0) {
          if (!+s[i]) break scan
          start = 0
        }
    }
  }
  return start > 0 ? s.slice(0, start) + s.slice(end + 1) : s
}`,
      [
        'if (start > 0) {\n          if (!+s[i]) break scan\n          start = 0\n        }',
        'if (!+s[i]) break scan\n        if (start > 0) start = 0',
      ],
      [
        'if (start > 0) {\n          if (!+s[i]) break scan',
        'if (!/[1-9]/.test(s[i])) break scan\n        if (start > 0) {',
      ],
    ),
    tests: [
      ["formatTrim('1.235e+10')", '1.235e+10'],
      ["formatTrim('4.200e+10')", '4.2e+10'],
      ["formatTrim('1.234e-10')", '1.234e-10'],
      ["formatTrim('1200.000k')", '1200k'],
      ["formatTrim('2.0300')", '2.03'],
      ["formatTrim('1100')", '1100'],
      ["formatTrim('1.2k0')", '1.2k0'],
    ],
  },
  {
    key: 'dates',
    title: ['相同日期无法通过校验', 'Two dates, one instant'],
    level: 1,
    tag: ['日期比较', 'Dates'],
    brief: [
      '两份校验规则生成了不同的 Date 实例，即使时间完全相同也无法合并。canMerge 应接受严格相等的值，或表示同一有效毫秒时间戳的两个 Date。不能把日期和原始数字当成一类。',
      'Two schemas create separate Date instances for the same instant and merging fails. Accept strictly equal values or two Dates with identical valid millisecond timestamps. A Date must not match a raw number.',
    ],
    hint: [
      '分别确认两边的类型，然后比较 getTime() 的结果。',
      'Check both types and compare the getTime() results.',
    ],
    why: [
      '引用相等不能覆盖独立创建的日期实例。原始修复确认两个类型都是日期后，再比较它们的数字时间戳。',
      'Reference equality misses separately created dates. The patch checks that both types are dates before comparing numeric timestamps.',
    ],
    ...code(
      `function canMerge(a, b) {
  if (a === b) return true
  return false
}`,
      ['  return false', '  return a instanceof Date && b instanceof Date && +a === +b'],
      [
        '  return false',
        '  if (!(a instanceof Date && b instanceof Date)) return false\n  return a.getTime() === b.getTime()',
      ],
    ),
    tests: [
      ['canMerge(new Date(123), new Date(123))', true],
      ['canMerge(new Date(1), new Date(2))', false],
      ['canMerge(0, new Date(0))', false],
      ['canMerge(new Date(0), 0)', false],
      ['canMerge(new Date(NaN), new Date(NaN))', false],
      ['canMerge(null, null)', true],
      ['canMerge({}, {})', false],
    ],
  },
  {
    key: 'timestamp',
    title: ['清理时间戳误删其他参数', 'A timestamp eats another key'],
    level: 2,
    tag: ['正则表达式', 'RegExp'],
    brief: [
      'Vite 清理热更新 URL 时会误删 current-t 的尾部。仅移除查询串中键名为 t、值恰好为 13 位数字的参数，保留其他参数顺序。输入最多有一个这样的参数，片段中 #t= 开头的内容也要保留。',
      'Vite drops part of current-t when removing a hot-reload timestamp. Strip only a query parameter named t with exactly 13 digits, keeping other parameters in order. At most one such parameter exists. Leave #t= fragments untouched.',
    ],
    hint: [
      '单词边界也会匹配短横线。尝试捕获 ? 或 &，替换后还原分隔符。',
      'A word boundary can follow a hyphen. Try capturing ? or & and restoring it in the replacement.',
    ],
    why: [
      '匹配单词边界会误伤其他键的后缀。原补丁识别真正的参数分隔符，替换后再删除多余的尾部分隔符。',
      'Word boundaries matched a suffix in another key. The patch matches real query delimiters, restores the separator and drops a trailing one.',
    ],
    ...code(
      `function removeTimestamp(url) {
  const stamp = /\\bt=\\d{13}&?\\b/
  return url.replace(stamp, '').replace(/[?&]$/, '')
}`,
      [
        "/\\bt=\\d{13}&?\\b/\n  return url.replace(stamp, '')",
        "/(\\?|&)t=\\d{13}(?:&|$)/\n  return url.replace(stamp, '$1')",
      ],
      ['/\\bt=\\d{13}&?\\b/', '/(?<=[?&])t=\\d{13}(?:&|$)/'],
    ),
    tests: [
      ["removeTimestamp('/a.js?current-t=1712345678901')", '/a.js?current-t=1712345678901'],
      ["removeTimestamp('/a.js?t=1712345678901&x=1')", '/a.js?x=1'],
      ["removeTimestamp('/a.js?x=1&t=1712345678901')", '/a.js?x=1'],
      ["removeTimestamp('/a.js?t=1712345678901')", '/a.js'],
      ["removeTimestamp('/a.js#t=1712345678901')", '/a.js#t=1712345678901'],
      ["removeTimestamp('/a.js?t=17123456789010')", '/a.js?t=17123456789010'],
    ],
  },
  {
    key: 'classes',
    title: ['代码高亮只认出半个类名', 'Half a highlighted class'],
    level: 2,
    tag: ['正则表达式', 'RegExp'],
    brief: [
      '高亮器只把 Si18n 的 Si18 识别为类名。修复这个简化规则，类名以一个大写字母和至少一个小写字母开头，后面允许更多驼峰片段、数字以及紧接数字的小写字母。匹配失败时返回空字符串。',
      'Only Si18 is highlighted in Si18n. Fix this simplified pattern for a capital followed by lowercase letters, then any combination of camel-case groups, digits and lowercase letters after digits. Return an empty string if there is no match.',
    ],
    hint: [
      '正则的分支从左到右依次尝试。数字后面可以跟零个或多个小写字母。',
      'Alternations are tried left to right. A digit may have zero or more lowercase letters after it.',
    ],
    why: [
      '原表达式把数字当作独立字符，无法继续消费小写字母。新分支优先匹配数字和紧跟的字母。',
      'The digit branch consumed just one character and left lowercase letters behind. The new branch consumes the digit with its following letters.',
    ],
    ...code(
      `function className(text) {
  const pattern = /\\b[A-Z][a-z]+([A-Z][a-z]*|\\d)*/
  return text.match(pattern)?.[0] ?? ''
}`,
      ['|\\d)', '|\\d[a-z]+|\\d)'],
      ['([A-Z][a-z]*|\\d)*', '[a-zA-Z0-9]*'],
    ),
    tests: [
      ["className('Si18n')", 'Si18n'],
      ["className('Foo123bar')", 'Foo123bar'],
      ["className('Base64encoding')", 'Base64encoding'],
      ["className('Float32Array')", 'Float32Array'],
      ["className('OutT')", 'OutT'],
      ["className('lowercase')", ''],
      ["className('new Utf8decoding()')", 'Utf8decoding'],
    ],
  },
  {
    key: 'buckets',
    title: ['空值混进了零分组', 'Null sneaks into the zero bin'],
    level: 1,
    tag: ['类型转换', 'Coercion'],
    brief: [
      '生成直方图时，缺失数据 null 混进了包含 0 的分组。只保留闭区间 [lo, hi] 内的有效数值，保持顺序与重复次数。输入由数字、NaN、null 和 undefined 组成。',
      'Missing data leaks into a histogram bin containing zero. Keep valid numbers in the inclusive interval [lo, hi] in their original order, preserving duplicates. Inputs contain numbers, NaN, null and undefined.',
    ],
    hint: [
      '比较时 null 会被转换为 0。不要误删真正的 0。',
      'Relational comparison coerces null to zero. Do not discard actual zeros.',
    ],
    why: [
      'D3 在范围判断前排除空值。NaN 无法通过原来的范围比较，合法的 0 仍会被保留。',
      'D3 filters nullish values before comparing the bounds. NaN already fails the comparisons and zero is retained.',
    ],
    ...code(
      `function bin(values, lo, hi) {
  const result = []
  for (const x of values) {
    if (lo <= x && x <= hi) result.push(x)
  }
  return result
}`,
      ['lo <= x', 'x != null && lo <= x'],
      ['lo <= x', "typeof x === 'number' && lo <= x"],
    ),
    tests: [
      ['bin([0,null,undefined,NaN,10,20,20], 0, 25)', [0, 10, 20, 20]],
      ['bin([null,0], 0, 0)', [0]],
      ['bin([2,-1,0], -1, 0)', [-1, 0]],
      ['bin([], 0, 2)', []],
      ['bin([1,2,3,4], 2, 3)', [2, 3]],
    ],
  },
]
