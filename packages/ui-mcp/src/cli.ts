#!/usr/bin/env node
// `bonyad-ui`: the `ui_doctor` check on the command line.
//
//   bonyad-ui doctor [dir] [--src-dir <dir>] [--file <path>]... [--json]
import { runCli } from './doctor-cli.js'

// exitCode, not process.exit(): exiting at once would cut off a long --json output on a pipe.
process.exitCode = runCli(process.argv.slice(2))
