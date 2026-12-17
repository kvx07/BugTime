import { newQuickJSWASMModuleFromVariant, newVariant } from 'quickjs-emscripten-core'
import variant from '@jitl/quickjs-wasmfile-release-sync'
import type { Check, Value } from '../challenges/model'

export interface Row {
  ok: boolean
  actual: string
  error?: string
  logs: string[]
}
export interface Report {
  rows: Row[]
  passed: number
  error?: string
}

export const MAX_SOURCE = 20000
export const loadEngine = (wasmLocation?: string) =>
  newQuickJSWASMModuleFromVariant(wasmLocation ? newVariant(variant, { wasmLocation }) : variant)
type Engine = Awaited<ReturnType<typeof loadEngine>>

function equal(a: unknown, b: Value): boolean {
  if (a === b) return true
  if (!a || !b || typeof a !== 'object' || typeof b !== 'object') return false
  if (Array.isArray(a) !== Array.isArray(b)) return false
  return (
    Object.keys(a).length === Object.keys(b).length &&
    Object.entries(b).every(
      ([k, value]) => Object.hasOwn(a, k) && equal((a as Record<string, unknown>)[k], value),
    )
  )
}

function shortError(e: unknown): string {
  const err = e as { name?: string; message?: string; stack?: string }
  if (typeof err?.message !== 'string') return String(e).slice(0, 500)
  const location = typeof err.stack === 'string' && err.stack.match(/solution\.js:(\d+)(:\d+)?/)
  const at = location ? ' · solution.js:' + Math.max(1, +location[1] - 1) + (location[2] || '') : ''
  return ((err.name || 'Error') + ': ' + err.message + at).slice(0, 500)
}

export function judge(engine: Engine, source: string, tests: Check[], budget = 800): Report {
  const rows: Row[] = []
  if (source.length > MAX_SOURCE) return { rows, passed: 0, error: 'SIZE' }
  const deadline = Date.now() + budget
  for (const [expression, expected] of tests) {
    const logs: string[] = []
    // One isolated VM per assertion. Globals and prototype edits cannot leak to the next test.
    const vm = engine.newContext()
    vm.runtime.setMemoryLimit(12 * 1024 * 1024)
    vm.runtime.setMaxStackSize(512 * 1024)
    vm.runtime.setInterruptHandler(() => Date.now() >= deadline)
    try {
      const logger = vm.newFunction('log', (...args) => {
        if (logs.length >= 10) return
        const message = args.slice(0, 8).map((arg) => {
          const val = vm.dump(arg)
          return typeof val === 'string'
            ? val
            : typeof val === 'object'
              ? JSON.stringify(val)
              : String(val)
        })
        logs.push(message.join(' ').slice(0, 512))
      })
      const consoleObj = vm.newObject()
      for (const name of ['log', 'debug', 'info', 'warn', 'error']) vm.setProp(consoleObj, name, logger)
      vm.setProp(vm.global, 'console', consoleObj)
      consoleObj.dispose()
      logger.dispose()
      const compiled = vm.evalCode('"use strict";\n' + source, 'solution.js', { type: 'global' })
      if (compiled.error) {
        const message = shortError(vm.dump(compiled.error))
        compiled.error.dispose()
        return { rows: [], passed: 0, error: message }
      }
      compiled.value.dispose()
      const result = vm.evalCode('(' + expression + ')', 'test.js', { type: 'global' })
      if (result.error) {
        const error = shortError(vm.dump(result.error))
        result.error.dispose()
        if (Date.now() >= deadline || /interrupted|out of memory/i.test(error))
          return { rows: [], passed: 0, error }
        rows.push({ ok: false, actual: '', error, logs })
      } else {
        const value = vm.dump(result.value)
        result.value.dispose()
        const display =
          (typeof value === 'number' && !Number.isFinite(value)) || typeof value === 'bigint'
            ? String(value)
            : (JSON.stringify(value) ?? String(value))
        rows.push({ ok: equal(value, expected), actual: display.slice(0, 1000), logs })
      }
    } finally {
      vm.dispose()
    }
  }
  return { rows, passed: rows.filter((row) => row.ok).length }
}
