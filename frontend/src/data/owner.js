// Sample data for the demo PG owner (Vikram Malhotra, own-1).
import { seededRandom, hashString } from './seed'

export const OWNER_PROPERTY_IDS = ['pg-101', 'pg-102', 'pg-103', 'pg-104']

// A property submitted by the owner that is still waiting for admin approval.
export const OWNER_PENDING_PROPERTIES = [
  {
    id: 'pg-201',
    name: 'Maple Nest Annex',
    city: 'Bengaluru',
    locality: 'Koramangala 4th Block',
    gender: 'Co-living',
    hue: 160,
    status: 'Pending approval',
    totalBeds: 30,
    occupiedBeds: 0,
    priceFrom: 11000,
    submittedOn: '2026-12-01',
  },
]

export const STAFF = ['Ramesh Gowda (Warden)', 'Suresh (Plumber)', 'Imran (Electrician)', 'Lakshmi (Housekeeping)', 'NetConnect ISP']

export const REVENUE_SERIES = [
  { month: 'Jan', expected: 1012000, collected: 978000 },
  { month: 'Feb', expected: 1018000, collected: 1001000 },
  { month: 'Mar', expected: 1034000, collected: 1006000 },
  { month: 'Apr', expected: 1046000, collected: 1029000 },
  { month: 'May', expected: 1071000, collected: 1040000 },
  { month: 'Jun', expected: 1102000, collected: 1088000 },
  { month: 'Jul', expected: 1124000, collected: 1097000 },
  { month: 'Aug', expected: 1131000, collected: 1112000 },
  { month: 'Sep', expected: 1129000, collected: 1095000 },
  { month: 'Oct', expected: 1146000, collected: 1131000 },
  { month: 'Nov', expected: 1158000, collected: 1140000 },
  { month: 'Dec', expected: 1163000, collected: 742000 },
]

const RESIDENT_NAMES = [
  'Aarav Sharma', 'Kunal Joshi', 'Nikhil Rao', 'Pooja Iyer', 'Rahul Menon', 'Sanya Kapoor', 'Tanvi Shah', 'Yash Patel',
  'Divya Pillai', 'Harsh Vardhan', 'Meghna Iyer', 'Kartik Bhat', 'Lavanya N.', 'Mihir Desai', 'Nandini Rao', 'Omkar Kulkarni',
  'Prateek Hegde', 'Riya Sen', 'Sahil Jain', 'Tara Das', 'Rohit Bansal', 'Sana Mirza', 'Aditya Rao', 'Bhumi Shah',
]

const BEDS_PER_ROOM = { single: 1, double: 2, triple: 3 }

/**
 * Builds a room-and-bed layout for a property from its room types.
 * Bed status is derived from total vs available beds so it stays consistent with the listing.
 */
export function buildRoomsFor(pg) {
  const random = seededRandom(hashString(pg.id))
  const rooms = []
  let roomCounter = 0
  let nameIndex = hashString(pg.name) % RESIDENT_NAMES.length

  pg.roomTypes.forEach((roomType) => {
    const perRoom = BEDS_PER_ROOM[roomType.type]
    const roomCount = Math.ceil(roomType.totalBeds / perRoom)
    let vacantLeft = roomType.availableBeds

    for (let r = 0; r < roomCount; r += 1) {
      roomCounter += 1
      const floor = Math.ceil(roomCounter / 6)
      const number = `${floor}${String(((roomCounter - 1) % 6) + 1).padStart(2, '0')}`
      const beds = []
      for (let b = 0; b < perRoom; b += 1) {
        const label = String.fromCharCode(65 + b)
        let status = 'Occupied'
        if (vacantLeft > 0 && random() < 0.45) {
          // A few unoccupied beds are blocked for repairs instead of being bookable.
          status = random() < 0.12 ? 'Maintenance' : 'Vacant'
          vacantLeft -= 1
        }
        const occupant = status === 'Occupied' ? RESIDENT_NAMES[nameIndex++ % RESIDENT_NAMES.length] : null
        beds.push({ id: `${pg.id}-${number}-${label}`, label: `Bed ${label}`, status, occupant })
      }
      rooms.push({ id: `${pg.id}-${number}`, number, floor, type: roomType.type, rent: roomType.price, beds })
    }

    // Ensure the remaining vacancies are reflected on the last rooms of this type.
    for (let i = rooms.length - 1; i >= 0 && vacantLeft > 0; i -= 1) {
      if (rooms[i].type !== roomType.type) continue
      for (const bed of rooms[i].beds) {
        if (vacantLeft > 0 && bed.status === 'Occupied') {
          bed.status = 'Vacant'
          bed.occupant = null
          vacantLeft -= 1
        }
      }
    }
  })

  return rooms
}

