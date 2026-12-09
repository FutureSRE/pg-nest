import { PGS } from '@/data/pgs'
import { mockResponse, mockError } from './apiClient'

/** Adds fields that the API will compute server-side (price from, bed counts). */
export function enrichPG(pg) {
  const priceFrom = Math.min(...pg.roomTypes.map((r) => r.price))
  const depositFrom = Math.min(...pg.roomTypes.map((r) => r.deposit))
  const totalBeds = pg.roomTypes.reduce((sum, r) => sum + r.totalBeds, 0)
  const availableBeds = pg.roomTypes.reduce((sum, r) => sum + r.availableBeds, 0)
  return { ...pg, priceFrom, depositFrom, totalBeds, availableBeds, occupiedBeds: totalBeds - availableBeds }
}

const ALL = PGS.map(enrichPG)

export const SORT_OPTIONS = [
  { value: 'recommended', label: 'Recommended' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
  { value: 'rating', label: 'Top rated' },
  { value: 'availability', label: 'Most beds available' },
]

export const DEFAULT_FILTERS = {
  q: '',
  city: '',
  gender: '',
  maxPrice: 25000,
  roomType: '',
  amenities: [],
  foodIncluded: false,
  verifiedOnly: false,
  availableOnly: false,
  sort: 'recommended',
}

/** Pure filter + sort, mirroring the query the backend will run (GET /api/pgs?...). */
export function queryPGs(list, filters) {
  const f = { ...DEFAULT_FILTERS, ...filters }
  const q = f.q.trim().toLowerCase()

  const result = list.filter((pg) => {
    if (q && ![pg.name, pg.locality, pg.city].some((v) => v.toLowerCase().includes(q))) return false
    if (f.city && pg.city !== f.city) return false
    if (f.gender && pg.gender !== f.gender) return false
    if (f.roomType) {
      const rt = pg.roomTypes.find((r) => r.type === f.roomType)
      if (!rt || rt.price > f.maxPrice) return false
    } else if (pg.priceFrom > f.maxPrice) return false
    if (f.amenities.length && !f.amenities.every((a) => pg.amenities.includes(a))) return false
    if (f.foodIncluded && !pg.foodIncluded) return false
    if (f.verifiedOnly && !pg.verified) return false
    if (f.availableOnly && pg.availableBeds === 0) return false
    return true
  })

  const sorters = {
    recommended: (a, b) => Number(b.featured) - Number(a.featured) || b.rating - a.rating,
    'price-asc': (a, b) => a.priceFrom - b.priceFrom,
    'price-desc': (a, b) => b.priceFrom - a.priceFrom,
    rating: (a, b) => b.rating - a.rating,
    availability: (a, b) => b.availableBeds - a.availableBeds,
  }
  return result.sort(sorters[f.sort] ?? sorters.recommended)
}

export const pgService = {
  list(filters = {}) {
    return mockResponse(queryPGs(ALL, filters))
  },
  getById(id) {
    const pg = ALL.find((p) => p.id === id)
    return pg ? mockResponse(pg) : mockError('PG not found')
  },
  getMany(ids) {
    return mockResponse(ids.map((id) => ALL.find((p) => p.id === id)).filter(Boolean))
  },
  featured() {
    return mockResponse(ALL.filter((p) => p.featured))
  },
  similar(pg) {
    return mockResponse(ALL.filter((p) => p.id !== pg.id && (p.city === pg.city || p.gender === pg.gender)).slice(0, 3))
  },
  /** Lightweight synchronous lookup used for labels (name/city) in tables. */
  lookup(id) {
    return ALL.find((p) => p.id === id)
  },
  all() {
    return ALL
  },
}
