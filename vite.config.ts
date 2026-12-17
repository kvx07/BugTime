import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'
import { readFileSync, writeFileSync } from 'node:fs'

/** The portable edition can run directly from a local file without a server. */
export default defineConfig(({ mode }) => {
  const portable = mode === 'portable'
  const site = process.env.BUGTIME_SITE_URL
  return {
    plugins: [
      react(),
      {
        name: 'bugtime-link-preview',
        apply: 'build',
        transformIndexHtml() {
          if (portable || !site) return
          const image = new URL('link-preview.png', site)
          return [
            ['og:image', image.href],
            ['og:image:width', '1200'],
            ['og:image:height', '630'],
            ['og:image:alt', 'BugTime. Fix 30 real JavaScript bugs from 12 open-source projects.'],
          ].map(([property, content]) => ({ tag: 'meta', attrs: { property, content } }))
        },
      },
      ...(portable
        ? [
            viteSingleFile({ outputFileName: 'BugTime.html' }),
            {
              name: 'bugtime-portable',
              enforce: 'pre' as const,
              transform(src: string, id: string) {
                if (id.endsWith('/engine/run.ts')) {
                  return src.replace("runner.worker.ts?worker'", "runner.worker.ts?worker&inline'")
                }
              },
              closeBundle() {
                const path = 'portable/BugTime.html'
                let html = readFileSync(path, 'utf8')
                for (const [file, mime] of [
                  ['city.png', 'image/png'],
                  ['bug.svg', 'image/svg+xml'],
                  ['NOTICES.txt', 'text/plain'],
                ]) {
                  const data =
                    'data:' + mime + ';base64,' + readFileSync('public/' + file).toString('base64')
                  html = html.split('./' + file).join(data)
                }
                writeFileSync(path, html)
              },
            },
          ]
        : []),
    ],
    base: './',
    worker: { format: 'es' as const, rollupOptions: { output: { inlineDynamicImports: portable } } },
    build: portable ? { outDir: 'portable', copyPublicDir: false } : undefined,
    optimizeDeps: { entries: ['index.html'], exclude: ['@jitl/quickjs-wasmfile-release-sync'] },
  }
})
