import { mockResponse } from './apiClient'

export const BOOKING_FEE = 1000
const STORAGE_KEY = 'pgnest.demoBookings'

function readDemoBookings() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? []
  } catch {
    return []
  }
}

export const bookingService = {
  /**
   * Phase 1: stores the request in this browser only so it appears in the tenant dashboard.
   * Phase 2: POST /api/bookings, which notifies the owner and starts payment.
   */
  create(payload) {
    const booking = {
      ...payload,
      id: `BK-${Math.floor(26000 + Math.random() * 9000)}`,
      bookedOn: new Date().toISOString().slice(0, 10),
      status: 'Pending',
      demo: true,
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify([booking, ...readDemoBookings()]))
    return mockResponse(booking, 700)
  },
  listDemo() {
    return mockResponse(readDemoBookings())
  },
  cancelDemo(id) {
    const next = readDemoBookings().map((b) => (b.id === id ? { ...b, status: 'Cancelled' } : b))
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    return mockResponse(true)
  },
}