export const OWNER_TENANTS = [
  { id: 't-01', name: 'Aarav Sharma', phone: '+91 98450 12345', email: 'aarav.s@example.com', pgId: 'pg-101', room: '204', bed: 'B', roomType: 'double', rent: 12500, moveIn: '2026-06-01', status: 'Active', rentStatus: 'Due', kyc: 'Pending' },
  { id: 't-02', name: 'Kunal Joshi', phone: '+91 98861 22093', email: 'kunal.j@example.com', pgId: 'pg-101', room: '204', bed: 'A', roomType: 'double', rent: 12500, moveIn: '2026-03-15', status: 'Active', rentStatus: 'Paid', kyc: 'Verified' },
  { id: 't-03', name: 'Pooja Iyer', phone: '+91 99012 88412', email: 'pooja.i@example.com', pgId: 'pg-102', room: '105', bed: 'A', roomType: 'single', rent: 16000, moveIn: '2025-11-01', status: 'Active', rentStatus: 'Paid', kyc: 'Verified' },
  { id: 't-04', name: 'Sanya Kapoor', phone: '+91 97390 55120', email: 'sanya.k@example.com', pgId: 'pg-102', room: '203', bed: 'B', roomType: 'double', rent: 11000, moveIn: '2026-02-01', status: 'Notice period', rentStatus: 'Paid', kyc: 'Verified' },
  { id: 't-05', name: 'Nikhil Rao', phone: '+91 96320 41877', email: 'nikhil.r@example.com', pgId: 'pg-103', room: '302', bed: 'C', roomType: 'triple', rent: 7000, moveIn: '2026-07-10', status: 'Active', rentStatus: 'Overdue', kyc: 'Verified' },
  { id: 't-06', name: 'Rahul Menon', phone: '+91 98455 70031', email: 'rahul.m@example.com', pgId: 'pg-103', room: '101', bed: 'A', roomType: 'single', rent: 14000, moveIn: '2026-01-05', status: 'Active', rentStatus: 'Paid', kyc: 'Verified' },
  { id: 't-07', name: 'Yash Patel', phone: '+91 99860 31244', email: 'yash.p@example.com', pgId: 'pg-104', room: '206', bed: 'A', roomType: 'double', rent: 10500, moveIn: '2026-04-01', status: 'Active', rentStatus: 'Due', kyc: 'Verified' },
  { id: 't-08', name: 'Tanvi Shah', phone: '+91 97401 66259', email: 'tanvi.s@example.com', pgId: 'pg-102', room: '301', bed: 'C', roomType: 'triple', rent: 8500, moveIn: '2026-08-12', status: 'Active', rentStatus: 'Paid', kyc: 'Pending' },
  { id: 't-09', name: 'Kartik Bhat', phone: '+91 98804 12096', email: 'kartik.b@example.com', pgId: 'pg-101', room: '108', bed: 'A', roomType: 'single', rent: 18500, moveIn: '2025-09-01', status: 'Active', rentStatus: 'Paid', kyc: 'Verified' },
  { id: 't-10', name: 'Mihir Desai', phone: '+91 96115 73420', email: 'mihir.d@example.com', pgId: 'pg-104', room: '104', bed: 'A', roomType: 'single', rent: 15500, moveIn: '2026-05-20', status: 'Active', rentStatus: 'Overdue', kyc: 'Verified' },
  { id: 't-11', name: 'Divya Pillai', phone: '+91 99001 84512', email: 'divya.p@example.com', pgId: 'pg-102', room: '206', bed: 'A', roomType: 'double', rent: 11000, moveIn: '2025-06-01', status: 'Moved out', rentStatus: 'Paid', kyc: 'Verified' },
  { id: 't-12', name: 'Omkar Kulkarni', phone: '+91 98230 66741', email: 'omkar.k@example.com', pgId: 'pg-104', room: '305', bed: 'B', roomType: 'triple', rent: 8000, moveIn: '2026-09-01', status: 'Active', rentStatus: 'Paid', kyc: 'Verified' },
  { id: 't-13', name: 'Harsh Vardhan', phone: '+91 97425 19033', email: 'harsh.v@example.com', pgId: 'pg-103', room: '205', bed: 'B', roomType: 'double', rent: 9000, moveIn: '2026-10-01', status: 'Active', rentStatus: 'Due', kyc: 'Pending' },
  { id: 't-14', name: 'Riya Sen', phone: '+91 98301 55290', email: 'riya.s@example.com', pgId: 'pg-101', room: '303', bed: 'A', roomType: 'triple', rent: 9500, moveIn: '2026-02-14', status: 'Notice period', rentStatus: 'Paid', kyc: 'Verified' },
]

