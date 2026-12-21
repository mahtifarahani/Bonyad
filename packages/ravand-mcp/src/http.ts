#!/usr/bin/env node
// The same server over stateless Streamable HTTP, for hosted use. Env: PORT (default 3940), MCP_PATH
// (default /mcp). Read-only and unauthenticated: put TLS and auth in front of it.
import {
  createServer as createHttpServer,
  type IncomingMessage,
} from 'node:http'

import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js'

import { createServer } from './server.js'

const PORT = Number(process.env.PORT ?? 3940)
const MCP_PATH = process.env.MCP_PATH ?? '/mcp'

const MAX_BODY_BYTES = 1024 * 1024

async function readBody(req: IncomingMessage) {
  if (Number(req.headers['content-length']) > MAX_BODY_BYTES)
    return { status: 413 as const, message: 'Request body exceeds 1 MB' }

  const chunks: Buffer[] = []
  let bytes = 0
  for await (const chunk of req.iterator({
    destroyOnReturn: false,
  }) as AsyncIterable<Buffer>) {
    bytes += chunk.length
    if (bytes > MAX_BODY_BYTES)
      return { status: 413 as const, message: 'Request body exceeds 1 MB' }
    chunks.push(chunk)
  }
  try {
    return {
      body: JSON.parse(
        Buffer.concat(chunks, bytes).toString('utf8'),
      ) as unknown,
    }
  } catch {
    return { status: 400 as const, message: 'Invalid JSON' }
  }
}

createHttpServer((req, res) => {
  void (async () => {
    const url = new URL(req.url ?? '/', 'http://localhost')
    if (url.pathname === '/health') {
      if (req.method !== 'GET') {
        res.writeHead(405, { allow: 'GET' }).end()
        return
      }
      res
        .writeHead(200, { 'content-type': 'application/json' })
        .end(JSON.stringify({ ok: true }))
      return
    }
    if (url.pathname !== MCP_PATH) {
      res
        .writeHead(404, { 'content-type': 'application/json' })
        .end(JSON.stringify({ error: 'not found', mcp: MCP_PATH }))
      return
    }
    if (
      req.method !== 'POST' &&
      req.method !== 'GET' &&
      req.method !== 'DELETE'
    ) {
      res.writeHead(405, { allow: 'GET, POST, DELETE' }).end()
      return
    }
    try {
      const parsed = req.method === 'POST' ? await readBody(req) : undefined
      if (parsed?.status) {
        res
          .writeHead(parsed.status, {
            'content-type': 'application/json',
            ...(parsed.status === 413 ? { connection: 'close' } : {}),
          })
          .end(
            JSON.stringify({
              jsonrpc: '2.0',
              error: {
                code: parsed.status === 400 ? -32700 : -32000,
                message: parsed.message,
              },
              id: null,
            }),
          )
        return
      }

      // Stateless: a fresh server and transport per request.
      const server = createServer()
      const transport = new StreamableHTTPServerTransport({
        sessionIdGenerator: undefined,
        enableJsonResponse: true,
      })
      res.on('close', () => {
        void transport.close()
        void server.close()
      })
      await server.connect(transport)
      await transport.handleRequest(req, res, parsed?.body)
    } catch (error) {
      if (!res.headersSent)
        res.writeHead(500, { 'content-type': 'application/json' })
      res.end(
        JSON.stringify({
          jsonrpc: '2.0',
          error: { code: -32603, message: String(error) },
          id: null,
        }),
      )
    }
  })()
}).listen(PORT, () =>
  process.stderr.write(
    `bonyad-ravand-mcp: http://localhost:${PORT}${MCP_PATH}\n`,
  ),
)
