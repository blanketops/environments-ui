import { type FC } from 'react'

export const Dot: FC<{ phase: string }> = ({ phase }) => {
  const p = 'ready'.includes(phase.toLowerCase()) ? 'ready' : 
            'running'.includes(phase.toLowerCase()) ? 'running' :
            'failed'.includes(phase.toLowerCase()) ? 'failed' : 'pending'
  const cls = p === 'ready' ? 'dot-ready' : p === 'running' ? 'dot-running' : p === 'failed' ? 'dot-failed' : 'dot-pending'
  return <span className={`dot ${cls}`} />
}