export const OWNER_BOOKINGS = [
  { id: 'BK-25104', tenantName: 'Ira Banerjee', phone: '+91 98310 44120', email: 'ira.b@example.com', pgId: 'pg-101', roomType: 'single', moveIn: '2026-12-20', duration: 6, requestedOn: '2026-12-08', amount: 18500, status: 'Pending', note: 'Joining a startup in Koramangala, needs a quiet room.' },
  { id: 'BK-25097', tenantName: 'Varun Nair', phone: '+91 99459 10283', email: 'varun.n@example.com', pgId: 'pg-103', roomType: 'double', moveIn: '2026-12-15', duration: 12, requestedOn: '2026-12-07', amount: 9000, status: 'Pending', note: '' },
  { id: 'BK-25088', tenantName: 'Zoya Khan', phone: '+91 97399 61027', email: 'zoya.k@example.com', pgId: 'pg-102', roomType: 'double', moveIn: '2027-01-02', duration: 11, requestedOn: '2026-12-06', amount: 11000, status: 'Pending', note: 'Would like a room near the study area.' },
  { id: 'BK-25061', tenantName: 'Abhinav Roy', phone: '+91 98864 22091', email: 'abhinav.r@example.com', pgId: 'pg-104', roomType: 'double', moveIn: '2026-12-10', duration: 6, requestedOn: '2026-12-02', amount: 10500, status: 'Confirmed', note: '' },
  { id: 'BK-25044', tenantName: 'Bhavna Mishra', phone: '+91 96203 55418', email: 'bhavna.m@example.com', pgId: 'pg-102', roomType: 'single', moveIn: '2026-12-05', duration: 12, requestedOn: '2026-11-28', amount: 16000, status: 'Confirmed', note: '' },
  { id: 'BK-25012', tenantName: 'Siddharth Jain', phone: '+91 98451 90012', email: 'siddharth.j@example.com', pgId: 'pg-101', roomType: 'triple', moveIn: '2026-11-25', duration: 3, requestedOn: '2026-11-18', amount: 9500, status: 'Rejected', note: 'Requested a 3-month stay; minimum stay is 6 months.' },
  { id: 'BK-24990', tenantName: 'Trisha Das', phone: '+91 97481 33027', email: 'trisha.d@example.com', pgId: 'pg-103', roomType: 'single', moveIn: '2026-11-20', duration: 12, requestedOn: '2026-11-12', amount: 14000, status: 'Cancelled', note: 'Cancelled by tenant (relocation).' },
  { id: 'BK-24955', tenantName: 'Pranav Hegde', phone: '+91 99642 81904', email: 'pranav.h@example.com', pgId: 'pg-104', roomType: 'single', moveIn: '2026-11-15', duration: 12, requestedOn: '2026-11-05', amount: 15500, status: 'Confirmed', note: '' },
]

