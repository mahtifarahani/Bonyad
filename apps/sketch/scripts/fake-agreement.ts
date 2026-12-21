import type { FakeScriptContext } from './fake-model.ts'

import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

// SEL_ keywords avoid collisions with the built-in scenarios.
export async function script(c: FakeScriptContext): Promise<boolean> {
  if (c.text.includes('SEL_OUT_OF_SCOPE')) {
    if (c.step === 0)
      c.write(
        'files/OutOfScope.tsx',
        'export const OutOfScope = () => <div>Outside</div>;',
      )
    c.reply('باشه.')
    return true
  }
  if (c.text.includes('SEL_DONE')) {
    c.reply(
      '- تغییر انجام شد.\n- نتیجه بررسی شد.\n- آمادهٔ بازبینی است.\n1. انجام شد',
    )
    return true
  }
  if (
    c.text.includes('SEL_SHIFT') ||
    JSON.stringify(c.messages).includes('SEL_SHIFT')
  ) {
    // Moves every selected element down two lines, as an agent edit above it would.
    const file = /files\/[\w./-]+\.tsx/.exec(c.text)?.[0]
    if (c.step === 0 && file && c.text.includes('SEL_SHIFT'))
      c.write(
        file,
        `// shifted\n// shifted\n${await readFile(join(c.folder, file), 'utf8')}`,
      )
    c.reply(
      '- تغییر انجام شد.\n- نتیجه بررسی شد.\n- آمادهٔ بازبینی است.\n1. انجام شد',
    )
    return true
  }
  if (c.text.includes('SEL_ECHO')) {
    c.reply('باشه.')
    return true
  }
  return false
}
