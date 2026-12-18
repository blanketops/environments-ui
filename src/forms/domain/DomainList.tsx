import { type FC } from 'react'
import { useList } from '../../hooks/useResource'
import { ResourceList } from '../../components/ResourceList'
import type { CRStatus } from '../../types'

const KIND = 'domains'

function getSubItems(item: CRStatus) {
  const spec    = item.spec as Record<string, unknown> ?? {}
  const c       = (spec.contract ?? spec) as Record<string, unknown>
  const domain    = String(c.domain ?? '—')
  const issuer    = String(c.issuer ?? '—')
  const challenge = String(c.challengeType ?? '—')
  return [
    { value: challenge, variant: 'tag' as const },
    { value: domain,    variant: 'text' as const },
    { value: issuer,    variant: 'text' as const },
  ]
}

export const DomainList: FC = () => {
  const { data, loading, error } = useList(KIND)

  return (
    <ResourceList
      kind="domains"
      title="domain"
      items={data?.items ?? []}
      loading={loading}
      error={error}
      createPath="/domains/new"
      getSubItems={getSubItems}
    />
  )
}
