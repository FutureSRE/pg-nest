// Sample platform-wide data for the admin dashboard.
import { seededRandom } from './seed'

export const PLATFORM_KPIS = {
  totalUsers: 72480,
  activeListings: 4512,
  bookingsThisMonth: 3186,
  gmvThisMonth: 38420000,
  occupancyRate: 87.4,
  avgResolutionHours: 19.6,
}

export const GROWTH_SERIES = [
  { month: 'Jan', users: 51200, bookings: 2140, revenue: 24.1 },
  { month: 'Feb', users: 52950, bookings: 2210, revenue: 24.9 },
  { month: 'Mar', users: 54800, bookings: 2385, revenue: 26.2 },
  { month: 'Apr', users: 56620, bookings: 2460, revenue: 27.0 },
  { month: 'May', users: 58710, bookings: 2702, revenue: 29.4 },
  { month: 'Jun', users: 61300, bookings: 3120, revenue: 33.8 },
  { month: 'Jul', users: 63480, bookings: 3348, revenue: 35.6 },
  { month: 'Aug', users: 65020, bookings: 3011, revenue: 34.2 },
  { month: 'Sep', users: 66890, bookings: 2894, revenue: 33.5 },
  { month: 'Oct', users: 68740, bookings: 3002, revenue: 35.1 },
  { month: 'Nov', users: 70610, bookings: 3075, revenue: 36.9 },
  { month: 'Dec', users: 72480, bookings: 3186, revenue: 38.4 },
]

export const CITY_BREAKDOWN = [
  { city: 'Bengaluru', bookings: 1086, listings: 1240, occupancy: 91 },
  { city: 'Pune', bookings: 612, listings: 860, occupancy: 88 },
  { city: 'Hyderabad', bookings: 571, listings: 790, occupancy: 86 },
  { city: 'Mumbai', bookings: 402, listings: 640, occupancy: 84 },
  { city: 'Noida', bookings: 288, listings: 510, occupancy: 82 },
  { city: 'Chennai', bookings: 227, listings: 470, occupancy: 85 },
]

export const TOP_PROPERTIES = [
  { pgId: 'pg-101', bookings: 64, revenue: 1824000, rating: 4.7 },
  { pgId: 'pg-106', bookings: 58, revenue: 1712000, rating: 4.5 },
  { pgId: 'pg-102', bookings: 51, revenue: 1388000, rating: 4.8 },
  { pgId: 'pg-104', bookings: 47, revenue: 1206000, rating: 4.4 },
  { pgId: 'pg-110', bookings: 39, revenue: 942000, rating: 4.5 },
]

const FIRST = ['Aditi', 'Rohit', 'Kavya', 'Sameer', 'Neha', 'Gaurav', 'Ritika', 'Aman', 'Shreya', 'Vivek', 'Ankita', 'Deepak', 'Megha', 'Arnav', 'Simran', 'Tarun', 'Isha', 'Rakesh', 'Jaya', 'Kunal', 'Leena', 'Mohit', 'Nisha', 'Pratik']
const LAST = ['Verma', 'Singh', 'Reddy', 'Kulkarni', 'Mehta', 'Bose', 'Chopra', 'Agarwal', 'Pillai', 'Saxena', 'Ghosh', 'Naidu']
const CITIES = ['Bengaluru', 'Pune', 'Hyderabad', 'Mumbai', 'Noida', 'Chennai']

function buildUsers() {
  const random = seededRandom(4242)
  return FIRST.map((first, i) => {
    const last = LAST[Math.floor(random() * LAST.length)]
    const roll = random()
    const role = i % 7 === 3 ? 'Owner' : i === 11 ? 'Admin' : 'Tenant'
    const status = roll < 0.1 ? 'Suspended' : roll < 0.18 ? 'Pending' : 'Active'
    const month = String(1 + Math.floor(random() * 11)).padStart(2, '0')
    const day = String(1 + Math.floor(random() * 27)).padStart(2, '0')
    return {
      id: `usr-${1001 + i}`,
      name: `${first} ${last}`,
      email: `${first}.${last}`.toLowerCase() + '@example.com',
      role,
      city: CITIES[Math.floor(random() * CITIES.length)],
      joined: `2026-${month}-${day}`,
      lastActive: `${1 + Math.floor(random() * 23)}h ago`,
      bookings: role === 'Tenant' ? Math.floor(random() * 4) : 0,
      status,
    }
  })
}

export const PLATFORM_USERS = buildUsers()

