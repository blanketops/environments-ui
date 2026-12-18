import { describe, it, expect } from 'vitest'
import { normalizePhase, ALL_KINDS, KIND_LABELS, KIND_SINGULAR } from './index'

describe('normalizePhase', () => {
  it('returns unknown for empty string', () => {
    expect(normalizePhase('')).toBe('unknown')
  })

  it('maps ENVIRONMENT_PHASE_READY → ready', () => {
    expect(normalizePhase('ENVIRONMENT_PHASE_READY')).toBe('ready')
  })

  it('maps ENVIRONMENT_PHASE_PENDING → pending', () => {
    expect(normalizePhase('ENVIRONMENT_PHASE_PENDING')).toBe('pending')
  })

  it('maps ENVIRONMENT_PHASE_FAILED → failed', () => {
    expect(normalizePhase('ENVIRONMENT_PHASE_FAILED')).toBe('failed')
  })

  it('maps BUILD_PHASE_RUNNING → running', () => {
    expect(normalizePhase('BUILD_PHASE_RUNNING')).toBe('running')
  })

  it('maps SUCCEEDED → ready', () => {
    expect(normalizePhase('SUCCEEDED')).toBe('ready')
  })

  it('maps APPLIED → ready', () => {
    expect(normalizePhase('APPLIED')).toBe('ready')
  })

  it('maps COMPLETE → ready', () => {
    expect(normalizePhase('COMPLETE')).toBe('ready')
  })

  it('maps IN_PROGRESS → running', () => {
    expect(normalizePhase('IN_PROGRESS')).toBe('running')
  })

  it('maps TRIGGERED → running', () => {
    expect(normalizePhase('TRIGGERED')).toBe('running')
  })

  it('maps ACTIVE → running', () => {
    expect(normalizePhase('ACTIVE')).toBe('running')
  })

  it('maps ERROR → failed', () => {
    expect(normalizePhase('ERROR')).toBe('failed')
  })

  it('maps CREATING → pending', () => {
    expect(normalizePhase('CREATING')).toBe('pending')
  })

  it('maps WAITING → pending', () => {
    expect(normalizePhase('WAITING')).toBe('pending')
  })

  it('maps unknown string → unknown', () => {
    expect(normalizePhase('SOME_UNKNOWN_PHASE')).toBe('unknown')
  })

  it('is case-insensitive', () => {
    expect(normalizePhase('ready')).toBe('ready')
    expect(normalizePhase('Ready')).toBe('ready')
  })
})

describe('ALL_KINDS', () => {
  it('contains all expected resource kinds', () => {
    expect(ALL_KINDS).toContain('environments')
    expect(ALL_KINDS).toContain('builds')
    expect(ALL_KINDS).toContain('deployments')
    expect(ALL_KINDS).toContain('routes')
  })
})

describe('KIND_LABELS', () => {
  it('has a label for every kind', () => {
    for (const kind of ALL_KINDS) {
      expect(KIND_LABELS[kind]).toBeTruthy()
    }
  })
})

describe('KIND_SINGULAR', () => {
  it('has a singular for every kind', () => {
    for (const kind of ALL_KINDS) {
      expect(KIND_SINGULAR[kind]).toBeTruthy()
    }
  })

  it('maps environments → Environment', () => {
    expect(KIND_SINGULAR['environments']).toBe('Environment')
  })
})
