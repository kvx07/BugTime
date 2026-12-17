import { test, expect } from 'vitest'
import { createCanvas, loadImage } from '@napi-rs/canvas'
import { writeFileSync } from 'node:fs'
import { renderCard, badgeUrl } from '../src/card'
import { challenges } from '../src/challenges'

test('PNG export and profile badge with actual progress', async () => {
  const canvas = createCanvas(1200, 630)
  const backdrop = await loadImage('public/city.png')
  const task = challenges[0]
  const demo = {
    code: task.fix,
    seconds: 102,
    attempts: 2,
    finished: '2026-12-17',
    hint: false,
    revealed: false,
  }
  renderCard(
    canvas.getContext('2d') as unknown as CanvasRenderingContext2D,
    backdrop as unknown as HTMLImageElement,
    task,
    demo,
    { name: 'Demo', lang: 'zh' },
  )
  const png = canvas.toBuffer('image/png')
  expect(png.slice(1, 4).toString()).toBe('PNG')
  expect(png.length).toBeGreaterThan(50000)
  if (process.env.BUGTIME_DEMO_CARD) writeFileSync(process.env.BUGTIME_DEMO_CARD, png)
  const badge = decodeURIComponent(badgeUrl(12, challenges.length).split(',')[1])
  expect(badge).toContain('12 / ' + challenges.length)
  expect(badge).not.toContain('Demo')
})
