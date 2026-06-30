import { createContext } from 'react'
import type { LoginInput } from '../api/client'

export type AuthStatus = 'checking' | 'authenticated' | 'unauthenticated'

export type AdminAuthContextValue = {
  status: AuthStatus
  login: (input: LoginInput) => Promise<void>
  logout: () => Promise<void>
}

export const AdminAuthContext = createContext<AdminAuthContextValue | null>(null)
