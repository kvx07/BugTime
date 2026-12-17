// Run after npm run check. Chromium uses a new, isolated profile for every scenario.
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { resolve, sep } from 'node:path'
import { chromium } from 'playwright-core'

const live = process.env.BUGTIME_URL
const root = live || 'https://bugtime.test/BugTime/'
const full = process.argv.includes('--full')
const browser = await chromium.launch({
  executablePath:
    process.env.CHROMIUM_PATH || (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined),
})
const failures = []
async function session({ mobile = false, offline = false, locale = 'en-US' } = {}, test) {
  const ctx = await browser.newContext({
    locale,
    viewport: mobile ? { width: 390, height: 844 } : { width: 1360, height: 900 },
    isMobile: mobile,
    hasTouch: mobile,
    serviceWorkers: 'block',
  })
  ctx.setDefaultTimeout(15000)
  ctx.on('page', (p) => p.on('pageerror', (e) => failures.push(e.message)))
  const entry = offline ? 'https://bugtime.test/BugTime.html' : root
  if (!live || offline) {
    if (offline) await ctx.setOffline(true)
    await ctx.route('**/*', async (route) => {
      const url = route.request().url()
      const file = resolve('dist', url.slice(root.length) || 'index.html')
      if (offline && url === entry) return route.fulfill({ path: 'portable/BugTime.html' })
      if (!offline && url.startsWith(root) && file.startsWith(resolve('dist') + sep))
        return route.fulfill({ path: file })
      failures.push('Unexpected request: ' + url.slice(0, 100))
      return route.abort()
    })
  }
  try {
    const page = await ctx.newPage()
    const response = await page.goto(entry)
    assert.equal(response.status(), 200)
    await page.locator('.hero-art').evaluate((image) => image.decode())
    assert.equal(await page.locator('.task-link').count(), 10)
    await test(page, entry)
    assert.deepEqual(failures, [])
  } finally {
    await ctx.close()
  }
}

async function edit(page, code) {
  await page.locator('.cm-content').click()
  await page.keyboard.press(process.platform === 'darwin' ? 'Meta+a' : 'Control+a')
  await page.keyboard.insertText(code)
}

async function historyTest(page) {
  await page.locator('.task-link').first().click()
  await page.waitForSelector('.test-row.fail')
  const starter = (await page.locator('.cm-line').allTextContents()).join('\n')
  await edit(page, 'function addMonths(){')
  await page.locator('.run:visible').click()
  await page.waitForSelector('.runtime-error')
  await edit(page, 'const draft = 1')
  await page.reload()
  await page.waitForSelector('.test-message')
  await page.locator('.editor-history').click()
  await page.locator('.history-bottom button').click()
  assert.equal(await page.locator('.cm-content').innerText(), 'function addMonths(){')
  await page.locator('.editor-undo').click()
  assert.equal(await page.locator('.cm-content').innerText(), 'const draft = 1')
  await edit(page, starter.replace('return utc.toISOString()', 'return month.toISOString()'))
  await page.locator('.run:visible').click()
  await page.locator('.victory .full').click()
  await page.locator('.diff-view .plus').first().waitFor()
  await page.locator('.review-history').click()
  assert.equal(await page.locator('.history-list button').count(), 3)
  await page.locator('.history-bottom button').click()
  await page.reload()
  await page.waitForSelector('.review-summary')
}

async function sprintTest(page, entry) {
  const results = new Map()
  for (let d = 17; d < (full ? 23 : 18); d++) {
    const seed = '2026-12-' + d
    await page.goto(entry + '#/sprint/' + seed + '?score=2')
    await page.waitForSelector('.friend-score')
    for (let i = 0; i < 5; i++) {
      await page.waitForSelector('.patch-option:enabled')
      const task = await page.locator('.sprint-meta>span:nth-child(2)').innerText()
      assert.equal(await page.locator('.patch-code mark').textContent(), '???', task)
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), task)
      await page
        .locator('.patch-option')
        .nth(i % 3)
        .click()
      await page.waitForSelector('.patch-feedback h3 span')
      if (i === 0 && d === 17) {
        await page.reload()
        await page.waitForSelector('.patch-feedback h3 span')
      }
      assert.equal(await page.locator('.patch-option:enabled').count(), 0)
      const correct = await page.locator('.patch-option.hit code').textContent()
      assert.equal(await page.locator('.patch-code mark').textContent(), correct, task)
      assert.equal(
        await page.locator('.failing-case').count(),
        await page.locator('.patch-option.miss').count(),
      )
      results.set(task, correct)
      await page.locator('.next-patch').click()
    }
    await page.waitForSelector('.rival-result')
    assert.equal(await page.locator('.sprint-review details').count(), 5)
    await page.locator('.sprint-score button').first().click()
    const download = page.locator('dialog a[download]')
    await download.waitFor()
    const text = await page.locator('.sprint-copy').inputValue()
    assert(text.includes('#/sprint/' + seed + '?score='))
    const [png] = await Promise.all([page.waitForEvent('download'), download.click()])
    assert.equal(await png.failure(), null)
    await page.locator('dialog .close').click()
  }
  assert.equal(results.size, full ? 30 : 5)
  if (entry === root) await inviteTest(page)
}

