import { type FC } from 'react'
import { useList } from '../../hooks/useResource'
import { ResourceList } from '../../components/ResourceList'
import type { CRStatus } from '../../types'

const KIND = 'serviceunits'

function getSubItems(item: CRStatus) {
  const spec      = item.spec as Record<string, unknown> ?? {}
  const c         = (spec.contract ?? spec) as Record<string, unknown>
  const unitType  = String(c.type ?? '—')
  const appType   = String(c.appType ?? '')
  const stackType = String(c.stackType ?? '')
  const desc      = [appType, stackType].filter(Boolean).join(' · ') || '—'
  return [
    { value: unitType, variant: 'tag' as const },
    { value: desc,     variant: 'text' as const },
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
