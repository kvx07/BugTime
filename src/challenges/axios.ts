import { code, type Exercise } from './model'

export const axios: Exercise[] = [
  {
    key: 'gzip',
    title: ['大写 GZIP 无法解压', 'GZIP in capitals fails'],
    level: 1,
    tag: ['HTTP', 'HTTP'],
    brief: [
      '部分服务器用大写 GZIP 声明响应内容编码。decoder 应忽略编码值的大小写，返回对应解压器名称。缺少该响应头或遇到未知编码时返回 null。响应头的键已经统一为小写。',
      'Some servers send GZIP in uppercase. Match encoding values without regard to letter case and return the decoder name. A missing or unknown encoding should return null. Header keys are already lowercase.',
    ],
    hint: [
      '把值转为小写再进入 switch，并考虑响应头可能不存在。',
      'Normalize before the switch and account for an absent field.',
    ],
    why: [
      'HTTP 内容编码的值不区分大小写。原补丁为缺失值提供空串，再统一转为小写。',
      'HTTP content codings are case-insensitive. The patch defaults to an empty string before lowercasing.',
    ],
    ...code(
      `function decoder(headers) {
  switch (headers['content-encoding']) {
    case 'gzip':
    case 'x-gzip':
      return 'gunzip'
    case 'deflate':
      return 'inflate'
    case 'br':
      return 'brotli'
    default:
      return null
  }
}`,
      ["headers['content-encoding']", "(headers['content-encoding'] || '').toLowerCase()"],
      ["headers['content-encoding']", "headers['content-encoding']?.toLowerCase()"],
    ),
    tests: [
      ["decoder({'content-encoding':'GZIP'})", 'gunzip'],
      ["decoder({'content-encoding':'x-Gzip'})", 'gunzip'],
      ["decoder({'content-encoding':'gzip'})", 'gunzip'],
      ["decoder({'content-encoding':'Deflate'})", 'inflate'],
      ["decoder({'content-encoding':'BR'})", 'brotli'],
      ['decoder({})', null],
      ["decoder({'content-encoding':'zip'})", null],
    ],
  },
  {
    key: 'forms',
    title: ['表单里的布尔值没有转成文本', 'Booleans in form data'],
    level: 1,
    tag: ['序列化', 'Serialization'],
    brief: [
      '表单适配器要求布尔值以字符串 "true" 或 "false" 传递。让 convert 做好转换，继续把 null 转为空串、日期转为 ISO 字符串，并保留数字和已有的文本。',
      'The form adapter needs booleans as the strings "true" and "false". Convert them while keeping null as an empty string, dates as ISO strings, and numbers and existing strings unchanged.',
    ],
    hint: ['不能只用 if (value)，否则会漏掉 false。', 'A simple truthiness check will miss false.'],
    why: [
      '不同 FormData 实现的自动转换行为不同。先按布尔类型显式转换，能让下游拿到一致的值。',
      'FormData implementations do not all coerce values alike. Converting booleans explicitly makes the adapter consistent.',
    ],
    ...code(
      `function convert(value) {
  if (value === null) return ''
  if (value instanceof Date) return value.toISOString()
  return value
}`,
      [
        '  return value\n',
        "  if (typeof value === 'boolean') return value.toString()\n  return value\n",
      ],
      ['  return value\n', "  return typeof value === 'boolean' ? String(value) : value\n"],
    ),
    tests: [
      ['convert(false)', 'false'],
      ['convert(true)', 'true'],
      ['convert(null)', ''],
      ['convert(0)', 0],
      ['convert(new Date(0))', '1970-01-01T00:00:00.000Z'],
      ["convert('ok')", 'ok'],
    ],
  },
  {
    key: 'files',
    title: ['多文件上传触发类型错误', 'Multiple uploads throw'],
    level: 2,
    tag: ['短路求值', 'Short-circuit'],
    brief: [
      '上传多份文件时，FileList 没有 forEach。这里用 kind 标记模拟 FileList。对 FileList 或键名以 [] 结尾的类数组，先转成数组再取出全部元素。普通数组保持可用，其他值用单元素数组包装。',
      'FileList does not have forEach. In this exercise kind marks a simulated FileList. Convert FileList and array-like values with a [] key suffix to arrays before iterating. Leave regular arrays working and wrap other values in a single-element array.',
    ],
    hint: [
      '当 isFileList 为 true 时，后面的赋值会执行吗？检查 && 和 || 的优先级。',
      'Does the assignment execute if isFileList is true? Check the precedence of && and ||.',
    ],
    why: [
      '|| 提前短路，FileList 跳过了数组转换。把两种需要转换的条件括在一起，保证都会执行赋值。',
      'The OR expression short-circuited before assignment. Grouping the two conditions ensures both paths convert the value.',
    ],
    ...code(
      `function entries(key, value) {
  let arr = value
  const isFileList = value?.kind === 'FileList'
  if (Array.isArray(value) ||
      (isFileList || key.endsWith('[]') && (arr = Array.from(value)))) {
    const output = []
    arr.forEach(file => output.push(file))
    return output
  }
  return [value]
}`,
      ["isFileList || key.endsWith('[]')", "(isFileList || key.endsWith('[]'))"],
      [
        "  if (Array.isArray(value) ||\n      (isFileList || key.endsWith('[]') && (arr = Array.from(value)))) {\n    const output = []\n    arr.forEach(file => output.push(file))\n    return output\n  }",
        "  if (isFileList || key.endsWith('[]') || Array.isArray(arr)) {\n    return Array.from(arr)\n  }",
      ],
    ),
    tests: [
      ["entries('files', {kind:'FileList',0:'a',1:'b',length:2})", ['a', 'b']],
      ["entries('file', {kind:'FileList',length:0})", []],
      ["entries('files[]',{0:'x',length:1})", ['x']],
      ["entries('ids',[1,2])", [1, 2]],
      ["entries('id', 42)", [42]],
      ["entries('title','ab')", ['ab']],
    ],
  },
  {
    key: 'serialize',
    title: ['URL 序列化回调被忽略', 'A lost URL serializer'],
    level: 2,
    tag: ['函数参数', 'Functions'],
    brief: [
      'buildURL 支持直接传入序列化函数，也可以传 {serialize: fn}。前者当前被忽略。让两种调用形式行为一致，并保留原有默认拼接规则。题目只处理无需转义的简单参数。',
      'buildURL accepts a serializer function or an object {serialize: fn}. The function form is ignored. Support both and keep the default joining behavior. Inputs use simple parameters that need no escaping.',
    ],
    hint: [
      '在读取 options.serialize 之前，先把函数形式包装成统一的对象形状。',
      'Before reading options.serialize, normalize a function to the same object shape.',
    ],
    why: [
      '旧逻辑只读取对象属性。原补丁把直接传入的函数包装为带有 serialize 的对象，使后续代码只需处理一种接口。',
      'The old code only read a property. Wrapping the function as an object with serialize gave the remaining code a single interface.',
    ],
    ...code(
      `function buildURL(url, params, options) {
  const fn = options?.serialize
  const query = fn
    ? fn(params)
    : Object.entries(params).map(pair => pair.join('=')).join('&')
  if (!query) return url
  return url + (url.includes('?') ? '&' : '?') + query
}`,
      [
        '  const fn',
        "  if (typeof options === 'function') options = { serialize: options }\n  const fn",
      ],
      ['options?.serialize', "typeof options === 'function' ? options : options?.serialize"],
    ),
    tests: [
      ["buildURL('/a', {n:1}, p => 'x=' + p.n)", '/a?x=1'],
      ["buildURL('/a', {q:2}, {serialize:p => 'z=' + p.q})", '/a?z=2'],
      ["buildURL('/a?s=1', {x:4}, () => 't=3')", '/a?s=1&t=3'],
      ["buildURL('/a', {q:1}, () => '')", '/a'],
      ["buildURL('/a', {a:1,b:2})", '/a?a=1&b=2'],
    ],
  },
]
