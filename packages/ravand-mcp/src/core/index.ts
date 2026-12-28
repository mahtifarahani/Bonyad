// The scaffold and check behind both the MCP server and the `ravand` CLI.
export {
  check,
  type CheckResult,
  type Escape,
  formatCheck,
  panelLocale,
  type Problem,
  RULES,
  type RuleId,
} from './check.js'
export {
  type PanelEdit,
  panelNotesLeft,
  panelRouting,
  type PanelScaffoldResult,
  scaffoldInApp,
} from './in-panel.js'
export { featureNames, type FeatureNames, singular } from './names.js'
export { type PackageManager, packageManager } from './package-manager.js'
export {
  SCAFFOLD_KINDS,
  scaffold,
  type ScaffoldFile,
  type ScaffoldKind,
  type ScaffoldOptions,
  type ScaffoldResult,
} from './scaffold.js'
export { scaffoldPanel } from './scaffold-panel.js'
export {
  formatSmoke,
  isLocalhostUrl,
  playwrightInstallHint,
  routePattern,
  smoke,
  type SmokeFact,
  type SmokeFactKind,
  type SmokeOptions,
  type SmokeResult,
} from './smoke.js'
export { type CheckTargets, resolveCheckTargets } from './targets.js'
