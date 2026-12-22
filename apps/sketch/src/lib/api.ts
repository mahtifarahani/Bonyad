import type { AttachmentInfo } from '../../shared/protocol-inputs.ts'
import type {
  AgentConnection,
  Answers,
  ApproveResult,
  BeforeBody,
  BeforeResult,
  ConfigResponse,
  Effort,
  ManualEditResult,
  ModelsResponse,
  PreviewReport,
  SelectionRef,
  SendBody,
  SendResult,
  SessionMetrics,
  SessionSummary,
  TrayItem,
  VersionInfo,
} from '../../shared/protocol.ts'

import { LOCALE } from './i18n'
import { connectionHeader } from './connection'

export async function request<T>(
  path: string,
  body: unknown,
  method: 'GET' | 'POST' | 'PUT' | 'DELETE',
  connection?: AgentConnection | null,
): Promise<T> {
  const headers = {
    ...connectionHeader(connection === undefined ? undefined : connection),
    ...(method === 'GET' ? {} : { 'Content-Type': 'application/json' }),
  }
  const response = await fetch(`/api${path}`, {
    method,
    ...(Object.keys(headers).length ? { headers } : {}),
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  })
  if (!response.ok) throw new Error(await response.text())
  return response.status === 204 ? (undefined as T) : response.json()
}
export const session = (id: string) => `/sessions/${encodeURIComponent(id)}`
type SnapBody = {
  refId: string
  route: string
  width: number
  ref: Pick<
    SelectionRef,
    | 'file'
    | 'line'
    | 'col'
    | 'component'
    | 'label'
    | 'text'
    | 'key'
    | 'occurrence'
    | 'path'
  >
}
type TextEditBody = {
  selection: SelectionRef
  oldText: string
  newText: string
}
export const api = {
  url: {
    events: (id: string) => `/api${session(id)}/events`,
    files: (id: string) => `/api${session(id)}/files`,
    shot: (id: string, file: string) =>
      `/api${session(id)}/shots/${encodeURIComponent(file)}`,
    snap: (id: string, snap: string) =>
      `/api${session(id)}/snaps/${encodeURIComponent(snap)}`,
  },
  config: () => request<ConfigResponse>('/config', undefined, 'GET'),
  models: (connection?: AgentConnection | null) =>
    request<ModelsResponse>('/models', undefined, 'GET', connection),
  sessions: () => request<SessionSummary[]>('/sessions', undefined, 'GET'),
  // A chat is held in the interface's language: the agent's replies and the demo's copy.
  create: (model?: string, effort?: Effort) =>
    request<SessionSummary>(
      '/sessions',
      { model, effort, locale: LOCALE },
      'POST',
    ),
  send: (id: string, body: SendBody) =>
    request<SendResult>(`${session(id)}/messages`, body, 'POST'),
  check: (id: string) =>
    request<PreviewReport>(`${session(id)}/check`, {}, 'POST'),
  cancel: (id: string) => request<void>(`${session(id)}/cancel`, {}, 'POST'),
  answer: (id: string, qid: string, answers: Answers) =>
    request<void>(`${session(id)}/answer`, { qid, answers }, 'POST'),
  restore: (id: string, turn: number) =>
    request<void>(`${session(id)}/restore`, { turn }, 'POST'),
  approve: (id: string) =>
    request<ApproveResult>(`${session(id)}/approve`, {}, 'POST'),
  versions: (id: string) =>
    request<VersionInfo[]>(`${session(id)}/versions`, undefined, 'GET'),
  before: (id: string, on: boolean, turn?: number) =>
    request<BeforeResult>(
      `${session(id)}/before`,
      { on, turn } satisfies BeforeBody,
      'POST',
    ),
  remove: (id: string) => request<void>(session(id), undefined, 'DELETE'),
  rename: (id: string, title: string | null) =>
    request<SessionSummary>(`${session(id)}/title`, { title }, 'PUT'),
  tray: (id: string) =>
    request<TrayItem[]>(`${session(id)}/tray`, undefined, 'GET'),
  saveTray: (id: string, items: TrayItem[]) =>
    request<void>(`${session(id)}/tray`, { items }, 'PUT'),
  snap: (id: string, body: SnapBody) =>
    request<NonNullable<TrayItem['shot']>>(
      `${session(id)}/snaps`,
      body,
      'POST',
    ),
  textEdit: (id: string, body: TextEditBody) =>
    request<ManualEditResult>(`${session(id)}/text-edit`, body, 'POST'),
  files: (id: string) =>
    request<AttachmentInfo[]>(`${session(id)}/files`, undefined, 'GET'),
  deleteFile: (id: string, fileId: string) =>
    request<void>(
      `${session(id)}/files/${encodeURIComponent(fileId)}`,
      undefined,
      'DELETE',
    ),
  metrics: () => request<SessionMetrics[]>('/metrics', undefined, 'GET'),
  metricsOf: (id: string) =>
    request<SessionMetrics>(
      `/metrics/${encodeURIComponent(id)}`,
      undefined,
      'GET',
    ),
}
