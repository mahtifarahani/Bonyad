import { describe, expect, test } from 'vitest'

import { outsideScope } from '../../server/agreement/scope.ts'

// An allowed range that never covers anything makes every non-import edit report its range.
function changedRanges(before: string, after: string): [number, number][] {
  const name = 'files/A.tsx'
  return (
    outsideScope(
      { [name]: before },
      { [name]: after },
      new Map([[name, [[-1, -1]]]]),
      new Set(),
    )[0]?.lines ?? []
  )
}

describe('changedRanges', () => {
  test('unchanged files have no changed ranges', () => {
    expect(changedRanges('one\ntwo\n', 'one\ntwo\n')).toEqual([])
    expect(changedRanges('', '')).toEqual([])
  })

  test('replacements and deletions use before line numbers', () => {
    expect(changedRanges('a\nb\nc\nd', 'a\nB\nC\nd')).toEqual([[2, 3]])
    expect(changedRanges('a\nb\nc\nd', 'a\nd')).toEqual([[2, 3]])
  })

  test('separate edits do not include unchanged lines between them', () => {
    expect(changedRanges('a\nb\nc\nd\ne', 'a\nB\nc\nD\ne')).toEqual([
      [2, 2],
      [4, 4],
    ])
  })

  test('insertions use the preceding before line, including the start and end', () => {
    expect(changedRanges('a\nb', 'a\nx\nb')).toEqual([[1, 1]])
    expect(changedRanges('a\nb', 'a\nb\nx')).toEqual([[2, 2]])
    expect(changedRanges('a\nb', 'x\na\nb')).toEqual([[0, 0]])
    expect(changedRanges('', 'x')).toEqual([[0, 0]])
  })

  test('later ranges remain in before coordinates after an insertion', () => {
    expect(changedRanges('a\nb\nc\nd', 'a\nx\nb\nC\nd')).toEqual([
      [1, 1],
      [3, 3],
    ])
  })

  test('large unchanged prefixes and suffixes are removed before the LCS budget', () => {
    const prefix = Array.from({ length: 2100 }, (_, i) => `prefix ${i}`)
    const suffix = Array.from({ length: 2100 }, (_, i) => `suffix ${i}`)
    expect(
      changedRanges(
        [...prefix, 'a', 'keep', 'b', ...suffix].join('\n'),
        [...prefix, 'A', 'keep', 'B', ...suffix].join('\n'),
      ),
    ).toEqual([
      [2101, 2101],
      [2103, 2103],
    ])
  })

  test('a middle over four million pairs is reported whole', () => {
    const before = Array.from({ length: 2001 }, (_, i) => `before ${i}`)
    const after = Array.from({ length: 2001 }, (_, i) => `after ${i}`)
    before[1000] = after[1000] = 'shared'
    expect(
      changedRanges(
        ['prefix', ...before, 'suffix'].join('\n'),
        ['prefix', ...after, 'suffix'].join('\n'),
      ),
    ).toEqual([[2, 2002]])
  })
})

const file = 'files/Page.tsx'
const before = 'const a = 1;\nconst b = 2;\nconst c = 3;\nconst d = 4;'
const allowed = new Map<string, [number, number][]>([
  [
    file,
    [
      [2, 2],
      [4, 4],
    ],
  ],
])

function check(after: string, ranges = allowed) {
  return outsideScope({ [file]: before }, { [file]: after }, ranges, new Set())
}

