import type { FC } from 'react'
import { Link } from 'react-router-dom'
import type { CRStatus } from '../types'
import { normalizePhase } from '../types'

function computeAge(item: CRStatus): string {
  const t = item.conditions[0]?.lastTransitionTime
  if (!t) return '—'
  const diff = Date.now() - new Date(t).getTime()
  if (diff < 60_000)      return `${Math.floor(diff / 1000)}s`
  if (diff < 3_600_000)   return `${Math.floor(diff / 60_000)}m`
  if (diff < 86_400_000)  return `${Math.floor(diff / 3_600_000)}h`
  return `${Math.floor(diff / 86_400_000)}d`
}

export type SubVariant = 'text' | 'tag' | 'tag-amber' | 'tag-purple' | 'tag-green' | 'tag-blue'

export interface SubItem {
  value: string
  variant?: SubVariant
}

interface Props {
  title: string
  items: CRStatus[]
  loading?: boolean
  error?: string | null
  createPath?: string
  selected: CRStatus | null
  onSelect: (item: CRStatus | null) => void
  getSubItems?: (item: CRStatus) => SubItem[]
}

function TagEl({ item }: { item: SubItem }) {
  if (!item.variant || item.variant === 'text') {
    return <span className="row-sub-item">{item.value}</span>
  }
  const cls = item.variant.startsWith('tag-')
    ? `tag ${item.variant}`
    : `tag tag-${item.variant}`
  return <span className={cls}>{item.value}</span>
}

/** Surface BlanketOps env labels as coloured chips. */
function getEnvLabelChips(labels?: Record<string, string>): SubItem[] {
  if (!labels) return []
  const chips: SubItem[] = []
  const envType = labels['environments.blanketops.dev/type']
  const envName = labels['environments.blanketops.dev/name']
  if (envType) {
    const variant: SubVariant =
      envType === 'prod' ? 'tag-amber'
      : envType === 'staging' ? 'tag-purple'
      : 'tag-green'
    chips.push({ value: envType, variant })
  }
  if (envName) chips.push({ value: envName, variant: 'text' })
  return chips
}

/** Live phase counts for card header pills. */
function phaseCounts(items: CRStatus[]) {
  const counts = { ready: 0, running: 0, failed: 0, pending: 0 }
  for (const item of items) {
    const p = normalizePhase(item.phase)
    if (p in counts) counts[p as keyof typeof counts]++
  }
  return counts
}

export const ResourceList: FC<Props> = ({
  title, items, loading, error, createPath, selected, onSelect, getSubItems,
}) => {
  if (loading && items.length === 0) return (
    <div className="card">
      <div className="card-hdr"><span className="card-title">{title}s</span></div>
      <div className="loading-state"><div className="spinner-lg" />loading {title}s…</div>
    </div>
  )
  if (error) return (
    <div className="card">
      <div className="card-hdr"><span className="card-title">{title}s</span></div>
      <div className="loading-state list-error"><i className="ti ti-alert-circle" />Error: {error}</div>
    </div>
  )

  const counts = phaseCounts(items)

  return (
    <div className="card">
      <div className="card-hdr">
        <span className="card-title">{title}s</span>
        <div className="card-hdr-actions">
          {counts.running > 0 && (
            <span className="phase-pill phase-pill--running">
              <span className="dot dot-running" />{counts.running} running
            </span>
          )}
          {counts.failed > 0 && (
            <span className="phase-pill phase-pill--failed">
              <span className="dot dot-failed" />{counts.failed} failed
            </span>
          )}
          {counts.ready > 0 && (
            <span className="phase-pill phase-pill--ready">
              <span className="dot dot-ready" />{counts.ready} ready
            </span>
          )}
          <span className="total-badge">{items.length} total</span>
          {createPath && (
            <Link to={createPath} className="btn btn-primary">
              <i className="ti ti-plus" />create
            </Link>
          )}
        </div>
      </div>

      {loading && items.length > 0 && (
        <div className="tbar" style={{ height: 2 }}>
          <div className="tbar-fill tbar-fill--active" />
        </div>
      )}

      {items.length === 0 ? (
        <div className="empty-state">
          no {title} CRs yet
          {createPath && <> — <Link to={createPath} className="list-create-link">create one</Link></>}
        </div>
      ) : (
        items.map(item => {
          const isSel  = selected?.name === item.name && selected?.namespace === item.namespace
          const phase  = normalizePhase(item.phase)
          const sub    = getSubItems?.(item) ?? []
          const labels = getEnvLabelChips(item.labels)
          const labelValues = new Set(labels.map(l => l.value))
          const allSub = [...labels, ...sub.filter(s => !labelValues.has(s.value))]
          const age    = computeAge(item)
          return (
            <div
              key={`${item.namespace}/${item.name}`}
              className={`list-row list-row--${phase}${isSel ? ' selected' : ''}`}
              onClick={() => onSelect(isSel ? null : item)}
              role="button"
              tabIndex={0}
              onKeyDown={e => e.key === 'Enter' && onSelect(isSel ? null : item)}
            >
              <span className={`dot dot-${phase}`} />
              <div className="row-main">
                <div className="row-name">{item.name}</div>
                <div className="row-sub">
                  <span className="row-ns">{item.namespace}</span>
                  {allSub.map((s, idx) => <TagEl key={idx} item={s} />)}
                </div>
              </div>
              <span className="row-age">{age}</span>
              <span className={`badge badge-${phase}`}>{phase}</span>
              <i className={`ti ${isSel ? 'ti-chevron-down' : 'ti-chevron-right'} row-chevron${isSel ? ' row-chevron--open' : ''}`} />
            </div>
          )
        })
      )}
    </div>
  )
}
