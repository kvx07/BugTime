import metadata from './upstream.json'
import { dates } from './dates'
import { react } from './react'
import { vue } from './vue'
import { lodash } from './lodash'
import { axios } from './axios'
import { utilities } from './utilities'
import type { Challenge } from './model'

export const exercises = [...dates, ...react, ...vue, ...lodash, ...axios, ...utilities]
export const challenges: Challenge[] = metadata.map((source, index) => {
  const task = exercises.find((task) => task.key === source.key)
  if (!task) throw new Error('Missing exercise: ' + source.key)
  return { ...task, source, number: String(index + 1).padStart(3, '0'), minutes: task.level * 5 }
})
export const projects = Array.from(new Set(challenges.map((task) => task.source.name)))
export const findTask = (id: string) => challenges.find((task) => task.number === id)
export function daily(date: Date) {
  const epoch = Date.UTC(2026, 11, 17)
  const today = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate())
  const i = Math.round((today - epoch) / 86400000) % challenges.length
  return challenges[(i + challenges.length) % challenges.length]
}
