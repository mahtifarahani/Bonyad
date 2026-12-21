export default {
  $schema: 'https://json.schemastore.org/commitlintrc.json',
  extends: ['@commitlint/config-conventional'],
  helpUrl: 'https://www.conventionalcommits.org',
  rules: {
    'body-max-line-length': [2, 'always', 300],
    'header-max-length': [2, 'always', 300],
    'scope-case': [2, 'always', 'lower-case'],
    'type-enum': [
      2,
      'always',
      ['chore', 'ci', 'docs', 'feat', 'fix', 'refactor', 'revert', 'style'],
    ],
  },
}