export const OWNER_APPLICATIONS = [
  {
    id: 'OA-1207', name: 'Rekha Subramanian', business: 'Sri Lakshmi Residency', email: 'rekha.s@example.com', phone: '+91 94440 18230', city: 'Chennai', properties: 2, submittedOn: '2026-12-08', status: 'Pending', risk: 'Low',
    documents: [
      { label: 'PAN card', value: 'AQZPS••••K', ok: true },
      { label: 'Aadhaar', value: 'XXXX XXXX 4821', ok: true },
      { label: 'Property ownership proof', value: 'Sale deed (PDF, 3 pages)', ok: true },
      { label: 'Bank account', value: 'HDFC ••••7731', ok: true },
    ],
  },
  {
    id: 'OA-1205', name: 'Mohammed Irfan', business: 'Crescent Homes PG', email: 'irfan.m@example.com', phone: '+91 98490 77311', city: 'Hyderabad', properties: 1, submittedOn: '2026-12-07', status: 'Pending', risk: 'Medium',
    documents: [
      { label: 'PAN card', value: 'BKLPI••••Q', ok: true },
      { label: 'Aadhaar', value: 'XXXX XXXX 1934', ok: true },
      { label: 'Property ownership proof', value: 'Lease agreement (expires in 4 months)', ok: false },
      { label: 'Bank account', value: 'SBI ••••2290', ok: true },
    ],
  },
  {
    id: 'OA-1204', name: 'Gurpreet Sandhu', business: 'Sandhu Stays', email: 'gurpreet.s@example.com', phone: '+91 98150 44026', city: 'Noida', properties: 3, submittedOn: '2026-12-05', status: 'Pending', risk: 'Low',
    documents: [
      { label: 'PAN card', value: 'CXRPS••••M', ok: true },
      { label: 'Aadhaar', value: 'XXXX XXXX 6610', ok: true },
      { label: 'Property ownership proof', value: 'Property tax receipts (3)', ok: true },
      { label: 'Bank account', value: 'ICICI ••••0458', ok: true },
    ],
  },
  {
    id: 'OA-1201', name: 'Shalini Fernandes', business: 'Bayview Ladies Hostel', email: 'shalini.f@example.com', phone: '+91 98200 63318', city: 'Mumbai', properties: 1, submittedOn: '2026-12-02', status: 'Pending', risk: 'High',
    documents: [
      { label: 'PAN card', value: 'Name mismatch with Aadhaar', ok: false },
      { label: 'Aadhaar', value: 'XXXX XXXX 3307', ok: true },
      { label: 'Property ownership proof', value: 'Not provided', ok: false },
      { label: 'Bank account', value: 'Axis ••••8812', ok: true },
    ],
  },
  {
    id: 'OA-1198', name: 'Vikram Malhotra', business: 'Malhotra Living Spaces', email: 'owner@pgnest.demo', phone: '+91 99000 44521', city: 'Bengaluru', properties: 4, submittedOn: '2026-11-20', status: 'Approved', risk: 'Low',
    documents: [
      { label: 'PAN card', value: 'AHMPM••••J', ok: true },
      { label: 'Aadhaar', value: 'XXXX XXXX 5120', ok: true },
      { label: 'Property ownership proof', value: 'Sale deeds (4)', ok: true },
      { label: 'Bank account', value: 'HDFC ••••7731', ok: true },
    ],
  },
  {
    id: 'OA-1190', name: 'Ajay Thakur', business: 'Thakur Boys Hostel', email: 'ajay.t@example.com', phone: '+91 98111 20944', city: 'Pune', properties: 1, submittedOn: '2026-11-14', status: 'Rejected', risk: 'High', reason: 'Property address could not be verified.',
    documents: [
      { label: 'PAN card', value: 'DJTPT••••A', ok: true },
      { label: 'Aadhaar', value: 'XXXX XXXX 7742', ok: true },
      { label: 'Property ownership proof', value: 'Address mismatch', ok: false },
      { label: 'Bank account', value: 'Kotak ••••3391', ok: true },
    ],
  },
]

