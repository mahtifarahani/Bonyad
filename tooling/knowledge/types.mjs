// The props of @bonyad/ui's parts as TypeScript sees them. Most of them come from UI SDK
// (`React.ComponentProps<typeof PopoverPrimitive>`), so the component's own source has only a name.
import { join } from 'node:path'

// The JavaScript API of TypeScript 6: version 7 has no stable one yet.
import ts from 'typescript'

/** Every part takes these, or an app has no use for them. */
const EVERYWHERE = new Set(
  'className style render children id key ref debug group item mirror'.split(
    ' ',
  ),
)

/** Real, but seldom needed: named, without a type. */
const RARE = new Set(
  'container controller presentation dismissible onDismissAttempt onOpenChangeComplete onPayloadChange focusableWhenDisabled arrowPadding collisionPadding alignOffset anchor keepMounted inline renderSvg measureText onFocusGroupChange onRender idPrefix initialWidth pendingAnnouncement shortcut editor index form onHighlight payload'.split(
    ' ',
  ),
)

const MAX_TYPE = 110

/** Cuts `Name<…>` to `Name`, brackets inside it included. */
function withoutArguments(text, name) {
  let out = text
  for (;;) {
    const at = out.indexOf(`${name}<`)
    if (at === -1) return out
    let depth = 0
    let end = at + name.length
    for (; end < out.length; end++) {
      if (out[end] === '<') depth++
      else if (out[end] === '>' && out[end - 1] !== '=' && --depth === 0) break
    }
    out = out.slice(0, at + name.length) + out.slice(end + 1)
  }
}

const MAX_DESCRIPTION = 110

