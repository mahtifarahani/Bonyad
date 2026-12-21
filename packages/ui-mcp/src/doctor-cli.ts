// `bonyad-ui doctor`: the same check as the `ui_doctor` tool, for people and CI.
import { resolve } from 'node:path'

import { doctor, formatFindings } from './doctor.js'

export const USAGE = `Usage:
  bonyad-ui doctor [dir] [--src-dir <dir>] [--file <path>]... [--json]
  bonyad-ui --help

Checks an app's @bonyad/ui setup and source (dir: the folder with package.json, default ".").
  --src-dir <dir>  the source folder, relative to dir (default: src, else app)
  --file <path>    lint only this source file (repeatable; setup checks still run)
  --json           print { errors, warnings, findings } as JSON
  -h, --help       show this help

Exit code: 0 without errors, 1 with errors, 2 on a usage error.`

export interface CliIo {
  stdout: (text: string) => void
  stderr: (text: string) => void
  cwd: string
}

const defaultIo: CliIo = {
  stdout: (text) => console.log(text),
  stderr: (text) => console.error(text),
  cwd: process.cwd(),
}

const VALUE_FLAGS = new Set(['src-dir', 'file'])
const BOOLEAN_FLAGS = new Set(['json', 'help'])

/** Runs `bonyad-ui` with `args` (without `node` and the script) and returns the exit code. */
export function runCli(args: string[], io: CliIo = defaultIo): number {
  const fail = (message: string) => {
    io.stderr(`${message}\n\n${USAGE}`)
    return 2
  }
  const positional: string[] = []
  const files: string[] = []
  let srcDir: string | undefined
  let json = false
  let help = false
  for (let i = 0; i < args.length; i++) {
    const arg = args[i]!
    if (arg === '-h') {
      help = true
      continue
    }
    if (!arg.startsWith('--')) {
      positional.push(arg)
      continue
    }
    const [key, inline] = arg.slice(2).split(/=(.*)/s) as [string, string?]
    if (BOOLEAN_FLAGS.has(key) && inline === undefined) {
      if (key === 'json') json = true
      else help = true
    } else if (VALUE_FLAGS.has(key)) {
      const value = inline ?? args[++i]
      if (value === undefined || value === '' || value.startsWith('--'))
        return fail(`--${key} expects a value.`)
      if (key === 'file') files.push(value)
      else srcDir = value
    } else return fail(`Unknown option ${arg}.`)
  }

  if (help || !positional.length) {
    if (help) {
      io.stdout(USAGE)
      return 0
    }
    return fail('Missing a command.')
  }
  const [command, dir, ...extra] = positional
  if (command !== 'doctor') return fail(`Unknown command "${command}".`)
  if (extra.length) return fail(`Unexpected argument "${extra[0]}".`)

  const appDir = resolve(io.cwd, dir ?? '.')
  const findings = doctor(appDir, {
    ...(srcDir !== undefined ? { srcDir } : {}),
    // Paths on the command line are relative to where it runs.
    ...(files.length ? { files: files.map((f) => resolve(io.cwd, f)) } : {}),
  })
  const errors = findings.filter((f) => f.level === 'error').length
  const warnings = findings.filter((f) => f.level === 'warn').length
  io.stdout(
    json
      ? JSON.stringify({ errors, warnings, findings }, null, 2)
      : formatFindings(findings),
  )
  return errors ? 1 : 0
}
