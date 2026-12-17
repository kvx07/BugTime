import { localDate } from './date'
import { validateSprints, type Sprints } from './sprint'
import type { Lang } from './challenges/model'
import { challenges } from './challenges'
import { validateHistory, type Checkpoint } from './runHistory'

export type Draft = {
  code: string
  seconds: number
  attempts: number
  hint: boolean
  revealed: boolean
}
export type Win = Draft & { finished: string }
export type Entry = {
  runs?: Checkpoint[]
  saved?: boolean
  draft?: Draft
  win?: Win
  best?: number
}
export interface Profile {
  lang: Lang
  dark: boolean
  name: string
  avatar: number
  entries: Record<string, Entry>
  days: string[]
  sprints?: Sprints
}
export const initial: Profile = {
  lang: 'zh',
  dark: false,
  name: 'Player 01',
  avatar: 0,
  entries: {},
  days: [],
}
export const storageKey = 'bugtime:player:1'
export function languageFor(locale: string): Lang {
  return /^zh(?:-|$)/i.test(locale) ? 'zh' : 'en'
}
export function readProfile(): Profile {
  try {
    const json = localStorage.getItem(storageKey)
    if (json) return validateProfile(JSON.parse(json))
  } catch {
    /* Storage may be disabled in private browsing. */
  }
  return { ...initial, lang: languageFor(globalThis.navigator?.language || 'zh') }
}

export function validateProfile(raw: unknown): Profile {
  const error = () => {
    throw new Error('Invalid BugTime profile')
  }
  const p = raw as Profile
  if (
    !p ||
    !['zh', 'en'].includes(p.lang) ||
    typeof p.dark !== 'boolean' ||
    typeof p.name !== 'string' ||
    !p.name.trim() ||
    p.name.length > 24 ||
    ![0, 1, 2, 3].includes(p.avatar) ||
    !Array.isArray(p.days) ||
    !p.days.every((d) => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d)) ||
    !p.entries ||
    typeof p.entries !== 'object' ||
    Array.isArray(p.entries)
  )
    return error()
  const entries: Profile['entries'] = {}
  const count = (v: number) => Number.isSafeInteger(v) && v >= 0
  for (const { key, tests } of challenges) {
    const e = p.entries[key]
    if (e === undefined) continue
    if (!e || typeof e !== 'object' || Array.isArray(e)) return error()
    for (const d of [e.win, e.draft]) {
      if (
        d !== undefined &&
        (!d ||
          typeof d.code !== 'string' ||
          d.code.length > 20000 ||
          !count(d.seconds) ||
          !count(d.attempts) ||
          typeof d.hint !== 'boolean' ||
          typeof d.revealed !== 'boolean')
      )
        return error()
    }
    if (e.win && (typeof e.win.finished !== 'string' || !Number.isFinite(Date.parse(e.win.finished))))
      return error()
    if (e.best !== undefined && !count(e.best)) return error()
    entries[key] = {
      saved: !!e.saved,
      draft: e.draft,
      win: e.win,
      best: e.best,
      ...(e.runs !== undefined && { runs: validateHistory(e.runs, tests.length) }),
    }
  }
  return {
    name: p.name,
    avatar: p.avatar,
    lang: p.lang,
    dark: p.dark,
    days: [...new Set(p.days)],
    ...(p.sprints !== undefined && { sprints: validateSprints(p.sprints) }),
    entries,
  }
}

export { localDate }
export function streak(days: string[], today = new Date()) {
  const d = new Date(today)
  const set = new Set(days)
  if (!set.has(localDate(d))) d.setDate(d.getDate() - 1)
  let n = 0
  while (set.has(localDate(d))) {
    n++
    d.setDate(d.getDate() - 1)
  }
  return n
}

export function recordWin(p: Profile, key: string, win: Win): Profile {
  const entry = p.entries[key] ?? {}
  const day = localDate(new Date(win.finished))
  const days = win.revealed || p.days.includes(day) ? p.days : [...p.days, day]
  const best = win.revealed ? entry.best : Math.min(entry.best ?? Infinity, win.seconds)
  const savedWin = win.revealed && entry.win && !entry.win.revealed ? entry.win : win
  return {
    ...p,
    days,
    entries: { ...p.entries, [key]: { ...entry, best, win: savedWin, draft: undefined } },
  }
}

export const clock = (secs: number) =>
  [Math.floor(secs / 60), secs % 60].map((n) => String(n).padStart(2, '0')).join(':')
export const statusOf = (e?: Entry) =>
  e?.win && !e.win.revealed ? 'solved' : e?.draft ? 'active' : e?.win ? 'practice' : 'new'
export const iconColors = ['#7757f5', '#f17b42', '#15ad83', '#3883f7']
