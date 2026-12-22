import { expect, test } from 'vitest'

import { fixHint } from '../../server/preview/error-text.ts'

const files = [
  'example.tsx',
  'files/Tickets.tsx',
  'files/components/TicketDialog.tsx',
]

test('a ReferenceError names the file and the fix', () => {
  expect(
    fixHint(
      'ReferenceError: columns is not defined\n    at Tickets (http://localhost:6731/demos/chat/files/Tickets.tsx?t=123:12:4)',
      files,
    ),
  ).toBe(
    'columns is used but not declared or imported in files/Tickets.tsx; define it or import it',
  )
  expect(
    fixHint(
      'files/Tickets.tsx:12:4: ReferenceError: columns is not defined',
      files,
    ),
  ).toBe(
    'columns is used but not declared or imported in files/Tickets.tsx; define it or import it',
  )
})

test('an unresolved import suggests the closest demo path', () => {
  expect(
    fixHint(
      'Failed to resolve import "./Ticktes" from "/app/demos/chat/files/List.tsx". Does the file exist?',
      files,
    ),
  ).toBe('closest existing path: files/Tickets.tsx')
  expect(
    fixHint(
      "design: files/List.tsx: import './Ticktes.tsx' is not allowed or does not resolve inside the demo; use an allowed preview package or a relative demo file.",
      files,
    ),
  ).toBe('closest existing path: files/Tickets.tsx')
})

test('an import of a file not written yet says to write it first', () => {
  expect(
    fixHint(
      'Failed to resolve import "../data/new-api.ts" from "files/components/Form.tsx"',
      files,
    ),
  ).toBe('write files/data/new-api.ts before the file that imports it')
  expect(
    fixHint(
      "design: example.tsx: import './new-routes' is not allowed or does not resolve inside the demo; use an allowed preview package or a relative demo file.",
      files,
    ),
  ).toBe('write new-routes before the file that imports it')
})

test('unrelated errors, unknown ReferenceError files and external imports get no invented fix', () => {
  for (const error of [
    'TypeError: cannot read properties of undefined',
    'ReferenceError: columns is not defined',
    'ReferenceError: columns is not defined\n    at library (/app/node_modules/pkg/Tickets.tsx:2:3)',
    'Failed to resolve import "missing-package" from "example.tsx"',
    'Failed to resolve import "../../outside" from "example.tsx"',
  ])
    expect(fixHint(error, files)).toBe('')
})

test('existing extensionless and directory imports do not get a write instruction', () => {
  for (const spec of [
    './files/Tickets',
    './files/components',
    './files/components/index',
  ]) {
    expect(
      fixHint(`Failed to resolve import "${spec}" from "example.tsx"`, [
        ...files,
        'files/components/index.tsx',
      ]),
    ).toBe('')
  }
})

test('closest paths are deterministic and must meet the distance threshold', () => {
  const error = 'Failed to resolve import "./abc" from "example.tsx"'
  expect(fixHint(error, ['xyz.tsx'])).toBe(
    'write abc before the file that imports it',
  )
  expect(fixHint(error, ['abd.tsx', 'abb.tsx'])).toBe(
    'closest existing path: abb.tsx',
  )
  expect(fixHint(error, ['abb.tsx', 'abd.tsx'])).toBe(
    'closest existing path: abb.tsx',
  )
})

test('a file-route id from apps/demo names the id a demo route has', () => {
  expect(
    fixHint(
      'Error: Invariant failed: Could not find an active match from "/(app)/orders/"',
      files,
    ),
  ).toBe(
    "a demo's route ids have no trailing slash: use getRouteApi('/(app)/orders')",
  )
})

test('a package the frame cannot resolve is not the demo’s mistake', () => {
  expect(
    fixHint(
      'Failed to resolve import "@bonyad/ravand/table" from "files/routes.tsx". Does the file exist?',
      files,
    ),
  ).toContain('the preview itself is broken')
})
