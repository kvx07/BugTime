import { test, expect } from 'vitest'
import { localDate, initial, validateProfile } from '../src/profile'
import {
  newSprint,
  saveSprint,
  scoreOf,
  sprintDeck,
  sprintLimit,
  sprintLink,
  sprintRoute,
  sprintURL,
  validateSprints,
  type Sprints,
} from '../src/sprint'

test('daily rounds cover every patch once in any six consecutive days, including year boundaries', () => {
  for (const base of [new Date(2024, 1, 25), new Date(2026, 11, 16), new Date(2026, 11, 29)]) {
    const keys = new Set<string>()
    for (let i = 0; i < 6; i++) {
      const date = localDate(base)
      const deck = sprintDeck(date)
      expect(deck).toHaveLength(5)
      expect(new Set(deck.map((c) => c.task.source.name)).size).toBe(5)
      expect(new Set(deck.map((c) => c.order.indexOf(0))).size).toBe(3)
      for (const item of deck) {
        keys.add(item.task.key)
        expect([...item.order].sort()).toEqual([0, 1, 2])
      }
      base.setDate(base.getDate() + 1)
    }
    expect(keys.size).toBe(30)
  }
})

test('shared rounds reproduce the same five projects and choices', () => {
  for (let i = 0; i < 200; i++) {
    const seed = 'r' + i.toString(16).padStart(8, '0')
    const deck = sprintDeck(seed)
    expect(new Set(deck.map((c) => c.task.source.name)).size).toBe(5)
    expect(deck[0].task.level).toBe(1)
    expect(deck.at(-1)?.task.level).toBe(3)
    const shared = sprintRoute(sprintLink(seed, i % 6))!
    expect(sprintDeck(shared.seed)).toEqual(deck)
    expect(shared.rival).toBe(i % 6)
  }
})

test('invite links strip page parameters and keep file paths private', () => {
  const url = 'https://example.org/sub/game/?from=banner#/sprint/2026-12-17?score=4'
  expect(sprintURL('r1234abcd', 0, url)).toBe('https://example.org/sub/game/#/sprint/r1234abcd?score=0')
  expect(sprintURL('2026-12-17', undefined, url)).toBe(
    'https://example.org/sub/game/#/sprint/2026-12-17',
  )
  expect(sprintURL('2026-12-17', 3, 'file:///Downloads/BugTime.html')).toBe('')
  for (const suffix of [
    '',
    '2026-02-29',
    'r123',
    'x12345678',
    'r1234abcd?score=6',
    'r1234abcd?score=2&anything=1',
  ]) {
    expect(sprintRoute('#/sprint/' + suffix)).toBeUndefined()
  }
  expect(sprintRoute('#/sprint')).toEqual({ seed: localDate() })
})

test('progress backups preserve sprint picks separately from coding wins', () => {
  const round = { step: 5, answers: [0, 1, 2, 0, 0] }
  let history: Sprints = {}
  for (let i = 0; i <= sprintLimit; i++)
    history = saveSprint(history, 'r' + i.toString(16).padStart(8, '0'), round)
  expect(history.r00000000).toBeUndefined()
  expect(Object.keys(history)).toHaveLength(sprintLimit)
  expect(scoreOf(round)).toBe(3)
  expect(scoreOf(newSprint)).toBe(0)
  const updated = saveSprint(history, 'r00000001', { step: 1, answers: [0, 1] })
  expect(Object.keys(updated).at(-1)).toBe('r00000001')
  const player = validateProfile(JSON.parse(JSON.stringify({ ...initial, sprints: updated })))
  expect(player.sprints).toEqual(updated)
  expect(player.entries).toEqual({})
  expect(player.days).toEqual([])
  expect(validateProfile({ ...initial }).sprints).toBeUndefined()
})

test.each([
  { step: 0, answers: [0, 0] },
  { step: 5, answers: [1] },
  { step: -1, answers: [] },
  { step: 1, answers: [-1] },
  { step: 5, answers: [0, 0, 0, 0, 0, 0] },
])('corrupt sprint progress is rejected', (bad) => {
  expect(() => validateSprints({ '2026-01-01': bad })).toThrow()
})
