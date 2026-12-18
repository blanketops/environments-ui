import { useState, type FC } from 'react'
import { useNavigate } from 'react-router-dom'
import { Field, Input, Select } from '../shared/FormField'
import { IconSelector } from '../shared/IconSelector'
import { TagInput } from '../shared/TagInput'
import { YamlPreview } from '../shared/YamlPreview'
import { client } from '../../api/client'

interface ServiceUnitFormProps {
  mode?: 'create' | 'patch'
  initialName?: string
  initialValues?: {
    type?: string
    buildRef?: string
    imageRef?: string
    port?: number
    protocol?: string
    envVars?: string[]
  }
}

export const ServiceUnitForm: FC<ServiceUnitFormProps> = ({
  mode = 'create',
  initialName = '',
  initialValues = {},
}) => {
  const nav = useNavigate()
  const [name, setName] = useState(initialName)
  const [namespace, setNs] = useState('blanketops-environments')
  const [type, setType] = useState(initialValues.type ?? 'build')
  const [buildRef, setBuildRef] = useState(initialValues.buildRef ?? '')
  const [imageRef, setImageRef] = useState(initialValues.imageRef ?? '')
  const [port, setPort] = useState(initialValues.port ?? '8080')
  const [protocol, setProtocol] = useState(initialValues.protocol ?? 'TCP')
  const [envVars, setEnvVars] = useState<string[]>(initialValues.envVars ?? [])
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const isPatch = mode === 'patch'

  const spec = {
    contract: {
      type,
      ...(type === 'build' && buildRef ? { buildRef: { name: buildRef } } : {}),
      image: imageRef,
      containerPort: Number(port),
      size: 1,
      ...(envVars.length ? { env: envVars.map(e => { const p = e.split('='); return { name: p[0], value: p.slice(1).join('=') } }) } : {}),
    },
    ...(isPatch ? {} : {}),
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true); setError(null)
    try {
      if (isPatch) {
        // Patch: send only spec; name/namespace stay immutable
        await client('serviceunits').patch(initialName, { spec: spec.contract }, 'blanketops-environments')
      } else {
        // Create: full metadata + spec
        await client('serviceunits').create({ metadata: { name, namespace }, spec })
      }
      nav('/serviceunits')
    } catch (err) { setError(String(err)) }
    finally { setSaving(false) }
  }

  return (
    <div className="form-page">
      <div className="card">
        <div className="card-hdr">
          <span className="card-title">new service unit</span>
          <span className="kind-badge">ServiceUnit</span>
        </div>
        <div className="form-split">
          <form onSubmit={handleSubmit} className="form-body">
            <div className="form-sec"><span className="form-sec-title">METADATA</span><div className="form-sec-line" /></div>
            <div className="form-row">
              <Field label="name" required>
                <Input value={name} onChange={e => setName(e.target.value)} placeholder="serviceunit-for-kaniko-web-sample" required />
              </Field>
              <Field label="namespace" required>
                <Input value={namespace} onChange={e => setNs(e.target.value)} />
              </Field>
            </div>

            <div className="form-sec"><span className="form-sec-title">UNIT TYPE</span><div className="form-sec-line" /></div>
            <IconSelector cols={2} value={type} onChange={setType} options={[
              { value: 'build', icon: 'ti-hammer', label: 'build', sub: 'Image produced by a Build CR. Tracks the latest successful BuildRun.' },
              { value: 'static', icon: 'ti-photo', label: 'static', sub: 'Pinned image reference. You control when to update the tag.' },
            ]} />

            <div className="form-sec"><span className="form-sec-title">IMAGE CONFIG</span><div className="form-sec-line" /></div>
            {type === 'build' && (
              <Field label="buildRef.name" hint="Name of the Build CR">
                <Input value={buildRef} onChange={e => setBuildRef(e.target.value)} placeholder="build-for-kaniko-sample" />
              </Field>
            )}
            <Field label="image" required hint="Full image ref. For build type, used as fallback until first BuildRun.">
              <Input value={imageRef} onChange={e => setImageRef(e.target.value)} placeholder="docker.io/org/app:main" required />
            </Field>
            <div className="form-row">
              <Field label="containerPort">
                <Input type="number" value={port} onChange={e => setPort(e.target.value)} />
              </Field>
              <Field label="protocol">
                <Select value={protocol} onChange={e => setProtocol(e.target.value)}>
                  {['TCP', 'HTTP', 'HTTP2', 'gRPC'].map(p => <option key={p}>{p}</option>)}
                </Select>
              </Field>
            </div>
            <Field label="env" hint="KEY=VALUE — press Enter to add">
              <TagInput value={envVars} onChange={setEnvVars} placeholder="NODE_ENV=production" />
            </Field>

            {error && <p className="form-submit-error">{error}</p>}
            <div className="form-footer">
              <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'creating…' : 'create'}</button>
              <button type="button" className="btn" onClick={() => nav('/serviceunits')}>cancel</button>
            </div>
          </form>
          <div className="form-yaml-panel">
            <YamlPreview value={{ apiVersion: 'environments.blanketops.dev/v1alpha1', kind: 'ServiceUnit', metadata: { name, namespace }, spec }} />
          </div>
        </div>
      </div>
    </div>
  )
}
