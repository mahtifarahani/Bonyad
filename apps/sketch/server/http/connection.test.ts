import type { Context } from 'hono'

import { describe, expect, it } from 'vitest'

import { AGENT_CONNECTION_HEADER } from '../../shared/protocol.ts'
import { readConnection } from './connection.ts'

function contextWithConnection(payload: unknown): Context {
  const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url')
  return {
    req: {
      header: (name: string) =>
        name === AGENT_CONNECTION_HEADER ? encoded : undefined,
    },
  } as unknown as Context
}

describe('readConnection', () => {
  it.each([
    ['http://localhost:11434', 'http://localhost:11434'],
    ['http://127.0.0.1:8080/', 'http://127.0.0.1:8080'],
    ['https://api.example.com', 'https://api.example.com'],
  ])('allows %s', (baseUrl, expected) => {
    expect(readConnection(contextWithConnection({ baseUrl }))).toEqual({
      baseUrl: expected,
    })
  })

  it.each([
    'file:///etc/passwd',
    'http://169.254.169.254/latest/meta-data/',
    'http://[::ffff:169.254.169.254]/',
    'http://[fe80::1]/',
    'http://0.0.0.0:8080',
    'http://metadata.google.internal/',
    'http://metadata.google.internal./',
  ])('blocks %s', (baseUrl) => {
    expect(() => readConnection(contextWithConnection({ baseUrl }))).toThrow(
      /unsupported or blocked host/,
    )
  })
})
