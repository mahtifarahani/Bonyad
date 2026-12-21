export interface SourceLoc {
  file: string
  line: number
  col: number
  component: string
}

export function sourceMap(): WeakMap<object, SourceLoc> {
  const scope = globalThis as typeof globalThis & {
    __sketchSourceMap?: WeakMap<object, SourceLoc>
  }
  return (scope.__sketchSourceMap ??= new WeakMap<object, SourceLoc>())
}
