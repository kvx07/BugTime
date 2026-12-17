import { test, expect } from 'vitest'
import { initial, type Profile } from '../src/profile'
import { mergeProfile, conflicts } from '../src/profileSync'

const draft = { code: 'return true', seconds: 10, attempts: 1, hint: false, revealed: false }
const a: Profile = { ...initial, entries: { hours: { draft } } }
const b: Profile = {
  ...a,
  entries: { hours: { draft: { ...draft, code: 'return false' } }, scale: { saved: true } },
}
const timed: Profile = { ...a, entries: { hours: { draft: { ...draft, seconds: 15 } } } }

test('simultaneous bookmark and code edits do not discard unrelated records', () => {
  const incoming = { ...b, days: ['2026-12-17'], sprints: { '2026-12-16': { step: 0, answers: [1] } } }
  const local = {
    ...a,
    entries: { hours: { draft, saved: true } },
    days: ['2026-12-16'],
    lang: 'en' as const,
  }
  const result = mergeProfile(a, local, incoming)
  expect(result.entries.hours).toEqual({ saved: true, draft: b.entries.hours.draft })
  expect(result.entries.scale.saved).toBe(true)
  expect(result.days).toEqual(['2026-12-17', '2026-12-16'])
  expect(result.sprints).toEqual(incoming.sprints)
  expect(result.lang).toBe('en')
  expect(incoming.entries.hours.saved).toBeUndefined()
})

test('conflict notices are scoped to editable content of the active bug', () => {
  expect(conflicts('hours', a, timed, b)).toBe(true)
  expect(conflicts('hours', a, b, timed)).toBe(false)
  expect(conflicts('scale', a, a, b)).toBe(false)
  expect(conflicts('hours', a, b, b)).toBe(false)
  expect(conflicts('hours', b, b, initial)).toBe(true)
})

test('a delayed response cannot roll a sprint back to an earlier question', () => {
  const remote = { ...a, sprints: { '2026-12-17': { step: 2, answers: [1, 0] } } }
  const local = { ...a, sprints: { '2026-12-17': { step: 0, answers: [0] } } }
  expect(mergeProfile(a, local, remote).sprints).toEqual(remote.sprints)
})
