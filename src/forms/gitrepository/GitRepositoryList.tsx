import { type FC } from 'react'
import { useList } from '../../hooks/useResource'
import { ResourceList } from '../../components/ResourceList'
import type { CRStatus } from '../../types'

const KIND = 'gitrepositories'

function getSubItems(item: CRStatus) {
  const spec   = item.spec as Record<string, unknown> ?? {}
  const c      = (spec.contract ?? spec) as Record<string, unknown>
  const branch = String(c.branch ?? 'main')
  const url    = String(c.url ?? '—')
    .replace(/^https?:\/\/github\.com\//, '')
    .replace(/\.git$/, '')
  return [
    { value: branch, variant: 'tag' as const },
    { value: url,    variant: 'text' as const },
  ]
}

export const GitRepositoryList: FC = () => {
  const { data, loading, error } = useList(KIND)

  return (
    <ResourceList
      kind="gitrepositories"
      title="git repository"
      items={data?.items ?? []}
      loading={loading}
      error={error}
      createPath="/gitrepositories/new"
      getSubItems={getSubItems}
    />
  )
}
