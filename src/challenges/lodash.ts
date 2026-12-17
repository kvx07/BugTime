import { code, type Exercise } from './model'

export const lodash: Exercise[] = [
  {
    key: 'xor',
    title: ['重复引用打乱了数组异或', 'XOR fails on repeated arrays'],
    level: 2,
    tag: ['引用比较', 'References'],
    brief: [
      'xor 只留下仅在一个参数位置中出现过的值，然后按首次出现顺序去重。若两个位置传入同一个数组对象，它们仍应分别计数。修复比较逻辑，同时保留单个数组内的重复值去重行为。',
      'Keep values found in only one argument position, deduplicated in first-seen order. Passing the same array twice still counts as two positions. Fix the comparison without breaking duplicates within one array.',
    ],
    hint: [
      '内层循环只需要跳过当前位置。相同的数组引用能区分两个参数位置吗？',
      'The inner loop should skip only the current position. Can reference equality distinguish two argument slots?',
    ],
    why: [
      '按引用跳过会把其他位置的同一数组也忽略。改为比较循环下标，就能正确移除重复引用里的每一个值。',
      'Comparing references skipped every occurrence of the same array. Comparing positions skips just the current one.',
    ],
    ...code(
      `function xor(...arrays) {
  const result = new Set()
  arrays.forEach((array, i) => {
    for (const value of array) {
      const repeated = arrays.some((other, j) =>
        other !== array && other.includes(value)
      )
      if (!repeated) result.add(value)
    }
  })
  return [...result]
}`,
      ['other !== array', 'i !== j'],
      [
        'arrays.some((other, j) =>\n        other !== array && other.includes(value)\n      )',
        'arrays.filter(xs => xs.includes(value)).length > 1',
      ],
    ),
    tests: [
      ['(a => xor(a, a, a))([1])', []],
      ['(a => xor(a, [3], a))([1,2])', [3]],
      ['xor([1,2], [2,3])', [1, 3]],
      ['xor([1,1], [2])', [1, 2]],
      ['xor([1,2], [2,3], [2,4])', [1, 3, 4]],
      ['xor()', []],
    ],
  },
  {
    key: 'omit',
    title: ['删除副本字段，原对象也变了', 'Omit mutates the original'],
    level: 2,
    tag: ['深拷贝', 'Deep copy'],
    brief: [
      'omit 从嵌套对象的副本中删除指定字段，但原对象也被修改。输入只有普通对象和原始值。修复 custom，让它在需要递归复制时返回 undefined，其他情况返回原值。根节点没有 key。',
      'Omitting a nested field in a copy also changes the source object. Inputs are plain objects and primitives. Fix custom to return undefined to request recursive cloning, or the original value otherwise. The root has no key.',
    ],
    hint: [
      '检查第一次调用 custom 时有没有 key。如果直接返回原对象，clone 就会提前退出。',
      'What is key on the first call? Returning the original object causes clone to stop immediately.',
    ],
    why: [
      '旧策略在根节点直接返回原对象，使整个递归复制短路。只按值的类型判断，根节点与子节点就都能正确复制。',
      'The root returned its original object and bypassed recursion. Testing only the value type lets both root and nested objects be cloned.',
    ],
    ...code(
      `function custom(value, key) {
  const plain = value !== null && typeof value === 'object'
  return key !== undefined && plain ? undefined : value
}

function clone(value, key) {
  const result = custom(value, key)
  if (result !== undefined || value === undefined) return result
  const copy = {}
  for (const k of Object.keys(value)) copy[k] = clone(value[k], k)
  return copy
}

function omit(obj, parent, field) {
  const copy = clone(obj)
  delete copy[parent][field]
  return copy
}`,
      ['key !== undefined && plain', 'plain'],
      ['return key !== undefined && plain ? undefined : value', 'if (!plain) return value'],
    ),
    tests: [
      ["(a => [omit(a,'a','b'), a])({a:{b:2}})", [{ a: {} }, { a: { b: 2 } }]],
      ["(a => omit(a,'u','id').u !== a.u)({u:{id:4}})", true],
      ["omit({a:{x:0,y:null},b:3}, 'a', 'x')", { a: { y: null }, b: 3 }],
      ["omit({a:{}},'a','none')", { a: {} }],
      ['custom(0)', 0],
      ['custom(null)', null],
    ],
  },
  {
    key: 'cells',
    title: ['空数组槽位里还有属性？', 'A path inside an empty slot'],
    level: 3,
    tag: ['稀疏数组', 'Sparse arrays'],
    brief: [
      '按 Lodash 约定，数组长度范围内的空槽也算存在。但继续访问空槽里的属性应返回 false。修复 has，使空槽回退只在路径末尾生效。路径均为非空字符串数组。',
      'By Lodash convention, an empty array slot inside the length counts as present. But a property inside that slot cannot exist. Limit the sparse-array fallback to the final path segment. Paths are nonempty arrays of strings.',
    ],
    hint: [
      '循环会在第一个不存在的键处停止。比较此时的下标与路径长度。',
      'The loop breaks on the first missing key. Compare its position with the end of the path.',
    ],
    why: [
      '只看最后访问的对象和键会忘记路径的剩余部分。原修复在路径没有走完时直接返回失败。',
      'Looking only at the current container and key loses the remaining path. The original patch stops if the missing key was not the final segment.',
    ],
    ...code(
      `function has(obj, path) {
  let i = 0
  for (; i < path.length; i++) {
    if (obj == null || !Object.hasOwn(obj, path[i])) break
    obj = obj[path[i]]
  }
  if (i === path.length) return true
  const key = path[i]
  return Array.isArray(obj) && /^(0|[1-9]\\d*)$/.test(key)
    && Number(key) < obj.length
}`,
      ['  const key', '  if (i + 1 !== path.length) return false\n  const key'],
      ['return Array.isArray(obj)', 'return i === path.length - 1 && Array.isArray(obj)'],
    ),
    tests: [
      ["has({a: Array(1)}, ['a', '0', 'b'])", false],
      ["has({a: Array(1)}, ['a', '0'])", true],
      ["has(Array(2), ['2'])", false],
      ["has([{b:0}], ['0','b'])", true],
      ["has({a:null}, ['a','b'])", false],
      ["has(Array(2), ['01'])", false],
      ["has(Array(2), ['1','x','y'])", false],
    ],
  },
  {
    key: 'cycles',
    title: ['循环引用的长度不一致', 'Cycles of different lengths'],
    level: 3,
    tag: ['递归', 'Recursion'],
    brief: [
      '比较嵌套数组时，一个三节点环和一个自环被错误判为相等。修复 equal，在两边都已经访问过时检查映射是否互相对应。ring(n) 构造 n 个数组组成的环。相同环长应相等，普通数组仍需逐项比较。',
      'A three-node cycle compares equal to a self-loop. When both sides were visited, verify their correspondence in equal. ring(n) builds a cycle of n arrays. Same-length rings should be equal and ordinary arrays still compare element by element.',
    ],
    hint: [
      'stack 同时保存了 a 到 b 和 b 到 a 的映射。只核对一个方向足够吗？',
      'The stack records both a to b and b to a. Is checking one direction sufficient?',
    ],
    why: [
      '短环更早重复，反向配对会被后续层覆盖。检查双向映射的一致性可以区分这两种环。',
      'A shorter cycle repeats early, allowing deeper calls to overwrite its reverse pairing. Checking both directions distinguishes those cycles.',
    ],
    ...code(
      `function equal(a, b, stack = new Map()) {
  if (a === b) return true
  if (!Array.isArray(a) || !Array.isArray(b)) return false
  if (a.length !== b.length) return false
  if (stack.has(a) && stack.has(b)) {
    return stack.get(a) === b
  }
  stack.set(a, b)
  stack.set(b, a)
  const ok = a.every((item, i) => equal(item, b[i], stack))
  stack.delete(a)
  stack.delete(b)
  return ok
}

function ring(n) {
  const nodes = Array.from({ length: n }, () => [])
  nodes.forEach((node, i) => node.push(nodes[(i + 1) % n]))
  return nodes[0]
}`,
      ['stack.get(a) === b', 'stack.get(a) === b && stack.get(b) === a'],
      [
        'stack.has(a) && stack.has(b)) {\n    return stack.get(a) === b',
        'stack.has(a) || stack.has(b)) {\n    return stack.get(b) === a && stack.get(a) === b',
      ],
    ),
    tests: [
      ['equal(ring(3), ring(1))', false],
      ['equal(ring(1), ring(3))', false],
      ['equal(ring(1), ring(1))', true],
      ['equal(ring(4), ring(4))', true],
      ['equal([[1],[2]], [[1],[3]])', false],
      ['equal([1,[]], [1,[]])', true],
      ['equal(ring(2), ring(4))', false],
    ],
  },
]
