import { type FC } from 'react'
import { useList } from '../../hooks/useResource'
import { ResourceList } from '../../components/ResourceList'
import type { CRStatus } from '../../types'

const KIND = 'routes'

function getSubItems(item: CRStatus) {
  const spec = item.spec as Record<string, unknown> ?? {}
  const host = String(spec.host ?? '—')
  const tls  = spec.tlsEnabled ? 'TLS' : 'no-TLS'
  return [
    { value: host, variant: 'text' as const },
    { value: tls,  variant: 'tag' as const },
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
