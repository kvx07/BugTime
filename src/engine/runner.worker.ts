import wasm from '@jitl/quickjs-wasmfile-release-sync/wasm?url'
import { judge, loadEngine } from './sandbox'
import type { Check } from '../challenges/model'

const ready = loadEngine(new URL(wasm, self.location.href).href)
self.onmessage = async (event: MessageEvent<{ source: string; tests: Check[] }>) => {
  try {
    const { source, tests } = event.data
    self.postMessage(judge(await ready, source, tests))
  } catch (error) {
    self.postMessage({ rows: [], passed: 0, error: String(error).slice(0, 500) })
  }
}
