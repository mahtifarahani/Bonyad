import { execFileSync } from 'node:child_process'
import { readdir, readFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import { join, relative } from 'node:path'
import { pathToFileURL } from 'node:url'

import { APP_ROOT, SCAFFOLD_DIR } from '../server/paths.ts'

const FAKE_BUILD_DIR = join(APP_ROOT, 'tests/fixtures/build')
import { script as agreementScript } from './fake-agreement.ts'
import { script as inputsScript } from './fake-inputs.ts'
import { script as speedScript } from './fake-speed.ts'

export interface FakeScriptContext {
  text: string
  step: number
  messages: unknown[]
  folder: string
  call(name: string, input: unknown): void
  write(path: string, content: string): void
  reply(text: string): void
}

export async function startFakeModel(port: number) {
  try {
    if (execFileSync('lsof', [`-iTCP:${port}`, '-sTCP:LISTEN']).length)
      throw new Error(
        `port ${port} is in use; set FAKE_MODEL_PORT to a free port`,
      )
  } catch (error) {
    if ((error as { status?: number }).status !== 1) throw error
  }
  const requests: unknown[] = []
  const stepRequests: unknown[] = []
  const server = createServer(async (req, res) => {
    try {
      const path = req.url?.split('?')[0]
      res.setHeader('content-type', 'application/json')
      if (req.url === '/v1/models') {
        res.end(
          JSON.stringify({
            data: [
              { id: 'fake-1', supported_reasoning_efforts: ['low', 'high'] },
              { id: 'fake-2', architecture: { input_modalities: ['text'] } },
              { id: 'claude-sonnet-fake' },
            ],
          }),
        )
        return
      }
      if (path === '/v1/messages/count_tokens' && req.method === 'POST') {
        res.end(JSON.stringify({ input_tokens: 1 }))
        return
      }
      if (path === '/v1/messages' && req.method === 'POST') {
        const chunks: Buffer[] = []
        for await (const chunk of req) chunks.push(chunk)
        const body = JSON.parse(Buffer.concat(chunks).toString('utf8'))
        requests.push({ path, body, headers: req.headers })
        if (body.tools) stepRequests.push(body)
        const messages = body.messages as {
          role: string
          content: string | { type: string; text?: string; content?: string }[]
        }[]
        const last = messages.findLastIndex(
          (m) =>
            m.role === 'user' &&
            (typeof m.content === 'string' ||
              m.content.some((b) => b.type === 'text')),
        )
        const content = messages[last]?.content
        const text =
          typeof content === 'string'
            ? content
            : (content
                ?.filter((b) => b.type === 'text')
                .map((b) => b.text ?? '')
                .join('') ?? '')
        const step = messages
          .slice(last + 1)
          .filter((m) => m.role === 'assistant').length
        // Leave the request open until the caller aborts it.
        if (body.tools && text.includes('STALL_FOREVER')) return
        if (body.tools && text.includes('FAIL')) {
          res.writeHead(500).end(
            JSON.stringify({
              type: 'error',
              error: { type: 'api_error', message: 'fake failure' },
            }),
          )
          return
        }
        const system =
          typeof body.system === 'string'
            ? body.system
            : (body.system ?? [])
                .map((b: { text?: string }) => b.text ?? '')
                .join('')
        const folder =
          /Your folder: (\S+?)\. /.exec(system)?.[1] ??
          /Your folder is (\S+?)\.\n/.exec(system)?.[1] ??
          ''
        if (body.tools && !folder)
          throw new Error('Fake model prompt is missing its demo folder')
        const blocks: {
          type: string
          id?: string
          name?: string
          input?: unknown
          text?: string
        }[] = []
        const call = (name: string, input: unknown) =>
          blocks.push({
            type: 'tool_use',
            // Unique per request: a resumed chat repeats steps, and a repeated id breaks the CLI's tool_result pairing.
            id: `toolu_${requests.length}_${blocks.length}`,
            name,
            input,
          })
        const write = (path: string, content: string) =>
          call('Write', { file_path: join(folder, path), content })
        let reply = 'باشه.'
        const ctx: FakeScriptContext = {
          text,
          step,
          messages,
          folder,
          call,
          write,
          reply: (value) => {
            reply = value
          },
        }
        if (!body.tools) reply = 'ok'
        else if (
          (await agreementScript(ctx)) ||
          (await inputsScript(ctx)) ||
          (await speedScript(ctx))
        ) {
        } else if (text.includes('preview still has errors')) {
          if (JSON.stringify(messages).includes('SLOW_RECOVERY'))
            await new Promise((resolve) => setTimeout(resolve, 2000))
          if (!step)
            write(
              'example.tsx',
              await readFile(join(SCAFFOLD_DIR, 'example.tsx'), 'utf8'),
            )
          reply = 'درست شد.'
        } else if (text.includes('ended before the plan was finished')) {
          if (!step) write('files/second.ts', 'export const second = 2\n')
          reply = 'Finished.'
        } else if (text.includes('UNFINISHED')) {
          if (!step)
            call('mcp__sketch__record_plan', {
              plan: {
                screens: ['list'],
                reshape: [],
                create: ['files/first.ts', 'files/second.ts'],
              },
            })
          if (step === 1) write('files/first.ts', 'export const first = 1\n')
          reply = 'Next, the second file.'
        } else if (text.includes('ICONS')) {
          if (!step)
            write(
              'files/EmptyPage.tsx',
              "import { IconEditOutlined } from '@tabler/icons-react';\nexport function EmptyPage() { return <IconEditOutlined />; }",
            )
        } else if (text.includes('WRITE_SECOND')) {
          if (!step)
            write(
              'files/EmptyPage.tsx',
              'export function EmptyPage() { return <div>Turn two</div>; }',
            )
          reply = 'Second write finished.'
        } else if (text.includes('CHANGE_TEXT')) reply = 'Version two.'
        else if (text.includes('ESCAPE')) {
          if (!step)
            call('Write', { file_path: '/tmp/outside.txt', content: 'x' })
        } else if (text.includes('BUILD')) {
          // A finished Ravand demo (coupons list); CHANGE edits its files/routes.tsx title 'کوپن‌ها'.
          const root = process.env.SKETCH_FAKE_BUILD_DIR ?? FAKE_BUILD_DIR
          const paths = (
            await readdir(root, { recursive: true, withFileTypes: true })
          )
            .filter((entry) => entry.isFile())
            .map((entry) => relative(root, join(entry.parentPath, entry.name)))
          paths.sort(
            (a, b) => Number(a === 'example.tsx') - Number(b === 'example.tsx'),
          )
          const path = paths[step]
          if (path) write(path, await readFile(join(root, path), 'utf8'))
          reply = 'صفحهٔ کوپن‌ها ساخته شد.'
        } else if (text.includes('CHANGE')) {
          if (!step)
            call('Edit', {
              file_path: join(folder, 'files/routes.tsx'),
              old_string: "title: 'کوپن‌ها'",
              new_string: "title: 'کدهای تخفیف'",
            })
          reply = 'عنوان تغییر کرد.'
        } else if (text.includes('BREAK')) {
          if (!step) write('example.tsx', 'export default () => <div>')
          reply = 'done'
        } else if (text.includes('ASK')) {
          if (!step)
            call('mcp__sketch__ask_user', {
              questions: [
                {
                  question: 'انتخاب کنید',
                  options: [{ label: 'الف' }, { label: 'ب' }],
                },
              ],
            })
          const results = messages.flatMap((m) =>
            Array.isArray(m.content)
              ? m.content.filter((b) => b.type === 'tool_result')
              : [],
          )
          const answer =
            results
              .map((b) => b.content)
              .findLast((content) =>
                JSON.stringify(content).includes('answers'),
              ) ?? results.at(-1)?.content
          reply =
            'پاسخ: ' +
            (Array.isArray(answer)
              ? answer.map((b: { text?: string }) => b.text ?? '').join('')
              : answer)
        } else if (text.includes('SLOW') && step < 10) {
          await new Promise((resolve) => setTimeout(resolve, 1000))
          call('mcp__sketch__check_preview', {})
        }
        if (!blocks.length) blocks.push({ type: 'text', text: reply })
        const stop_reason =
          blocks[0].type === 'tool_use' ? 'tool_use' : 'end_turn'
        const message = {
          id: `msg_fake_${requests.length}`,
          type: 'message',
          role: 'assistant',
          model: body.model,
          content: blocks,
          stop_reason,
          stop_sequence: null,
          usage: { input_tokens: 10, output_tokens: 5 },
        }
        if (!body.stream) {
          res.end(JSON.stringify(message))
          return
        }
        res.setHeader('content-type', 'text/event-stream')
        const event = (type: string, data: object) =>
          res.write(
            `event: ${type}\ndata: ${JSON.stringify({ type, ...data })}\n\n`,
          )
        event('message_start', {
          message: {
            ...message,
            content: [],
            stop_reason: null,
            usage: { input_tokens: 10, output_tokens: 0 },
          },
        })
        event('ping', {})
        blocks.forEach((block, index) => {
          event('content_block_start', {
            index,
            content_block:
              block.type === 'text'
                ? { type: 'text', text: '' }
                : { ...block, input: {} },
          })
          event('content_block_delta', {
            index,
            delta:
              block.type === 'text'
                ? { type: 'text_delta', text: block.text }
                : {
                    type: 'input_json_delta',
                    partial_json: JSON.stringify(block.input),
                  },
          })
          event('content_block_stop', { index })
        })
        event('message_delta', {
          delta: { stop_reason, stop_sequence: null },
          usage: { output_tokens: 5 },
        })
        event('message_stop', {})
        res.end()
        return
      }
      res.end(JSON.stringify({}))
    } catch (error) {
      if (!res.headersSent) res.writeHead(500)
      res.end(
        JSON.stringify({
          error: {
            message: error instanceof Error ? error.message : String(error),
          },
        }),
      )
    }
  })
  await new Promise<void>((resolve, reject) => {
    server.once('error', reject)
    server.listen(port, '127.0.0.1', resolve)
  })
  return {
    url: `http://127.0.0.1:${(server.address() as { port: number }).port}/v1`,
    requests,
    stepRequests,
    close: () =>
      new Promise<void>((resolve, reject) => {
        server.close((error) => (error ? reject(error) : resolve()))
        server.closeIdleConnections()
      }),
  }
}
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  const model = await startFakeModel(
    Number(process.env.FAKE_MODEL_PORT ?? 6050),
  )
  console.log('Fake model listening at ' + model.url)
}
