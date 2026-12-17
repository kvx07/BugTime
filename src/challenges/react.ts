import { code, type Exercise } from './model'

export const react: Exercise[] = [
  {
    key: 'scale',
    title: ['缩放比例多了一个 px', 'A stray px on scale'],
    level: 1,
    tag: ['样式处理', 'CSS'],
    brief: [
      '一个按钮设置 scale: 1.5 后没有放大。React 把这个值变成了浏览器无法识别的 1.5px。把 scale 加入无单位属性，保留宽度、透明度、自定义变量和字符串的处理方式。',
      'A button with scale: 1.5 stays the same size because React emits an invalid 1.5px. Make scale unitless. Keep width, opacity, custom properties and strings working.',
    ],
    hint: ['看一下 opacity 是怎么免去 px 的。', 'Look at the mechanism that keeps opacity unitless.'],
    why: [
      'scale 表示比例。把它加入无单位 CSS 属性表后，已有的样式序列化逻辑就能正确处理它。',
      'Scale is a ratio. Adding it to the unitless CSS properties lets the existing serializer handle it correctly.',
    ],
    ...code(
      `const unitless = {
  opacity: true,
  zIndex: true
}

function styleValue(name, value) {
  if (typeof value === 'number' && value !== 0 &&
      !name.startsWith('--') && !unitless[name]) {
    return value + 'px'
  }
  return String(value)
}`,
      ['  opacity:', '  scale: true,\n  opacity:'],
      ['!unitless[name]', "name !== 'scale' && !unitless[name]"],
    ),
    tests: [
      ["styleValue('scale', 1.5)", '1.5'],
      ["styleValue('scale', 2)", '2'],
      ["styleValue('opacity', 0.5)", '0.5'],
      ["styleValue('width', 12)", '12px'],
      ["styleValue('height', 0)", '0'],
      ["styleValue('--custom', 9)", '9'],
      ["styleValue('scale', '50%')", '50%'],
    ],
  },
  {
    key: 'paths',
    title: ['分支过多，Hooks 规则误报', 'Too many paths for Hooks'],
    level: 3,
    tag: ['数值精度', 'Precision'],
    brief: [
      'Hooks 检查器统计执行路径时漏掉了一条。每轮分支使现有路径扩大为原来的 factor 倍，最后再加 extra 条直达路径。输入都是非负安全整数，总数可能很大。请精确计算并返回十进制字符串。',
      'The Hooks rule loses one execution path. Each factor multiplies the current number of paths. Finally add extra direct paths. Inputs are non-negative safe integers, but the result can be huge. Return its exact decimal string.',
    ],
    hint: [
      '在超过 2 的 53 次方之前就切换到整数运算。乘法和加法必须使用同一数值类型。',
      'Switch to exact integer math before reaching 2 to the 53rd power. Use the same type for multiplication and addition.',
    ],
    why: [
      'Number 只能精确表示有限范围的连续整数。原补丁把路径数改成了 BigInt，避免不同求值顺序下的舍入差异。',
      'Number cannot represent every integer above the safe range. The original patch counted paths with BigInt to avoid order-dependent rounding.',
    ],
    ...code(
      `function countPaths(factors, extra) {
  let paths = 1
  for (const factor of factors) {
    paths *= factor
  }
  return String(paths + extra)
}`,
      [
        '1\n  for (const factor of factors) {\n    paths *= factor\n  }\n  return String(paths + extra)',
        '1n\n  for (const factor of factors) {\n    paths *= BigInt(factor)\n  }\n  return String(paths + BigInt(extra))',
      ],
      [
        '  let paths = 1\n  for (const factor of factors) {\n    paths *= factor\n  }\n  return String(paths + extra)',
        '  const n = factors.reduce((v, k) => v * BigInt(k), 1n)\n  return (n + BigInt(extra)).toString()',
      ],
    ),
    tests: [
      ['countPaths(Array(53).fill(2), 1)', '9007199254740993'],
      ['countPaths([2, 3, 4], 5)', '29'],
      ['countPaths([], 8)', '9'],
      ['countPaths([2, 0, 5], 0)', '0'],
      ['countPaths(Array(70).fill(3), 7)', (3n ** 70n + 7n).toString()],
    ],
  },
  {
    key: 'snapshot',
    title: ['缓存快照重复触发警告', 'A false cache warning'],
    level: 2,
    tag: ['相等判断', 'Equality'],
    brief: [
      '连续两次读取外部状态，两个 NaN 会被误报为不同的快照。请修复 shouldWarn，让它只在快照变化时返回 true。正零与负零视为不同值，对象按引用判断。',
      'Two consecutive NaN snapshots trigger a false warning. Make shouldWarn return true only when the snapshot changes. Distinguish signed zeros. Compare objects by reference.',
    ],
    hint: [
      '试试比较 Object.is 和严格相等运算符对特殊数值的处理。',
      'Compare Object.is with strict equality on special numbers.',
    ],
    why: [
      'React 在判断状态变化时遵循 Object.is 的语义，诊断快照缓存也要使用同一套规则。',
      'React uses Object.is semantics for updates. The snapshot cache diagnostic must use the same rule.',
    ],
    ...code(
      `function shouldWarn(first, second) {
  const getSnapshot = () => second
  return first !== getSnapshot()
}`,
      ['first !== getSnapshot()', '!Object.is(first, getSnapshot())'],
      [
        'return first !== getSnapshot()',
        'const next = getSnapshot()\n  if (first === next) return first === 0 && 1 / first !== 1 / next\n  return !(Number.isNaN(first) && Number.isNaN(next))',
      ],
    ),
    tests: [
      ['shouldWarn(NaN, NaN)', false],
      ['shouldWarn(0, -0)', true],
      ['shouldWarn({}, {})', true],
      ['(a => shouldWarn(a, a))({})', false],
      ['shouldWarn(undefined, null)', true],
      ['shouldWarn(2, 2)', false],
    ],
  },
  {
    key: 'children',
    title: ['消失的下拉菜单文案', 'The missing option label'],
    level: 2,
    tag: ['字符串转换', 'Coercion'],
    brief: [
      '下拉菜单里通过翻译组件传来的文案不见了。children 已经过校验和扁平化，其中可能有实现了 toString 的文案对象。把所有非空子项按顺序拼接，忽略 null 和 undefined，保留数字 0。',
      'Translated option labels disappear. The children have already been validated and flattened. Some label objects implement toString. Concatenate non-nullish values in order, keeping 0 and skipping null and undefined.',
    ],
    hint: [
      '加法运算符可以把提供了 toString 的对象拼到字符串后面。哪一层筛选让它们丢失了？',
      'Concatenation already converts these objects into strings. Which check discards them?',
    ],
    why: [
      '上游已经验证了子项，重复限制为字符串与数字会过滤掉合法翻译对象。原修复保留空值检查并直接拼接。',
      'The earlier validation already handled unsupported children. An extra type restriction discarded valid translation objects. The patch kept the null check and concatenated the rest.',
    ],
    ...code(
      `function optionText(children) {
  let text = ''
  for (const child of children) {
    if (child == null) continue
    if (typeof child === 'string' || typeof child === 'number') {
      text += child
    }
  }
  return text
}`,
      [
        "if (typeof child === 'string' || typeof child === 'number') {\n      text += child\n    }",
        'text += child',
      ],
      [
        "  let text = ''\n  for (const child of children) {\n    if (child == null) continue\n    if (typeof child === 'string' || typeof child === 'number') {\n      text += child\n    }\n  }\n  return text",
        "  return children.join('')",
      ],
    ),
    tests: [
      [`optionText(['1', {toString: () => 'hello'}, 2, null])`, '1hello2'],
      [`optionText([{toString: () => '春'}])`, '春'],
      ["optionText([undefined, null, 0, 'abc'])", '0abc'],
      ['optionText([])', ''],
      ['optionText([1, 2, 3])', '123'],
    ],
  },
]
