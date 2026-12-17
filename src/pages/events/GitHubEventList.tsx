import { type FC } from 'react'
import { useList } from '../../hooks/useResource'
import { ResourceList } from '../../components/ResourceList'
import type { CRStatus } from '../../types'

const KIND = 'githubevents'

function getSubItems(item: CRStatus) {
  const spec = item.spec as Record<string, unknown> ?? {}
  const c    = (spec.contract ?? spec) as Record<string, unknown>
  const type = String(c.type ?? '—')
  const repo = String(c.repository ?? '—')
  return [
    { value: type, variant: 'tag' as const },
    { value: repo, variant: 'text' as const },
  ]
}

export const GitHubEventList: FC = () => {
  const { data, loading, error } = useList(KIND)

  return (
    <ResourceList
      kind="githubevents"
      title="github event"
      items={data?.items ?? []}
      loading={loading}
      error={error}
      createPath="/githubevents/new"
      getSubItems={getSubItems}
    />
  )
}
