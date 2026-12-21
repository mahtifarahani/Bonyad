// Times the per-write preview check: median of N runs on a copy of the scaffold demo.
// Usage: node --experimental-strip-types --no-warnings scripts/bench-write-check.ts [runs]
import { cp, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const runs = Number(process.argv[2] ?? 5)
const root = await mkdtemp(join(tmpdir(), 'sketch-bench-'))
process.env.SKETCH_STATE_DIR = join(root, '.sketch')
process.env.SKETCH_DEMOS_DIR = join(root, 'demos')
const { DEMOS_DIR, SCAFFOLD_DIR } = await import('../server/paths.ts')
const { checkPreview, closeBrowser } =
  await import('../server/preview/browser.ts')
const { lintDemo } = await import('../server/lint/lint.ts')
const { startPreviewServer } = await import('../server/preview/server.ts')
const { writeReport } = await import('../server/tools/preview-feedback.ts')

const chat = 'bench'
const demo = join(DEMOS_DIR, chat)
await cp(SCAFFOLD_DIR, demo, { recursive: true })
const server = await startPreviewServer(
  Number(process.env.SKETCH_BENCH_PORT ?? 6590),
  {
    cacheDir: join(root, 'cache'),
  },
)
// The same work Runner.check does for a write: browser load, then lint.
const deps = {
  demoOf: () => demo,
  check: async (_id: string, opts?: { static?: boolean }) => {
    const report =
      opts?.static === true
        ? {
            ok: true,
            empty: false,
            timedOut: false,
            buildErrors: [],
            runtimeErrors: [],
            consoleErrors: [],
          }
        : await checkPreview(`${server.origin}/demo/${chat}`)
    const design = await lintDemo(demo)
    return design.length
      ? {
          ...report,
          ok: false,
          buildErrors: [...report.buildErrors, ...design],
        }
      : report
  },
}
const write = writeReport as (...args: unknown[]) => Promise<string>
const median = (values: number[]) =>
  [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)]!
async function time(file: string, label: string) {
  const full = join(demo, file)
  const samples: number[] = []
  let text = ''
  for (let i = 0; i <= runs; i++) {
    await writeFile(
      full,
      `export function ${file.includes('Leaf') ? 'Leaf' : 'EmptyPage'}() {\n  return <p>${label} ${i}</p>;\n}\n`,
    )
    const start = performance.now()
    text = await write(chat, deps, false, file)
    if (i > 0) samples.push(performance.now() - start) // run 0 warms Vite
  }
  console.log(
    `${label}: median ${Math.round(median(samples))} ms [${samples.map((s) => Math.round(s)).join(', ')}] -> ${text.split('\n')[0]}`,
  )
}
try {
  await time('files/EmptyPage.tsx', 'mounted write')
  await time('files/Leaf.tsx', 'unmounted write')
} finally {
  await closeBrowser()
  await server.close()
  await rm(root, { recursive: true, force: true })
}
process.exit(0)
