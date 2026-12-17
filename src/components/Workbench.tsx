import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import {
  BookOpen,
  Check,
  ChevronDown,
  History,
  Info,
  LayoutGrid,
  Lightbulb,
  Maximize2,
  Minimize2,
  Minus,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Share2,
  SkipForward,
  Terminal,
  Timer,
  Trophy,
  CodeXml,
  Undo2,
  Redo2,
} from 'lucide-react'
import type { Challenge } from '../challenges/model'
import { challenges } from '../challenges'
import { clock, recordWin, statusOf, type Draft, type Win } from '../profile'
import { playLink, usePlayer } from '../context'
import { run } from '../engine/run'
import { checkpoint, keepRecent, type Checkpoint } from '../runHistory'
import type { Report } from '../engine/sandbox'
import { BookmarkBtn, Difficulty, Estimate, Logo, Modal, Preferences, Project } from './Common'
import { TrophyArt } from './Art'
import TestConsole from './TestConsole'
import Editor, { type EditorHandle } from './Editor'
import RunHistory from './RunHistory'
import Review from './Review'
import Share from './Share'
import './workbench.css'
import './history.css'

type Dialog = 'success' | 'share' | 'reset' | 'reveal' | 'pause' | 'retry' | 'runs' | null
type Panel = 'problem' | 'code' | 'tests'
const blank = (task: Challenge): Draft => ({
  code: task.starter,
  seconds: 0,
  attempts: 0,
  hint: false,
  revealed: false,
})

function Description({
  task,
  draft,
  hint,
  reveal,
  done,
}: {
  task: Challenge
  draft: Draft
  hint: () => void
  reveal: () => void
  done: boolean
}) {
  const { t } = usePlayer()
  const [open, toggle] = useState(draft.hint)
  const { source } = task
  return (
    <div className="description">
      <div className="source-line">
        <Project name={source.name} />
        <span>#{task.number}</span>
        <BookmarkBtn task={task} />
      </div>
      <h1>{t(...task.title)}</h1>
      <div className="task-meta">
        <Difficulty level={task.level} />
        <Estimate minutes={task.minutes} />
        <span className="topic">{t(...task.tag)}</span>
      </div>
      <h3>
        <BookOpen />
        {t('问题描述', 'Bug report')}
      </h3>
      <p>{t(...task.brief)}</p>
      <h3>
        <Terminal />
        {t('复现用例', 'Reproduction')}
      </h3>
      <div className="example">
        <code>{task.tests[0][0]}</code>
        <span>{t('预期返回', 'Expected')}</span>
        <code>{JSON.stringify(task.tests[0][1])}</code>
      </div>
      <div className="help-box">
        <button
          onClick={() => {
            toggle(!open)
            if (!open && !done) hint()
          }}
          aria-expanded={open}
        >
          <Lightbulb />
          {t('解题提示', 'Hint')}
          <ChevronDown />
        </button>
        {open && <p>{t(...task.hint)}</p>}
      </div>
      {!done &&
        (draft.revealed ? (
          <details className="solution" open>
            <summary>{t('参考解法 · 练习模式', 'Solution · Practice mode')}</summary>
            <pre>{task.fix}</pre>
            <p>{t(...task.why)}</p>
          </details>
        ) : (
          <button className="reveal" onClick={reveal}>
            {t('查看参考解法', 'Reveal solution')}
          </button>
        ))}
      <div className="source-details">
        <h4>
          <History size={16} />
          {t('历史来源', 'Source history')}
        </h4>
        <strong>
          {source.repo} · {source.pr ? 'PR #' + source.pr : source.sha.slice(0, 7)}
        </strong>
        <span>
          {source.author} · {source.date}
        </span>
        <p>
          {t(
            '根据真实提交改编为独立 JavaScript 练习。通关后可对照原始补丁。',
            'Adapted from a real commit into standalone JavaScript. Solve to see the original patch.',
          )}
        </p>
      </div>
    </div>
  )
}

