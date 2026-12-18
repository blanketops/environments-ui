import { type FC } from 'react'
import { useList } from '../../hooks/useResource'
import { ResourceList } from '../../components/ResourceList'
import type { CRStatus } from '../../types'

const KIND = 'packages'

function getSubItems(item: CRStatus) {
  const spec = item.spec as Record<string, unknown> ?? {}
  const c    = (spec.contract ?? spec) as Record<string, unknown>
  const path = String(c.kustomizePath ?? '—')
  const repo = String(c.stateRepo ?? '—')
    .replace(/^https?:\/\/github\.com\//, '')
    .replace(/\.git$/, '')
  return [
    { value: path, variant: 'tag' as const },
    { value: repo, variant: 'text' as const },
  ]
}

export const PackageList: FC = () => {
  const { data, loading, error } = useList(KIND)

  return (
    <ResourceList
      kind="packages"
      title="package"
      items={data?.items ?? []}
      loading={loading}
      error={error}
      createPath="/packages/new"
      getSubItems={getSubItems}
    />
  )
}
