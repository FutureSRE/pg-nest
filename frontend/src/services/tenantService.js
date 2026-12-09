import {
  CURRENT_STAY,
  RENT_HISTORY_CHART,
  TENANT_BOOKINGS,
  TENANT_DOCUMENTS,
  TENANT_NOTIFICATIONS,
  TENANT_PAYMENTS,
  TENANT_PROFILE,
  TENANT_TICKETS,
} from '@/data/tenant'
import { mockResponse } from './apiClient'
import { bookingService } from './bookingService'
import { pgService } from './pgService'

// Demo-only persistence so actions survive page navigation within this browser.
const PAID_KEY = 'pgnest.demoPaid'
const TICKETS_KEY = 'pgnest.demoTickets'

const read = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback
  } catch {
    return fallback
  }
}

const withDemoPayments = (payments) => {
  const paid = read(PAID_KEY, {})
  return payments.map((p) => (paid[p.id] ? { ...p, ...paid[p.id], status: 'Paid' } : p))
}

const withDemoTickets = (tickets) => [...read(TICKETS_KEY, []), ...tickets]

/** Phase 2 endpoints are noted next to each call. */
export const tenantService = {
  // GET /api/tenant/overview
  async overview() {
    const [stay, payments, tickets, notifications] = await Promise.all([
      this.stay(),
      mockResponse(withDemoPayments(TENANT_PAYMENTS)),
      mockResponse(withDemoTickets(TENANT_TICKETS)),
      mockResponse(TENANT_NOTIFICATIONS),
    ])
    return { stay, payments, tickets, notifications }
  },
  // GET /api/tenant/stay
  async stay() {
    const pg = await pgService.getById(CURRENT_STAY.pgId)
    return { ...structuredClone(CURRENT_STAY), pg }
  },
  // GET /api/tenant/bookings
  async bookings() {
    const [demo, history] = await Promise.all([bookingService.listDemo(), mockResponse(TENANT_BOOKINGS)])
    return [...demo, ...history].map((b) => ({ ...b, pg: pgService.lookup(b.pgId) }))
  },
  // GET /api/tenant/payments
  payments() {
    return mockResponse({ payments: withDemoPayments(TENANT_PAYMENTS), chart: RENT_HISTORY_CHART, stay: CURRENT_STAY })
  },
  // POST /api/tenant/payments/:id/pay (demo only, no money moves)
  pay(ids, method) {
    const paidOn = new Date().toISOString().slice(0, 10)
    const paid = read(PAID_KEY, {})
    ids.forEach((id) => {
      paid[id] = { paidOn, method, receiptNo: `DEMO-${id.slice(-5)}` }
    })
    localStorage.setItem(PAID_KEY, JSON.stringify(paid))
    return mockResponse({ ids, method, paidOn }, 900)
  },
  // GET /api/tenant/documents
  documents() {
    return mockResponse(TENANT_DOCUMENTS)
  },
  // POST /api/tenant/documents/:id (multipart upload in Phase 2)
  uploadDocument(docId, file) {
    return mockResponse({ docId, fileName: file.name, uploadedOn: new Date().toISOString().slice(0, 10) }, 1100)
  },
  // GET /api/tenant/tickets
  tickets() {
    return mockResponse(withDemoTickets(TENANT_TICKETS))
  },
  // POST /api/tenant/tickets
  createTicket(data) {
    const today = new Date().toISOString().slice(0, 10)
    const ticket = {
      ...data,
      id: `TK-${3120 + Math.floor(Math.random() * 800)}`,
      status: 'Open',
      createdAt: today,
      updates: [{ date: today, by: 'You', text: 'Ticket raised.' }],
    }
    localStorage.setItem(TICKETS_KEY, JSON.stringify([ticket, ...read(TICKETS_KEY, [])]))
    return mockResponse(ticket, 600)
  },
  // GET /api/notifications
  notifications() {
    return mockResponse(TENANT_NOTIFICATIONS)
  },
  // GET /api/tenant/profile
  profile() {
    return mockResponse(TENANT_PROFILE)
  },
  // PUT /api/tenant/profile
  updateProfile(profile) {
    return mockResponse(profile, 600)
  },
}
