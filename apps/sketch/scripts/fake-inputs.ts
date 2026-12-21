import type { FakeScriptContext } from './fake-model.ts'

// INP_ keywords avoid collisions with the built-in scenarios.
export async function script(c: FakeScriptContext): Promise<boolean> {
  const read = /INP_READ\s+([A-Za-z0-9_-]+)/.exec(c.text)
  if (read) {
    if (!c.step) c.call('mcp__sketch__read_attachment', { id: read[1] })
    else {
      const messages = c.messages as {
        content:
          | string
          | { type: string; content?: string | { text?: string }[] }[]
      }[]
      const content = messages
        .flatMap((message) =>
          Array.isArray(message.content) ? message.content : [],
        )
        .findLast((block) => block.type === 'tool_result')?.content
      c.reply(
        'Read attachment: ' +
          (Array.isArray(content)
            ? content.map((b) => b.text ?? '').join('')
            : content),
      )
    }
    return true
  }
  if (!c.text.includes('INP_ASK3')) return false
  if (!c.step) {
    c.call('mcp__sketch__ask_user', {
      questions: [
        {
          question: 'کدام بخش‌ها؟',
          options: [{ label: 'لیست' }, { label: 'جزئیات' }],
          multi: true,
          default: 'لیست',
        },
        {
          question: 'از کجا شروع کنیم؟',
          options: [{ label: 'تیکت‌ها' }, { label: 'کوپن‌ها' }],
          default: 'تیکت‌ها',
        },
      ],
    })
  } else {
    const messages = c.messages as {
      content: string | { type: string; content?: unknown }[]
    }[]
    const answer = messages
      .flatMap((message) =>
        Array.isArray(message.content)
          ? message.content.filter((block) => block.type === 'tool_result')
          : [],
      )
      .findLast((block) =>
        JSON.stringify(block.content).includes('answers'),
      )?.content
    c.reply(
      'پاسخ: ' +
        (Array.isArray(answer)
          ? answer.map((block: { text?: string }) => block.text ?? '').join('')
          : answer),
    )
  }
  return true
}
