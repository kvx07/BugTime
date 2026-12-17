import { describe, expect, test } from 'vitest'
import { judge, loadEngine } from '../src/engine/sandbox'
import { challenges, exercises } from '../src/challenges'
import upstream from '../src/challenges/upstream.json'
const vm = await loadEngine()

test('source references and challenge keys match one-to-one', () => {
  expect(challenges).toHaveLength(upstream.length)
  expect(new Set(exercises.map((x) => x.key)).size).toBe(exercises.length)
  expect(new Set(upstream.map((x) => x.key)).size).toBe(exercises.length)
})

describe.each(challenges)('$number $key', (c) => {
  test('has a source, tests, and bilingual teaching material', () => {
    expect(c.source.sha).toMatch(/^[a-f0-9]{40}$/)
    expect(c.source.excerpt).toMatch(/^\+/m)
    expect(c.tests.length).toBeGreaterThanOrEqual(5)
    for (const text of [c.title, c.tag, c.brief, c.why, c.hint]) expect(text.every(Boolean)).toBe(true)
  })
  test('first test reproduces the original bug', () => {
    const baseline = judge(vm, c.starter, c.tests)
    expect(baseline.error).toBeUndefined()
    expect(baseline.rows[0].ok).toBe(false)
    expect(baseline.passed).toBeGreaterThan(0)
  })
  test.each(['fix', 'ai'] as const)('all cases pass on %s', (key) => {
    const r = judge(vm, c[key], c.tests)
    expect(r.error).toBeUndefined()
    expect(r.rows.filter((x) => !x.ok)).toEqual([])
    expect(r.passed).toBe(c.tests.length)
  })
})
