// @vitest-environment jsdom
import { beforeAll, beforeEach, afterEach, expect, test, vi } from 'vitest'
import { screen, render, fireEvent, waitFor, cleanup, within, act } from '@testing-library/react'
import App from '../src/App'
import { challenges } from '../src/challenges'
import { storageKey, initial, type Profile } from '../src/profile'
import type { Check } from '../src/challenges/model'
import { EditorView } from '@codemirror/view'

// These tests exercise the real editor and WASM judge. The transport is
// replaced because JSDOM has no Worker. See scripts/verify-build.mjs for the built worker.
vi.mock('../src/engine/run', async () => {
  const { loadEngine, judge } = await import('../src/engine/sandbox')
  const engine = await loadEngine()
  return { run: async (src: string, tests: Check[]) => judge(engine, src, tests) }
})
const player = (): Profile => JSON.parse(localStorage.getItem(storageKey)!)
const click = (text: string) => fireEvent.click(screen.getByText(text))
const load = async (hash: string) => {
  await act(async () => {
    history.replaceState(null, '', hash)
    window.dispatchEvent(new HashChangeEvent('hashchange'))
  })
}
function edit(src: string) {
  const view = EditorView.findFromDOM(document.querySelector('.cm-editor')!)!
  act(() => view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: src } }))
}
beforeAll(() => {
  vi.spyOn(navigator, 'language', 'get').mockReturnValue('zh-CN')
  window.scrollTo = vi.fn()
  Element.prototype.scrollIntoView = vi.fn()
  Range.prototype.getClientRects = () => [] as unknown as DOMRectList
  Range.prototype.getBoundingClientRect = () => new DOMRect()
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true
  }
  HTMLDialogElement.prototype.close = function () {
    this.open = false
  }
})
beforeEach(() => {
  history.replaceState(null, '', '#/')
  localStorage.clear()
})
afterEach(cleanup)
test('the first visit follows browser language, then respects the saved choice', () => {
  const locale = vi.spyOn(navigator, 'language', 'get').mockReturnValue('en-GB')
  render(<App />)
  expect(player().lang).toBe('en')
  fireEvent.click(screen.getByRole('button', { name: '中文' }))
  cleanup()
  render(<App />)
  expect(player().lang).toBe('zh')
  locale.mockReturnValue('zh-CN')
})
test('the lobby displays the preloaded artwork directly, including inline images', () => {
  const preload = document.createElement('link')
  preload.id = 'city'
  preload.rel = 'preload'
  preload.as = 'image'
  preload.href =
    'data:image/png;base64,' +
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII='
  document.head.append(preload)
  try {
    render(<App />)
    const image = document.querySelector<HTMLImageElement>('img.hero-art')
    expect(image?.src).toBe(preload.href)
    expect(image?.alt).toBe('')
  } finally {
    preload.remove()
  }
})
test('search, filters, page navigation and bookmarks', async () => {
  render(<App />)
  expect(document.querySelectorAll('.task-link').length).toBe(10)
  click('2')
  expect(document.querySelector('.task-no')!.textContent).toBe('011')
  fireEvent.change(screen.getByRole('textbox'), { target: { value: 'React' } })
  expect(document.querySelectorAll('.task-link').length).toBe(4)
  click('全部难度')
  fireEvent.click(screen.getByRole('button', { name: '困难' }))
  expect(document.querySelectorAll('.task-link').length).toBe(1)
  fireEvent.click(document.querySelector('.bookmark')!)
  expect(player().entries.paths.saved).toBe(true)
  await load('#/saved')
  expect(document.querySelectorAll('.task-link').length).toBe(1)
  fireEvent.click(document.querySelector('.bookmark')!)
  expect(screen.getByText('还没有收藏')).toBeTruthy()
  fireEvent.click(screen.getByRole('button', { name: 'English' }))
  expect(screen.getByText('No saved challenges yet')).toBeTruthy()
  fireEvent.click(screen.getByTitle('Dark mode'))
  expect(document.documentElement.dataset.theme).toBe('dark')
})
test('failing baseline, live code, success, review, AI rerun, retry & resume', async () => {
  render(<App />)
  await load('#/challenge/001')
  await screen.findByText('测试结果', {}, { timeout: 7000 })
  await waitFor(() => expect(document.querySelectorAll('.test-row.fail').length).toBeGreaterThan(0))
  expect(document.querySelector('.assertions .fail')!.textContent).toContain('20:31')
  edit('function broken() {')
  fireEvent.click(document.querySelector('.work-head .run')!)
  await waitFor(() =>
    expect(document.querySelector('.runtime-error')?.textContent).toContain('SyntaxError'),
  )
  edit(challenges[0].fix)
  fireEvent.click(document.querySelector('.work-head .run')!)
  const dialog = await screen.findByRole('dialog')
  expect(within(dialog).getByText('修复成功！')).toBeTruthy()
  expect(player().entries.hours.win?.attempts).toBe(2)
  click('对照原始补丁')
  expect(document.querySelector('.diff-view .plus')!.textContent).toContain('.$d')
  click('AI 对比')
  await waitFor(() =>
    expect(document.querySelector('.versus>div:last-child')?.textContent).toContain('6/6'),
  )
  click('再练一次')
  click('重新开始')
  await waitFor(() => expect(document.querySelector('.cm-content')).toBeTruthy())
  edit('function addMonths(){return 12}')
  await load('#/')
  expect(player().entries.hours.draft?.code).toContain('return 12')
  await load('#/challenge/001')
  await waitFor(() => expect(document.querySelector('.cm-content')?.textContent).toContain('return 12'))
  fireEvent.click(screen.getByTitle('重置代码'))
  click('确认重置')
  await waitFor(() =>
    expect(document.querySelector('.cm-content')?.textContent).toContain('month.setUTCMonth'),
  )
})
test('hints, reveal and practice, then progress and player settings', async () => {
  render(<App />)
  await load('#/challenge/002')
  await screen.findByText('解题提示')
  click('解题提示')
  expect(player().entries.scale.draft?.hint).toBe(true)
  click('查看参考解法')
  click('进入练习')
  expect(document.querySelector('.solution pre')!.textContent).toBe(challenges[1].fix)
  edit(challenges[1].fix)
  fireEvent.click(document.querySelector('.work-head .run')!)
  expect(await screen.findByText('练习完成', { selector: 'dialog h2' })).toBeTruthy()
  expect(player().days).toEqual([])
  await load('#/progress')
  expect(screen.getByText('已练习')).toBeTruthy()
  fireEvent.click(document.querySelector('.stat-person')!)
  fireEvent.change(screen.getByLabelText('昵称'), { target: { value: 'Mika' } })
  click('保存设置')
  expect(player().name).toBe('Mika')
})
test('restored drafts only run on explicit action', async () => {
  const draft = {
    code: 'throw Error("only-on-demand")',
    seconds: 1,
    attempts: 0,
    hint: false,
    revealed: false,
  }
  localStorage.setItem(storageKey, JSON.stringify({ ...initial, entries: { hours: { draft } } }))
  history.replaceState(null, '', '#/challenge/001')
  render(<App />)
  expect(await screen.findByText('运行测试以检查你的修复。')).toBeTruthy()
  fireEvent.click(document.querySelector('.work-head .run')!)
  await waitFor(() =>
    expect(document.querySelector('.runtime-error')?.textContent).toContain('only-on-demand'),
  )
})
test('history restores a failed run without executing, then undo and redo recover the draft', async () => {
  render(<App />)
  await load('#/challenge/001')
  await waitFor(() => expect(document.querySelector('.test-row.fail')).toBeTruthy())
  expect(player().entries.hours.runs).toBeUndefined()
  edit("throw Error('try one')")
  fireEvent.click(document.querySelector('.work-head .run')!)
  await waitFor(() => expect(player().entries.hours.runs).toHaveLength(1))
  edit("throw Error('try two')")
  fireEvent.click(document.querySelector('.work-head .run')!)
  await waitFor(() => expect(player().entries.hours.runs).toHaveLength(2))
  edit('const unsaved = true')
  fireEvent.click(screen.getByTitle('运行历史'))
  expect(document.querySelector('.history-preview .plus')?.textContent).toContain('try two')
  fireEvent.click(document.querySelectorAll('.history-list button')[1])
  click('完整代码')
  expect(document.querySelector('.snapshot-source')?.textContent).toContain('try one')
  click('恢复此版本')
  expect(player().entries.hours.draft?.code).toContain('try one')
  expect(screen.getByText('运行测试以检查你的修复。')).toBeTruthy()
  fireEvent.click(screen.getByRole('button', { name: 'English' }))
  fireEvent.click(screen.getByTitle('Undo'))
  expect(player().entries.hours.draft?.code).toBe('const unsaved = true')
  fireEvent.click(screen.getByTitle('Redo'))
  expect(player().entries.hours.draft?.code).toContain('try one')
  expect(player().entries.hours.draft?.attempts).toBe(2)
})

