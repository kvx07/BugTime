import { useState } from 'react'
import {
  AlertCircle,
  Check,
  ChevronDown,
  CircleCheck,
  CircleX,
  LoaderCircle,
  PanelBottomClose,
  PanelBottomOpen,
  Terminal,
  X,
} from 'lucide-react'
import { usePlayer } from '../context'
import type { Challenge } from '../challenges/model'
import type { Report } from '../engine/sandbox'

type Props = {
  task: Challenge
  report?: Report
  pending: boolean
  dirty: boolean
  expanded: boolean
  toggle: () => void
}
export default function TestConsole({ task, report, pending, dirty, expanded, toggle }: Props) {
  const { t } = usePlayer()
  const first = report?.rows.findIndex((row) => !row.ok) ?? 0
  const [active, choose] = useState(Math.max(0, first))
  const err = report?.error ?? ''
  const error =
    err === 'TIMEOUT' || /interrupted/.test(err)
      ? t(
          '运行超时。检查是否有未结束的循环或递归。',
          'Execution timed out. Check for an endless loop or recursion.',
        )
      : err === 'SIZE'
        ? t('代码不能超过 20,000 个字符。', 'The source size limit is 20,000 characters.')
        : err === 'WORKER'
          ? t('无法加载本地运行器，请刷新页面重试。', 'Runner unavailable. Refresh and try again.')
          : err
  const label = expanded ? t('还原测试面板', 'Restore results') : t('展开测试面板', 'Expand results')
  return (
    <section className="console">
      <div className="console-bar">
        <span>
          <Terminal size={17} />
          {t('测试结果', 'Test results')}
        </span>
        <div className="console-stats" role="status">
          {pending ? (
            <>
              <LoaderCircle className="spinning" />
              {t('运行中', 'Running')}
            </>
          ) : dirty ? (
            t('代码已修改，请重新运行', 'Edited · run again')
          ) : (
            report &&
            (error ? (
              <span className="fail">{t('运行出错', 'Error')}</span>
            ) : (
              <>
                <span className="pass">
                  <Check />
                  {report.passed} {t('通过', 'passed')}
                </span>
                {task.tests.length !== report.passed && (
                  <span className="fail">
                    <X />
                    {task.tests.length - report.passed} {t('失败', 'failed')}
                  </span>
                )}
              </>
            ))
          )}
        </div>
        <button className="icon-btn expand" onClick={toggle} title={label} aria-label={label}>
          {expanded ? <PanelBottomClose /> : <PanelBottomOpen />}
        </button>
      </div>
      <div className="test-body">
        {error ? (
          <div role="alert" className="runtime-error">
            <AlertCircle />
            {error}
          </div>
        ) : !report ? (
          <p className="test-message">
            {pending
              ? t('正在运行用例…', 'Running cases…')
              : t('运行测试以检查你的修复。', 'Run tests to check your changes.')}
          </p>
        ) : (
          report.rows.map((row, i) => {
            const [input, expected] = task.tests[i]
            return (
              <article className={'test-row ' + (row.ok ? 'pass' : 'fail')} key={i}>
                <button aria-expanded={active === i} onClick={() => choose(i === active ? -1 : i)}>
                  {row.ok ? <CircleCheck /> : <CircleX />}
                  <span>
                    {t('用例', 'Case')} {i + 1}
                  </span>
                  <code dir="ltr">{input}</code>
                  <ChevronDown />
                </button>
                {active === i && (
                  <div className="assertions">
                    <div>
                      <span>{t('输入', 'Input')}</span>
                      <code>{input}</code>
                    </div>
                    <div>
                      <span>{t('预期', 'Expected')}</span>
                      <code className="pass">{JSON.stringify(expected)}</code>
                    </div>
                    <div>
                      <span>{t('实际', 'Actual')}</span>
                      <code className={row.ok ? 'pass' : 'fail'}>{row.error || row.actual}</code>
                    </div>
                    {row.logs.length > 0 && (
                      <div>
                        <span>Console</span>
                        <code>{row.logs.join('\n')}</code>
                      </div>
                    )}
                  </div>
                )}
              </article>
            )
          })
        )}
      </div>
    </section>
  )
}
