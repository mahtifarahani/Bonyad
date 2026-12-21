/**
 * The type `vi.fn()` gives a mock with no implementation: any arguments, any result. Spelled out
 * for mocks whose call shape a test does not check (vitest does not export it).
 */
// oxlint-disable-next-line typescript/no-explicit-any -- the same type vitest uses for vi.fn()
export type AnyFn = (...args: any[]) => any
