import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { AppContext } from './context'
import { findTask } from './challenges'
import { localDate, type Entry } from './profile'
import { useSyncedProfile } from './profileSync'
import { sprintLink } from './sprint'
import { Lobby } from './components/Lobby'
import { Settings, ChooseDraft } from './components/Common'
import './base.css'
import './home.css'

const Workbench = lazy(() => import('./components/Workbench'))

function readRoute() {
  if (location.hash === '#/sprint') history.replaceState(null, '', sprintLink(localDate()))
  return location.hash
}

export default function App() {
  const [settings, show] = useState(false)
  const [route, go] = useState(readRoute)
  const [toast, message] = useState('')
  const timer = useRef(0)
  const task = findTask(route.match(/^#\/challenge\/(\d{3})$/)?.[1] ?? '')
  const { p, set, replaceProfile, volatile, conflict, choose, generation } = useSyncedProfile(task?.key)
  const sprint = route.startsWith('#/sprint/')
  const lastHall = useRef('#/')
  const scroll = useRef(0)

  const notify = useCallback((text: string) => {
    message(text)
    clearTimeout(timer.current)
    timer.current = window.setTimeout(() => message(''), 2200)
  }, [])
  const update = useCallback(
    (key: string, patch: Partial<Entry>) =>
      set((prev) => ({
        ...prev,
        entries: { ...prev.entries, [key]: { ...prev.entries[key], ...patch } },
      })),
    [],
  )

  useEffect(() => {
    document.documentElement.dataset.theme = p.dark ? 'dark' : 'light'
    document.documentElement.lang = p.lang === 'zh' ? 'zh-CN' : 'en'
    document.title =
      (task
        ? task.title[p.lang === 'zh' ? 0 : 1] + ' · '
        : sprint
          ? p.lang === 'zh'
            ? '补丁速答 · '
            : 'Patch Sprint · '
          : '') +
      (p.lang === 'zh' ? 'BugTime · 开源调试挑战' : 'BugTime · Open-source debugging challenges')
  }, [p.dark, p.lang, task, sprint])
  useEffect(() => {
    history.scrollRestoration = 'manual'
    const change = () => {
      const next = readRoute()
      if (!task && next.startsWith('#/challenge/')) {
        lastHall.current = route || '#/'
        scroll.current = window.scrollY
      }
      go(next)
      show(false)
      message('')
      requestAnimationFrame(() =>
        window.scrollTo(0, task && (next || '#/') === lastHall.current ? scroll.current : 0),
      )
    }
    window.addEventListener('hashchange', change)
    return () => window.removeEventListener('hashchange', change)
  }, [route, task])
  return (
    <AppContext.Provider
      value={{ p, set, replaceProfile, update, notify, volatile, profile: () => show(true) }}
    >
      <div hidden={!!task}>
        <Lobby route={task ? lastHall.current : route} />
      </div>
      {task && (
        <Suspense
          fallback={
            <div className="loading">
              <img src="./bug.svg" width="40" alt="BugTime" />
            </div>
          }
        >
          <Workbench
            key={task.key + ':' + generation}
            task={task}
            back={lastHall.current}
            blocked={!!conflict}
          />
        </Suspense>
      )}
      {settings && <Settings close={() => show(false)} />}
      {conflict && (
        <ChooseDraft
          local={p.entries[conflict.key]}
          remote={conflict.incoming.entries[conflict.key]}
          choose={choose}
        />
      )}
      <div className={'toast' + (toast ? ' show' : '')} role="status">
        {toast}
      </div>
      {volatile && (
        <div className="offline-alert" role="alert">
          {p.lang === 'zh'
            ? '本机存储不可用，请导出进度备份。'
            : 'Storage unavailable. Export a backup before closing.'}
        </div>
      )}
    </AppContext.Provider>
  )
}
