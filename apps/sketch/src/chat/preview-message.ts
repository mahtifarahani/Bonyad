import type { FromPreview, PickedRef } from '../../shared/selector-protocol.ts'

// The preview frame is untrusted: every field is checked before it reaches the tray or the server.
const validRef = (ref: PickedRef) =>
  ref &&
  typeof ref.file === 'string' &&
  ref.file.length <= 300 &&
  Number.isInteger(ref.line) &&
  Number.isInteger(ref.col) &&
  (ref.file ? ref.line > 0 && ref.col > 0 : ref.line === 0 && ref.col === 0) &&
  typeof ref.component === 'string' &&
  ref.component.length <= 200 &&
  typeof ref.tag === 'string' &&
  ref.tag.length <= 100 &&
  typeof ref.label === 'string' &&
  (ref.text === undefined ||
    (typeof ref.text === 'string' && ref.text.length <= 200)) &&
  (ref.hint === undefined ||
    (typeof ref.hint === 'string' && ref.hint.length <= 200)) &&
  (ref.key === undefined ||
    (typeof ref.key === 'string' && ref.key.length <= 100)) &&
  (ref.occurrence === undefined ||
    (Number.isSafeInteger(ref.occurrence) && ref.occurrence > 0)) &&
  (ref.path === undefined ||
    (Array.isArray(ref.path) &&
      ref.path.length <= 32 &&
      ref.path.every((i) => Number.isInteger(i))))

export const validPick = (
  message: Extract<FromPreview, { type: 'sketch:selected' }>,
) =>
  validRef(message.ref) &&
  typeof message.add === 'boolean' &&
  (message.replace === undefined || typeof message.replace === 'boolean')

export const validTextEdit = (
  message: Extract<FromPreview, { type: 'sketch:text-edit' }>,
) =>
  validRef(message.ref) &&
  typeof message.oldText === 'string' &&
  message.oldText.length > 0 &&
  message.oldText.length <= 200 &&
  typeof message.newText === 'string' &&
  message.newText.length <= 200
