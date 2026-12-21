// CHANGELOG.md is owned by main only (no @semantic-release/changelog here), so
// development -> main merges never conflict on it. Alpha notes still land in
// the release commit body, which scripts/extract-release-notes.mjs reads.
const shared = require('./release.config.shared.cjs')

module.exports = {
  branches: shared.branches,
  tagFormat: shared.tagFormat,
  plugins: [
    ...shared.analyzers,
    ...shared.npmPlugins,
    [
      '@semantic-release/git',
      {
        assets: shared.packageRoots.map((root) => `${root}/package.json`),
        message: shared.releaseMessage,
      },
    ],
  ],
}
