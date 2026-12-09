import {
  AUDIT_LOGS,
  CITY_BREAKDOWN,
  GROWTH_SERIES,
  OWNER_APPLICATIONS,
  PLATFORM_KPIS,
  PLATFORM_USERS,
  PROPERTY_SUBMISSIONS,
  TOP_PROPERTIES,
} from '@/data/admin'
import { mockResponse } from './apiClient'
import { pgService } from './pgService'

const RANGE_MONTHS = { '3m': 3, '6m': 6, '12m': 12 }

export const adminService = {
  // GET /api/admin/overview
  overview() {
    return mockResponse({
      kpis: PLATFORM_KPIS,
      growth: GROWTH_SERIES,
      cities: CITY_BREAKDOWN,
      pendingOwners: OWNER_APPLICATIONS.filter((a) => a.status === 'Pending').length,
      pendingProperties: PROPERTY_SUBMISSIONS.filter((p) => p.status === 'Pending').length,
      recentAudit: AUDIT_LOGS.slice(0, 6),
    })
  },
  // GET /api/admin/users
  users() {
    return mockResponse(PLATFORM_USERS)
  },
  // GET /api/admin/owner-applications
  ownerApplications() {
    return mockResponse(OWNER_APPLICATIONS)
  },
  // GET /api/admin/property-submissions
  propertySubmissions() {
    return mockResponse(PROPERTY_SUBMISSIONS)
  },
  // GET /api/admin/reports?range=12m
  reports(range = '12m') {
    const months = RANGE_MONTHS[range] ?? 12
    const series = GROWTH_SERIES.slice(-months)
    const totalBookings = series.reduce((s, m) => s + m.bookings, 0)
    const totalRevenue = series.reduce((s, m) => s + m.revenue, 0)
    return mockResponse({
      series,
      cities: CITY_BREAKDOWN,
      topProperties: TOP_PROPERTIES.map((t) => ({ ...t, pg: pgService.lookup(t.pgId) })),
      totals: {
        bookings: totalBookings,
        revenueLakhs: totalRevenue,
        newUsers: series.at(-1).users - (GROWTH_SERIES[GROWTH_SERIES.length - months - 1]?.users ?? 49600),
        avgOccupancy: PLATFORM_KPIS.occupancyRate,
      },
    })
  },
  // GET /api/admin/audit-logs
  auditLogs() {
    return mockResponse(AUDIT_LOGS)
  },
}
