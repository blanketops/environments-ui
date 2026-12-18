import { type FC } from 'react'
import { useList } from '../../hooks/useResource'
import { ResourceList } from '../../components/ResourceList'
import type { CRStatus } from '../../types'

const KIND = 'environments'

function getSubItems(item: CRStatus) {
  const spec    = item.spec as Record<string, unknown> ?? {}
  const c       = (spec.contract ?? spec) as Record<string, unknown>
  const envType = String(c.envType ?? '—')
  const ss      = c.secretStore as Record<string, unknown> | undefined
  const store   = ss?.name ? String(ss.name) : '—'
  return [
    { value: envType, variant: 'tag' as const },
    { value: store,   variant: 'text' as const },
  ]
}

export const EnvironmentList: FC = () => {
  const { data, loading, error } = useList(KIND)

  return (
    <ResourceList
      kind="environments"
      title="environment"
      items={data?.items ?? []}
      loading={loading}
      error={error}
      createPath="/environments/new"
      getSubItems={getSubItems}
    />
  )
}
