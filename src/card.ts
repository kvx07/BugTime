import type { Challenge } from './challenges/model'
import type { Win } from './profile'
import { clock } from './profile'
import type { Local } from './challenges/model'

export function renderCard(
  c: CanvasRenderingContext2D,
  city: CanvasImageSource | null,
  task: Challenge,
  win: Win,
  p: { name: string; lang: string },
) {
  const t = (...pair: Local) => pair[p.lang === 'zh' ? 0 : 1]
  const title = t(...task.title)
  const label = win.revealed ? t('完成练习', 'Practice complete') : t('修复成功', 'Bug fixed')
  const dark = '#1c1054'
  c.fillStyle = dark
  c.fillRect(0, 0, 1200, 630)
  if (city) c.drawImage(city, -40, 0, 1240, 420)
  const grad = c.createLinearGradient(0, 0, 1200, 0)
  grad.addColorStop(0, dark)
  grad.addColorStop(0.42, '#1c1054f2')
  grad.addColorStop(0.67, '#1c105400')
  c.fillStyle = grad
  c.fillRect(0, 0, 1200, 420)
  c.textBaseline = 'middle'
  const write = (
    txt: string,
    x: number,
    y: number,
    sz: number,
    color: string,
    face = 'Space, Arial, "Noto Sans CJK SC", "PingFang SC", "Microsoft YaHei", "Noto Sans CJK JP", sans-serif',
    weight = 700,
    max = 1080,
  ) => {
    c.fillStyle = color
    c.font = weight + ' ' + sz + 'px ' + face
    c.fillText(txt, x, y, max)
  }
  write('BugTime', 68, 74, 44, 'white')
  write(
    '#' + task.number + '    /    ' + task.source.name,
    68,
    157,
    27,
    '#d1c6ff',
    'Jet, "DejaVu Sans Mono", monospace',
    500,
  )
  write(title, 66, 234, 51, 'white', undefined, 700, 670)
  write(label + '    ✓', 68, 331, 34, '#adff71')
  c.fillStyle = '#181039'
  c.fillRect(0, 420, 1200, 210)
  const columns = [
    [p.name, t('挑战者', 'Player')],
    [clock(win.seconds), t('用时', 'Time')],
    [String(win.attempts), t('运行次数', 'Runs')],
    [task.tests.length + '/' + task.tests.length, t('测试通过', 'Tests passed')],
  ]
  columns.forEach(([val, txt], i) => {
    const x = [70, 443, 711, 961][i]
    write(txt, x, 484, 24, '#bcb4dc', undefined, 500)
    write(
      val,
      x,
      551,
      40,
      '#ffffff',
      i ? 'Jet, "DejaVu Sans Mono", monospace' : undefined,
      700,
      i ? 200 : 315,
    )
  })
}

export function badgeUrl(solved: number, total: number) {
  const svg = `<svg width="166" height="28" viewBox="0 0 166 28" role="img" aria-label="BugTime ${solved}/${total}" xmlns="http://www.w3.org/2000/svg">
  <rect width="166" height="28" rx="5" fill="#261c52"/>
  <path fill="#7246f7" d="M96 0h65q5 0 5 5v18q0 5-5 5H96z"/>
  <g transform="translate(8 6)" shape-rendering="crispEdges">
    <path fill="#acfc70" d="M3 0h2v2h2v2h4V2h2V0h2v2h-2v2h2v2h1v2h2v4h-2v-2h-1v2h-2v2h-2v-2H7v2H5v-2H3v-2H2v2H0V8h2V6h1V4h2V2H3zM3 14h2v2H2v-1h1zm10 0h2v1h1v1h-3z"/>
    <path fill="#221644" d="M5 6h2v3H5zm6 0h2v3h-2z"/>
  </g>
  <g fill="#fff" text-anchor="middle" font-family="Verdana,Arial,sans-serif" font-size="13" font-weight="bold">
    <text x="60" y="19">BugTime</text><text x="131" y="19">${solved} / ${total}</text>
  </g>
</svg>`
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)
}
export function renderSprintCard(
  c: CanvasRenderingContext2D,
  city: CanvasImageSource | null,
  seed: string,
  answers: number[],
  labels: string[],
  lang: string,
) {
  const zh = lang === 'zh'
  const sans = 'Space, Arial, "Noto Sans CJK SC", "PingFang SC", "Microsoft YaHei", sans-serif'
  c.fillStyle = '#201359'
  c.fillRect(0, 0, 1200, 630)
  if (city) c.drawImage(city, -98, -8, 1320, 440)
  const tint = c.createLinearGradient(0, 0, 1120, 0)
  tint.addColorStop(0, '#1c1054')
  tint.addColorStop(0.39, '#1c1054f8')
  tint.addColorStop(0.75, '#1c105400')
  c.fillStyle = tint
  c.fillRect(0, 0, 1200, 432)
  c.textBaseline = 'middle'
  const write = (value: string, x: number, y: number, size: number, color: string, limit = 1050) => {
    c.font = '700 ' + size + 'px ' + sans
    c.fillStyle = color
    c.fillText(value, x, y, limit)
  }
  write('BugTime', 62, 74, 48, '#fff')
  write(zh ? '补丁速答' : 'Patch Sprint', 308, 74, 34, '#c6b9ff')
  write(seed[0] === 'r' ? '#' + seed.slice(1).toUpperCase() : seed, 64, 158, 30, '#ffdc75')
  const score = answers.filter((n) => n === 0).length
  write(String(score), 56, 263, 152, '#acfc70')
  write('/ 5', 168, 275, 78, 'white')
  write(zh ? '你能修好几个？' : 'How many can you fix?', 65, 372, 38, '#fff', 605)
  c.fillStyle = '#16102f'
  c.fillRect(0, 432, 1200, 198)
  labels.forEach((name, index) => {
    const x = 64 + index * 220
    const ok = answers[index] === 0
    const shade = ok ? '#acfc70' : '#ff8b9a'
    c.fillStyle = ok ? '#2c4532' : '#502c46'
    c.fillRect(x, 477, 188, 48)
    write((ok ? '✓' : '×') + '   0' + (index + 1), x + 52, 501, 27, shade)
    write(name, x, 570, 28, '#fff', 200)
  })
}
