import type { Plugin } from 'vite'

import { isAbsolute, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

export function jsxSourcePlugin(demosDir: string): Plugin {
  const virtualId = '\0sketch-jsx-dev-runtime'
  const prefix = resolve(demosDir).split(sep).join('/') + '/'
  const mapModule = fileURLToPath(new URL('./source-map.ts', import.meta.url))

  return {
    name: 'sketch-jsx-source',
    apply: 'serve',
    enforce: 'pre',
    resolveId(source, importer) {
      if (source !== 'react/jsx-dev-runtime' || !importer) return null
      const path = relative(demosDir, importer.split('?')[0])
      return path !== '..' && !path.startsWith('..' + sep) && !isAbsolute(path)
        ? virtualId
        : null
    },
    transform(code, id) {
      const file = id.split('?')[0].replaceAll('\\', '/')
      if (!file.startsWith(prefix) || !file.endsWith('.tsx')) return null
      const tags: Record<string, string> = {}
      const lines = code.split('\n')
      for (let line = 0; line < lines.length; line++) {
        for (const match of lines[line].matchAll(
          /<([A-Za-z_$][\w$-]*(?:\.[A-Za-z_$][\w$]*)*)/g,
        )) {
          tags[`${line + 1}:${match.index + 1}`] = match[1]
        }
      }
      return {
        code: `${code}\n;(globalThis.__sketchJsxNames ??= Object.create(null))[${JSON.stringify(file)}] = ${JSON.stringify(tags)};`,
        map: null,
      }
    },
    load(id) {
      if (id !== virtualId) return null
      return `
import { jsxDEV as realJsxDEV, Fragment } from 'react/jsx-dev-runtime';
import { sourceMap } from ${JSON.stringify(mapModule)};
export { Fragment };
function displayName(type) {
  return typeof type === 'string' ? type
    : type?.displayName ?? type?.name ?? type?.render?.name ?? type?.type?.name ?? 'Anonymous';
}
export function jsxDEV(type, props, key, isStatic, source, self) {
  const element = realJsxDEV(type, props, key, isStatic, source, self);
  const fileName = source?.fileName?.replaceAll('\\\\', '/');
  // <MiniPanel> is the preview frame: the panel chrome under it (menu, header, tabs strip,
  // library pages) must not resolve to the demo's example.tsx.
  if (fileName?.startsWith(${JSON.stringify(prefix)}) && displayName(type) !== 'MiniPanel') {
    const path = fileName.slice(${prefix.length});
    const slash = path.indexOf('/');
    if (slash > 0) sourceMap().set(element.props, {
      file: path.slice(slash + 1),
      line: source.lineNumber,
      col: source.columnNumber,
      // Top-level route JSX can run before the file's appended tag registration.
      get component() {
        return globalThis.__sketchJsxNames?.[fileName]?.[source.lineNumber + ':' + source.columnNumber]
          ?? displayName(type);
      }
    });
  }
  return element;
}
`
    },
  }
}