/** The first sentences that fit on one short line, and always the first. */
function brief(text) {
  const [first, ...rest] = text
    .replace(/\s+/g, ' ')
    .trim()
    .split(/(?<=[^.]\.)\s+(?=[A-Z`])/)
  return rest.reduce(
    (line, next) =>
      line.length + next.length < MAX_DESCRIPTION ? `${line} ${next}` : line,
    first,
  )
}

/**
 * Reads every component file of `packages/ui` once. `parts(file)` gives its exported parts with the
 * props they add to a plain element, and `options(file, name)` the option names of a function it
 * exports (a chart's mark).
 */
export function readUiTypes(root) {
  const ui = join(root, 'packages/ui')
  const config = ts.parseJsonConfigFileContent(
    ts.readConfigFile(join(ui, 'tsconfig.json'), ts.sys.readFile).config,
    ts.sys,
    ui,
  )
  const files = config.fileNames.filter(
    (file) =>
      /src\/components\/(?:ui|bonyad)\/[\w-]+\.tsx$/.test(file) &&
      !file.includes('.test.'),
  )
  const program = ts.createProgram(files, config.options)
  const checker = program.getTypeChecker()

  // UI SDK's types write out every attribute of an element, so where one is declared says little:
  // an attribute any `<div>` takes counts as a part's own only when it is documented there.
  const react = program
    .getSourceFiles()
    .find((file) => /@types[\\/]react[\\/]index\.d\.ts$/.test(file.fileName))
  const attributes = new Set()
  for (const name of ['HTMLAttributes', 'AriaAttributes', 'DOMAttributes'])
    react?.forEachChild(function visit(node) {
      if (ts.isInterfaceDeclaration(node) && node.name.text === name)
        for (const property of checker.getPropertiesOfType(
          checker.getTypeAtLocation(node),
        ))
          attributes.add(property.name)
      else if (ts.isModuleBlock(node) || ts.isModuleDeclaration(node))
        node.forEachChild(visit)
    })
  const isElements = (property) =>
    (property.declarations ?? []).every((declaration) =>
      /@types[\\/]react/.test(declaration.getSourceFile().fileName),
    ) ||
    (attributes.has(property.name) &&
      property.name !== 'defaultValue' &&
      !property.getDocumentationComment(checker).length)

  function typeText(type, node) {
    const known = (type.isUnion() ? type.types : [type]).filter(
      (part) => !(part.flags & ts.TypeFlags.Undefined),
    )
    // `Side` says less than `"top" | "right" | …`.
    if (known.length > 1 && known.every((part) => part.isStringLiteral()))
      return known.map((part) => `'${part.value}'`).join(' | ')
    // One value, several, or either: the last signature covers the others.
    if (
      known.length > 1 &&
      known.every((part) => part.getCallSignatures().length === 1)
    )
      return typeText(known.at(-1), node)
    let text = checker
      .typeToString(type, node, ts.TypeFormatFlags.NoTruncation)
      .replace(/ \| undefined$/, '')
    const alias = checker.typeToString(
      type,
      node,
      ts.TypeFormatFlags.NoTruncation | ts.TypeFormatFlags.InTypeAlias,
    )
    // `CheckedState` → `boolean | 'indeterminate'`
    if (/^\w+$/.test(text) && alias.length < 60 && !/[{<]|=>/.test(alias))
      text = alias.replace(/ \| undefined$/, '')
    text = withoutArguments(text, 'ChangeDetails')
      .replace(/import\("[^"]*"\)\./g, '')
      .replace(/React\.(?=[A-Z])/g, '')
      .replace(/: ChangeDetails\b(?: & \{[^}]*\})?/g, '')
      .replace(/^\((\(.*\) => .*)\)$/, '$1')
      .replace(/NoInfer<([^<>]*)>/g, '$1')
      // The part's own type parameters: `ChartPoint<TDatum, TXValue>`.
      .replace(/<T[A-Z]\w*(?:, T[A-Z]\w*)*>/g, '')
      .replace(/\b\w+Primitive\./g, '')
      .replaceAll('"', "'")
    if (text.length <= MAX_TYPE || text.startsWith('(')) return text
    if (known.length < 2 || known.length > 6)
      return type.aliasSymbol?.name ?? type.symbol?.name ?? 'object'
    // Its short members, and the long ones by kind.
    return [...new Set(known.map((part) => shortName(part, node)))].join(' | ')
  }

  function shortName(type, node) {
    const text = checker.typeToString(type, node).replaceAll('"', "'")
    return /^[\w' ]+$/.test(text) ? text : 'object'
  }

  const member = (property, node) => ({
    name: property.name,
    optional: Boolean(property.flags & ts.SymbolFlags.Optional),
    type: typeText(checker.getTypeOfSymbolAtLocation(property, node), node),
    default: ts
      .displayPartsToString(
        property
          .getJsDocTags(checker)
          .find((tag) => /^default(?:Value)?$/.test(tag.name))?.text,
      )
      .replaceAll('"', "'")
      .replace(/^`(.*)`$/, '$1'),
    description: brief(
      ts.displayPartsToString(property.getDocumentationComment(checker)),
    ),
  })

  const exportsOf = (file) => {
    const source = program.getSourceFile(join(ui, 'src/components', file))
    const module = source && checker.getSymbolAtLocation(source)
    if (!module) return []
    return checker.getExportsOfModule(module).map((symbol) => ({
      name: symbol.name,
      source,
      type: checker.getTypeOfSymbolAtLocation(
        symbol.flags & ts.SymbolFlags.Alias
          ? checker.getAliasedSymbol(symbol)
          : symbol,
        source,
      ),
    }))
  }

  /** An uncontrolled part has both; a plain element's own `defaultValue` says nothing. */
  const isStateful = (names) => names.has('value') && names.has('onValueChange')

  /** The object a prop lists (`triggers: TriggerDefinition[]`), when an app writes it by hand. */
  function listed(property, node) {
    const type = checker.getNonNullableType(
      checker.getTypeOfSymbolAtLocation(property, node),
    )
    const item = checker.isArrayType(type)
      ? checker.getTypeArguments(type)[0]
      : undefined
    const symbol = item?.aliasSymbol ?? item?.symbol
    const from = symbol?.declarations?.[0]?.getSourceFile().fileName ?? ''
    if (!item || item.isUnion() || !/@ui-sdk/.test(from)) return undefined
    return {
      name: symbol.name,
      props: checker
        .getPropertiesOfType(item)
        .map((entry) => member(entry, node)),
    }
  }

  const members = (type, node) =>
    `{ ${checker
      .getPropertiesOfType(type)
      .map((property) => member(property, node))
      .map(
        ({ name, optional, type: text }) =>
          `${name}${optional ? '?' : ''}: ${text}`,
      )
      .join('; ')} }`

  return {
    /**
     * What an export that only names UI SDK's (`const cropImage = cropWithUiSdk`) really is: a type's
     * members, or a function's parameters and result, with a controller's methods.
     */
    signature(file, name) {
      const source = program.getSourceFile(join(ui, 'src/components', file))
      const found = checker
        .getExportsOfModule(checker.getSymbolAtLocation(source))
        .find((symbol) => symbol.name === name)
      if (!found) return undefined
      const symbol =
        found.flags & ts.SymbolFlags.Alias
          ? checker.getAliasedSymbol(found)
          : found
      if (!(symbol.flags & ts.SymbolFlags.Value))
        return `type ${name} = ${members(checker.getDeclaredTypeOfSymbol(symbol), source)}`
      const [call] = checker
        .getTypeOfSymbolAtLocation(symbol, source)
        .getCallSignatures()
      if (!call) return undefined
      const parameters = call.parameters.map((parameter) => {
        const type = checker.getTypeOfSymbolAtLocation(parameter, source)
        const given = checker.getNonNullableType(type)
        const optional =
          given !== type || parameter.valueDeclaration?.initializer ? '?' : ''
        const text = typeText(type, source)
        // `options?: CropImageOptions` → its members.
        return `${parameter.name}${optional}: ${
          /Options$/.test(text) ? members(given, source) : text
        }`
      })
      const result = checker.getReturnTypeOfSignature(call)
      return `function ${name}(${parameters.join(', ')}): ${
        /Controller$/.test(name)
          ? // Every method takes them, only to pass a reason on.
            members(result, source).replace(
              /(?:, )?(?:options|details)\?: \w+Options(?:<\w+>)?/g,
              '',
            )
          : typeText(result, source)
      }`
    },
    parts(file) {
      return exportsOf(file).flatMap(({ name, type, source }) => {
        const [parameter] = type.getCallSignatures()[0]?.parameters ?? []
        if (!/^[A-Z]/.test(name) || !parameter) return []
        const all = checker
          .getPropertiesOfType(
            checker.getTypeOfSymbolAtLocation(parameter, source),
          )
          .filter(
            (property) =>
              !EVERYWHERE.has(property.name) && !isElements(property),
          )
        const names = new Set(all.map((property) => property.name))
        const own = all.filter(
          (property) => property.name !== 'defaultValue' || isStateful(names),
        )
        return [
          {
            name,
            props: own
              .filter((property) => !RARE.has(property.name))
              .map((property) => member(property, source)),
            rare: own
              .filter((property) => RARE.has(property.name))
              .map((property) => property.name),
            lists: own
              .map((property) => listed(property, source))
              .filter(Boolean),
          },
        ]
      })
    },
    options(file, name) {
      const found = exportsOf(file).find((entry) => entry.name === name)
      return [
        ...new Set(
          (found?.type.getCallSignatures() ?? []).flatMap((signature) =>
            signature.parameters.flatMap((parameter) =>
              checker
                .getPropertiesOfType(
                  checker.getNonNullableType(
                    checker.getTypeOfSymbolAtLocation(parameter, found.source),
                  ),
                )
                .map((property) => property.name),
            ),
          ),
        ),
      ]
    },
  }
}
