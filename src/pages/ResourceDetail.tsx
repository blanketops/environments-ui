import { useState, type FC } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useResource, useEvents } from '../hooks/useResource'
import { deleteResource } from '../api/client'
import { ConditionsPanel } from '../components/ConditionsPanel'
import { EventsPanel }     from '../components/EventsPanel'
import { YamlBlock, toYaml } from '../components/YamlBlock'
import { normalizePhase, KIND_GROUP, KIND_SINGULAR } from '../types'
import type { Kind } from '../types'
import { ConfirmDialog } from '../components/ConfirmDialog'

// ── route label for each kind ──────────────────────────────────────────────
const KIND_ROUTE_LABEL: Record<string, string> = {
  environments:    'Environments',
  builds:          'Builds',
  packages:        'Packages',
  serviceunits:    'Service Units',
  deployments:     'Deployments',
  gitrepositories: 'Git Repositories',
  githubevents:    'GitHub Events',
  routes:          'Routes',
  domains:         'Domains',
  supplychains:    'Supply Chains',
}

// ── spec field flattener ───────────────────────────────────────────────────
function flattenSpec(spec: unknown, prefix = ''): [string, string][] {
  if (!spec || typeof spec !== 'object') return []
  return Object.entries(spec as Record<string, unknown>).flatMap(([k, v]) => {
    const key = prefix ? `${prefix}.${k}` : k
    if (v !== null && typeof v === 'object' && !Array.isArray(v)) {
      return flattenSpec(v, key)
    }
    return [[key, Array.isArray(v) ? (v as unknown[]).join(', ') : String(v ?? '—')]] as [string, string][]
  })
}

// ── tabs ───────────────────────────────────────────────────────────────────
const TABS = ['overview', 'yaml', 'conditions', 'events'] as const
type Tab = typeof TABS[number]
const TAB_ICONS: Record<Tab, string> = {
  overview:   'ti-layout-list',
  yaml:       'ti-code',
  conditions: 'ti-checks',
  events:     'ti-activity',
}

interface Props { kind: string }

