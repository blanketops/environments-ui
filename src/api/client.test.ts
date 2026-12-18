import { describe, it, expect, beforeEach } from 'vitest'
import { mockFetch } from '../test/setup'
import {
  list, getResource, create, patchResource, deleteResource,
  getEvents, getDebug, client, APIError,
} from './client'
import type { CRStatus, ListResponse, DeleteResponse, CREvent, DebugInfo } from '../types'

// ── helpers ──────────────────────────────────────────────────────────────────

function okResponse(body: unknown, status = 200) {
  return Promise.resolve(
    new Response(JSON.stringify(body), {
      status,
      headers: { 'Content-Type': 'application/json' },
    })
  )
}

function errResponse(status: number, body: Record<string, string> = {}) {
  return Promise.resolve(
    new Response(JSON.stringify(body), {
      status,
      headers: { 'Content-Type': 'application/json' },
    })
  )
}

const stubItem: CRStatus = {
  name: 'my-env', namespace: 'blanketops-environments',
  kind: 'Environment', phase: 'ENVIRONMENT_PHASE_READY',
  generation: 1, conditions: [], events: [],
}

const stubList: ListResponse = {
  items: [stubItem], resourceVersion: '42', total: 1,
}

// ── APIError ─────────────────────────────────────────────────────────────────

describe('APIError', () => {
  it('sets name, status, reason', () => {
    const e = new APIError(404, 'not found', 'NotFound')
    expect(e.name).toBe('APIError')
    expect(e.status).toBe(404)
    expect(e.message).toBe('not found')
    expect(e.reason).toBe('NotFound')
  })

  it('reason is optional', () => {
    const e = new APIError(500, 'oops')
    expect(e.reason).toBeUndefined()
  })
})

// ── list ─────────────────────────────────────────────────────────────────────

describe('list', () => {
  beforeEach(() => mockFetch.mockReset())

  it('GETs /api/v1/:kind without namespace', async () => {
    mockFetch.mockReturnValueOnce(okResponse(stubList))
    const res = await list('environments')
    expect(mockFetch).toHaveBeenCalledWith('/api/v1/environments', expect.objectContaining({ method: 'GET' }))
    expect(res.items).toHaveLength(1)
  })

  it('appends ?namespace= when provided', async () => {
    mockFetch.mockReturnValueOnce(okResponse(stubList))
    await list('environments', 'blanketops-environments')
    expect(mockFetch).toHaveBeenCalledWith(
      '/api/v1/environments?namespace=blanketops-environments',
      expect.anything()
    )
  })

  it('throws APIError on 500', async () => {
    mockFetch.mockReturnValueOnce(errResponse(500, { message: 'internal', reason: 'ServerError' }))
    await expect(list('environments')).rejects.toMatchObject({ status: 500, message: 'internal' })
  })

  it('throws APIError with statusText when body has no message', async () => {
    mockFetch.mockReturnValueOnce(
      Promise.resolve(new Response('bad gateway', { status: 502, statusText: 'Bad Gateway' }))
    )
    await expect(list('environments')).rejects.toMatchObject({ status: 502 })
  })
})

// ── getResource ───────────────────────────────────────────────────────────────

describe('getResource', () => {
  beforeEach(() => mockFetch.mockReset())

  it('GETs /api/v1/:kind/:ns/:name', async () => {
    mockFetch.mockReturnValueOnce(okResponse(stubItem))
    const res = await getResource('environments', 'blanketops-environments', 'my-env')
    expect(mockFetch).toHaveBeenCalledWith(
      '/api/v1/environments/blanketops-environments/my-env',
      expect.objectContaining({ method: 'GET' })
    )
    expect(res.name).toBe('my-env')
  })

  it('throws APIError on 404', async () => {
    mockFetch.mockReturnValueOnce(errResponse(404, { message: 'not found' }))
    await expect(getResource('environments', 'ns', 'x')).rejects.toMatchObject({ status: 404 })
  })
})

// ── create ───────────────────────────────────────────────────────────────────

describe('create', () => {
  beforeEach(() => mockFetch.mockReset())

  it('POSTs to /api/v1/:kind with JSON body', async () => {
    mockFetch.mockReturnValueOnce(okResponse(stubItem))
    const body = { metadata: { name: 'my-env', namespace: 'blanketops-environments' } }
    const res = await create('environments', 'blanketops-environments', body)
    expect(mockFetch).toHaveBeenCalledWith(
      '/api/v1/environments?namespace=blanketops-environments',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify(body),
      })
    )
    expect(res.name).toBe('my-env')
  })
})

