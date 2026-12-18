import { type FC } from 'react'
import { useList } from '../../hooks/useResource'
import { ResourceList } from '../../components/ResourceList'
import type { CRStatus } from '../../types'

const KIND = 'routes'

function getSubItems(item: CRStatus) {
  const spec = item.spec as Record<string, unknown> ?? {}
  const c    = (spec.contract ?? spec) as Record<string, unknown>
  const type = String(c.type ?? '—')
  const host = String(c.host ?? '—')
  const tls  = c.tls === true
  return [
    { value: type,          variant: 'tag' as const },
    { value: host,          variant: 'text' as const },
    { value: tls ? 'TLS' : 'no-TLS', variant: tls ? ('tag-green' as const) : ('text' as const) },
  ]
}

export const RouteList: FC = () => {
  const { data, loading, error } = useList(KIND)

  return (
    <ResourceList
      kind="routes"
      title="route"
      items={data?.items ?? []}
      loading={loading}
      error={error}
      createPath="/routes/new"
      getSubItems={getSubItems}
    />
  )
}
