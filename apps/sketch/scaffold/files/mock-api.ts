// The demo's fake server: in-memory data and async functions with a short delay. Feature api.ts
// files wrap these in TanStack Query options, exactly where a real panel calls its HTTP client.
export const wait = (ms = 250) =>
  new Promise<void>((resolve) => setTimeout(resolve, ms))
