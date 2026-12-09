import {
  OWNER_BOOKINGS,
  OWNER_NOTIFICATIONS,
  OWNER_PAYMENTS,
  OWNER_PENDING_PROPERTIES,
  OWNER_PROPERTY_IDS,
  OWNER_TENANTS,
  OWNER_TICKETS,
  REVENUE_SERIES,
  buildRoomsFor,
} from '@/data/owner'
import { PGS } from '@/data/pgs'
import { mockResponse } from './apiClient'
import { pgService } from './pgService'

const withPG = (items) => items.map((item) => ({ ...item, pg: pgService.lookup(item.pgId) }))

function ownerProperties() {
  const active = OWNER_PROPERTY_IDS.map((id) => {
    const pg = pgService.lookup(id)
    return {
      id: pg.id,
      name: pg.name,
      city: pg.city,
      locality: pg.locality,
      gender: pg.gender,
      hue: pg.hue,
      rating: pg.rating,
      status: 'Active',
      listed: true,
      totalBeds: pg.totalBeds,
      occupiedBeds: pg.occupiedBeds,
      priceFrom: pg.priceFrom,
      monthlyRevenue: pg.roomTypes.reduce((sum, r) => sum + r.price * (r.totalBeds - r.availableBeds), 0),
      openTickets: OWNER_TICKETS.filter((t) => t.pgId === id && t.status !== 'Resolved').length,
    }
  })
  const pending = OWNER_PENDING_PROPERTIES.map((p) => ({ ...p, listed: false, rating: null, monthlyRevenue: 0, openTickets: 0 }))
  return [...active, ...pending]
}

export const ownerService = {
  // GET /api/owner/overview
  overview() {
    const properties = ownerProperties().filter((p) => p.status === 'Active')
    const totalBeds = properties.reduce((s, p) => s + p.totalBeds, 0)
    const occupiedBeds = properties.reduce((s, p) => s + p.occupiedBeds, 0)
    return mockResponse({
      properties,
      totalBeds,
      occupiedBeds,
      revenueSeries: REVENUE_SERIES,
      pendingBookings: withPG(OWNER_BOOKINGS.filter((b) => b.status === 'Pending')),
      openTickets: withPG(OWNER_TICKETS.filter((t) => t.status !== 'Resolved')),
      overduePayments: withPG(OWNER_PAYMENTS.filter((p) => p.status === 'Overdue')),
      pendingAmount: OWNER_PAYMENTS.filter((p) => p.status !== 'Paid' && p.period === 'Dec 2026').reduce((s, p) => s + p.amount, 0),
    })
  },
  // GET /api/owner/properties
  properties() {
    return mockResponse(ownerProperties())
  },
  // POST /api/owner/properties
  createProperty(data) {
    return mockResponse(
      {
        ...data,
        id: `pg-new-${Date.now().toString(36)}`,
        status: 'Pending approval',
        listed: false,
        occupiedBeds: 0,
        monthlyRevenue: 0,
        openTickets: 0,
        rating: null,
        hue: Math.floor(Math.random() * 360),
        submittedOn: new Date().toISOString().slice(0, 10),
      },
      700,
    )
  },
  // GET /api/owner/properties/:id/rooms
  rooms(pgId) {
    const pg = PGS.find((p) => p.id === pgId)
    return mockResponse(pg ? buildRoomsFor(pg) : [])
  },
  // GET /api/owner/tenants
  tenants() {
    return mockResponse(withPG(OWNER_TENANTS))
  },
  // GET /api/owner/bookings
  bookings() {
    return mockResponse(withPG(OWNER_BOOKINGS))
  },
  // PATCH /api/owner/bookings/:id
  updateBooking(id, status) {
    return mockResponse({ id, status }, 400)
  },
  // GET /api/owner/payments
  payments() {
    return mockResponse({ payments: withPG(OWNER_PAYMENTS), series: REVENUE_SERIES })
  },
  // GET /api/owner/tickets
  tickets() {
    return mockResponse(withPG(OWNER_TICKETS))
  },
  // GET /api/notifications
  notifications() {
    return mockResponse(OWNER_NOTIFICATIONS)
  },
}