// ── patchResource ─────────────────────────────────────────────────────────────

describe('patchResource', () => {
  beforeEach(() => mockFetch.mockReset())

  it('PATCHes /api/v1/:kind/:ns/:name', async () => {
    mockFetch.mockReturnValueOnce(okResponse(stubItem))
    const patch = { spec: { contract: { strategy: 'Canary' } } }
    await patchResource('environments', 'blanketops-environments', 'my-env', patch)
    expect(mockFetch).toHaveBeenCalledWith(
      '/api/v1/environments/blanketops-environments/my-env',
      expect.objectContaining({ method: 'PATCH', body: JSON.stringify(patch) })
    )
  })
})

// ── deleteResource ────────────────────────────────────────────────────────────

describe('deleteResource', () => {
  beforeEach(() => mockFetch.mockReset())

  it('DELETEs /api/v1/:kind/:ns/:name', async () => {
    const deleted: DeleteResponse = { name: 'my-env', namespace: 'blanketops-environments', kind: 'Environment', deleted: true }
    mockFetch.mockReturnValueOnce(okResponse(deleted))
    const res = await deleteResource('environments', 'blanketops-environments', 'my-env')
    expect(mockFetch).toHaveBeenCalledWith(
      '/api/v1/environments/blanketops-environments/my-env',
      expect.objectContaining({ method: 'DELETE' })
    )
    expect(res.deleted).toBe(true)
  })

  it('handles 204 No Content', async () => {
    mockFetch.mockReturnValueOnce(Promise.resolve(new Response(null, { status: 204 })))
    const res = await deleteResource('environments', 'ns', 'x')
    expect(res).toEqual({})
  })
})

// ── getEvents ─────────────────────────────────────────────────────────────────

describe('getEvents', () => {
  beforeEach(() => mockFetch.mockReset())

  it('GETs /api/v1/:kind/:ns/:name/events', async () => {
    const events: CREvent[] = [{ type: 'Normal', reason: 'Synced', message: 'ok', count: 1, firstTime: '', lastTime: '' }]
    mockFetch.mockReturnValueOnce(okResponse(events))
    const res = await getEvents('environments', 'blanketops-environments', 'my-env')
    expect(mockFetch).toHaveBeenCalledWith(
      '/api/v1/environments/blanketops-environments/my-env/events',
      expect.anything()
    )
    expect(res).toHaveLength(1)
  })
})

// ── getDebug ──────────────────────────────────────────────────────────────────

describe('getDebug', () => {
  beforeEach(() => mockFetch.mockReset())

  it('GETs /api/v1/:kind/:ns/:name/debug', async () => {
    const debug: DebugInfo = {
      name: 'my-env', namespace: 'blanketops-environments', kind: 'Environment',
      queueDepth: 0, reconcileAttempts: 1, lastReconcileDurationMs: 10,
      lastReconcileTime: '', dispatchRoute: '', mediatorChain: [], workerSlot: 0,
      predicates: {},
    }
    mockFetch.mockReturnValueOnce(okResponse(debug))
    const res = await getDebug('environments', 'blanketops-environments', 'my-env')
    expect(res.name).toBe('my-env')
  })
})

// ── kindClient (via client()) ─────────────────────────────────────────────────

describe('client()', () => {
  beforeEach(() => mockFetch.mockReset())

  it('list() delegates with default namespace', async () => {
    mockFetch.mockReturnValueOnce(okResponse(stubList))
    await client('environments').list('blanketops-environments')
    expect(mockFetch).toHaveBeenCalledWith(
      '/api/v1/environments?namespace=blanketops-environments',
      expect.anything()
    )
  })

  it('get() delegates to getResource', async () => {
    mockFetch.mockReturnValueOnce(okResponse(stubItem))
    await client('builds').get('my-build', 'blanketops-environments')
    expect(mockFetch).toHaveBeenCalledWith(
      '/api/v1/builds/blanketops-environments/my-build',
      expect.anything()
    )
  })

  it('delete() delegates', async () => {
    const deleted: DeleteResponse = { name: 'x', namespace: 'ns', kind: 'Build', deleted: true }
    mockFetch.mockReturnValueOnce(okResponse(deleted))
    await client('builds').delete('x', 'ns')
    expect(mockFetch).toHaveBeenCalledWith('/api/v1/builds/ns/x', expect.objectContaining({ method: 'DELETE' }))
  })
})
