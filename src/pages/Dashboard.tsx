import type { FC } from 'react'
import { Link } from 'react-router-dom'
import { useList } from '../hooks/useResource'
import type { Kind } from '../types'
import { normalizePhase } from '../types'

// ── Health ────────────────────────────────────────────────────────────────────

interface HealthKind { kind: Kind; icon: string; label: string }

const HEALTH_KINDS: HealthKind[] = [
  { kind: 'environments',    icon: 'ti-box',           label: 'environments' },
  { kind: 'builds',          icon: 'ti-package',       label: 'builds' },
  { kind: 'packages',        icon: 'ti-box-multiple',  label: 'packages' },
  { kind: 'serviceunits',    icon: 'ti-server',        label: 'service units' },
  { kind: 'deployments',     icon: 'ti-rocket',        label: 'deployments' },
  { kind: 'routes',          icon: 'ti-route',         label: 'routes' },
  { kind: 'domains',         icon: 'ti-world',         label: 'domains' },
  { kind: 'supplychains',    icon: 'ti-shield-check',  label: 'supply chains' },
]

function HealthCard({ kind, icon, label }: HealthKind) {
  const { data, loading } = useList(kind)
  const items = data?.items ?? []
  
  // Use normalizePhase for consistent phase matching
  const getPhase = (item: typeof items[0]) => normalizePhase(item.phase)
  const ready   = items.filter(i => getPhase(i) === 'ready').length
  const running = items.filter(i => getPhase(i) === 'running').length
  const failed  = items.filter(i => getPhase(i) === 'failed').length
  const pending = items.filter(i => getPhase(i) === 'pending').length
  const total   = items.length

  if (loading) return (
    <div className="health-card">
      <div className="health-label"><i className={`ti ${icon}`} />{label}</div>
      <div className="health-skel" />
    </div>
  )

  return (
    <Link to={`/${kind}`} style={{ textDecoration: 'none' }}>
      <div className="health-card">
        <div className="health-label"><i className={`ti ${icon}`} />{label}</div>
        <div className="health-nums">
          <div className="hnum hnum-ready">  <div className="hnum-val">{ready}</div>  <div className="hnum-lbl">ready</div></div>
          {running > 0 && <div className="hnum hnum-running"><div className="hnum-val">{running}</div><div className="hnum-lbl">running</div></div>}
          {failed  > 0 && <div className="hnum hnum-failed"> <div className="hnum-val">{failed}</div> <div className="hnum-lbl">failed</div></div>}
          {pending > 0 && <div className="hnum hnum-pending"><div className="hnum-val">{pending}</div><div className="hnum-lbl">pending</div></div>}
          <div className="hnum hnum-total">
            <div className="hnum-val">{total}</div>
            <div className="hnum-lbl">total</div>
          </div>
        </div>
        {total > 0 && (
          <div className="health-bar">
            {ready   > 0 && <div className="hb-seg hb-ready"   style={{ width: `${ready/total*100}%` }} />}
            {running > 0 && <div className="hb-seg hb-running" style={{ width: `${running/total*100}%` }} />}
            {failed  > 0 && <div className="hb-seg hb-failed"  style={{ width: `${failed/total*100}%` }} />}
            {pending > 0 && <div className="hb-seg hb-pending" style={{ width: `${pending/total*100}%` }} />}
          </div>
        )}
      </div>
    </Link>
  )
}

// ── Environment Pipeline (real data) ──────────────────────────────────────────

type StageStatus = 'ready' | 'running' | 'pending' | 'failed'

interface Stage { label: string; icon: string; status: StageStatus }

function getStageStatus(items: { phase: string }[]): StageStatus {
  if (items.length === 0) return 'pending'
  const phases = items.map(i => normalizePhase(i.phase))
  if (phases.some(p => p === 'failed')) return 'failed'
  if (phases.some(p => p === 'running')) return 'running'
  if (phases.every(p => p === 'ready')) return 'ready'
  return 'pending'
}