test('restoring a practice snapshot after retry cannot earn an independent win', async () => {
  render(<App />)
  await load('#/challenge/001')
  await waitFor(() => expect(document.querySelector('.test-row.fail')).toBeTruthy())
  click('查看参考解法')
  click('进入练习')
  edit(challenges[0].fix)
  fireEvent.click(document.querySelector('.work-head .run')!)
  await screen.findByText('练习完成', { selector: 'dialog h2' })
  click('对照原始补丁')
  click('再练一次')
  click('重新开始')
  await waitFor(() => expect(document.querySelector('.test-row.fail')).toBeTruthy())
  fireEvent.click(screen.getByTitle('运行历史'))
  click('恢复并进入练习')
  expect(player().entries.hours.draft?.revealed).toBe(true)
  fireEvent.click(document.querySelector('.work-head .run')!)
  await screen.findByText('练习完成', { selector: 'dialog h2' })
  expect(player().entries.hours.win?.revealed).toBe(true)
  expect(player().days).toHaveLength(0)
})

test('a shared five-bug sprint runs real patches, persists feedback and links to coding practice', async () => {
  const { sprintDeck } = await import('../src/sprint')
  const deck = sprintDeck('2026-12-17')
  render(<App />)
  await load('#/sprint/2026-12-17?score=2')
  await screen.findByText('好友 2/5')
  for (let i = 0; i < deck.length; i++) {
    const { task, order } = deck[i]
    expect(document.querySelector('.patch-code mark')?.textContent).toBe('???')
    const choice = order.indexOf(i ? 0 : 1)
    fireEvent.keyDown(window, { key: String(choice + 1) })
    await waitFor(() => expect(document.querySelector('.patch-feedback')).toBeTruthy())
    expect(document.querySelector('.patch-code mark')?.textContent).not.toBe('???')
    expect(document.querySelector('.failing-case') !== null).toBe(i === 0)
    expect(player().sprints?.['2026-12-17'].answers).toHaveLength(i + 1)
    expect(document.querySelector('.patch-feedback h3')?.textContent).toContain('/' + task.tests.length)
    if (i === 0) {
      cleanup()
      render(<App />)
      await waitFor(() => expect(document.querySelector('.failing-case')).toBeTruthy())
      expect((document.querySelector('.patch-option') as HTMLButtonElement).disabled).toBe(true)
    }
    fireEvent.click(document.querySelector('.next-patch')!)
  }
  expect(player().entries).toEqual({})
  expect(player().days).toEqual([])
  expect(document.querySelector('.sprint-score strong')?.textContent).toBe('4/5')
  expect(document.querySelector('.rival-result')?.textContent).toContain('你赢了')
  expect(document.querySelectorAll('.sprint-review details').length).toBe(5)
  await load('#/challenge/002')
  await screen.findByText('返回速答')
  await load('#/progress')
  expect(document.querySelector('.sprint-log-games a')?.getAttribute('href')).toBe('#/sprint/2026-12-17')
})
test('a confirmed legacy import repairs malformed storage without overwriting it on page load', async () => {
  const broken = '{"invalid":'
  localStorage.setItem(storageKey, broken)
  const backup: Profile = {
    ...initial,
    name: 'Legacy player',
    entries: { hours: { saved: true } },
  }
  render(<App />)
  expect(screen.getByRole('alert').textContent).toContain('本机存储不可用')
  expect(localStorage.getItem(storageKey)).toBe(broken)
  fireEvent.click(screen.getByRole('button', { name: '个人设置' }))
  const input = document.querySelector('input[type="file"]')!
  const json = JSON.stringify(backup)
  fireEvent.change(input, { target: { files: [{ size: json.length, text: async () => json }] } })
  await screen.findByText('确认覆盖')
  expect(localStorage.getItem(storageKey)).toBe(broken)
  click('确认覆盖')
  expect(player()).toEqual(backup)
  expect(screen.queryByRole('alert')).toBeNull()
  cleanup()
  render(<App />)
  expect(screen.getByTitle('Legacy player')).toBeTruthy()
  expect(player().entries.hours.saved).toBe(true)
})