export default function Workbench({
  task,
  back,
  blocked,
}: {
  task: Challenge
  back: string
  blocked: boolean
}) {
  const { p, t, set, update, notify, volatile } = usePlayer()
  const entry = p.entries[task.key]
  const runs = entry?.runs ?? []
  const editor = useRef<EditorHandle>(null)
  const [canUndo, allowUndo] = useState(false)
  const [canRedo, allowRedo] = useState(false)
  const [win, finish] = useState<Win | undefined>(() => (entry?.draft ? undefined : entry?.win))
  const [draft, write] = useState<Draft>(() => entry?.draft ?? entry?.win ?? blank(task))
  const latest = useRef(draft)
  latest.current = draft
  const [panel, switchPanel] = useState<Panel>('problem')
  const [popup, dialog] = useState<Dialog>(null)
  const [busy, pending] = useState(false)
  const [report, result] = useState<Report>()
  const [last, tested] = useState('')
  const [count, clear] = useState(0)
  const [editorID, resetID] = useState(0)
  const [font, resize] = useState(14)
  const [focus, maximize] = useState(false)
  const [expand, expandTests] = useState(false)
  const ctl = useRef<AbortController | null>(null)
  const text = useRef(draft.code)
  const seconds = useRef(draft.seconds)
  const [visible, see] = useState(!document.hidden)
  const currentIndex = challenges.indexOf(task)
  const remaining = [...challenges.slice(currentIndex + 1), ...challenges.slice(0, currentIndex)]
  const next = remaining.find((c) => statusOf(p.entries[c.key]) !== 'solved') ?? remaining[0]
  const start = (fn: (s: Draft) => Draft) => write((d) => ({ ...fn(d), seconds: seconds.current }))

  useEffect(() => {
    const onChange = () => see(!document.hidden)
    document.addEventListener('visibilitychange', onChange)
    return () => {
      document.removeEventListener('visibilitychange', onChange)
      ctl.current?.abort()
    }
  }, [])
  useEffect(() => {
    if (win || popup || !visible || blocked) return
    const interval = window.setInterval(() => {
      seconds.current++
      start((d) => d)
    }, 1000)
    return () => clearInterval(interval)
  }, [win, popup, visible, blocked])
  useLayoutEffect(() => {
    if (!win) update(task.key, { draft })
  }, [draft, win, task.key, update])

  async function execute(automatic = false) {
    if (!automatic && (busy || win || popup || blocked)) return
    const code = automatic ? task.starter : text.current
    if (!automatic && code !== task.starter) switchPanel('tests')
    ctl.current?.abort()
    const signal = new AbortController()
    ctl.current = signal
    pending(true)
    if (!automatic) start((d) => ({ ...d, attempts: d.attempts + 1 }))
    let report: Report
    try {
      report = await run(code, task.tests, signal.signal)
    } catch {
      report = { passed: 0, rows: [], error: 'WORKER' }
    }
    if (signal.signal.aborted) return
    pending(false)
    tested(code)
    result(report)
    clear((n) => n + 1)
    if (!automatic) {
      const point = checkpoint(
        { ...latest.current, code, seconds: seconds.current, attempts: draft.attempts + 1 },
        report,
      )
      update(task.key, { runs: keepRecent([...runs, point]) })
    }
    if (!automatic && text.current === code) {
      switchPanel('tests')
      if (report.passed === task.tests.length && !report.error) {
        const record: Win = {
          ...latest.current,
          code,
          seconds: seconds.current,
          attempts: draft.attempts + 1,
          finished: new Date().toISOString(),
        }
        finish(record)
        maximize(false)
        set((p) => recordWin(p, task.key, record))
        dialog('success')
      } else {
        expandTests(false)
      }
    }
  }

  useEffect(() => {
    if (!win && draft.code === task.starter) void execute(true)
  }, [editorID])

  function reset(retry: boolean) {
    ctl.current?.abort()
    text.current = task.starter
    if (retry) seconds.current = 0
    write(retry ? blank(task) : { ...draft, code: task.starter })
    finish(undefined)
    resetID((n) => n + 1)
    result(undefined)
    tested('')
    pending(false)
    dialog(null)
    switchPanel('code')
    maximize(false)
    expandTests(false)
  }

  function restore(code: string, point?: Checkpoint) {
    editor.current?.restore(code)
    if (point?.practice) start((d) => ({ ...d, revealed: true }))
    result(undefined)
    tested('')
    expandTests(false)
    switchPanel('code')
    dialog(null)
    notify(t('已恢复代码，可撤销', 'Code restored. Undo is available.'))
  }

  const panelLabel = t('代码编辑器', 'Editor')
  const runBtn = (
    <button
      className="btn primary run"
      disabled={busy}
      title={t('运行全部测试 · Ctrl / ⌘ + Enter', 'Run all tests · Ctrl / ⌘ + Enter')}
      onClick={() => void execute()}
    >
      <Play fill="currentColor" />
      {busy ? t('运行中', 'Running') : t('运行测试', 'Run tests')}
      <kbd>{/Mac|iPhone/.test(navigator.platform) ? '⌘' : 'Ctrl'} ↵</kbd>
    </button>
  )
  const nextBtn = (
    <a className="btn primary" href={playLink(next.number)}>
      <SkipForward />
      {t('下一题', 'Next challenge')}
    </a>
  )
  const resetLabel = t('重置代码', 'Reset code')
  const focusLabel = focus ? t('退出专注模式', 'Exit focus mode') : t('专注模式', 'Focus mode')
  return (
    <div className={'work' + (win ? ' solved' : '') + (focus ? ' focused' : '')} data-panel={panel}>
      <header className="work-head">
        <Logo />
        <span className="head-divider" />
        <a href={back} className="back">
          <LayoutGrid />
          {back.startsWith('#/sprint/') ? t('返回速答', 'Sprint') : t('返回题库', 'Library')}
        </a>
        <div className="work-actions">
          {!win && (
            <button
              className="timer"
              disabled={busy}
              aria-label={clock(draft.seconds) + ' · ' + t('暂停挑战', 'Pause timer')}
              title={t('暂停挑战', 'Pause timer')}
              onClick={() => dialog('pause')}
            >
              <Timer />
              {clock(draft.seconds)}
              <Pause fill="currentColor" />
            </button>
          )}
          {win && (
            <button className="btn light retry" onClick={() => dialog('retry')}>
              <RotateCcw />
              {t('再练一次', 'Retry')}
            </button>
          )}
          {win ? nextBtn : runBtn}
          <Preferences compact />
        </div>
      </header>
      {!win && (
        <nav className="mobile-tabs">
          <button className={panel === 'problem' ? 'on' : ''} onClick={() => switchPanel('problem')}>
            <BookOpen />
            {t('题目', 'Problem')}
          </button>
          <button className={panel === 'code' ? 'on' : ''} onClick={() => switchPanel('code')}>
            <CodeXml />
            {t('代码', 'Code')}
          </button>
          <button className={panel === 'tests' ? 'on' : ''} onClick={() => switchPanel('tests')}>
            <Terminal />
            {t('测试', 'Tests')}
            {report && !report.error && (
              <small>
                {report.passed}/{task.tests.length}
              </small>
            )}
          </button>
        </nav>
      )}
      <main className="workspace">
        <aside className="left-pane">
          <Description
            task={task}
            draft={draft}
            done={!!win}
            hint={() => start((d) => ({ ...d, hint: true }))}
            reveal={() => dialog('reveal')}
          />
        </aside>
        {win ? (
          <Review
            task={task}
            win={win}
            share={() => dialog('share')}
            history={runs.length ? () => dialog('runs') : undefined}
          />
        ) : (
          <div className={'right-pane' + (expand ? ' bigger' : '')}>
            <section className="editor-card" aria-label={panelLabel}>
              <div className="editor-top">
                <div>
                  <span className="js-icon">JS</span>solution.js
                </div>
                <span className="autosave">
                  {volatile ? <Info /> : <Check />}
                  {volatile ? t('未保存', 'Unsaved') : t('已保存', 'Saved')}
                </span>
                <button
                  className="icon-btn editor-undo"
                  title={t('撤销', 'Undo')}
                  aria-label={t('撤销', 'Undo')}
                  disabled={!canUndo}
                  onClick={() => editor.current?.undo()}
                >
                  <Undo2 />
                </button>
                <button
                  className="icon-btn editor-redo"
                  title={t('重做', 'Redo')}
                  aria-label={t('重做', 'Redo')}
                  disabled={!canRedo}
                  onClick={() => editor.current?.redo()}
                >
                  <Redo2 />
                </button>
                <button
                  className="icon-btn editor-history"
                  title={t('运行历史', 'Run history')}
                  aria-label={t('运行历史', 'Run history')}
                  onClick={() => dialog('runs')}
                  disabled={busy}
                >
                  <History />
                  <span>{t('运行历史', 'History')}</span>
                  {runs.length > 0 && <b>{runs.length}</b>}
                </button>
                <button
                  className="icon-btn zoom"
                  aria-label={t('减小字号', 'Smaller text')}
                  disabled={font <= 12}
                  onClick={() => resize(font - 1)}
                >
                  <Minus />
                </button>
                <span className="zoom">{font}</span>
                <button
                  className="icon-btn zoom"
                  aria-label={t('增大字号', 'Larger text')}
                  disabled={font >= 22}
                  onClick={() => resize(font + 1)}
                >
                  <Plus />
                </button>
                <button
                  className="icon-btn"
                  title={resetLabel}
                  aria-label={resetLabel}
                  onClick={() => dialog('reset')}
                  disabled={busy}
                >
                  <RotateCcw />
                </button>
                <button
                  className="icon-btn maximize"
                  title={focusLabel}
                  aria-label={focusLabel}
                  onClick={() => maximize(!focus)}
                >
                  {focus ? <Minimize2 /> : <Maximize2 />}
                </button>
              </div>
              <Editor
                ref={editor}
                onHistory={(previous, next) => {
                  allowUndo(previous)
                  allowRedo(next)
                }}
                key={editorID}
                initial={draft.code}
                font={font}
                change={(code) => {
                  text.current = code
                  start((d) => ({ ...d, code }))
                }}
                run={() => void execute()}
              />
            </section>
            <TestConsole
              key={count}
              task={task}
              report={report}
              pending={busy}
              dirty={!!report && last !== draft.code}
              expanded={expand}
              toggle={() => expandTests(!expand)}
            />
          </div>
        )}
      </main>
      {!win && (
        <div className="work-bottom">
          {panel === 'code' ? (
            runBtn
          ) : (
            <button className="btn primary" onClick={() => switchPanel('code')}>
              <CodeXml />
              {panel === 'problem' ? t('开始写代码', 'Edit code') : t('返回代码', 'Back to code')}
            </button>
          )}
        </div>
      )}
      {popup === 'success' && win && (
        <Modal title={t('通过全部测试', 'All tests passed')} hideHeading close={() => dialog(null)}>
          <div className="victory">
            <TrophyArt size={84} />
            <h2>{win.revealed ? t('练习完成', 'Practice complete') : t('修复成功！', 'Bug fixed!')}</h2>
            <p>
              {task.source.name} · {t(...task.title)}
            </p>
            <div className="scores">
              <div>
                <b>{clock(win.seconds)}</b>
                {t('用时', 'Time')}
              </div>
              <div>
                <b>{win.attempts}</b>
                {t('运行次数', 'Runs')}
              </div>
              <div>
                <b>
                  {task.tests.length}/{task.tests.length}
                </b>
                {t('测试通过', 'Passed')}
              </div>
            </div>
            <button className="btn primary full" onClick={() => dialog(null)}>
              <Trophy />
              {t('对照原始补丁', 'Compare with upstream')}
            </button>
            <div className="row">
              <button className="btn soft" onClick={() => dialog('share')}>
                <Share2 />
                {t('分享战绩', 'Share')}
              </button>
              {nextBtn}
            </div>
          </div>
        </Modal>
      )}
      {popup === 'share' && win && <Share task={task} win={win} close={() => dialog(null)} />}
      {popup === 'runs' && (
        <RunHistory
          task={task}
          runs={runs}
          current={win?.code ?? draft.code}
          practicing={draft.revealed}
          restore={win ? undefined : restore}
          close={() => dialog(null)}
        />
      )}
      {popup === 'pause' && (
        <Modal title={t('挑战已暂停', 'Timer paused')} close={() => dialog(null)}>
          <div className="paused">
            <Timer />
            {clock(draft.seconds)}
          </div>
          <button className="btn full primary" onClick={() => dialog(null)}>
            <Play />
            {t('继续挑战', 'Resume')}
          </button>
        </Modal>
      )}
      {(popup === 'reset' || popup === 'retry' || popup === 'reveal') && (
        <Modal
          title={
            popup === 'reset'
              ? t('重置代码？', 'Reset code?')
              : popup === 'retry'
                ? t('再练一次？', 'Try again?')
                : t('查看参考解法？', 'Reveal the solution?')
          }
          close={() => dialog(null)}
        >
          <p>
            {popup === 'reset'
              ? t(
                  '当前修改会被初始代码替换。用时和运行次数将保留。',
                  'Replace your changes with the starter code. Time and runs are preserved.',
                )
              : popup === 'retry'
                ? t(
                    '从初始代码重新计时，保留已有通关记录。',
                    'Restart with the initial code and a new timer. Your previous win will be retained.',
                  )
                : t(
                    '解法会显示在题目下方。本轮将标为练习，不计入通关、连胜或最佳成绩。',
                    'The solution will appear below the prompt. This round becomes practice and does not count toward solves, streaks or personal bests.',
                  )}
          </p>
          <div className="modal-actions">
            <button className="btn light" onClick={() => dialog(null)}>
              {t('取消', 'Cancel')}
            </button>
            <button
              className="btn primary"
              onClick={() => {
                if (popup === 'reveal') {
                  start((d) => ({ ...d, revealed: true }))
                  dialog(null)
                } else reset(popup === 'retry')
              }}
            >
              {popup === 'reset' ? (
                t('确认重置', 'Reset code')
              ) : popup === 'retry' ? (
                t('重新开始', 'Restart')
              ) : (
                <>
                  <Info />
                  {t('进入练习', 'Practice')}
                </>
              )}
            </button>
          </div>
        </Modal>
      )}
    </div>
  )
}
