import { readFileSync, writeFileSync, readdirSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { join } from 'node:path'

const filename = 'public/NOTICES.txt'
const marker = '===== BugTime & bundled dependency licenses ====='
const upstream = readFileSync(filename, 'utf8').split(marker)[0].trimEnd()
const dirs = execFileSync('npm', ['ls', '--omit=dev', '--parseable', '--all'], { encoding: 'utf8' })
  .trim()
  .split(/\r?\n/)
  .slice(1)
  .sort()
const texts = new Map()
for (const dir of dirs) {
  const { name, version } = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8'))
  const file = readdirSync(dir).find((f) => /^licen[cs]e(\..*)?$/i.test(f))
  if (!file) throw new Error('Missing license for ' + name)
  const text = readFileSync(join(dir, file), 'utf8').trim()
  texts.set(text, [...(texts.get(text) ?? []), name + '@' + version])
}
const entries = [...texts].map(([text, names]) => '--- ' + names.join(' · ') + ' ---\n\n' + text)
writeFileSync(
  filename,
  [upstream, marker, readFileSync('LICENSE', 'utf8').trim(), ...entries].join('\n\n') + '\n',
)
