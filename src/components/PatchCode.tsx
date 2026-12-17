import { useMemo, useState, type ReactNode } from 'react'
import { javascriptLanguage } from '@codemirror/lang-javascript'
import { classHighlighter, highlightTree } from '@lezer/highlight'
import { ChevronsDownUp, ChevronsUpDown } from 'lucide-react'
import { usePlayer } from '../context'
import { puzzles } from '../challenges/patches'
import type { Challenge } from '../challenges/model'

// Render tokens as React text nodes, splitting lines before adding the missing fragment.
function tokens(source: string, answer?: string) {
  const ranges: { from: number; to: number; classes: string }[] = []
  highlightTree(javascriptLanguage.parser.parse(source), classHighlighter, (from, to, classes) =>
    ranges.push({ from, to, classes }),
  )
  let offset = 0
  return source.split('\n').map((line) => {
    const end = offset + line.length
    const children: ReactNode[] = []
    let pos = offset
    function add(from: number, to: number, classes?: string) {
      const [before, after] = source.slice(from, to).split('__PATCH__')
      if (before)
        children.push(
          <span key={from} className={classes}>
            {before}
          </span>,
        )
      if (after !== undefined) {
        children.push(<mark key="gap">{answer ?? '???'}</mark>)
        if (after)
          children.push(
            <span key="rest" className={classes}>
              {after}
            </span>,
          )
      }
    }
    for (const { from, to, classes } of ranges) {
      if (to <= offset || from >= end) continue
      const left = Math.max(offset, from)
      if (left > pos) add(pos, left)
      const right = Math.min(end, to)
      add(left, right, classes)
      pos = right
    }
    if (pos < end) add(pos, end)
    offset = end + 1
    return { children, blank: line.includes('__PATCH__') }
  })
}

export default function PatchCode({ task, revealed }: { task: Challenge; revealed: boolean }) {
  const { t } = usePlayer()
  const [all, expand] = useState(false)
  const lines = useMemo(
    () =>
      tokens(
        task.fix.replace(puzzles[task.key].options[0], '__PATCH__'),
        revealed ? puzzles[task.key].options[0] : undefined,
      ),
    [task, revealed],
  )
  const at = lines.findIndex((line) => line.blank)
  const count = 7
  const start = all ? 0 : Math.max(0, Math.min(at - 3, lines.length - count))
  const end = all ? lines.length : Math.min(lines.length, start + count)
  return (
    <div
      className={revealed ? 'patch-code filled' : 'patch-code'}
      role="group"
      aria-label={revealed ? t('修复后的代码', 'Fixed code') : t('待补全的代码', 'Incomplete code')}
    >
      <div className="patch-file">
        <span className="js-icon">JS</span>solution.js
        {lines.length > count && (
          <button type="button" onClick={() => expand(!all)} aria-expanded={all}>
            {all ? <ChevronsDownUp size={15} /> : <ChevronsUpDown size={15} />}
            {all ? t('收起', 'Collapse') : t('全部代码', 'Full code')}
          </button>
        )}
      </div>
      <pre>
        {lines.slice(start, end).map(({ children, blank }, i) => (
          <span key={start + i} className={blank ? 'patch-line gap' : 'patch-line'}>
            <i aria-hidden>{start + i + 1}</i>
            <code>{children.length ? children : ' '}</code>
          </span>
        ))}
      </pre>
    </div>
  )
}
