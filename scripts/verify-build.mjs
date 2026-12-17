// Exercise the *built* worker and WASM assets, including the standalone, in Node.
// Only the message ports and local asset transport are supplied by this harness.
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads'
import { readFile, readdir } from 'node:fs/promises'
import { parseArgs } from 'node:util'
import { pathToFileURL } from 'node:url'
import { once } from 'node:events'
import assert from 'node:assert/strict'
import ts from 'typescript'

if (!isMainThread) {
  const fetchResource = globalThis.fetch
  globalThis.self = globalThis
  globalThis.WorkerGlobalScope = class {}
  globalThis.location = new URL(workerData)
  globalThis.fetch = async (input, options) => {
    if (String(input).startsWith('data:')) return fetchResource(input, options)
    const url = new URL(input)
    assert.equal(url.protocol, 'file:')
    assert(url.href.startsWith(pathToFileURL('dist/assets/').href))
    assert(url.pathname.endsWith('.wasm'))
    return new Response(await readFile(url), { headers: { 'Content-Type': 'application/wasm' } })
  }
  globalThis.postMessage = (value) => parentPort.postMessage(value)
  await import(workerData)
  parentPort.on('message', (data) => self.onmessage({ data }))
} else {
  const { values } = parseArgs({ options: { portable: { type: 'boolean' } } })
  let entry
  if (values.portable) {
    const html = await readFile('portable/BugTime.html', 'utf8')
    assert(!/<script[^>]+src=|href="\.\/|url\(\.\/|src="\.\/|new Worker\(new URL\(/.test(html))
    assert(html.includes('data:image/png;base64,'))
    const js = html.match(/<script type="module"[^>]*>([\s\S]*?)<\/script>/)[1]
    const tree = ts.createSourceFile('portable.mjs', js, ts.ScriptTarget.Latest, false, ts.ScriptKind.JS)
    assert.equal(tree.parseDiagnostics.length, 0)
    const worker = tree.statements
      .filter(ts.isVariableStatement)
      .flatMap((s) => s.declarationList.declarations.map((d) => d.initializer))
      .find(
        (n) =>
          n &&
          ts.isStringLiteral(n) &&
          n.text.includes('data:application/wasm;base64,') &&
          n.text.includes('.onmessage='),
      )
    assert(worker, 'Vite did not embed the complete worker')
    entry = 'data:text/javascript;base64,' + Buffer.from(worker.text).toString('base64')
  } else {
    const folder = 'dist/assets/'
    const asset = (await readdir(folder)).find(
      (name) => name.startsWith('runner.worker-') && name.endsWith('.js'),
    )
    assert(asset, 'Vite did not output a worker module')
    entry = pathToFileURL(folder + asset).href
  }
  const w = new Worker(new URL(import.meta.url), { workerData: entry })
  try {
    const ask = async (source, tests) => {
      const result = once(w, 'message', { signal: AbortSignal.timeout(10000) })
      w.postMessage({ source, tests })
      return (await result)[0]
    }
    const date = await ask('function iso(d) {return new Date(d).toISOString()}', [
      ['iso(0)', '1970-01-01T00:00:00.000Z'],
      ['typeof window', 'undefined'],
      ['Math.abs(-3)', -3],
    ])
    assert.deepEqual(
      [date.passed, date.rows.length, date.rows[2]?.actual],
      [2, 3, '3'],
      JSON.stringify(date),
    )
    const invalid = await ask('const x=;', [['x', 1]])
    assert.match(invalid.error, /SyntaxError/)
    const fixed = await ask('function solve(){return 42}', [['solve()', 42]])
    assert.equal(fixed.passed, 1)
    console.log(
      'Verified ' +
        (values.portable ? 'portable' : 'web') +
        ' worker, WASM, failing & passing cases, errors and recovery.',
    )
  } finally {
    await w.terminate()
  }
}
