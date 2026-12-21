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

const readBody = (req: IncomingMessage) =>
  new Promise<unknown>((resolve, reject) => {
    const chunks: Buffer[] = []
    req.on('data', (chunk: Buffer) => chunks.push(chunk))
    req.on('end', () => {
      const raw = Buffer.concat(chunks).toString('utf8')
      try {
        resolve(raw ? JSON.parse(raw) : undefined)
      } catch (error) {
        reject(error)
      }
    })
    req.on('error', reject)
  })

createHttpServer((req, res) => {
  void (async () => {
    const url = new URL(req.url ?? '/', 'http://localhost')
    if (req.method === 'GET' && url.pathname === '/health') {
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
    try {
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
      await transport.handleRequest(
        req,
        res,
        req.method === 'POST' ? await readBody(req) : undefined,
      )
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
