import { Fragment } from 'react'

const LTR_TOKEN =
  /(@bonyad\/[\w/-]+|@\/components\/[\w/-]+|\/llms\.txt|ravand (?:add|check)|ui_doctor|\.mcp\.json|apps\/sketch\/\.env\.local|pnpm --filter @bonyad\/sketch dev|http:\/\/localhost:\d+|fa-IR|React 19|Tailwind CSS v?4)/g

/** Keeps package names, CLI commands and technical tokens in LTR order inside RTL prose. */
export function BidiText({ text }: { text: string }) {
  const parts = text.split(LTR_TOKEN)
  if (parts.length === 1) return text
  return (
    <>
      {parts.map((part, index) =>
        index % 2 === 1 ? (
          <bdi key={index} dir="ltr">
            {part}
          </bdi>
        ) : (
          <Fragment key={index}>{part}</Fragment>
        ),
      )}
    </>
  )
}
