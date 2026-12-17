import type { Draft } from './profile'
import type { Report } from './engine/sandbox'

// Keep history small enough to coexist with full drafts, bests and the offline game.
export const historyLimit = 8
export const historyCharacters = 32000
export interface Checkpoint {
  code: string
  seconds: number
  attempt: number
  passed: number
  firstFail: number
  error?: 'syntax' | 'timeout' | 'execution'
  time: number
  practice: boolean
}

export function checkpoint(draft: Draft, report: Report, time = Date.now()): Checkpoint {
  const error = report.error
  return {
    code: draft.code,
    seconds: draft.seconds,
    attempt: draft.attempts,
    passed: report.passed,
    firstFail: report.rows.findIndex((r) => !r.ok),
    ...(error
      ? {
          error: /SyntaxError/.test(error)
            ? 'syntax'
            : /TIMEOUT|interrupted/.test(error)
              ? 'timeout'
              : 'execution',
        }
      : {}),
    time,
    practice: draft.revealed,
  }
}

export function keepRecent(runs: Checkpoint[]) {
  let count = 0
  let start = runs.length
  while (start > 0 && start > runs.length - historyLimit) {
    count += runs[start - 1].code.length
    if (count > historyCharacters) break
    start--
  }
  return runs.slice(start)
}

export function validateHistory(value: unknown, total: number): Checkpoint[] {
  const invalid = () => {
    throw new Error('Invalid BugTime history')
  }
  if (!Array.isArray(value) || value.length > historyLimit) return invalid()
  const count = (n: number) => Number.isSafeInteger(n) && n >= 0
  const runs = value.map((v: Checkpoint) => {
    if (
      !v ||
      typeof v.code !== 'string' ||
      v.code.length > 20000 ||
      !count(v.time) ||
      v.time > 8640000000000000 ||
      !count(v.attempt) ||
      v.attempt < 1 ||
      !count(v.seconds) ||
      typeof v.practice !== 'boolean' ||
      !count(v.passed) ||
      v.passed > total ||
      !Number.isInteger(v.firstFail) ||
      v.firstFail < -1 ||
      v.firstFail >= total ||
      (v.error !== undefined &&
        (!['syntax', 'timeout', 'execution'].includes(v.error) || v.passed !== 0)) ||
      (v.passed === total || v.error !== undefined) !== (v.firstFail === -1)
    )
      return invalid()
    const { code, time, attempt, seconds, practice, passed, firstFail, error } = v
    return { code, time, attempt, seconds, practice, passed, firstFail, ...(error && { error }) }
  })
  return keepRecent(runs)
}
