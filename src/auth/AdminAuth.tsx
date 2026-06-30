import { useQueryClient } from '@tanstack/react-query'
import {
  type PropsWithChildren,
  useEffect,
  useMemo,
  useState,
} from 'react'
import { api } from '../api/client'
import {
  AdminAuthContext,
  type AdminAuthContextValue,
  type AuthStatus,
} from './adminAuthContext'
import { adminSession } from './adminSession'

export const AdminAuthProvider = ({ children }: PropsWithChildren) => {
  const queryClient = useQueryClient()
  const [status, setStatus] = useState<AuthStatus>('checking')

  useEffect(() => {
    let active = true

    api
      .getSession()
      .then((session) => {
        if (!active) return
        setStatus(session.authenticated ? 'authenticated' : 'unauthenticated')
        if (!session.authenticated) adminSession.clear()
      })
      .catch(() => {
        if (!active) return
        adminSession.clear()
        setStatus('unauthenticated')
      })

    return () => {
      active = false
    }
  }, [])

  const value = useMemo<AdminAuthContextValue>(
    () => ({
      status,
      login: async (input) => {
        await api.login(input)
        setStatus('authenticated')
      },
      logout: async () => {
        try {
          await api.logout()
        } finally {
          adminSession.clear()
          queryClient.clear()
          setStatus('unauthenticated')
        }
      },
    }),
    [queryClient, status],
  )

  return <AdminAuthContext.Provider value={value}>{children}</AdminAuthContext.Provider>
}
