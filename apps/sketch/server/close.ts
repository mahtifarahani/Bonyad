export async function closeStep(
  name: string,
  close: () => unknown,
  timeoutMs = 1000,
) {
  const start = Date.now()
  let timer: ReturnType<typeof setTimeout> | undefined
  let state = 'closed'
  try {
    await Promise.race([
      Promise.resolve().then(close),
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error('timeout')), timeoutMs)
      }),
    ])
  } catch {
    state = 'failed or timed out'
  } finally {
    clearTimeout(timer)
    console.log(`sketch shutdown: ${name} ${state} ${Date.now() - start}ms`)
  }
}