export const OWNER_PAYMENTS = [
  { id: 'OP-6101', tenantName: 'Aarav Sharma', pgId: 'pg-101', room: '204', period: 'Dec 2026', amount: 12500, dueDate: '2026-12-10', status: 'Pending' },
  { id: 'OP-6102', tenantName: 'Kunal Joshi', pgId: 'pg-101', room: '204', period: 'Dec 2026', amount: 12500, dueDate: '2026-12-10', paidOn: '2026-12-03', method: 'UPI', status: 'Paid' },
  { id: 'OP-6103', tenantName: 'Kartik Bhat', pgId: 'pg-101', room: '108', period: 'Dec 2026', amount: 18500, dueDate: '2026-12-05', paidOn: '2026-12-04', method: 'Net banking', status: 'Paid' },
  { id: 'OP-6104', tenantName: 'Riya Sen', pgId: 'pg-101', room: '303', period: 'Dec 2026', amount: 9500, dueDate: '2026-12-05', paidOn: '2026-12-05', method: 'UPI', status: 'Paid' },
  { id: 'OP-6105', tenantName: 'Pooja Iyer', pgId: 'pg-102', room: '105', period: 'Dec 2026', amount: 16000, dueDate: '2026-12-05', paidOn: '2026-12-01', method: 'Card', status: 'Paid' },
  { id: 'OP-6106', tenantName: 'Sanya Kapoor', pgId: 'pg-102', room: '203', period: 'Dec 2026', amount: 11000, dueDate: '2026-12-05', paidOn: '2026-12-02', method: 'UPI', status: 'Paid' },
  { id: 'OP-6107', tenantName: 'Tanvi Shah', pgId: 'pg-102', room: '301', period: 'Dec 2026', amount: 8500, dueDate: '2026-12-05', paidOn: '2026-12-05', method: 'UPI', status: 'Paid' },
  { id: 'OP-6108', tenantName: 'Nikhil Rao', pgId: 'pg-103', room: '302', period: 'Dec 2026', amount: 7000, dueDate: '2026-12-01', status: 'Overdue' },
  { id: 'OP-6109', tenantName: 'Rahul Menon', pgId: 'pg-103', room: '101', period: 'Dec 2026', amount: 14000, dueDate: '2026-12-05', paidOn: '2026-12-02', method: 'Net banking', status: 'Paid' },
  { id: 'OP-6110', tenantName: 'Harsh Vardhan', pgId: 'pg-103', room: '205', period: 'Dec 2026', amount: 9000, dueDate: '2026-12-10', status: 'Pending' },
  { id: 'OP-6111', tenantName: 'Yash Patel', pgId: 'pg-104', room: '206', period: 'Dec 2026', amount: 10500, dueDate: '2026-12-10', status: 'Pending' },
  { id: 'OP-6112', tenantName: 'Mihir Desai', pgId: 'pg-104', room: '104', period: 'Dec 2026', amount: 15500, dueDate: '2026-12-01', status: 'Overdue' },
  { id: 'OP-6113', tenantName: 'Omkar Kulkarni', pgId: 'pg-104', room: '305', period: 'Dec 2026', amount: 8000, dueDate: '2026-12-05', paidOn: '2026-12-04', method: 'UPI', status: 'Paid' },
  { id: 'OP-6014', tenantName: 'Nikhil Rao', pgId: 'pg-103', room: '302', period: 'Nov 2026', amount: 7000, dueDate: '2026-11-01', paidOn: '2026-11-12', method: 'Cash', status: 'Paid' },
  { id: 'OP-6015', tenantName: 'Mihir Desai', pgId: 'pg-104', room: '104', period: 'Nov 2026', amount: 15500, dueDate: '2026-11-01', paidOn: '2026-11-03', method: 'UPI', status: 'Paid' },
]

