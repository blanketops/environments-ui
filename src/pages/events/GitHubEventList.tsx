import { type FC } from 'react'
import { useList } from '../../hooks/useResource'
import { ResourceList } from '../../components/ResourceList'
import type { CRStatus } from '../../types'

const KIND = 'githubevents'

function getSubItems(item: CRStatus) {
  const spec    = item.spec as Record<string, unknown> ?? {}
  const repoRef = String(spec.repository ?? spec.repositoryRef ?? '—')
  const evType  = String(spec.eventType ?? (Array.isArray(spec.events) ? (spec.events as string[])[0] : '—'))
  return [
    { value: repoRef, variant: 'text' as const },
    { value: evType,  variant: 'tag' as const },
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
