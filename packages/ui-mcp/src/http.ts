#!/usr/bin/env node
// The same server over stateless Streamable HTTP, for hosted use. Env: PORT (default 3939), MCP_PATH
// (default /mcp). Read-only and unauthenticated: put TLS and auth in front of it.
import {
  createServer as createHttpServer,
  type IncomingMessage,
} from 'node:http'

import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js'

import { createServer } from './server.js'

const PORT = Number(process.env.PORT ?? 3939)
const MCP_PATH = process.env.MCP_PATH ?? '/mcp'
const MAX_BODY_BYTES = 1024 * 1024
const MCP_METHODS = new Set(['POST', 'GET', 'DELETE'])

class HttpError extends Error {
  readonly status: number
  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

const readBody = (req: IncomingMessage) =>
  new Promise<unknown>((resolve, reject) => {
    const contentLength = Number(req.headers['content-length'])
    if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
      req.resume()
      reject(new HttpError(413, 'Payload too large'))
      return
    }
    const chunks: Buffer[] = []
    let bytes = 0
    let exceeded = false
    req.on('data', (chunk: Buffer) => {
      if (exceeded) return
      bytes += chunk.length
      if (bytes > MAX_BODY_BYTES) {
        exceeded = true
        chunks.length = 0
        req.resume()
        reject(new HttpError(413, 'Payload too large'))
        return
      }
      chunks.push(chunk)
    })
    req.on('end', () => {
      if (exceeded) return
      const raw = Buffer.concat(chunks).toString('utf8')
      try {
        resolve(raw ? JSON.parse(raw) : undefined)
      } catch {
        reject(new HttpError(400, 'Invalid JSON body'))
      }
    })
    req.on('error', reject)
  })

createHttpServer((req, res) => {
  void (async () => {
    const url = new URL(req.url ?? '/', 'http://localhost')
    if (url.pathname === '/health') {
      if (req.method !== 'GET') {
        res
          .writeHead(405, {
            allow: 'GET',
            'content-type': 'application/json',
          })
          .end(JSON.stringify({ error: 'method not allowed' }))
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
    if (!req.method || !MCP_METHODS.has(req.method)) {
      res
        .writeHead(405, {
          allow: 'POST, GET, DELETE',
          'content-type': 'application/json',
        })
        .end(JSON.stringify({ error: 'method not allowed' }))
      return
    }
    try {
      const body = req.method === 'POST' ? await readBody(req) : undefined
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
      await transport.handleRequest(req, res, body)
    } catch (error) {
      if (error instanceof HttpError) {
        if (!res.headersSent) {
          res.writeHead(error.status, { 'content-type': 'application/json' })
        }
        res.end(
          JSON.stringify({
            jsonrpc: '2.0',
            error: {
              code: error.status === 400 ? -32700 : -32600,
              message: error.message,
            },
            id: null,
          }),
        )
        return
      }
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
  process.stderr.write(`bonyad-ui-mcp: http://localhost:${PORT}${MCP_PATH}\n`),
)
