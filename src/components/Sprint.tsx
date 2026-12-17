import { useEffect, useRef, useState } from 'react'
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  CircleX,
  CodeXml,
  Dices,
  LoaderCircle,
  Share2,
  Swords,
  X,
} from 'lucide-react'
import { puzzles, patchSource } from '../challenges/patches'
import { playLink, usePlayer } from '../context'
import { run } from '../engine/run'
import type { Report } from '../engine/sandbox'
import {
  newSeed,
  newSprint,
  saveSprint,
  scoreOf,
  sprintDeck,
  sprintLength,
  sprintLink,
  type SprintRoute,
  type SprintState,
} from '../sprint'
import { Bolt, TrophyArt } from './Art'
import { BookmarkBtn, Difficulty, Project } from './Common'
import PatchCode from './PatchCode'
import SprintShare from './SprintShare'
import './sprint.css'

type Deck = ReturnType<typeof sprintDeck>
type RoundProps = SprintRoute & { round: SprintState; deck: Deck; share: () => void }

function SprintHeader({ round, seed, rival, share }: RoundProps) {
  const { t } = usePlayer()
  return (
    <div className="sprint-header">
      <div className="sprint-heading">
        <div className="sprint-bolt">
          <Bolt />
        </div>
        <div>
          <strong>{t('补丁速答', 'Patch Sprint')}</strong>
          <div>{seed.startsWith('r') ? '#' + seed.slice(1).toUpperCase() : seed}</div>
        </div>
      </div>
      <ol className="sprint-track" aria-label={t('本局进度', 'Round progress')}>
        {Array.from({ length: sprintLength }, (_, i) => {
          const answer = round.answers[i]
          const state =
            answer === 0 ? 'hit' : answer !== undefined ? 'miss' : i === round.step ? 'current' : ''
          const label =
            i +
            1 +
            ' · ' +
            (answer === 0
              ? t('正确', 'Correct')
              : answer !== undefined
                ? t('错误', 'Incorrect')
                : t('待答', 'Unanswered'))
          return (
            <li
              key={i}
              aria-label={label}
              className={state}
              aria-current={i === round.step ? 'step' : undefined}
            >
              {state === 'hit' ? <Check /> : state === 'miss' ? <X /> : i + 1}
            </li>
          )
        })}
      </ol>
      <div className="sprint-vs">
        {rival !== undefined && (
          <span className="friend-score">
            <Swords size={17} />
            {t('好友', 'Friend')} {rival}/5
          </span>
        )}
        <button className="btn invite" onClick={share}>
          <Share2 />
          {t('邀请好友', 'Invite')}
        </button>
      </div>
    </div>
  )
}

function SprintResult({ seed, round, rival, deck, share }: RoundProps) {
  const { t } = usePlayer()
  const score = scoreOf(round)
  const versus =
    rival === undefined
      ? null
      : rival === score
        ? t('平局', 'A tie')
        : score > rival
          ? t('你赢了', 'You won')
          : t('好友领先', 'Friend ahead')
  const title =
    score === sprintLength ? t('全部修复！', 'Perfect round!') : t('本局完成', 'Sprint complete')
  return (
    <div className="sprint-results">
      <div className="sprint-score">
        <TrophyArt size={76} />
        <div>
          <p>
            {t('补丁速答', 'Patch Sprint')} ·{' '}
            {seed.startsWith('r') ? '#' + seed.slice(1).toUpperCase() : seed}
          </p>
          <h1>
            {title}{' '}
            <strong>
              {score}
              <small>/5</small>
            </strong>
          </h1>
          {rival !== undefined && (
            <div className="rival-result">
              <Swords size={18} />
              {t('好友', 'Friend')} {rival}/5 · {versus}
            </div>
          )}
          <div className="score-grid" aria-hidden>
            {round.answers.map((a, i) => (
              <span key={i} className={a === 0 ? 'hit' : 'miss'}>
                {a === 0 ? <Check /> : <X />}
              </span>
            ))}
          </div>
        </div>
        <div className="sprint-buttons">
          <button className="btn primary" onClick={share}>
            <Share2 />
            {t('挑战好友', 'Challenge a friend')}
          </button>
          <button
            className="btn light"
            onClick={() => {
              location.hash = sprintLink(newSeed())
            }}
          >
            <Dices />
            {t('再来 5 题', 'Play another 5')}
          </button>
        </div>
      </div>
      <h2>{t('本局回顾', 'Round review')}</h2>
      <div className="sprint-review">
        {deck.map(({ task }, i) => {
          const pick = round.answers[i]
          const { options } = puzzles[task.key]
          return (
            <details key={task.key}>
              <summary>
                {pick === 0 ? <CheckCircle2 className="hit" /> : <CircleX className="miss" />}
                <span className="review-question">{t(...task.title)}</span>
                <Project name={task.source.name} />
                <ChevronDown size={19} />
              </summary>
              <div>
                {pick !== 0 && (
                  <p>
                    {t('你的选择', 'Your pick')} <code className="miss">{options[pick]}</code>
                  </p>
                )}
                <p>
                  {t('通过测试', 'Passing patch')} <code className="hit">{options[0]}</code>
                </p>
                <p>{t(...task.why)}</p>
                <a className="btn soft" href={playLink(task.number)}>
                  <CodeXml />
                  {t('打开编程题', 'Open coding challenge')} #{task.number}
                </a>
              </div>
            </details>
          )
        })}
      </div>
      <p className="sprint-disclaimer">
        {t(
          '速答成绩保存在本机，不计入编程通关或连胜。',
          'Sprint scores stay on this device and do not count as coding solves or streaks.',
        )}
      </p>
    </div>
  )
}

