import { diffLines } from 'diff'

function changes(original: string, candidate: string) {
  const before = original.trimEnd() + '\n'
  const after = candidate.trimEnd() + '\n'
  // Bound diff work for heavily edited files. A full replacement still shows every line.
  return (
    diffLines(before, after, { maxEditLength: 500 }) ?? [
      { removed: true, added: false, value: before, count: before.split('\n').length - 1 },
      { removed: false, added: true, value: after, count: after.split('\n').length - 1 },
    ]
  )
}
export function edits(a: string, b: string) {
  const chunks = changes(a, b)
  return chunks.reduce(
    (counts, c) => {
      if (c.added) counts.add += c.count ?? 0
      if (c.removed) counts.remove += c.count ?? 0
      return counts
    },
    { add: 0, remove: 0 },
  )
}
export function Diff({ from, to, excerpt }: { from?: string; to?: string; excerpt?: string }) {
  const lines =
    excerpt?.split('\n') ??
    changes(from!, to!).flatMap((c) =>
      c.value
        .split('\n')
        .slice(0, -1)
        .map((line) => (c.added ? '+' : c.removed ? '-' : ' ') + line),
    )
  return (
    <pre className="diff-view">
      {lines.map((line, i) => (
        <span key={i} className={line[0] === '+' ? 'plus' : line[0] === '-' ? 'minus' : ''}>
          <i>{line[0]}</i>
          {line.slice(1) || ' '}
        </span>
      ))}
    </pre>
  )
}
