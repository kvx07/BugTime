import { useEffect, useLayoutEffect, useReducer, useRef, useState } from 'react'
import { readProfile, storageKey, validateProfile, type Profile, type Entry } from './profile'
import { saveSprint } from './sprint'

// Compare the editable content, ignoring timer ticks and bookmark changes.
function content(entry?: Entry) {
  const { draft, win } = entry ?? {}
  return JSON.stringify([
    draft?.code,
    draft?.attempts,
    draft?.revealed,
    draft?.hint,
    win?.finished,
    win?.code,
  ])
}

export function conflicts(key: string, before: Profile, local: Profile, remote: Profile) {
  const incoming = content(remote.entries[key])
  return incoming !== content(before.entries[key]) && incoming !== content(local.entries[key])
}

// The current tab owns just the fields it edited since the last synchronized state.
export function mergeProfile(before: Profile, local: Profile, remote: Profile): Profile {
  if (local === before) return remote
  const next = { ...remote, entries: { ...remote.entries } }
  if (before.name !== local.name) next.name = local.name
  if (before.lang !== local.lang) next.lang = local.lang
  if (before.dark !== local.dark) next.dark = local.dark
  if (before.avatar !== local.avatar) next.avatar = local.avatar
  for (const [key, entry] of Object.entries(local.entries)) {
    const prev = before.entries[key]
    if (prev === entry) continue
    const merged = { ...remote.entries[key] }
    if (entry.saved !== prev?.saved) merged.saved = entry.saved
    if (entry.draft !== prev?.draft) merged.draft = entry.draft
    if (entry.win !== prev?.win) merged.win = entry.win
    if (entry.best !== prev?.best) merged.best = entry.best
    if (entry.runs !== prev?.runs) merged.runs = entry.runs
    next.entries[key] = merged
  }
  if (local.days !== before.days) next.days = [...new Set([...remote.days, ...local.days])]
  for (const [seed, round] of Object.entries(local.sprints ?? {})) {
    if (round === before.sprints?.[seed]) continue
    const incoming = remote.sprints?.[seed]
    if (incoming && (incoming.answers.length > round.answers.length || incoming.step > round.step))
      continue
    next.sprints = saveSprint(next.sprints, seed, round)
  }
  return next
}

type Conflict = { key: string; incoming: Profile }

export function useSyncedProfile(editing?: string) {
  const [p, set] = useState(readProfile)
  const [volatile, setVolatile] = useState(false)
  const [conflict, block] = useState<Conflict>()
  const [revision, changed] = useReducer((v: number) => v + 1, 0)
  const [generation, remount] = useReducer((v: number) => v + 1, 0)
  const mirror = useRef<{ raw: string | null; p: Profile }>({ raw: null, p })
  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === storageKey && event.newValue !== null) changed()
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])
  useLayoutEffect(() => {
    try {
      const { raw, p: before } = mirror.current
      const disk = localStorage.getItem(storageKey)
      if (disk === raw && p === before && raw !== null) return
      if (conflict) {
        if (disk && disk !== raw) {
          const incoming = validateProfile(JSON.parse(disk))
          mirror.current.raw = disk
          block({ key: conflict.key, incoming })
        }
        return
      }
      let next = p
      if (disk && disk !== raw) {
        const incoming = validateProfile(JSON.parse(disk))
        if (editing && conflicts(editing, before, p, incoming)) {
          mirror.current.raw = disk
          block({ key: editing, incoming })
          return
        }
        next = mergeProfile(before, p, incoming)
        if (next === incoming) {
          mirror.current = { p: next, raw: disk }
          set(next)
          setVolatile(false)
          return
        }
      }
      const json = JSON.stringify(next)
      if (json !== disk) localStorage.setItem(storageKey, json)
      mirror.current = { p: next, raw: json }
      if (next !== p) set(next)
      setVolatile(false)
    } catch {
      setVolatile(true)
    }
  }, [p, editing, revision, conflict])
  // A confirmed import replaces the whole profile. Never merge it with the
  // previous storage value, which may itself be what the player is repairing.
  function replaceProfile(profile: Profile) {
    set(profile)
    block(undefined)
    remount()
    try {
      const raw = JSON.stringify(profile)
      localStorage.setItem(storageKey, raw)
      mirror.current = { raw, p: profile }
      setVolatile(false)
      return true
    } catch {
      setVolatile(true)
      return false
    }
  }
  function choose(keepLocal: boolean) {
    if (!conflict) return
    const { key, incoming } = conflict
    const next = mergeProfile(mirror.current.p, p, incoming)
    const local = p.entries[key]
    const other = incoming.entries[key]
    const entries = { ...next.entries }
    if (keepLocal && local) {
      entries[key] = {
        ...other,
        ...local,
        saved: local.saved ?? other?.saved,
        win: local.win ?? other?.win,
        best: local.best ?? other?.best,
      }
    } else if (other) entries[key] = other
    else delete entries[key]
    set({ ...next, entries })
    block(undefined)
    remount()
  }
  return { p, set, replaceProfile, volatile, conflict, choose, generation }
}
