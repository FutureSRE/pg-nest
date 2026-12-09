// Sample data for the demo tenant (Aarav Sharma).

export const TENANT_PROFILE = {
  id: 'ten-1',
  name: 'Aarav Sharma',
  email: 'tenant@pgnest.demo',
  phone: '+91 98450 12345',
  dob: '1999-04-12',
  gender: 'Male',
  occupation: 'Software engineer',
  organisation: 'Brightwave Labs',
  permanentAddress: '22, Shanti Nagar, Jaipur, Rajasthan 302006',
  emergencyContact: { name: 'Sunita Sharma', relation: 'Mother', phone: '+91 94140 22871' },
  preferences: { email: true, sms: true, whatsapp: false, promotions: false },
}

export const CURRENT_STAY = {
  pgId: 'pg-101',
  bookingId: 'BK-24871',
  roomNumber: '204',
  floor: 'Second floor',
  bed: 'Bed B',
  roomType: 'double',
  monthlyRent: 12500,
  deposit: 25000,
  moveInDate: '2026-06-01',
  agreementEnd: '2027-05-31',
  noticePeriod: '30 days',
  rentDueDay: 10,
  mealPlan: 'Breakfast & dinner (veg + non-veg on weekends)',
  roomFeatures: ['Wardrobe with locker', 'Study table & chair', 'Attached bathroom', 'Balcony', 'Air conditioning'],
  roommates: [{ name: 'Kunal Joshi', occupation: 'Product designer', since: '2026-03-15' }],
  warden: { name: 'Ramesh Gowda', phone: '+91 97411 30562', hours: '8 AM – 10 PM' },
}

export const TENANT_BOOKINGS = [
  { id: 'BK-24871', pgId: 'pg-101', roomType: 'double', moveIn: '2026-06-01', duration: 12, monthlyRent: 12500, bookedOn: '2026-05-12', status: 'Active' },
  { id: 'BK-19033', pgId: 'pg-104', roomType: 'single', moveIn: '2025-07-01', duration: 11, monthlyRent: 15000, bookedOn: '2025-06-10', status: 'Completed' },
  { id: 'BK-17720', pgId: 'pg-106', roomType: 'double', moveIn: '2025-07-01', duration: 6, monthlyRent: 12500, bookedOn: '2025-06-02', status: 'Cancelled' },
  { id: 'BK-15102', pgId: 'pg-109', roomType: 'triple', moveIn: '2024-08-01', duration: 10, monthlyRent: 6200, bookedOn: '2024-07-15', status: 'Completed' },
]

export const TENANT_PAYMENTS = [
  { id: 'PAY-90412', description: 'Rent · December 2026', period: 'Dec 2026', amount: 12500, dueDate: '2026-12-10', status: 'Due' },
  { id: 'PAY-90413', description: 'Electricity · November 2026', period: 'Nov 2026', amount: 640, dueDate: '2026-12-10', status: 'Due' },
  { id: 'PAY-88120', description: 'Rent · November 2026', period: 'Nov 2026', amount: 12500, dueDate: '2026-11-10', paidOn: '2026-11-08', method: 'UPI', status: 'Paid', receiptNo: 'RCPT-77812' },
  { id: 'PAY-85977', description: 'Rent · October 2026', period: 'Oct 2026', amount: 12500, dueDate: '2026-10-10', paidOn: '2026-10-09', method: 'UPI', status: 'Paid', receiptNo: 'RCPT-75530' },
  { id: 'PAY-83641', description: 'Rent · September 2026', period: 'Sep 2026', amount: 12500, dueDate: '2026-09-10', paidOn: '2026-09-13', method: 'Card', status: 'Paid late', receiptNo: 'RCPT-73207' },
  { id: 'PAY-81302', description: 'Rent · August 2026', period: 'Aug 2026', amount: 12500, dueDate: '2026-08-10', paidOn: '2026-08-07', method: 'UPI', status: 'Paid', receiptNo: 'RCPT-70954' },
  { id: 'PAY-79011', description: 'Rent · July 2026', period: 'Jul 2026', amount: 12500, dueDate: '2026-07-10', paidOn: '2026-07-10', method: 'Net banking', status: 'Paid', receiptNo: 'RCPT-68731' },
  { id: 'PAY-76655', description: 'Rent · June 2026', period: 'Jun 2026', amount: 12500, dueDate: '2026-06-01', paidOn: '2026-05-30', method: 'UPI', status: 'Paid', receiptNo: 'RCPT-66480' },
  { id: 'PAY-76654', description: 'Security deposit', period: 'Jun 2026', amount: 25000, dueDate: '2026-06-01', paidOn: '2026-05-30', method: 'Net banking', status: 'Paid', receiptNo: 'RCPT-66479' },
]

export const RENT_HISTORY_CHART = [
  { month: 'Jun', rent: 12500, utilities: 0 },
  { month: 'Jul', rent: 12500, utilities: 520 },
  { month: 'Aug', rent: 12500, utilities: 610 },
  { month: 'Sep', rent: 12500, utilities: 580 },
  { month: 'Oct', rent: 12500, utilities: 470 },
  { month: 'Nov', rent: 12500, utilities: 640 },
]

