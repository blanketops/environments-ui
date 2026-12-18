import { useEffect, useState, type FC } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { buildsClient } from '../../api/client'
import type { CRStatus } from '../../types'

// Mounted at /builds/:namespace/:name/patch
// Fetches the existing Build CR and shows patch mode UI
export const BuildPatch: FC = () => {
  const { namespace = '', name = '' } = useParams<{ namespace: string; name: string }>()
  const nav = useNavigate()

  const [cr, setCr] = useState<CRStatus | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!namespace || !name) return
    setLoading(true)
    buildsClient
      .get(name, namespace)
      .then(setCr)
      .catch(err => setError(String(err)))
      .finally(() => setLoading(false))
  }, [namespace, name])

  if (loading) return (
    <div className="loading-state">
      <div className="spinner-lg" /> loading build…
    </div>
  )

  if (error) return (
    <div className="loading-state">
      <span className="list-error">
        <i className="ti ti-alert-circle" style={{ marginRight: 6 }} /> {error}
      </span>
      <button className="btn" onClick={() => nav('/builds')}>back</button>
    </div>
  )

  if (!cr) return null

  return (
    <div>
      <h2>Patch Build: {cr.name}</h2>
      <p>Namespace: {cr.namespace}</p>
      <p>Phase: {cr.phase}</p>
      <pre>{JSON.stringify(cr.spec, null, 2)}</pre>
      <button className="btn" onClick={() => nav('/builds')}>back</button>
    </div>
  )
}
