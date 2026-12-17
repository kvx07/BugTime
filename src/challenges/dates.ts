import { code, type Exercise } from './model'

export const dates: Exercise[] = [
  {
    key: 'hours',
    title: ['加一个月，小时数却变了', 'Adding a month changes the hour'],
    level: 1,
    tag: ['时区转换', 'Time zones'],
    brief: [
      '用户约好每月当地时间 06:31 开会。在固定时区 UTC+10 下，日期加一个月后，会议却跳到了前一天的 20:31。修复 addMonths，让它返回当地时间，保留时分秒，遇到短月则落在月末。参数 offset 是小时数。',
      'A meeting starts at 06:31 local time every month. At UTC+10, adding a month moves it to 20:31 the previous day. Make addMonths return local wall time, preserving the clock and clamping short months to their last day. The offset is in hours.',
    ],
    hint: [
      '把 month.setUTCMonth 后的结果打印出来。内部日期用 UTC 字段存放当地时间，最后一步还需要转换成绝对时间吗？',
      'Log month after setUTCMonth. The internal date stores wall time in UTC fields. Does the last step need to convert it to an absolute instant?',
    ],
    why: [
      '原实现用 toDate() 取出绝对时间，后续又按当地时间解读，时差被多算了一次。维护者改为直接取内部的 $d。本题用 month 模拟这个字段。',
      'Calling toDate() converted wall time to an instant which the next step read as wall time again. The maintainer used the internal $d directly. Here month represents that field.',
    ],
    ...code(
      `function addMonths(local, amount, offset) {
  const month = new Date(local + 'Z')
  const day = month.getUTCDate()

  month.setUTCMonth(month.getUTCMonth() + amount + 1, 0)
  month.setUTCDate(Math.min(day, month.getUTCDate()))

  const utc = new Date(month.getTime() - offset * 3600000)
  return utc.toISOString().slice(0, 19)
}`,
      ['  const utc = new Date(month.getTime() - offset * 3600000)\n  return utc.', '  return month.'],
      [
        '  const utc = new Date(month.getTime() - offset * 3600000)\n  return utc.toISOString().slice(0, 19)',
        "  return month.toISOString().split('.')[0]",
      ],
    ),
    tests: [
      ["addMonths('2000-01-30T06:31:00', 1, 10)", '2000-02-29T06:31:00'],
      ["addMonths('2000-01-30T06:31:00', 1, -8)", '2000-02-29T06:31:00'],
      ["addMonths('2025-01-31T22:07:56', 1, 0)", '2025-02-28T22:07:56'],
      ["addMonths('2024-01-30T06:31:00', -2, 10)", '2023-11-30T06:31:00'],
      ["addMonths('2024-02-29T23:59:59', 12, 5.5)", '2025-02-28T23:59:59'],
      ["addMonths('2019-05-16T00:00:00', 0, -7)", '2019-05-16T00:00:00'],
    ],
  },
  {
    key: 'duration',
    title: ['一分钟变成了一个月', 'A minute becomes a month'],
    level: 1,
    tag: ['日期格式', 'Formatting'],
    brief: [
      '序列化 ISO 8601 时长时，1 分钟被写成了 P1M，也就是 1 个月。日期部分之后，若有时、分、秒，必须先写 T。修复 duration，保留零时长的 P0D 表示。',
      'One minute is serialized as P1M, which means one month in ISO 8601. Hours, minutes and seconds need a T before the time part. Fix duration and keep P0D for zero.',
    ],
    hint: [
      '月份和分钟使用相同的后缀，但在这里的变量名只有大小写之差。',
      'Months and minutes share an output suffix. Their variable names differ only in case.',
    ],
    why: [
      '决定是否写 T 的条件误用了月份 M。改成分钟 m 之后，P1M 和 PT1M 就不再混淆。',
      'The T guard looked at months (M) instead of minutes (m). Switching the guard distinguishes P1M from PT1M.',
    ],
    ...code(
      `function duration(months, hours, minutes, seconds) {
  const M = months ? months + 'M' : ''
  const H = hours ? hours + 'H' : ''
  const m = minutes ? minutes + 'M' : ''
  const S = seconds ? seconds + 'S' : ''
  const T = (H || M || S) ? 'T' : ''
  const result = 'P' + M + T + H + m + S
  return result === 'P' ? 'P0D' : result
}`,
      ['H || M || S', 'H || m || S'],
      ['(H || M || S)', '(H + m + S)'],
    ),
    tests: [
      ['duration(0, 0, 1, 0)', 'PT1M'],
      ['duration(1, 0, 0, 0)', 'P1M'],
      ['duration(1, 0, 2, 0)', 'P1MT2M'],
      ['duration(0, 0, 0, 0)', 'P0D'],
      ['duration(0, 3, 0, 0)', 'PT3H'],
      ['duration(0, 0, 0, 45)', 'PT45S'],
    ],
  },
  {
    key: 'foreign',
    title: ['同一个库，两个构造函数', 'Two copies, two constructors'],
    level: 2,
    tag: ['实例判断', 'Instances'],
    brief: [
      '应用同时加载两份 Day.js。来自另一份的实例无法通过当前的 instanceof 判断。约定每份实现都用 $isDayjsObject 标记实例。给本地实例添加标记，并让 isDayjs 同时支持原有实例与外部标记，返回布尔值。',
      'Two copies of Day.js have different constructors. Both agree to set $isDayjsObject on instances. Add the marker locally and make isDayjs accept both existing instances and marked foreign objects. Always return a boolean.',
    ],
    hint: [
      '先判断本地原型，再安全读取标记。注意 null 不能直接访问属性。',
      'Keep the prototype check, then safely read the marker. Remember null has no properties.',
    ],
    why: [
      'instanceof 依赖构造函数身份。共享标记可以跨越模块副本；原型检查则保留对旧实例的支持。',
      'instanceof depends on constructor identity. A shared marker works across copies while the prototype check keeps older instances working.',
    ],
    ...code(
      `class Dayjs {
  constructor(date) {
    this.date = date
  }
}

function isDayjs(value) {
  return value instanceof Dayjs
}`,
      [
        'this.date = date\n  }\n}\n\nfunction isDayjs(value) {\n  return value instanceof Dayjs',
        'this.date = date\n    this.$isDayjsObject = true\n  }\n}\n\nfunction isDayjs(value) {\n  return value instanceof Dayjs || !!(value && value.$isDayjsObject)',
      ],
      [
        'class Dayjs {\n  constructor(date) {\n    this.date = date\n  }\n}\n\nfunction isDayjs(value) {\n  return value instanceof Dayjs',
        'class Dayjs {\n  $isDayjsObject = true\n  constructor(date) {\n    this.date = date\n  }\n}\n\nfunction isDayjs(value) {\n  return value instanceof Dayjs || Boolean(value?.$isDayjsObject)',
      ],
    ),
    tests: [
      ['isDayjs({ $isDayjsObject: true })', true],
      ['new Dayjs(0).$isDayjsObject', true],
      ['isDayjs(Object.create(Dayjs.prototype))', true],
      ['isDayjs(null)', false],
      ['isDayjs(new Date())', false],
      ['isDayjs({ $isDayjsObject: false })', false],
      ['isDayjs(undefined)', false],
    ],
  },
  {
    key: 'calendar',
    title: ['二月为什么会跳到三月？', 'February rolls into March'],
    level: 1,
    tag: ['默认值', 'Defaults'],
    brief: [
      '今天是 31 日，只输入年份和月份时，解析器沿用 31 日，让二月溢出到三月。修复 dayOfMonth：指定了年或月却省略日时取 1，年和月都省略才沿用今天。有明确日期时原样返回。本题月份从 1 开始。',
      'On the 31st, parsing just a year and month borrows today’s day and can roll February into March. Use day 1 if year or month was provided. Borrow today only when both are absent. Preserve explicit days. Months are one-based.',
    ],
    hint: [
      '检查 year 和 month 是否都为空，再决定默认日。',
      'Check whether both year and month are missing before choosing the default.',
    ],
    why: [
      '不完整的日期有两种场景。指定年月时应从月初开始，只有时间时才应使用今天。',
      'A partially specified calendar date starts at the first day. A time with no calendar fields belongs to today.',
    ],
    ...code(
      `function dayOfMonth({ year, month, day }, today) {
  const d = day || today
  return d
}`,
      ['day || today', 'day || ((!year && !month) ? today : 1)'],
      ['day || today', 'day ?? (year || month ? 1 : today)'],
    ),
    tests: [
      ['dayOfMonth({ year: 2019, month: 2 }, 31)', 1],
      ['dayOfMonth({ month: 4 }, 15)', 1],
      ['dayOfMonth({ year: 2024 }, 25)', 1],
      ['dayOfMonth({}, 25)', 25],
      ['dayOfMonth({ year: 2020, day: 9 }, 15)', 9],
    ],
  },
  {
    key: 'objectDate',
    title: ['从零开始的月份', 'Months start from zero'],
    level: 3,
    tag: ['日期解析', 'Date parsing'],
    brief: [
      '按对象构造日期时，月份从 0 开始，传入 1 应得到二月。返回 [年, 月索引, 日]。缺年用今年；给年或日但缺月时用一月；给年或月且缺日时取 1，全空返回今天。today 也是这个格式。',
      'Object dates use zero-based months, so 1 means February. Return [year, monthIndex, day]. Use this year if missing. A year or day without a month implies January. Default to day 1 when year or month is present, and return today if all fields are absent.',
    ],
    hint: [
      '0 是合法的月份。用显式的缺失判断，并分别考虑只指定日期和只指定年份的情形。',
      'Zero is a valid month. Test for missing values explicitly and handle day-only and year-only inputs separately.',
    ],
    why: [
      '把零基月份再减一导致偏移。修复同时根据哪些字段缺失来使用当前日期，避免固定退回 1970 年。',
      'Subtracting one from an already zero-based month shifted the result. The fix also derives defaults from the provided fields instead of always using 1970.',
    ],
    ...code(
      `function parts({ year, month, day }, today) {
  const y = year || 1970
  const m = month - 1 || 0
  const d = day || 1
  return [y, m, d]
}`,
      [
        'year || 1970\n  const m = month - 1 || 0\n  const d = day || 1',
        'year || today[0]\n  const m = month >= 0 ? month : (year || day ? 0 : today[1])\n  const d = day || (!year && !(month >= 0) ? today[2] : 1)',
      ],
      [
        '  const y = year || 1970\n  const m = month - 1 || 0\n  const d = day || 1\n  return [y, m, d]',
        '  return [\n    year ?? today[0],\n    month ?? (year || day ? 0 : today[1]),\n    day ?? (year == null && month == null ? today[2] : 1)\n  ]',
      ],
    ),
    tests: [
      ['parts({ year: 2010, month: 1 }, [2024, 9, 27])', [2010, 1, 1]],
      ['parts({ month: 0 }, [2024, 9, 27])', [2024, 0, 1]],
      ['parts({}, [2024, 9, 27])', [2024, 9, 27]],
      ['parts({ year: 2000 }, [2024, 9, 27])', [2000, 0, 1]],
      ['parts({ day: 8 }, [2024, 9, 27])', [2024, 0, 8]],
      ['parts({ month: 11, day: 25 }, [2025, 4, 3])', [2025, 11, 25]],
      ['parts({ year: 2020, day: 8 }, [2025, 4, 3])', [2020, 0, 8]],
    ],
  },
]
