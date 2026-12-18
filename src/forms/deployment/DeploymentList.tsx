import { type FC } from 'react'
import { useList } from '../../hooks/useResource'
import { ResourceList } from '../../components/ResourceList'
import type { CRStatus } from '../../types'

const KIND = 'deployments'

function getSubItems(item: CRStatus) {
  const spec     = item.spec as Record<string, unknown> ?? {}
  const c        = (spec.contract ?? spec) as Record<string, unknown>
  const strategy = String(c.strategy ?? '—')
  const su       = (c.serviceUnitRef as Record<string, unknown>)?.name
  return [
    { value: strategy,       variant: 'tag' as const },
    { value: String(su ?? '—'), variant: 'text' as const },
  ]
}

export const DeploymentList: FC = () => {
  const { data, loading, error } = useList(KIND)

  return (
    <ResourceList
      kind="deployments"
      title="deployment"
      items={data?.items ?? []}
      loading={loading}
      error={error}
      createPath="/deployments/new"
      getSubItems={getSubItems}
    />
  )
}
