import { hashString, seededRandom } from '@/data/seed'
import { mockResponse } from './apiClient'
import { enrichPG } from './pgService'
import { PGS } from '@/data/pgs'
import { toISODate } from './format'

/**
 * Returns bed availability per room type for every day of a month.
 * Phase 2: GET /api/pgs/:id/availability?month=YYYY-MM
 */
export function buildMonthAvailability(pgId, year, month, today = new Date()) {
  const pg = PGS.find((p) => p.id === pgId)
  if (!pg) return []
  const todayKey = toISODate(today)
  const daysInMonth = new Date(year, month + 1, 0).getDate()

  return Array.from({ length: daysInMonth }, (_, i) => {
    const date = new Date(year, month, i + 1)
    const key = toISODate(date)
    const isPast = key < todayKey
    const daysAhead = Math.round((date - today) / 86400000)
    const byType = {}

    pg.roomTypes.forEach((rt) => {
      const random = seededRandom(hashString(`${pgId}-${rt.type}-${key}`))
      // Further out dates free up as notice periods end; nearer dates stay close to today's numbers.
      const drift = Math.floor(random() * 3) - 1 + (daysAhead > 20 ? 1 : 0) + (daysAhead > 45 ? 1 : 0)
      byType[rt.type] = isPast ? null : Math.max(0, Math.min(rt.totalBeds, rt.availableBeds + drift))
    })

    return { date: key, isPast, byType }
  })
}

export const availabilityService = {
  getMonth(pgId, year, month) {
    return mockResponse({
      pg: enrichPG(PGS.find((p) => p.id === pgId)),
      days: buildMonthAvailability(pgId, year, month),
    })
  },
}