function Question({ round, seed, deck }: RoundProps) {
  const { t, set } = usePlayer()
  const { step, answers } = round
  const { task, order } = deck[step]
  const { prompt, options } = puzzles[task.key]
  const answered = answers[step]
  const [pending, checking] = useState<number>()
  const [feedback, show] = useState<{ pick: number; report: Report }>()
  const report = feedback?.pick === answered ? feedback?.report : undefined
  const [error, fail] = useState(false)
  const controller = useRef<AbortController | null>(null)
  const bottom = useRef<HTMLDivElement>(null)
  const controls = useRef<HTMLDivElement>(null)
  function save(state: SprintState) {
    set((p) => ({ ...p, sprints: saveSprint(p.sprints, seed, state) }))
  }
  async function verify(choice: number) {
    if (controller.current) return
    const turn = new AbortController()
    controller.current = turn
    checking(choice)
    fail(false)
    try {
      const report = await run(patchSource(task, choice), task.tests, turn.signal)
      if (turn.signal.aborted) return
      if (
        report.error ||
        report.rows.length !== task.tests.length ||
        (report.passed === task.tests.length) !== (choice === 0)
      ) {
        fail(true)
        return
      }
      show({ pick: choice, report })
      if (answered === undefined) save({ step, answers: [...answers, choice] })
    } catch {
      if (!turn.signal.aborted) fail(true)
    } finally {
      if (!turn.signal.aborted) {
        checking(undefined)
        controller.current = null
      }
    }
  }
  useEffect(() => {
    // Only rerun built-in fragments for feedback on a restored round.
    if (answered !== undefined && !report) void verify(answered)
    if (answered === undefined) checking(undefined)
    return () => {
      controller.current?.abort()
      controller.current = null
    }
  }, [answered])
  useEffect(() => {
    if (answered !== undefined && report && location.hash.startsWith('#/sprint')) {
      bottom.current?.scrollIntoView({ block: 'nearest' })
    }
  }, [answered, report])
  function advance() {
    if (answered === undefined) return
    save({ step: step + 1, answers })
    window.scrollTo(0, 0)
  }
  useEffect(() => {
    function press(e: KeyboardEvent) {
      if (
        !location.hash.startsWith('#/sprint') ||
        e.altKey ||
        e.ctrlKey ||
        e.metaKey ||
        e.repeat ||
        e.isComposing ||
        document.querySelector('dialog[open]') ||
        e.defaultPrevented
      )
        return
      if (answered === undefined && /^[123]$/.test(e.key)) {
        e.preventDefault()
        controls.current?.querySelectorAll('button')[Number(e.key) - 1]?.click()
      }
      if (
        answered !== undefined &&
        e.key === 'Enter' &&
        !(e.target as Element)?.closest?.('a,button,summary')
      ) {
        e.preventDefault()
        advance()
      }
    }
    window.addEventListener('keydown', press)
    return () => window.removeEventListener('keydown', press)
  })
  const firstFail = report?.rows.findIndex((r) => !r.ok) ?? -1
  const missed = report?.rows[firstFail]
  const [sample, expected] = task.tests[Math.max(0, firstFail)]
  return (
    <div className="sprint-board">
      <div className="sprint-brief">
        <div className="sprint-meta">
          <Project name={task.source.name} />
          <span>#{task.number}</span>
          <Difficulty level={task.level} />
          <BookmarkBtn task={task} />
        </div>
        <h1>{t(...task.title)}</h1>
        <p>{t(...prompt)}</p>
        <PatchCode task={task} revealed={answered !== undefined} />
        <div className="patch-example">
          <span>{t('测试示例', 'Example')}</span>
          <code>
            {task.tests[0][0]} <span>→</span> {JSON.stringify(task.tests[0][1])}
          </code>
        </div>
      </div>
      <div className="sprint-answer">
        <h2>{t('选择能通过测试的补丁', 'Pick the passing patch')}</h2>
        <p>
          {t('点击即运行', 'Select to run')} · {task.tests.length} {t('个用例', 'tests')}
        </p>
        <div ref={controls} className="patch-options">
          {order.map((id, i) => {
            const cls =
              answered === undefined
                ? pending === id
                  ? 'running'
                  : ''
                : id === 0
                  ? 'hit'
                  : id === answered
                    ? 'miss'
                    : ''
            return (
              <button
                type="button"
                key={i}
                className={'patch-option ' + cls}
                disabled={pending !== undefined || answered !== undefined}
                onClick={() => void verify(id)}
                aria-keyshortcuts={String(i + 1)}
              >
                <kbd>
                  {pending === id ? (
                    <LoaderCircle className="pulse" />
                  ) : cls === 'hit' ? (
                    <Check />
                  ) : cls === 'miss' ? (
                    <X />
                  ) : (
                    i + 1
                  )}
                </kbd>
                <code>{options[id]}</code>
                {cls && (
                  <span className="visually-hidden">
                    {cls === 'hit'
                      ? t('正确补丁', 'Correct patch')
                      : cls === 'miss'
                        ? t('所选补丁未通过', 'Your patch failed')
                        : t('运行中', 'Running')}
                  </span>
                )}
              </button>
            )
          })}
        </div>
        {error && (
          <div className="sprint-error" role="alert">
            {t('测试未能运行，请重试。', 'Tests could not run. Try again.')}
            {answered !== undefined && (
              <button className="btn light" onClick={() => void verify(answered)}>
                {t('重试', 'Retry')}
              </button>
            )}
          </div>
        )}
        {answered !== undefined ? (
          <div className="patch-feedback" ref={bottom}>
            <div role="status">
              <h3 className={answered === 0 ? 'hit' : 'miss'}>
                {answered === 0 ? <CheckCircle2 /> : <CircleX />}
                {answered === 0
                  ? t('全部通过！', 'All tests passed!')
                  : t('有用例未通过', 'Some tests failed')}
                {report && (
                  <span>
                    {report.passed}/{task.tests.length}
                  </span>
                )}
              </h3>
              {missed && (
                <div className="failing-case">
                  <code>{sample}</code>
                  <div>
                    {t('预期', 'Expected')} <code className="hit">{JSON.stringify(expected)}</code>
                  </div>
                  <div>
                    {t('实际', 'Actual')} <code className="miss">{missed.error ?? missed.actual}</code>
                  </div>
                </div>
              )}
              <p>{t(...task.why)}</p>
            </div>
            <button className="btn primary full next-patch" onClick={advance}>
              {step === sprintLength - 1 ? t('查看成绩', 'See results') : t('下一题', 'Next bug')}
              <ArrowRight />
            </button>
          </div>
        ) : (
          <div className="sprint-shortcuts">
            {t('也可按数字键', 'Or press')} <kbd>1</kbd>
            <kbd>2</kbd>
            <kbd>3</kbd> {t('作答', 'to choose')}
          </div>
        )}
      </div>
    </div>
  )
}

export default function Sprint(route: SprintRoute) {
  const { p } = usePlayer()
  const round = p.sprints?.[route.seed] ?? newSprint
  const [deck] = useState(() => sprintDeck(route.seed))
  const [sharing, share] = useState(false)
  const props = { ...route, round, deck, share: () => share(true) }
  const complete = round.step === sprintLength
  return (
    <section className="sprint">
      {complete ? (
        <SprintResult {...props} />
      ) : (
        <>
          <SprintHeader {...props} />
          <Question key={round.step} {...props} />
        </>
      )}
      {sharing && (
        <SprintShare seed={route.seed} round={complete ? round : undefined} close={() => share(false)} />
      )}
    </section>
  )
}
