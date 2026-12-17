import { code, type Exercise } from './model'

export const vue: Exercise[] = [
  {
    key: 'gradient',
    title: ['多行渐变背景被截断', 'A gradient cut in half'],
    level: 2,
    tag: ['正则表达式', 'RegExp'],
    brief: [
      '多行书写的 CSS 渐变色只剩第一行。这里每次解析一条声明，请保留第一个冒号之后的完整内容，包括换行和后续冒号，只去掉属性名和值两端的空白。没有值时返回 null。',
      'A CSS gradient written on several lines loses its second line. Parse one declaration at a time. Keep all text after the first colon, including line breaks and further colons. Trim the outer whitespace of each part. Return null for a missing value.',
    ],
    hint: [
      'JavaScript 正则里的点默认不会匹配换行符。试着让捕获组覆盖整段值。',
      'In JavaScript a dot skips line terminators by default. The capture group needs to span the entire value.',
    ],
    why: [
      '原补丁用 [^] 替换点，匹配包括换行在内的任意字符。捕获组让 split 仍然保留分隔符之后的值。',
      'The patch replaced the dot with [^] to include line terminators. The capturing group keeps the value in the split result.',
    ],
    ...code(
      `function declaration(css) {
  const separator = /:(.+)/
  const [key, value] = css.split(separator)
  if (!value?.trim()) return null
  return [key.trim(), value.trim()]
}`,
      ['/:(.+)/', '/:([^]+)/'],
      ['/:(.+)/', '/:(.+)/s'],
    ),
    tests: [
      [
        "declaration('background:linear-gradient(white,\\n blue)')",
        ['background', 'linear-gradient(white,\n blue)'],
      ],
      ["declaration(' color : \\n red ')", ['color', 'red']],
      ["declaration('image:url(https://example.org)')", ['image', 'url(https://example.org)']],
      ["declaration('display: block ')", ['display', 'block']],
      ["declaration('opacity:')", null],
      ["declaration('font')", null],
    ],
  },
  {
    key: 'number',
    title: ['布尔值被偷偷转成了数字', 'When true becomes 1'],
    level: 1,
    tag: ['类型转换', 'Coercion'],
    brief: [
      '组件传入 true，却收到了数字 1。只对字符串尝试 Number 转换。能转换的字符串要变成数字，其余情况保持原值。空字符串按 Number 规则转为 0。',
      'A component passed true but got 1. Try Number conversion only for strings. Return the numeric result when possible, otherwise keep the original input. An empty string should become zero.',
    ],
    hint: [
      'Number 也能转换 null 和布尔值，先检查参数类型。',
      'Number also accepts null and booleans. Check the input type first.',
    ],
    why: [
      '转换函数支持的输入比组件契约更宽。原修复先判断是否为字符串，其他值走原样返回分支。',
      'Number accepts more inputs than the component contract allowed. A string check keeps other values unchanged.',
    ],
    ...code(
      `function toNumber(value) {
  const n = Number(value)
  return Number.isNaN(n) ? value : n
}`,
      ['Number(value)\n  return', "typeof value === 'string' ? Number(value) : NaN\n  return"],
      ['  const n', "  if (typeof value !== 'string') return value\n  const n"],
    ),
    tests: [
      ['toNumber(true)', true],
      ['toNumber(null)', null],
      ['toNumber([12])', [12]],
      ["toNumber('0012')", 12],
      ["toNumber('12px')", '12px'],
      ["toNumber('')", 0],
      ["toNumber('1e3')", 1000],
    ],
  },
  {
    key: 'index',
    title: ['NaN 居然也是数组索引', 'NaN counts as an index'],
    level: 1,
    tag: ['边界条件', 'Edge cases'],
    brief: [
      '给数组写入名为 NaN 的属性时错误触发了长度更新。只接受表示非负十进制整数的字符串，不能带符号、小数或额外的前导零。输入数字范围在安全整数内。',
      'Writing a property named NaN triggers an array length update. Only accept strings representing nonnegative decimal integers. Reject signs, decimals and redundant leading zeros. Numeric inputs stay within the safe integer range.',
    ],
    hint: [
      '当 parseInt 解析失败时，把结果转成字符串会得到什么？',
      'What string do you get when parseInt fails?',
    ],
    why: [
      '解析失败得到 NaN，转成字符串后刚好与原始键名相等。补丁在解析之前排除了这个键。',
      'A failed parse produces NaN which stringifies back to the original key. The patch rejects that key before parsing.',
    ],
    ...code(
      `function isIntegerKey(key) {
  return typeof key === 'string' &&
    key[0] !== '-' &&
    String(parseInt(key, 10)) === key
}`,
      ["key[0] !== '-'", "key !== 'NaN' &&\n    key[0] !== '-'"],
      ["key[0] !== '-' &&\n    String(parseInt(key, 10)) === key", '/^(0|[1-9][0-9]*)$/.test(key)'],
    ),
    tests: [
      ["isIntegerKey('NaN')", false],
      ["isIntegerKey('0')", true],
      ["isIntegerKey('42')", true],
      ["isIntegerKey('-1')", false],
      ["isIntegerKey('03')", false],
      ["isIntegerKey('1.0')", false],
      ['isIntegerKey(42)', false],
    ],
  },
  {
    key: 'vendor',
    title: ['浏览器前缀丢了短横线', 'A missing CSS prefix dash'],
    level: 2,
    tag: ['字符串处理', 'Strings'],
    brief: [
      '把 JS 样式键转换成 CSS 属性时，WebkitLineClamp 被写成 webkit-line-clamp。转换后以 webkit-、moz- 或 ms- 开头的属性需补上开头的短横线。保留已有短横线和以 -- 开头的变量名。',
      'WebkitLineClamp is serialized as webkit-line-clamp. After converting to kebab case, prefix properties starting with webkit-, moz- or ms- with a dash. Preserve existing dashes and all custom properties starting with --.',
    ],
    hint: [
      '先把驼峰名称标准化，再针对特定的开头做一次替换。',
      'Normalize the camel case first, then match only the start of the normalized key.',
    ],
    why: [
      '驼峰转换只会拆开单词间的边界，无法添加最前面的连字符。维护者单独处理了三种厂商前缀。',
      'Hyphenation only separates words. It cannot add an initial dash. The fix handles the three vendor prefixes separately.',
    ],
    ...code(
      `function cssKey(key) {
  if (key.startsWith('--')) return key
  const name = key.replace(/\\B([A-Z])/g, '-$1').toLowerCase()
  return name
}`,
      ['return name', "return /^(?:webkit|moz|ms)-/.test(name) ? '-' + name : name"],
      ['return name', "return name.replace(/^(webkit|moz|ms)-/, '-$1-')"],
    ),
    tests: [
      ["cssKey('WebkitLineClamp')", '-webkit-line-clamp'],
      ["cssKey('msTransform')", '-ms-transform'],
      ["cssKey('MozAppearance')", '-moz-appearance'],
      ["cssKey('webkitBoxOrient')", '-webkit-box-orient'],
      ["cssKey('--themeColor')", '--themeColor'],
      ["cssKey('fontSize')", 'font-size'],
      ["cssKey('-webkit-transition')", '-webkit-transition'],
      ["cssKey('smsText')", 'sms-text'],
    ],
  },
  {
    key: 'collections',
    title: ['两个不同的 Map 却相等', 'Different Maps compare equal'],
    level: 3,
    tag: ['集合比较', 'Collections'],
    brief: [
      'Object.keys 无法读到 Map 和 Set 的内容。补全 looseEqual，要求同类集合大小一致、忽略顺序并一对一匹配。Map 的键和值都要用已有的递归宽松比较。输入无环，包含集合、数组、原始值。',
      'Object.keys cannot see entries of Maps or Sets. Match collections of the same type and size, ignoring order and consuming each match once. Use the existing recursive loose comparison for both keys and values. Inputs are acyclic collections, arrays and primitives.',
    ],
    hint: [
      '可将两边都转为数组。每匹配一项就从候选数组中移除，避免 1 与 "1" 都匹配同一个元素。',
      'Convert each side to an array. Remove each matched candidate so 1 and "1" cannot both match the same item.',
    ],
    why: [
      '集合的条目保存在内部槽位。维护者按条目匹配，用标记数组防止候选元素被重复使用。Map 迭代时输出的键值对可以递归比较。',
      'Collection entries are held in internal slots. The patch compares iterated items and marks used candidates. Map entries are key-value pairs the existing array logic can compare.',
    ],
    ...code(
      `function looseEqual(a, b) {
  if (a === b) return true
  if (a == null || b == null) return false
  if (Array.isArray(a) || Array.isArray(b)) {
    return Array.isArray(a) && Array.isArray(b) &&
      a.length === b.length &&
      a.every((x, i) => looseEqual(x, b[i]))
  }
  if (typeof a === 'object' && typeof b === 'object') {
    const keys = Object.keys(a)
    return keys.length === Object.keys(b).length &&
      keys.every(k => looseEqual(a[k], b[k]))
  }
  return String(a) === String(b)
}`,
      [
        '  if (typeof a',
        `  if (a instanceof Map || b instanceof Map ||
      a instanceof Set || b instanceof Set) {
    if (a.constructor !== b.constructor || a.size !== b.size) return false
    const items = [...b]
    const used = new Set()
    return [...a].every(x => {
      const i = items.findIndex((y, j) => !used.has(j) && looseEqual(x, y))
      if (i < 0) return false
      used.add(i)
      return true
    })
  }
  if (typeof a`,
      ],
      [
        '  if (typeof a',
        `  if ((a instanceof Set) !== (b instanceof Set) ||
      (a instanceof Map) !== (b instanceof Map)) return false
  if (a instanceof Set || a instanceof Map) {
    const pool = [...b]
    for (const item of a) {
      const k = pool.findIndex(other => looseEqual(item, other))
      if (k === -1) return false
      pool.splice(k, 1)
    }
    return pool.length === 0
  }
  if (typeof a`,
      ],
    ),
    tests: [
      ['looseEqual(new Map([[1,2]]), new Map([[1,3]]))', false],
      ["looseEqual(new Set([1,'1']), new Set([1,2]))", false],
      ["looseEqual(new Map([[1,2],[3,4]]), new Map([[3,'4'],['1',2]]))", true],
      ['looseEqual(new Set(), new Map())', false],
      ['looseEqual(new Set([1,2]), new Set([2,1]))', true],
      ['looseEqual(new Set([1]), new Set([1,2]))', false],
      ['looseEqual(new Set([[1]]), new Set([[2]]))', false],
      ["looseEqual([1,2], ['1',2])", true],
    ],
  },
]
