import { describe, expect, test } from 'vitest'
import { judge, loadEngine } from '../src/engine/sandbox'

const engine = await loadEngine()
describe('QuickJS sandbox', () => {
  test('no DOM, network, Node or host worker objects', () => {
    const r = judge(engine, '', [
      [
        '[typeof window, typeof fetch, typeof process, typeof self, typeof postMessage]',
        Array(5).fill('undefined'),
      ],
    ])
    expect(r.passed).toBe(1)
  })
  test('fresh state for every assertion and console capture', () => {
    const r = judge(engine, 'let x = 0; console.log("start", x)', [
      ['++x', 1],
      ['++x', 1],
    ])
    expect(r.passed).toBe(2)
    expect(r.rows[0].logs).toEqual(['start 0'])
  })
  test('interrupts loops and recovers', () => {
    expect(judge(engine, 'for(;;){}', [['1', 1]], 50).error).toMatch(/interrupted/)
    expect(judge(engine, 'function f(){while(1){}}', [['f()', 1]], 50).error).toMatch(/interrupted/)
    expect(judge(engine, 'const a = 42', [['a', 42]]).passed).toBe(1)
  })
  test('compilation & runtime errors', () => {
    expect(judge(engine, 'let a = ;', [['a', 1]]).error).toMatch(/SyntaxError/)
    expect(judge(engine, '', [['missing()', 1]]).rows[0].error).toMatch(/ReferenceError/)
  })
  test('types, object keys, and non-finite values', () => {
    const r = judge(engine, '', [
      ['false', 'false'],
      ['NaN', null],
      ['undefined', null],
      ['({b: 2, a: 1})', { a: 1, b: 2 }],
    ])
    expect(r.rows.map((x) => x.ok)).toEqual([false, false, false, true])
  })
})
