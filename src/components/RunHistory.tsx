import { useState } from 'react'
import { Check, Clock3, FileCode2, GitCompare, History, RotateCcw } from 'lucide-react'
import type { Challenge } from '../challenges/model'
import { clock } from '../profile'
import { type Checkpoint, historyLimit } from '../runHistory'
import { usePlayer } from '../context'
import { Modal } from './Common'
import { Diff } from './Diff'

type Props = {
  task: Challenge
  current: string
  runs: Checkpoint[]
  practicing: boolean
  close: () => void
  restore?: (code: string, point?: Checkpoint) => void
}

export default function RunHistory({ task, current, runs, practicing, restore, close }: Props) {
  const { p, t } = usePlayer()
  const [index, pick] = useState(runs.length - 1)
  const [compare, mode] = useState<'previous' | 'current' | 'code'>(runs.length ? 'previous' : 'code')
  const point = runs[index]
  const code = point?.code ?? task.starter
  const previous = runs[index - 1]
  const original = compare === 'current' ? current : (previous?.code ?? task.starter)
  const title = t('运行历史', 'Run history')
  const initial = t('初始代码', 'Starter')
  const attempt = (n: number) => t('第 ' + n + ' 次运行', 'Run ' + n)
  const outcome = (run: Checkpoint) => {
    switch (run.error) {
      case 'syntax':
        return t('语法错误', 'Syntax error')
      case 'timeout':
        return t('超时', 'Timeout')
      case 'execution':
        return t('运行错误', 'Runtime error')
      default:
        return run.passed + '/' + task.tests.length
    }
  }
  const format = (d: number) =>
    new Date(d).toLocaleString(p.lang === 'zh' ? 'zh-CN' : 'en-GB', {
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    })
  return (
    <Modal title={title} close={close} wide>
      <div className="history-content">
        <p className="history-intro">
          {t(
            '每题最多保留最近 ' + historyLimit + ' 次手动运行。长代码可能保留较少版本。',
            'Up to ' +
              historyLimit +
              ' recent manual runs per bug. Long edits may leave fewer versions.',
          )}
        </p>
        <div className="history-layout">
          <div className="history-list" role="group" aria-label={t('选择运行记录', 'Choose a run')}>
            {runs
              .map((run, i) => (
                <button key={i} onClick={() => pick(i)} aria-pressed={index === i}>
                  <span>
                    {attempt(run.attempt)}
                    <b className={run.passed === task.tests.length ? 'pass' : 'fail'}>{outcome(run)}</b>
                  </span>
                  <small>{format(run.time)}</small>
                </button>
              ))
              .reverse()}
            <button
              aria-pressed={!point}
              onClick={() => {
                pick(-1)
                if (compare === 'previous') mode('code')
              }}
            >
              <span>
                <FileCode2 size={15} />
                {initial}
              </span>
              <small>solution.js</small>
            </button>
          </div>
          <div className="history-panel">
            <div className="history-head">
              <strong>{point ? attempt(point.attempt) : initial}</strong>
              {point && (
                <span>
                  <Clock3 size={14} />
                  {clock(point.seconds)}
                </span>
              )}
              {point?.practice && <small>{t('练习', 'Practice')}</small>}
            </div>
            {point && (
              <div className="history-stats">
                {point.error ? (
                  <span className="fail">{outcome(point)}</span>
                ) : (
                  <>
                    <span className={point.passed === task.tests.length ? 'pass' : 'fail'}>
                      {outcome(point)} {t('通过', 'passed')}
                    </span>
                    {point.firstFail !== -1 && (
                      <code>
                        {t('首个失败用例', 'First failure')} · {task.tests[point.firstFail][0]}
                      </code>
                    )}
                  </>
                )}
              </div>
            )}
            <div className="history-tabs">
              {point && (
                <button aria-pressed={compare === 'previous'} onClick={() => mode('previous')}>
                  <History size={15} />
                  {previous ? t('比上次', 'Previous') : t('比初始', 'Starter')}
                </button>
              )}
              <button aria-pressed={compare === 'current'} onClick={() => mode('current')}>
                <GitCompare size={15} />
                {t('比当前', 'Current')}
              </button>
              <button aria-pressed={compare === 'code'} onClick={() => mode('code')}>
                <FileCode2 size={15} />
                {t('完整代码', 'Full code')}
              </button>
            </div>
            <div key={index + '-' + compare} className="history-preview">
              {compare === 'code' ? (
                <pre className="snapshot-source">{code || t('空文件', 'Empty file')}</pre>
              ) : (
                <>
                  <div className="patch-name">
                    {compare === 'current'
                      ? t('当前代码', 'Current code')
                      : previous
                        ? attempt(previous.attempt)
                        : initial}{' '}
                    → {point ? attempt(point.attempt) : initial}
                  </div>
                  {original === code ? (
                    <div className="same-code">
                      <Check size={17} />
                      {t('代码相同', 'Identical code')}
                    </div>
                  ) : (
                    <Diff from={original} to={code} />
                  )}
                </>
              )}
            </div>
          </div>
        </div>
        {!runs.length && (
          <p className="note">
            {t(
              '点击「运行测试」后，这里会出现代码和通过数。',
              'Run tests to capture the code and number of tests passed.',
            )}
          </p>
        )}
        <div className="history-bottom">
          {restore && (
            <p>
              {point?.practice && !practicing
                ? t(
                    '此版本查看过解法。恢复后本轮会变成练习。',
                    'This snapshot used the solution. Restoring it makes this round practice.',
                  )
                : t(
                    '恢复只替换代码，可撤销。计时和次数不变。',
                    'Restore edits only the code. You can undo it. Time and runs stay unchanged.',
                  )}
            </p>
          )}
          {restore ? (
            <button
              className="btn primary"
              onClick={() => restore(code, point)}
              disabled={code === current}
            >
              <RotateCcw />
              {point?.practice && !practicing
                ? t('恢复并进入练习', 'Restore as practice')
                : t('恢复此版本', 'Restore code')}
            </button>
          ) : (
            <button className="btn light" onClick={close}>
              {t('返回复盘', 'Back to review')}
            </button>
          )}
        </div>
      </div>
    </Modal>
  )
}
