/**
 * Print the release notes for a given version to stdout.
 *
 * The publish job builds release-description.md by hand (install commands +
 * download URLs) and never included the actual changelog, which is why every
 * GitLab release body looked "empty" even when semantic-release had generated
 * notes correctly.
 *
 * Two sources, in order of preference:
 *
 *  1. The release commit body. @semantic-release/git commits with the template
 *     `chore(release): ${version}\n\n${notes}`, so the tagged commit's body IS
 *     the generated notes. This works for stable *and* alpha releases, and it
 *     survives shallow clones because it only needs the checked-out commit.
 *  2. CHANGELOG.md — the section for this version, used when the commit body is
 *     unavailable (e.g. re-running publish on an older tag).
 *
 * Exits 0 with empty output when neither source has notes, so the publish job
 * degrades to install-info-only rather than failing the release.
 *
 * Usage: node scripts/extract-release-notes.mjs <version> [--changelog <path>]
 */
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'

const [, , version, ...rest] = process.argv

if (!version) {
  console.error('Usage: node scripts/extract-release-notes.mjs <version>')
  process.exit(1)
}

const changelogFlag = rest.indexOf('--changelog')
const changelogPath =
  changelogFlag === -1 ? 'CHANGELOG.md' : rest[changelogFlag + 1]

/** A heading line is the version header semantic-release writes: `## [1.2.3](url) (date)` or `## 1.2.3 (date)`. */
const isVersionHeading = (line) => /^#{2,3}\s*\[?\d+\.\d+\.\d+/.test(line)

/** Strip a leading version heading — the publish job renders its own title. */
const stripLeadingHeading = (text) => {
  const lines = text.split('\n')
  const first = lines.findIndex((l) => l.trim() !== '')
  if (first !== -1 && isVersionHeading(lines[first])) lines.splice(first, 1)
  return lines.join('\n').trim()
}

const hasContent = (text) => /^\s*(\*|-|###)\s?/m.test(text)

const fromCommitBody = () => {
  // HEAD is the tagged commit in a tag pipeline; fall back to the tag itself.
  for (const ref of ['HEAD', version]) {
    try {
      const body = execFileSync('git', ['log', '-1', '--format=%b', ref], {
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'ignore'],
      })
      const notes = stripLeadingHeading(body)
      if (hasContent(notes)) return notes
    } catch {
      // ref not available (shallow clone, missing tag) — try the next source.
    }
  }
  return ''
}

const fromChangelog = () => {
  let file
  try {
    file = readFileSync(changelogPath, 'utf8')
  } catch {
    return ''
  }

  const lines = file.split('\n')
  // Match this version's heading, ignoring the markdown-link wrapper.
  const start = lines.findIndex(
    (l) => isVersionHeading(l) && l.includes(version),
  )
  if (start === -1) return ''

  const rest = lines.slice(start + 1)
  const nextHeading = rest.findIndex(isVersionHeading)
  const section = (nextHeading === -1 ? rest : rest.slice(0, nextHeading))
    .join('\n')
    .trim()

  return hasContent(section) ? section : ''
}

process.stdout.write(fromCommitBody() || fromChangelog() || '')
