import type metadata from './upstream.json'

export type Lang = 'zh' | 'en'
export type Local = [zh: string, en: string]
export type Level = 1 | 2 | 3
export type Value = null | number | boolean | string | Value[] | { [key: string]: Value }
export type Check = [expression: string, expected: Value]

export interface Exercise {
  key: string
  title: Local
  level: Level
  tag: Local
  brief: Local
  hint: Local
  why: Local
  starter: string
  fix: string
  ai: string
  tests: Check[]
}

export interface Challenge extends Exercise {
  number: string
  minutes: number
  source: (typeof metadata)[number]
}

type Patch = [before: string, after: string]

/** Only store the lines that differ between the three versions. */
export function code(starter: string, fix: Patch, ai: Patch) {
  function apply([before, after]: Patch) {
    if (starter.split(before).length !== 2) throw Error('Expected exactly one match for ' + before)
    return starter.replace(before, () => after)
  }
  return { starter, fix: apply(fix), ai: apply(ai) }
}
