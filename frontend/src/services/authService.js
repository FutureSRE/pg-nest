import { DEMO_ACCOUNTS, DEMO_PASSWORD } from '@/data/users'
import { mockResponse, mockError } from './apiClient'

/**
 * Demo authentication only. Nothing is verified on a server and no password is stored.
 * Phase 2: POST /api/auth/login and /api/auth/register returning a signed JWT.
 */
export const authService = {
  login(email, password) {
    const account = DEMO_ACCOUNTS.find((a) => a.email.toLowerCase() === email.trim().toLowerCase())
    if (!account || password !== DEMO_PASSWORD) {
      return mockError('Invalid email or password. Use one of the demo accounts shown below.', 500)
    }
    return mockResponse({ user: account, token: `demo-token-${account.id}` }, 500)
  },

  register({ name, email, phone, role }) {
    const user = {
      id: `${role === 'owner' ? 'own' : 'ten'}-${Date.now().toString(36)}`,
      role,
      name,
      email,
      phone,
      title: role === 'owner' ? 'Owner · New account' : 'Resident · New account',
      isNew: true,
    }
    return mockResponse({ user, token: `demo-token-${user.id}` }, 600)
  },
}
