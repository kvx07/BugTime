import { badgeUrl } from '../card'
import { lazy, Suspense, useEffect, useRef, useState, type ReactNode } from 'react'
import { siGithub } from 'simple-icons'
import { sprintLink, sprintRoute, scoreOf, sprintLength } from '../sprint'
import {
  Bookmark,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Dices,
  Gamepad2,
  Search,
  Trophy,
  X,
  BookOpenCheck,
  LucideHistory,
  Timer,
  LockKeyhole,
  Award,
  Star,
  CalendarDays,
  Zap,
} from 'lucide-react'
import { challenges, daily, projects } from '../challenges'
import { clock, localDate, statusOf, streak } from '../profile'
import { playLink, usePlayer } from '../context'
import { BookmarkBtn, Difficulty, Estimate, Logo, Preferences, Project, Status } from './Common'
import { Avatar, Bolt, PlayPixel, ProjectIcon, TrophyArt } from './Art'
import type { Challenge } from '../challenges/model'

const Sprint = lazy(() => import('./Sprint'))
type Section = 'lobby' | 'saved' | 'progress' | 'sprint'

function Header({ section }: { section: Section }) {
  const { t } = usePlayer()
  return (
    <header className="site-head">
      <div className="wrapper header-inner">
        <Logo />
        <nav aria-label={t('主导航', 'Navigation')}>
          <a
            aria-current={section === 'lobby' ? 'page' : undefined}
            className={section === 'lobby' ? 'active' : ''}
            href="#/"
          >
            <Gamepad2 />
            {t('挑战大厅', 'Challenges')}
          </a>
          <a
            aria-current={section === 'sprint' ? 'page' : undefined}
            className={section === 'sprint' ? 'active' : ''}
            href="#/sprint"
          >
            <Zap />
            {t('补丁速答', 'Patch Sprint')}
          </a>
          <a
            aria-current={section === 'saved' ? 'page' : undefined}
            className={section === 'saved' ? 'active' : ''}
            href="#/saved"
          >
            <Bookmark />
            {t('我的收藏', 'Saved')}
          </a>
          <a
            aria-current={section === 'progress' ? 'page' : undefined}
            className={section === 'progress' ? 'active' : ''}
            href="#/progress"
          >
            <Trophy />
            {t('我的战绩', 'Progress')}
          </a>
        </nav>
        <Preferences />
      </div>
    </header>
  )
}

function Hero() {
  const { p, t } = usePlayer()
  // The portable image data URL exceeds Chromium's CSS custom property size limit.
  const [art] = useState(() => document.querySelector<HTMLLinkElement>('#city')?.href)
  const [date, setDate] = useState(() => new Date())
  useEffect(() => {
    const interval = window.setInterval(() => setDate(new Date()), 30000)
    return () => clearInterval(interval)
  }, [])
  const task = daily(date)
  const e = p.entries[task.key]
  const solved = statusOf(e) === 'solved'
  const caption = e?.draft
    ? t('继续挑战', 'Resume')
    : solved || e?.win
      ? t('查看复盘', 'Review')
      : t('开始挑战', 'Start challenge')
  return (
    <section className={'hero' + (p.lang === 'en' ? ' en' : '')}>
      <img className="hero-art" src={art} alt="" draggable={false} />
      <div className="hero-sparkles" aria-hidden>
        <i />
        <i />
        <i />
      </div>
      <div className="hero-content">
        <div className="daily-label">
          <Bolt />
          {t('每日挑战', 'DAILY CHALLENGE')}
          <span className="divider" />
          <time>{localDate(date).replaceAll('-', '.')}</time>
        </div>
        <h1 className={t(...task.title).length > (p.lang === 'zh' ? 12 : 27) ? 'long' : ''}>
          {t(...task.title)}
        </h1>
        <div className="meta">
          <Project name={task.source.name} />
          <Difficulty level={task.level} />
          <Estimate minutes={task.minutes} />
          <span className="js-meta">
            <span className="js-icon">JS</span>JavaScript
          </span>
        </div>
        <div className="hero-actions">
          <a className="btn cta" href={playLink(task.number)}>
            {solved && !e?.draft ? <BookOpenCheck /> : <PlayPixel />}
            {caption}
          </a>
          <a className="btn sprint-cta" href="#/sprint">
            <Zap />
            {p.sprints?.[localDate(date)]?.step === sprintLength
              ? t('速答成绩', 'Sprint results')
              : t('5 题速答', '5 quick picks')}
          </a>
        </div>
      </div>
    </section>
  )
}