describe('outsideScope', () => {
  test('an edit inside the allowed range is in scope', () => {
    expect(check(before.replace('b = 2', 'b = 20'))).toEqual([])
  })

  test('an edit outside is reported with its range', () => {
    expect(check(before.replace('c = 3', 'c = 30'))).toEqual([
      { file, lines: [[3, 3]] },
    ])
  })

  test('two in-scope edits with unchanged lines between are not reported', () => {
    expect(
      check(before.replace('b = 2', 'b = 20').replace('d = 4', 'd = 40')),
    ).toEqual([])
  })

  test('added, deleted and unselected files are reported whole', () => {
    expect(
      outsideScope(
        { 'deleted.ts': 'old', 'unselected.ts': 'old', 'same.ts': 'same' },
        { 'added.ts': 'new', 'unselected.ts': 'new', 'same.ts': 'same' },
        new Map(),
        new Set(),
      ),
    ).toEqual(
      expect.arrayContaining([
        { file: 'deleted.ts', lines: [] },
        { file: 'added.ts', lines: [] },
        { file: 'unselected.ts', lines: [] },
      ]),
    )
    expect(outsideScope({}, { 'empty.ts': '' }, new Map(), new Set())).toEqual([
      { file: 'empty.ts', lines: [] },
    ])
  })

  test('a pure insertion after the element end is in scope', () => {
    expect(
      check(before.replace('b = 2;', 'b = 2;\nconst inserted = 5;')),
    ).toEqual([])
  })

  test('empty allowed ranges permit the whole file', () => {
    expect(check('completely replaced', new Map([[file, []]]))).toEqual([])
  })

  test('a changed range must be fully covered, not merely overlap', () => {
    expect(
      check(before.replace('b = 2', 'b = 20').replace('c = 3', 'c = 30')),
    ).toEqual([{ file, lines: [[2, 3]] }])
  })

  test('adjacent selected ranges together cover a changed range', () => {
    expect(
      check(
        before.replace('b = 2', 'b = 20').replace('c = 3', 'c = 30'),
        new Map([
          [
            file,
            [
              [3, 3],
              [2, 2],
            ],
          ],
        ]),
      ),
    ).toEqual([])
  })

  test('mock-api and an allowed columns file never warn, even when added or deleted', () => {
    expect(
      outsideScope(
        { 'files/mock-api.ts': 'old', 'files/columns.ts': 'old' },
        { 'files/mock-api.ts': 'new', 'files/new-columns.ts': 'new' },
        new Map(),
        new Set(['files/columns.ts', 'files/new-columns.ts']),
      ),
    ).toEqual([])
  })

  test.each([
    [
      "import { A } from 'a';\nconst x = 1;",
      "import { B } from 'b';\nconst x = 1;",
    ],
    ['const x = 1;', "import 'a';\nconst x = 1;"],
    ["import 'a';\nconst x = 1;", 'const x = 1;'],
    [
      "import {\n  A,\n  B\n} from 'a';\nconst x = 1;",
      "import {\n  C,\n  B\n} from 'a';\nconst x = 1;",
    ],
    ['', "import type { A } from 'a';"],
    ["import 'a';", ''],
  ])(
    'import-declaration-only changes never warn (%s)',
    (oldSource, newSource) => {
      expect(
        outsideScope(
          { [file]: oldSource },
          { [file]: newSource },
          new Map(),
          new Set(),
        ),
      ).toEqual([])
    },
  )

  test('import exemptions do not hide other changes in an unselected file', () => {
    expect(
      outsideScope(
        { [file]: "import 'a';\nconst x = 1;" },
        { [file]: "import 'b';\nconst x = 2;" },
        new Map(),
        new Set(),
      ),
    ).toEqual([{ file, lines: [] }])
  })

  test('replacing an import with runtime code is not import-only', () => {
    expect(
      outsideScope(
        { [file]: "import 'a';\nconst x = 1;" },
        { [file]: 'run();\nconst x = 1;' },
        new Map(),
        new Set(),
      ),
    ).toEqual([{ file, lines: [] }])
  })

  test('dynamic imports and import-like strings are not import declarations', () => {
    expect(
      outsideScope(
        { [file]: 'const x = 1;' },
        { [file]: "const x = 1;\nimport('a');\nconst text = \"import 'b';\";" },
        new Map(),
        new Set(),
      ),
    ).toEqual([{ file, lines: [] }])
  })

  test('runtime code on an import line is not exempt', () => {
    expect(
      outsideScope(
        { [file]: "import 'a'; run(1);" },
        { [file]: "import 'a'; run(2);" },
        new Map(),
        new Set(),
      ),
    ).toEqual([{ file, lines: [] }])
  })

  test('an inserted import must not shift the coordinates of a runtime edit', () => {
    expect(
      outsideScope(
        { [file]: before },
        { [file]: `import 'a';\n${before.replace('c = 3', 'c = 30')}` },
        allowed,
        new Set(),
      ),
    ).toEqual([{ file, lines: [[3, 3]] }])
  })
})

test.each([
  'files/mock-api.ts',
  'files/mock-api-renamed.ts',
  'files/nested/mock-api.ts',
])(
  'only the generated mock-file path receives the scope and literal contract: %s',
  async (path) => {
    const { mkdir, mkdtemp, rm, writeFile } = await import('node:fs/promises')
    const { tmpdir } = await import('node:os')
    const { dirname, join } = await import('node:path')
    const { findLiterals } = await import('../../server/agreement/source.ts')
    const root = await mkdtemp(join(tmpdir(), 'sketch-mock-contract-'))
    const demo = join(root, 'demos/mock')
    const before = `/* Swagger fields (api): export interface Row { id: number } */\nexport const rows = [{ id: 1 }];`
    const after = `export const rows = [{ id: 1, title: 'عنوان' }];`
    const canonical = path === 'files/mock-api.ts'
    try {
      await mkdir(dirname(join(demo, path)), { recursive: true })
      await writeFile(join(demo, path), after)
      expect(
        outsideScope(
          { [path]: before },
          { [path]: after },
          new Map(),
          new Set(),
        ),
      ).toEqual(canonical ? [] : [{ file: path, lines: [] }])
      expect(
        findLiterals({ [path]: after }, 'عنوان').map((hit) => hit.data),
      ).toEqual([canonical])
    } finally {
      await rm(root, { recursive: true, force: true })
    }
  },
)