export const ResourceDetail: FC<Props> = ({ kind }) => {
  const { namespace = '', name = '' } = useParams<{ namespace: string; name: string }>()
  const nav = useNavigate()

  const { data, loading, error } = useResource(kind, namespace, name)
  const { data: events } = useEvents(kind, namespace, name)

  const [tab,          setTab]    = useState<Tab>('overview')
  const [confirmOpen,  setConfirm] = useState(false)
  const [copied,       setCopied] = useState(false)

  const listRoute = `/${kind}`
  const listLabel = KIND_ROUTE_LABEL[kind] ?? kind

  const handleDelete = async () => {
    await deleteResource(kind, namespace, name)
    setConfirm(false)
    nav(listRoute)
  }

  const copyYaml = () => {
    if (!data) return
    const yamlObj = {
      apiVersion: KIND_GROUP[kind as Kind] ?? 'environments.blanketops.dev/v1alpha1',
      kind:       KIND_SINGULAR[kind as Kind] ?? kind,
      metadata:   { name: data.name, namespace: data.namespace, labels: data.labels },
      spec:       data.spec,
      status:     { phase: data.phase, conditions: data.conditions },
    }
    navigator.clipboard.writeText(toYaml(yamlObj).trim()).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }

  // ── loading / error states ─────────────────────────────────────────────
  if (loading) return (
    <div className="det-page">
      <div className="det-breadcrumb">
        <Link to={listRoute} className="det-bc-link">{listLabel}</Link>
        <i className="ti ti-chevron-right det-bc-sep" />
        <span className="det-bc-cur">{name}</span>
      </div>
      <div className="loading-state"><div className="spinner-lg" />loading…</div>
    </div>
  )

  if (error || !data) return (
    <div className="det-page">
      <div className="det-breadcrumb">
        <Link to={listRoute} className="det-bc-link">{listLabel}</Link>
        <i className="ti ti-chevron-right det-bc-sep" />
        <span className="det-bc-cur">{name}</span>
      </div>
      <div className="loading-state list-error">
        <i className="ti ti-alert-circle" />{error ?? 'Not found'}
      </div>
    </div>
  )

  const phase       = normalizePhase(data.phase)
  const specFields  = flattenSpec((data.spec as Record<string, unknown>)?.contract ?? data.spec)
  const yamlObj     = {
    apiVersion: KIND_GROUP[kind as Kind] ?? 'environments.blanketops.dev/v1alpha1',
    kind:       KIND_SINGULAR[kind as Kind] ?? kind,
    metadata:   { name: data.name, namespace: data.namespace, labels: data.labels },
    spec:       data.spec,
    status:     { phase: data.phase, conditions: data.conditions },
  }

  return (
    <div className="det-page">

      {/* Breadcrumb */}
      <div className="det-breadcrumb">
        <Link to={listRoute} className="det-bc-link">
          <i className="ti ti-arrow-left" />{listLabel}
        </Link>
        <i className="ti ti-chevron-right det-bc-sep" />
        <span className="det-bc-cur">{name}</span>
      </div>

      {/* Header */}
      <div className="det-hdr">
        <div className="det-hdr-left">
          <span className={`dot dot-${phase} det-dot`} />
          <h1 className="det-title">{data.name}</h1>
          <span className={`badge badge-${phase}`}>{phase}</span>
          <span className="det-ns">{data.namespace}</span>
          {data.labels?.['environments.blanketops.dev/type'] && (
            <span className={`tag tag-${
              data.labels['environments.blanketops.dev/type'] === 'prod'    ? 'amber' :
              data.labels['environments.blanketops.dev/type'] === 'staging' ? 'purple' : 'green'
            }`}>{data.labels['environments.blanketops.dev/type']}</span>
          )}
        </div>
        <div className="det-hdr-actions">
          <Link
            to={`/${kind}/${namespace}/${name}/patch`}
            className="btn"
          >
            <i className="ti ti-edit" />patch
          </Link>
          <button type="button" className="btn btn-danger" onClick={() => setConfirm(true)}>
            <i className="ti ti-trash" />delete
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="det-tabs">
        {TABS.map(t => (
          <button
            key={t}
            type="button"
            className={`det-tab${tab === t ? ' det-tab--on' : ''}`}
            onClick={() => setTab(t)}
          >
            <i className={`ti ${TAB_ICONS[t]}`} />{t}
            {t === 'conditions' && data.conditions.length > 0 && (
              <span className="det-tab-badge">{data.conditions.length}</span>
            )}
            {t === 'events' && events.length > 0 && (
              <span className="det-tab-badge">{events.length}</span>
            )}
          </button>
        ))}
      </div>

      {/* Tab body */}
      <div className="det-body">

        {/* ── Overview ── */}
        {tab === 'overview' && (
          <div className="det-fields">
            <div className="sec-title">METADATA</div>
            {[
              ['name',       data.name],
              ['namespace',  data.namespace],
              ['generation', String(data.generation ?? '—')],
            ].map(([k, v]) => (
              <div key={k} className="field-row">
                <div className="fk">{k}</div>
                <div className="fv">{v}</div>
              </div>
            ))}

            {data.labels && Object.keys(data.labels).length > 0 && (
              <>
                <div className="sec-title">LABELS</div>
                {Object.entries(data.labels).map(([k, v]) => (
                  <div key={k} className="field-row">
                    <div className="fk">{k}</div>
                    <div className="fv">{v}</div>
                  </div>
                ))}
              </>
            )}

            {specFields.length > 0 && <div className="sec-title">SPEC</div>}
            {specFields.map(([k, v]) => (
              <div key={k} className="field-row">
                <div className="fk">{k}</div>
                <div className="fv">{v}</div>
              </div>
            ))}
          </div>
        )}

        {/* ── YAML ── */}
        {tab === 'yaml' && (
          <div>
            <div className="copy-btn">
              <button type="button" className="btn" onClick={copyYaml}>
                <i className={`ti ${copied ? 'ti-check' : 'ti-copy'}`} />
                {copied ? 'copied' : 'copy yaml'}
              </button>
            </div>
            <YamlBlock value={yamlObj} />
          </div>
        )}

        {/* ── Conditions ── */}
        {tab === 'conditions' && (
          <ConditionsPanel conditions={data.conditions} />
        )}

        {/* ── Events ── */}
        {tab === 'events' && (
          <EventsPanel events={events} />
        )}
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title={`Delete ${KIND_SINGULAR[kind as Kind] ?? kind}`}
        message={`Delete "${name}"? This cannot be undone.`}
        onConfirm={handleDelete}
        onCancel={() => setConfirm(false)}
      />
    </div>
  )
}
