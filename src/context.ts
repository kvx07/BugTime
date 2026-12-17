import { createContext, useContext, type Dispatch, type SetStateAction } from 'react'
import type { Entry, Profile } from './profile'
import type { Local } from './challenges/model'

type Session = {
  volatile: boolean
  p: Profile
  set: Dispatch<SetStateAction<Profile>>
  replaceProfile: (profile: Profile) => boolean
  update: (key: string, patch: Partial<Entry>) => void
  notify: (message: string) => void
  profile: () => void
}
export const AppContext = createContext<Session | null>(null)
export function usePlayer() {
  const ctx = useContext(AppContext)!
  const t = (...pair: Local) => pair[ctx.p.lang === 'zh' ? 0 : 1]
  return { ...ctx, t }
}
export const playLink = (number: string) => '#/challenge/' + number
