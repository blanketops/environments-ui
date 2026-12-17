import { type FC } from 'react'
import { useList } from '../../hooks/useResource'
import { ResourceList } from '../../components/ResourceList'
import type { CRStatus } from '../../types'

const KIND = 'serviceunits'

function getSubItems(item: CRStatus) {
  const spec     = item.spec as Record<string, unknown> ?? {}
  const type     = String(spec.type ?? '—')
  const appType  = String(spec.appType ?? '')
  const stackType = String(spec.stackType ?? '')
  const desc     = [appType, stackType].filter(Boolean).join(' · ') || '—'
  return [
    { value: type, variant: 'tag' as const },
    { value: desc, variant: 'text' as const },
  ]
}

export const ServiceUnitList: FC = () => {
  const { data, loading, error } = useList(KIND)

  return (
    <ResourceList
      kind="serviceunits"
      title="service unit"
      items={data?.items ?? []}
      loading={loading}
      error={error}
      createPath="/serviceunits/new"
      getSubItems={getSubItems}
    />
  )
}