export const OWNER_TICKETS = [
  { id: 'TK-3112', title: 'Room cleaning missed on Monday', pgId: 'pg-101', room: '204', raisedBy: 'Aarav Sharma', category: 'Housekeeping', priority: 'Low', status: 'Open', createdAt: '2026-12-08', assignee: '' },
  { id: 'TK-3110', title: 'Geyser not heating', pgId: 'pg-102', room: '105', raisedBy: 'Pooja Iyer', category: 'Electrical', priority: 'High', status: 'Open', createdAt: '2026-12-08', assignee: '' },
  { id: 'TK-3107', title: 'Broken wardrobe hinge', pgId: 'pg-104', room: '206', raisedBy: 'Yash Patel', category: 'Furniture', priority: 'Medium', status: 'Open', createdAt: '2026-12-07', assignee: '' },
  { id: 'TK-3104', title: 'Wi-Fi drops every evening', pgId: 'pg-101', room: '204', raisedBy: 'Aarav Sharma', category: 'Internet', priority: 'Medium', status: 'In progress', createdAt: '2026-12-06', assignee: 'NetConnect ISP' },
  { id: 'TK-3101', title: 'Water seepage near window', pgId: 'pg-103', room: '302', raisedBy: 'Nikhil Rao', category: 'Plumbing', priority: 'High', status: 'In progress', createdAt: '2026-12-05', assignee: 'Suresh (Plumber)' },
  { id: 'TK-3099', title: 'Pest control request', pgId: 'pg-102', room: '301', raisedBy: 'Tanvi Shah', category: 'Housekeeping', priority: 'Medium', status: 'In progress', createdAt: '2026-12-04', assignee: 'Lakshmi (Housekeeping)' },
  { id: 'TK-3098', title: 'Bathroom tap leaking', pgId: 'pg-101', room: '204', raisedBy: 'Aarav Sharma', category: 'Plumbing', priority: 'High', status: 'Resolved', createdAt: '2026-11-21', assignee: 'Suresh (Plumber)' },
  { id: 'TK-3090', title: 'AC remote missing', pgId: 'pg-104', room: '104', raisedBy: 'Mihir Desai', category: 'Electrical', priority: 'Low', status: 'Resolved', createdAt: '2026-11-18', assignee: 'Ramesh Gowda (Warden)' },
]

export const OWNER_NOTIFICATIONS = [
  { id: 'on1', type: 'booking', title: 'New booking request', message: 'Ira Banerjee requested a single room at Maple Nest Residency from 20 Dec.', time: '2026-12-08T19:12:00', read: false },
  { id: 'on2', type: 'maintenance', title: 'High-priority ticket', message: 'TK-3110 "Geyser not heating" was raised at Lotus Ladies PG, room 105.', time: '2026-12-08T08:05:00', read: false },
  { id: 'on3', type: 'payment', title: '2 payments overdue', message: 'Nikhil Rao (Urban Den) and Mihir Desai (Sunrise Comfort) have overdue December rent.', time: '2026-12-07T10:00:00', read: false },
  { id: 'on4', type: 'booking', title: 'New booking request', message: 'Varun Nair requested a double-sharing bed at Urban Den Men’s PG.', time: '2026-12-07T14:31:00', read: true },
  { id: 'on5', type: 'announcement', title: 'Property under review', message: 'Maple Nest Annex was submitted and is being reviewed by the PGNest team.', time: '2026-12-01T16:20:00', read: true },
  { id: 'on6', type: 'payment', title: 'Payout processed', message: 'November collections of ₹11,40,000 were settled to your bank account ending 7731.', time: '2026-12-01T09:00:00', read: true },
  { id: 'on7', type: 'tenant', title: 'Notice period started', message: 'Sanya Kapoor (Lotus Ladies PG, room 203) has served a 30-day notice.', time: '2026-11-25T12:15:00', read: true },
]