export const TENANT_DOCUMENTS = [
  { id: 'doc-id', type: 'Government photo ID', hint: 'Aadhaar, passport, voter ID or driving licence', required: true, status: 'Verified', fileName: 'aadhaar_masked.pdf', uploadedOn: '2026-05-14' },
  { id: 'doc-address', type: 'Permanent address proof', hint: 'Utility bill, passport or bank statement', required: true, status: 'Verified', fileName: 'address_proof.pdf', uploadedOn: '2026-05-14' },
  { id: 'doc-photo', type: 'Passport-size photograph', hint: 'Recent photo on a plain background', required: true, status: 'Pending review', fileName: 'photo_aarav.jpg', uploadedOn: '2026-12-02' },
  { id: 'doc-work', type: 'Employment or college ID', hint: 'Company ID card, offer letter or college ID', required: true, status: 'Rejected', fileName: 'company_id.jpg', uploadedOn: '2026-11-28', note: 'The image is blurry. Please upload a clearer copy.' },
  { id: 'doc-agreement', type: 'Signed rental agreement', hint: 'Signed copy of the agreement shared by the owner', required: true, status: 'Not uploaded' },
  { id: 'doc-police', type: 'Police verification form', hint: 'Optional in most cities, required by some owners', required: false, status: 'Not uploaded' },
]

export const TENANT_TICKETS = [
  {
    id: 'TK-3112',
    title: 'Room cleaning missed on Monday',
    category: 'Housekeeping',
    priority: 'Low',
    status: 'Open',
    createdAt: '2026-12-08',
    description: 'Housekeeping did not visit room 204 on Monday morning. Please schedule a cleaning.',
    updates: [{ date: '2026-12-08', by: 'You', text: 'Ticket raised.' }],
  },
  {
    id: 'TK-3104',
    title: 'Wi-Fi drops every evening',
    category: 'Internet',
    priority: 'Medium',
    status: 'In progress',
    createdAt: '2026-12-06',
    description: 'The 5 GHz network disconnects between 8 PM and 11 PM almost every day.',
    updates: [
      { date: '2026-12-06', by: 'You', text: 'Ticket raised.' },
      { date: '2026-12-07', by: 'Ramesh Gowda (Warden)', text: 'Reported to the ISP. Technician visit scheduled for 10 Dec.' },
    ],
  },
  {
    id: 'TK-3098',
    title: 'Bathroom tap leaking',
    category: 'Plumbing',
    priority: 'High',
    status: 'Resolved',
    createdAt: '2026-11-21',
    description: 'The wash basin tap leaks continuously.',
    updates: [
      { date: '2026-11-21', by: 'You', text: 'Ticket raised.' },
      { date: '2026-11-21', by: 'Suresh (Plumber)', text: 'Washer replaced and leak fixed.' },
    ],
  },
  {
    id: 'TK-3071',
    title: 'Replace tube light',
    category: 'Electrical',
    priority: 'Low',
    status: 'Resolved',
    createdAt: '2026-10-30',
    description: 'The tube light near the study table flickers.',
    updates: [
      { date: '2026-10-30', by: 'You', text: 'Ticket raised.' },
      { date: '2026-11-01', by: 'Imran (Electrician)', text: 'Replaced with an LED batten.' },
    ],
  },
]

export const TENANT_NOTIFICATIONS = [
  { id: 'n1', type: 'payment', title: 'Rent due in 1 day', message: 'December rent of ₹12,500 and electricity of ₹640 are due on 10 Dec 2026.', time: '2026-12-09T09:00:00', read: false },
  { id: 'n2', type: 'maintenance', title: 'Update on TK-3104', message: 'ISP technician visit scheduled for 10 Dec to fix evening Wi-Fi drops.', time: '2026-12-07T18:20:00', read: false },
  { id: 'n3', type: 'announcement', title: 'Water supply maintenance', message: 'Water supply will be paused on 12 Dec from 10 AM to 1 PM for tank cleaning.', time: '2026-12-06T11:45:00', read: false },
  { id: 'n4', type: 'document', title: 'Document needs attention', message: 'Your employment ID was rejected because the image is blurry. Please re-upload.', time: '2026-11-29T15:10:00', read: true },
  { id: 'n5', type: 'payment', title: 'Payment received', message: 'We received ₹12,500 for November rent. Receipt RCPT-77812.', time: '2026-11-08T20:02:00', read: true },
  { id: 'n6', type: 'announcement', title: 'New dinner menu', message: 'A refreshed weekly dinner menu starts from Monday. Share your feedback with the warden.', time: '2026-11-03T08:30:00', read: true },
  { id: 'n7', type: 'maintenance', title: 'TK-3098 resolved', message: 'Your plumbing ticket was marked resolved. Reopen it if the issue persists.', time: '2026-11-21T17:40:00', read: true },
]
