import { test, expect } from 'vitest'
import {
  initial,
  localDate,
  recordWin,
  streak,
  statusOf,
  validateProfile,
  type Win,
} from '../src/profile'
import { daily, challenges } from '../src/challenges'

const at = new Date(2026, 11, 17, 23, 30)
const win: Win = {
  code: '',
  seconds: 22,
  hint: false,
  attempts: 2,
  revealed: false,
  finished: at.toISOString(),
}

test('calendar rotation follows local midnight, including before epoch', () => {
  expect(daily(at).number).toBe('001')
  expect(daily(new Date(2026, 11, 16)).number).toBe(challenges.at(-1)!.number)
  expect(
    new Set(Array.from({ length: challenges.length }, (_, n) => daily(new Date(2027, 0, n + 1)))),
  ).toHaveLength(challenges.length)
})
test('streak survives until midnight following a missed day', () => {
  const days = ['2026-12-14', '2026-12-15', '2026-12-16']
  expect(streak(days, at)).toBe(3)
  expect(streak([...days, localDate(at)], at)).toBe(4)
  expect(streak(days, new Date(2026, 11, 18))).toBe(0)
})
test('practice never displaces an independent win or sets a record', () => {
  const practice = { ...win, revealed: true, seconds: 1 }
  const p1 = recordWin(initial, 'hours', practice)
  expect(p1.days).toEqual([])
  expect(statusOf(p1.entries.hours)).toBe('practice')
  const p2 = recordWin(p1, 'hours', win)
  const p3 = recordWin(p2, 'hours', practice)
  expect(p3.entries.hours.best).toBe(22)
  expect(p3.entries.hours.win?.revealed).toBe(false)
  expect(p3.days).toEqual(['2026-12-17'])
  expect(recordWin(p3, 'hours', { ...win, seconds: 45 }).entries.hours.best).toBe(22)
})
test('profile can round-trip while invalid input is rejected', () => {
  const p = recordWin(initial, 'hours', win)
  expect(validateProfile(JSON.parse(JSON.stringify(p))).entries.hours.win).toEqual(win)
  expect(() => validateProfile({})).toThrow()
  expect(() => validateProfile({ ...p, entries: { hours: { draft: [] } } })).toThrow()
  expect(() => validateProfile({ ...p, entries: { hours: { win: { ...win, seconds: -3 } } } })).toThrow()
})
