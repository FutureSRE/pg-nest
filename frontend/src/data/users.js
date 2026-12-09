// Demo accounts for the role-based dashboards. There is no real authentication in Phase 1.
export const DEMO_PASSWORD = 'demo1234'

export const DEMO_ACCOUNTS = [
  {
    id: 'ten-1',
    role: 'tenant',
    name: 'Aarav Sharma',
    email: 'tenant@pgnest.demo',
    phone: '+91 98450 12345',
    title: 'Resident · Maple Nest Residency',
  },
  {
    id: 'own-1',
    role: 'owner',
    name: 'Vikram Malhotra',
    email: 'owner@pgnest.demo',
    phone: '+91 99000 44521',
    title: 'Owner · Malhotra Living Spaces',
  },
  {
    id: 'adm-1',
    role: 'admin',
    name: 'Priya Nair',
    email: 'admin@pgnest.demo',
    phone: '+91 80000 11223',
    title: 'Platform administrator',
  },
]

export const ROLE_HOME = {
  tenant: '/tenant',
  owner: '/owner',
  admin: '/admin',
}

export const ROLE_LABELS = {
  tenant: 'Tenant',
  owner: 'PG Owner',
  admin: 'Platform Admin',
}