function EnvironmentPipeline({ env }: { env: { name: string; namespace: string; phase: string } }) {
  // Fetch all related resources for this environment
  const gitrepos    = useList('gitrepositories', env.namespace)
  const githoevents = useList('githubevents', env.namespace)
  const builds      = useList('builds', env.namespace)
  const supplychains= useList('supplychains', env.namespace)
  const packages    = useList('packages', env.namespace)
  const serviceunits= useList('serviceunits', env.namespace)
  const deployments = useList('deployments', env.namespace)
  const routes      = useList('routes', env.namespace)
  const domains     = useList('domains', env.namespace)

  const loading = gitrepos.loading || githoevents.loading || builds.loading || 
                  supplychains.loading || packages.loading || serviceunits.loading ||
                  deployments.loading || routes.loading || domains.loading

  const buildStages: Stage[] = [
    { label: 'GitRepository', icon: 'ti-git-branch',  status: getStageStatus(gitrepos.data?.items ?? []) },
    { label: 'GitHubEvent',   icon: 'ti-webhook',     status: getStageStatus(githoevents.data?.items ?? []) },
    { label: 'Build',         icon: 'ti-package',     status: getStageStatus(builds.data?.items ?? []) },
    { label: 'SupplyChain',   icon: 'ti-shield-check',status: getStageStatus(supplychains.data?.items ?? []) },
    { label: 'Package',       icon: 'ti-box-multiple',status: getStageStatus(packages.data?.items ?? []) },
    { label: 'ServiceUnit',   icon: 'ti-server',      status: getStageStatus(serviceunits.data?.items ?? []) },
    { label: 'Deployment',    icon: 'ti-rocket',      status: getStageStatus(deployments.data?.items ?? []) },
  ]

  const netStages: Stage[] = [
    { label: 'Route',  icon: 'ti-route', status: getStageStatus(routes.data?.items ?? []) },
    { label: 'Domain', icon: 'ti-world', status: getStageStatus(domains.data?.items ?? []) },
  ]

  const STATUS_CLS: Record<StageStatus, string> = {
    ready:   'ps-ready',
    running: 'ps-running',
    failed:  'ps-failed',
    pending: 'ps-pending',
  }

  if (loading) return (
    <div className="pipeline-card">
      <div className="pipeline-hdr">
        <i className="ti ti-box" style={{ color: 'var(--text2)' }} />
        <span className="env-name-label">{env.name}</span>
        <span className="tag tag-blue">{normalizePhase(env.phase)}</span>
      </div>
      <div className="pipeline-skel" />
    </div>
  )

  return (
    <Link to={`/environments/${env.namespace}/${env.name}`} style={{ textDecoration: 'none' }}>
      <div className="pipeline-card">
        <div className="pipeline-hdr">
          <i className="ti ti-box" style={{ color: 'var(--text2)' }} />
          <span className="env-name-label">{env.name}</span>
          <span className="tag tag-blue">{normalizePhase(env.phase)}</span>
        </div>
        <div className="pipeline-track-label">BUILD CHAIN</div>
        <div className="pipeline-stages">
          {buildStages.map((s, i) => (
            <div key={s.label} className="ps">
              <div className="ps-block">
                <div className={`ps-icon ${STATUS_CLS[s.status]}`}>
                  <i className={`ti ${s.icon}`} />
                  {s.status === 'running' && <div className="spinner" />}
                </div>
                <div className="ps-label">{s.label}</div>
              </div>
              {i < buildStages.length - 1 && (
                <div className="ps-arrow"><i className="ti ti-chevron-right" /></div>
              )}
            </div>
          ))}
        </div>
        <div className="pipeline-track-label" style={{ marginTop: 10 }}>NETWORKING</div>
        <div className="pipeline-stages">
          {netStages.map((s, i) => (
            <div key={s.label} className="ps">
              <div className="ps-block">
                <div className={`ps-icon ${STATUS_CLS[s.status]}`}>
                  <i className={`ti ${s.icon}`} />
                  {s.status === 'running' && <div className="spinner" />}
                </div>
                <div className="ps-label">{s.label}</div>
              </div>
              {i < netStages.length - 1 && (
                <div className="ps-arrow"><i className="ti ti-chevron-right" /></div>
              )}
            </div>
          ))}
        </div>
      </div>
    </Link>
  )
}

// ── Quick actions ─────────────────────────────────────────────────────────────

const QUICK_ACTIONS = [
  { icon: 'ti-box',         label: 'New Environment', sub: 'root CR',              bg: 'var(--blue-bg)',   c: 'var(--blue)',   to: '/environments' },
  { icon: 'ti-package',     label: 'New Build',       sub: 'kaniko · buildah',     bg: 'var(--green-bg)',  c: 'var(--green)',  to: '/builds' },
  { icon: 'ti-box-multiple',label: 'New Package',     sub: 'kustomize · state repo',bg: 'var(--bg3)',      c: 'var(--text2)', to: '/packages' },
  { icon: 'ti-server',      label: 'New ServiceUnit', sub: 'static · build',       bg: 'var(--red-bg)',    c: 'var(--red)',    to: '/serviceunits' },
  { icon: 'ti-route',       label: 'New Route',       sub: 'platform · custom',    bg: 'var(--blue-bg)',   c: 'var(--blue)',   to: '/routes' },
]

// ── Dashboard ─────────────────────────────────────────────────────────────────

export const Dashboard: FC = () => {
  const { data: envsData, loading: envsLoading } = useList('environments')
  const environments = envsData?.items ?? []

  return (
    <div className="dashboard">
      <div className="section-title">HEALTH</div>
      <div className="health-grid">
        {HEALTH_KINDS.map(h => <HealthCard key={h.kind} {...h} />)}
      </div>

      <div className="section-title" style={{ marginTop: 6 }}>ENVIRONMENT PIPELINES</div>
      {envsLoading ? (
        <div className="pipeline-card"><div className="pipeline-skel" /></div>
      ) : environments.length === 0 ? (
        <div className="home-empty">No environments found</div>
      ) : (
        environments.map(env => <EnvironmentPipeline key={`${env.namespace}/${env.name}`} env={env} />))
      }

      <div className="section-title" style={{ marginTop: 6 }}>QUICK ACTIONS</div>
      <div className="qa-grid">
        {QUICK_ACTIONS.map(qa => (
          <Link key={qa.label} to={qa.to} style={{ textDecoration: 'none' }}>
            <div className="qa-card">
              <div className="qa-icon" style={{ background: qa.bg, color: qa.c }}>
                <i className={`ti ${qa.icon}`} />
              </div>
              <div>
                <div className="qa-label">{qa.label}</div>
                <div className="qa-sub">{qa.sub}</div>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
