import { type FC } from 'react'

const STEPS = ['source', 'build', 'push']

function stepsFor(phase: string): string[] {
  const p = phase.toLowerCase()
  if (p === 'ready' || p === 'succeeded') return ['succeeded', 'succeeded', 'succeeded']
  if (p === 'failed') return ['succeeded', 'failed', 'pending']
  if (p === 'running') return ['succeeded', 'running', 'pending']
  return ['pending', 'pending', 'pending']
}

const icons: Record<string, string> = {
  succeeded: '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>',
  running:   '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" style="animation:spin .9s linear infinite"><line x1="12" y1="2" x2="12" y2="6"/><line x1="12" y1="18" x2="12" y2="22"/><line x1="4.93" y1="4.93" x2="7.76" y2="7.76"/><line x1="16.24" y1="16.24" x2="19.07" y2="19.07"/><line x1="2" y1="12" x2="6" y2="12"/><line x1="18" y1="12" x2="22" y2="12"/></svg>',
  failed:    '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>',
  pending:   '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>',
}

export const StepGraph: FC<{ phase: string }> = ({ phase }) => {
  const sts = stepsFor(phase)
  return (
    <div className="sgraph">
      {STEPS.map((name, i) => (
        <div key={name} style={{ display: 'flex', alignItems: 'center' }}>
          {i > 0 && <div className={`sg-conn${sts[i-1] === 'succeeded' ? ' sg-conn--done' : ''}`} />}
          <div className={`sg-step sg-step--${sts[i]}`}>
            <span dangerouslySetInnerHTML={{ __html: icons[sts[i]] ?? icons.pending }} />
            {name}
          </div>
        </div>
      ))}
    </div>
  )
}