export const PROPERTY_SUBMISSIONS = [
  {
    id: 'pg-201', name: 'Maple Nest Annex', owner: 'Vikram Malhotra', city: 'Bengaluru', locality: 'Koramangala 4th Block', gender: 'Co-living', beds: 30, priceFrom: 11000, submittedOn: '2026-12-01', status: 'Pending', hue: 160, photos: 14,
    checklist: [
      { label: 'Owner verified', ok: true },
      { label: 'Address verified on map', ok: true },
      { label: 'At least 8 photos uploaded', ok: true },
      { label: 'Fire safety certificate', ok: true },
      { label: 'Pricing within city range', ok: true },
    ],
  },
  {
    id: 'pg-202', name: 'Crescent Homes PG', owner: 'Mohammed Irfan', city: 'Hyderabad', locality: 'Kondapur', gender: 'Male', beds: 24, priceFrom: 8000, submittedOn: '2026-12-07', status: 'Pending', hue: 45, photos: 6,
    checklist: [
      { label: 'Owner verified', ok: false },
      { label: 'Address verified on map', ok: true },
      { label: 'At least 8 photos uploaded', ok: false },
      { label: 'Fire safety certificate', ok: true },
      { label: 'Pricing within city range', ok: true },
    ],
  },
  {
    id: 'pg-203', name: 'Sandhu Stays Sector 18', owner: 'Gurpreet Sandhu', city: 'Noida', locality: 'Sector 18', gender: 'Co-living', beds: 40, priceFrom: 9500, submittedOn: '2026-12-05', status: 'Pending', hue: 255, photos: 18,
    checklist: [
      { label: 'Owner verified', ok: false },
      { label: 'Address verified on map', ok: true },
      { label: 'At least 8 photos uploaded', ok: true },
      { label: 'Fire safety certificate', ok: true },
      { label: 'Pricing within city range', ok: true },
    ],
  },
  {
    id: 'pg-204', name: 'Sea Breeze Women’s PG', owner: 'Shalini Fernandes', city: 'Mumbai', locality: 'Bandra West', gender: 'Female', beds: 12, priceFrom: 26000, submittedOn: '2026-12-02', status: 'Changes requested', hue: 200, photos: 9, reason: 'Price is 40% above the area average. Please confirm the pricing or add justification.',
    checklist: [
      { label: 'Owner verified', ok: false },
      { label: 'Address verified on map', ok: true },
      { label: 'At least 8 photos uploaded', ok: true },
      { label: 'Fire safety certificate', ok: false },
      { label: 'Pricing within city range', ok: false },
    ],
  },
  {
    id: 'pg-110', name: 'Coral Bay Stay', owner: 'Lakshmi Narayanan', city: 'Chennai', locality: 'OMR, Thoraipakkam', gender: 'Female', beds: 39, priceFrom: 7800, submittedOn: '2026-11-11', status: 'Approved', hue: 190, photos: 16,
    checklist: [
      { label: 'Owner verified', ok: true },
      { label: 'Address verified on map', ok: true },
      { label: 'At least 8 photos uploaded', ok: true },
      { label: 'Fire safety certificate', ok: true },
      { label: 'Pricing within city range', ok: true },
    ],
  },
]

const AUDIT_TEMPLATES = [
  { action: 'Signed in', category: 'auth', severity: 'info', actorRole: 'Admin', target: 'Admin console' },
  { action: 'Approved owner verification', category: 'verification', severity: 'info', actorRole: 'Admin', target: 'OA-1198 · Malhotra Living Spaces' },
  { action: 'Rejected owner verification', category: 'verification', severity: 'warning', actorRole: 'Admin', target: 'OA-1190 · Thakur Boys Hostel' },
  { action: 'Requested listing changes', category: 'listing', severity: 'warning', actorRole: 'Admin', target: 'pg-204 · Sea Breeze Women’s PG' },
  { action: 'Submitted new property', category: 'listing', severity: 'info', actorRole: 'Owner', target: 'pg-201 · Maple Nest Annex' },
  { action: 'Updated room pricing', category: 'listing', severity: 'info', actorRole: 'Owner', target: 'pg-104 · Sunrise Comfort Stay' },
  { action: 'Suspended user', category: 'user', severity: 'critical', actorRole: 'Admin', target: 'usr-1008 · Spam reports' },
  { action: 'Multiple failed sign-in attempts', category: 'auth', severity: 'critical', actorRole: 'System', target: 'tenant account usr-1014' },
  { action: 'Changed user role', category: 'user', severity: 'warning', actorRole: 'Admin', target: 'usr-1012 · Tenant → Owner' },
  { action: 'Exported platform report', category: 'system', severity: 'info', actorRole: 'Admin', target: 'Monthly revenue report (CSV)' },
  { action: 'Booking confirmed', category: 'payment', severity: 'info', actorRole: 'Owner', target: 'BK-25061 · Sunrise Comfort Stay' },
  { action: 'Refund initiated', category: 'payment', severity: 'warning', actorRole: 'System', target: 'BK-24990 · ₹1,000 booking amount' },
  { action: 'Password reset requested', category: 'auth', severity: 'info', actorRole: 'Tenant', target: 'usr-1003' },
  { action: 'Updated platform settings', category: 'system', severity: 'warning', actorRole: 'Admin', target: 'Default late fee ₹200 → ₹250' },
]

const ACTORS = { Admin: ['Priya Nair', 'Sara Thomas'], Owner: ['Vikram Malhotra', 'Gurpreet Sandhu', 'Mohammed Irfan'], Tenant: ['Aarav Sharma', 'Kavya Reddy'], System: ['PGNest system'] }

function buildAuditLogs() {
  const random = seededRandom(9001)
  const start = new Date('2026-12-09T18:00:00').getTime()
  let cursor = start
  return Array.from({ length: 42 }, (_, i) => {
    const template = AUDIT_TEMPLATES[Math.floor(random() * AUDIT_TEMPLATES.length)]
    const actors = ACTORS[template.actorRole]
    cursor -= Math.floor(random() * 6 * 60 * 60 * 1000) + 15 * 60 * 1000
    return {
      id: `AUD-${88000 - i}`,
      timestamp: new Date(cursor).toISOString(),
      actor: actors[Math.floor(random() * actors.length)],
      ip: `10.${Math.floor(random() * 255)}.${Math.floor(random() * 255)}.xxx`,
      ...template,
    }
  })
}

export const AUDIT_LOGS = buildAuditLogs()
