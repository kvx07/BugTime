import { challenges } from './challenges'
import type { Challenge } from './challenges/model'
import { localDate } from './date'

export const sprintLength = 5
export const sprintLimit = 90
export type SprintState = { step: number; answers: number[] }
export type Sprints = Record<string, SprintState>
export const newSprint: SprintState = { step: 0, answers: [] }
export type SprintRoute = { seed: string; rival?: number }

// Stable exercise numbers and fixed deck rules keep shared links reproducible.
// Each six-day rotation visits all 30 tasks, with five different projects per set.
const rotation = [
  [2, 1, 3, 9, 18],
  [5, 28, 15, 4, 16],
  [8, 13, 6, 23, 7],
  [17, 10, 11, 19, 29],
  [25, 22, 21, 26, 24],
  [14, 20, 27, 12, 30],
]

function validSeed(value: string) {
  if (/^r[0-9a-f]{8}$/.test(value)) return true
  if (!/^\d{4}-\d\d-\d\d$/.test(value)) return false
  const d = new Date(value + 'T00:00:00Z')
  return Number.isFinite(d.getTime()) && d.toISOString().slice(0, 10) === value
}

export function sprintRoute(hash: string): SprintRoute | undefined {
  if (hash === '#/sprint') return { seed: localDate() }
  const parts = /^#\/sprint\/([^?]+)(?:\?score=([0-5]))?$/.exec(hash)
  if (!parts || !validSeed(parts[1])) return
  return { seed: parts[1], ...(parts[2] !== undefined && { rival: Number(parts[2]) }) }
}

export const sprintLink = (seed: string, score?: number) =>
  '#/sprint/' + seed + (score === undefined ? '' : '?score=' + score)

export function sprintURL(seed: string, score?: number, href = location.href) {
  const page = new URL(href)
  if (!['http:', 'https:'].includes(page.protocol)) return ''
  page.search = ''
  page.hash = sprintLink(seed, score)
  return page.href
}

export const newSeed = () =>
  'r' + crypto.getRandomValues(new Uint32Array(1))[0].toString(16).padStart(8, '0')

function randomizer(seed: string) {
  let v = 2166136261
  for (const ch of seed) v = Math.imul(v ^ ch.charCodeAt(0), 16777619)
  return (max: number) => {
    v = (Math.imul(v, 1664525) + 1013904223) >>> 0
    return Math.floor((v / 4294967296) * max)
  }
}

function shuffled<T>(items: T[], random: (max: number) => number) {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = random(i + 1)
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

export function sprintDeck(seed: string): { task: Challenge; order: number[] }[] {
  const rng = randomizer(seed)
  let tasks: Challenge[]
  if (seed.startsWith('r')) {
    const all = shuffled(rotation.flat(), rng).map((n) => challenges[n - 1])
    tasks = []
    for (const level of [1, 3, 2, 2, 0]) {
      const item = all.find(
        (c) =>
          (!level || c.level === level) && tasks.every((other) => other.source.name !== c.source.name),
      )
      if (!item) throw new Error('Missing project in sprint')
      tasks.push(item)
    }
    tasks.sort((a, b) => a.level - b.level)
  } else {
    const day = (Date.parse(seed + 'T00:00:00Z') - Date.UTC(2026, 11, 17)) / 86400000
    tasks = rotation[((day % rotation.length) + rotation.length) % rotation.length].map(
      (n) => challenges[n - 1],
    )
  }
  const slots = shuffled([0, 1, 2, rng(3), rng(3)], rng)
  return tasks.map((task, i) => {
    const order = shuffled([1, 2], rng)
    order.splice(slots[i], 0, 0)
    return { task, order }
  })
}

export function scoreOf(round: SprintState) {
  return round.answers.filter((answer) => answer === 0).length
}

export function saveSprint(rounds: Sprints | undefined, seed: string, state: SprintState) {
  const previous = Object.entries(rounds ?? {})
    .filter(([key]) => key !== seed)
    .slice(1 - sprintLimit)
  return { ...Object.fromEntries(previous), [seed]: state }
}

export function validateSprints(raw: unknown): Sprints {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw new Error('Invalid sprint record')
  const rounds: Sprints = {}
  for (const [seed, value] of Object.entries(raw).slice(-sprintLimit)) {
    if (
      !validSeed(seed) ||
      !value ||
      !Number.isInteger(value.step) ||
      value.step < 0 ||
      value.step > sprintLength ||
      !Array.isArray(value.answers) ||
      value.answers.length > sprintLength ||
      value.answers.length < value.step ||
      value.answers.length > value.step + 1 ||
      !value.answers.every((v: unknown) => v === 0 || v === 1 || v === 2)
    ) {
      throw new Error('Invalid sprint data')
    }
    rounds[seed] = { step: value.step, answers: [...value.answers] }
  }
  return rounds
}
