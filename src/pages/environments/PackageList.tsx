import { type FC } from 'react'
import { useList } from '../../hooks/useResource'
import { ResourceList } from '../../components/ResourceList'
import type { CRStatus } from '../../types'

const KIND = 'packages'

function getSubItems(item: CRStatus) {
  const spec    = item.spec as Record<string, unknown> ?? {}
  const version = String(spec.packageVersion ?? spec.version ?? '—')
  const strat   = String((spec.stateRepo as Record<string, unknown>)?.strategy ?? spec.strategy ?? 'kustomize')
  return [
    { value: version, variant: 'tag' as const },
    { value: strat,   variant: 'text' as const },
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
