import { expect, test } from 'vitest'

import { readEnv, readFigmaEnv } from '../../server/env.ts'

test('readEnv requires the three agent vars', () => {
  expect(() => readEnv({})).toThrow('AGENT_BASE_URL is not set')
  expect(() => readEnv({ AGENT_BASE_URL: 'https://x/v1' })).toThrow(
    'AGENT_MODEL is not set',
  )
})

test('readEnv strips a trailing slash and defaults ports', () => {
  expect(
    readEnv({ AGENT_BASE_URL: 'https://x/v1/', AGENT_MODEL: 'm' }),
  ).toMatchObject({
    baseUrl: 'https://x/v1',
    model: 'm',
    apiKey: undefined,
    port: 6010,
    previewPort: 6011,
  })
})

test('reads optional credentials and port overrides', () => {
  expect(
    readEnv({
      AGENT_BASE_URL: 'https://x/v1',
      AGENT_MODEL: 'm',
      AGENT_API_KEY: 'test-key',
      SKETCH_PORT: '7010',
      SKETCH_PREVIEW_PORT: '7011',
    }),
  ).toMatchObject({
    apiKey: 'test-key',
    port: 7010,
    previewPort: 7011,
  })
})

test.each(['0', '65536', 'NaN', '6010.5'])(
  'rejects an invalid port %s',
  (port) => {
    expect(() =>
      readEnv({
        AGENT_BASE_URL: 'https://x/v1',
        AGENT_MODEL: 'm',
        SKETCH_PORT: port,
      }),
    ).toThrow('SKETCH_PORT')
  },
)

test('maxActive defaults to three and accepts an override', () => {
  expect(
    readEnv({ AGENT_BASE_URL: 'https://x/v1', AGENT_MODEL: 'm' }).maxActive,
  ).toBe(3)
  expect(
    readEnv({
      AGENT_BASE_URL: 'https://x/v1',
      AGENT_MODEL: 'm',
      SKETCH_MAX_ACTIVE: '16',
    }).maxActive,
  ).toBe(16)
})
test.each(['0', '17', 'NaN', '1.5', ''])(
  'rejects invalid maxActive %s',
  (value) => {
    expect(() =>
      readEnv({
        AGENT_BASE_URL: 'https://x/v1',
        AGENT_MODEL: 'm',
        SKETCH_MAX_ACTIVE: value,
      }),
    ).toThrow('SKETCH_MAX_ACTIVE')
  },
)

test('Figma is optional and accepts an API origin override without exposing its token', () => {
  expect(readFigmaEnv({})).toEqual({
    figmaToken: undefined,
    figmaApiUrl: 'https://api.figma.com',
  })
  expect(
    readFigmaEnv({
      FIGMA_TOKEN: '  fake-token  ',
      FIGMA_API_URL: 'http://127.0.0.1:6450/',
    }),
  ).toMatchObject({
    figmaToken: 'fake-token',
    figmaApiUrl: 'http://127.0.0.1:6450',
  })
})

test('agent settings do not carry the Figma route credentials', () => {
  const env = readEnv({
    AGENT_BASE_URL: 'https://x/v1',
    AGENT_MODEL: 'm',
    FIGMA_TOKEN: 'fake-token',
  })
  expect(env).not.toHaveProperty('figmaToken')
  expect(env).not.toHaveProperty('figmaApiUrl')
})

test('readEnv reads the host, stall interval and init debug flag', () => {
  const base = { AGENT_BASE_URL: 'https://x/v1', AGENT_MODEL: 'm' }
  expect(readEnv(base)).toMatchObject({
    host: '127.0.0.1',
    stallMs: 180000,
    debugInit: false,
  })
  expect(
    readEnv({
      ...base,
      SKETCH_HOST: '0.0.0.0',
      SKETCH_STALL_MS: '8000',
      SKETCH_DEBUG_INIT: '1',
    }),
  ).toMatchObject({ host: '0.0.0.0', stallMs: 8000, debugInit: true })
  for (const stall of ['0', '-1', 'invalid', 'Infinity'])
    expect(readEnv({ ...base, SKETCH_STALL_MS: stall }).stallMs).toBe(180000)
})
