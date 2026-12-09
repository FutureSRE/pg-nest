/**
 * Central API client.
 *
 * Phase 1 runs entirely on sample data (`mockResponse`). In Phase 2 each service function
 * can switch to `apiRequest('/api/...')` against the Node.js + PostgreSQL backend without
 * changing any page or component code, because pages only talk to the service layer.
 */

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? ''
export const USE_MOCK_DATA = import.meta.env.VITE_USE_MOCK_DATA !== 'false'

const SESSION_KEY = 'pgnest.session'

function getToken() {
  try {
    return JSON.parse(localStorage.getItem(SESSION_KEY))?.token ?? null
  } catch {
    return null
  }
}

export class ApiError extends Error {
  constructor(message, status, details) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.details = details
  }
}

export async function apiRequest(path, { method = 'GET', body, headers = {}, signal } = {}) {
  const token = getToken()
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    signal,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
    body: body ? JSON.stringify(body) : undefined,
  })

  const data = await response.json().catch(() => null)
  if (!response.ok) {
    throw new ApiError(data?.message ?? 'Request failed', response.status, data)
  }
  return data
}

/** Simulates network latency and returns a deep copy so callers can never mutate sample data. */
export function mockResponse(data, delay = 280) {
  return new Promise((resolve) => {
    setTimeout(() => resolve(structuredClone(data)), delay)
  })
}

export function mockError(message, delay = 280) {
  return new Promise((_, reject) => {
    setTimeout(() => reject(new ApiError(message, 400)), delay)
  })
}
