import { expect, test } from 'vitest'
import { challenges } from '../src/challenges'
import { puzzles, patchSource } from '../src/challenges/patches'
import { loadEngine, judge } from '../src/engine/sandbox'

const vm = await loadEngine()

test('every challenge has exactly one sprint puzzle', () => {
  expect(Object.keys(puzzles).sort()).toEqual(challenges.map((task) => task.key).sort())
})

test.each(challenges)('$number $key has one passing patch and two runnable near misses', (task) => {
  const { options, prompt } = puzzles[task.key]
  expect(new Set(options).size).toBe(3)
  expect(prompt.every(Boolean)).toBe(true)
  expect(patchSource(task, 0)).toBe(task.fix)
  options.forEach((piece, i) => {
    const report = judge(vm, patchSource(task, i), task.tests)
    expect(report.error, piece).toBeUndefined()
    expect(
      report.rows.filter((r) => r.error),
      piece,
    ).toEqual([])
    expect(report.passed, piece).toBeGreaterThan(0)
    expect(report.passed === task.tests.length, piece).toBe(i === 0)
  })
})
