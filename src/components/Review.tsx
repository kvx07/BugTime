import { useEffect, useState } from 'react'
import { Diff, edits } from './Diff'
import {
  History,
  Bot,
  CheckCircle2,
  CodeXml,
  ExternalLink,
  GitPullRequest,
  Share2,
  UserRound,
} from 'lucide-react'
import type { Challenge } from '../challenges/model'
import type { Win } from '../profile'
import { clock } from '../profile'
import { usePlayer } from '../context'
import { run } from '../engine/run'
import type { Report } from '../engine/sandbox'

type ReviewTab = 'mine' | 'original' | 'exercise' | 'ai'
export default function Review({
  task,
  win,
  share,
  history,
}: {
  task: Challenge
  win: Win
  share: () => void
  history?: () => void
}) {
  const { t } = usePlayer()
  const [tab, show] = useState<ReviewTab>('original')
  const [benchmark, result] = useState<Report>()
  const { source } = task
  const upstream = 'https://github.com/' + source.repo
  const changed = edits(task.starter, win.code)
  const aiChanges = edits(task.starter, task.ai)

  useEffect(() => {
    if (tab !== 'ai' || benchmark) return
    const ctl = new AbortController()
    run(task.ai, task.tests, ctl.signal).then((r) => {
      if (!ctl.signal.aborted) result(r)
    })
    return () => ctl.abort()
  }, [tab, benchmark, task])

  return (
    <div className="review">
      <div className="review-summary">
        <div>
          <h2>
            <CheckCircle2 />
            {win.revealed ? t('练习完成', 'Practice complete') : t('修复成功', 'Bug fixed')}
          </h2>
          <span>
            {clock(win.seconds)} · {win.attempts} {t('次运行', 'runs')} · {task.tests.length}/
            {task.tests.length} {t('通过', 'passed')}
          </span>
        </div>
        <button className="btn soft" onClick={share}>
          <Share2 />
          {t('分享', 'Share')}
        </button>
      </div>
      {history && (
        <button className="review-history" onClick={history}>
          <History size={17} />
          {t('查看运行历史', 'View run history')}
        </button>
      )}
      <div className="explain">
        <h3>{t('为什么会出错？', 'What went wrong?')}</h3>
        <p>{t(...task.why)}</p>
      </div>
      <div className="compare-tabs">
        <button className={tab === 'mine' ? 'on' : ''} onClick={() => show('mine')}>
          <UserRound />
          {t('我的修复', 'My fix')}
        </button>
        <button className={tab === 'original' ? 'on' : ''} onClick={() => show('original')}>
          <GitPullRequest />
          {t('原始补丁', 'Upstream')}
        </button>
        <button className={tab === 'exercise' ? 'on' : ''} onClick={() => show('exercise')}>
          <CodeXml />
          {t('本题解法', 'Solution')}
        </button>
        <button className={tab === 'ai' ? 'on' : ''} onClick={() => show('ai')}>
          <Bot />
          {t('AI 对比', 'AI comparison')}
        </button>
      </div>
      {tab === 'original' ? (
        <>
          <p className="revision">
            {source.author} · {source.date}
            <a href={upstream + '/commit/' + source.sha} target="_blank" rel="noreferrer">
              {source.sha.slice(0, 7)} <ExternalLink size={14} />
            </a>
            {source.pr && (
              <a href={upstream + '/pull/' + source.pr} target="_blank" rel="noreferrer">
                PR #{source.pr} <ExternalLink size={14} />
              </a>
            )}
          </p>
          <div className="patch-name">{source.file}</div>
          <Diff excerpt={source.excerpt} />
          <p className="note">
            {t(
              '以上是原仓库的补丁节选。关卡简化了依赖与运行环境，可切换到「本题解法」查看可执行版本。',
              'These are excerpts from the upstream patch. The exercise isolates its behavior. See Solution for a runnable version.',
            )}
          </p>
        </>
      ) : (
        <>
          {tab === 'ai' && (
            <div className="ai-info">
              <p>
                {t(
                  'Codex 离线参考解法，生成时可见原补丁。这里用相同用例重新测试，比较通过数和代码改动。',
                  'This offline Codex example was written with the original patch visible. It is retested here on the same cases. Compare passes and changed lines.',
                )}
              </p>
              <div className="versus">
                <div>
                  <strong>{t('你', 'You')}</strong>
                  {task.tests.length}/{task.tests.length}
                  <code>
                    +{changed.add} −{changed.remove}
                  </code>
                </div>
                <div>
                  <strong>Codex</strong>
                  {benchmark?.error
                    ? t('出错', 'Error')
                    : benchmark
                      ? benchmark.passed + '/' + task.tests.length
                      : '…'}
                  <code>
                    +{aiChanges.add} −{aiChanges.remove}
                  </code>
                </div>
              </div>
            </div>
          )}
          <div className="patch-name">{tab === 'ai' ? 'codex.js' : 'solution.js'}</div>
          <Diff from={task.starter} to={tab === 'ai' ? task.ai : tab === 'mine' ? win.code : task.fix} />
        </>
      )}
    </div>
  )
}
