import { test, expect } from 'vitest'
import { initial, validateProfile, type Draft } from '../src/profile'
import { checkpoint, keepRecent, validateHistory } from '../src/runHistory'

const draft: Draft = { code: 'function fix(){}', seconds: 17, attempts: 3, hint: false, revealed: false }
const report = {
  passed: 1,
  rows: [
    { ok: true, actual: '1', logs: [] },
    { ok: false, actual: '"incorrect"', logs: ['temporary console message'] },
    { ok: false, actual: 'false', logs: [] },
  ],
}
const snapshot = checkpoint(draft, report, 1234)

test('snapshots persist the code and outcome without recorded outputs or console logs', () => {
  expect(snapshot).toEqual({
    time: 1234,
    code: draft.code,
    attempt: 3,
    seconds: 17,
    passed: 1,
    firstFail: 1,
    practice: false,
  })
  const profile = { ...initial, entries: { hours: { runs: [snapshot], draft } } }
  expect(validateProfile(JSON.parse(JSON.stringify(profile))).entries.hours.runs).toEqual([snapshot])
  const old = { ...initial, entries: { hours: { draft } } }
  expect(validateProfile(old).entries.hours.runs).toBeUndefined()
})

test('history bounds keep the newest runs by count and total code size', () => {
  const lots = Array.from({ length: 12 }, (_, i) => ({ ...snapshot, attempt: i + 1 }))
  const recent = keepRecent(lots)
  expect(recent.map((r) => r.attempt)).toEqual([5, 6, 7, 8, 9, 10, 11, 12])
  expect(keepRecent(lots.map((r) => ({ ...r, code: ' '.repeat(20000) }))).map((r) => r.attempt)).toEqual(
    [12],
  )
  expect(lots.length).toBe(12)
})

test.each([
  ['TIMEOUT', 'timeout'],
  ['SyntaxError: unexpected token', 'syntax'],
  ['WORKER', 'execution'],
])('record %s and retain practice status', (error, expected) => {
  const failed = checkpoint({ ...draft, revealed: true }, { rows: [], passed: 0, error })
  expect(failed.error).toBe(expected)
  expect(failed.practice).toBe(true)
  expect(validateHistory([failed], 6)).toEqual([failed])
})

test.each([
  { time: -1 },
  { seconds: null },
  { code: ' '.repeat(20001) },
  { attempt: 0 },
  { passed: 7 },
  { firstFail: 6 },
  { practice: 'yes' },
  { error: 'unrecognized' },
])('reject corrupt imported checkpoints', (update) => {
  expect(() => validateHistory([{ ...snapshot, ...update }], 6)).toThrow()
})