function Filter({
  label,
  items,
  current,
  change,
  customIcon,
}: {
  label: string
  items: string[]
  current: number
  change: (n: number) => void
  customIcon?: (i: number) => ReactNode
}) {
  const [open, show] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const outside = (e: Event) => {
      if (!ref.current?.contains(e.target as Node)) show(false)
    }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('focusin', outside)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('focusin', outside)
    }
  }, [open])
  return (
    <div
      className="filter"
      ref={ref}
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          show(false)
          ref.current?.querySelector('button')?.focus()
        }
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          e.preventDefault()
          const nodes = Array.from(
            ref.current!.querySelectorAll<HTMLButtonElement>('.filter-menu button'),
          )
          if (!open) {
            show(true)
            return
          }
          const i = nodes.indexOf(document.activeElement as HTMLButtonElement)
          nodes[
            (Math.max(-1, i) + (e.key === 'ArrowDown' ? 1 : -1) + nodes.length) % nodes.length
          ]?.focus()
        }
      }}
    >
      <button
        className={'btn light' + (current ? ' chosen' : '')}
        onClick={() => show(!open)}
        aria-expanded={open}
        aria-label={label + ' · ' + items[current]}
      >
        {items[current]}
        <ChevronDown />
      </button>
      {open && (
        <div className="filter-menu">
          {items.map((item, i) => (
            <button
              className={current === i ? 'chosen' : ''}
              key={i}
              onClick={() => {
                change(i)
                show(false)
                ref.current?.querySelector('button')?.focus()
              }}
            >
              {customIcon && i > 0 && customIcon(i)}
              {item}
              {current === i && <Check size={16} />}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

export function ChallengeList({ list, showDate = false }: { list: Challenge[]; showDate?: boolean }) {
  const { p, t } = usePlayer()
  return (
    <div className="table">
      <div className="challenge-row table-heading">
        <span>#</span>
        <span>{t('题目', 'Challenge')}</span>
        <span>{t('来源项目', 'Project')}</span>
        <span>{t('难度', 'Difficulty')}</span>
        <span>{showDate ? t('最佳用时', 'Best time') : t('预计用时', 'Est. time')}</span>
        <span>{t('状态', 'Status')}</span>
        <span />
      </div>
      {list.map((task) => {
        const e = p.entries[task.key]
        return (
          <div key={task.key} className="challenge-row">
            <span className="task-no">{task.number}</span>
            <a href={playLink(task.number)} className="task-link">
              {t(...task.title)}
            </a>
            <Project name={task.source.name} />
            <Difficulty level={task.level} />
            {showDate && e?.win ? (
              <span className="time">
                <Timer size={16} />
                {e.best == null ? '—' : clock(e.best)}
              </span>
            ) : (
              <Estimate minutes={task.minutes} />
            )}
            <Status entry={e} />
            <BookmarkBtn task={task} />
          </div>
        )
      })}
    </div>
  )
}

const size = 10
function Library({ saved }: { saved: boolean }) {
  const { p, t } = usePlayer()
  const [q, search] = useState('')
  const [project, select] = useState(0)
  const [level, filter] = useState(0)
  const [page, goto] = useState(1)
  const input = useRef<HTMLInputElement>(null)
  const anchor = useRef<HTMLDivElement>(null)
  const source = saved ? challenges.filter((c) => p.entries[c.key]?.saved) : challenges
  const matching = source.filter(
    (c) =>
      (!project || c.source.name === projects[project - 1]) &&
      (!level || c.level === level) &&
      [
        c.number,
        '#' + c.number,
        c.source.name,
        c.source.repo,
        ...c.title,
        ...c.tag,
        c.source.sha,
        c.source.pr ? '#' + c.source.pr : '',
      ].some((v) => v.toLowerCase().includes(q.trim().toLowerCase())),
  )
  const pages = Math.ceil(matching.length / size)
  const current = Math.max(1, Math.min(page, pages))
  const list = matching.slice((current - 1) * size, current * size)
  const reset = () => {
    search('')
    filter(0)
    select(0)
    goto(1)
  }
  const pageTo = (n: number) => {
    goto(n)
    anchor.current?.scrollIntoView({ block: 'start', behavior: 'instant' })
  }
  useEffect(() => {
    const focus = (e: KeyboardEvent) => {
      if (
        e.key === '/' &&
        !location.hash.startsWith('#/challenge/') &&
        !e.ctrlKey &&
        !e.metaKey &&
        document.activeElement?.tagName !== 'INPUT' &&
        !document.querySelector('dialog[open]')
      ) {
        e.preventDefault()
        input.current?.focus()
      }
    }
    window.addEventListener('keydown', focus)
    return () => window.removeEventListener('keydown', focus)
  }, [])
  return (
    <section className="library" ref={anchor}>
      <div className="toolbar">
        <h2>
          {saved ? t('我的收藏', 'Saved') : t('挑战题库', 'Challenge library')}
          <span className="count">{matching.length}</span>
        </h2>
        <div className="tools">
          <div className="search">
            <Search size={18} />
            <input
              ref={input}
              aria-label={t('搜索题目或项目', 'Search challenges or projects')}
              placeholder={t('搜索题目或项目', 'Search bugs')}
              value={q}
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  search('')
                  goto(1)
                  input.current?.blur()
                }
              }}
              onChange={(e) => {
                search(e.target.value)
                goto(1)
              }}
            />
            {q ? (
              <button
                aria-label={t('清除搜索', 'Clear search')}
                onClick={() => {
                  search('')
                  goto(1)
                  input.current?.focus()
                }}
              >
                <X size={16} />
              </button>
            ) : (
              <kbd>/</kbd>
            )}
          </div>
          <Filter
            label={t('项目', 'Project')}
            items={[t('全部项目', 'All projects'), ...projects]}
            current={project}
            customIcon={(n) => <ProjectIcon size={17} name={projects[n - 1]} />}
            change={(n) => {
              select(n)
              goto(1)
            }}
          />
          <Filter
            label={t('难度', 'Difficulty')}
            items={[
              t('全部难度', 'All levels'),
              t('简单', 'Easy'),
              t('中等', 'Medium'),
              t('困难', 'Hard'),
            ]}
            current={level}
            change={(n) => {
              filter(n)
              goto(1)
            }}
          />
          <button
            className="btn soft shuffle"
            disabled={!list.length}
            onClick={() => {
              const todo = matching.filter((c) => statusOf(p.entries[c.key]) !== 'solved')
              const pool = todo.length ? todo : matching
              location.hash = playLink(pool[Math.floor(Math.random() * pool.length)].number)
            }}
          >
            <Dices />
            {t('随机一题', 'Random')}
          </button>
        </div>
      </div>
      {list.length ? (
        <ChallengeList list={list} />
      ) : (
        <div className="empty">
          {source.length ? (
            <>
              <Search />
              <h3>{t('没有匹配的题目', 'No matching challenges')}</h3>
              <button className="btn light" onClick={reset}>
                {t('清除筛选', 'Clear filters')}
              </button>
            </>
          ) : (
            <>
              <Bookmark />
              <h3>{t('还没有收藏', 'No saved challenges yet')}</h3>
              <p>
                {t(
                  '点击题目旁的书签，就能在这里继续挑战。',
                  'Use a bookmark beside a challenge to keep it here.',
                )}
              </p>
              <a className="btn primary" href="#/">
                {t('浏览题库', 'Browse challenges')}
              </a>
            </>
          )}
        </div>
      )}
      {pages > 1 && (
        <div className="pagination">
          <span>{t(`共 ${matching.length} 道题`, `${matching.length} challenges`)}</span>
          <button
            className="btn light"
            disabled={current === 1}
            onClick={() => pageTo(current - 1)}
            aria-label={t('上一页', 'Previous page')}
          >
            <ChevronLeft />
          </button>
          {Array.from({ length: pages }, (_, i) => (
            <button
              key={i}
              className={'btn ' + (i + 1 === current ? 'primary' : 'light')}
              aria-current={i + 1 === current ? 'page' : undefined}
              onClick={() => pageTo(i + 1)}
            >
              {i + 1}
            </button>
          ))}
          <button
            className="btn light"
            disabled={current === pages}
            onClick={() => pageTo(current + 1)}
            aria-label={t('下一页', 'Next page')}
          >
            <ChevronRight />
          </button>
        </div>
      )}
    </section>
  )
}

function SprintLog() {
  const { p, t } = usePlayer()
  const rounds = Object.entries(p.sprints ?? {}).reverse()
  const completed = rounds.filter(([, state]) => state.answers.length === sprintLength)
  const [expanded, show] = useState(false)
  return (
    <section className="sprint-log">
      <h2>
        <Zap size={22} />
        {t('补丁速答', 'Patch Sprint')}{' '}
        <span className="count">
          {completed.length} {t('局完成', 'finished')}
        </span>
      </h2>
      {!rounds.length ? (
        <div className="sprint-log-intro">
          <p>
            {t(
              '每局 5 题，选出能通过测试的补丁。速答成绩单独记录。',
              'Pick a passing patch for five bugs. Sprint scores are separate from coding progress.',
            )}
          </p>
          <a className="btn soft" href="#/sprint">
            {t('开始速答', 'Start sprint')}
            <ChevronRight />
          </a>
        </div>
      ) : (
        <>
          <div className="sprint-log-games">
            {rounds.slice(0, expanded ? undefined : 3).map(([seed, state]) => (
              <a key={seed} href={sprintLink(seed)}>
                <span>
                  {seed[0] === 'r' ? t('随机局', 'Shuffle') : t('每日速答', 'Daily')}{' '}
                  <code>{seed[0] === 'r' ? seed.slice(1).toUpperCase() : seed}</code>
                </span>
                <span>
                  {state.step === sprintLength ? scoreOf(state) + '/5' : t('继续', 'Resume')}
                  <ChevronRight size={18} />
                </span>
              </a>
            ))}
          </div>
          {rounds.length > 3 && (
            <button className="btn light" aria-expanded={expanded} onClick={() => show(!expanded)}>
              {expanded ? t('收起', 'Show less') : t('查看全部', 'Show all')}
            </button>
          )}
        </>
      )}
    </section>
  )
}

function Progress() {
  const { p, t, profile } = usePlayer()
  const solved = challenges.filter((c) => statusOf(p.entries[c.key]) === 'solved')
  const entries = challenges
    .filter((c) => p.entries[c.key]?.draft || p.entries[c.key]?.win)
    .sort((a, b) =>
      (p.entries[b.key].win?.finished ?? 'z').localeCompare(p.entries[a.key].win?.finished ?? 'z'),
    )
  const history = streak(p.days)
  const achievements = [
    [t('初次修复', 'First fix'), t('独立通关 1 题', 'Solve one challenge'), solved.length >= 1],
    [
      t('一击即中', 'First try'),
      t('一次运行就通关', 'Solve in one run'),
      solved.some((c) => p.entries[c.key].win?.attempts === 1),
    ],
    [
      t('保持手感', 'On a roll'),
      t('连续 3 天通关', 'Solve 3 days in a row'),
      p.days.some((day) => streak(p.days, new Date(day + 'T12:00:00')) >= 3),
    ],
    [
      t('跨界高手', 'Explorer'),
      t('通关 5 个项目', 'Solve across 5 projects'),
      new Set(solved.map((c) => c.source.name)).size >= 5,
    ],
    [
      t('迎难而上', 'Deep diver'),
      t('通关 1 道困难题', 'Solve a hard challenge'),
      solved.some((c) => c.level === 3),
    ],
    [
      t('完美通关', 'Completionist'),
      t('通关全部题目', 'Solve every challenge'),
      solved.length === challenges.length,
    ],
  ] as const
  return (
    <section className="stats">
      <div className="stat-top">
        <button onClick={profile} className="stat-person">
          <Avatar variant={p.avatar} size={60} />
          <span>
            <strong>{p.name}</strong>
            {t('个人设置', 'Player settings')}
          </span>
        </button>
        <div>
          <strong>
            {solved.length}
            <small> / {challenges.length}</small>
          </strong>
          {t('独立通关', 'Solved')}
        </div>
        <div>
          <strong>{history}</strong>
          {t('连续天数', 'Day streak')}
        </div>
        <div>
          <strong>{p.days.length}</strong>
          {t('累计天数', 'Active days')}
        </div>
        <TrophyArt size={86} />
      </div>
      <h2>
        {t('我的成就', 'Achievements')}
        <span className="count">{achievements.filter((a) => a[2]).length} / 6</span>
      </h2>
      <div className="badges">
        {achievements.map(([title, description, earned], i) => {
          const Icon = [Award, Star, CalendarDays, Gamepad2, Trophy, BookOpenCheck][i]
          return (
            <div key={title} className={earned ? 'badge earned' : 'badge'}>
              <Icon />
              <div>
                <strong>{title}</strong>
                <small>{description}</small>
              </div>
              {earned ? <Check /> : <LockKeyhole />}
            </div>
          )
        })}
      </div>
      <div className="badge-export">
        <div>
          <strong>{t('GitHub 主页徽章', 'GitHub profile badge')}</strong>
          <p>
            {t(
              '把 SVG 放进个人主页仓库，就能在 README 里展示当前进度。',
              'Save the SVG in your profile repository to display your progress in the README.',
            )}
          </p>
        </div>
        <a
          className="btn light"
          download="bugtime.svg"
          href={badgeUrl(solved.length, challenges.length)}
        >
          <img
            alt={t('通关进度', 'Progress')}
            src={badgeUrl(solved.length, challenges.length)}
            width="142"
          />
          {t('下载', 'Download')}
        </a>
      </div>
      <SprintLog />
      <h2>{t('挑战记录', 'Recent challenges')}</h2>
      {entries.length ? (
        <ChallengeList list={entries} showDate />
      ) : (
        <div className="empty">
          <LucideHistory />
          <h3>{t('还没有挑战记录', 'No challenges yet')}</h3>
          <a className="btn primary" href="#/">
            {t('开始第一题', 'Start a challenge')}
          </a>
        </div>
      )}
    </section>
  )
}

export function Lobby({ route }: { route: string }) {
  const { t } = usePlayer()
  const sprint = sprintRoute(route)
  const section =
    route === '#/saved' ? 'saved' : route === '#/progress' ? 'progress' : sprint ? 'sprint' : 'lobby'
  return (
    <>
      <Header section={section} />
      <main className="wrapper home">
        {section === 'lobby' && <Hero />}
        {sprint ? (
          <Suspense
            fallback={
              <div className="loading">
                <img src="./bug.svg" width="40" alt="BugTime" />
              </div>
            }
          >
            <Sprint key={sprint.seed} {...sprint} />
          </Suspense>
        ) : section === 'progress' ? (
          <Progress />
        ) : (
          <Library key={section} saved={section === 'saved'} />
        )}
      </main>
      <footer className="wrapper footer">
        <span>
          BugTime <span>v1.1</span>
        </span>
        <a
          className="github-link"
          href="https://github.com/kvx07/BugTime"
          target="_blank"
          rel="noreferrer"
        >
          <svg aria-hidden width="17" height="17" viewBox="0 0 24 24">
            <path d={siGithub.path} fill="currentColor" />
          </svg>
          GitHub
        </a>
        <a href="./NOTICES.txt" download="BugTime-NOTICES.txt" target="_blank" rel="noreferrer">
          {t('开源许可', 'Licenses')}
        </a>
      </footer>
    </>
  )
}
