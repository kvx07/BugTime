import Runner from './runner.worker.ts?worker'
import type { Check } from '../challenges/model'
import type { Report } from './sandbox'

export function run(source: string, tests: Check[], signal: AbortSignal): Promise<Report> {
  return new Promise((resolve) => {
    const worker = new Runner()
    const timer = window.setTimeout(() => fail('TIMEOUT'), 7000)
    const cancel = () => fail('CANCELLED')
    function finish(report: Report) {
      clearTimeout(timer)
      signal.removeEventListener('abort', cancel)
      worker.terminate()
      resolve(report)
    }
    function fail(error: string) {
      finish({ rows: [], passed: 0, error })
    }
    worker.onmessage = (event) => finish(event.data)
    worker.onerror = (event) => fail(event.message || 'WORKER')
    signal.addEventListener('abort', cancel, { once: true })
    worker.postMessage({ source, tests })
  })
}