async function inviteTest(host) {
  await host.locator('.sprint-score button').last().click()
  await host.waitForSelector('.patch-option:enabled')
  const round = host.url()
  assert.match(round, /#\/sprint\/r[0-9a-f]{8}$/)
  await host.locator('.sprint-header .invite').click()
  const invite = await host.locator('.sprint-copy').inputValue()
  assert.equal(invite.split('\n').at(-1), round)
  await host.locator('dialog .close').click()
  const questions = []
  const question = async (player) => {
    await player.waitForSelector('.patch-option:enabled')
    const id = await player.locator('.sprint-meta>span:nth-child(2)').innerText()
    const choices = await player.locator('.patch-option code').allTextContents()
    return { id, choices }
  }
  for (let i = 0; i < 5; i++) {
    questions.push(await question(host))
    await host
      .locator('.patch-option')
      .nth(i % 3)
      .click()
    await host.locator('.next-patch').click()
  }
  const score = await host.locator('.sprint-score h1 strong').textContent()
  await host.locator('.sprint-score button').first().click()
  const replay = (await host.locator('.sprint-copy').inputValue()).split('\n').at(-1)
  assert.equal(replay, round + '?score=' + score[0])
  await session({ locale: 'zh-CN' }, async (friend) => {
    await friend.goto(replay)
    await friend.waitForSelector('.friend-score')
    for (let i = 0; i < 5; i++) {
      assert.deepEqual(await question(friend), questions[i])
      await friend.keyboard.press(String(1 + (i % 3)))
      await friend.waitForSelector('.next-patch')
      await friend.keyboard.press('Enter')
    }
    assert.equal(await friend.locator('.sprint-score h1 strong').textContent(), score)
    assert.match(await friend.locator('.rival-result').textContent(), /平局/)
  })
  console.log('Passed same-round replay across separate English and Chinese profiles.')
}

async function tabsTest(page, entry) {
  await page.goto(entry + '#/challenge/001')
  await page.waitForSelector('.test-row.fail')
  const other = await page.context().newPage()
  await other.goto(entry + '#/sprint/2026-12-17')
  await edit(page, 'const draft = 1')
  await other.locator('.patch-option').first().click()
  await other.waitForSelector('.patch-feedback')
  await page.locator('.source-line .bookmark').click()
  const profile = await page.evaluate(() => JSON.parse(localStorage.getItem('bugtime:player:1')))
  assert.equal(profile.entries.hours.draft.code, 'const draft = 1')
  assert.equal(profile.sprints['2026-12-17'].answers.length, 1)
  await other.goto(entry + '#/challenge/001')
  await edit(other, 'const draft = 2')
  await page.locator('.storage-conflict .primary').click()
  await page.locator('.cm-content').getByText('const draft = 2', { exact: true }).waitFor()
}

try {
  await session({}, historyTest)
  console.log('Passed desktop history, recovery, judge, review and reload.')
  await session({ mobile: true }, sprintTest)
  console.log('Passed mobile sprint, invite and PNG download for ' + (full ? 30 : 5) + ' bugs.')
  await session({}, tabsTest)
  console.log('Passed cross-tab save and draft resolution.')
  if (!live) {
    await session({ offline: true }, async (page, entry) => {
      await historyTest(page)
      await sprintTest(page, entry)
    })
    console.log('Passed standalone edition with no external resources.')
  }
} finally {
  await browser.close()
}
