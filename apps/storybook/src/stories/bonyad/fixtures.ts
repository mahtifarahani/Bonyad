/** A fixed "today" so calendar stories and screenshots don't change every day. */
export const STORY_TODAY = new Date(2026, 11, 1)

/** A fake file of the given size, for FileDropzone stories. */
export const storyFile = (
  name: string,
  kilobytes: number,
  type = 'application/pdf',
) =>
  new File([new Uint8Array(kilobytes * 1024)], name, { type, lastModified: 0 })
