import type { ModelsResponse } from '../../shared/protocol'

import { useQuery } from '@tanstack/react-query'

import { modelLabel } from './labels'
import { useConnection } from './connection'
import { modelsQuery } from './queries'

export function useModels(): {
  models: ModelsResponse['models'] | null
  defaultId: string | null
  status: 'loading' | 'ready' | 'error'
  label(id: string): string
} {
  const { data, status } = useQuery(modelsQuery(useConnection()))
  return {
    models: data?.models ?? null,
    defaultId: data?.default ?? null,
    status:
      status === 'pending' ? 'loading' : status === 'error' ? 'error' : 'ready',
    label: (id) => modelLabel(data?.models.find((m) => m.id === id) ?? id),
  }
}
